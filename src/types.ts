export type UserRole = 'super_admin' | 'agency_admin' | 'marketing_manager' | 'marketing_analyst' | 'client';

export type WorkspaceSection =
  | 'overview'
  | 'campaigns'
  | 'budget'
  | 'evidence'
  | 'creative'
  | 'experiments'
  | 'simulator'
  | 'debt'
  | 'history'
  | 'cross_client'
  | 'reports'
  | 'integrations'
  | 'notifications'
  | 'settings';

export interface AuthUser {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  organization_id: string;
  client_id: string | null;
  email_verified: number;
  two_factor_enabled: number;
}

export interface Organization {
  id: string;
  name: string;
  org_type: string;
  currency: string;
  total_budget: number;
  experiment_reserve_pct: number;
  approval_threshold: number;
  subscription_plan: string;
  is_sandbox: number;
  onboarding_step: number;
  onboarding_completed: number;
}

export type EvidenceStatus = 'confirmed' | 'pending' | 'unavailable' | 'partial' | 'projected';

export interface RiskDimension {
  dimension: string;
  level: 'Low concern' | 'Moderate concern' | 'High concern' | 'Critical concern';
  reason: string;
}

export interface ProofCheck {
  name: string;
  passed: boolean;
  status: string;
  detail: string;
}
