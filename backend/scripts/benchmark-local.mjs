// Đo cục bộ, không cần database hay API key. Chạy: node scripts/benchmark-local.mjs
import fs from 'node:fs';
import { createPiiVault } from '../services/ReversiblePiiVault.js';
import { buildSandboxCohortForTenant, simulatePolicyImpactPure } from '../services/PolicyImpactSimulatorService.js';
import { DEFAULT_TENANTS } from '../prisma/seedTenants.js';

const data = JSON.parse(fs.readFileSync(new URL('../../docs/datasets/benchmark/pii-vault.json', import.meta.url), 'utf8'));

function mask(text, knownPii = null) {
  const vault = createPiiVault({ knownPii });
  const masked = vault.maskText(text);
  const restored = vault.unmask(masked) === text;
  vault.destroy();
  return { masked, restored };
}

const byCategory = {};
let restoredCount = 0;
for (const { category, text, secret } of data.positives) {
  const { masked, restored } = mask(text, category === 'KNOWN_IDENTITY' ? { fullName: secret } : null);
  const row = (byCategory[category] ||= { masked: 0, total: 0 });
  row.total += 1;
  if (!masked.includes(secret)) row.masked += 1;
  if (restored) restoredCount += 1;
}

const falsePositives = data.negatives.filter((text) => mask(text).masked !== text).length;
const outOfScopeMasked = data.outOfScope.filter((text) => mask(text).masked !== text).length;

const bundle = DEFAULT_TENANTS.find((t) => t.code === 'hutech').bundle;
const cases = buildSandboxCohortForTenant('hutech');
const timings = [];
for (let i = 0; i < 50; i += 1) {
  const start = performance.now();
  simulatePolicyImpactPure({ tenantCode: 'hutech', baselineBundle: bundle, draftBundle: bundle, historicalCases: cases });
  timings.push(performance.now() - start);
}
timings.sort((a, b) => a - b);

console.log(JSON.stringify({
  node: process.version,
  piiVault: {
    maskedByCategory: byCategory,
    restored: `${restoredCount}/${data.positives.length}`,
    falsePositives: `${falsePositives}/${data.negatives.length}`,
    outOfScopeMasked: `${outOfScopeMasked}/${data.outOfScope.length}`,
  },
  simulation: {
    cases: cases.length,
    runs: timings.length,
    medianMs: Number(timings[25].toFixed(2)),
    p95Ms: Number(timings[47].toFixed(2)),
  },
}, null, 2));
