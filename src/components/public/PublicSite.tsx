import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileSearch,
  FlaskConical,
  GitBranch,
  Lock,
  Menu,
  Scale,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { useRouter } from '../../lib/router';
import { useDemoStore } from '../../store/demoStore';
import { StatusBadge } from '../ui/DesignSystem';

interface PublicSiteProps {
  pathname: string;
}

export const PublicSite: React.FC<PublicSiteProps> = ({ pathname }) => {
  const { navigate } = useRouter();
  const { enterDemoWorkspace } = useDemoStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const launchDemo = (target = '/app/dashboard') => {
    enterDemoWorkspace();
    navigate(target);
  };

  const navItems = [
    { label: 'Platform', href: '/platform' },
    { label: 'Solutions', href: '/solutions' },
    { label: 'How It Works', href: '/how-it-works' },
    { label: 'About', href: '/about' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F3EF] text-[#20272B] flex flex-col">
      {/* Strict 3-zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E2E1DA] bg-white/95 backdrop-blur-md">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-left focus:outline-none whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="MarketMind AI home"
          >
            <BrandLogo tone="dark" />
          </button>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigate(item.href)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#356C5B] underline decoration-[#C5A978] decoration-2 underline-offset-8'
                      : 'text-[#747C7D] hover:text-[#20272B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => launchDemo('/app/dashboard')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Enter Demo Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E2E1DA] text-[#20272B]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E1DA] bg-white px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate(item.href);
                }}
                className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-[#20272B] hover:bg-[#F4F3EF]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/login');
              }}
              className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-[#747C7D] hover:bg-[#F4F3EF]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                launchDemo('/app/dashboard');
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#20272B] text-white text-sm font-semibold"
            >
              <span>Enter Demo Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {pathname === '/' && <HomePage launchDemo={launchDemo} navigate={navigate} />}
        {pathname === '/platform' && <PlatformPage launchDemo={launchDemo} />}
        {pathname === '/solutions' && <SolutionsPage launchDemo={launchDemo} />}
        {pathname === '/how-it-works' && <HowItWorksPage launchDemo={launchDemo} />}
        {pathname === '/about' && <AboutPage launchDemo={launchDemo} />}
        {(pathname === '/login' || pathname === '/register' || pathname === '/forgot-password') && (
          <AuthPage pathname={pathname} navigate={navigate} launchDemo={launchDemo} />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E2E1DA] bg-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandLogo tone="dark" />
            <p className="text-xs text-[#747C7D] leading-relaxed">
              Editorial financial intelligence and evidence-first campaign governance for marketing teams.
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#747C7D] mb-3">Platform</p>
            <ul className="space-y-2 text-xs">
              <li><button type="button" onClick={() => navigate('/platform')} className="hover:text-[#356C5B] cursor-pointer">Platform Overview</button></li>
              <li><button type="button" onClick={() => launchDemo('/app/budget')} className="hover:text-[#356C5B] cursor-pointer">Budget Intelligence</button></li>
              <li><button type="button" onClick={() => launchDemo('/app/evidence')} className="hover:text-[#356C5B] cursor-pointer">Evidence Center</button></li>
              <li><button type="button" onClick={() => launchDemo('/app/decisions')} className="hover:text-[#356C5B] cursor-pointer">Decision History</button></li>
            </ul>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#747C7D] mb-3">Methodology</p>
            <ul className="space-y-2 text-xs">
              <li><button type="button" onClick={() => navigate('/solutions')} className="hover:text-[#356C5B] cursor-pointer">Solutions by Role</button></li>
              <li><button type="button" onClick={() => navigate('/how-it-works')} className="hover:text-[#356C5B] cursor-pointer">How It Works</button></li>
              <li><button type="button" onClick={() => navigate('/about')} className="hover:text-[#356C5B] cursor-pointer">About MarketMind</button></li>
            </ul>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#747C7D] mb-3">Workspace</p>
            <ul className="space-y-2 text-xs">
              <li><button type="button" onClick={() => launchDemo('/app/dashboard')} className="font-semibold text-[#356C5B] hover:underline cursor-pointer">Enter Demo Workspace</button></li>
              <li><button type="button" onClick={() => navigate('/login')} className="hover:text-[#356C5B] cursor-pointer">Sign In</button></li>
              <li><button type="button" onClick={() => navigate('/register')} className="hover:text-[#356C5B] cursor-pointer">Create Account</button></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* ---------------- OVERHAULED LANDING PAGE ---------------- */

const HomePage: React.FC<{ launchDemo: (to?: string) => void; navigate: (to: string) => void }> = ({
  launchDemo,
  navigate,
}) => {
  const [previewMode, setPreviewMode] = useState<'approve' | 'hold' | 'reduce'>('approve');

  const previewCases = {
    approve: {
      id: 'CMP-101',
      campaign: 'Brand Search Exact Recovery',
      client: 'Aurora Skincare',
      objective: 'Net Revenue Growth',
      budget: '$32,000 → $36,500 (+14.1%)',
      evidence: 'CPA $29 vs $38 Target · Refund Rate 1.8% (Limit 3.0%)',
      status: 'Verified · Google Ads + Shopify Ledger (2h)',
      recommendation: 'Approve +$4,500',
      kind: 'approved' as const,
      rationale: 'Primary efficiency and downstream refund guardrail both pass with verified attribution coverage.',
    },
    hold: {
      id: 'CMP-107',
      campaign: 'Sleep Coaching Video Funnel',
      client: 'NovaFit Wellness',
      objective: 'Qualified Trial Starts',
      budget: '$24,000 → Hold Expansion',
      evidence: 'CPA $44 vs $46 Target · Day-14 Churn Unavailable',
      status: 'Pending · Cohort Feed Stale (58h)',
      recommendation: 'Hold Allocation',
      kind: 'pending' as const,
      rationale: 'Front-end acquisition cost looks acceptable, but upward capital commitment is blocked until cohort churn refreshes.',
    },
    reduce: {
      id: 'CMP-114',
      campaign: 'Retargeting Cart High-Intent',
      client: 'UrbanNest Interiors',
      objective: 'New Customer Acquisition',
      budget: '$28,000 → $19,600 (-30.0%)',
      evidence: 'ROAS 3.8x vs 3.1x Target · Return Rate 6.4% (Limit 3.5%)',
      status: 'Verified · Warehouse RMA Feed (4h)',
      recommendation: 'Reduce Spend -30%',
      kind: 'rejected' as const,
      rationale: 'Platform ROAS conceals elevated merchandise returns. Financial guardrail overrides ad platform bidding.',
    },
  }[previewMode];

  return (
    <div>
      {/* Asymmetrical Editorial Hero */}
      <section className="mm-subtle-grid border-b border-[#E2E1DA]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT */}
          <div className="lg:col-span-6 space-y-6">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#356C5B] font-medium">
              EVIDENCE INTELLIGENCE PLATFORM
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] leading-[1.05] tracking-[-0.02em] text-[#20272B] text-balance">
              Marketing Decisions Should Come With Proof.
            </h1>
            <p className="text-base sm:text-lg text-[#747C7D] leading-relaxed max-w-xl">
              Connect campaign performance, measurement evidence and financial constraints to make investment decisions
              your team can explain and defend.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => launchDemo('/app/dashboard')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#20272B] text-white text-sm font-semibold hover:bg-[#356C5B] transition-colors cursor-pointer min-h-[44px]"
              >
                <span>Enter Demo Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/platform')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg border border-[#E2E1DA] bg-white text-[#20272B] text-sm font-semibold hover:bg-[#F4F3EF] transition-colors cursor-pointer min-h-[44px]"
              >
                <span>Explore the Platform</span>
              </button>
            </div>

            <div className="pt-4 border-t border-[#E2E1DA] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#747C7D]">
              <span>5 Sample Client Organizations</span>
              <span aria-hidden="true">·</span>
              <span>35 Audited Campaigns</span>
              <span aria-hidden="true">·</span>
              <span>50 Traceable Evidence Records</span>
            </div>
          </div>

          {/* RIGHT: Decision Intelligence Specimen Panel */}
          <div className="lg:col-span-6">
            <div className="rounded-xl bg-white border border-[#E2E1DA] shadow-sm overflow-hidden">
              <div className="bg-[#202A2D] text-white px-5 py-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C5A978]">
                    Decision Intelligence Record
                  </p>
                  <p className="text-xs text-white/80">Northstar Portfolio · Sample Verification</p>
                </div>
                <span className="font-mono text-[11px] text-[#C5A978]">CMP-101</span>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#E2E1DA]">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase text-[#747C7D]">Campaign Name</p>
                    <p className="text-base font-semibold text-[#20272B] mt-0.5">Brand Search Exact Recovery</p>
                  </div>
                  <StatusBadge status="Approve +$4,500" kind="approved" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#F4F3EF]">
                    <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Primary Objective</span>
                    <span className="font-semibold text-[#20272B] mt-0.5 block">Net Revenue Growth</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F3EF]">
                    <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Budget Shift</span>
                    <span className="font-mono font-semibold text-[#356C5B] mt-0.5 block">$32,000 → $36,500</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F3EF]">
                    <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Performance Evidence</span>
                    <span className="font-mono font-semibold text-[#20272B] mt-0.5 block">CPA $29 vs $38 Target</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F3EF]">
                    <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Measurement Status</span>
                    <span className="font-medium text-[#356C5B] mt-0.5 block">Verified · Freshness 2h</span>
                  </div>
                </div>

                <div className="rounded-lg border border-[#E2E1DA] p-3.5 space-y-1 text-xs">
                  <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Decision Rationale</span>
                  <p className="text-[#20272B] leading-relaxed">
                    Primary CPA sits 23.7% below target and downstream refund rate (1.8%) clears the 3.0% ceiling with
                    verified Shopify settlement alignment.
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="font-mono text-[11px] text-[#747C7D]">Guardrail: Refund Rate 1.8% &lt; 3.0%</span>
                  <button
                    type="button"
                    onClick={() => launchDemo('/app/decisions')}
                    className="font-semibold text-[#356C5B] hover:underline cursor-pointer"
                  >
                    Inspect Full Audit Log →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1. The Measurement Problem */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E2E1DA]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#B77D61]">01. The Measurement Problem</p>
            <h2 className="font-serif text-3xl text-[#20272B]">
              Platform Dashboards Optimize Clicks. Finance Audits Net Economics.
            </h2>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-2">
              <p className="font-mono text-[11px] uppercase text-[#C47D65] font-semibold">Without Evidence Governance</p>
              <p className="text-sm font-semibold text-[#20272B]">Unverified Capital Scaling</p>
              <p className="text-[#747C7D] leading-relaxed">
                Ad platforms scale campaigns on modeled conversion windows even when refund rates spike or attribution
                webhooks silently drop transactions.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-2">
              <p className="font-mono text-[11px] uppercase text-[#356C5B] font-semibold">With MarketMind AI</p>
              <p className="text-sm font-semibold text-[#20272B]">Proof-Gated Allocation</p>
              <p className="text-[#747C7D] leading-relaxed">
                Every proposed budget increase passes primary KPI checks, secondary financial limits, and reporting
                freshness SLAs before capital moves.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Product Capabilities */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E2E1DA] space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">02. Product Capabilities</p>
          <h2 className="font-serif text-3xl text-[#20272B]">Built Across Four Analytical Disciplines</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 rounded-xl bg-white border border-[#E2E1DA] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Scale className="w-5 h-5 text-[#356C5B]" />
                <span className="font-mono text-[11px] text-[#747C7D]">Financial Intelligence</span>
              </div>
              <h3 className="text-lg font-semibold text-[#20272B]">Budget Planning & Conflict Detection</h3>
              <p className="text-xs text-[#747C7D] leading-relaxed">
                Test proposed campaign allocations in real time against client monthly envelopes, campaign ceilings, and
                competing channel overlap before sign-off.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchDemo('/app/budget')}
              className="text-left text-xs font-semibold text-[#356C5B] hover:underline cursor-pointer"
            >
              Open Budget Intelligence →
            </button>
          </div>

          <div className="md:col-span-5 rounded-xl bg-white border border-[#E2E1DA] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <FileSearch className="w-5 h-5 text-[#667D9B]" />
                <span className="font-mono text-[11px] text-[#747C7D]">Lineage</span>
              </div>
              <h3 className="text-lg font-semibold text-[#20272B]">Evidence Center & Debt Queue</h3>
              <p className="text-xs text-[#747C7D] leading-relaxed">
                Inspect canonical metric formulas and quarantine broken attribution windows before unverified spend scales.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchDemo('/app/evidence')}
              className="text-left text-xs font-semibold text-[#667D9B] hover:underline cursor-pointer"
            >
              Inspect Evidence Center →
            </button>
          </div>

          <div className="md:col-span-5 rounded-xl bg-white border border-[#E2E1DA] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <BarChart3 className="w-5 h-5 text-[#9589AC]" />
                <span className="font-mono text-[11px] text-[#747C7D]">Diagnostics</span>
              </div>
              <h3 className="text-lg font-semibold text-[#20272B]">Campaign & Creative Intelligence</h3>
              <p className="text-xs text-[#747C7D] leading-relaxed">
                Combine multi-channel pacing tables with CTA conversion benchmarks and video retention segment checks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchDemo('/app/campaigns')}
              className="text-left text-xs font-semibold text-[#20272B] hover:underline cursor-pointer"
            >
              Explore 35 Campaigns →
            </button>
          </div>

          <div className="md:col-span-7 rounded-xl bg-white border border-[#E2E1DA] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <SlidersHorizontal className="w-5 h-5 text-[#C5A978]" />
                <span className="font-mono text-[11px] text-[#747C7D]">Auditability</span>
              </div>
              <h3 className="text-lg font-semibold text-[#20272B]">Decision Simulator & Deterministic Replay</h3>
              <p className="text-xs text-[#747C7D] leading-relaxed">
                Simulate CPA elasticity and guardrail stress on the fly, or replay historical approvals against current
                inputs to audit governance drift.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchDemo('/app/decisions')}
              className="text-left text-xs font-semibold text-[#356C5B] hover:underline cursor-pointer"
            >
              Inspect Decision History →
            </button>
          </div>
        </div>
      </section>

      {/* 3. Interactive Product Preview */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E2E1DA] space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">03. Interactive Product Preview</p>
            <h2 className="font-serif text-3xl text-[#20272B] mt-1">See How Constraints Override Raw ROAS</h2>
          </div>
          <div className="inline-flex rounded-lg bg-white border border-[#E2E1DA] p-1 self-start">
            {(['approve', 'hold', 'reduce'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPreviewMode(mode)}
                className={`px-3.5 py-1.5 rounded-md font-mono text-xs uppercase cursor-pointer transition-colors ${
                  previewMode === mode ? 'bg-[#20272B] text-white font-semibold' : 'text-[#747C7D] hover:text-[#20272B]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E1DA] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2">
            <span className="font-mono text-xs text-[#747C7D]">
              {previewCases.id} · {previewCases.client}
            </span>
            <h3 className="font-serif text-2xl text-[#20272B]">{previewCases.campaign}</h3>
            <p className="text-xs text-[#747C7D]">Objective: {previewCases.objective}</p>
            <div className="pt-2">
              <StatusBadge status={previewCases.recommendation} kind={previewCases.kind} />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#F4F3EF]">
              <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Proposed Budget Path</span>
              <span className="font-mono text-sm font-semibold text-[#20272B] mt-1 block">{previewCases.budget}</span>
            </div>
            <div className="p-4 rounded-lg bg-[#F4F3EF]">
              <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Measurement Status</span>
              <span className="font-medium text-[#20272B] mt-1 block">{previewCases.status}</span>
            </div>
            <div className="p-4 rounded-lg bg-[#F4F3EF] sm:col-span-2">
              <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Evidence & Guardrail Outcome</span>
              <span className="font-mono font-semibold text-[#20272B] mt-1 block">{previewCases.evidence}</span>
              <p className="text-[#747C7D] mt-1.5 leading-relaxed">{previewCases.rationale}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Decision Workflow */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E2E1DA] space-y-8">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">04. Decision Workflow</p>
          <h2 className="font-serif text-3xl text-[#20272B]">From Signal Ingestion to Auditable Approval</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          {[
            { num: '01', title: 'Bind Metric SLA', desc: 'Map each campaign KPI to its canonical source and freshness rule.' },
            { num: '02', title: 'Audit Guardrails', desc: 'Evaluate downstream refund, complaint, or churn limits.' },
            { num: '03', title: 'Quarantine Debt', desc: 'Isolate broken or delayed windows in Measurement Debt.' },
            { num: '04', title: 'Simulate Trade-offs', desc: 'Model allocation changes against client monthly envelopes.' },
            { num: '05', title: 'Sign & Replay', desc: 'Record approvals with full input snapshots for future replay.' },
          ].map((item) => (
            <div key={item.num} className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-2">
              <span className="font-mono text-lg font-semibold text-[#C5A978]">{item.num}</span>
              <h3 className="text-sm font-semibold text-[#20272B]">{item.title}</h3>
              <p className="text-[#747C7D] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Evidence-First Methodology */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E2E1DA] space-y-6">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">05. Evidence-First Methodology</p>
          <h2 className="font-serif text-3xl text-[#20272B]">Discipline Over Decorative Confidence</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          {[
            {
              icon: BookOpen,
              title: 'Explicit Metric Definitions',
              text: 'Every metric lists its exact numerator, denominator, attribution window, and ingestion latency.',
            },
            {
              icon: FlaskConical,
              title: 'Honest Statistical Thresholds',
              text: 'Underpowered experiments remain clearly labeled Inconclusive rather than claiming false significance.',
            },
            {
              icon: GitBranch,
              title: 'Client-Level Isolation',
              text: 'Agency operators manage multi-client portfolios while client stakeholders inspect strictly isolated records.',
            },
          ].map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="rounded-xl bg-white border border-[#E2E1DA] p-6 space-y-2.5">
                <Icon className="w-5 h-5 text-[#356C5B]" />
                <h3 className="text-sm font-semibold text-[#20272B]">{p.title}</h3>
                <p className="text-[#747C7D] leading-relaxed">{p.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Final CTA */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-xl bg-white border border-[#E2E1DA] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">Ready to Inspect</p>
            <h2 className="font-serif text-3xl text-[#20272B]">
              Explore Northstar Marketing Group Inside the Live Workspace
            </h2>
            <p className="text-sm text-[#747C7D]">
              All 35 campaigns, 50 evidence records, budget allocation sheets, and audit timelines are preloaded.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => launchDemo('/app/dashboard')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#20272B] text-white text-sm font-semibold hover:bg-[#356C5B] cursor-pointer"
            >
              <span>Enter Demo Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-5 py-3 rounded-lg border border-[#E2E1DA] bg-white text-sm font-semibold text-[#20272B] hover:bg-[#F4F3EF] cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ---------------- SECONDARY PUBLIC PAGES ---------------- */

const PlatformPage: React.FC<{ launchDemo: (to?: string) => void }> = ({ launchDemo }) => {
  const modules = [
    { group: 'Overview', route: '/app/dashboard', title: 'Decision Intelligence Overview', detail: 'Executive KPI cards, portfolio performance curves, channel allocation shares, and decision activity.' },
    { group: 'Campaign Intelligence', route: '/app/campaigns', title: 'Multi-Metric Campaign Ledger', detail: '35-campaign ledger pairing CPA/ROAS targets with downstream refund, churn, and complaint limits.' },
    { group: 'Financial Intelligence', route: '/app/budget', title: 'Budget Intelligence & Conflicts', detail: 'Interactive capital sheet calculating real-time shortfalls, client envelopes, and compliant caps.' },
    { group: 'Auditability', route: '/app/decisions', title: 'Decision History & Replay', detail: 'Structured timeline with 7-part decision drawers and deterministic replay checks.' },
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">Platform Architecture</p>
        <h1 className="font-serif text-4xl text-[#20272B]">Governance Above Every Ad Platform</h1>
        <p className="text-sm text-[#747C7D] leading-relaxed">
          MarketMind AI connects reporting definitions, financial limits, and creative telemetry into a single auditable
          workspace.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {modules.map((m) => (
          <div key={m.title} className="rounded-xl bg-white border border-[#E2E1DA] p-6 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#B77D61]">{m.group}</p>
            <h2 className="font-serif text-2xl text-[#20272B]">{m.title}</h2>
            <p className="text-xs text-[#747C7D] leading-relaxed">{m.detail}</p>
            <button
              type="button"
              onClick={() => launchDemo(m.route)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] cursor-pointer"
            >
              <span>Inspect Module</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const SolutionsPage: React.FC<{ launchDemo: (to?: string) => void }> = ({ launchDemo }) => {
  const personas = [
    { role: 'Marketing Agencies', problem: 'Client teams challenge budget shifts when platform ROAS diverges from finance actuals.', solution: 'Share isolated Client-Scoped views backed by Decision History and Evidence Refs.', route: '/app/clients' },
    { role: 'Performance Growth Leads', problem: 'Scaling winning creatives while downstream refund rates or lead quality quietly degrade.', solution: 'Pair Creative Intelligence diagnostics with mandatory secondary guardrails.', route: '/app/creative' },
    { role: 'Finance & RevOps', problem: 'Unverified ad spend expanding inside broken attribution windows.', solution: 'Enforce Budget Intelligence ceilings and track Measurement Debt financial exposure.', route: '/app/budget' },
    { role: 'Experimentation & Analytics', problem: 'Tests declared winners on underpowered samples without documentation.', solution: 'Track A/B arms honestly—labeling inconclusive outcomes clearly.', route: '/app/experiments' },
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="max-w-2xl space-y-2">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">Solutions</p>
        <h1 className="font-serif text-4xl text-[#20272B]">Shared Proof Across Growth & Finance</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {personas.map((p) => (
          <div key={p.role} className="rounded-xl bg-white border border-[#E2E1DA] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3 text-xs">
              <h2 className="text-base font-semibold text-[#20272B]">{p.role}</h2>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#C47D65]">Failure Mode</p>
                <p className="text-[#747C7D] mt-0.5">{p.problem}</p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#356C5B]">MarketMind Workflow</p>
                <p className="text-[#20272B] font-medium mt-0.5">{p.solution}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => launchDemo(p.route)}
              className="text-left text-xs font-semibold text-[#356C5B] hover:underline cursor-pointer"
            >
              Open Workspace →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const HowItWorksPage: React.FC<{ launchDemo: (to?: string) => void }> = ({ launchDemo }) => {
  const steps = [
    { step: '01', title: 'Metric Definition & Evidence Binding', desc: 'Every campaign binds its KPI to a canonical source and freshness SLA.', route: '/app/evidence' },
    { step: '02', title: 'Secondary Constraint Verification', desc: 'Refund rate, churn, and complaint limits must clear before spend scales.', route: '/app/campaigns' },
    { step: '03', title: 'Measurement Debt Quarantine', desc: 'Stale feeds block increases and quantify unverified financial exposure.', route: '/app/measurement-debt' },
    { step: '04', title: 'Scenario Simulation & Conflict Checks', desc: 'Stress-test reallocations and resolve competing channel caps.', route: '/app/simulator' },
    { step: '05', title: 'Approval Ledger & Deterministic Replay', desc: 'Store input snapshots and owner sign-offs for instant audit replay.', route: '/app/decisions' },
  ];

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">How It Works</p>
        <h1 className="font-serif text-4xl text-[#20272B]">Five Steps From Signal to Defensible Budget</h1>
      </div>
      <div className="space-y-3">
        {steps.map((s) => (
          <div key={s.step} className="rounded-xl bg-white border border-[#E2E1DA] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="font-mono text-xl font-semibold text-[#C5A978]">{s.step}</span>
              <div>
                <h2 className="text-sm font-semibold text-[#20272B]">{s.title}</h2>
                <p className="text-xs text-[#747C7D] mt-0.5">{s.desc}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => launchDemo(s.route)}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#E2E1DA] text-xs font-semibold hover:bg-[#F4F3EF] shrink-0 cursor-pointer"
            >
              <span>Inspect</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const AboutPage: React.FC<{ launchDemo: (to?: string) => void }> = ({ launchDemo }) => (
  <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
    <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">About MarketMind AI</p>
    <h1 className="font-serif text-4xl text-[#20272B]">Precision Without Pretense. Decisions With Receipts.</h1>
    <p className="text-sm text-[#747C7D] leading-relaxed">
      Marketing leaders rarely suffer from a lack of charts—they suffer when disconnected channel claims commit capital
      that nobody can audit ninety days later. MarketMind AI enforces epistemic clarity across growth and finance teams.
    </p>
    <button
      type="button"
      onClick={() => launchDemo('/app/dashboard')}
      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] cursor-pointer"
    >
      <span>Enter Demo Workspace</span>
      <ArrowRight className="w-4 h-4" />
    </button>
  </div>
);

const AuthPage: React.FC<{
  pathname: string;
  navigate: (to: string) => void;
  launchDemo: (to?: string) => void;
}> = ({ pathname, navigate, launchDemo }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isLogin = pathname === '/login';
  const isRegister = pathname === '/register';
  const isForgot = pathname === '/forgot-password';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (isForgot) {
      setMessage('If an account exists for that email, workspace reset instructions have been queued.');
      return;
    }
    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const payload = isLogin
        ? { email, password }
        : { email, password, fullName, organizationName: orgName || 'Northstar Marketing Group' };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Authentication failed.');
      } else {
        launchDemo('/app/dashboard');
      }
    } catch {
      setError('Unable to reach authentication service. Enter the Demo Workspace directly below.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[500px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="rounded-xl bg-white border border-[#E2E1DA] p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#356C5B]">
            <Lock className="w-3.5 h-3.5" />
            <span>Workspace Access</span>
          </div>
          <h1 className="font-serif text-3xl text-[#20272B]">
            {isLogin && 'Sign in to MarketMind AI'}
            {isRegister && 'Create Workspace Account'}
            {isForgot && 'Reset Workspace Password'}
          </h1>
        </div>

        <div className="rounded-lg bg-[#F4F3EF] border border-[#E2E1DA] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#20272B]">Instant Demo Access</p>
            <p className="text-[11px] text-[#747C7D]">Northstar Marketing Group · 35 campaigns</p>
          </div>
          <button
            type="button"
            onClick={() => launchDemo('/app/dashboard')}
            className="px-3.5 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] cursor-pointer shrink-0"
          >
            Enter Demo
          </button>
        </div>

        {error && <div className="p-3 rounded-lg bg-[#C47D65]/12 border border-[#C47D65]/35 text-xs text-[#9C4E35]">{error}</div>}
        {message && (
          <div className="p-3 rounded-lg bg-[#356C5B]/10 border border-[#356C5B]/25 text-xs text-[#285447] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {isRegister && (
            <>
              <div>
                <label className="block font-semibold mb-1">Full Name</label>
                <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Organization</label>
                <input type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]" />
              </div>
            </>
          )}
          <div>
            <label className="block font-semibold mb-1">Work Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]" />
          </div>
          {!isForgot && (
            <div>
              <label className="block font-semibold mb-1">Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]" />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#20272B] text-white font-semibold hover:bg-[#356C5B] cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : isRegister ? 'Create Account' : 'Send Reset Link'}
          </button>
        </form>

        <div className="flex flex-wrap justify-between gap-2 text-xs text-[#747C7D] pt-2 border-t border-[#E2E1DA]">
          {!isLogin && <button type="button" onClick={() => navigate('/login')} className="hover:text-[#20272B] underline cursor-pointer">Sign In</button>}
          {!isRegister && <button type="button" onClick={() => navigate('/register')} className="hover:text-[#20272B] underline cursor-pointer">Create Account</button>}
          {!isForgot && <button type="button" onClick={() => navigate('/forgot-password')} className="hover:text-[#20272B] underline cursor-pointer">Forgot Password?</button>}
        </div>
      </div>
    </div>
  );
};
