// backend/services/TenantPolicyService.js
// Quản lý vòng đời Tenant & TenantPolicyVersion (DRAFT -> LINT -> ACTIVE -> ARCHIVED / ROLLBACK)
// Toàn bộ thao tác đọc-ghi quan trọng chạy bên trong AuditLogService.runWorkflowTransaction(tx) để chống race condition.
// Mọi hành động Publish / Rollback đều ghi dấu vết bất biến vào AuditLogService SHA-256.

import prisma from '../config/prisma.js';
import AuditLogService from './AuditLogService.js';
import { PolicyLinterService } from './PolicyLinterService.js';
import { DynamicPolicyExecutor } from './DynamicPolicyExecutor.js';
import { ensureDefaultTenantsSeeded, computeBundleSha256 } from '../prisma/seedTenants.js';

function nextMinorVersion(versions = []) {
  let maxMajor = 1;
  let maxMinor = 0;
  for (const v of versions) {
    const m = String(v.version || '').match(/^v(\d+)\.(\d+)$/i);
    if (m) {
      const major = Number(m[1]);
      const minor = Number(m[2]);
      if (major > maxMajor || (major === maxMajor && minor > maxMinor)) {
        maxMajor = major;
        maxMinor = minor;
      }
    }
  }
  return `v${maxMajor}.${maxMinor + 1}`;
}

