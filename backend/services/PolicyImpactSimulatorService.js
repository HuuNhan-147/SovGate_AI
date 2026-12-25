// backend/services/PolicyImpactSimulatorService.js
// Phase 7 — Policy Time-Machine & Impact Simulator (Mô phỏng Tác động Quy chế trước khi Ban hành)
// Chạy Counterfactual Shadow Replay (Read-Only) so sánh Quy chế ACTIVE hiện tại vs Dự thảo DRAFT mới trên tập hồ sơ lịch sử đã ẩn danh 100% PII.

import crypto from 'crypto';
import prisma from '../config/prisma.js';
import AuditLogService from './AuditLogService.js';
import { TenantPolicyService } from './TenantPolicyService.js';
import { DynamicPolicyExecutor } from './DynamicPolicyExecutor.js';
import { VnptStreamClient } from '../modules/ai-agent/llm/VnptStreamClient.js';

const MAX_HISTORICAL_CASES = 500;
const STATUTORY_LOCKED_FACTS = new Set(['student.academicStatus', 'ocr.cccdVerified']);

/**
 * Tạo tập mẫu ẩn danh đặc thù cho từng Tenant (chỉ dùng bổ sung khi DB Sandbox chưa đủ 20 hồ sơ lịch sử)
 */
export function buildSandboxCohortForTenant(tenantCode = 'hutech') {
  const code = String(tenantCode || 'hutech').trim().toLowerCase();

  if (code === 'ump_hcm') {
    const cases = [];
    const yearsList = [2, 3, 4, 4.5, 5, 5, 5.5, 6, 6.5, 7];
    yearsList.forEach((yrs, idx) => {
      const paid = idx % 4 !== 3;
      const hasExt = idx % 2 === 0;
      cases.push({
        caseRef: `UMP-HIS-${String(idx + 1).padStart(2, '0')}`,
        sourceType: 'SANDBOX_COHORT',
        profileSummary: `SV Y khoa năm ${yrs} · Học phí: ${paid ? 'Đã đóng' : 'Chưa đóng'}${!paid && hasExt ? ' (có gia hạn)' : ''}`,
        serverFacts: {
          student: { academicStatus: idx === 9 ? 'RESERVED' : 'ACTIVE', yearsEnrolled: yrs, enrolledCredits: 20 },
          finance: { tuitionStatus: paid ? 'PAID' : 'UNPAID', hasValidExtension: paid || hasExt, tuitionDebt: paid ? 0 : 12000000 },
          ocr: { receiptVerified: paid, cccdVerified: true },
          history: { approvedCount: idx % 3 },
          source: { erpStatus: 'ONLINE' },
        },
        clientFormData: {
          hospitalName: idx % 2 === 0 ? 'BV Chợ Rẫy' : 'BV Đại học Y Dược',
          clinicalDept: 'Khoa Nội tổng quát',
          startDate: '2026-09-01',
          receiptImage: paid ? 'bien_lai.jpg' : 'don_gia_han.jpg',
        },
      });
    });
    return cases;
  }

  if (code === 'ward_one_stop') {
    const cases = [];
    for (let i = 0; i < 10; i++) {
      const cccdOk = i !== 8;
      const count = i >= 6 ? 3 : i % 3;
      cases.push({
        caseRef: `WARD-HIS-${String(i + 1).padStart(2, '0')}`,
        sourceType: 'SANDBOX_COHORT',
        profileSummary: `Hồ sơ Một cửa · CCCD eKYC: ${cccdOk ? 'Hợp lệ' : 'Chưa khớp'} · Số lần trong kỳ: ${count}`,
        serverFacts: {
          student: { academicStatus: 'ACTIVE', yearsEnrolled: 1, enrolledCredits: 0 },
          finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
          ocr: { receiptVerified: true, cccdVerified: cccdOk },
          history: { approvedCount: count },
          source: { erpStatus: 'ONLINE' },
        },
        clientFormData: {
          citizenPurpose: i % 2 === 0 ? 'Chứng thực bản sao' : 'Hồ sơ bảo trợ xã hội',
          addressDetail: 'Phường An Phú, TP. Thủ Đức',
          cccdImage: 'cccd.jpg',
        },
      });
    }
    return cases;
  }

  // Mặc định: hutech
  const yearsList = [1, 2, 2, 3, 3, 3.5, 4, 4, 4.5, 5];
  return yearsList.map((yrs, idx) => {
    const status = idx === 9 ? 'RESERVED' : 'ACTIVE';
    const paid = idx !== 7;
    return {
      caseRef: `HUTE-HIS-${String(idx + 1).padStart(2, '0')}`,
      sourceType: 'SANDBOX_COHORT',
      profileSummary: `SV năm ${yrs} · Trạng thái: ${status === 'ACTIVE' ? 'Đang học' : 'Bảo lưu'} · Học phí: ${paid ? 'Đã đóng' : 'Chưa đóng'}`,
      serverFacts: {
        student: { academicStatus: status, yearsEnrolled: yrs, enrolledCredits: idx === 8 ? 0 : 18 },
        finance: { tuitionStatus: paid ? 'PAID' : 'UNPAID', hasValidExtension: paid, tuitionDebt: paid ? 0 : 8500000 },
        ocr: { receiptVerified: true, cccdVerified: true },
        history: { approvedCount: idx % 2 },
        source: { erpStatus: 'ONLINE' },
      },
      clientFormData: {
        purpose: idx % 2 === 0 ? 'Làm vé xe buýt' : 'Vay vốn ngân hàng',
        quantity: 1,
        pickupCampus: 'Cơ sở Điện Biên Phủ',
      },
    };
  });
}

