// backend/test/phase7-impact-simulator.test.js
// Unit & Safety tests cho Phase 7 — Policy Time-Machine & Impact Simulator:
// - Counterfactual Shadow Replay phát hiện chính xác passToBlock, escalateDeltaPct, riskLevel (CRITICAL/HIGH)
// - 1-Click Safe Transition Mitigation: giảm passToBlock về 0 nhưng TUYỆT ĐỐI từ chối hạ cấp mốc luật cứng (academicStatus/cccdVerified)
// - Zero-PII Guarantee trong kết quả mô phỏng

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildSandboxCohortForTenant,
  simulatePolicyImpactPure,
  applySafeTransitionMitigation,
} from '../services/PolicyImpactSimulatorService.js';
import { DEFAULT_TENANTS } from '../prisma/seedTenants.js';

test('Policy Time-Machine: siết thời hạn Y khoa từ 6 năm xuống 4.5 năm (BLOCK_PRECHECK) -> phát hiện CRITICAL passToBlock & đề xuất 1-Click Mitigation', () => {
  const umpBaseline = structuredClone(DEFAULT_TENANTS.find((t) => t.code === 'ump_hcm').bundle);
  const umpDraft = structuredClone(umpBaseline);

  // Mô phỏng Admin nạp PDF quy chế mới siết hạn đào tạo từ 6 năm xuống 4.5 năm và đặt Chặn cứng (BLOCK_PRECHECK)
  const durationNode = umpDraft.procedures[0].ruleNodes.find((n) =>
    (n.conditionGroup?.conditions || []).some((c) => c.fact === 'student.yearsEnrolled')
  );
  assert.ok(durationNode, 'Phải có mốc thời hạn đào tạo (student.yearsEnrolled) trong ump_hcm');
  durationNode.conditionGroup.conditions[0].value = 4.5;
  durationNode.onMatch.decision = 'BLOCK_PRECHECK';
  durationNode.onMatch.nonBypassable = true;

  const cohort = buildSandboxCohortForTenant('ump_hcm');
  const report = simulatePolicyImpactPure({
    tenantCode: 'ump_hcm',
    baselineVersion: 'v1.0',
    baselineBundle: umpBaseline,
    draftBundle: umpDraft,
    procedureCode: umpDraft.procedures[0].code,
    historicalCases: cohort,
  });

  assert.equal(report.summary.sampleSize, cohort.length);
  assert.ok(report.summary.passToBlock > 0, 'Phải phát hiện các hồ sơ SV năm 5-6 bị lật từ PASS sang BLOCK');
  assert.ok(['HIGH', 'CRITICAL'].includes(report.summary.riskLevel));
  assert.ok(report.mitigationSuggestions.some((m) => m.ruleId === durationNode.id));

  // Áp dụng 1-Click Chuyển tiếp An toàn -> passToBlock tụt về 0 ngay lập tức!
  const { updatedBundle } = applySafeTransitionMitigation({
    draftBundle: umpDraft,
    procedureCode: umpDraft.procedures[0].code,
    ruleId: durationNode.id,
  });

  const safeReport = simulatePolicyImpactPure({
    tenantCode: 'ump_hcm',
    baselineVersion: 'v1.0',
    baselineBundle: umpBaseline,
    draftBundle: updatedBundle,
    procedureCode: updatedBundle.procedures[0].code,
    historicalCases: cohort,
  });

  assert.equal(safeReport.summary.passToBlock, 0);
  assert.ok(safeReport.summary.passToEscalate > 0);
});

test('Policy Time-Machine Safety Guard: TUYỆT ĐỐI cấm hạ cấp mốc luật cứng (student.academicStatus / ocr.cccdVerified) & Zero PII Leak', () => {
  const wardBundle = structuredClone(DEFAULT_TENANTS.find((t) => t.code === 'ward_one_stop').bundle);
  assert.throws(
    () =>
      applySafeTransitionMitigation({
        draftBundle: wardBundle,
        procedureCode: 'WARD_ONE_STOP_PRECHECK',
        ruleId: 'ward_cccd_block',
      }),
    /Không được phép hạ cấp mốc kiểm tra an toàn bắt buộc/
  );

  // Kiểm tra output của simulatePolicyImpactPure tuyệt đối không rò rỉ CCCD hay SĐT
  const hutechBundle = structuredClone(DEFAULT_TENANTS.find((t) => t.code === 'hutech').bundle);
  const cohort = buildSandboxCohortForTenant('hutech');
  const rep = simulatePolicyImpactPure({
    tenantCode: 'hutech',
    baselineVersion: 'v1.0',
    baselineBundle: hutechBundle,
    draftBundle: hutechBundle,
    historicalCases: cohort,
  });

  assert.equal(rep.summary.flippedCount, 0);
  assert.equal(rep.summary.riskLevel, 'LOW');
  const raw = JSON.stringify(rep);
  assert.equal(/079\d{9}/.test(raw), false);
  assert.equal(/@/.test(raw), false);
});
