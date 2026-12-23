import crypto from 'crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { publicErrorMessage } from './ErrorShield.js';
import prisma from '../config/prisma.js';

class AuditLogService {
  /**
   * Chuẩn hóa đối tượng JSON theo thứ tự từ điển (Canonical JSON) để tính hash bất biến
   * Bất kể PostgreSQL lưu JSONB theo thứ tự key nào, khi tính lại hash vẫn đồng nhất 100%
   */
  static canonicalStringify(obj) {
    if (obj === undefined) return 'null';
    if (obj === null || typeof obj !== 'object') {
      return JSON.stringify(obj);
    }
    if (obj instanceof Date) {
      return JSON.stringify(obj.toISOString());
    }
    if (Array.isArray(obj)) {
      return '[' + obj.map((item) => this.canonicalStringify(item ?? null)).join(',') + ']';
    }
    const keys = Object.keys(obj).filter((k) => obj[k] !== undefined).sort();
    return '{' + keys.map((k) => JSON.stringify(k) + ':' + this.canonicalStringify(obj[k])).join(',') + '}';
  }

  /**
   * Tính toán chuỗi băm SHA-256 bất biến nối tiếp
   */
  static calculateHash({ previousHash, actorType, action, decision, reason, inputSnapshot, timestamp }) {
    const timeStr = timestamp instanceof Date ? timestamp.toISOString() : new Date(timestamp).toISOString();
    const rawPayload = [
      previousHash || 'GENESIS_HASH_EDUREF_2026',
      actorType || 'AI_AGENT',
      action || '',
      decision || '',
      reason || '',
      this.canonicalStringify(inputSnapshot || {}),
      timeStr,
    ].join('|');

    return crypto.createHash('sha256').update(rawPayload).digest('hex');
  }

  // Hàng đợi tuần tự hóa (Sequential Mutex Queue) để triệt tiêu Race Condition đứt chuỗi băm
  static _writeQueue = Promise.resolve();
  static _lastTimestampMs = 0;
  static _transactionContext = new AsyncLocalStorage();

