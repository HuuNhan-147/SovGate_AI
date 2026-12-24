// backend/services/IncidentRecoveryService.js
// Phase 5 — Append-only CaseCheck History & Incident Recovery gom nhóm WAITING_SOURCE theo Version Pinning
// Nguyên tắc: "Thiếu căn cứ thì CHỜ, tuyệt đối KHÔNG từ chối nhầm" và không hồi tố bất lợi khi đổi quy chế.

import prisma from '../config/prisma.js';
import AuditLogService from './AuditLogService.js';
import { TenantPolicyService } from './TenantPolicyService.js';
import { DynamicPolicyExecutor } from './DynamicPolicyExecutor.js';
import { SovereignAuditService } from './SovereignAuditService.js';

export class IncidentRecoveryService {
  /**
   * Ghi 1 bản ghi CaseCheck chỉ thêm, có khóa transaction chống race condition trùng checkIndex
   */
  static async recordCaseCheck(
    {
      tenantCode = 'hutech',
      requestId,
      policyVersion = 'v1.0',
      factSource = 'ERP_ADAPTER',
      evaluatedNodes = [],
      resultDecision = 'PRECHECK_PASSED',
    },
    tx = null
  ) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const run = async (db) => {
      const lastCheck = await db.caseCheck.findFirst({
        where: { requestId },
        orderBy: { checkIndex: 'desc' },
        select: { checkIndex: true },
      });
      const nextIndex = (lastCheck?.checkIndex || 0) + 1;

      return db.caseCheck.create({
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
    };

    return tx ? run(tx) : AuditLogService.runWorkflowTransaction(run);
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
   * Bọc transaction lock chống lost update mảng affectedRequestIds khi có nhiều hồ sơ đồng thời
   */
  static async openOrGroupIncident(
    {
      tenantCode = 'hutech',
      sourceKey = 'ERP_TUITION_GATEWAY',
      errorSignature = 'TIMEOUT',
      requestId,
      summary = null,
    },
    tx = null
  ) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const run = async (db) => {
      const existing = await db.incident.findFirst({
        where: { tenantCode: code, sourceKey, errorSignature, status: 'OPEN' },
        orderBy: { createdAt: 'desc' },
      });

      if (existing) {
        const currentIds = Array.isArray(existing.affectedRequestIds) ? existing.affectedRequestIds : [];
        const mergedIds = requestId && !currentIds.includes(requestId) ? [...currentIds, requestId] : currentIds;
        return db.incident.update({
          where: { id: existing.id },
          data: {
            affectedRequestIds: mergedIds,
            summary: summary || existing.summary,
          },
        });
      }

      return db.incident.create({
        data: {
          tenantCode: code,
          sourceKey,
          errorSignature,
          status: 'OPEN',
          affectedRequestIds: requestId ? [requestId] : [],
          summary: summary || `Nguồn ${sourceKey} gặp sự cố ${errorSignature} — giữ nguyên hồ sơ chờ kiểm tra lại.`,
        },
      });
    };

    return tx ? run(tx) : AuditLogService.runWorkflowTransaction(run);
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
   * Luôn tìm đúng phiên bản policyVersion gốc của hồ sơ (Fail-Closed nếu thiếu bản gốc, tuyệt đối không tự hồi tố sang bản ACTIVE mới).
   */
  static evaluatePinnedPolicy({ policyVersions = [], pinnedVersion, procedureCode, serverFacts, clientFormData }) {
    let matchedVer = null;
    if (pinnedVersion) {
      matchedVer = policyVersions.find((v) => v.version === pinnedVersion) || null;
      if (!matchedVer?.bundle) {
        return {
          usedPolicyVersion: pinnedVersion,
          missingPinnedVersion: true,
          evalResult: {
            decision: 'WAITING_SOURCE',
            policyVersion: pinnedVersion,
            procedureCode: procedureCode || null,
            message: `Không tìm thấy cấu hình quy chế gốc "${pinnedVersion}" đã ghim cho hồ sơ — giữ nguyên trạng thái chờ Cán bộ xử lý (không hồi tố sang bản mới).`,
            trace: [
              {
                nodeId: 'VERSION_PINNING_GUARD',
                label: `Kiểm tra phiên bản quy chế ghim (${pinnedVersion})`,
                sourceClause: 'Nguyên tắc Version Pinning — Cấm hồi tố bất lợi',
                status: 'WAITING_SOURCE',
                decision: 'WAITING_SOURCE',
              },
            ],
          },
        };
      }
    } else {
      matchedVer = policyVersions.find((v) => v.status === 'ACTIVE') || policyVersions[0];
      if (!matchedVer?.bundle) {
        throw new Error('Không tìm thấy cấu hình quy chế hợp lệ cho đơn vị.');
      }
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
      missingPinnedVersion: false,
      evalResult,
    };
  }

  /**
   * Đọc dữ liệu thực tế từ bảng Student & lịch sử hồ sơ khi phục hồi nguồn (không hardcode mọi hồ sơ thành ACTIVE/PAID)
   */
  static async _buildRealStudentFactsForRecovery(db, tenantCode, reqRecord) {
    const student = await db.student.findUnique({ where: { id: reqRecord.studentId } });
    const approvedCount = await db.studentRequest.count({
      where: {
        tenantCode,
        studentId: reqRecord.studentId,
        status: 'APPROVED',
      },
    });

    let yearsEnrolled = 2;
    if (tenantCode === 'hutech' && student?.studentCode && /^\d{10}$/.test(student.studentCode)) {
      const enrollYear = 2000 + parseInt(student.studentCode.slice(0, 2), 10);
      const diff = new Date().getFullYear() - enrollYear;
      if (Number.isFinite(diff) && diff >= 0 && diff <= 12) yearsEnrolled = diff;
    }

    const debtAmount = Number(student?.tuitionDebt || 0);
    const derivedTuitionStatus = debtAmount > 0 ? 'UNPAID' : 'PAID';
    const rawStatus = String(student?.status || 'ACTIVE').toUpperCase();
    const mappedAcademicStatus =
      rawStatus === 'DROPPED' ? 'DROPPED_OUT' : rawStatus === 'INACTIVE' ? 'RESERVED' : rawStatus;

    return {
      student: {
        academicStatus: mappedAcademicStatus,
        yearsEnrolled,
        enrolledCredits: 18,
      },
      finance: {
        tuitionStatus: derivedTuitionStatus,
        hasValidExtension: derivedTuitionStatus === 'PAID',
        tuitionDebt: debtAmount,
      },
      ocr: {
        receiptVerified: Boolean(reqRecord.contextCapsule?.ocrReceiptVerified ?? false),
        cccdVerified: Boolean(reqRecord.contextCapsule?.ocrCccdVerified ?? false),
      },
      history: { approvedCount },
      source: { erpStatus: 'ONLINE' },
    };
  }

  /**
   * Phục hồi nguồn & Kiểm tra lại toàn bộ hồ sơ còn mở trong nhóm Incident (Transaction Lock + Real Facts + Version Pinning + Append-only CaseCheck)
   */
  static async recoverIncidentGroup({
    tenantCode = 'hutech',
    incidentId,
    actor = 'STAFF',
    recoveredFactsOverride = null,
  }) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const tenant = await TenantPolicyService.getTenantWithVersions(code);

    const txResult = await AuditLogService.runWorkflowTransaction(async (tx) => {
      const incident = await tx.incident.findFirst({
        where: { id: incidentId, tenantCode: code },
      });
      if (!incident) {
        const err = new Error('Không tìm thấy nhóm sự cố nguồn thuộc đơn vị này.');
        err.statusCode = 404;
        throw err;
      }
      if (incident.status === 'RESOLVED') {
        return { alreadyResolved: true, incident, recheckedCount: 0, skippedManualCount: 0, results: [] };
      }

      const affectedIds = Array.isArray(incident.affectedRequestIds) ? incident.affectedRequestIds : [];
      const requests = affectedIds.length
        ? await tx.studentRequest.findMany({
            where: { id: { in: affectedIds }, tenantCode: code },
          })
        : [];

      const results = [];
      let skippedManualCount = 0;

      for (const reqRecord of requests) {
        if (['APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'].includes(reqRecord.status)) {
          skippedManualCount++;
          continue;
        }

        const pinnedVersion = reqRecord.policyVersion || reqRecord.inputData?.policyVersion || 'v1.0';
        const procedureCode = reqRecord.inputData?.procedureCode || reqRecord.contextCapsule?.procedureCode || null;
        const previousDecision = reqRecord.decision || 'WAITING_SOURCE';

        const serverFacts =
          recoveredFactsOverride || (await this._buildRealStudentFactsForRecovery(tx, code, reqRecord));

        const { usedPolicyVersion, evalResult } = this.evaluatePinnedPolicy({
          policyVersions: tenant.policyVersions,
          pinnedVersion,
          procedureCode,
          serverFacts,
          clientFormData: reqRecord.inputData || {},
        });

        const newCheck = await this.recordCaseCheck(
          {
            tenantCode: code,
            requestId: reqRecord.id,
            policyVersion: usedPolicyVersion,
            factSource: `INCIDENT_RECOVERY:${incident.sourceKey}`,
            evaluatedNodes: evalResult.trace || [],
            resultDecision: evalResult.decision,
          },
          tx
        );

        await tx.studentRequest.update({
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
          previousDecision,
          checkIndex: newCheck.checkIndex,
          usedPolicyVersion,
          decision: evalResult.decision,
        });
      }

      const resolvedIncident = await tx.incident.update({
        where: { id: incident.id },
        data: {
          status: 'RESOLVED',
          resolvedBy: actor,
          resolvedAt: new Date(),
        },
      });

      return {
        alreadyResolved: false,
        incident: resolvedIncident,
        recheckedCount: results.length,
        skippedManualCount,
        results,
      };
    });

    if (!txResult.alreadyResolved) {
      await SovereignAuditService.appendEntry({
        tenantCode: code,
        actorId: actor,
        action: 'INCIDENT_GROUP_RECOVERED',
        policyVersion: tenant.policyVersions.find((v) => v.status === 'ACTIVE')?.version || 'v1.0',
        afterState: {
          incidentId: txResult.incident.id,
          recheckedCount: txResult.recheckedCount,
          skippedManualCount: txResult.skippedManualCount,
        },
        piiPayload: { incidentSource: txResult.incident.sourceKey, affectedCount: txResult.recheckedCount },
      });
    }

    return {
      incident: txResult.incident,
      recheckedCount: txResult.recheckedCount,
      skippedManualCount: txResult.skippedManualCount,
      results: txResult.results,
    };
  }
}

export default IncidentRecoveryService;