function isRuleStatutoryLocked(ruleNode) {
  const conds = ruleNode?.conditionGroup?.conditions || [];
  return conds.some((c) => STATUTORY_LOCKED_FACTS.has(c.fact));
}

/**
 * Hàm thuần chạy Counterfactual Shadow Replay giữa Quy chế ACTIVE (cũ) và DRAFT (mới)
 * Tuyệt đối không ghi DB, không chứa PII thô.
 */
export function simulatePolicyImpactPure({
  tenantCode = 'hutech',
  baselineVersion = 'v1.0',
  baselineBundle,
  draftBundle,
  procedureCode = null,
  historicalCases = [],
}) {
  const startMs = Date.now();
  const baseProcs = Array.isArray(baselineBundle?.procedures) ? baselineBundle.procedures : [];
  const draftProcs = Array.isArray(draftBundle?.procedures) ? draftBundle.procedures : [];
  const targetProcCode = procedureCode || draftProcs[0]?.code || baseProcs[0]?.code || null;
  const draftProc = draftProcs.find((p) => p.code === targetProcCode) || draftProcs[0];

  let unchangedCount = 0;
  let flippedCount = 0;
  let passToBlock = 0;
  let passToEscalate = 0;
  let blockToPass = 0;
  let escalateToBlock = 0;
  let otherFlips = 0;

  let baselinePassCount = 0;
  let baselineEscalateCount = 0;
  let draftEscalateCount = 0;

  const bottleneckMap = new Map();
  const flippedCases = [];

  for (const item of historicalCases) {
    const oldEval = DynamicPolicyExecutor.evaluate({
      bundle: baselineBundle,
      procedureCode: targetProcCode,
      serverFacts: item.serverFacts,
      clientFormData: item.clientFormData,
      policyVersion: baselineVersion,
    });
    const newEval = DynamicPolicyExecutor.evaluate({
      bundle: draftBundle,
      procedureCode: targetProcCode,
      serverFacts: item.serverFacts,
      clientFormData: item.clientFormData,
      policyVersion: 'DRAFT',
    });

    if (oldEval.decision === 'PRECHECK_PASSED') baselinePassCount++;
    if (oldEval.decision === 'ESCALATE_TO_STAFF') baselineEscalateCount++;
    if (newEval.decision === 'ESCALATE_TO_STAFF') draftEscalateCount++;

    if (oldEval.decision === newEval.decision) {
      unchangedCount++;
      continue;
    }

    flippedCount++;
    if (oldEval.decision === 'PRECHECK_PASSED' && newEval.decision === 'BLOCK_PRECHECK') passToBlock++;
    else if (oldEval.decision === 'PRECHECK_PASSED' && newEval.decision === 'ESCALATE_TO_STAFF') passToEscalate++;
    else if (oldEval.decision === 'BLOCK_PRECHECK' && newEval.decision === 'PRECHECK_PASSED') blockToPass++;
    else if (oldEval.decision === 'ESCALATE_TO_STAFF' && newEval.decision === 'BLOCK_PRECHECK') escalateToBlock++;
    else otherFlips++;

    const matchedTrace = (newEval.trace || []).find((t) => t.matched) || null;
    const nodeId = matchedTrace?.nodeId || 'DEFAULT_ACTION';
    const label = matchedTrace?.label || 'Thay đổi điều kiện quy chế';
    const sourceClause = matchedTrace?.sourceClause || newEval.sourceClause || 'Quy chế dự thảo';

    if (!bottleneckMap.has(nodeId)) {
      bottleneckMap.set(nodeId, {
        nodeId,
        label,
        sourceClause,
        impactedCount: 0,
        passToBlockCount: 0,
        newDecision: newEval.decision,
      });
    }
    const b = bottleneckMap.get(nodeId);
    b.impactedCount += 1;
    if (oldEval.decision === 'PRECHECK_PASSED' && newEval.decision === 'BLOCK_PRECHECK') {
      b.passToBlockCount += 1;
    }

    flippedCases.push({
      caseRef: item.caseRef,
      sourceType: item.sourceType || 'SANDBOX_COHORT',
      profileSummary: item.profileSummary,
      oldDecision: oldEval.decision,
      newDecision: newEval.decision,
      triggerNodeId: nodeId,
      triggerNodeLabel: label,
      sourceClause,
    });
  }

  const sampleSize = historicalCases.length;
  const escalateDeltaPct =
    baselineEscalateCount === 0
      ? draftEscalateCount > 0
        ? draftEscalateCount * 100
        : 0
      : Math.round(((draftEscalateCount - baselineEscalateCount) / baselineEscalateCount) * 100);

  const passToBlockPct = baselinePassCount > 0 ? Math.round((passToBlock / baselinePassCount) * 100) : 0;

  let riskLevel = 'LOW';
  if (sampleSize === 0) riskLevel = 'NO_DATA';
  else if (passToBlock > 0 && passToBlockPct >= 20) riskLevel = 'CRITICAL';
  else if (passToBlock > 0 || escalateDeltaPct >= 50) riskLevel = 'HIGH';
  else if (flippedCount > 0) riskLevel = 'MEDIUM';

  const topBottleneckRules = Array.from(bottleneckMap.values()).sort((a, b) => b.impactedCount - a.impactedCount);

  // Sinh gợi ý giảm sốc 1-Click cho các mốc gây chặn oan (KHÔNG bao giờ đề xuất hạ cấp mốc luật cứng academicStatus/cccdVerified)
  const mitigationSuggestions = [];
  for (const b of topBottleneckRules) {
    if (b.passToBlockCount <= 0) continue;
    const ruleNode = (draftProc?.ruleNodes || []).find((n) => n.id === b.nodeId);
    if (!ruleNode || isRuleStatutoryLocked(ruleNode)) continue;

    mitigationSuggestions.push({
      ruleId: ruleNode.id,
      ruleLabel: ruleNode.label,
      sourceClause: ruleNode.sourceClause || b.sourceClause,
      currentDecision: ruleNode.onMatch?.decision || 'BLOCK_PRECHECK',
      suggestedDecision: 'ESCALATE_TO_STAFF',
      affectedPassToBlock: b.passToBlockCount,
      reason: `Chuyển mốc "${ruleNode.label}" từ Chặn cứng sang Chuyển cán bộ xem xét trong giai đoạn chuyển tiếp để giảm ${b.passToBlockCount} hồ sơ bị chặn đột ngột.`,
    });
  }

  const summary = {
    sampleSize,
    unchangedCount,
    flippedCount,
    passToBlock,
    passToBlockPct,
    passToEscalate,
    blockToPass,
    escalateToBlock,
    otherFlips,
    baselinePassCount,
    baselineEscalateCount,
    draftEscalateCount,
    escalateDeltaPct,
    riskLevel,
  };

  const reportHash = crypto
    .createHash('sha256')
    .update(
      AuditLogService.canonicalStringify({
        tenantCode,
        baselineVersion,
        procedureCode: targetProcCode,
        summary,
        topBottleneckRules,
      })
    )
    .digest('hex');

  return {
    tenantCode,
    baselineVersion,
    procedureCode: targetProcCode,
    procedureName: draftProc?.name || targetProcCode || 'Thủ tục',
    durationMs: Date.now() - startMs,
    summary,
    topBottleneckRules,
    mitigationSuggestions,
    flippedCases,
    reportHash,
    simulatedAt: new Date().toISOString(),
  };
}

