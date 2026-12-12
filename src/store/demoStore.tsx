import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createInitialDemoState,
  DemoBudgetAllocation,
  DemoDecision,
  DemoExperiment,
  DemoMeasurementIssue,
  DemoRole,
  DemoWorkspaceState,
} from '../data/demoDataset';

const STORAGE_KEY = 'marketmind_northstar_demo_v2';
const SESSION_KEY = 'marketmind_demo_active_v2';

interface DemoStoreContextValue {
  state: DemoWorkspaceState;
  demoActive: boolean;
  toast: string | null;
  clearToast: () => void;
  enterDemoWorkspace: () => void;
  exitDemoWorkspace: () => void;
  setRole: (role: DemoRole) => void;
  setClientScope: (clientId: string) => void;
  setReportingPeriod: (period: DemoWorkspaceState['reportingPeriod']) => void;
  updateAllocationProposed: (allocationId: string, proposedAllocation: number) => void;
  decideAllocation: (allocationId: string, action: 'approved' | 'rejected') => void;
  createIssue: (input: Omit<DemoMeasurementIssue, 'id' | 'detectedDate' | 'notes'>) => void;
  updateIssue: (issueId: string, patch: Partial<DemoMeasurementIssue>) => void;
  addIssueNote: (issueId: string, text: string) => void;
  createExperiment: (input: {
    title: string;
    campaignId: string;
    hypothesis: string;
    primaryMetric: string;
    secondaryMetric: string;
    budget: number;
    durationDays: number;
  }) => void;
  updateExperimentStatus: (expId: string, status: DemoExperiment['status']) => void;
  replayDecision: (decisionId: string) => {
    decision: DemoDecision;
    currentRecommendation: string;
    currentAllocation: number;
    changed: boolean;
    reason: string;
  } | null;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export const DemoStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DemoWorkspaceState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as DemoWorkspaceState;
      }
    } catch {
      // ignore corrupted storage
    }
    return createInitialDemoState();
  });

  const [demoActive, setDemoActive] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  const enterDemoWorkspace = () => {
    try {
      localStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setDemoActive(true);
  };

  const exitDemoWorkspace = () => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    setDemoActive(false);
  };

  const setRole = (role: DemoRole) => {
    setState((prev) => ({
      ...prev,
      role,
      selectedClientScope: role === 'client' && prev.selectedClientScope === 'all' ? prev.clients[0].id : role !== 'client' ? 'all' : prev.selectedClientScope,
    }));
    showToast(`Switched demo view to ${role.replace(/_/g, ' ').toUpperCase()}.`);
  };

  const setClientScope = (clientId: string) => {
    setState((prev) => ({ ...prev, selectedClientScope: clientId }));
  };

  const setReportingPeriod = (reportingPeriod: DemoWorkspaceState['reportingPeriod']) => {
    setState((prev) => ({ ...prev, reportingPeriod }));
    showToast(`Reporting period updated to ${reportingPeriod}.`);
  };

  const updateAllocationProposed = (allocationId: string, proposedAllocation: number) => {
    const cleanAmount = Math.max(0, Math.round(proposedAllocation));
    setState((prev) => {
      const target = prev.allocations.find((a) => a.id === allocationId);
      if (!target) return prev;
      return {
        ...prev,
        allocations: prev.allocations.map((a) =>
          a.id === allocationId ? { ...a, proposedAllocation: cleanAmount, approvalStatus: 'pending' } : a
        ),
        campaigns: prev.campaigns.map((c) =>
          c.id === target.campaignId ? { ...c, proposedBudget: cleanAmount } : c
        ),
        activities: [
          {
            id: `ACT-${Date.now()}`,
            actor: prev.role === 'client' ? 'Client Reviewer' : 'Jordan Alvarez',
            action: 'Updated proposed allocation',
            target: `${target.campaignName} -> $${cleanAmount.toLocaleString('en-US')}`,
            route: '/app/budget',
            timestamp: 'Just now',
          },
          ...prev.activities.slice(0, 19),
        ],
      };
    });
  };

  const decideAllocation = (allocationId: string, action: 'approved' | 'rejected') => {
    setState((prev) => {
      const alloc = prev.allocations.find((a) => a.id === allocationId);
      if (!alloc) return prev;
      const camp = prev.campaigns.find((c) => c.id === alloc.campaignId);
      const newDecId = `DEC-${421 + prev.decisions.length}`;
      const newDecision: DemoDecision = {
        id: newDecId,
        campaignId: alloc.campaignId,
        campaignName: alloc.campaignName,
        clientId: alloc.clientId,
        clientName: alloc.clientName,
        date: '2026-10-31',
        recommendedAllocation: alloc.proposedAllocation,
        approvedAllocation: action === 'approved' ? alloc.proposedAllocation : 0,
        owner: prev.role === 'client' ? 'Client Approver' : 'Elena Vance',
        evidenceRefs: prev.evidence.filter((e) => e.campaignId === alloc.campaignId).slice(0, 2).map((e) => e.id),
        status: action,
        ruleSummary: alloc.rationale,
        snapshotInputs: {
          cpa: camp?.cpa ?? null,
          cpaTarget: camp?.cpaTarget ?? 50,
          secondaryValue: camp?.secondaryValue ?? null,
          secondaryLimit: camp?.secondaryLimit ?? 3,
          evidenceStatus: alloc.evidenceStatus,
        },
      };
      return {
        ...prev,
        allocations: prev.allocations.map((a) =>
          a.id === allocationId ? { ...a, approvalStatus: action } : a
        ),
        decisions: [newDecision, ...prev.decisions],
        activities: [
          {
            id: `ACT-${Date.now()}`,
            actor: newDecision.owner,
            action: `${action === 'approved' ? 'Approved' : 'Rejected'} budget allocation`,
            target: `${alloc.campaignName} (${newDecId})`,
            route: '/app/decisions',
            timestamp: 'Just now',
          },
          ...prev.activities.slice(0, 19),
        ],
      };
    });
    showToast(`Allocation ${action} and recorded in Decision History.`);
  };

  const createIssue = (input: Omit<DemoMeasurementIssue, 'id' | 'detectedDate' | 'notes'>) => {
    const newId = `ISS-${501 + state.issues.length}`;
    const issue: DemoMeasurementIssue = {
      ...input,
      id: newId,
      detectedDate: '2026-10-31',
      notes: [{ author: 'Workspace Operator', text: 'Issue opened manually for investigation.', date: '2026-10-31' }],
    };
    setState((prev) => ({
      ...prev,
      issues: [issue, ...prev.issues],
      activities: [
        {
          id: `ACT-${Date.now()}`,
          actor: input.owner,
          action: 'Opened measurement issue',
          target: `${newId} · ${input.title}`,
          route: '/app/measurement-debt',
          timestamp: 'Just now',
        },
        ...prev.activities.slice(0, 19),
      ],
    }));
    showToast(`Measurement issue ${newId} added to queue.`);
  };

  const updateIssue = (issueId: string, patch: Partial<DemoMeasurementIssue>) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) => (iss.id === issueId ? { ...iss, ...patch } : iss)),
    }));
    showToast(`Updated ${issueId}.`);
  };

  const addIssueNote = (issueId: string, text: string) => {
    if (!text.trim()) return;
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) =>
        iss.id === issueId
          ? {
              ...iss,
              notes: [...iss.notes, { author: prev.role.replace(/_/g, ' '), text: text.trim(), date: '2026-10-31' }],
            }
          : iss
      ),
    }));
    showToast(`Added investigation note to ${issueId}.`);
  };

  const createExperiment = (input: {
    title: string;
    campaignId: string;
    hypothesis: string;
    primaryMetric: string;
    secondaryMetric: string;
    budget: number;
    durationDays: number;
  }) => {
    const camp = state.campaigns.find((c) => c.id === input.campaignId) || state.campaigns[0];
    const newId = `EXP-${601 + state.experiments.length}`;
    const newExp: DemoExperiment = {
      id: newId,
      campaignId: camp.id,
      campaignName: camp.name,
      clientId: camp.clientId,
      title: input.title,
      status: 'planned',
      hypothesis: input.hypothesis,
      primaryMetric: input.primaryMetric,
      secondaryMetric: input.secondaryMetric,
      budget: input.budget,
      durationDays: input.durationDays,
      arms: [
        { name: 'Control (Current)', sampleSize: 0, conversions: 0, secondaryValue: 0 },
        { name: 'Treatment (Proposed)', sampleSize: 0, conversions: 0, secondaryValue: 0 },
      ],
      statisticalNote: 'Planned — no observations collected yet. Significance will not be claimed until sample thresholds are met.',
      significanceSupported: false,
    };
    setState((prev) => ({
      ...prev,
      experiments: [newExp, ...prev.experiments],
      activities: [
        {
          id: `ACT-${Date.now()}`,
          actor: 'Marketing Manager',
          action: 'Created experiment proposal',
          target: `${newId} · ${input.title}`,
          route: '/app/experiments',
          timestamp: 'Just now',
        },
        ...prev.activities.slice(0, 19),
      ],
    }));
    showToast(`Experiment ${newId} saved to Experiment Lab.`);
  };

  const updateExperimentStatus = (expId: string, status: DemoExperiment['status']) => {
    setState((prev) => ({
      ...prev,
      experiments: prev.experiments.map((e) => (e.id === expId ? { ...e, status } : e)),
    }));
    showToast(`Experiment ${expId} updated to ${status}.`);
  };

  const replayDecision = (decisionId: string) => {
    const decision = state.decisions.find((d) => d.id === decisionId);
    if (!decision) return null;
    const camp = state.campaigns.find((c) => c.id === decision.campaignId);
    if (!camp) return null;

    const currentRecommendation = camp.recommendation.toUpperCase();
    const currentAllocation = camp.recommendation === 'approve' ? camp.proposedBudget : camp.recommendation === 'reduce' ? Math.round(camp.proposedBudget * 0.7) : 0;
    const changed = currentAllocation !== decision.approvedAllocation || camp.evidenceStatus !== decision.snapshotInputs.evidenceStatus;

    setState((prev) => ({
      ...prev,
      activities: [
        {
          id: `ACT-${Date.now()}`,
          actor: 'Decision Replay Engine',
          action: 'Replayed historical decision',
          target: `${decision.id} (${decision.campaignName})`,
          route: '/app/decisions',
          timestamp: 'Just now',
        },
        ...prev.activities.slice(0, 19),
      ],
    }));

    return {
      decision,
      currentRecommendation,
      currentAllocation,
      changed,
      reason: camp.rationale,
    };
  };

  const markNotificationRead = (notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const resetDemoData = () => {
    const fresh = createInitialDemoState();
    setState(fresh);
    showToast('Northstar Marketing Group demo workspace reset to baseline.');
  };

  return (
    <DemoStoreContext.Provider
      value={{
        state,
        demoActive,
        toast,
        clearToast: () => setToast(null),
        enterDemoWorkspace,
        exitDemoWorkspace,
        setRole,
        setClientScope,
        setReportingPeriod,
        updateAllocationProposed,
        decideAllocation,
        createIssue,
        updateIssue,
        addIssueNote,
        createExperiment,
        updateExperimentStatus,
        replayDecision,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </DemoStoreContext.Provider>
  );
};

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) throw new Error('useDemoStore must be used inside DemoStoreProvider');
  return ctx;
}

export function formatUsd(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