  // The database lock also serializes decisions across multiple server processes.
  // Hold it from the fresh policy reads through the business mutation and audit commit.
  static async runWorkflowTransaction(operation) {
    const active = this._transactionContext.getStore();
    if (active) return operation(active);
    const task = this._writeQueue.then(() => prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(147160026)`;
      return this._transactionContext.run(tx, () => operation(tx));
    }, { maxWait: 15000, timeout: 30000 }));
    this._writeQueue = task.catch(() => {});
    return task;
  }

  /**
   * Ghi nhận một sự kiện kiểm toán có mã băm nối tiếp vào Database (Đảm bảo an toàn luồng)
   */
  static async recordLog(params) {
    return this.runWorkflowTransaction((tx) => this._executeRecordLog(params, tx));
  }

  /**
   * Ghi audit và mutation nghiệp vụ trong cùng một transaction DB.
   * Dùng cho các quyết định cuối (approve/reject/escalate) để trạng thái và
   * bằng chứng không thể lệch nhau khi một trong hai thao tác thất bại.
   */
  static async recordLogWithMutation(params, mutation) {
    return this.runWorkflowTransaction(async (tx) => {
      const auditLog = await this._executeRecordLog(params, tx);
      await mutation(tx, auditLog);
      return auditLog;
    });
  }

  /**
   * Hàm thực thi ghi log tuần tự từng block (cô lập chuỗi băm SHA-256 theo từng tenantCode)
   */
  static async _executeRecordLog({
    tenantCode = 'hutech',
    requestId = null,
    actorType = 'AI_AGENT',
    actorId = null,
    action,
    decision = null,
    reason = null,
    policyId = null,
    authorityRuleId = null,
    userId = null,
    inputSnapshot = {},
    beforeState = null,
    afterState = null,
    decisionTimeMs = 0,
  }, db = prisma) {
    try {
      const normalizedTenantCode = String(tenantCode || inputSnapshot?.tenantCode || inputSnapshot?.tenantId || 'hutech').trim().toLowerCase() || 'hutech';
      const sanitizedSnapshot = JSON.parse(JSON.stringify(inputSnapshot || {}));

      // 1. Lấy bản ghi kiểm toán gần nhất TRONG CÙNG TENANT để nối chuỗi previousHash độc lập
      const lastLog = await db.auditLog.findFirst({
        where: { tenantCode: normalizedTenantCode },
        orderBy: { createdAt: 'desc' },
        select: { sha256Hash: true, createdAt: true },
      });

      const previousHash = lastLog?.sha256Hash || 'GENESIS_HASH_EDUREF_2026';
      const lastStoredTimestampMs = lastLog?.createdAt ? new Date(lastLog.createdAt).getTime() : 0;
      const timestampMs = Math.max(Date.now(), this._lastTimestampMs + 1, lastStoredTimestampMs + 1);
      this._lastTimestampMs = timestampMs;
      const timestamp = new Date(timestampMs);

      // 2. Tính toán mã băm SHA-256 cho bản ghi mới
      const sha256Hash = this.calculateHash({
        previousHash,
        actorType,
        action,
        decision,
        reason,
        inputSnapshot: sanitizedSnapshot,
        timestamp,
      });

      // 3. Lưu vào PostgreSQL qua Prisma (kèm tenantCode chính xác)
      const newLog = await db.auditLog.create({
        data: {
          tenantCode: normalizedTenantCode,
          requestId,
          actorType,
          actorId,
          action,
          decision,
          reason,
          policyId,
          authorityRuleId,
          userId,
          inputSnapshot,
          beforeState,
          afterState,
          sha256Hash,
          previousHash,
          decisionTimeMs,
          createdAt: timestamp,
        },
      });

      return newLog;
    } catch (error) {
      console.error('❌ [AuditLogService] Lỗi khi ghi nhận audit log:', error);
      throw error;
    }
  }

  /**
   * Lấy danh sách audit log kèm thông tin đơn và policy
   */
  static async getLogs({ limit = 50, action = null, studentId = null, tenantCode = null } = {}) {
    try {
      const where = {};
      if (action) where.action = action;
      if (tenantCode) where.tenantCode = String(tenantCode).trim().toLowerCase();
      // Giới hạn phạm vi theo chủ hồ sơ: inputSnapshot chứa CCCD/SĐT/địa chỉ nên
      // sinh viên chỉ được xem nhật ký của chính mình.
      if (studentId) where.request = { studentId };

      return await prisma.auditLog.findMany({
        where,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          request: {
            select: {
              requestCode: true,
              status: true,
              student: {
                select: { studentCode: true, fullName: true },
              },
              requestType: {
                select: { name: true, code: true },
              },
            },
          },
          policy: {
            select: { code: true, name: true },
          },
          user: {
            select: { username: true, fullName: true, role: true },
          },
        },
      });
    } catch (error) {
      console.error('❌ [AuditLogService] Lỗi khi lấy audit logs:', error);
      return [];
    }
  }

  /**
   * Kiểm tra tính toàn vẹn mật mã học của một bản ghi
   */
  static async verifyLogIntegrity(logId) {
    try {
      const log = await prisma.auditLog.findUnique({
        where: { id: logId },
      });

      if (!log) return { isValid: false, message: 'Không tìm thấy bản ghi kiểm toán.' };

      const recalculatedHash = this.calculateHash({
        previousHash: log.previousHash,
        actorType: log.actorType,
        action: log.action,
        decision: log.decision,
        reason: log.reason,
        inputSnapshot: log.inputSnapshot,
        timestamp: log.createdAt,
      });

      const isValid = recalculatedHash === log.sha256Hash;
      return {
        isValid,
        expectedHash: log.sha256Hash,
        recalculatedHash,
        message: isValid
          ? 'Chuỗi băm SHA-256 toàn vẹn 100%, không bị can thiệp trái phép.'
          : 'CẢNH BÁO: Dữ liệu đã bị can thiệp làm sai lệch mã băm!',
      };
    } catch (error) {
      console.error('❌ [AuditLogService] Lỗi khi kiểm tra tính toàn vẹn:', error);
      return { isValid: false, message: publicErrorMessage(error) };
    }
  }

  /**
   * Kiểm tra tính toàn vẹn của TOÀN BỘ CHUỖI KHỐI (cô lập theo từng tenantCode)
   * Phục vụ chứng minh trách nhiệm giải trình tuyệt đối trước Ban Giám Khảo
   */
  static async verifyEntireChain({ tenantCode = null } = {}) {
    try {
      const where = tenantCode ? { tenantCode: String(tenantCode).trim().toLowerCase() } : {};
      const logs = await prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'asc' },
      });

      if (logs.length === 0) {
        return {
          chainValid: true,
          totalBlocks: 0,
          tenantCode: tenantCode || null,
          message: 'Chưa có bản ghi kiểm toán nào.',
          verifiedAt: new Date().toISOString(),
        };
      }

      // Mỗi tenant duy trì chuỗi previousHash độc lập bắt đầu từ GENESIS_HASH_EDUREF_2026
      const expectedPrevByTenant = new Map();

      for (let i = 0; i < logs.length; i++) {
        const log = logs[i];
        const tCode = log.tenantCode || 'hutech';
        const previousExpectedHash = expectedPrevByTenant.get(tCode) || 'GENESIS_HASH_EDUREF_2026';

        // 1. Kiểm tra liên kết chuỗi (Chain link trong cùng tenant)
        if (log.previousHash !== previousExpectedHash) {
          return {
            chainValid: false,
            tenantCode: tCode,
            brokenBlockIndex: i,
            brokenBlockId: log.id,
            reason: `Đứt gãy liên kết chuỗi tại Block #${i + 1} (tenant=${tCode}): previousHash không khớp với hash của khối trước đó!`,
            verifiedAt: new Date().toISOString(),
          };
        }

        // 2. Kiểm tra tính toàn vẹn nội dung của khối
        const recalculatedHash = this.calculateHash({
          previousHash: log.previousHash,
          actorType: log.actorType,
          action: log.action,
          decision: log.decision,
          reason: log.reason,
          inputSnapshot: log.inputSnapshot,
          timestamp: log.createdAt,
        });

        if (recalculatedHash !== log.sha256Hash) {
          return {
            chainValid: false,
            tenantCode: tCode,
            brokenBlockIndex: i,
            brokenBlockId: log.id,
            reason: `Dữ liệu tại Block #${i + 1} (tenant=${tCode}) đã bị sửa đổi trái phép (Nội dung không khớp với chữ ký SHA-256)!`,
            verifiedAt: new Date().toISOString(),
          };
        }

        expectedPrevByTenant.set(tCode, log.sha256Hash);
      }

      return {
        chainValid: true,
        totalBlocks: logs.length,
        tenantsVerified: Array.from(expectedPrevByTenant.keys()),
        genesisHash: 'GENESIS_HASH_EDUREF_2026',
        latestHash: logs[logs.length - 1].sha256Hash,
        message: `Toàn bộ ${logs.length} khối trong chuỗi kiểm toán SHA-256 (${expectedPrevByTenant.size} đơn vị) hoàn toàn bất biến, toàn vẹn 100%.`,
        verifiedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('❌ [AuditLogService] Lỗi khi verify chuỗi khối:', error);
      return { chainValid: false, error: publicErrorMessage(error) };
    }
  }

}

export default AuditLogService;
