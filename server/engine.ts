export interface SimulationInput {
  campaignId: string;
  campaignName: string;
  primaryMetricName: string;
  primaryTarget: number;
  observedPrimaryValue: number | null;
  secondaryMetricName: string;
  secondaryLimit: number;
  observedSecondaryValue: number | null;
  proposedBudget: number;
  availableBudget: number;
  adSpendLimit: number;
  placementEligible: boolean;
  placementName: string;
  evidenceStatus: 'confirmed' | 'pending' | 'unavailable' | 'partial' | 'projected';
  dataFreshnessHours: number;
  experimentCost?: number;
  deadlineDaysRemaining?: number;
}

export interface SimulationCheck {
  rule: string;
  passed: boolean;
  detail: string;
}

export interface SimulationResult {
  recommendation: 'approve' | 'hold' | 'reduce' | 'pause' | 'experiment_only';
  recommendedBudget: number;
  financialExposure: number;
  checks: SimulationCheck[];
  triggeredRules: string[];
  explanation: string;
  decisionBoundary: string;
  isProjection: boolean;
}

export function evaluateCampaignDecision(input: SimulationInput): SimulationResult {
  const checks: SimulationCheck[] = [];
  const triggeredRules: string[] = [];

  const evidenceConfirmed = input.evidenceStatus === 'confirmed';
  checks.push({
    rule: 'Evidence Verification Gate',
    passed: evidenceConfirmed,
    detail: evidenceConfirmed
      ? 'Outcome ledger is confirmed and settled.'
      : `Outcome evidence is "${input.evidenceStatus}"; missing/unsettled evidence cannot be treated as confirmed.`,
  });
  if (!evidenceConfirmed) triggeredRules.push('Evidence Verification Gate');

  const freshnessPassed = input.dataFreshnessHours <= 48;
  checks.push({
    rule: 'Data Freshness <= 48h',
    passed: freshnessPassed,
    detail: freshnessPassed
      ? `Data age is ${input.dataFreshnessHours}h (within 48h window).`
      : `Data age is ${input.dataFreshnessHours}h, exceeding the 48h freshness policy.`,
  });
  if (!freshnessPassed) triggeredRules.push('Data Freshness <= 48h');

  const placementPassed = input.placementEligible;
  checks.push({
    rule: 'Placement Eligibility',
    passed: placementPassed,
    detail: placementPassed
      ? `Placement "${input.placementName}" is eligible.`
      : `Placement "${input.placementName}" failed eligibility policy.`,
  });
  if (!placementPassed) triggeredRules.push('Placement Eligibility');

  const withinCap = input.proposedBudget <= input.adSpendLimit;
  checks.push({
    rule: 'Ad Spend Limit',
    passed: withinCap,
    detail: withinCap
      ? `Proposed ${input.proposedBudget} <= ad spend limit ${input.adSpendLimit}.`
      : `Proposed ${input.proposedBudget} exceeds ad spend limit ${input.adSpendLimit}.`,
  });
  if (!withinCap) triggeredRules.push('Ad Spend Limit');

  const withinPool = input.proposedBudget <= input.availableBudget;
  checks.push({
    rule: 'Available Budget Pool',
    passed: withinPool,
    detail: withinPool
      ? `Proposed ${input.proposedBudget} fits within available ${input.availableBudget}.`
      : `Proposed ${input.proposedBudget} exceeds available budget ${input.availableBudget}.`,
  });
  if (!withinPool) triggeredRules.push('Available Budget Pool');

  const secondaryPassed =
    input.observedSecondaryValue !== null && input.observedSecondaryValue <= input.secondaryLimit;
  checks.push({
    rule: 'Secondary Metric Constraint',
    passed: secondaryPassed,
    detail:
      input.observedSecondaryValue === null
        ? `Secondary metric (${input.secondaryMetricName}) is missing.`
        : secondaryPassed
          ? `${input.secondaryMetricName} (${input.observedSecondaryValue}) <= limit (${input.secondaryLimit}).`
          : `${input.secondaryMetricName} (${input.observedSecondaryValue}) breaches limit (${input.secondaryLimit}).`,
  });
  if (!secondaryPassed) triggeredRules.push('Secondary Metric Constraint');

  const primaryPassed =
    input.observedPrimaryValue !== null && input.observedPrimaryValue <= input.primaryTarget;
  checks.push({
    rule: 'Primary Objective Efficiency',
    passed: primaryPassed,
    detail:
      input.observedPrimaryValue === null
        ? `Primary metric (${input.primaryMetricName}) unavailable.`
        : primaryPassed
          ? `${input.primaryMetricName} (${input.observedPrimaryValue.toFixed(1)}) meets target (${input.primaryTarget}).`
          : `${input.primaryMetricName} (${input.observedPrimaryValue.toFixed(1)}) misses target (${input.primaryTarget}).`,
  });
  if (!primaryPassed) triggeredRules.push('Primary Objective Efficiency');

  let recommendation: SimulationResult['recommendation'] = 'approve';
  let recommendedBudget = Math.min(input.proposedBudget, input.availableBudget, input.adSpendLimit);
  let financialExposure = 0;

  if (!placementPassed) {
    recommendation = 'pause';
    recommendedBudget = 0;
    financialExposure = input.proposedBudget;
  } else if (!evidenceConfirmed || !freshnessPassed) {
    if (input.experimentCost && input.experimentCost > 0 && input.experimentCost <= input.availableBudget) {
      recommendation = 'experiment_only';
      recommendedBudget = input.experimentCost;
      financialExposure = input.experimentCost;
    } else {
      recommendation = 'hold';
      recommendedBudget = 0;
      financialExposure = input.proposedBudget;
    }
  } else if (!secondaryPassed) {
    recommendation = 'hold';
    recommendedBudget = 0;
    financialExposure = input.proposedBudget;
  } else if (!primaryPassed) {
    recommendation = 'reduce';
    recommendedBudget = Math.round(Math.min(input.proposedBudget * 0.5, input.availableBudget, input.adSpendLimit));
    financialExposure = Math.round(recommendedBudget * 0.6);
  } else if (!withinCap || !withinPool) {
    recommendation = 'reduce';
    recommendedBudget = Math.max(0, Math.min(input.availableBudget, input.adSpendLimit));
    financialExposure = Math.round(recommendedBudget * 0.18);
  } else {
    recommendation = 'approve';
    recommendedBudget = input.proposedBudget;
    financialExposure = Math.round(input.proposedBudget * 0.15);
  }

  const boundaryParts: string[] = [];
  if (input.observedSecondaryValue !== null) {
    const headroom = Number((input.secondaryLimit - input.observedSecondaryValue).toFixed(2));
    boundaryParts.push(
      headroom >= 0
        ? `Secondary limit flips decision if ${input.secondaryMetricName} rises above ${input.secondaryLimit} (headroom: ${headroom}).`
        : `Secondary constraint fails by ${Math.abs(headroom)}; requires ${input.secondaryMetricName} <= ${input.secondaryLimit} to unlock approval.`
    );
  }
  boundaryParts.push(`Spending cap boundary: ${Math.min(input.availableBudget, input.adSpendLimit)}.`);

  const explanation =
    triggeredRules.length === 0
      ? `All 7 governance gates passed. Approving ${recommendedBudget} is supported by confirmed outcomes and compliant secondary metrics.`
      : `Decision shifted to "${recommendation.toUpperCase()}" because: ${triggeredRules.join('; ')}.`;

  return {
    recommendation,
    recommendedBudget,
    financialExposure,
    checks,
    triggeredRules,
    explanation,
    decisionBoundary: boundaryParts.join(' '),
    isProjection: true,
  };
}

