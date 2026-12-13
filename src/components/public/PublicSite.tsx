import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  FileSearch,
  Filter,
  FlaskConical,
  GitBranch,
  History,
  Layers,
  Lock,
  Menu,
  Play,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { useRouter } from '../../lib/router';
import { useDemoStore } from '../../store/demoStore';
import { StatusBadge } from '../ui/DesignSystem';
import { DemoRole } from '../../data/demoDataset';

interface PublicSiteProps {
  pathname: string;
}

export const PublicSite: React.FC<PublicSiteProps> = ({ pathname }) => {
  const { navigate } = useRouter();
  const { enterDemoWorkspace, setRole } = useDemoStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const launchDemo = (target = '/app/dashboard', role?: DemoRole) => {
    if (role) setRole(role);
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
    <div className="min-h-screen bg-[#F4F3EF] text-[#20272B] flex flex-col font-sans">
      {/* Sticky Navigation Bar */}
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
              onClick={() => navigate('/login')}
              className="hidden sm:inline-flex items-center text-xs font-semibold text-[#747C7D] hover:text-[#20272B] cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => launchDemo('/app/dashboard')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Enter Demo Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2E1DA] text-[#20272B]"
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
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#20272B] hover:bg-[#F4F3EF]"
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
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#747C7D] hover:bg-[#F4F3EF]"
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
        {pathname === '/contact' && <ContactPage launchDemo={launchDemo} />}
        {(pathname === '/login' ||
          pathname === '/register' ||
          pathname === '/forgot-password' ||
          pathname === '/reset-password' ||
          pathname === '/verify-email' ||
          pathname === '/workspace-create' ||
          pathname === '/invitation') && (
          <AuthPage pathname={pathname} navigate={navigate} launchDemo={launchDemo} />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#E2E1DA] bg-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandLogo tone="dark" />
            <p className="text-xs text-[#747C7D] leading-relaxed">
              Evidence Intelligence, Campaign Governance, and Marketing Decision Platform for modern organizations.
            </p>
            <p className="font-mono text-[10.5px] text-[#356C5B]">"Don't Just Optimize Campaigns. Prove Every Decision."</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#747C7D] mb-3">Platform</p>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => navigate('/platform')} className="hover:text-[#356C5B] cursor-pointer">
                  Platform Architecture
                </button>
              </li>
              <li>
                <button type="button" onClick={() => launchDemo('/app/budget')} className="hover:text-[#356C5B] cursor-pointer">
                  Budget Intelligence
                </button>
              </li>
              <li>
                <button type="button" onClick={() => launchDemo('/app/evidence')} className="hover:text-[#356C5B] cursor-pointer">
                  Evidence Center
                </button>
              </li>
              <li>
                <button type="button" onClick={() => launchDemo('/app/decisions')} className="hover:text-[#356C5B] cursor-pointer">
                  Decision History & Replay
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#747C7D] mb-3">Methodology</p>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => navigate('/solutions')} className="hover:text-[#356C5B] cursor-pointer">
                  Solutions by Role
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/how-it-works')} className="hover:text-[#356C5B] cursor-pointer">
                  How It Works
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-[#356C5B] cursor-pointer">
                  About MarketMind AI
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/contact')} className="hover:text-[#356C5B] cursor-pointer">
                  Request Access & Contact
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#747C7D] mb-3">Workspace</p>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => launchDemo('/app/dashboard')}
                  className="font-semibold text-[#356C5B] hover:underline cursor-pointer"
                >
                  Enter Demo Workspace
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/login')} className="hover:text-[#356C5B] cursor-pointer">
                  Sign In
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/register')} className="hover:text-[#356C5B] cursor-pointer">
                  Create Workspace Account
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* ---------------- COMPLETE LANDING PAGE ---------------- */

const HomePage: React.FC<{
  launchDemo: (to?: string, role?: DemoRole) => void;
  navigate: (to: string) => void;
}> = ({ launchDemo, navigate }) => {
  const [previewMode, setPreviewMode] = useState<'approve' | 'hold' | 'reduce'>('approve');
  const [heroStage, setHeroStage] = useState<'signals' | 'verifier' | 'intelligence' | 'allocation'>('allocation');

  const heroStageDetails = {
    signals: {
      title: '1. Multi-Channel Signal Ingestion',
      badge: 'ACTIVE SIGNALS',
      accent: '#558A78',
      summary: 'Continuous ingestion across Google Ads, Meta Ads, TikTok, and Amazon Ads. Real-time CPA & CTR postbacks.',
      detail: 'Google CMP-101 ($29 CPA) · Meta CMP-107 ($44 CPA) · TikTok CMP-114 (3.8x ROAS)',
    },
    verifier: {
      title: '2. SLA & Evidence Verification',
      badge: 'SLA CHECK PASSED',
      accent: '#667D9B',
      summary: 'GA4 Server-Side Ingestion verified at 2h freshness. Deduplicated against Stripe & Shopify order settlements.',
      detail: '7-Day Click / 1-Day View Attribution Window · 96% Data Quality Score',
    },
    intelligence: {
      title: '3. Constraint & Guardrail Audit',
      badge: 'SECONDARY GUARDRAIL',
      accent: '#D9BD91',
      summary: 'Secondary refund rate (1.8%) clears the 3.0% maximum ceiling. Zero measurement debt quarantined.',
      detail: 'CPA Target $38 (Observed $29) · Downstream Refund Ceiling 3.0% (Observed 1.8%)',
    },
    allocation: {
      title: '4. Proof-Carrying Budget Allocation',
      badge: 'APPROVED +$4,500',
      accent: '#C68E72',
      summary: 'Verified budget increase from $32,000 to $36,500 (+14.1%) authorized with immutable audit reference DEC-401.',
      detail: 'CMP-101 · Brand Search Exact Recovery · Authorized by Elena Vance',
    },
  }[heroStage];

  const previewCases = {
    approve: {
      id: 'CMP-101',
      campaign: 'Aurora · Brand Search Exact Recovery',
      client: 'Aurora Skincare',
      channel: 'Google Ads',
      objective: 'Net Revenue Growth',
      budget: '$32,000 → $36,500 (+14.1%)',
      evidence: 'CPA $29 vs $38 Target · Refund Rate 1.8% (Limit 3.0%)',
      status: 'Verified · GA4 Server-Side Ingestion (2h age)',
      recommendation: 'Approve +$4,500',
      kind: 'approved' as const,
      rationale: 'Primary CPA sits 23.7% below target and downstream refund rate (1.8%) clears the 3.0% ceiling with verified Shopify order settlement.',
    },
    hold: {
      id: 'CMP-107',
      campaign: 'NovaFit · Sleep Coaching Video Funnel',
      client: 'NovaFit Wellness',
      channel: 'Meta Ads',
      objective: 'Qualified Trial Starts',
      budget: '$24,000 → Hold Expansion',
      evidence: 'CPA $44 vs $46 Target · Day-14 Churn Telemetry Unavailable',
      status: 'Pending · Ingestion Lagged (58h age)',
      recommendation: 'Hold Allocation',
      kind: 'pending' as const,
      rationale: 'Front-end trial CPA passes, but capital expansion is held until cohort churn telemetry refreshes within the 48h SLA.',
    },
    reduce: {
      id: 'CMP-114',
      campaign: 'UrbanNest · Retargeting Cart High-Intent',
      client: 'UrbanNest Interiors',
      channel: 'Meta Ads',
      objective: 'New Customer Acquisition',
      budget: '$28,000 → $19,600 (-30.0%)',
      evidence: 'ROAS 3.8x vs 3.1x Target · Return Rate 6.4% (Limit 3.5%)',
      status: 'Verified · RMA Warehouse Feed (4h age)',
      recommendation: 'Reduce Spend -30%',
      kind: 'rejected' as const,
      rationale: 'Ad platform ROAS conceals elevated merchandise return rates. Financial guardrail overrides ad manager auto-bidding.',
    },
  }[previewMode];

  const signatureFeatures = [
    {
      num: '01',
      title: 'Proof-Carrying Budget Allocation',
      desc: 'Every dollar shift carries metric denominators, financial limits, and reporting freshness receipts.',
      icon: Scale,
      route: '/app/budget',
    },
    {
      num: '02',
      title: 'Decision Reversal Simulator',
      desc: 'Stress-test what exact evidence, CPA shift, or refund spike would flip an investment recommendation.',
      icon: SlidersHorizontal,
      route: '/app/simulator',
    },
    {
      num: '03',
      title: 'Measurement Debt Ledger',
      desc: 'Quarantine broken attribution windows and quantify exposed unverified capital before scaling spend.',
      icon: ShieldAlert,
      route: '/app/measurement-debt',
    },
    {
      num: '04',
      title: 'Budget Conflict Detector',
      desc: 'Identify conflicting campaign requests against client monthly envelopes and channel overlap limits.',
      icon: Filter,
      route: '/app/budget-conflicts',
    },
    {
      num: '05',
      title: 'Creative Evidence Timeline',
      desc: 'Diagnose video retention curve drop-offs and CTA engagement markers with segment telemetry.',
      icon: Layers,
      route: '/app/creative',
    },
    {
      num: '06',
      title: 'Experiment Budget Escrow',
      desc: 'Lock experimental budget behind pre-registered primary and secondary guardrail metrics.',
      icon: FlaskConical,
      route: '/app/experiments',
    },
    {
      num: '07',
      title: 'Decision Replay',
      desc: 'Re-run historical approvals against current metrics to detect governance drift over time.',
      icon: History,
      route: '/app/decisions',
    },
    {
      num: '08',
      title: 'Campaign Recovery Intelligence',
      desc: 'Automate trim and pause recommendations for underperforming or brand-safety failing campaigns.',
      icon: RotateCcw,
      route: '/app/campaigns',
    },
    {
      num: '09',
      title: 'Cross-Client Intelligence',
      desc: 'Agency leaders manage multi-client portfolios while client stakeholders access isolated views.',
      icon: Users,
      route: '/app/clients',
    },
    {
      num: '10',
      title: 'Decision Risk Inspector',
      desc: 'Audit evidence completeness, attribution window age, and primary vs secondary constraint pass rates.',
      icon: FileSearch,
      route: '/app/evidence',
    },
  ];

  return (
    <div>
      {/* Redesigned Premium Layered Editorial Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#173E3A] via-[#183B35] to-[#202B30] text-[#F6F3ED] border-b border-[#D9BD91]/25">
        {/* Layered Radial Ambient Glow Highlights */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#D9BD91]/20 via-[#558A78]/15 to-transparent" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#558A78]/15 blur-3xl" />

        <div className="relative max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* LEFT: Hero Editorial Messaging */}
          <div className="lg:col-span-6 space-y-7 animate-hero-entrance">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#D9BD91]/40 text-[#D9BD91] font-mono text-[11px] uppercase tracking-[0.18em] backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-[#D9BD91] animate-ping" />
              <span>EVIDENCE INTELLIGENCE PLATFORM</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[58px] leading-[1.04] tracking-[-0.025em] text-[#F6F3ED] text-balance font-normal">
              Your Marketing Budget Deserves{' '}
              <span className="italic text-[#D9BD91] font-serif underline decoration-[#558A78] decoration-2 underline-offset-8">
                Better Decisions.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#EDF1EF]/85 leading-relaxed max-w-xl">
              Connect campaign performance, measurement evidence, creative intelligence and financial constraints to make
              marketing investments your team can explain and defend.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => launchDemo('/app/dashboard')}
                className="relative group overflow-hidden px-6 py-3.5 rounded-lg bg-[#D9BD91] text-[#202B30] text-sm font-semibold shadow-lg shadow-[#D9BD91]/15 hover:shadow-2xl hover:shadow-[#D9BD91]/30 hover:bg-[#E5CB9F] transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer inline-flex items-center justify-center gap-2 min-h-[46px]"
              >
                <span>Enter Demo Workspace</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/platform')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-white/20 bg-white/5 text-[#F6F3ED] text-sm font-semibold hover:bg-white/12 hover:border-white/40 backdrop-blur-sm transition-all duration-300 cursor-pointer min-h-[46px]"
              >
                <span>Explore the Platform</span>
              </button>
            </div>

            <div className="pt-6 border-t border-white/12 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-[#D9BD91]/90">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#558A78]" /> 5 Sample Organizations
              </span>
              <span aria-hidden="true" className="text-white/20">·</span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C68E72]" /> 35 Audited Campaigns
              </span>
              <span aria-hidden="true" className="text-white/20">·</span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D9BD91]" /> 50 Evidence Records
              </span>
            </div>
          </div>

          {/* RIGHT: Interactive Evidence-to-Decision Pipeline Visualizer */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#202B30]/90 text-[#F6F3ED] border border-[#D9BD91]/30 shadow-2xl backdrop-blur-md p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/12 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#558A78] animate-pulse" />
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#D9BD91] font-semibold">
                    INTERACTIVE EVIDENCE-TO-DECISION PATHWAY
                  </p>
                </div>
                <span className="font-mono text-[10px] text-[#778582]">CLICK STAGE NODE BELOW</span>
              </div>

              {/* Interactive Pipeline Nodes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[10.5px]">
                {[
                  { id: 'signals', label: '1. SIGNALS', icon: Layers },
                  { id: 'verifier', label: '2. VERIFIER', icon: ShieldCheck },
                  { id: 'intelligence', label: '3. GUARDRAILS', icon: Filter },
                  { id: 'allocation', label: '4. ALLOCATION', icon: Scale },
                ].map((st) => {
                  const Icon = st.icon;
                  const active = heroStage === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setHeroStage(st.id as typeof heroStage)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                        active
                          ? 'bg-[#558A78] text-white border-[#D9BD91] ring-2 ring-[#D9BD91]/40 shadow-lg'
                          : 'bg-white/5 text-[#EDF1EF]/75 border-white/10 hover:border-white/30 hover:bg-white/10'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#D9BD91]' : 'text-[#778582]'}`} />
                      <span className="font-semibold truncate">{st.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Stage Details Specimen Panel */}
              <div className="rounded-xl bg-[#173E3A]/80 border border-[#D9BD91]/35 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg text-[#F6F3ED]">{heroStageDetails.title}</h3>
                  <span className="px-2 py-0.5 rounded font-mono text-[10px] font-semibold uppercase tracking-wider bg-[#D9BD91]/20 text-[#D9BD91] border border-[#D9BD91]/30">
                    {heroStageDetails.badge}
                  </span>
                </div>
                <p className="text-xs text-[#EDF1EF] leading-relaxed">{heroStageDetails.summary}</p>
                <div className="p-3 rounded-lg bg-[#202B30]/60 border border-white/10 font-mono text-[11px] text-[#D9BD91]">
                  {heroStageDetails.detail}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="font-mono text-[11px] text-[#778582]">Deterministic Policy Rule V4.2</span>
                <button
                  type="button"
                  onClick={() => launchDemo('/app/decisions')}
                  className="font-semibold text-[#D9BD91] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>Replay Audit Log</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E2E1DA]">
        <div className="space-y-3 mb-10 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#B77D61]">THE DECISION GAP</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#20272B]">
            Marketing Platforms Optimize. But Who Questions the Decision?
          </h2>
          <p className="text-sm text-[#747C7D] leading-relaxed">
            Advertising managers report click conversions, but finance teams manage net economics. Without independent
            evidence verification, teams risk scaling capital into unverified or broken measurement windows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          <div className="rounded-xl bg-white border border-[#E2E1DA] p-6 space-y-2.5">
            <p className="font-mono text-[11px] uppercase text-[#C47D65] font-semibold">01. Unverified Impact</p>
            <h3 className="text-base font-semibold text-[#20272B]">Front-End ROAS Conceals Back-End Returns</h3>
            <p className="text-[#747C7D] leading-relaxed">
              Ad platforms optimize towards modeled click conversions, ignoring post-purchase refund spikes or high churn rates.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-[#E2E1DA] p-6 space-y-2.5">
            <p className="font-mono text-[11px] uppercase text-[#C47D65] font-semibold">02. Disconnected Evidence</p>
            <h3 className="text-base font-semibold text-[#20272B]">Budget Decisions Disconnected From Telemetry</h3>
            <p className="text-[#747C7D] leading-relaxed">
              Capital allocations happen in spreadsheets while attribution webhooks lag or fail silently for days.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-[#E2E1DA] p-6 space-y-2.5">
            <p className="font-mono text-[11px] uppercase text-[#C47D65] font-semibold">03. Missing Audit History</p>
            <h3 className="text-base font-semibold text-[#20272B]">No Record of Why Capital Was Committed</h3>
            <p className="text-[#747C7D] leading-relaxed">
              When quarterly performance lags, organizations struggle to replay historical inputs and audit decision drift.
            </p>
          </div>
        </div>
      </section>

      {/* Signature 10 Features */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E2E1DA] space-y-10">
        <div className="space-y-2 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">10 SIGNATURE FEATURES</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#20272B]">Complete Decision Intelligence Architecture</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {signatureFeatures.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.num}
                className="rounded-xl bg-white border border-[#E2E1DA] p-5 flex flex-col justify-between gap-4 hover:border-[#356C5B]/40 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#C5A978]">{feat.num}</span>
                    <Icon className="w-4 h-4 text-[#356C5B]" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#20272B]">{feat.title}</h3>
                  <p className="text-xs text-[#747C7D] leading-relaxed">{feat.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => launchDemo(feat.route)}
                  className="text-left font-mono text-[11px] font-medium text-[#356C5B] hover:underline cursor-pointer"
                >
                  Inspect Feature →
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Product Preview */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E2E1DA] space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">INTERACTIVE PREVIEW</p>
            <h2 className="font-serif text-3xl text-[#20272B] mt-1">Test Governance Recommendations Live</h2>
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
              {previewCases.id} · {previewCases.channel}
            </span>
            <h3 className="font-serif text-2xl text-[#20272B]">{previewCases.campaign}</h3>
            <p className="text-xs text-[#747C7D]">Objective: {previewCases.objective}</p>
            <div className="pt-2">
              <StatusBadge status={previewCases.recommendation} kind={previewCases.kind} />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#F4F3EF]">
              <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Proposed Allocation</span>
              <span className="font-mono text-sm font-semibold text-[#20272B] mt-1 block">{previewCases.budget}</span>
            </div>
            <div className="p-4 rounded-lg bg-[#F4F3EF]">
              <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Evidence Status</span>
              <span className="font-medium text-[#20272B] mt-1 block">{previewCases.status}</span>
            </div>
            <div className="p-4 rounded-lg bg-[#F4F3EF] sm:col-span-2">
              <span className="font-mono text-[10px] uppercase text-[#747C7D] block">Evidence &amp; Rationale</span>
              <span className="font-mono font-semibold text-[#20272B] mt-1 block">{previewCases.evidence}</span>
              <p className="text-[#747C7D] mt-1.5 leading-relaxed">{previewCases.rationale}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Step Workflow Section */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E2E1DA] space-y-8">
        <div className="space-y-2 max-w-xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">DECISION WORKFLOW</p>
          <h2 className="font-serif text-3xl text-[#20272B]">Six Steps From Signal Ingestion to Replay</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
          {[
            { num: '01', title: 'Connect Signals', desc: 'Ingest campaign ad metrics across search, social, and retail channels.' },
            { num: '02', title: 'Verify Evidence', desc: 'Check GA4, Shopify, and CRM data freshness against SLA rules.' },
            { num: '03', title: 'Evaluate Performance', desc: 'Compare primary CPA/ROAS against target benchmarks.' },
            { num: '04', title: 'Assess Constraints', desc: 'Validate refund, churn, and brand safety guardrails.' },
            { num: '05', title: 'Simulate Shifts', desc: 'Stress-test budget allocations before committing capital.' },
            { num: '06', title: 'Record & Replay', desc: 'Store proof-carrying decision snapshots in the immutable audit log.' },
          ].map((w) => (
            <div key={w.num} className="rounded-xl bg-white border border-[#E2E1DA] p-4 space-y-2">
              <span className="font-mono text-base font-semibold text-[#C5A978]">{w.num}</span>
              <h3 className="text-xs font-semibold text-[#20272B]">{w.title}</h3>
              <p className="text-[11px] text-[#747C7D] leading-relaxed">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-xl bg-[#202A2D] text-[#F4F3EF] border border-[#172022] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#C5A978]">EVIDENCE-FIRST GOVERNANCE</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-white">Make Every Marketing Decision Defensible.</h2>
            <p className="text-sm text-[#9AA5A6] leading-relaxed">
              Explore the Northstar Marketing Group workspace preloaded with 35 campaigns, 50 evidence records, budget sheets, and decision replay logs.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/platform')}
              className="px-6 py-3.5 rounded-lg border border-white/20 text-white text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer text-center"
            >
              Explore MarketMind AI
            </button>
            <button
              type="button"
              onClick={() => launchDemo('/app/dashboard')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#356C5B] text-white text-sm font-semibold hover:bg-[#285447] transition-colors cursor-pointer"
            >
              <span>Enter Demo Workspace</span>
              <ArrowRight className="w-4 h-4" />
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

const ContactPage: React.FC<{ launchDemo: (to?: string) => void }> = ({ launchDemo }) => {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="max-w-[640px] mx-auto px-4 sm:px-6 py-14 space-y-6">
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#356C5B]">REQUEST ACCESS</p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#20272B]">Schedule a Decision Governance Demo</h1>
        <p className="text-sm text-[#747C7D] leading-relaxed">
          Connect with our solutions architecture team to audit your current marketing measurement stack and evidence SLAs.
        </p>
      </div>

      <div className="rounded-xl bg-white border border-[#E2E1DA] p-6 sm:p-8 space-y-5">
        {submitted ? (
          <div className="rounded-lg bg-[#356C5B]/10 border border-[#356C5B]/30 p-5 text-xs text-[#285447] space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <CheckCircle2 className="w-5 h-5 text-[#356C5B]" />
              <span>Request Access Submitted</span>
            </div>
            <p className="leading-relaxed">
              Thank you. Our solutions engineer will review your request. In the meantime, you can explore the pre-loaded Northstar demo workspace immediately below.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => launchDemo('/app/dashboard')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] cursor-pointer"
              >
                <span>Enter Demo Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold mb-1 text-[#20272B]">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cmo@organization.com"
                className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA]"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1 text-[#20272B]">Company / Agency</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Northstar Performance Group"
                className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA]"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1 text-[#20272B]">Primary Objective / Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Auditing $1.2M/mo ad spend across Meta, Google, and TikTok against Shopify return rates..."
                className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#20272B] text-white font-semibold hover:bg-[#356C5B] cursor-pointer text-xs"
            >
              Submit Access Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* ---------------- PREMIUM SPLIT-SCREEN AUTHENTICATION ---------------- */

const AuthPage: React.FC<{
  pathname: string;
  navigate: (to: string) => void;
  launchDemo: (to?: string, role?: DemoRole) => void;
}> = ({ pathname, navigate, launchDemo }) => {
  const [email, setEmail] = useState('jordan.vance@northstar.demo');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('Jordan Vance');
  const [orgName, setOrgName] = useState('Northstar Marketing Group');
  const [selectedDemoRole, setSelectedDemoRole] = useState<DemoRole>('agency_admin');

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isLogin = pathname === '/login';
  const isRegister = pathname === '/register';
  const isForgot = pathname === '/forgot-password';
  const isReset = pathname === '/reset-password';
  const isVerify = pathname === '/verify-email';
  const isCreateWs = pathname === '/workspace-create';
  const isInvitation = pathname === '/invitation';

  const roleLabels: Record<DemoRole, string> = {
    super_admin: 'Super Admin',
    agency_admin: 'Agency Admin',
    marketing_manager: 'Marketing Manager',
    marketing_analyst: 'Marketing Analyst',
    client: 'Client Reviewer',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (isForgot) {
      setMessage('Password reset instructions have been sent to your work email address.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      launchDemo('/app/dashboard', selectedDemoRole);
    }, 400);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 bg-[#F4F3EF]">
      {/* LEFT (5 cols): Split-Screen Branding & Benefits */}
      <div className="lg:col-span-5 bg-[#202A2D] text-[#F4F3EF] p-8 lg:p-12 flex flex-col justify-between space-y-8 border-r border-[#172022]">
        <div className="space-y-6">
          <BrandLogo tone="light" />
          <div className="space-y-3 pt-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A978]">
              EVIDENCE INTELLIGENCE
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-white">"Don't Just Optimize Campaigns. Prove Every Decision."</h2>
            <p className="text-xs text-[#9AA5A6] leading-relaxed">
              MarketMind AI brings financial rigor and evidence SLAs to marketing capital allocation.
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10 text-xs">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#356C5B] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Proof-Carrying Budget Allocation</p>
                <p className="text-[#9AA5A6] text-[11px]">Enforce primary CPA targets and secondary refund ceilings.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#356C5B] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Measurement Debt Quarantine</p>
                <p className="text-[#9AA5A6] text-[11px]">Isolate stale attribution feeds before spend scales.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#356C5B] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Deterministic Decision Replay</p>
                <p className="text-[#9AA5A6] text-[11px]">Audit historical approvals against real-time metrics.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Demo Role Selector Card */}
        <div className="rounded-xl bg-[#172022] border border-white/10 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#C5A978] font-semibold">
              Instant Demo Access Perspective
            </p>
            <span className="font-mono text-[10px] text-white/60">NORTHSTAR</span>
          </div>
          <select
            aria-label="Demo Role Selector"
            value={selectedDemoRole}
            onChange={(e) => setSelectedDemoRole(e.target.value as DemoRole)}
            className="w-full px-3 py-2 rounded-lg bg-[#202A2D] border border-white/15 text-xs text-white focus:outline-none focus:border-[#C5A978] cursor-pointer"
          >
            {(Object.keys(roleLabels) as DemoRole[]).map((r) => (
              <option key={r} value={r}>
                {roleLabels[r]} Perspective
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => launchDemo('/app/dashboard', selectedDemoRole)}
            className="w-full py-2.5 rounded-lg bg-[#356C5B] text-white text-xs font-semibold hover:bg-[#285447] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Enter Workspace as {roleLabels[selectedDemoRole]}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* RIGHT (7 cols): Authentication Form */}
      <div className="lg:col-span-7 p-8 sm:p-12 flex items-center justify-center">
        <div className="w-full max-w-md space-y-6 bg-white border border-[#E2E1DA] rounded-xl p-8 shadow-sm">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#356C5B]">
              <Lock className="w-3.5 h-3.5" />
              <span>ORGANIZATION GATEWAY</span>
            </div>
            <h1 className="font-serif text-3xl text-[#20272B]">
              {isLogin && 'Sign In to Workspace'}
              {isRegister && 'Create Workspace Account'}
              {isForgot && 'Reset Password'}
              {isReset && 'Choose New Password'}
              {isVerify && 'Email Verification'}
              {isCreateWs && 'Create Organization Workspace'}
              {isInvitation && 'Accept Team Invitation'}
            </h1>
            <p className="text-xs text-[#747C7D]">
              {isLogin && 'Access Northstar Marketing Group governance records.'}
              {isRegister && 'Set up your enterprise decision intelligence environment.'}
              {isForgot && 'Enter your work email to receive password reset instructions.'}
            </p>
          </div>

          {error && <div className="p-3 rounded-lg bg-[#C47D65]/12 border border-[#C47D65]/35 text-xs text-[#9C4E35]">{error}</div>}
          {message && (
            <div className="p-3 rounded-lg bg-[#356C5B]/10 border border-[#356C5B]/25 text-xs text-[#285447] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {isRegister && (
              <>
                <div>
                  <label className="block font-semibold mb-1 text-[#20272B]">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA] focus:outline-none focus:border-[#356C5B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#20272B]">Organization Name</label>
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA] focus:outline-none focus:border-[#356C5B]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block font-semibold mb-1 text-[#20272B]">Work Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E2E1DA] focus:outline-none focus:border-[#356C5B]"
              />
            </div>

            {!isForgot && !isVerify && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-[#20272B]">Password</label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => navigate('/forgot-password')}
                      className="text-[11px] text-[#356C5B] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2.5 pr-10 rounded-lg border border-[#E2E1DA] focus:outline-none focus:border-[#356C5B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#747C7D] hover:text-[#20272B] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In to Workspace' : isRegister ? 'Create Account' : 'Send Instructions'}
            </button>
          </form>

          <div className="pt-3 border-t border-[#E2E1DA] flex flex-wrap items-center justify-between text-xs text-[#747C7D]">
            {!isLogin && (
              <button type="button" onClick={() => navigate('/login')} className="hover:text-[#20272B] underline cursor-pointer">
                Existing user? Sign In
              </button>
            )}
            {!isRegister && (
              <button type="button" onClick={() => navigate('/register')} className="hover:text-[#20272B] underline cursor-pointer">
                Need an account? Register
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