/**
 * Áp dụng 1-Click Chuyển tiếp An toàn (chỉ cho phép nới mốc không thuộc luật cứng bắt buộc)
 */
export function applySafeTransitionMitigation({ draftBundle, procedureCode, ruleId }) {
  const cloned = structuredClone(draftBundle);
  const procs = Array.isArray(cloned?.procedures) ? cloned.procedures : [];
  const proc = procedureCode ? procs.find((p) => p.code === procedureCode) : procs[0];
  if (!proc) {
    const err = new Error('Không tìm thấy thủ tục cần áp dụng chuyển tiếp an toàn.');
    err.statusCode = 404;
    throw err;
  }

  const node = (proc.ruleNodes || []).find((n) => n.id === ruleId);
  if (!node) {
    const err = new Error(`Không tìm thấy mốc kiểm tra "${ruleId}" trong bản dự thảo.`);
    err.statusCode = 404;
    throw err;
  }

  if (isRuleStatutoryLocked(node)) {
    const err = new Error('Không được phép hạ cấp mốc kiểm tra an toàn bắt buộc (Trạng thái học vụ / Xác thực CCCD).');
    err.statusCode = 422;
    throw err;
  }

  node.onMatch = {
    ...(node.onMatch || {}),
    decision: 'ESCALATE_TO_STAFF',
    nonBypassable: false,
    messageTemplate: `${node.onMatch?.messageTemplate || 'Hồ sơ thuộc diện quy chế mới.'} (Chế độ chuyển tiếp an toàn: chuyển Cán bộ xem xét thay vì chặn cứng).`,
  };

  return { updatedBundle: cloned, modifiedRuleId: node.id, modifiedRuleLabel: node.label };
}