export interface RecoveryDiagnosis {
  classification:
    | 'Performing well'
    | 'Underperforming'
    | 'Measurement incomplete'
    | 'Constraint violation'
    | 'Delivery problem'
    | 'Creative issue'
    | 'Potential recovery candidate'
    | 'Recommended for pause';
  reason: string;
  estimatedActions: string[];
  isEstimate: true;
}

export function diagnoseCampaignRecovery(params: {
  evidenceStatus: string;
  freshnessHours: number;
  placementEligible: boolean;
  secondaryPassed: boolean;
  cpo: number | null;
  target: number;
  impressions: number;
  clicks: number;
}): RecoveryDiagnosis {
  if (!params.placementEligible) {
    return {
      classification: 'Recommended for pause',
      reason: 'Placement failed brand/policy eligibility requirements.',
      estimatedActions: ['Review placement delivery', 'Reallocate budget to eligible inventory'],
      isEstimate: true,
    };
  }
  if (params.evidenceStatus !== 'confirmed' || params.freshnessHours > 48) {
    return {
      classification: 'Measurement incomplete',
      reason: `Outcome evidence is "${params.evidenceStatus}" (data age ${params.freshnessHours}h).`,
      estimatedActions: ['Wait for pending outcomes', 'Verify conversion measurement'],
      isEstimate: true,
    };
  }
  if (!params.secondaryPassed) {
    return {
      classification: 'Constraint violation',
      reason: 'Secondary guardrail metric exceeded configured threshold despite primary delivery.',
      estimatedActions: ['Resolve secondary metric violations', 'Inspect creative execution', 'Run a controlled creative experiment'],
      isEstimate: true,
    };
  }
  if (params.impressions < 1000 || (params.impressions > 0 && params.clicks / params.impressions < 0.005)) {
    return {
      classification: 'Delivery problem',
      reason: 'Low impression volume or click-through engagement indicates delivery/creative friction.',
      estimatedActions: ['Review audience eligibility', 'Inspect creative execution'],
      isEstimate: true,
    };
  }
  if (params.cpo !== null && params.cpo > params.target) {
    const ratio = params.cpo / params.target;
    if (ratio <= 1.25) {
      return {
        classification: 'Potential recovery candidate',
        reason: `Primary cost per outcome (${params.cpo.toFixed(1)}) is within 25% of target (${params.target}).`,
        estimatedActions: ['Run a controlled creative experiment', 'Inspect creative execution', 'Review placement delivery'],
        isEstimate: true,
      };
    }
    return {
      classification: 'Underperforming',
      reason: `Primary cost per outcome (${params.cpo.toFixed(1)}) exceeds target (${params.target}) by >25%.`,
      estimatedActions: ['Run a controlled creative experiment', 'Verify conversion measurement'],
      isEstimate: true,
    };
  }
  return {
    classification: 'Performing well',
    reason: 'Confirmed outcomes meet primary target and pass all secondary constraints.',
    estimatedActions: ['Maintain measurement cadence', 'Monitor secondary metric headroom'],
    isEstimate: true,
  };
}

