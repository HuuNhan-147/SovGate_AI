// backend/services/IncidentRecoveryService.js
// Phase 5 — Append-only CaseCheck History & Incident Recovery gom nhóm WAITING_SOURCE theo Version Pinning
// Nguyên tắc: "Thiếu căn cứ thì CHỜ, tuyệt đối KHÔNG từ chối nhầm" và không hồi tố bất lợi khi đổi quy chế.

import prisma from '../config/prisma.js';
import { TenantPolicyService } from './TenantPolicyService.js';
import { DynamicPolicyExecutor } from './DynamicPolicyExecutor.js';
import { SovereignAuditService } from './SovereignAuditService.js';

export class IncidentRecoveryService {
  /**
   * Ghi 1 bản ghi CaseCheck chỉ thêm, không bao giờ ghi đè lịch sử kiểm tra cũ
   */
  static async recordCaseCheck({
    tenantCode = 'hutech',
    requestId,
    policyVersion = 'v1.0',
    factSource = 'ERP_ADAPTER',
    evaluatedNodes = [],
    resultDecision = 'PRECHECK_PASSED',
  }) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const lastCheck = await prisma.caseCheck.findFirst({
      where: { requestId },
      orderBy: { checkIndex: 'desc' },
      select: { checkIndex: true },
    });
    const nextIndex = (lastCheck?.checkIndex || 0) + 1;

