import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'marketmind.sqlite');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS organizations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      org_type TEXT NOT NULL CHECK (org_type IN ('agency', 'enterprise', 'brand', 'sandbox')),
      currency TEXT NOT NULL DEFAULT 'INR',
      total_budget REAL NOT NULL DEFAULT 0,
      experiment_reserve_pct REAL NOT NULL DEFAULT 10,
      approval_threshold REAL NOT NULL DEFAULT 50000,
      subscription_plan TEXT NOT NULL DEFAULT 'governance_pro',
      is_sandbox INTEGER NOT NULL DEFAULT 0,
      onboarding_step INTEGER NOT NULL DEFAULT 1,
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('super_admin', 'agency_admin', 'marketing_manager', 'client')),
      organization_id TEXT NOT NULL,
      client_id TEXT,
      email_verified INTEGER NOT NULL DEFAULT 0,
      two_factor_enabled INTEGER NOT NULL DEFAULT 0,
      two_factor_secret TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending')),
      last_login_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS organization_members (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('super_admin', 'agency_admin', 'marketing_manager', 'client')),
      assigned_client_ids TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      user_agent TEXT,
      ip_address TEXT,
      remember_me INTEGER NOT NULL DEFAULT 0,
      revoked INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      used INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS email_verification_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      used INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS invitations (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('agency_admin', 'marketing_manager', 'client')),
      client_id TEXT,
      token_hash TEXT NOT NULL UNIQUE,
      invited_by TEXT NOT NULL,
      accepted INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (invited_by) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS clients (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      name TEXT NOT NULL,
      industry TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      monthly_budget REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS advertising_platforms (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      client_id TEXT NOT NULL,
      case_id TEXT,
      name TEXT NOT NULL,
      platform TEXT NOT NULL,
      objective TEXT NOT NULL,
      primary_metric_name TEXT NOT NULL,
      primary_metric_target REAL NOT NULL,
      secondary_metric_name TEXT NOT NULL,
      secondary_metric_limit REAL NOT NULL,
      allocated_budget REAL NOT NULL DEFAULT 0,
      proposed_budget REAL NOT NULL DEFAULT 0,
      spent_budget REAL NOT NULL DEFAULT 0,
      ad_spend_limit REAL NOT NULL DEFAULT 0,
      placement TEXT NOT NULL DEFAULT 'feed',
      placement_eligible INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active',
      health_status TEXT NOT NULL DEFAULT 'healthy',
      deadline_date TEXT,
      as_of_date TEXT NOT NULL,
      dataset_version TEXT NOT NULL DEFAULT 'v1.0',
      is_sandbox INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS campaign_requests (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      case_id TEXT NOT NULL,
      requested_amount REAL NOT NULL,
      as_of_date TEXT NOT NULL,
      brief_summary TEXT,
      status TEXT NOT NULL DEFAULT 'evaluated',
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS advertisements (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      variant_name TEXT NOT NULL,
      headline TEXT,
      cta_label TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS creative_assets (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      client_id TEXT NOT NULL,
      campaign_id TEXT,
      title TEXT NOT NULL,
      asset_type TEXT NOT NULL CHECK (asset_type IN ('image', 'video')),
      version TEXT NOT NULL DEFAULT 'v1',
      file_url TEXT,
      mime_type TEXT,
      file_size_bytes INTEGER DEFAULT 0,
      ad_copy TEXT,
      cta_text TEXT,
      cta_timestamp_sec REAL,
      duration_sec REAL,
      analysis_status TEXT NOT NULL DEFAULT 'insufficient_media_data' CHECK (analysis_status IN ('analysis_pending', 'analysis_completed', 'analysis_failed', 'insufficient_media_data')),
      analysis_notes TEXT,
      tags_json TEXT NOT NULL DEFAULT '[]',
      scenes_json TEXT NOT NULL DEFAULT '[]',
      timestamps_json TEXT NOT NULL DEFAULT '[]',
      is_sandbox INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS placements (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      placement_name TEXT NOT NULL,
      eligible INTEGER NOT NULL DEFAULT 1,
      policy_note TEXT,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS campaign_scopes (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      case_id TEXT NOT NULL,
      as_of_date TEXT NOT NULL,
      allowed_platforms TEXT NOT NULL,
      max_daily_spend REAL NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS delivery_records (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      report_date TEXT NOT NULL,
      impressions INTEGER NOT NULL DEFAULT 0,
      clicks INTEGER NOT NULL DEFAULT 0,
      spend REAL NOT NULL DEFAULT 0,
      source_ref TEXT NOT NULL,
      freshness_hours INTEGER NOT NULL DEFAULT 12,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS outcome_records (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      report_date TEXT NOT NULL,
      confirmed_outcomes INTEGER,
      net_value REAL,
      cost_per_outcome REAL,
      evidence_status TEXT NOT NULL CHECK (evidence_status IN ('confirmed', 'pending', 'unavailable', 'partial', 'projected')),
      measurement_window TEXT NOT NULL DEFAULT '7d_click',
      source_ref TEXT NOT NULL,
      published_at TEXT,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS secondary_metrics (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      metric_name TEXT NOT NULL,
      observed_value REAL,
      threshold_limit REAL NOT NULL,
      passed INTEGER NOT NULL DEFAULT 1,
      evidence_status TEXT NOT NULL CHECK (evidence_status IN ('confirmed', 'pending', 'unavailable', 'partial', 'projected')),
      source_ref TEXT NOT NULL,
      recorded_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS budget_allocations (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      client_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      decision_id TEXT NOT NULL,
      proposed_amount REAL NOT NULL,
      recommended_amount REAL NOT NULL,
      available_budget REAL NOT NULL,
      recommendation_action TEXT NOT NULL CHECK (recommendation_action IN ('approve', 'hold', 'reduce', 'pause', 'experiment_only')),
      approval_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (approval_status IN ('pending_review', 'submitted', 'approved', 'rejected')),
      evidence_completeness TEXT NOT NULL CHECK (evidence_completeness IN ('confirmed', 'pending', 'unavailable', 'partial', 'projected')),
      data_freshness_hours INTEGER NOT NULL DEFAULT 0,
      eligibility_status TEXT NOT NULL,
      financial_exposure REAL NOT NULL DEFAULT 0,
      rationale TEXT NOT NULL,
      is_sandbox INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS allocation_proofs (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      allocation_id TEXT NOT NULL,
      decision_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      dataset_version TEXT NOT NULL,
      decision_timestamp TEXT NOT NULL,
      evidence_cutoff_date TEXT NOT NULL,
      primary_metric_calc TEXT NOT NULL,
      secondary_metric_calc TEXT NOT NULL,
      spending_limit_check TEXT NOT NULL,
      placement_eligibility_check TEXT NOT NULL,
      budget_reconciliation TEXT NOT NULL,
      source_references_json TEXT NOT NULL,
      risk_dimensions_json TEXT NOT NULL,
      checks_json TEXT NOT NULL,
      rationale TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (allocation_id) REFERENCES budget_allocations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS evidence_records (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      source_identifier TEXT NOT NULL,
      source_type TEXT NOT NULL,
      measurement_definition TEXT NOT NULL,
      date_range TEXT NOT NULL,
      published_at TEXT,
      freshness_hours INTEGER,
      verification_status TEXT NOT NULL CHECK (verification_status IN ('confirmed', 'pending', 'unavailable', 'partial', 'projected')),
      payload_summary TEXT NOT NULL,
      is_sandbox INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS measurement_debt (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      client_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      category TEXT NOT NULL,
      missing_information TEXT NOT NULL,
      severity TEXT NOT NULL CHECK (severity IN ('low', 'moderate', 'high', 'critical')),
      financial_impact_estimate REAL,
      responsible_user TEXT,
      detected_at TEXT NOT NULL,
      resolution_deadline TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'waiting_for_data', 'resolved', 'accepted_risk')),
      recommended_action TEXT NOT NULL,
      comments_json TEXT NOT NULL DEFAULT '[]',
      history_json TEXT NOT NULL DEFAULT '[]',
      attachments_json TEXT NOT NULL DEFAULT '[]',
      is_sandbox INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS budget_conflicts (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      client_id TEXT NOT NULL,
      total_requested REAL NOT NULL,
      total_available REAL NOT NULL,
      shortfall REAL NOT NULL,
      competing_campaigns_json TEXT NOT NULL,
      constraint_conflicts_json TEXT NOT NULL,
      opportunity_cost_note TEXT NOT NULL,
      recommended_resolution TEXT NOT NULL,
      alternatives_json TEXT NOT NULL,
      resolved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS experiments (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      client_id TEXT NOT NULL,
      campaign_id TEXT,
      title TEXT NOT NULL,
      hypothesis TEXT NOT NULL,
      changed_variable TEXT NOT NULL,
      held_fixed_variables TEXT NOT NULL,
      test_cost REAL NOT NULL,
      available_escrow REAL NOT NULL,
      expected_duration_days INTEGER NOT NULL,
      campaign_deadline TEXT NOT NULL,
      measurement_available INTEGER NOT NULL DEFAULT 1,
      eligibility_met INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('draft', 'pending_approval', 'approved', 'running', 'completed', 'cancelled', 'inconclusive')),
      statistical_conclusion TEXT,
      limitations TEXT,
      created_by TEXT NOT NULL,
      is_sandbox INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS experiment_arms (
      id TEXT PRIMARY KEY,
      experiment_id TEXT NOT NULL,
      arm_name TEXT NOT NULL,
      is_control INTEGER NOT NULL DEFAULT 0,
      allocation_pct REAL NOT NULL,
      sample_size INTEGER NOT NULL DEFAULT 0,
      conversions INTEGER NOT NULL DEFAULT 0,
      secondary_metric_val REAL,
      FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS experiment_results (
      id TEXT PRIMARY KEY,
      experiment_id TEXT NOT NULL,
      primary_metric_diff REAL,
      p_value REAL,
      ci_lower REAL,
      ci_upper REAL,
      statistically_supported INTEGER NOT NULL DEFAULT 0,
      summary_note TEXT NOT NULL,
      recorded_at TEXT NOT NULL,
      FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS decision_scenarios (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      name TEXT NOT NULL,
      assumptions_json TEXT NOT NULL,
      original_decision_json TEXT NOT NULL,
      simulated_decision_json TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS decision_history (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      client_id TEXT NOT NULL,
      campaign_id TEXT NOT NULL,
      allocation_id TEXT,
      decision_version INTEGER NOT NULL DEFAULT 1,
      data_version TEXT NOT NULL,
      original_inputs_json TEXT NOT NULL,
      evidence_refs_json TEXT NOT NULL,
      decision_rules_json TEXT NOT NULL,
      calculated_metrics_json TEXT NOT NULL,
      budget_allocated REAL NOT NULL,
      recommendation TEXT NOT NULL,
      approval_status TEXT NOT NULL,
      evidence_status TEXT NOT NULL,
      responsible_user TEXT NOT NULL,
      decision_timestamp TEXT NOT NULL,
      parent_decision_id TEXT,
      is_sandbox INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS approval_records (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      entity_type TEXT NOT NULL CHECK (entity_type IN ('allocation', 'experiment')),
      entity_id TEXT NOT NULL,
      action TEXT NOT NULL CHECK (action IN ('submitted', 'approved', 'rejected')),
      actor_user_id TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      user_id TEXT,
      severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      related_route TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS integrations (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      display_name TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'not_connected' CHECK (status IN ('connected', 'not_connected', 'auth_required', 'syncing', 'sync_failed')),
      account_identifier TEXT,
      encrypted_config TEXT,
      last_sync_at TEXT,
      last_error TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(organization_id, provider),
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      organization_id TEXT,
      user_id TEXT,
      user_email TEXT,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT,
      details_json TEXT NOT NULL DEFAULT '{}',
      ip_address TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_campaigns_org ON campaigns(organization_id);
    CREATE INDEX IF NOT EXISTS idx_allocations_org ON budget_allocations(organization_id);
    CREATE INDEX IF NOT EXISTS idx_debt_org ON measurement_debt(organization_id);
    CREATE INDEX IF NOT EXISTS idx_history_org ON decision_history(organization_id);
    CREATE INDEX IF NOT EXISTS idx_audit_org ON audit_logs(organization_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
  `);

  seedPlatformCatalogAndSandbox();
}

function seedPlatformCatalogAndSandbox() {
  const now = new Date().toISOString();
  const platforms = [
    ['google_ads', 'Google Ads', 'Paid Search & Video'],
    ['meta_ads', 'Meta Ads', 'Paid Social'],
    ['tiktok_ads', 'TikTok Ads', 'Short-Form Video'],
    ['amazon_ads', 'Amazon Ads', 'Retail Media'],
    ['linkedin_ads', 'LinkedIn Ads', 'B2B Social'],
    ['apple_ads', 'Apple Ads', 'App Store Search'],
    ['ga4', 'Google Analytics 4', 'Web Analytics'],
    ['appsflyer', 'AppsFlyer', 'Mobile Attribution'],
    ['adjust', 'Adjust', 'Mobile Attribution'],
    ['hubspot', 'HubSpot', 'CRM & Pipeline'],
    ['salesforce', 'Salesforce', 'Enterprise CRM'],
  ];
  const insertPlat = db.prepare(`INSERT OR IGNORE INTO advertising_platforms (id, code, name, category) VALUES (?, ?, ?, ?)`);
  for (const [code, name, cat] of platforms) {
    insertPlat.run(`plat_${code}`, code, name, cat);
  }

  // Strictly isolated ILLUSTRATIVE SANDBOX workspace (zero user accounts, zero hardcoded credentials)
  const existingSandbox = db.prepare(`SELECT id FROM organizations WHERE id = 'org_sandbox_illustrative'`).get();
  if (existingSandbox) return;

  db.prepare(`
    INSERT INTO organizations (id, name, org_type, currency, total_budget, experiment_reserve_pct, approval_threshold, subscription_plan, is_sandbox, onboarding_step, onboarding_completed, created_at, updated_at)
    VALUES ('org_sandbox_illustrative', 'Illustrative Sandbox Agency', 'sandbox', 'INR', 850000, 12, 50000, 'sandbox_preview', 1, 10, 1, ?, ?)
  `).run(now, now);

  db.prepare(`
    INSERT INTO clients (id, organization_id, name, industry, currency, monthly_budget, status, created_at)
    VALUES
      ('cli_sb_aurelia', 'org_sandbox_illustrative', 'Aurelia Consumer Health (Sample)', 'Consumer Wellness', 'INR', 500000, 'active', ?),
      ('cli_sb_veridian', 'org_sandbox_illustrative', 'Veridian FinTech (Sample)', 'Financial Services', 'INR', 350000, 'active', ?)
  `).run(now, now);

  const campaigns = [
    {
      id: 'cmp_sb_01', client: 'cli_sb_aurelia', caseId: 'CASE-101', name: 'Search Brand & High-Intent Recovery',
      platform: 'Google Ads', objective: 'Max Confirmed Acquisitions', pName: 'CAC (INR)', pTarget: 420,
      sName: 'Refund / Chargeback Rate (%)', sLimit: 3.5, alloc: 180000, prop: 200000, spent: 142000, limit: 220000,
      placement: 'google_search_top', elig: 1, status: 'active', health: 'healthy', deadline: '2026-12-28', asOf: '2026-12-12',
      impr: 420000, clicks: 19400, outcomes: 482, netVal: 615000, cpo: 294.6, secVal: 2.1, evStatus: 'confirmed', fresh: 6,
      action: 'approve', appr: 'approved', exp: 28000,
      rationale: 'Primary CAC (294.60 INR) beats target (420 INR); secondary refund rate (2.1%) is safely below the 3.5% ceiling; 7-day click outcome ledger is settled and verified.'
    },
    {
      id: 'cmp_sb_02', client: 'cli_sb_aurelia', caseId: 'CASE-102', name: 'Meta Prospecting Reels — Q4',
      platform: 'Meta Ads', objective: 'Incremental Signups', pName: 'CPA (INR)', pTarget: 380,
      sName: 'Complaint / Hide Rate (%)', sLimit: 1.8, alloc: 120000, prop: 200000, spent: 118000, limit: 210000,
      placement: 'instagram_reels', elig: 1, status: 'review_required', health: 'constraint_failed', deadline: '2026-12-24', asOf: '2026-12-12',
      impr: 890000, clicks: 15200, outcomes: 334, netVal: 290000, cpo: 353.3, secVal: 2.45, evStatus: 'confirmed', fresh: 8,
      action: 'hold', appr: 'pending_review', exp: 112000,
      rationale: 'Primary CPA (353.30 INR) appears within target, but secondary complaint rate (2.45%) breaches the 1.80% constraint limit. Additional ₹2,00,000 investment held pending creative remediation.'
    },
    {
      id: 'cmp_sb_03', client: 'cli_sb_aurelia', caseId: 'CASE-103', name: 'TikTok Creator Whitelisting Sprint',
      platform: 'TikTok Ads', objective: 'Qualified Trials', pName: 'Cost per Trial (INR)', pTarget: 310,
      sName: 'Day-7 Churn Rate (%)', sLimit: 18.0, alloc: 65000, prop: 150000, spent: 61500, limit: 160000,
      placement: 'tiktok_in_feed', elig: 1, status: 'active', health: 'evidence_incomplete', deadline: '2026-12-30', asOf: '2026-12-12',
      impr: 540000, clicks: 11800, outcomes: null, netVal: null, cpo: null, secVal: null, evStatus: 'pending', fresh: 76,
      action: 'hold', appr: 'pending_review', exp: 150000,
      rationale: 'Outcome settlement window is pending and CRM Day-7 churn denominator is missing (data age 76h > 48h policy). Cannot mark campaign successful or release ₹1,50,000 without verified outcomes.'
    },
    {
      id: 'cmp_sb_04', client: 'cli_sb_veridian', caseId: 'CASE-104', name: 'LinkedIn CFO Decision Makers',
      platform: 'LinkedIn Ads', objective: 'SQL Pipeline Generation', pName: 'Cost per SQL (INR)', pTarget: 4500,
      sName: 'Lead Disqualification (%)', sLimit: 25.0, alloc: 140000, prop: 140000, spent: 112000, limit: 175000,
      placement: 'linkedin_sponsored', elig: 1, status: 'active', health: 'healthy', deadline: '2026-12-31', asOf: '2026-12-12',
      impr: 118000, clicks: 2640, outcomes: 31, netVal: 485000, cpo: 3612.9, secVal: 14.2, evStatus: 'confirmed', fresh: 10,
      action: 'approve', appr: 'submitted', exp: 32000,
      rationale: 'Cost per SQL (3,612.90 INR) outperforms target (4,500 INR) and disqualification rate (14.2%) complies with 25% cap. Placement verified.'
    },
    {
      id: 'cmp_sb_05', client: 'cli_sb_veridian', caseId: 'CASE-105', name: 'Audience Network Retargeting Expansion',
      platform: 'Meta Ads', objective: 'Activated Accounts', pName: 'CPA (INR)', pTarget: 600,
      sName: 'Invalid Traffic (%)', sLimit: 4.0, alloc: 35000, prop: 75000, spent: 34200, limit: 50000,
      placement: 'audience_network', elig: 0, status: 'paused', health: 'paused', deadline: '2026-12-20', asOf: '2026-12-12',
      impr: 310000, clicks: 4900, outcomes: 42, netVal: 21000, cpo: 814.3, secVal: 6.8, evStatus: 'partial', fresh: 24,
      action: 'pause', appr: 'rejected', exp: 75000,
      rationale: 'Placement audience_network is ineligible under brand safety policy, invalid traffic (6.8%) exceeds 4.0% cap, and proposed ₹75,000 exceeds ₹50,000 ad limit.'
    }
  ];

  const insCamp = db.prepare(`
    INSERT INTO campaigns (id, organization_id, client_id, case_id, name, platform, objective, primary_metric_name, primary_metric_target, secondary_metric_name, secondary_metric_limit, allocated_budget, proposed_budget, spent_budget, ad_spend_limit, placement, placement_eligible, status, health_status, deadline_date, as_of_date, dataset_version, is_sandbox, created_at)
    VALUES (?, 'org_sandbox_illustrative', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'sb-2026.12.12', 1, ?)
  `);
  const insDeliv = db.prepare(`
    INSERT INTO delivery_records (id, organization_id, campaign_id, report_date, impressions, clicks, spend, source_ref, freshness_hours)
    VALUES (?, 'org_sandbox_illustrative', ?, '2026-12-12', ?, ?, ?, ?, ?)
  `);
  const insOut = db.prepare(`
    INSERT INTO outcome_records (id, organization_id, campaign_id, report_date, confirmed_outcomes, net_value, cost_per_outcome, evidence_status, measurement_window, source_ref, published_at)
    VALUES (?, 'org_sandbox_illustrative', ?, '2026-12-12', ?, ?, ?, ?, '7d_click_1d_view', ?, ?)
  `);
  const insSec = db.prepare(`
    INSERT INTO secondary_metrics (id, organization_id, campaign_id, metric_name, observed_value, threshold_limit, passed, evidence_status, source_ref, recorded_at)
    VALUES (?, 'org_sandbox_illustrative', ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insAlloc = db.prepare(`
    INSERT INTO budget_allocations (id, organization_id, client_id, campaign_id, decision_id, proposed_amount, recommended_amount, available_budget, recommendation_action, approval_status, evidence_completeness, data_freshness_hours, eligibility_status, financial_exposure, rationale, is_sandbox, created_at, updated_at)
    VALUES (?, 'org_sandbox_illustrative', ?, ?, ?, ?, ?, 500000, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);
  const insProof = db.prepare(`
    INSERT INTO allocation_proofs (id, organization_id, allocation_id, decision_id, campaign_id, dataset_version, decision_timestamp, evidence_cutoff_date, primary_metric_calc, secondary_metric_calc, spending_limit_check, placement_eligibility_check, budget_reconciliation, source_references_json, risk_dimensions_json, checks_json, rationale)
    VALUES (?, 'org_sandbox_illustrative', ?, ?, ?, 'sb-2026.12.12', ?, '2026-12-12', ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insEv = db.prepare(`
    INSERT INTO evidence_records (id, organization_id, campaign_id, source_identifier, source_type, measurement_definition, date_range, published_at, freshness_hours, verification_status, payload_summary, is_sandbox, created_at)
    VALUES (?, 'org_sandbox_illustrative', ?, ?, ?, ?, '2026-12-01 to 2026-12-12', ?, ?, ?, ?, 1, ?)
  `);
  const insHist = db.prepare(`
    INSERT INTO decision_history (id, organization_id, client_id, campaign_id, allocation_id, decision_version, data_version, original_inputs_json, evidence_refs_json, decision_rules_json, calculated_metrics_json, budget_allocated, recommendation, approval_status, evidence_status, responsible_user, decision_timestamp, is_sandbox)
    VALUES (?, 'org_sandbox_illustrative', ?, ?, ?, 1, 'sb-2026.12.12', ?, ?, ?, ?, ?, ?, ?, ?, 'Governance Engine (Sandbox)', ?, 1)
  `);

  campaigns.forEach((c, idx) => {
    const decId = `DEC-SB-${1001 + idx}`;
    const allocId = `alloc_sb_${idx + 1}`;
    const recAmt = c.action === 'approve' ? c.prop : c.action === 'hold' ? c.alloc : 0;

    insCamp.run(c.id, c.client, c.caseId, c.name, c.platform, c.objective, c.pName, c.pTarget, c.sName, c.sLimit, c.alloc, c.prop, c.spent, c.limit, c.placement, c.elig, c.status, c.health, c.deadline, c.asOf, now);
    insDeliv.run(`del_sb_${idx + 1}`, c.id, c.impr, c.clicks, c.spent, `delivery_report.sqlite::${c.caseId}`, c.fresh);
    insOut.run(`out_sb_${idx + 1}`, c.id, c.outcomes, c.netVal, c.cpo, c.evStatus, `outcome_reports.sqlite::${c.caseId}`, c.evStatus === 'pending' ? null : now);
    const secPassed = c.secVal !== null && c.secVal <= c.sLimit ? 1 : 0;
    insSec.run(`sec_sb_${idx + 1}`, c.id, c.sName, c.secVal, c.sLimit, secPassed, c.evStatus, `secondary_reports.sqlite::${c.caseId}`, now);

    insAlloc.run(allocId, c.client, c.id, decId, c.prop, recAmt, c.action, c.appr, c.evStatus, c.fresh, c.elig ? 'eligible' : 'ineligible_placement', c.exp, c.rationale, now, now);

    const checks = [
      { name: 'Outcome Evidence Verified', passed: c.evStatus === 'confirmed', status: c.evStatus, detail: c.evStatus === 'confirmed' ? 'Settled 7-day outcomes present' : `Evidence status is ${c.evStatus}` },
      { name: 'Data Freshness <= 48h', passed: c.fresh <= 48, status: c.fresh <= 48 ? 'confirmed' : 'expired', detail: `Last sync age: ${c.fresh} hours` },
      { name: 'Primary Metric vs Target', passed: c.cpo !== null && c.cpo <= c.pTarget, status: c.cpo === null ? 'unavailable' : 'confirmed', detail: c.cpo !== null ? `${c.pName}: ${c.cpo.toFixed(1)} vs target ${c.pTarget}` : 'Primary outcome metric unavailable' },
      { name: 'Secondary Constraint Compliance', passed: secPassed === 1, status: c.secVal === null ? 'unavailable' : 'confirmed', detail: c.secVal !== null ? `${c.sName}: ${c.secVal} vs limit ${c.sLimit}` : 'Secondary metric missing' },
      { name: 'Placement Eligibility', passed: c.elig === 1, status: 'confirmed', detail: `Placement ${c.placement} is ${c.elig ? 'approved' : 'blocked by policy'}` },
      { name: 'Ad Spending Cap', passed: c.prop <= c.limit, status: 'confirmed', detail: `Proposed ${c.prop} vs cap ${c.limit}` },
    ];

    const risks = [
      { dimension: 'Evidence completeness', level: c.evStatus === 'confirmed' ? 'Low concern' : c.evStatus === 'partial' ? 'High concern' : 'Critical concern', reason: c.evStatus === 'confirmed' ? 'All delivery, outcome, and secondary records verified.' : `Outcome ledger is ${c.evStatus}.` },
      { dimension: 'Data freshness', level: c.fresh <= 24 ? 'Low concern' : c.fresh <= 48 ? 'Moderate concern' : 'High concern', reason: `Latest delivery/outcome sync occurred ${c.fresh} hours ago.` },
      { dimension: 'Measurement reliability', level: c.evStatus === 'confirmed' ? 'Low concern' : 'High concern', reason: c.evStatus === 'confirmed' ? 'Deterministic 7-day click attribution window reconciled.' : 'Unsettled or missing conversion denominator.' },
      { dimension: 'Statistical uncertainty', level: (c.outcomes ?? 0) >= 100 ? 'Low concern' : 'Moderate concern', reason: c.outcomes ? `Sample size n=${c.outcomes} confirmed outcomes.` : 'Zero settled outcome observations.' },
      { dimension: 'Constraint compliance', level: secPassed && c.elig && c.prop <= c.limit ? 'Low concern' : 'Critical concern', reason: secPassed && c.elig ? 'All secondary, placement, and cap rules satisfied.' : 'One or more governance rules failed.' },
      { dimension: 'Financial exposure', level: c.exp <= 40000 ? 'Low concern' : c.exp <= 100000 ? 'Moderate concern' : 'High concern', reason: `Unverified or at-risk capital exposure estimated at ${c.exp}.` },
      { dimension: 'Operational feasibility', level: c.elig ? 'Low concern' : 'Critical concern', reason: c.elig ? 'Placement active and within daily pacing capacity.' : 'Target placement requires policy remediation.' },
    ];

    insProof.run(
      `prf_sb_${idx + 1}`, allocId, decId, c.id, now,
      c.cpo !== null ? `${c.pName} = ${c.spent} / ${c.outcomes} = ${c.cpo.toFixed(2)} (Target <= ${c.pTarget})` : `Unavailable: confirmed outcomes not settled`,
      c.secVal !== null ? `${c.sName} = ${c.secVal}% (Limit <= ${c.sLimit}%)` : `Unavailable: secondary metric missing`,
      c.prop <= c.limit ? `Passed (${c.prop} <= ${c.limit})` : `Failed (${c.prop} > ${c.limit})`,
      c.elig ? `Eligible (${c.placement})` : `Ineligible (${c.placement})`,
      `Client available pool 500,000; current allocated ${c.alloc}; proposed ${c.prop}`,
      JSON.stringify([`delivery_report.sqlite::${c.caseId}`, `outcome_reports.sqlite::${c.caseId}`, `secondary_reports.sqlite::${c.caseId}`]),
      JSON.stringify(risks),
      JSON.stringify(checks),
      c.rationale
    );

    insEv.run(
      `ev_sb_${idx + 1}`, c.id, `SRC-${c.caseId}-OUTCOME`, 'outcome_report',
      `${c.pName} measured over 7-day click window`,
      c.evStatus === 'pending' ? null : now, c.fresh, c.evStatus,
      `Spend: ${c.spent}, Clicks: ${c.clicks}, Outcomes: ${c.outcomes ?? 'Pending'}`, now
    );

    insHist.run(
      decId, c.client, c.id, allocId,
      JSON.stringify({ proposed_budget: c.prop, target: c.pTarget, secondary_limit: c.sLimit, placement: c.placement }),
      JSON.stringify([`SRC-${c.caseId}-OUTCOME`, `delivery_report.sqlite::${c.caseId}`]),
      JSON.stringify(checks),
      JSON.stringify({ cpo: c.cpo, secondary: c.secVal, spent: c.spent, outcomes: c.outcomes }),
      recAmt, c.action, c.appr, c.evStatus, now
    );
  });

  // Seed Budget Conflict on Aurelia (Google 2L + Meta 2L + TikTok 1.5L = 5.5L > 5L available)
  db.prepare(`
    INSERT INTO budget_conflicts (id, organization_id, client_id, total_requested, total_available, shortfall, competing_campaigns_json, constraint_conflicts_json, opportunity_cost_note, recommended_resolution, alternatives_json, resolved, created_at)
    VALUES ('conf_sb_1', 'org_sandbox_illustrative', 'cli_sb_aurelia', 550000, 500000, 50000, ?, ?, ?, ?, ?, 0, ?)
  `).run(
    JSON.stringify([
      { campaign_id: 'cmp_sb_01', name: 'Search Brand & High-Intent Recovery', platform: 'Google Ads', requested: 200000, evidence_status: 'confirmed', constraints_passed: true },
      { campaign_id: 'cmp_sb_02', name: 'Meta Prospecting Reels — Q4', platform: 'Meta Ads', requested: 200000, evidence_status: 'confirmed', constraints_passed: false },
      { campaign_id: 'cmp_sb_03', name: 'TikTok Creator Whitelisting Sprint', platform: 'TikTok Ads', requested: 150000, evidence_status: 'pending', constraints_passed: false }
    ]),
    JSON.stringify(['Meta complaint rate (2.45%) exceeds 1.8% limit', 'TikTok outcome settlement pending & data age 76h']),
    'Releasing unverified TikTok and constraint-failing Meta increases would expose ₹3,50,000 to unproven spend while starving verified Google Search.',
    'Fully fund verified Google Search (₹2,00,000), hold Meta at current ₹1,20,000 until complaint rate resolves, and escrow ₹30,000 for TikTok attribution test.',
    JSON.stringify([
      { name: 'Original Requested', allocations: { cmp_sb_01: 200000, cmp_sb_02: 200000, cmp_sb_03: 150000 }, shortfall: 50000, risk: 'High unverified exposure' },
      { name: 'Evidence-First Recommended', allocations: { cmp_sb_01: 200000, cmp_sb_02: 120000, cmp_sb_03: 65000 }, shortfall: 0, risk: 'Zero unverified expansion' },
      { name: 'Conservative Reserve', allocations: { cmp_sb_01: 180000, cmp_sb_02: 90000, cmp_sb_03: 0 }, shortfall: 0, risk: 'Preserves ₹2,30,000 cash' },
      { name: 'Experiment-Focused', allocations: { cmp_sb_01: 200000, cmp_sb_02: 100000, cmp_sb_03: 30000 }, shortfall: 0, risk: 'Funds controlled validation' }
    ]),
    now
  );

  // Seed Measurement Debt items
  const insDebt = db.prepare(`
    INSERT INTO measurement_debt (id, organization_id, client_id, campaign_id, category, missing_information, severity, financial_impact_estimate, responsible_user, detected_at, resolution_deadline, status, recommended_action, comments_json, history_json, is_sandbox)
    VALUES (?, 'org_sandbox_illustrative', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, 1)
  `);
  insDebt.run('MD-401', 'cli_sb_aurelia', 'cmp_sb_03', 'Pending outcome settlement', 'TikTok 7-day trial-to-paid settlement report missing for 2026-12-10 to 2026-12-12.', 'critical', 150000, 'Marketing Operations', now, '2026-12-15', 'open', 'Hold ₹1,50,000 expansion and trigger AppsFlyer webhook reconciliation.', JSON.stringify([{ at: now, event: 'Detected automatically by Evidence Gate' }]));
  insDebt.run('MD-402', 'cli_sb_aurelia', 'cmp_sb_03', 'Missing denominator', 'CRM Day-7 churn cohort denominator unavailable for creator whitelisting cohort.', 'high', 65000, 'Analytics Lead', now, '2026-12-16', 'waiting_for_data', 'Sync cohort export from billing warehouse before next budget cycle.', JSON.stringify([{ at: now, event: 'Flagged during secondary constraint evaluation' }]));
  insDebt.run('MD-403', 'cli_sb_aurelia', 'cmp_sb_02', 'Missing secondary metric', 'Placement-level negative feedback breakdown incomplete for Reels vs Stories.', 'moderate', 80000, 'Paid Social Lead', now, '2026-12-18', 'investigating', 'Isolate Reels placement feedback rate and pause bottom-quartile creative.', JSON.stringify([{ at: now, event: 'Assigned for creative complaint audit' }]));

  // Seed Creative Assets (with honest processing states & video scene timeline)
  db.prepare(`
    INSERT INTO creative_assets (id, organization_id, client_id, campaign_id, title, asset_type, version, ad_copy, cta_text, cta_timestamp_sec, duration_sec, analysis_status, analysis_notes, tags_json, scenes_json, timestamps_json, is_sandbox, created_at)
    VALUES
      ('crt_sb_1', 'org_sandbox_illustrative', 'cli_sb_aurelia', 'cmp_sb_02', 'Q4 Clinical Proof Reel (v2)', 'video', 'v2', 'Clinically tested hydration with zero synthetic fillers. See 30-day lab metrics.', 'Compare Lab Results', 14.5, 24.0, 'analysis_completed', 'Scene boundaries and timestamp engagement observations imported from sample telemetry.', ?, ?, ?, 1, ?),
      ('crt_sb_2', 'org_sandbox_illustrative', 'cli_sb_aurelia', 'cmp_sb_02', 'Q4 Founder Story Cut (v1)', 'video', 'v1', 'Why we built a transparent formula backed by third-party testing.', 'Start 14-Day Trial', 18.0, 28.0, 'insufficient_media_data', 'Timestamp retention telemetry incomplete after 12s; cannot attribute conversion lift to late scenes.', ?, ?, ?, 1, ?),
      ('crt_sb_3', 'org_sandbox_illustrative', 'cli_sb_veridian', 'cmp_sb_04', 'CFO Treasury Audit Static Card', 'image', 'v1', 'Cut reconciliation close time by 42% with verifiable audit trails.', 'Request Sandbox Walkthrough', NULL, NULL, 'analysis_completed', 'Static visual metadata verified.', ?, '[]', '[]', 1, ?)
  `).run(
    JSON.stringify(['clinical-proof', 'reels', 'high-retention-hook']),
    JSON.stringify([
      { id: 'sc_1', label: 'Hook: Lab Transparency Question', start: 0, end: 4.5, observation: '78% 3-second hold observed (descriptive only).' },
      { id: 'sc_2', label: 'Proof: Certificate & Test Breakdown', start: 4.5, end: 13.5, observation: 'Retention stabilizes at 54%; complaint spikes occur after 16s.' },
      { id: 'sc_3', label: 'CTA: Direct Comparison Offer', start: 13.5, end: 24.0, observation: 'CTA overlay appears at 14.5s; click density peaks at 15.2s.' }
    ]),
    JSON.stringify([
      { sec: 0, retention_pct: 100, engagement_rate: 0.4, label: 'Start' },
      { sec: 3, retention_pct: 78, engagement_rate: 1.9, label: 'Hook' },
      { sec: 8, retention_pct: 61, engagement_rate: 2.3, label: 'Proof' },
      { sec: 14.5, retention_pct: 52, engagement_rate: 3.8, label: 'CTA' },
      { sec: 20, retention_pct: 36, engagement_rate: 1.7, label: 'Endcard' },
      { sec: 24, retention_pct: 29, engagement_rate: 0.9, label: 'Complete' }
    ]),
    now,
    JSON.stringify(['founder-story', 'v1-baseline']),
    JSON.stringify([
      { id: 'sc_f1', label: 'Intro Narrative', start: 0, end: 10, observation: '64% 3-second hold.' },
      { id: 'sc_f2', label: 'Product Walkthrough', start: 10, end: 28, observation: 'Telemetry missing beyond 12s.' }
    ]),
    JSON.stringify([
      { sec: 0, retention_pct: 100, engagement_rate: 0.3, label: 'Start' },
      { sec: 3, retention_pct: 64, engagement_rate: 1.1, label: 'Intro' },
      { sec: 12, retention_pct: 41, engagement_rate: 1.4, label: 'Cutoff' }
    ]),
    now,
    JSON.stringify(['b2b', 'cfo', 'static-card']),
    now
  );

  // Seed Experiments (Escrow + Results)
  db.prepare(`
    INSERT INTO experiments (id, organization_id, client_id, campaign_id, title, hypothesis, changed_variable, held_fixed_variables, test_cost, available_escrow, expected_duration_days, campaign_deadline, measurement_available, eligibility_met, status, statistical_conclusion, limitations, created_by, is_sandbox, created_at)
    VALUES
      ('exp_sb_1', 'org_sandbox_illustrative', 'cli_sb_aurelia', 'cmp_sb_02', 'Reels Hook & Complaint Reduction Test', 'Replacing urgency claims in seconds 0-4 with lab verification lowers complaint rate below 1.8% without raising CPA.', 'Opening 4-second video hook', 'Audience targeting, daily cap, landing page, bid strategy', 25000, 102000, 14, '2026-12-24', 1, 1, 'completed', 'Variant B reduced complaint rate from 2.48% to 1.42% (two-proportion z-test p=0.008, 95% CI [-1.81%, -0.31%]).', 'Tested on Instagram Reels India & SEA; generalizability to Stories unverified.', 'Sandbox Research', 1, ?),
      ('exp_sb_2', 'org_sandbox_illustrative', 'cli_sb_aurelia', 'cmp_sb_03', 'TikTok Attribution Delay Calibration', 'Adding post-click server event improves settled 7-day trial observability.', 'Server-side CAPI deduplication', 'Creator creatives, daily budget ₹15,000', 18000, 102000, 10, '2026-12-30', 1, 1, 'running', NULL, 'Sample size currently insufficient (n=48 per arm); significance not yet tested.', 'Sandbox Research', 1, ?)
  `).run(now, now);

  db.prepare(`
    INSERT INTO experiment_arms (id, experiment_id, arm_name, is_control, allocation_pct, sample_size, conversions, secondary_metric_val)
    VALUES
      ('arm_sb_1a', 'exp_sb_1', 'Control: Urgency Hook', 1, 50, 2400, 112, 2.48),
      ('arm_sb_1b', 'exp_sb_1', 'Treatment: Lab Proof Hook', 0, 50, 2460, 134, 1.42),
      ('arm_sb_2a', 'exp_sb_2', 'Control: Pixel Only', 1, 50, 48, 6, 19.2),
      ('arm_sb_2b', 'exp_sb_2', 'Treatment: Server CAPI', 0, 50, 49, 8, 17.5)
  `).run();

  db.prepare(`
    INSERT INTO experiment_results (id, experiment_id, primary_metric_diff, p_value, ci_lower, ci_upper, statistically_supported, summary_note, recorded_at)
    VALUES
      ('res_sb_1', 'exp_sb_1', 0.78, 0.008, -1.81, -0.31, 1, 'Statistically significant reduction in secondary complaint rate (p=0.008).', ?),
      ('res_sb_2', 'exp_sb_2', NULL, NULL, NULL, NULL, 0, 'Inconclusive: insufficient sample size (n<100 per arm).', ?)
  `).run(now, now);

  db.prepare(`
    INSERT INTO notifications (id, organization_id, severity, category, title, message, related_route, is_read, created_at)
    VALUES
      ('notif_sb_1', 'org_sandbox_illustrative', 'critical', 'constraint_violation', 'Secondary constraint exceeded on Meta Reels', 'Complaint rate reached 2.45% (limit 1.80%). ₹2,00,000 expansion automatically held.', 'budget', 0, ?),
      ('notif_sb_2', 'org_sandbox_illustrative', 'warning', 'budget_conflict', '₹50,000 budget shortfall detected across Aurelia', 'Combined Google, Meta, and TikTok proposals (₹5,50,000) exceed available ₹5,00,000 pool.', 'budget', 0, ?),
      ('notif_sb_3', 'org_sandbox_illustrative', 'warning', 'measurement_debt', 'TikTok outcome settlement pending (76h)', 'Missing 7-day trial settlement and Day-7 churn denominator.', 'debt', 0, ?)
  `).run(now, now, now);
}
