export type DemoRole = 'super_admin' | 'agency_admin' | 'marketing_manager' | 'marketing_analyst' | 'client';

export type ChannelName = 'Google Ads' | 'Meta Ads' | 'TikTok Ads' | 'LinkedIn Ads' | 'Amazon Ads';

export type EvidenceVerificationStatus = 'verified' | 'pending' | 'partial' | 'unavailable';

export type CampaignHealth = 'healthy' | 'attention' | 'constraint_failed' | 'evidence_incomplete' | 'paused';

export interface DemoClient {
  id: string;
  name: string;
  industry: string;
  monthlyBudget: number;
  targetRoas: number;
  primaryContact: string;
  status: 'active' | 'review';
}

export interface CampaignDailyPoint {
  date: string;
  spend: number;
  revenue: number;
  efficiency: number;
  evidenceCoverage: number;
}

export interface DemoCampaign {
  id: string;
  clientId: string;
  clientName: string;
  name: string;
  channel: ChannelName;
  objective: string;
  status: 'active' | 'paused' | 'review_required';
  health: CampaignHealth;
  spend: number;
  revenue: number;
  budgetCap: number;
  proposedBudget: number;
  conversions: number | null;
  cpa: number | null;
  cpaTarget: number;
  roas: number | null;
  secondaryMetricName: string;
  secondaryValue: number | null;
  secondaryLimit: number;
  secondaryPassed: boolean;
  evidenceCoverage: number;
  evidenceStatus: EvidenceVerificationStatus;
  freshnessHours: number;
  placement: string;
  placementEligible: boolean;
  recommendation: 'approve' | 'hold' | 'reduce' | 'pause';
  rationale: string;
  dailySeries: CampaignDailyPoint[];
}

export interface DemoCreative {
  id: string;
  campaignId: string;
  campaignName: string;
  clientId: string;
  clientName: string;
  title: string;
  format: 'image' | 'video';
  variant: string;
  channel: ChannelName;
  ctaLabel: string;
  ctaRate: number;
  ctr: number;
  spend: number;
  thumbAccent: string;
  thumbSecondary: string;
  headline: string;
  durationSec: number | null;
  analysisStatus: 'sample_analyzed' | 'insufficient_media_data';
  segments: Array<{
    sec: number;
    label: string;
    retentionPct: number;
    segmentCtr: number;
    note: string;
  }>;
}

export interface DemoEvidence {
  id: string;
  campaignId: string;
  campaignName: string;
  clientId: string;
  metricName: string;
  reportingSource: string;
  definition: string;
  reportingPeriod: string;
  publishedAt: string | null;
  freshnessHours: number;
  status: EvidenceVerificationStatus;
  linkedDecisionId: string | null;
  observedSummary: string;
}

export interface DemoDecision {
  id: string;
  campaignId: string;
  campaignName: string;
  clientId: string;
  clientName: string;
  date: string;
  recommendedAllocation: number;
  approvedAllocation: number;
  owner: string;
  evidenceRefs: string[];
  status: 'approved' | 'rejected' | 'pending' | 'replayed';
  ruleSummary: string;
  snapshotInputs: {
    cpa: number | null;
    cpaTarget: number;
    secondaryValue: number | null;
    secondaryLimit: number;
    evidenceStatus: EvidenceVerificationStatus;
  };
}

export interface DemoMeasurementIssue {
  id: string;
  campaignId: string;
  campaignName: string;
  clientId: string;
  category: 'Missing Report' | 'Delayed Report' | 'Incomplete Reporting Window' | 'Conflicting Metrics' | 'Unverified Source';
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'moderate' | 'low';
  owner: string;
  financialExposure: number;
  detectedDate: string;
  status: 'open' | 'investigating' | 'resolved';
  notes: Array<{ author: string; text: string; date: string }>;
}

export interface DemoExperiment {
  id: string;
  campaignId: string;
  campaignName: string;
  clientId: string;
  title: string;
  status: 'planned' | 'active' | 'completed' | 'inconclusive';
  hypothesis: string;
  primaryMetric: string;
  secondaryMetric: string;
  budget: number;
  durationDays: number;
  arms: Array<{
    name: string;
    sampleSize: number;
    conversions: number;
    secondaryValue: number;
  }>;
  statisticalNote: string;
  significanceSupported: boolean;
}

