import test from 'node:test';
import assert from 'node:assert/strict';

import prisma from '../config/prisma.js';
import { TenantPolicyService } from '../services/TenantPolicyService.js';
import PolicyImpactSimulatorService from '../services/PolicyImpactSimulatorService.js';
import { VnptStreamClient } from '../modules/ai-agent/llm/VnptStreamClient.js';
import { DEFAULT_TENANTS } from '../prisma/seedTenants.js';

const bundle = DEFAULT_TENANTS.find((t) => t.code === 'hutech').bundle;
const procedureCode = bundle.procedures[0].code;

function stub(t, records) {
  const queries = [];
  const original = { model: prisma.studentRequest, load: TenantPolicyService.getTenantWithVersions };
  Object.defineProperty(prisma, 'studentRequest', {
    configurable: true,
    value: {
      findMany: async (query) => { queries.push(query); return records; },
      count: async () => records.length,
    },
  });
  TenantPolicyService.getTenantWithVersions = async () => ({
    name: 'HUTECH',
    policyVersions: [{ status: 'ACTIVE', version: 'v1.0', bundle }],
  });
  t.after(() => {
    Object.defineProperty(prisma, 'studentRequest', { configurable: true, value: original.model });
    TenantPolicyService.getTenantWithVersions = original.load;
  });
  return queries;
}

const record = {
  policyVersion: 'v1.0',
  inputData: { procedureCode, quantity: 1 },
  contextCapsule: {},
  student: { studentCode: '2380600001', status: 'ACTIVE', tuitionDebt: 0 },
};

test('simulation runs on stored cases of the selected procedure only, without synthetic samples', async (t) => {
  const queries = stub(t, [record]);
  const report = await PolicyImpactSimulatorService.simulateTenantDraft({ tenantCode: 'hutech', draftBundle: bundle, procedureCode });
  assert.equal(report.summary.sampleSize, 1);
  assert.deepEqual(report.datasetMeta.sandboxCohortCount, 0);
  assert.equal(report.datasetMeta.realDbCount, 1);
  assert.deepEqual(queries[0].where.inputData, { path: ['procedureCode'], equals: procedureCode });
});

test('synthetic samples are added only when asked for', async (t) => {
  stub(t, []);
  const report = await PolicyImpactSimulatorService.simulateTenantDraft({ tenantCode: 'hutech', draftBundle: bundle, includeSandbox: true });
  assert.ok(report.datasetMeta.sandboxCohortCount > 0);
  assert.equal(report.summary.sampleSize, report.datasetMeta.sandboxCohortCount);
});

test('an empty cohort is reported as no data, never as safe to publish', async (t) => {
  stub(t, []);
  const report = await PolicyImpactSimulatorService.simulateTenantDraft({ tenantCode: 'hutech', draftBundle: bundle });
  assert.equal(report.summary.sampleSize, 0);
  assert.equal(report.summary.riskLevel, 'NO_DATA');
  assert.doesNotMatch(report.advisory.bullets.join(' '), /đủ điều kiện xuất bản/);
});

test('a procedure missing from the active policy cannot be compared', async (t) => {
  stub(t, [record]);
  await assert.rejects(
    PolicyImpactSimulatorService.simulateTenantDraft({ tenantCode: 'hutech', draftBundle: bundle, procedureCode: 'BRAND_NEW' }),
    (err) => err.statusCode === 422,
  );
});

test('advisory text comes from the model client when it is configured', async (t) => {
  stub(t, [record]);
  const { isConfigured, generateStructuredJson } = VnptStreamClient.prototype;
  let prompt;
  VnptStreamClient.prototype.isConfigured = () => true;
  VnptStreamClient.prototype.generateStructuredJson = async (args) => { prompt = args; return { data: { bullets: ['Ý một'] } }; };
  t.after(() => Object.assign(VnptStreamClient.prototype, { isConfigured, generateStructuredJson }));
  const report = await PolicyImpactSimulatorService.simulateTenantDraft({ tenantCode: 'hutech', draftBundle: bundle });
  assert.ok(prompt.systemPrompt && prompt.userPrompt);
  assert.equal(report.advisory.provider, 'VNPT_GENAI_ZERO_PII');
  assert.deepEqual(report.advisory.bullets, ['Ý một']);
});