// Two-proportion z-test for A/B experiment verification (honest significance checking)
export function evaluateExperimentStatistics(
  control: { sample_size: number; conversions: number },
  treatment: { sample_size: number; conversions: number }
) {
  if (control.sample_size < 30 || treatment.sample_size < 30 || control.conversions < 5 || treatment.conversions < 5) {
    return {
      statisticallySupported: false,
      pValue: null,
      ciLower: null,
      ciUpper: null,
      diffPct: null,
      conclusion: 'Inconclusive: sample size or conversion count too small for normal-approximation significance test.',
    };
  }
  const p1 = control.conversions / control.sample_size;
  const p2 = treatment.conversions / treatment.sample_size;
  const pPool = (control.conversions + treatment.conversions) / (control.sample_size + treatment.sample_size);
  const sePool = Math.sqrt(pPool * (1 - pPool) * (1 / control.sample_size + 1 / treatment.sample_size));
  const seUnpooled = Math.sqrt((p1 * (1 - p1)) / control.sample_size + (p2 * (1 - p2)) / treatment.sample_size);

  if (sePool === 0 || seUnpooled === 0) {
    return {
      statisticallySupported: false,
      pValue: null,
      ciLower: null,
      ciUpper: null,
      diffPct: Number(((p2 - p1) * 100).toFixed(2)),
      conclusion: 'Inconclusive: zero variance across arms.',
    };
  }

  const z = (p2 - p1) / sePool;
  // Two-tailed p-value approximation via erf
  const pValue = 2 * (1 - normalCdf(Math.abs(z)));
  const diff = p2 - p1;
  const margin = 1.96 * seUnpooled;

  const significant = pValue < 0.05;
  return {
    statisticallySupported: significant,
    pValue: Number(pValue.toFixed(4)),
    ciLower: Number(((diff - margin) * 100).toFixed(2)),
    ciUpper: Number(((diff + margin) * 100).toFixed(2)),
    diffPct: Number((diff * 100).toFixed(2)),
    conclusion: significant
      ? `Statistically supported difference (${(diff * 100).toFixed(2)}%, p=${pValue.toFixed(4)} < 0.05).`
      : `Not statistically significant at alpha=0.05 (p=${pValue.toFixed(4)}). Treat as inconclusive.`,
  };
}

function normalCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * x);
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const prob =
    d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return 1 - prob;
}
