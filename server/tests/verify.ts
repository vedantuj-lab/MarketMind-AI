import assert from 'node:assert/strict';
import { evaluateCampaignDecision, evaluateExperimentStatistics, diagnoseCampaignRecovery } from '../engine.js';
import { hashPassword, verifyPassword, generateTotpSecret, computeTotpCode, verifyTotpCode } from '../security.js';
import { initDatabase, db } from '../db.js';

initDatabase();

console.log('1. Testing password hashing and TOTP 2FA...');
const pwHash = hashPassword('Governance#2026!');
assert.equal(verifyPassword('Governance#2026!', pwHash), true);
assert.equal(verifyPassword('wrong-password', pwHash), false);

const secret = generateTotpSecret();
const code = computeTotpCode(secret);
assert.equal(verifyTotpCode(secret, code), true);
assert.equal(verifyTotpCode(secret, '000000'), false);

console.log('2. Testing Campaign Decision Engine (all 5 cases)...');
const baseInput = {
  campaignId: 'c1',
  campaignName: 'Test Campaign',
  primaryMetricName: 'CPA',
  primaryTarget: 400,
  observedPrimaryValue: 320,
  secondaryMetricName: 'Refund Rate (%)',
  secondaryLimit: 3.5,
  observedSecondaryValue: 2.0,
  proposedBudget: 100000,
  availableBudget: 500000,
  adSpendLimit: 150000,
  placementEligible: true,
  placementName: 'search_top',
  evidenceStatus: 'confirmed' as const,
  dataFreshnessHours: 12,
};

const validRes = evaluateCampaignDecision(baseInput);
assert.equal(validRes.recommendation, 'approve');
assert.equal(validRes.recommendedBudget, 100000);

const missingEvidenceRes = evaluateCampaignDecision({ ...baseInput, evidenceStatus: 'pending', observedPrimaryValue: null });
assert.equal(missingEvidenceRes.recommendation, 'hold');
assert.equal(missingEvidenceRes.recommendedBudget, 0);

const failedSecondaryRes = evaluateCampaignDecision({ ...baseInput, observedSecondaryValue: 4.8 });
assert.equal(failedSecondaryRes.recommendation, 'hold');

const ineligibleRes = evaluateCampaignDecision({ ...baseInput, placementEligible: false });
assert.equal(ineligibleRes.recommendation, 'pause');

const lowPoolRes = evaluateCampaignDecision({ ...baseInput, availableBudget: 60000 });
assert.equal(lowPoolRes.recommendation, 'reduce');
assert.equal(lowPoolRes.recommendedBudget, 60000);

console.log('3. Testing Experiment statistical significance checks...');
const sig = evaluateExperimentStatistics({ sample_size: 2400, conversions: 120 }, { sample_size: 2400, conversions: 185 });
assert.equal(sig.statisticallySupported, true);
assert.ok(sig.pValue !== null && sig.pValue < 0.05);

const inconc = evaluateExperimentStatistics({ sample_size: 18, conversions: 3 }, { sample_size: 19, conversions: 4 });
assert.equal(inconc.statisticallySupported, false);
assert.equal(inconc.pValue, null);

console.log('4. Testing Campaign Recovery Diagnosis...');
const rec = diagnoseCampaignRecovery({
  evidenceStatus: 'confirmed',
  freshnessHours: 8,
  placementEligible: true,
  secondaryPassed: false,
  cpo: 350,
  target: 400,
  impressions: 50000,
  clicks: 1200,
});
assert.equal(rec.classification, 'Constraint violation');
assert.equal(rec.isEstimate, true);

console.log('5. Verifying isolated Sandbox seed & zero fake user accounts...');
const userCount = (db.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE organization_id = 'org_sandbox_illustrative'`).get() as any).cnt;
assert.equal(userCount, 0, 'Sandbox organization must never contain hardcoded user accounts');
const sbCampCount = (db.prepare(`SELECT COUNT(*) AS cnt FROM campaigns WHERE organization_id = 'org_sandbox_illustrative'`).get() as any).cnt;
assert.equal(sbCampCount, 5);

console.log('All MarketMind AI core engine & security tests passed!');