function buildDeterministicAdvisory({ tenantName, baselineVersion, simulation }) {
  const s = simulation.summary;
  const topRule = simulation.topBottleneckRules[0];
  const bullets = [];

  if (s.sampleSize === 0) {
    bullets.push('Chưa có hồ sơ nào của thủ tục này để mô phỏng, nên chưa đánh giá được tác động.');
  } else if (s.flippedCount === 0) {
    bullets.push(
      `Bản dự thảo mới không làm đảo chiều phán quyết của bất kỳ hồ sơ nào trong ${s.sampleSize} hồ sơ đối chiếu so với bản ${baselineVersion}.`
    );
    bullets.push('Khối lượng hồ sơ chuyển Cán bộ duyệt tay giữ nguyên ổn định, đủ điều kiện xuất bản ngay.');
  } else {
    bullets.push(
      `Dự báo có ${s.flippedCount}/${s.sampleSize} hồ sơ bị thay đổi kết quả so với quy chế ${baselineVersion} (trong đó ${s.passToBlock} hồ sơ từ Đủ điều kiện chuyển sang Bị chặn cứng).`
    );
    if (topRule) {
      bullets.push(
        `Điều khoản tác động mạnh nhất: "${topRule.label}" (${topRule.sourceClause}) ảnh hưởng trực tiếp tới ${topRule.impactedCount} hồ sơ.`
      );
    }
    if (s.passToBlock > 0) {
      bullets.push(
        `Khuyến nghị cho Lãnh đạo ${tenantName}: Nên bật chế độ Chuyển tiếp An toàn (chuyển sang Cán bộ thẩm định trong 30 ngày đầu) trước khi siết Chặn cứng để tránh gây bức xúc cho sinh viên/người dân.`
      );
    } else {
      bullets.push(
        `Tải việc hồ sơ chuyển Cán bộ thay đổi ${s.escalateDeltaPct >= 0 ? '+' : ''}${s.escalateDeltaPct}% (${s.baselineEscalateCount} -> ${s.draftEscalateCount} hồ sơ); nên thông báo trước cho bộ phận tiếp nhận.`
      );
    }
  }

  return {
    provider: 'SOVGATE_RIA_ENGINE',
    zeroPiiGuaranteed: true,
    bullets,
  };
}