export interface DemoBudgetAllocation {
  id: string;
  campaignId: string;
  campaignName: string;
  clientId: string;
  clientName: string;
  channel: ChannelName;
  currentSpend: number;
  proposedAllocation: number;
  campaignLimit: number;
  clientLimit: number;
  rationale: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  evidenceStatus: EvidenceVerificationStatus;
}

export interface DemoNotification {
  id: string;
  title: string;
  detail: string;
  severity: 'critical' | 'warning' | 'info';
  route: string;
  date: string;
  read: boolean;
}

export interface DemoActivity {
  id: string;
  actor: string;
  action: string;
  target: string;
  route: string;
  timestamp: string;
}

export interface DemoIntegration {
  id: string;
  name: string;
  category: string;
  status: 'Demo Data — Not Connected' | 'Authentication Required';
  accountLabel: string;
  lastChecked: string;
  syncNote: string;
}

export interface DemoWorkspaceState {
  workspaceName: string;
  reportingPeriod: 'Oct 1–31, 2026' | 'Sep 1–30, 2026' | 'Q3 2026';
  currency: 'USD';
  role: DemoRole;
  selectedClientScope: string; // 'all' or clientId for client role simulation
  totalAvailableBudget: number;
  clients: DemoClient[];
  campaigns: DemoCampaign[];
  creatives: DemoCreative[];
  evidence: DemoEvidence[];
  decisions: DemoDecision[];
  issues: DemoMeasurementIssue[];
  experiments: DemoExperiment[];
  allocations: DemoBudgetAllocation[];
  notifications: DemoNotification[];
  activities: DemoActivity[];
  integrations: DemoIntegration[];
}

