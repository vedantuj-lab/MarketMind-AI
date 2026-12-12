import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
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
    <div className="space-y-6 text-[#20272B]">
      <PageHeader
        eyebrow="Organization · Client Portfolio Isolation"
        title={`Client Accounts (${clientsToShow.length})`}
        subtitle="Authorized monthly budgets, target ROAS mandates, and isolated client workspace filtering."
        accentColor="#356C5B"
        actions={state.role === 'client' ? <StatusBadge status="Client Role Active" kind="verified" /> : undefined}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clientsToShow.map((cl) => {
          const clCampaigns = state.campaigns.filter((c) => c.clientId === cl.id);
          const spend = clCampaigns.reduce((s, c) => s + c.spend, 0);
          return (
            <div
              key={cl.id}
              className="rounded-xl bg-white border border-[#E2E1DA] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#747C7D]">{cl.industry}</span>
                  <StatusBadge status={cl.status} />
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#356C5B]" />
                  <h3 className="text-base font-semibold text-[#20272B]">{cl.name}</h3>
                </div>
                <p className="text-xs text-[#747C7D]">Stakeholder: {cl.primaryContact}</p>

                <div className="grid grid-cols-2 gap-2.5 pt-2 font-mono text-xs">
                  <div className="p-2.5 rounded-lg bg-[#F4F3EF]">
                    <span className="text-[10px] text-[#747C7D] block">MONTHLY BUDGET</span>
                    <span className="font-semibold tabular-nums">{formatUsd(cl.monthlyBudget)}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F4F3EF]">
                    <span className="text-[10px] text-[#747C7D] block">CURRENT SPEND</span>
                    <span className="font-semibold tabular-nums">{formatUsd(spend)}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F4F3EF]">
                    <span className="text-[10px] text-[#747C7D] block">TARGET ROAS</span>
                    <span className="font-semibold tabular-nums">{cl.targetRoas}x</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F4F3EF]">
                    <span className="text-[10px] text-[#747C7D] block">CAMPAIGNS</span>
                    <span className="font-semibold tabular-nums">{clCampaigns.length}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setClientScope(cl.id);
                  navigate('/app/dashboard');
                }}
                className="w-full py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] cursor-pointer"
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
    { name: 'Jordan Vance', role: 'super_admin' as DemoRole, title: 'Managing Partner & Workspace Owner', scope: 'Full Northstar Portfolio' },
    { name: 'Elena Vance', role: 'agency_admin' as DemoRole, title: 'VP Performance Governance', scope: 'All 5 Client Organizations' },
    { name: 'Marcus Thorne', role: 'marketing_manager' as DemoRole, title: 'Senior Paid Media Strategist', scope: 'NovaFit & Aurora Execution' },
    { name: 'Claire Sato', role: 'client' as DemoRole, title: 'VP Marketing (Client Stakeholder)', scope: 'Scoped Single-Client View' },
  ];

  return (
    <div className="space-y-6 text-[#20272B]">
      <PageHeader
        eyebrow="Organization · Role Governance"
        title="Team & Demo Role Perspectives"
        subtitle="Preview how agency leadership, performance operators, and isolated client stakeholders experience the workspace."
        accentColor="#356C5B"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {team.map((member) => {
          const active = state.role === member.role;
          return (
            <div
              key={member.name}
              className="rounded-xl bg-white border border-[#E2E1DA] p-5 flex items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#356C5B]" />
                  <h3 className="text-sm font-semibold text-[#20272B]">{member.name}</h3>
                </div>
                <p className="text-xs text-[#747C7D]">{member.title}</p>
                <p className="font-mono text-[11px] text-[#356C5B]">{member.scope}</p>
              </div>
              <button
                type="button"
                onClick={() => setRole(member.role)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#356C5B] text-white'
                    : 'border border-[#E2E1DA] bg-white text-[#20272B] hover:bg-[#F4F3EF]'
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
    <div className="space-y-6 text-[#20272B]">
      <PageHeader
        eyebrow="Organization · Connector Inventory"
        title="Platform Integrations"
        subtitle="Connector readiness overview. External ad accounts run on local sample feeds inside this demo workspace."
        accentColor="#667D9B"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.integrations.map((intg) => (
          <div key={intg.id} className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PlugZap className="w-4 h-4 text-[#667D9B]" />
                <h3 className="text-sm font-semibold">{intg.name}</h3>
              </div>
              <StatusBadge status={intg.status} kind="pending" />
            </div>
            <p className="font-mono text-[11px] text-[#667D9B]">
              {intg.category} · {intg.accountLabel}
            </p>
            <p className="text-xs text-[#747C7D] leading-relaxed">{intg.syncNote}</p>
            <p className="font-mono text-[10px] text-[#747C7D]">{intg.lastChecked}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { state, setReportingPeriod, setClientScope, resetDemoData } = useDemoStore();

  return (
    <div className="max-w-3xl space-y-6 text-[#20272B]">
      <PageHeader
        eyebrow="Preferences"
        title="Workspace Settings"
        subtitle="Configure default reporting horizons, portfolio scoping, and local demo dataset resets."
        accentColor="#356C5B"
      />

      <div className="rounded-xl bg-white border border-[#E2E1DA] p-6 space-y-5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-[#20272B] mb-1.5">Default Reporting Period</label>
            <select
              value={state.reportingPeriod}
              onChange={(e) => setReportingPeriod(e.target.value as typeof state.reportingPeriod)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA] bg-[#F4F3EF]/60"
            >
              <option value="Oct 1–31, 2026">Oct 1–31, 2026</option>
              <option value="Sep 1–30, 2026">Sep 1–30, 2026</option>
              <option value="Q3 2026">Q3 2026</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#20272B] mb-1.5">Default Client Scope</label>
            <select
              value={state.selectedClientScope}
              onChange={(e) => setClientScope(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA] bg-[#F4F3EF]/60"
            >
              {state.role !== 'client' && <option value="all">All 5 Clients</option>}
              {state.clients.map((cl) => (
                <option key={cl.id} value={cl.id}>{cl.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E1DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-[#20272B]">Reset Demo Workspace Dataset</p>
            <p className="text-[#747C7D]">Restores all 35 campaigns, allocations, issues, and decisions to baseline.</p>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C47D65] text-white font-semibold hover:bg-[#9C4E35] cursor-pointer shrink-0"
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
    <div className="space-y-6 text-[#20272B]">
      <PageHeader
        eyebrow="Help & Documentation Center"
        title="How Can We Help Your Team?"
        subtitle="Search operator guides, financial governance rules, and troubleshooting documentation."
        accentColor="#356C5B"
        actions={
          <button
            type="button"
            onClick={() => {
              setSupportSent(false);
              setSupportOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Contact Support</span>
          </button>
        }
      />

      {/* Searchable Bar */}
      <div className="rounded-xl bg-white border border-[#E2E1DA] p-3.5 flex items-center gap-3">
        <Search className="w-4 h-4 text-[#747C7D] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search guides, budget rules, evidence lineage, or FAQs..."
          className="w-full text-sm bg-transparent focus:outline-none text-[#20272B] placeholder-[#747C7D]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="text-xs font-mono text-[#747C7D] hover:text-[#20272B] cursor-pointer"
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
                      ? 'bg-white border-[#356C5B] ring-1 ring-[#356C5B]/20'
                      : 'bg-white border-[#E2E1DA] hover:border-[#20272B]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <BookOpen className={`w-4 h-4 ${selected ? 'text-[#356C5B]' : 'text-[#747C7D]'}`} />
                    <span className="font-mono text-[10px] text-[#747C7D]">GUIDE</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#20272B]">{doc.title}</h3>
                  <p className="text-xs text-[#747C7D] mt-1 line-clamp-2">{doc.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Active Guide Reader */}
          <div className="rounded-xl bg-white border border-[#E2E1DA] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E1DA] pb-3">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#356C5B]">Selected Guide</p>
                <h3 className="font-serif text-2xl text-[#20272B] mt-0.5">{activeDoc.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate(activeDoc.route)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] cursor-pointer"
              >
                <span>{activeDoc.routeLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-[#747C7D] leading-relaxed">{activeDoc.summary}</p>
            <ol className="space-y-2.5 text-xs text-[#20272B]">
              {activeDoc.steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3 p-3 rounded-lg bg-[#F4F3EF]/65 border border-[#E2E1DA]">
                  <span className="font-mono font-semibold text-[#356C5B]">0{i + 1}</span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* RIGHT (5 cols): Expandable FAQs & Quick Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-[#E2E1DA] pb-3">
              <HelpCircle className="w-4 h-4 text-[#356C5B]" />
              <h3 className="text-sm font-semibold text-[#20272B]">Frequently Asked Questions</h3>
            </div>
            <div className="divide-y divide-[#E2E1DA]">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={faq.q} className="py-3 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-start justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-[#20272B] leading-snug">{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#747C7D] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#747C7D] shrink-0" />
                      )}
                    </button>
                    {isOpen && <p className="text-xs text-[#747C7D] leading-relaxed mt-2">{faq.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#C5A978]" />
              <h3 className="text-sm font-semibold text-[#20272B]">Quick Actions & Links</h3>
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
                  className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#E2E1DA] hover:bg-[#F4F3EF] flex items-center justify-between font-medium cursor-pointer"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#747C7D]" />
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
          <div className="rounded-xl border border-[#356C5B]/30 bg-[#356C5B]/8 p-5 space-y-2 text-xs">
            <p className="font-semibold text-[#20272B]">Support Inquiry Recorded</p>
            <p className="text-[#747C7D] leading-relaxed">
              Your message has been logged in this demo workspace session. For live production teams, responses route to your assigned Solutions Engineer.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSupportSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold mb-1.5">Topic / Workspace Module</label>
              <input
                type="text"
                required
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                placeholder="e.g., Attribution window mismatch on CMP-108"
                className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA]"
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
                className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#20272B] text-white font-semibold hover:bg-[#356C5B] cursor-pointer"
            >
              Submit Support Ticket
            </button>
          </form>
        )}
      </DetailDrawer>
    </div>
  );
};