export class PolicyImpactSimulatorService {
  static async _loadHistoricalCases(tenantCode, { procedureCode, includeSandbox = false } = {}) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    // Lọc theo thủ tục ngay trong truy vấn để giới hạn số lượng không làm sót hồ sơ cần so sánh.
    const where = {
      tenantCode: code,
      verificationRunId: null,
      inputData: { path: ['procedureCode'], equals: procedureCode },
    };
    const [dbReqs, matchingCount] = await Promise.all([
      prisma.studentRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: MAX_HISTORICAL_CASES,
        include: {
          student: { select: { studentCode: true, status: true, tuitionDebt: true } },
        },
      }),
      prisma.studentRequest.count({ where }),
    ]);

    const realCases = dbReqs.map((r, idx) => {
      const debt = Number(r.student?.tuitionDebt || 0);
      const rawStatus = String(r.student?.status || 'ACTIVE').toUpperCase();
      const mappedStatus = rawStatus === 'DROPPED' ? 'DROPPED_OUT' : rawStatus === 'INACTIVE' ? 'RESERVED' : rawStatus;
      let yearsEnrolled = 2;
      if (code === 'hutech' && r.student?.studentCode && /^\d{10}$/.test(r.student.studentCode)) {
        const diff = new Date().getFullYear() - (2000 + parseInt(r.student.studentCode.slice(0, 2), 10));
        if (Number.isFinite(diff) && diff >= 0 && diff <= 12) yearsEnrolled = diff;
      }

      // Tuyệt đối ẩn danh: không đưa họ tên, MSSV, CCCD, SĐT, địa chỉ vào tập replay
      return {
        caseRef: `DB-#${String(idx + 1).padStart(2, '0')}`,
        sourceType: 'DB_RECORD',
        profileSummary: `Hồ sơ trong hệ thống, đã bỏ định danh · Quy chế gốc ${r.policyVersion || 'v1.0'} · Trạng thái SV: ${mappedStatus}`,
        serverFacts: {
          student: { academicStatus: mappedStatus, yearsEnrolled, enrolledCredits: 18 },
          finance: { tuitionStatus: debt > 0 ? 'UNPAID' : 'PAID', hasValidExtension: debt <= 0, tuitionDebt: debt },
          ocr: {
            receiptVerified: Boolean(r.contextCapsule?.ocrReceiptVerified ?? true),
            cccdVerified: Boolean(r.contextCapsule?.ocrCccdVerified ?? true),
          },
          history: { approvedCount: 0 },
          source: { erpStatus: 'ONLINE' },
        },
        clientFormData: {
          purpose: 'Dữ liệu ẩn danh',
          quantity: Number(r.inputData?.quantity || 1),
          pickupCampus: r.inputData?.pickupCampus || 'Cơ sở chính',
          hospitalName: r.inputData?.hospitalName || 'BV Chợ Rẫy',
          clinicalDept: r.inputData?.clinicalDept || 'Khoa Nội',
          startDate: r.inputData?.startDate || '2026-09-01',
          receiptImage: 'receipt_ref',
          citizenPurpose: 'Hồ sơ Một cửa',
          addressDetail: 'Địa chỉ đã ẩn danh',
          cccdImage: 'cccd_ref',
        },
      };
    });

    const sandboxCohort = includeSandbox ? buildSandboxCohortForTenant(code) : [];
    return {
      realDbCount: realCases.length,
      sandboxCohortCount: sandboxCohort.length,
      truncatedCount: Math.max(0, matchingCount - realCases.length),
      cases: [...realCases, ...sandboxCohort],
    };
  }

  static async simulateTenantDraft({ tenantCode, draftBundle, procedureCode = null, includeSandbox = false }) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const tenant = await TenantPolicyService.getTenantWithVersions(code);
    const activeVer = tenant.policyVersions.find((v) => v.status === 'ACTIVE') || tenant.policyVersions[0];
    if (!activeVer?.bundle) {
      const err = new Error('Đơn vị chưa có phiên bản quy chế ACTIVE để làm mốc so sánh.');
      err.statusCode = 404;
      throw err;
    }

    const targetBundle = draftBundle || activeVer.bundle;
    const targetCode = procedureCode || targetBundle.procedures?.[0]?.code || null;
    if (!(activeVer.bundle.procedures || []).some((p) => p.code === targetCode)) {
      const err = new Error('Đây là thủ tục mới, bản ACTIVE chưa có để so sánh.');
      err.statusCode = 422;
      throw err;
    }

    const { realDbCount, sandboxCohortCount, truncatedCount, cases } = await this._loadHistoricalCases(code, {
      procedureCode: targetCode,
      includeSandbox: includeSandbox === true,
    });
    const simulation = simulatePolicyImpactPure({
      tenantCode: code,
      baselineVersion: activeVer.version,
      baselineBundle: activeVer.bundle,
      draftBundle: targetBundle,
      procedureCode: targetCode,
      historicalCases: cases,
    });

    // Zero-PII RIA Brief: chỉ gửi số liệu tổng hợp ẩn danh sang VNPT GenAI nếu đã cấu hình Live, ngược lại dùng bản phân tích xác định <5ms
    let advisory = buildDeterministicAdvisory({
      tenantName: tenant.name,
      baselineVersion: activeVer.version,
      simulation,
    });

    const client = new VnptStreamClient();
    if (simulation.summary.sampleSize > 0 && client.isConfigured()) {
      try {
        const prompt = `Bạn là Cố vấn Chính sách Hành chính (SovGate AI). Dựa trên số liệu mô phỏng tác động ĐÃ ẨN DANH 100% PII sau đây cho đơn vị "${tenant.name}", hãy viết đúng 3 gạch đầu dòng tham mưu ngắn gọn bằng tiếng Việt (không dùng emoji) cho Lãnh đạo trước khi ký ban hành quy chế mới. Trả về JSON { "bullets": ["...", "...", "..."] }.\nSố liệu: ${JSON.stringify({
          baselineVersion: simulation.baselineVersion,
          summary: simulation.summary,
          topBottleneckRules: simulation.topBottleneckRules.slice(0, 3),
        })}`;
        const { data } = await client.generateStructuredJson({
          systemPrompt: 'Chỉ trả về JSON hợp lệ { "bullets": string[] } bằng tiếng Việt hành chính chuẩn mực.',
          userPrompt: prompt,
        });
        if (Array.isArray(data?.bullets) && data.bullets.length > 0) {
          advisory = {
            provider: 'VNPT_GENAI_ZERO_PII',
            zeroPiiGuaranteed: true,
            bullets: data.bullets.slice(0, 4).map((b) => String(b).trim()).filter(Boolean),
          };
        }
      } catch (err) {
        console.warn('[PolicyImpactSimulator] Không lấy được tư vấn từ VNPT GenAI, giữ bản xác định:', err.message);
      }
    }

    return {
      ...simulation,
      datasetMeta: {
        realDbCount,
        sandboxCohortCount,
        truncatedCount,
        // Hồ sơ lưu trong hệ thống chưa có ảnh chụp dữ kiện lúc nộp, nên phải suy ra hoặc giả định.
        assumptions: realDbCount > 0
          ? 'Trạng thái và công nợ lấy theo hiện tại; số tín chỉ, số năm học và kết quả OCR thiếu thì dùng giá trị giả định.'
          : null,
      },
      advisory,
    };
  }
}

export default PolicyImpactSimulatorService;