export function createInitialDemoState(): DemoWorkspaceState {
  const clients: DemoClient[] = [
    { id: 'cli_aurora', name: 'Aurora Skincare', industry: 'Beauty & D2C', monthlyBudget: 165000, targetRoas: 3.4, primaryContact: 'Elena Vance', status: 'active' },
    { id: 'cli_novafit', name: 'NovaFit Wellness', industry: 'Connected Fitness', monthlyBudget: 140000, targetRoas: 2.9, primaryContact: 'Marcus Thorne', status: 'active' },
    { id: 'cli_urbannest', name: 'UrbanNest Interiors', industry: 'Home & Architecture', monthlyBudget: 120000, targetRoas: 3.1, primaryContact: 'Claire Sato', status: 'review' },
    { id: 'cli_elevate', name: 'Elevate Learning', industry: 'EdTech & Upskilling', monthlyBudget: 95000, targetRoas: 2.6, primaryContact: 'Devon Brooks', status: 'active' },
    { id: 'cli_freshcart', name: 'FreshCart Market', industry: 'Grocery & Delivery', monthlyBudget: 110000, targetRoas: 2.4, primaryContact: 'Priya Nair', status: 'review' },
  ];

  const channels: ChannelName[] = ['Google Ads', 'Meta Ads', 'TikTok Ads', 'LinkedIn Ads', 'Amazon Ads'];
  const objectives = ['Net Revenue Growth', 'Qualified Trial Starts', 'New Customer Acquisition', 'Pipeline SQLs', 'Repeat Order Retention'];
  const secondaryNames = ['Refund Rate (%)', 'Complaint Rate (%)', 'Day-14 Churn (%)', 'Disqualified Lead (%)', 'Return Rate (%)'];
  const placements = ['search_exact_top', 'instagram_reels', 'tiktok_in_feed', 'linkedin_sponsored', 'amazon_sponsored_products'];

  const campaignTitles = [
    'Brand Search Exact Recovery',
    'Clinical Serum Prospecting Reels',
    'Barrier Cream Creator Whitelisting',
    'Retargeting Cart High-Intent',
    'Marketplace Beauty Search Defense',
    'Smart Ring Acquisition Search',
    'Sleep Coaching Video Funnel',
    'HIIT Studio Membership Launch',
    'B2B Corporate Wellness Outreach',
    'Wearable Bundle Retail Search',
    'Modular Sofa Lookbook Carousel',
    'Architect Trade Program LinkedIn',
    'Dining Collection Seasonal Search',
    'Showroom Visit Geo-Lift',
    'Lighting & Decor Sponsored Grid',
    'AI Product Management Cohort',
    'Enterprise L&D Decision Makers',
    'Data Engineering Bootcamp Reels',
    'Career Switcher Intent Search',
    'Executive Certificate Retargeting',
    'Same-Day Produce Search Core',
    'Organic Pantry Trial Creators',
    'Zero-Fee First Basket Meta',
    'Chef Box Subscription Upsell',
    'Weekend Flash Basket Defense',
    'Peptide Launch Shopping Feed',
    'Dermatologist Proof Carousel',
    'Recovery Roller Bundle Search',
    'Studio Trial Offer TikTok',
    'Custom Cabinetry Lead Gen',
    'Interior Design Guide Download',
    'STEM Scholarship Awareness',
    'B2B SaaS Upskilling ABM',
    'Pantry Staples Sponsored Brand',
    'Express Delivery Geo Conquest',
  ];

  // Deterministic 35 campaigns
  const campaigns: DemoCampaign[] = campaignTitles.map((title, idx) => {
    const client = clients[idx % clients.length];
    const channel = channels[(idx + Math.floor(idx / 5)) % channels.length];
    const objective = objectives[idx % objectives.length];
    const secName = secondaryNames[idx % secondaryNames.length];
    const placement = placements[(idx + 1) % placements.length];

    const isMissingEvidence = idx % 7 === 2;
    const isPartialEvidence = idx % 9 === 4;
    const isSecondaryFailed = idx % 6 === 1;
    const isPlacementPaused = idx === 14 || idx === 28;

    const evidenceStatus: EvidenceVerificationStatus = isMissingEvidence
      ? 'pending'
      : isPartialEvidence
        ? 'partial'
        : idx === 31
          ? 'unavailable'
          : 'verified';

    const spend = 8200 + ((idx * 1730) % 21000);
    const budgetCap = Math.round((spend * 1.35) / 500) * 500;
    const proposedBudget = Math.round((spend * (idx % 4 === 0 ? 1.25 : 1.08)) / 500) * 500;
    const cpaTarget = 42 + (idx % 5) * 14;
    const conversions = evidenceStatus === 'unavailable' || evidenceStatus === 'pending' ? null : Math.max(45, Math.round(spend / (cpaTarget * (0.78 + (idx % 4) * 0.14))));
    const cpa = conversions ? Number((spend / conversions).toFixed(2)) : null;
    const roas = conversions ? Number((1.9 + ((idx * 7) % 24) / 10).toFixed(2)) : null;
    const revenue = roas ? Math.round(spend * roas) : 0;

    const secondaryLimit = Number((2.2 + (idx % 4) * 0.8).toFixed(1));
    const secondaryValue =
      evidenceStatus === 'unavailable'
        ? null
        : isSecondaryFailed
          ? Number((secondaryLimit + 0.7).toFixed(2))
          : Number((secondaryLimit - 0.5).toFixed(2));
    const secondaryPassed = secondaryValue !== null && secondaryValue <= secondaryLimit;
    const placementEligible = !isPlacementPaused;
    const freshnessHours = isMissingEvidence ? 74 : isPartialEvidence ? 52 : 6 + (idx % 18);

    const health: CampaignHealth = !placementEligible
      ? 'paused'
      : evidenceStatus !== 'verified' || freshnessHours > 48
        ? 'evidence_incomplete'
        : !secondaryPassed
          ? 'constraint_failed'
          : cpa !== null && cpa > cpaTarget
            ? 'attention'
            : 'healthy';

    const recommendation: DemoCampaign['recommendation'] = !placementEligible
      ? 'pause'
      : evidenceStatus !== 'verified' || !secondaryPassed
        ? 'hold'
        : cpa !== null && cpa > cpaTarget
          ? 'reduce'
          : 'approve';

    const evidenceCoverage = evidenceStatus === 'verified' ? 96 - (idx % 5) : evidenceStatus === 'partial' ? 68 : evidenceStatus === 'pending' ? 42 : 18;

    const rationale =
      recommendation === 'approve'
        ? `Confirmed 7-day settlement with CPA $${cpa} under $${cpaTarget} target and ${secName} (${secondaryValue}%) within ${secondaryLimit}% limit.`
        : recommendation === 'hold'
          ? !secondaryPassed
            ? `${secName} (${secondaryValue}%) exceeded ${secondaryLimit}% constraint ceiling; expansion held.`
            : `Outcome evidence is ${evidenceStatus} (${freshnessHours}h age); investment held until verified.`
          : recommendation === 'reduce'
            ? `Observed CPA ($${cpa}) exceeded $${cpaTarget} target; recommended 30% allocation trim.`
            : `Placement ${placement} failed brand safety policy; campaign paused.`;

    // Deterministic 10-point Oct 2026 series
    const dailySeries: CampaignDailyPoint[] = Array.from({ length: 10 }, (_, d) => {
      const dayNum = 3 * d + 1;
      const factor = 0.85 + ((idx + d) % 5) * 0.08;
      const dSpend = Math.round((spend / 10) * factor);
      const dRev = roas ? Math.round(dSpend * roas * (0.92 + (d % 3) * 0.07)) : 0;
      return {
        date: `Oct ${dayNum}`,
        spend: dSpend,
        revenue: dRev,
        efficiency: dSpend > 0 && dRev > 0 ? Number((dRev / dSpend).toFixed(2)) : 0,
        evidenceCoverage: Math.min(100, Math.max(15, evidenceCoverage + (d % 3) - 1)),
      };
    });

    return {
      id: `CMP-${101 + idx}`,
      clientId: client.id,
      clientName: client.name,
      name: `${client.name.split(' ')[0]} · ${title}`,
      channel,
      objective,
      status: !placementEligible ? 'paused' : health === 'healthy' ? 'active' : 'review_required',
      health,
      spend,
      revenue,
      budgetCap,
      proposedBudget,
      conversions,
      cpa,
      cpaTarget,
      roas,
      secondaryMetricName: secName,
      secondaryValue,
      secondaryLimit,
      secondaryPassed,
      evidenceCoverage,
      evidenceStatus,
      freshnessHours,
      placement,
      placementEligible,
      recommendation,
      rationale,
      dailySeries,
    };
  });

  // 25 Creative Assets
  const thumbPalettes = [
    ['#2A172D', '#E5987E'],
    ['#183B35', '#DCC59B'],
    ['#152238', '#9BB0EA'],
    ['#38271E', '#BD806A'],
    ['#1B1C3D', '#7CE0F4'],
  ];
  const creatives: DemoCreative[] = Array.from({ length: 25 }, (_, i) => {
    const camp = campaigns[i % campaigns.length];
    const isVideo = i % 2 === 0;
    const pal = thumbPalettes[i % thumbPalettes.length];
    return {
      id: `CRT-${201 + i}`,
      campaignId: camp.id,
      campaignName: camp.name,
      clientId: camp.clientId,
      clientName: camp.clientName,
      title: `${camp.name.split('·')[1]?.trim() || camp.name} — Variant ${String.fromCharCode(65 + (i % 3))}`,
      format: isVideo ? 'video' : 'image',
      variant: `v${(i % 3) + 1}.0`,
      channel: camp.channel,
      ctaLabel: i % 3 === 0 ? 'Explore Clinical Proof' : i % 3 === 1 ? 'Start 14-Day Trial' : 'Compare Specifications',
      ctaRate: Number((2.1 + (i % 7) * 0.34).toFixed(2)),
      ctr: Number((1.4 + (i % 6) * 0.28).toFixed(2)),
      spend: Math.round(camp.spend * 0.45),
      thumbAccent: pal[0],
      thumbSecondary: pal[1],
      headline: `Verified outcomes for ${camp.clientName}`,
      durationSec: isVideo ? 24 : null,
      analysisStatus: i % 6 === 5 ? 'insufficient_media_data' : 'sample_analyzed',
      segments: isVideo
        ? [
            { sec: 0, label: '0–4s Opening Hook', retentionPct: 81 - (i % 8), segmentCtr: 0.9, note: 'Sample observation: opening visual establishes category context.' },
            { sec: 4, label: '4–12s Proof Breakdown', retentionPct: 58 - (i % 6), segmentCtr: 1.8, note: 'Sample observation: third-party lab benchmark card shown.' },
            { sec: 12, label: '12–18s Product Detail', retentionPct: 44 - (i % 5), segmentCtr: 2.6, note: 'Sample observation: price/warranty comparison overlay.' },
            { sec: 18, label: '18–24s Primary CTA', retentionPct: 31 - (i % 4), segmentCtr: 3.4, note: 'Sample observation: endcard CTA click concentration.' },
          ]
        : [],
    };
  });

  // 20 Historical Decisions
  const decisions: DemoDecision[] = Array.from({ length: 20 }, (_, i) => {
    const camp = campaigns[i];
    const approvedAmt = camp.recommendation === 'approve' ? camp.proposedBudget : camp.recommendation === 'reduce' ? Math.round(camp.proposedBudget * 0.7) : 0;
    const owners = ['Elena Vance', 'Jordan Alvarez', 'Priya Nair', 'Marcus Thorne'];
    return {
      id: `DEC-${401 + i}`,
      campaignId: camp.id,
      campaignName: camp.name,
      clientId: camp.clientId,
      clientName: camp.clientName,
      date: `2026-10-${String(10 + i).padStart(2, '0')}`,
      recommendedAllocation: approvedAmt,
      approvedAllocation: i % 4 === 3 ? 0 : approvedAmt,
      owner: owners[i % owners.length],
      evidenceRefs: [`EVD-${301 + i}`, `EVD-${321 + i}`],
      status: i % 5 === 4 ? 'pending' : i % 4 === 3 ? 'rejected' : 'approved',
      ruleSummary: camp.rationale,
      snapshotInputs: {
        cpa: camp.cpa,
        cpaTarget: camp.cpaTarget,
        secondaryValue: camp.secondaryValue,
        secondaryLimit: camp.secondaryLimit,
        evidenceStatus: camp.evidenceStatus,
      },
    };
  });

  // 50 Evidence Records
  const sources = ['GA4 Server-Side Ledger', 'Stripe / Shopify Order Settlement', 'Platform Delivery Export', 'CRM Cohort Audit', 'Attribution Postback Log'];
  const evidence: DemoEvidence[] = Array.from({ length: 50 }, (_, i) => {
    const camp = campaigns[i % campaigns.length];
    const dec = decisions[i % decisions.length];
    return {
      id: `EVD-${301 + i}`,
      campaignId: camp.id,
      campaignName: camp.name,
      clientId: camp.clientId,
      metricName: i % 2 === 0 ? `Primary CPA / Revenue (${camp.objective})` : camp.secondaryMetricName,
      reportingSource: sources[i % sources.length],
      definition: i % 2 === 0 ? '7-day click settled net purchase events deduplicated by order_id' : `${camp.secondaryMetricName} tracked at 14-day post-conversion window`,
      reportingPeriod: 'Oct 1–31, 2026',
      publishedAt: camp.evidenceStatus === 'pending' || camp.evidenceStatus === 'unavailable' ? null : `2026-10-${String(12 + (i % 18)).padStart(2, '0')} 09:30 UTC`,
      freshnessHours: camp.freshnessHours,
      status: camp.evidenceStatus,
      linkedDecisionId: dec.id,
      observedSummary:
        camp.evidenceStatus === 'unavailable'
          ? 'No settled conversion denominator returned from source.'
          : `Observed spend $${camp.spend.toLocaleString('en-US')}; ${camp.conversions ?? 'Pending'} settled outcomes.`,
    };
  });

  // 12 Measurement Issues
  const issueCategories: DemoMeasurementIssue['category'][] = [
    'Missing Report',
    'Delayed Report',
    'Incomplete Reporting Window',
    'Conflicting Metrics',
    'Unverified Source',
  ];
  const problemCamps = campaigns.filter((c) => c.health !== 'healthy');
  const issues: DemoMeasurementIssue[] = Array.from({ length: 12 }, (_, i) => {
    const camp = problemCamps[i % problemCamps.length] || campaigns[i];
    const cat = issueCategories[i % issueCategories.length];
    return {
      id: `ISS-${501 + i}`,
      campaignId: camp.id,
      campaignName: camp.name,
      clientId: camp.clientId,
      category: cat,
      title: `${cat} on ${camp.channel} (${camp.id})`,
      description: `Verification check flagged ${cat.toLowerCase()} for ${camp.name}. Secondary guardrail (${camp.secondaryMetricName}) or outcome ledger requires audit before releasing $${camp.proposedBudget.toLocaleString('en-US')}.`,
      severity: i < 3 ? 'critical' : i < 7 ? 'high' : 'moderate',
      owner: i % 2 === 0 ? 'Jordan Alvarez' : 'Priya Nair',
      financialExposure: camp.proposedBudget,
      detectedDate: `2026-10-${String(14 + i).padStart(2, '0')}`,
      status: i === 11 ? 'resolved' : i % 3 === 1 ? 'investigating' : 'open',
      notes: [
        { author: 'Governance Engine', text: `Automated check detected ${cat} during Oct 2026 ingestion cycle.`, date: '2026-10-20' },
      ],
    };
  });

  // 8 Experiments
  const experiments: DemoExperiment[] = Array.from({ length: 8 }, (_, i) => {
    const camp = campaigns[i * 3];
    const statuses: DemoExperiment['status'][] = ['active', 'completed', 'planned', 'inconclusive', 'active', 'completed', 'planned', 'completed'];
    const st = statuses[i];
    const sig = st === 'completed' && i !== 7;
    return {
      id: `EXP-${601 + i}`,
      campaignId: camp.id,
      campaignName: camp.name,
      clientId: camp.clientId,
      title: `Test ${i + 1}: ${camp.clientName} ${i % 2 === 0 ? 'Hook & Proof Creative Split' : 'Landing Verification Holdout'}`,
      status: st,
      hypothesis: `Introducing third-party verification proof in the first 4 seconds improves qualified conversions without increasing ${camp.secondaryMetricName}.`,
      primaryMetric: 'Qualified Conversion Rate (%)',
      secondaryMetric: camp.secondaryMetricName,
      budget: 6500 + i * 1500,
      durationDays: 14,
      arms: [
        { name: 'Control (Baseline)', sampleSize: st === 'planned' ? 0 : st === 'inconclusive' ? 62 : 1850 + i * 120, conversions: st === 'planned' ? 0 : st === 'inconclusive' ? 5 : 88 + i * 7, secondaryValue: 2.4 },
        { name: 'Treatment (Evidence Proof)', sampleSize: st === 'planned' ? 0 : st === 'inconclusive' ? 64 : 1870 + i * 115, conversions: st === 'planned' ? 0 : st === 'inconclusive' ? 7 : 124 + i * 9, secondaryValue: 1.7 },
      ],
      statisticalNote:
        st === 'planned'
          ? 'Planned — awaiting escrow launch; no observations collected.'
          : st === 'inconclusive'
            ? 'Inconclusive: sample size too small (n < 100 per arm); significance not claimed.'
            : sig
              ? 'Sample difference observed across n > 1,800 per arm; secondary guardrail improved.'
              : 'Completed without reaching pre-registered effect threshold; treat as neutral.',
      significanceSupported: sig,
    };
  });

  // 15 Budget Allocations
  const allocations: DemoBudgetAllocation[] = Array.from({ length: 15 }, (_, i) => {
    const camp = campaigns[i];
    const cli = clients.find((c) => c.id === camp.clientId)!;
    return {
      id: `BAL-${701 + i}`,
      campaignId: camp.id,
      campaignName: camp.name,
      clientId: camp.clientId,
      clientName: cli.name,
      channel: camp.channel,
      currentSpend: camp.spend,
      proposedAllocation: camp.proposedBudget,
      campaignLimit: camp.budgetCap,
      clientLimit: cli.monthlyBudget,
      rationale: camp.rationale,
      approvalStatus: camp.recommendation === 'approve' && i < 6 ? 'approved' : 'pending',
      evidenceStatus: camp.evidenceStatus,
    };
  });

  // 10 Notifications
  const notifications: DemoNotification[] = issues.slice(0, 10).map((iss, i) => ({
    id: `NTF-${801 + i}`,
    title: iss.title,
    detail: `Exposure $${iss.financialExposure.toLocaleString('en-US')} · Assigned to ${iss.owner}`,
    severity: iss.severity === 'critical' ? 'critical' : iss.severity === 'high' ? 'warning' : 'info',
    route: i % 2 === 0 ? '/app/measurement-debt' : '/app/budget',
    date: iss.detectedDate,
    read: i > 5,
  }));

  // 20 Activity Records
  const activities: DemoActivity[] = Array.from({ length: 20 }, (_, i) => {
    const dec = decisions[i];
    return {
      id: `ACT-${901 + i}`,
      actor: dec.owner,
      action: dec.status === 'approved' ? 'Approved proof-carrying allocation' : dec.status === 'rejected' ? 'Rejected unverified expansion' : 'Queued decision review',
      target: `${dec.campaignName} (${dec.id})`,
      route: '/app/decisions',
      timestamp: `${dec.date} · ${String(9 + (i % 8)).padStart(2, '0')}:15 UTC`,
    };
  });

  // 7 Integration Records (strictly honest Demo Data — Not Connected)
  const integrations: DemoIntegration[] = [
    { id: 'int_google', name: 'Google Ads', category: 'Paid Search & YouTube', status: 'Demo Data — Not Connected', accountLabel: 'Sample Dataset (No live OAuth)', lastChecked: 'Oct 31, 2026', syncNote: 'Using deterministic October 2026 demo feed.' },
    { id: 'int_meta', name: 'Meta Ads', category: 'Paid Social', status: 'Demo Data — Not Connected', accountLabel: 'Sample Dataset (No live OAuth)', lastChecked: 'Oct 31, 2026', syncNote: 'Using deterministic October 2026 demo feed.' },
    { id: 'int_tiktok', name: 'TikTok Ads', category: 'Short-Form Video', status: 'Demo Data — Not Connected', accountLabel: 'Sample Dataset (No live OAuth)', lastChecked: 'Oct 31, 2026', syncNote: 'Using deterministic October 2026 demo feed.' },
    { id: 'int_linkedin', name: 'LinkedIn Ads', category: 'B2B Pipeline', status: 'Demo Data — Not Connected', accountLabel: 'Sample Dataset (No live OAuth)', lastChecked: 'Oct 31, 2026', syncNote: 'Using deterministic October 2026 demo feed.' },
    { id: 'int_amazon', name: 'Amazon Ads', category: 'Retail Media', status: 'Demo Data — Not Connected', accountLabel: 'Sample Dataset (No live OAuth)', lastChecked: 'Oct 31, 2026', syncNote: 'Using deterministic October 2026 demo feed.' },
    { id: 'int_ga4', name: 'Google Analytics', category: 'Web Outcome Telemetry', status: 'Demo Data — Not Connected', accountLabel: 'Sample Dataset (No live OAuth)', lastChecked: 'Oct 31, 2026', syncNote: 'Using deterministic October 2026 demo feed.' },
    { id: 'int_shopify', name: 'Shopify', category: 'Order & Refund Settlement', status: 'Demo Data — Not Connected', accountLabel: 'Sample Dataset (No live OAuth)', lastChecked: 'Oct 31, 2026', syncNote: 'Using deterministic October 2026 demo feed.' },
  ];

  return {
    workspaceName: 'Northstar Marketing Group',
    reportingPeriod: 'Oct 1–31, 2026',
    currency: 'USD',
    role: 'agency_admin',
    selectedClientScope: 'all',
    totalAvailableBudget: 630000,
    clients,
    campaigns,
    creatives,
    evidence,
    decisions,
    issues,
    experiments,
    allocations,
    notifications,
    activities,
    integrations,
  };
}
