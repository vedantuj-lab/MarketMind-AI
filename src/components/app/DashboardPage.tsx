import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Download, ShieldAlert } from 'lucide-react';
import { useDemoStore, formatUsd } from '../../store/demoStore';
import { useRouter } from '../../lib/router';
import { DemoDecision } from '../../data/demoDataset';
import {
  ChartPanel,
  DataTable,
  DataTableColumn,
  DetailDrawer,
  MetricCard,
  PageHeader,
  StatusBadge,
} from '../ui/DesignSystem';

export const DashboardPage: React.FC = () => {
  const { state, setReportingPeriod, replayDecision } = useDemoStore();
  const { navigate } = useRouter();

  const [metricView, setMetricView] = useState<'spend_revenue' | 'conversions' | 'all'>('spend_revenue');
  const [dateWindow, setDateWindow] = useState<'all' | 'last7' | 'last5'>('all');
  const [drawerDecision, setDrawerDecision] = useState<DemoDecision | null>(null);

  const periodFactor =
    state.reportingPeriod === 'Sep 1–30, 2026' ? 0.91 : state.reportingPeriod === 'Q3 2026' ? 2.75 : 1;

  const campaigns = useMemo(() => {
    if (state.selectedClientScope === 'all') return state.campaigns;
    return state.campaigns.filter((c) => c.clientId === state.selectedClientScope);
  }, [state.campaigns, state.selectedClientScope]);

  const allocations = useMemo(() => {
    if (state.selectedClientScope === 'all') return state.allocations;
    return state.allocations.filter((a) => a.clientId === state.selectedClientScope);
  }, [state.allocations, state.selectedClientScope]);

  const openIssues = useMemo(() => {
    const base =
      state.selectedClientScope === 'all'
        ? state.issues
        : state.issues.filter((i) => i.clientId === state.selectedClientScope);
    return base.filter((i) => i.status !== 'resolved');
  }, [state.issues, state.selectedClientScope]);

  const decisions = useMemo(() => {
    if (state.selectedClientScope === 'all') return state.decisions;
    return state.decisions.filter((d) => d.clientId === state.selectedClientScope);
  }, [state.decisions, state.selectedClientScope]);

  const kpis = useMemo(() => {
    const totalSpend = Math.round(campaigns.reduce((acc, c) => acc + c.spend, 0) * periodFactor);
    const activeCount = campaigns.filter((c) => c.status === 'active').length;
    const verifiedSpend = Math.round(
      campaigns.filter((c) => c.evidenceStatus === 'verified').reduce((acc, c) => acc + c.spend, 0) * periodFactor
    );
    const verifiedPct = totalSpend > 0 ? Math.round((verifiedSpend / totalSpend) * 100) : 0;
    const pendingCount = allocations.filter((a) => a.approvalStatus === 'pending').length;
    const avgEvidence =
      campaigns.length > 0
        ? Math.round(campaigns.reduce((acc, c) => acc + c.evidenceCoverage, 0) / campaigns.length)
        : 0;
    const exposure = Math.round(openIssues.reduce((acc, i) => acc + i.financialExposure, 0) * periodFactor);
    return { totalSpend, activeCount, verifiedSpend, verifiedPct, pendingCount, avgEvidence, exposure };
  }, [campaigns, allocations, openIssues, periodFactor]);

  const portfolioSeries = useMemo(() => {
    const pointCount = campaigns[0]?.dailySeries.length ?? 0;
    const full: Array<{
      date: string;
      spend: number;
      revenue: number;
      conversions: number;
    }> = [];
    for (let i = 0; i < pointCount; i++) {
      let spend = 0;
      let revenue = 0;
      let conversions = 0;
      let date = '';
      campaigns.forEach((c) => {
        const pt = c.dailySeries[i];
        if (pt) {
          date = pt.date;
          spend += pt.spend * periodFactor;
          revenue += pt.revenue * periodFactor;
          const avgCpa = c.cpa ?? c.cpaTarget;
          conversions += avgCpa > 0 ? (pt.spend * periodFactor) / avgCpa : 0;
        }
      });
      full.push({
        date,
        spend: Math.round(spend),
        revenue: Math.round(revenue),
        conversions: Math.round(conversions),
      });
    }
    if (dateWindow === 'last5') return full.slice(-5);
    if (dateWindow === 'last7') return full.slice(-7);
    return full;
  }, [campaigns, periodFactor, dateWindow]);

  const channelAllocation = useMemo(() => {
    const order = ['Google Ads', 'Meta Ads', 'TikTok Ads', 'LinkedIn Ads', 'Amazon Ads'];
    const map = new Map<string, number>();
    order.forEach((ch) => map.set(ch, 0));
    campaigns.forEach((c) => {
      map.set(c.channel, (map.get(c.channel) || 0) + Math.round(c.spend * periodFactor));
    });
    const total = Math.max(1, Array.from(map.values()).reduce((a, b) => a + b, 0));
    return order.map((ch, idx) => {
      const spend = map.get(ch) || 0;
      const pct = Number(((spend / total) * 100).toFixed(1));
      const colors = ['#558A78', '#667D9B', '#9589AC', '#D9BD91', '#C68E72'];
      return { channel: ch, spend, pct, color: colors[idx] };
    });
  }, [campaigns, periodFactor]);

  const topRanked = useMemo(
    () =>
      [...campaigns]
        .filter((c) => c.roas !== null)
        .sort((a, b) => (b.roas ?? 0) - (a.roas ?? 0))
        .slice(0, 6),
    [campaigns]
  );

  const constraintRisks = useMemo(
    () => campaigns.filter((c) => c.health === 'constraint_failed' || c.health === 'evidence_incomplete').slice(0, 4),
    [campaigns]
  );

  const handleExportReport = () => {
    const rows = [
      ['Campaign ID', 'Campaign', 'Client', 'Channel', 'Spend', 'Revenue', 'ROAS', 'Evidence %', 'Recommendation'].join(','),
      ...campaigns.map((c) =>
        [
          c.id,
          `"${c.name}"`,
          `"${c.clientName}"`,
          c.channel,
          Math.round(c.spend * periodFactor),
          Math.round(c.revenue * periodFactor),
          c.roas ?? '',
          c.evidenceCoverage,
          c.recommendation,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marketmind-overview-${state.reportingPeriod.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const decisionColumns: DataTableColumn<DemoDecision>[] = [
    {
      key: 'id',
      header: 'Decision ID',
      render: (d) => <span className="font-mono font-semibold text-[#D9BD91]">{d.id}</span>,
    },
    {
      key: 'campaign',
      header: 'Campaign',
      render: (d) => (
        <div>
          <p className="font-medium text-white">{d.campaignName}</p>
          <p className="text-[11px] text-[#89918F]">
            {d.clientName} · {d.date}
          </p>
        </div>
      ),
    },
    {
      key: 'recommended',
      header: 'Recommended Investment',
      align: 'right',
      render: (d) => (
        <span className="font-mono font-semibold tabular-nums text-white">{formatUsd(d.recommendedAllocation)}</span>
      ),
    },
    {
      key: 'evidence',
      header: 'Evidence Status',
      render: (d) => <StatusBadge status={d.snapshotInputs.evidenceStatus} />,
    },
    {
      key: 'risk',
      header: 'Risk',
      render: (d) => {
        const elevated =
          d.snapshotInputs.evidenceStatus !== 'verified' ||
          (d.snapshotInputs.secondaryValue !== null && d.snapshotInputs.secondaryValue > d.snapshotInputs.secondaryLimit);
        return <StatusBadge status={elevated ? 'elevated' : 'nominal'} kind={elevated ? 'warning' : 'verified'} />;
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (d) => <StatusBadge status={d.status} />,
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (d) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setDrawerDecision(d);
          }}
          className="text-xs font-semibold text-[#D9BD91] hover:underline cursor-pointer"
        >
          Inspect
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6 text-[#F6F3ED]">
      {/* Editorial Header */}
      <PageHeader
        eyebrow="Dashboard · Executive Intelligence Workspace"
        title="Decision Intelligence Overview"
        subtitle="Your marketing portfolio, investment exposure and measurement confidence — in one place."
        accentColor="#D9BD91"
        actions={
          <>
            <select
              aria-label="Dashboard reporting period"
              value={state.reportingPeriod}
              onChange={(e) => setReportingPeriod(e.target.value as typeof state.reportingPeriod)}
              className="px-3 py-2 rounded-lg border border-white/15 bg-white/10 font-mono text-xs text-white cursor-pointer min-h-[38px]"
            >
              <option value="Oct 1–31, 2026" className="text-[#20272B]">Oct 1–31, 2026</option>
              <option value="Sep 1–30, 2026" className="text-[#20272B]">Sep 1–30, 2026</option>
              <option value="Q3 2026" className="text-[#20272B]">Q3 2026</option>
            </select>
            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-white hover:bg-white/12 cursor-pointer min-h-[38px]"
            >
              <Download className="w-3.5 h-3.5 text-[#89918F]" />
              <span>Export Report</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/app/decisions')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#205B49] text-white text-xs font-semibold hover:bg-[#356C5B] cursor-pointer min-h-[38px]"
            >
              <span>View Decisions</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </>
        }
      />

      {/* 6 Compact Executive KPIs with Tinted Dark Panels */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <MetricCard
          label="Total Marketing Spend"
          value={formatUsd(kpis.totalSpend)}
          deltaText="+6.4% vs prior period"
          deltaTone="positive"
          statusLabel="TRACKING"
          statusTone="ok"
          sparkline={[310, 325, 318, 340, 355, 368, 382]}
          strokeColor="#558A78"
          cardBg="bg-[#183B35]"
          borderColor="border-[#558A78]/35"
          onClick={() => navigate('/app/budget')}
        />
        <MetricCard
          label="Active Campaigns"
          value={`${kpis.activeCount} / ${campaigns.length}`}
          deltaText="+2 launched this cycle"
          deltaTone="positive"
          statusLabel="PORTFOLIO"
          statusTone="neutral"
          sparkline={[20, 21, 21, 22, 23, 24, kpis.activeCount]}
          strokeColor="#89918F"
          cardBg="bg-[#20262B]"
          borderColor="border-white/12"
          onClick={() => navigate('/app/campaigns')}
        />
        <MetricCard
          label="Verified Investment"
          value={`${kpis.verifiedPct}%`}
          deltaText={`${formatUsd(kpis.verifiedSpend)} backed`}
          deltaTone="positive"
          statusLabel="VERIFIED"
          statusTone="ok"
          sparkline={[62, 64, 65, 67, 68, 70, kpis.verifiedPct]}
          strokeColor="#558A78"
          cardBg="bg-[#205B49]/80"
          borderColor="border-[#558A78]/40"
          onClick={() => navigate('/app/evidence')}
        />
        <MetricCard
          label="Pending Decisions"
          value={String(kpis.pendingCount)}
          deltaText="-3 vs last week"
          deltaTone="positive"
          statusLabel={kpis.pendingCount > 0 ? 'IN QUEUE' : 'CLEARED'}
          statusTone={kpis.pendingCount > 0 ? 'warn' : 'ok'}
          sparkline={[14, 13, 12, 11, 10, 9, Math.max(1, kpis.pendingCount)]}
          strokeColor="#D9BD91"
          cardBg="bg-[#967052]/30"
          borderColor="border-[#D9BD91]/35"
          onClick={() => navigate('/app/budget')}
        />
        <MetricCard
          label="Evidence Coverage"
          value={`${kpis.avgEvidence}%`}
          deltaText="+4.2 pts vs Sep"
          deltaTone="positive"
          statusLabel="AUDIT SLA"
          statusTone="ok"
          sparkline={[74, 76, 77, 79, 80, 81, kpis.avgEvidence]}
          strokeColor="#9589AC"
          cardBg="bg-[#20262B]"
          borderColor="border-white/12"
          onClick={() => navigate('/app/evidence')}
        />
        <MetricCard
          label="Measurement Risks"
          value={String(openIssues.length)}
          deltaText={`${formatUsd(kpis.exposure)} exposed`}
          deltaTone={openIssues.length > 0 ? 'negative' : 'positive'}
          statusLabel={openIssues.length > 0 ? 'QUARANTINE' : 'CLEAR'}
          statusTone={openIssues.length > 0 ? 'risk' : 'ok'}
          sparkline={[12, 11, 11, 10, 9, 9, Math.max(1, openIssues.length)]}
          strokeColor="#C47D65"
          cardBg="bg-[#C47D65]/20"
          borderColor="border-[#C47D65]/40"
          onClick={() => navigate('/app/measurement-debt')}
        />
      </section>

      {/* Asymmetrical Two-Column Analytical Section */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* LEFT (8 cols): Portfolio Performance */}
        <ChartPanel
          className="xl:col-span-8"
          cardBg="bg-[#20262B]"
          borderColor="border-white/12"
          title="Portfolio Performance"
          subtitle="Marketing spend, attributed revenue, and conversion pace across selected scope"
          controls={
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-white/5 p-1 border border-white/10">
                {[
                  { id: 'spend_revenue', label: 'Spend & Revenue' },
                  { id: 'conversions', label: 'Conversions' },
                  { id: 'all', label: 'Spend + Conv' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMetricView(tab.id as typeof metricView)}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                      metricView === tab.id ? 'bg-[#558A78] text-white shadow-xs' : 'text-[#89918F] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <select
                aria-label="Chart date range window"
                value={dateWindow}
                onChange={(e) => setDateWindow(e.target.value as typeof dateWindow)}
                className="px-2.5 py-1.5 rounded-lg border border-white/12 bg-white/5 text-xs font-mono text-white cursor-pointer"
              >
                <option value="all" className="text-[#20272B]">Full Period (10 pts)</option>
                <option value="last7" className="text-[#20272B]">Last 7 Checkpoints</option>
                <option value="last5" className="text-[#20272B]">Last 5 Checkpoints</option>
              </select>
            </div>
          }
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {metricView === 'spend_revenue' ? (
                <AreaChart data={portfolioSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#89918F' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#89918F' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#20262B', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, fontSize: 12, color: '#F6F3ED' }}
                    formatter={(val, name) => [formatUsd(Number(val ?? 0)), name === 'revenue' ? 'Revenue' : 'Marketing Spend']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#558A78" fill="#558A78" fillOpacity={0.25} strokeWidth={2} />
                  <Area type="monotone" dataKey="spend" stroke="#D9BD91" fill="#D9BD91" fillOpacity={0.15} strokeWidth={2} />
                </AreaChart>
              ) : metricView === 'conversions' ? (
                <AreaChart data={portfolioSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#89918F' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#89918F' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#20262B', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, fontSize: 12, color: '#F6F3ED' }}
                    formatter={(val) => [`${Number(val ?? 0).toLocaleString()} conv`, 'Conversions']}
                  />
                  <Area type="monotone" dataKey="conversions" stroke="#9589AC" fill="#9589AC" fillOpacity={0.25} strokeWidth={2.2} />
                </AreaChart>
              ) : (
                <ComposedChart data={portfolioSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#89918F' }} axisLine={false} tickLine={false} />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 11, fill: '#89918F' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#89918F' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#20262B', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, fontSize: 12, color: '#F6F3ED' }} />
                  <Area yAxisId="left" type="monotone" dataKey="spend" stroke="#558A78" fill="#558A78" fillOpacity={0.2} strokeWidth={2} name="Marketing Spend" />
                  <Line yAxisId="right" type="monotone" dataKey="conversions" stroke="#D9BD91" strokeWidth={2.2} dot={{ r: 2.5 }} name="Conversions" />
                </ComposedChart>
              )}
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        {/* RIGHT (4 cols): Channel Allocation */}
        <ChartPanel
          className="xl:col-span-4"
          cardBg="bg-[#20262B]"
          borderColor="border-white/12"
          title="Channel Allocation"
          subtitle="Spend & portfolio share by ad platform"
          controls={
            <button
              type="button"
              onClick={() => navigate('/app/budget')}
              className="text-xs font-semibold text-[#D9BD91] hover:underline cursor-pointer"
            >
              Rebalance
            </button>
          }
        >
          <div className="space-y-4 pt-1">
            {channelAllocation.map((ch) => (
              <div key={ch.channel} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-white">{ch.channel}</span>
                  <div className="font-mono tabular-nums text-right">
                    <span className="font-semibold text-[#D9BD91]">{formatUsd(ch.spend)}</span>
                    <span className="text-[#89918F] ml-2">{ch.pct}%</span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(4, ch.pct)}%`, backgroundColor: ch.color }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="pt-4 mt-2 border-t border-white/10 flex items-center justify-between text-xs text-[#89918F]">
            <span>Sample distribution across 5 channels</span>
            <button
              type="button"
              onClick={() => navigate('/app/budget-conflicts')}
              className="font-medium text-[#C68E72] hover:underline cursor-pointer"
            >
              View Conflicts
            </button>
          </div>
        </ChartPanel>
      </section>

      {/* Secondary Section: Campaign Performance Ranking + Investment Risk Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartPanel
          className="lg:col-span-7"
          cardBg="bg-[#20262B]"
          borderColor="border-white/12"
          title="Campaign Performance Ranking"
          subtitle="Top active campaigns ordered by attributed ROAS"
          controls={
            <button
              type="button"
              onClick={() => navigate('/app/campaigns')}
              className="text-xs font-semibold text-[#D9BD91] hover:underline cursor-pointer"
            >
              All {campaigns.length} Campaigns
            </button>
          }
        >
          <div className="divide-y divide-white/10">
            {topRanked.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => navigate(`/app/campaigns/${c.id}`)}
                className="w-full py-2.5 px-2 -mx-2 rounded-lg flex items-center justify-between gap-3 text-left hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex items-center gap-3">
                  <span className="font-mono text-xs text-[#89918F] w-5 tabular-nums">0{idx + 1}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                    <p className="text-[11px] text-[#89918F] truncate">
                      {c.clientName} · {c.channel}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <StatusBadge status={c.recommendation} />
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-xs font-semibold text-[#558A78]">{c.roas?.toFixed(2)}x</p>
                    <p className="text-[11px] text-[#89918F]">{formatUsd(c.spend)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </ChartPanel>

        <ChartPanel
          className="lg:col-span-5"
          cardBg="bg-[#20262B]"
          borderColor="border-white/12"
          title="Investment Risk Overview"
          subtitle="Unverified spend exposure and constraint failures"
          controls={
            <button
              type="button"
              onClick={() => navigate('/app/measurement-debt')}
              className="text-xs font-semibold text-[#C47D65] hover:underline cursor-pointer"
            >
              Debt Queue
            </button>
          }
        >
          <div className="space-y-3">
            <div className="rounded-lg bg-[#C47D65]/15 border border-[#C47D65]/35 p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#C47D65]" />
                <div>
                  <p className="text-xs font-semibold text-white">Active Unverified Spend Exposure</p>
                  <p className="text-[11px] text-[#89918F]">{openIssues.length} open telemetry & attribution issues</p>
                </div>
              </div>
              <span className="font-mono text-sm font-semibold text-[#E5987E] tabular-nums">
                {formatUsd(kpis.exposure)}
              </span>
            </div>

            <div className="divide-y divide-white/10">
              {constraintRisks.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => navigate(`/app/campaigns/${c.id}`)}
                  className="w-full py-2.5 text-left hover:bg-white/5 px-1.5 -mx-1.5 rounded-lg flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                    <p className="text-[11px] text-[#89918F] truncate">{c.rationale}</p>
                  </div>
                  <StatusBadge status={c.health} />
                </button>
              ))}
            </div>
          </div>
        </ChartPanel>
      </section>

      {/* Bottom: Decision Activity Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Recent Decision Activity</h3>
            <p className="text-xs text-[#89918F]">Click any decision row to inspect supporting evidence and rationale</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/app/decisions')}
            className="text-xs font-semibold text-[#D9BD91] hover:underline cursor-pointer"
          >
            Open Full Audit Timeline →
          </button>
        </div>

        <DataTable
          rows={decisions.slice(0, 7)}
          columns={decisionColumns}
          rowKey={(d) => d.id}
          onRowClick={(d) => setDrawerDecision(d)}
          cardBg="bg-[#20262B]"
          headerBg="bg-white/5"
          borderColor="border-white/12"
        />
      </section>

      {/* Decision Detail Drawer */}
      <DetailDrawer
        open={Boolean(drawerDecision)}
        onClose={() => setDrawerDecision(null)}
        eyebrow={drawerDecision ? `${drawerDecision.id} · ${drawerDecision.date}` : undefined}
        title={drawerDecision?.campaignName || ''}
        subtitle={drawerDecision ? `${drawerDecision.clientName} · Owner: ${drawerDecision.owner}` : undefined}
        footer={
          drawerDecision && (
            <>
              <button
                type="button"
                onClick={() => {
                  replayDecision(drawerDecision.id);
                  setDrawerDecision(null);
                  navigate('/app/decisions');
                }}
                className="px-4 py-2 rounded-lg bg-[#356C5B] text-white text-xs font-semibold hover:bg-[#558A78] cursor-pointer"
              >
                Replay in Decision History
              </button>
            </>
          )
        }
      >
        {drawerDecision && (
          <div className="space-y-4 text-xs text-[#F6F3ED]">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-white/5 border border-white/10">
                <span className="font-mono text-[10px] text-[#89918F] block">RECOMMENDED</span>
                <span className="font-mono text-lg font-semibold text-white tabular-nums">
                  {formatUsd(drawerDecision.recommendedAllocation)}
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-white/5 border border-white/10">
                <span className="font-mono text-[10px] text-[#89918F] block">APPROVED</span>
                <span className="font-mono text-lg font-semibold text-[#558A78] tabular-nums">
                  {formatUsd(drawerDecision.approvedAllocation)}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-white/10 space-y-1.5 bg-white/5">
              <p className="font-mono text-[10px] uppercase text-[#D9BD91]">Snapshot Inputs</p>
              <p>
                Primary CPA: <strong>{drawerDecision.snapshotInputs.cpa ? `$${drawerDecision.snapshotInputs.cpa}` : '—'}</strong> (Target ${drawerDecision.snapshotInputs.cpaTarget})
              </p>
              <p>
                Secondary Guardrail: <strong>{drawerDecision.snapshotInputs.secondaryValue !== null ? `${drawerDecision.snapshotInputs.secondaryValue}%` : 'Unavailable'}</strong> (Limit {drawerDecision.snapshotInputs.secondaryLimit}%)
              </p>
              <p>Evidence Status: <StatusBadge status={drawerDecision.snapshotInputs.evidenceStatus} /></p>
            </div>

            <div className="p-4 rounded-lg border border-white/10 space-y-1.5 bg-white/5">
              <p className="font-mono text-[10px] uppercase text-[#D9BD91]">Decision Rationale</p>
              <p className="leading-relaxed text-[#F6F3ED]">{drawerDecision.ruleSummary}</p>
            </div>

            <div className="p-4 rounded-lg border border-white/10 space-y-1.5 bg-white/5">
              <p className="font-mono text-[10px] uppercase text-[#D9BD91]">Evidence References</p>
              <p className="font-mono">{drawerDecision.evidenceRefs.join(', ') || 'No linked evidence IDs'}</p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