export class TenantPolicyService {
  static async listTenants() {
    const count = await prisma.tenant.count();
    if (count === 0) {
      await ensureDefaultTenantsSeeded();
    }

    const tenants = await prisma.tenant.findMany({
      where: { active: true },
      orderBy: { createdAt: 'asc' },
      include: {
        policyVersions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    return tenants.map((t) => {
      const activeVersion = t.policyVersions.find((v) => v.status === 'ACTIVE') || t.policyVersions[0] || null;
      const draftVersion = t.policyVersions.find((v) => v.status === 'DRAFT') || null;
      return {
        id: t.id,
        code: t.code,
        name: t.name,
        contactUnit: t.contactUnit,
        domainType: t.domainType,
        settings: t.settings || {},
        activeVersion: activeVersion
          ? {
              id: activeVersion.id,
              version: activeVersion.version,
              status: activeVersion.status,
              sha256Hash: activeVersion.sha256Hash,
              publishedAt: activeVersion.publishedAt,
              bundle: activeVersion.bundle,
              lintReport: activeVersion.lintReport,
            }
          : null,
        draftVersion: draftVersion
          ? {
              id: draftVersion.id,
              version: draftVersion.version,
              status: draftVersion.status,
              bundle: draftVersion.bundle,
              lintReport: draftVersion.lintReport,
              updatedAt: draftVersion.updatedAt,
            }
          : null,
        versionCount: t.policyVersions.length,
      };
    });
  }

  static async getTenantWithVersions(tenantCode, db = prisma) {
    if (db === prisma) {
      const count = await prisma.tenant.count();
      if (count === 0) {
        await ensureDefaultTenantsSeeded();
      }
    }

    const tenant = await db.tenant.findUnique({
      where: { code: tenantCode },
      include: {
        policyVersions: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!tenant) {
      const err = new Error(`Không tìm thấy đơn vị (tenant) với mã "${tenantCode}".`);
      err.statusCode = 404;
      throw err;
    }
    return tenant;
  }

  static async updateTenantMetadata(tenantCode, { name, contactUnit, settings, user = null }) {
    return AuditLogService.runWorkflowTransaction(async (tx) => {
      const tenant = await this.getTenantWithVersions(tenantCode, tx);
      const nextName = name ? String(name).trim() : tenant.name;
      const nextContactUnit = contactUnit ? String(contactUnit).trim() : tenant.contactUnit;
      const mergedSettings =
        settings && typeof settings === 'object'
          ? { ...(tenant.settings && typeof tenant.settings === 'object' ? tenant.settings : {}), ...settings }
          : tenant.settings;

      const updated = await tx.tenant.update({
        where: { code: tenantCode },
        data: {
          name: nextName,
          contactUnit: nextContactUnit,
          settings: mergedSettings,
        },
      });

      // BẢO TOÀN BẤT BIẾN SHA-256 (P0): Tuyệt đối KHÔNG mutate bundle của bản ACTIVE đã Publish.
      // Chỉ đồng bộ tenantName & contactUnit vào bản DRAFT (nếu có); bản ACTIVE giữ nguyên hash đã ký trong AuditLog.
      for (const ver of tenant.policyVersions.filter((v) => v.status === 'DRAFT')) {
        if (ver.bundle && typeof ver.bundle === 'object') {
          await tx.tenantPolicyVersion.update({
            where: { id: ver.id },
            data: {
              bundle: {
                ...ver.bundle,
                tenantName: nextName,
                contactUnit: nextContactUnit,
                domainType: tenant.domainType,
              },
            },
          });
        }
      }

      await AuditLogService._executeRecordLog(
        {
          tenantCode: tenant.code,
          actorType: user?.role === 'DEAN' ? 'DEAN' : user?.role === 'ADMIN' ? 'ADMIN' : 'STAFF',
          actorId: user?.id || null,
          userId: user?.id || null,
          action: 'TENANT_METADATA_UPDATE',
          decision: 'UPDATED',
          reason: `[${tenant.code}] Cập nhật thông tin đơn vị & SLA/Email`,
          inputSnapshot: { tenantId: tenant.code, name: nextName, contactUnit: nextContactUnit, settings: mergedSettings },
          beforeState: { name: tenant.name, contactUnit: tenant.contactUnit, settings: tenant.settings },
          afterState: { name: nextName, contactUnit: nextContactUnit, settings: mergedSettings },
        },
        tx
      );

      return updated;
    });
  }

  /**
   * Lưu bản nháp DRAFT cho Tenant (chạy trong transaction lock để tránh trùng version khi gọi đồng thời)
   */
  static async saveDraft(tenantCode, { bundle, changeSummary = 'Cập nhật bản nháp quy chế', actor = 'admin' }) {
    if (!bundle || typeof bundle !== 'object' || Array.isArray(bundle) || !Array.isArray(bundle.procedures)) {
      const err = new Error('Cấu trúc bundle không hợp lệ (bắt buộc là object chứa mảng procedures[]).');
      err.statusCode = 400;
      throw err;
    }
    return AuditLogService.runWorkflowTransaction(async (tx) => {
      const tenant = await this.getTenantWithVersions(tenantCode, tx);
      const normalizedBundle = {
        ...bundle,
        tenantId: tenant.code,
        tenantName: bundle?.tenantName || tenant.name,
        contactUnit: bundle?.contactUnit || tenant.contactUnit,
        domainType: bundle?.domainType || tenant.domainType,
      };

      const lintReport = PolicyLinterService.lintBundle(normalizedBundle);
      const existingDraft = tenant.policyVersions.find((v) => v.status === 'DRAFT');

      if (existingDraft) {
        return tx.tenantPolicyVersion.update({
          where: { id: existingDraft.id },
          data: {
            bundle: { ...normalizedBundle, version: existingDraft.version, status: 'DRAFT' },
            lintReport,
            changeSummary,
            createdBy: actor,
          },
        });
      }

      const newVersion = nextMinorVersion(tenant.policyVersions);
      return tx.tenantPolicyVersion.create({
        data: {
          tenantId: tenant.id,
          version: newVersion,
          status: 'DRAFT',
          bundle: { ...normalizedBundle, version: newVersion, status: 'DRAFT' },
          lintReport,
          changeSummary,
          createdBy: actor,
        },
      });
    });
  }

  /**
   * Publish phiên bản DRAFT (hoặc bundle truyền lên) thành ACTIVE.
   * BẮT BUỘC đạt Policy Linter (toàn bộ procedures[]) và chạy atomic trong transaction lock.
   */
  static async publishPolicy(tenantCode, { bundle = null, changeSummary = 'Xuất bản quy chế mới', user = null }) {
    return AuditLogService.runWorkflowTransaction(async (tx) => {
      const tenant = await this.getTenantWithVersions(tenantCode, tx);
      const existingDraft = tenant.policyVersions.find((v) => v.status === 'DRAFT');
      const activeBefore = tenant.policyVersions.find((v) => v.status === 'ACTIVE');

      const targetBundle = bundle || existingDraft?.bundle;
      if (!targetBundle) {
        const err = new Error('Không có bản nháp (DRAFT) hoặc cấu hình quy chế nào để xuất bản.');
        err.statusCode = 422;
        throw err;
      }

      const bundleWithDomain = {
        ...targetBundle,
        domainType: targetBundle.domainType || tenant.domainType,
      };

      const lintReport = PolicyLinterService.lintBundle(bundleWithDomain);
      if (!lintReport.sovereignCompliancePassed) {
        const err = new Error(
          'Chưa đạt kiểm định an toàn Policy Linter (Sovereign Compliance Blocked). Vui lòng xử lý các lỗi đỏ trước khi Publish.'
        );
        err.statusCode = 422;
        err.lintReport = lintReport;
        throw err;
      }

      const publishVersion = existingDraft ? existingDraft.version : nextMinorVersion(tenant.policyVersions);
      const finalBundle = {
        ...bundleWithDomain,
        tenantId: tenant.code,
        tenantName: targetBundle.tenantName || tenant.name,
        contactUnit: targetBundle.contactUnit || tenant.contactUnit,
        version: publishVersion,
        status: 'ACTIVE',
      };
      const sha256Hash = computeBundleSha256(finalBundle);

      // Đưa toàn bộ phiên bản ACTIVE cũ (nếu có) sang ARCHIVED
      if (activeBefore) {
        await tx.tenantPolicyVersion.updateMany({
          where: { tenantId: tenant.id, status: 'ACTIVE' },
          data: { status: 'ARCHIVED' },
        });
      }

      const published = existingDraft
        ? await tx.tenantPolicyVersion.update({
            where: { id: existingDraft.id },
            data: {
              status: 'ACTIVE',
              bundle: finalBundle,
              lintReport,
              sha256Hash,
              changeSummary,
              createdBy: user?.username || user?.fullName || 'admin',
              publishedAt: new Date(),
            },
          })
        : await tx.tenantPolicyVersion.create({
            data: {
              tenantId: tenant.id,
              version: publishVersion,
              status: 'ACTIVE',
              bundle: finalBundle,
              lintReport,
              sha256Hash,
              changeSummary,
              createdBy: user?.username || user?.fullName || 'admin',
              publishedAt: new Date(),
            },
          });

      await AuditLogService._executeRecordLog(
        {
          tenantCode: tenant.code,
          actorType: user?.role === 'DEAN' ? 'DEAN' : user?.role === 'ADMIN' ? 'ADMIN' : 'STAFF',
          actorId: user?.id || null,
          userId: user?.id || null,
          action: 'POLICY_STUDIO_PUBLISH',
          decision: 'ACTIVE',
          reason: `[${tenant.code}] Publish quy chế ${publishVersion}: ${changeSummary}`,
          inputSnapshot: {
            tenantId: tenant.code,
            policyVersion: publishVersion,
            bundleSha256: sha256Hash,
            sovereignCompliancePassed: true,
          },
          beforeState: activeBefore ? { version: activeBefore.version, sha256Hash: activeBefore.sha256Hash } : null,
          afterState: { version: publishVersion, sha256Hash },
        },
        tx
      );

      return { published, lintReport };
    });
  }

  /**
   * Rollback 1-Click về một phiên bản ARCHIVED đã từng được Publish hợp lệ (chống bypass Policy Linter bằng DRAFT)
   */
  static async rollbackPolicy(tenantCode, { targetVersionId, user = null }) {
    return AuditLogService.runWorkflowTransaction(async (tx) => {
      const tenant = await this.getTenantWithVersions(tenantCode, tx);
      const target = tenant.policyVersions.find((v) => v.id === targetVersionId || v.version === targetVersionId);
      if (!target) {
        const err = new Error(`Không tìm thấy phiên bản quy chế "${targetVersionId}" của đơn vị "${tenantCode}".`);
        err.statusCode = 404;
        throw err;
      }

      // Chốt chặn bảo mật P0: Tuyệt đối chỉ cho rollback về phiên bản ARCHIVED có chữ ký SHA-256 và đã pass Linter
      if (target.status !== 'ARCHIVED') {
        const err = new Error(
          `Chỉ được phép Rollback về phiên bản đã xuất bản trước đó (ARCHIVED). Phiên bản "${target.version}" hiện đang ở trạng thái ${target.status}.`
        );
        err.statusCode = 422;
        throw err;
      }
      if (!target.sha256Hash || target.lintReport?.sovereignCompliancePassed !== true) {
        const err = new Error(
          `Từ chối Rollback: Phiên bản "${target.version}" thiếu chữ ký SHA-256 hoặc chưa đạt Sovereign Compliance Passed.`
        );
        err.statusCode = 422;
        throw err;
      }

      const activeBefore = tenant.policyVersions.find((v) => v.status === 'ACTIVE');

      await tx.tenantPolicyVersion.updateMany({
        where: { tenantId: tenant.id, status: 'ACTIVE' },
        data: { status: 'ARCHIVED' },
      });

      const restored = await tx.tenantPolicyVersion.update({
        where: { id: target.id },
        data: { status: 'ACTIVE' },
      });

      await AuditLogService._executeRecordLog(
        {
          tenantCode: tenant.code,
          actorType: user?.role === 'DEAN' ? 'DEAN' : user?.role === 'ADMIN' ? 'ADMIN' : 'STAFF',
          actorId: user?.id || null,
          userId: user?.id || null,
          action: 'POLICY_STUDIO_ROLLBACK',
          decision: 'ACTIVE',
          reason: `[${tenant.code}] Rollback quy chế từ ${activeBefore?.version || 'none'} về ${target.version}`,
          inputSnapshot: {
            tenantId: tenant.code,
            fromVersion: activeBefore?.version || null,
            toVersion: target.version,
            bundleSha256: target.sha256Hash,
          },
        },
        tx
      );

      return restored;
    });
  }

  /**
   * Dry-Run Simulator: chạy thử DynamicPolicyExecutor trên bundle đang chỉnh sửa hoặc bản ACTIVE
   */
  static async dryRun(tenantCode, { bundle = null, procedureCode = null, serverFacts = {}, clientFormData = {} }) {
    const tenant = await this.getTenantWithVersions(tenantCode);
    const activeVersion = tenant.policyVersions.find((v) => v.status === 'ACTIVE') || tenant.policyVersions[0];
    const targetBundle = bundle || activeVersion?.bundle;
    if (!targetBundle) {
      throw new Error(`Đơn vị "${tenantCode}" chưa có cấu hình quy chế.`);
    }

    return DynamicPolicyExecutor.evaluate({
      bundle: targetBundle,
      procedureCode,
      serverFacts,
      clientFormData,
      policyVersion: targetBundle.version || activeVersion?.version || 'v1.0',
    });
  }
}

export default TenantPolicyService;
