import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Briefcase,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Mail,
  PlugZap,
  RotateCcw,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import { useDemoStore, formatUsd } from '../../store/demoStore';
import { useRouter } from '../../lib/router';
import { DemoRole } from '../../data/demoDataset';
import { DetailDrawer, PageHeader, StatusBadge } from '../ui/DesignSystem';

export const ClientsPage: React.FC = () => {
  const { state, setClientScope } = useDemoStore();
  const { navigate } = useRouter();

  const clientsToShow =
    state.role === 'client' && state.selectedClientScope !== 'all'
      ? state.clients.filter((c) => c.id === state.selectedClientScope)
      : state.clients;

  return (
    <div className="space-y-6 text-[#C4AF94]">
      <PageHeader
        eyebrow="Organization · Deep Olive & Warm Bronze"
        title={`Client Accounts (${clientsToShow.length})`}
        subtitle="Authorized monthly budgets, target ROAS mandates, and isolated client workspace filtering."
        accentColor="#9D795B"
        actions={state.role === 'client' ? <StatusBadge status="Client Role Active" kind="verified" /> : undefined}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clientsToShow.map((cl) => {
          const clCampaigns = state.campaigns.filter((c) => c.clientId === cl.id);
          const spend = clCampaigns.reduce((s, c) => s + c.spend, 0);
          return (
            <div
              key={cl.id}
              className="rounded-xl bg-[#414B3B] border border-[#9D795B]/40 p-5 flex flex-col justify-between gap-4 text-white"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#C4AF94]">{cl.industry}</span>
                  <StatusBadge status={cl.status} />
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#9D795B]" />
                  <h3 className="text-base font-semibold text-white">{cl.name}</h3>
                </div>
                <p className="text-xs text-[#C4AF94]">Stakeholder: {cl.primaryContact}</p>

                <div className="grid grid-cols-2 gap-2.5 pt-2 font-mono text-xs">
                  <div className="p-2.5 rounded-lg bg-[#2C302C]/60 border border-[#788A76]/30">
                    <span className="text-[10px] text-[#C4AF94] block">MONTHLY BUDGET</span>
                    <span className="font-semibold tabular-nums text-white">{formatUsd(cl.monthlyBudget)}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#2C302C]/60 border border-[#788A76]/30">
                    <span className="text-[10px] text-[#C4AF94] block">CURRENT SPEND</span>
                    <span className="font-semibold tabular-nums text-[#9D795B]">{formatUsd(spend)}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#2C302C]/60 border border-[#788A76]/30">
                    <span className="text-[10px] text-[#C4AF94] block">TARGET ROAS</span>
                    <span className="font-semibold tabular-nums text-white">{cl.targetRoas}x</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#2C302C]/60 border border-[#788A76]/30">
                    <span className="text-[10px] text-[#C4AF94] block">CAMPAIGNS</span>
                    <span className="font-semibold tabular-nums text-white">{clCampaigns.length}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setClientScope(cl.id);
                  navigate('/app/dashboard');
                }}
                className="w-full py-2 rounded-lg bg-[#9D795B] text-[#2C302C] text-xs font-semibold hover:bg-[#C4AF94] cursor-pointer"
              >
                Isolate {cl.name} Workspace
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const TeamPage: React.FC = () => {
  const { state, setRole } = useDemoStore();
  const team = [
    { name: 'Jordan Vance', role: 'super_admin' as DemoRole, title: 'Managing Partner & Workspace Owner', scope: 'Full Northstar Portfolio Access & Settings' },
    { name: 'Elena Vance', role: 'agency_admin' as DemoRole, title: 'VP Performance Governance', scope: 'All 5 Client Organizations & Approvals' },
    { name: 'Marcus Thorne', role: 'marketing_manager' as DemoRole, title: 'Senior Paid Media Strategist', scope: 'NovaFit & Aurora Execution & Budget Proposals' },
    { name: 'Priya Nair', role: 'marketing_analyst' as DemoRole, title: 'Lead Measurement & Evidence Analyst', scope: 'Attribution Quality, SLAs & Measurement Debt' },
    { name: 'Claire Sato', role: 'client' as DemoRole, title: 'VP Marketing (Client Stakeholder)', scope: 'Scoped Single-Client Decision Approval View' },
  ];

  return (
    <div className="space-y-6 text-[#F6F3ED]">
      <PageHeader
        eyebrow="Organization · Role Governance"
        title="Team & Demo Role Perspectives"
        subtitle="Preview how agency leadership, performance operators, and isolated client stakeholders experience the workspace."
        accentColor="#DCC59B"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {team.map((member) => {
          const active = state.role === member.role;
          return (
            <div
              key={member.name}
              className="rounded-xl bg-[#20262B] border border-white/12 p-5 flex items-center justify-between gap-4 text-white"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#DCC59B]" />
                  <h3 className="text-sm font-semibold text-white">{member.name}</h3>
                </div>
                <p className="text-xs text-[#89918F]">{member.title}</p>
                <p className="font-mono text-[11px] text-[#DCC59B]">{member.scope}</p>
              </div>
              <button
                type="button"
                onClick={() => setRole(member.role)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#356C5B] text-white'
                    : 'border border-white/15 bg-white/5 text-white hover:bg-white/12'
                }`}
              >
                {active ? 'Active Role' : 'Switch Role'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const IntegrationsPage: React.FC = () => {
  const { state } = useDemoStore();
  return (
    <div className="space-y-6 text-[#8D9AA6]">
      <PageHeader
        eyebrow="Organization · Connector Inventory"
        title="Platform Integrations"
        subtitle="Connector readiness overview. External ad accounts run on local sample feeds inside this demo workspace."
        accentColor="#8291B7"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.integrations.map((intg) => (
          <div key={intg.id} className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-5 space-y-3 text-[#B8BCC5]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PlugZap className="w-4 h-4 text-[#8291B7]" />
                <h3 className="text-sm font-semibold text-white">{intg.name}</h3>
              </div>
              <StatusBadge status={intg.status} kind="pending" />
            </div>
            <p className="font-mono text-[11px] text-[#8291B7]">
              {intg.category} · {intg.accountLabel}
            </p>
            <p className="text-xs text-[#B8BCC5] leading-relaxed">{intg.syncNote}</p>
            <p className="font-mono text-[10px] text-[#8291B7]">{intg.lastChecked}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const { state, markNotificationRead, markAllNotificationsRead } = useDemoStore();
  const { navigate } = useRouter();
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'warning' | 'info'>('all');

  const filtered = state.notifications.filter((n) => {
    if (filterSeverity !== 'all' && n.severity !== filterSeverity) return false;
    return true;
  });

  return (
    <div className="space-y-6 text-[#F6F3ED]">
      <PageHeader
        eyebrow="Organization · Workspace Alerts"
        title={`Notifications (${state.notifications.filter((n) => !n.read).length} Unread)`}
        subtitle="Operational telemetry warnings, evidence freshness alerts, and pending investment decision queues."
        accentColor="#BD806A"
        actions={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 border border-white/15 text-xs font-semibold text-white hover:bg-white/12 cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5 text-[#A8D5BA]" />
            <span>Mark All Read</span>
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5 bg-[#20262B] border border-white/12 p-1 rounded-lg w-fit">
        {(['all', 'critical', 'warning', 'info'] as const).map((sev) => (
          <button
            key={sev}
            type="button"
            onClick={() => setFilterSeverity(sev)}
            className={`px-3.5 py-1.5 rounded font-mono text-xs uppercase cursor-pointer ${
              filterSeverity === sev ? 'bg-[#356C5B] text-white font-semibold' : 'text-[#89918F] hover:text-white'
            }`}
          >
            {sev}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((n) => (
          <div
            key={n.id}
            onClick={() => {
              markNotificationRead(n.id);
              navigate(n.route);
            }}
            className={`rounded-xl bg-[#20262B] border border-white/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#DCC59B]/40 transition-colors cursor-pointer ${
              n.read ? 'opacity-70' : 'border-l-4 border-l-[#BD806A]'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <StatusBadge status={n.severity} />
                <span className="text-[#89918F]">{n.date}</span>
                {!n.read && <span className="font-semibold text-[#BD806A] uppercase tracking-wider text-[10px]">Unread</span>}
              </div>
              <h3 className="text-sm font-semibold text-white">{n.title}</h3>
              <p className="text-xs text-[#89918F]">{n.detail}</p>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#DCC59B] shrink-0"
            >
              <span>Inspect Record</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { state, setReportingPeriod, setClientScope, resetDemoData } = useDemoStore();

  return (
    <div className="max-w-3xl space-y-6 text-[#F6F3ED]">
      <PageHeader
        eyebrow="Preferences"
        title="Workspace Settings"
        subtitle="Configure default reporting horizons, portfolio scoping, and local demo dataset resets."
        accentColor="#DCC59B"
      />

      <div className="rounded-xl bg-[#20262B] border border-white/12 p-6 space-y-5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-white mb-1.5">Default Reporting Period</label>
            <select
              value={state.reportingPeriod}
              onChange={(e) => setReportingPeriod(e.target.value as typeof state.reportingPeriod)}
              className="w-full px-3 py-2.5 rounded-lg border border-white/15 bg-white/5 text-white"
            >
              <option value="Oct 1–31, 2026" className="text-[#20272B]">Oct 1–31, 2026</option>
              <option value="Sep 1–30, 2026" className="text-[#20272B]">Sep 1–30, 2026</option>
              <option value="Q3 2026" className="text-[#20272B]">Q3 2026</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-white mb-1.5">Default Client Scope</label>
            <select
              value={state.selectedClientScope}
              onChange={(e) => setClientScope(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-white/15 bg-white/5 text-white"
            >
              {state.role !== 'client' && <option value="all" className="text-[#20272B]">All 5 Clients</option>}
              {state.clients.map((cl) => (
                <option key={cl.id} value={cl.id} className="text-[#20272B]">{cl.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-white">Reset Demo Workspace Dataset</p>
            <p className="text-[#89918F]">Restores all 35 campaigns, allocations, issues, and decisions to baseline.</p>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#BD806A] text-white font-semibold hover:bg-[#9C4E35] cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Baseline</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- STRUCTURED HELP & SUPPORT CENTER ---------------- */

interface HelpDocCategory {
  id: string;
  title: string;
  summary: string;
  route: string;
  routeLabel: string;
  steps: string[];
}

const HELP_CATEGORIES: HelpDocCategory[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    summary: 'Orient your team around the Northstar sample portfolio, reporting periods, and client scoping.',
    route: '/app/dashboard',
    routeLabel: 'Open Overview Dashboard',
    steps: [
      'Use the workspace selector in the sidebar or top header to filter across all 5 clients or isolate a single brand.',
      'Check the Reporting Period selector (Oct 1–31, 2026) before comparing spend, ROAS, and measurement debt exposure.',
      'Export executive CSV snapshots directly from Decision Intelligence Overview for finance reviews.',
    ],
  },
  {
    id: 'campaign-guide',
    title: 'Campaign Intelligence Guide',
    summary: 'Evaluate primary efficiency (CPA/ROAS) alongside mandatory downstream quality constraints.',
    route: '/app/campaigns',
    routeLabel: 'Inspect Campaigns Ledger',
    steps: [
      'Sort the 35-campaign ledger by Spend, ROAS, CPA, or Evidence Coverage to surface scaling candidates.',
      'Click any row to inspect its 10-checkpoint daily curve, placement eligibility, and linked creatives.',
      'Never scale a campaign with a failing secondary constraint (refund rate, complaint rate, or day-14 churn).',
    ],
  },
  {
    id: 'budget-guide',
    title: 'Budget Intelligence Guide',
    summary: 'Adjust proposed allocations live and detect campaign cap breaches or portfolio shortfalls.',
    route: '/app/budget',
    routeLabel: 'Open Budget Intelligence',
    steps: [
      'Edit Proposed Budget inputs directly in the Campaign Allocation Sheet to recalculate Unallocated Budget immediately.',
      'Inspect the Budget Conflict Analysis panel on the right for shortfall amounts and alternative compliant caps.',
      'Approve or Reject allocations to append an auditable record straight into Decision History.',
    ],
  },
  {
    id: 'evidence-guide',
    title: 'Evidence Management Guide',
    summary: 'Trace Campaign → Metric → Evidence → Decision lineage and check source freshness SLAs.',
    route: '/app/evidence',
    routeLabel: 'Open Evidence Center',
    steps: [
      'Filter evidence records by Verified, Pending, Partial, or Unavailable status.',
      'Click any evidence row to inspect its canonical formula, denominator, and reporting source freshness.',
      'Quarantine stale or broken feeds in Measurement Debt before unlocking budget increases.',
    ],
  },
  {
    id: 'simulator-guide',
    title: 'Decision Simulator Guide',
    summary: 'Stress-test spend adjustments, marginal CPA elasticity, and guardrail thresholds.',
    route: '/app/simulator',
    routeLabel: 'Launch Decision Simulator',
    steps: [
      'Select a target campaign or predefined stress scenario (Scale Winner, Refund Spike, Stale Attribution).',
      'Adjust Spend Adjustment and Marginal CPA sliders to watch projected conversions and verdicts update.',
      'Push compliant simulated budgets straight to the Budget Intelligence approval queue.',
    ],
  },
  {
    id: 'experiment-guide',
    title: 'Experimentation Guide',
    summary: 'Manage A/B test arms honestly without fabricating statistical significance.',
    route: '/app/experiments',
    routeLabel: 'Open Experiment Lab',
    steps: [
      'Compare Control and Treatment sample sizes, conversion rates, and secondary guardrail metrics.',
      'Underpowered or noisy tests remain marked Inconclusive until threshold sample confidence is reached.',
      'Use Create Demo Experiment to propose new tests linked to active campaigns.',
    ],
  },
  {
    id: 'governance-guide',
    title: 'Governance and Security',
    summary: 'Understand role permissions, organization isolation, and deterministic audit replay.',
    route: '/app/decisions',
    routeLabel: 'Review Decision History',
    steps: [
      'Switch between Super Admin, Agency Admin, Marketing Manager, and Client Reviewer in Team or Profile.',
      'Client Reviewer isolates workspace metrics strictly to a single client organization.',
      'Use Replay Decision in Decision History to check whether historical approvals still hold under today’s inputs.',
    ],
  },
];

const FAQS = [
  {
    q: 'Why can a campaign with strong ROAS still receive a HOLD or REDUCE recommendation?',
    a: 'Platform ROAS ignores downstream financial quality and attribution freshness. If a campaign breaches its refund/churn limit or relies on stale evidence (>48h), MarketMind blocks expansion automatically.',
  },
  {
    q: 'How does Budget Intelligence recalculate conflict shortfalls?',
    a: 'Every edit to Proposed Budget immediately compares the portfolio sum against Total Available Budget, individual campaign limits, and client monthly authorizations.',
  },
  {
    q: 'Are external ad accounts live-connected in this workspace?',
    a: 'No. This workspace uses the Northstar Marketing Group sample dataset stored in your browser so you can safely test workflows without modifying live ad spend.',
  },
  {
    q: 'What happens when I click Replay Decision in Decision History?',
    a: 'The replay engine runs current campaign metrics and evidence status through the deterministic ruleset and compares the output against what was originally approved.',
  },
];

export const HelpPage: React.FC = () => {
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [activeDocId, setActiveDocId] = useState<string>(HELP_CATEGORIES[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HELP_CATEGORIES;
    return HELP_CATEGORIES.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.steps.some((s) => s.toLowerCase().includes(q))
    );
  }, [query]);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter((f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));
  }, [query]);

  const activeDoc = filteredDocs.find((d) => d.id === activeDocId) || filteredDocs[0] || HELP_CATEGORIES[0];

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportSubject.trim() || !supportMessage.trim()) return;
    setSupportSent(true);
    setSupportSubject('');
    setSupportMessage('');
  };

  return (
    <div className="space-y-6 text-[#F6F3ED]">
      <PageHeader
        eyebrow="Help & Documentation Center"
        title="How Can We Help Your Team?"
        subtitle="Search operator guides, financial governance rules, and troubleshooting documentation."
        accentColor="#DCC59B"
        actions={
          <button
            type="button"
            onClick={() => {
              setSupportSent(false);
              setSupportOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#356C5B] text-white text-xs font-semibold hover:bg-[#558A78] cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Contact Support</span>
          </button>
        }
      />

      {/* Searchable Bar */}
      <div className="rounded-xl bg-[#20262B] border border-white/12 p-3.5 flex items-center gap-3">
        <Search className="w-4 h-4 text-[#89918F] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search guides, budget rules, evidence lineage, or FAQs..."
          className="w-full text-sm bg-transparent focus:outline-none text-white placeholder-[#89918F]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="text-xs font-mono text-[#89918F] hover:text-white cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Structured Two-Column Support Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT (7 cols): Documentation & Help Categories */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredDocs.map((doc) => {
              const selected = activeDoc.id === doc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setActiveDocId(doc.id)}
                  className={`text-left rounded-xl p-4 border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#20262B] border-[#DCC59B] ring-1 ring-[#DCC59B]/30'
                      : 'bg-[#20262B]/70 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <BookOpen className={`w-4 h-4 ${selected ? 'text-[#DCC59B]' : 'text-[#89918F]'}`} />
                    <span className="font-mono text-[10px] text-[#89918F]">GUIDE</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{doc.title}</h3>
                  <p className="text-xs text-[#89918F] mt-1 line-clamp-2">{doc.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Active Guide Reader */}
          <div className="rounded-xl bg-[#20262B] border border-white/12 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#DCC59B]">Selected Guide</p>
                <h3 className="font-serif text-2xl text-white mt-0.5">{activeDoc.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate(activeDoc.route)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#356C5B] text-white text-xs font-semibold hover:bg-[#558A78] cursor-pointer"
              >
                <span>{activeDoc.routeLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-[#89918F] leading-relaxed">{activeDoc.summary}</p>
            <ol className="space-y-2.5 text-xs text-[#F6F3ED]">
              {activeDoc.steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
                  <span className="font-mono font-semibold text-[#DCC59B]">0{i + 1}</span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* RIGHT (5 cols): Expandable FAQs & Quick Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl bg-[#20262B] border border-white/12 p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <HelpCircle className="w-4 h-4 text-[#DCC59B]" />
              <h3 className="text-sm font-semibold text-white">Frequently Asked Questions</h3>
            </div>
            <div className="divide-y divide-white/10">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={faq.q} className="py-3 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-start justify-between gap-3 text-left cursor-pointer text-white"
                    >
                      <span className="text-xs font-semibold leading-snug">{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#89918F] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#89918F] shrink-0" />
                      )}
                    </button>
                    {isOpen && <p className="text-xs text-[#89918F] leading-relaxed mt-2">{faq.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-[#20262B] border border-white/12 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#DCC59B]" />
              <h3 className="text-sm font-semibold text-white">Quick Actions &amp; Links</h3>
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs">
              {[
                { label: 'Inspect Decision Intelligence Overview', href: '/app/dashboard' },
                { label: 'Evaluate Budget Conflicts & Caps', href: '/app/budget' },
                { label: 'Review Measurement Debt Exposure', href: '/app/measurement-debt' },
                { label: 'Replay Historical Decisions', href: '/app/decisions' },
                { label: 'Manage Demo Role & Settings', href: '/app/settings' },
              ].map((link) => (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => navigate(link.href)}
                  className="w-full text-left px-3.5 py-2.5 rounded-lg border border-white/10 hover:bg-white/5 flex items-center justify-between font-medium cursor-pointer text-[#F6F3ED]"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#89918F]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Contact Support Drawer */}
      <DetailDrawer
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        eyebrow="Workspace Support Desk"
        title="Contact Support"
        subtitle="Submit an operational inquiry for Northstar Marketing Group."
      >
        {supportSent ? (
          <div className="rounded-xl border border-[#356C5B]/40 bg-[#356C5B]/15 p-5 space-y-2 text-xs text-white">
            <p className="font-semibold text-white">Support Inquiry Recorded</p>
            <p className="text-[#89918F] leading-relaxed">
              Your message has been logged in this demo workspace session. For live production teams, responses route to your assigned Solutions Engineer.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSupportSubmit} className="space-y-4 text-xs text-white">
            <div>
              <label className="block font-semibold mb-1.5">Topic / Workspace Module</label>
              <input
                type="text"
                required
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                placeholder="e.g., Attribution window mismatch on CMP-108"
                className="w-full px-3 py-2.5 rounded-lg border border-white/15 bg-white/5 text-white placeholder-[#89918F]"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1.5">Details</label>
              <textarea
                required
                rows={4}
                value={supportMessage}
                onChange={(e) => setSupportMessage(e.target.value)}
                placeholder="Describe the campaign ID, evidence source, or budget cap question..."
                className="w-full px-3 py-2.5 rounded-lg border border-white/15 bg-white/5 text-white placeholder-[#89918F]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#356C5B] text-white font-semibold hover:bg-[#558A78] cursor-pointer"
            >
              Submit Support Ticket
            </button>
          </form>
        )}
      </DetailDrawer>
    </div>
  );
};