    return prisma.caseCheck.create({
      data: {
        tenantCode: code,
        requestId,
        checkIndex: nextIndex,
        policyVersion,
        factSource,
        evaluatedNodes,
        resultDecision,
      },
    });
  }

  static async getCaseChecks(tenantCode, requestId) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    return prisma.caseCheck.findMany({
      where: { tenantCode: code, requestId },
      orderBy: { checkIndex: 'asc' },
    });
  }

  /**
   * Gom hồ sơ WAITING_SOURCE vào một Incident đang mở cùng (tenantCode, sourceKey, errorSignature)
   */
  static async openOrGroupIncident({
    tenantCode = 'hutech',
    sourceKey = 'ERP_TUITION_GATEWAY',
    errorSignature = 'TIMEOUT',
    requestId,
    summary = null,
  }) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const existing = await prisma.incident.findFirst({
      where: { tenantCode: code, sourceKey, errorSignature, status: 'OPEN' },
      orderBy: { createdAt: 'desc' },
    });

    if (existing) {
      const currentIds = Array.isArray(existing.affectedRequestIds) ? existing.affectedRequestIds : [];
      const mergedIds = currentIds.includes(requestId) ? currentIds : [...currentIds, requestId];
      return prisma.incident.update({
        where: { id: existing.id },
        data: {
          affectedRequestIds: mergedIds,
          summary: summary || existing.summary,
        },
      });
    }

    return prisma.incident.create({
      data: {
        tenantCode: code,
        sourceKey,
        errorSignature,
        status: 'OPEN',
        affectedRequestIds: requestId ? [requestId] : [],
        summary: summary || `Nguồn ${sourceKey} gặp sự cố ${errorSignature} — giữ nguyên hồ sơ chờ kiểm tra lại.`,
      },
    });
  }

  static async listIncidents(tenantCode = 'hutech') {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    return prisma.incident.findMany({
      where: { tenantCode: code },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      take: 20,
    });
  }

  /**
   * Hàm thuần chạy lại đánh giá theo Version Pinning:
   * Luôn tìm đúng phiên bản policyVersion gốc của hồ sơ (không dùng bản mới hơn gây hồi tố bất lợi).
   */
  static evaluatePinnedPolicy({ policyVersions = [], pinnedVersion, procedureCode, serverFacts, clientFormData }) {
    const matchedVer =
      (pinnedVersion && policyVersions.find((v) => v.version === pinnedVersion)) ||
      policyVersions.find((v) => v.status === 'ACTIVE') ||
      policyVersions[0];

    if (!matchedVer?.bundle) {
      throw new Error(`Không tìm thấy cấu hình quy chế cho phiên bản "${pinnedVersion || 'ACTIVE'}".`);
    }

    const evalResult = DynamicPolicyExecutor.evaluate({
      bundle: matchedVer.bundle,
      procedureCode,
      serverFacts,
      clientFormData,
      policyVersion: matchedVer.version,
    });

    return {
      usedPolicyVersion: matchedVer.version,
      evalResult,
    };
  }

  /**
   * Phục hồi nguồn & Kiểm tra lại toàn bộ hồ sơ còn mở trong nhóm Incident (Version Pinning + Append-only CaseCheck)
   */
  static async recoverIncidentGroup({
    tenantCode = 'hutech',
    incidentId,
    actor = 'STAFF',
    recoveredFactsOverride = null,
  }) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const incident = await prisma.incident.findFirst({
      where: { id: incidentId, tenantCode: code },
    });
    if (!incident) {
      const err = new Error('Không tìm thấy nhóm sự cố nguồn thuộc đơn vị này.');
      err.statusCode = 404;
      throw err;
    }
    if (incident.status === 'RESOLVED') {
      return { incident, recheckedCount: 0, skippedManualCount: 0, results: [] };
    }

    const tenant = await TenantPolicyService.getTenantWithVersions(code);
    const affectedIds = Array.isArray(incident.affectedRequestIds) ? incident.affectedRequestIds : [];
    const requests = affectedIds.length
      ? await prisma.studentRequest.findMany({
          where: { id: { in: affectedIds }, tenantCode: code },
        })
      : [];

    const defaultRecoveredFacts = recoveredFactsOverride || {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 2, enrolledCredits: 18 },
      finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
      ocr: { receiptVerified: true, cccdVerified: true },
      history: { approvedCount: 0 },
      source: { erpStatus: 'ONLINE' },
    };

    const results = [];
    let skippedManualCount = 0;

    for (const reqRecord of requests) {
      // Loại bỏ các hồ sơ đã được cán bộ xử lý thủ công xong trước đó
      if (['APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'].includes(reqRecord.status)) {
        skippedManualCount++;
        continue;
      }

      const pinnedVersion = reqRecord.policyVersion || reqRecord.inputData?.policyVersion || 'v1.0';
      const procedureCode = reqRecord.inputData?.procedureCode || reqRecord.contextCapsule?.procedureCode || null;

      const { usedPolicyVersion, evalResult } = this.evaluatePinnedPolicy({
        policyVersions: tenant.policyVersions,
        pinnedVersion,
        procedureCode,
        serverFacts: defaultRecoveredFacts,
        clientFormData: reqRecord.inputData || {},
      });

      // Ghi Append-only CaseCheck mới (tuyệt đối không ghi đè Check #1 cũ)
      const newCheck = await this.recordCaseCheck({
        tenantCode: code,
        requestId: reqRecord.id,
        policyVersion: usedPolicyVersion,
        factSource: `INCIDENT_RECOVERY:${incident.sourceKey}`,
        evaluatedNodes: evalResult.trace || [],
        resultDecision: evalResult.decision,
      });

      // Cập nhật hồ sơ đưa về bàn Cán bộ thẩm định (ESCALATED) kèm kết quả mới
      await prisma.studentRequest.update({
        where: { id: reqRecord.id },
        data: {
          status: 'ESCALATED',
          decision: evalResult.decision,
          escalationReason: `Đã phục hồi nguồn ${incident.sourceKey} (Check #${newCheck.checkIndex}, quy chế ghim ${usedPolicyVersion}): ${evalResult.message}`,
          contextCapsule: {
            ...(reqRecord.contextCapsule && typeof reqRecord.contextCapsule === 'object' ? reqRecord.contextCapsule : {}),
            lastRecoveredAt: new Date().toISOString(),
            lastCheckIndex: newCheck.checkIndex,
            policyVersion: usedPolicyVersion,
            precheckDecision: evalResult.decision,
          },
        },
      });

      results.push({
        requestId: reqRecord.id,
        requestCode: reqRecord.requestCode,
        checkIndex: newCheck.checkIndex,
        usedPolicyVersion,
        decision: evalResult.decision,
      });
    }

    const resolvedIncident = await prisma.incident.update({
      where: { id: incident.id },
      data: {
        status: 'RESOLVED',
        resolvedBy: actor,
        resolvedAt: new Date(),
      },
    });

    // Ghi nhận sự kiện phục hồi vào Two-Layer Sovereign Audit Ledger
    await SovereignAuditService.appendEntry({
      tenantCode: code,
      actorId: actor,
      action: 'INCIDENT_GROUP_RECOVERED',
      policyVersion: tenant.policyVersions.find((v) => v.status === 'ACTIVE')?.version || 'v1.0',
      afterState: { incidentId: incident.id, recheckedCount: results.length, skippedManualCount },
      piiPayload: { incidentSource: incident.sourceKey, affectedCount: results.length },
    });

    return {
      incident: resolvedIncident,
      recheckedCount: results.length,
      skippedManualCount,
      results,
    };
  }
}

export default IncidentRecoveryService;
