import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useDemoStore, formatUsd } from '../../store/demoStore';
import { useRouter } from '../../lib/router';
import { ChannelName } from '../../data/demoDataset';
import { ChartPanel, EmptyState, FilterBar, PageHeader, StatusBadge } from '../ui/DesignSystem';

export const CampaignsPage: React.FC<{ campaignId?: string }> = ({ campaignId }) => {
  if (campaignId) {
    return <CampaignDetailView campaignId={campaignId} />;
  }
  return <CampaignLedgerView />;
};

const CampaignLedgerView: React.FC = () => {
  const { state } = useDemoStore();
  const { navigate } = useRouter();

  const [query, setQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [healthFilter, setHealthFilter] = useState<string>('all');
  const [recFilter, setRecFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'spend' | 'roas' | 'cpa' | 'evidenceCoverage' | 'name'>('spend');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const baseCampaigns = useMemo(() => {
    if (state.selectedClientScope === 'all') return state.campaigns;
    return state.campaigns.filter((c) => c.clientId === state.selectedClientScope);
  }, [state.campaigns, state.selectedClientScope]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return baseCampaigns
      .filter((c) => {
        if (channelFilter !== 'all' && c.channel !== channelFilter) return false;
        if (healthFilter !== 'all' && c.health !== healthFilter) return false;
        if (recFilter !== 'all' && c.recommendation !== recFilter) return false;
        if (
          q &&
          !c.name.toLowerCase().includes(q) &&
          !c.id.toLowerCase().includes(q) &&
          !c.clientName.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const mul = sortDir === 'asc' ? 1 : -1;
        if (sortBy === 'name') return a.name.localeCompare(b.name) * mul;
        const va = (a[sortBy] ?? -1) as number;
        const vb = (b[sortBy] ?? -1) as number;
        return (va - vb) * mul;
      });
  }, [baseCampaigns, query, channelFilter, healthFilter, recFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  return (
    <div className="space-y-6 text-[#B8BCC5]">
      <PageHeader
        eyebrow="Campaign Intelligence · Midnight Navy & Slate Blue"
        title={`Campaigns (${baseCampaigns.length})`}
        subtitle="Multi-channel pacing, CPA vs target efficiency, downstream quality guardrails, and evidence coverage."
        accentColor="#8291B7"
        actions={
          <div className="flex flex-wrap gap-3 font-mono text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-[#303F60] border border-[#536887]/40">
              <span className="text-[#A49AB8]">Healthy: </span>
              <strong className="text-[#A8D5BA]">{baseCampaigns.filter((c) => c.health === 'healthy').length}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-[#303F60] border border-[#536887]/40">
              <span className="text-[#A49AB8]">Constraint Risk: </span>
              <strong className="text-[#E5987E]">{baseCampaigns.filter((c) => c.health === 'constraint_failed').length}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-[#303F60] border border-[#536887]/40">
              <span className="text-[#A49AB8]">Incomplete Proof: </span>
              <strong className="text-[#8291B7]">{baseCampaigns.filter((c) => c.health === 'evidence_incomplete').length}</strong>
            </div>
          </div>
        }
      />

      <FilterBar barBg="bg-[#202B43]" borderColor="border-[#536887]/40">
        <div className="relative flex-1 min-w-[210px]">
          <Search className="w-3.5 h-3.5 text-[#8291B7] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by campaign name, ID (CMP-101), or client..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#536887]/50 bg-[#303F60] text-xs text-white placeholder-[#8291B7] focus:outline-none focus:border-[#8291B7]"
          />
        </div>
        <select
          value={channelFilter}
          onChange={(e) => {
            setChannelFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 rounded-lg border border-[#536887]/50 bg-[#303F60] text-xs text-white cursor-pointer"
        >
          <option value="all" className="text-[#20272B]">All Channels</option>
          {(['Google Ads', 'Meta Ads', 'TikTok Ads', 'LinkedIn Ads', 'Amazon Ads'] as ChannelName[]).map((ch) => (
            <option key={ch} value={ch} className="text-[#20272B]">{ch}</option>
          ))}
        </select>
        <select
          value={healthFilter}
          onChange={(e) => {
            setHealthFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 rounded-lg border border-[#536887]/50 bg-[#303F60] text-xs text-white cursor-pointer"
        >
          <option value="all" className="text-[#20272B]">All Health States</option>
          <option value="healthy" className="text-[#20272B]">Healthy</option>
          <option value="attention" className="text-[#20272B]">Attention</option>
          <option value="constraint_failed" className="text-[#20272B]">Constraint Failed</option>
          <option value="evidence_incomplete" className="text-[#20272B]">Evidence Incomplete</option>
          <option value="paused" className="text-[#20272B]">Paused</option>
        </select>
        <select
          value={recFilter}
          onChange={(e) => {
            setRecFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 rounded-lg border border-[#536887]/50 bg-[#303F60] text-xs text-white cursor-pointer"
        >
          <option value="all" className="text-[#20272B]">All Recommendations</option>
          <option value="approve" className="text-[#20272B]">Approve</option>
          <option value="hold" className="text-[#20272B]">Hold</option>
          <option value="reduce" className="text-[#20272B]">Reduce</option>
          <option value="pause" className="text-[#20272B]">Pause</option>
        </select>
      </FilterBar>

      {pageRows.length === 0 ? (
        <EmptyState
          cardBg="bg-[#202B43]"
          borderColor="border-[#536887]/40"
          title="No campaigns match these filters"
          description="Reset your filter criteria to inspect the full 35-campaign ledger."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setChannelFilter('all');
            setHealthFilter('all');
            setRecFilter('all');
          }}
        />
      ) : (
        <>
          <div className="hidden md:block rounded-xl bg-[#202B43] border border-[#536887]/40 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#303F60] text-[#8291B7] border-b border-[#536887]/50 font-mono text-[10.5px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">
                      <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 cursor-pointer hover:text-white">
                        <span>Campaign</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3">Platform</th>
                    <th className="py-3 px-3 text-right">
                      <button type="button" onClick={() => toggleSort('spend')} className="inline-flex items-center gap-1 cursor-pointer hover:text-white">
                        <span>Spend</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button type="button" onClick={() => toggleSort('cpa')} className="inline-flex items-center gap-1 cursor-pointer hover:text-white">
                        <span>CPA / Target</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button type="button" onClick={() => toggleSort('roas')} className="inline-flex items-center gap-1 cursor-pointer hover:text-white">
                        <span>ROAS</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3">Secondary Guardrail</th>
                    <th className="py-3 px-3 text-right">
                      <button type="button" onClick={() => toggleSort('evidenceCoverage')} className="inline-flex items-center gap-1 cursor-pointer hover:text-white">
                        <span>Evidence</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4">Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#536887]/30 text-xs text-[#B8BCC5]">
                  {pageRows.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/app/campaigns/${c.id}`)}
                      className="hover:bg-[#303F60]/60 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <p className="font-semibold text-white">{c.name}</p>
                        <p className="font-mono text-[11px] text-[#8291B7]">
                          {c.id} · {c.clientName}
                        </p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-medium text-white">{c.channel}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-white">{formatUsd(c.spend)}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {c.cpa !== null ? `$${c.cpa}` : '—'} <span className="text-[#8291B7]">/ ${c.cpaTarget}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#8291B7]">
                        {c.roas !== null ? `${c.roas.toFixed(2)}x` : '—'}
                      </td>
                      <td className="py-3 px-3">
                        <p className="text-[11px] font-medium text-white">{c.secondaryMetricName}</p>
                        <p className={`font-mono text-[11px] ${c.secondaryPassed ? 'text-[#A8D5BA]' : 'text-[#E5987E]'}`}>
                          {c.secondaryValue !== null ? `${c.secondaryValue}%` : 'Unavailable'} (Limit {c.secondaryLimit}%)
                        </p>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span className="font-semibold text-white">{c.evidenceCoverage}%</span>
                        <span className="block text-[10px] text-[#8291B7] uppercase">{c.evidenceStatus}</span>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={c.recommendation} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="md:hidden space-y-3">
            {pageRows.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => navigate(`/app/campaigns/${c.id}`)}
                className="w-full text-left rounded-xl bg-[#202B43] border border-[#536887]/40 p-4 space-y-2.5 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] text-[#8291B7]">{c.id} · {c.clientName}</p>
                    <p className="text-sm font-semibold text-white">{c.name}</p>
                  </div>
                  <StatusBadge status={c.recommendation} />
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono text-xs pt-1">
                  <div><span className="text-[10px] text-[#8291B7] block">SPEND</span><span className="font-semibold text-white">{formatUsd(c.spend)}</span></div>
                  <div><span className="text-[10px] text-[#8291B7] block">ROAS</span><span className="font-semibold text-white">{c.roas ? `${c.roas.toFixed(2)}x` : '—'}</span></div>
                  <div><span className="text-[10px] text-[#8291B7] block">EVIDENCE</span><span className="font-semibold text-white">{c.evidenceCoverage}%</span></div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="flex items-center justify-between text-xs text-[#8291B7]">
        <span>
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of{' '}
          {filtered.length} campaigns
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#303F60] border border-[#536887]/50 text-white disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>
          <span className="font-mono text-white">
            Page {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#303F60] border border-[#536887]/50 text-white disabled:opacity-40 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

const CampaignDetailView: React.FC<{ campaignId: string }> = ({ campaignId }) => {
  const { state } = useDemoStore();
  const { navigate } = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'measurement' | 'recommendations'>('overview');

  const campaign = state.campaigns.find((c) => c.id === campaignId) || state.campaigns[0];
  const linkedEvidence = state.evidence.filter((e) => e.campaignId === campaign.id);
  const linkedCreatives = state.creatives.filter((cr) => cr.campaignId === campaign.id);
  const linkedDecisions = state.decisions.filter((d) => d.campaignId === campaign.id);
  const linkedIssues = state.issues.filter((i) => i.campaignId === campaign.id);

  // Derived performance values
  const impressions = Math.round(campaign.spend * 128);
  const reach = Math.round(impressions * 0.72);
  const clicks = Math.round(impressions * 0.023);
  const ctr = 2.30;
  const cpc = clicks > 0 ? Number((campaign.spend / clicks).toFixed(2)) : 0.65;

  return (
    <div className="space-y-6 text-[#B8BCC5]">
      <button
        type="button"
        onClick={() => navigate('/app/campaigns')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8291B7] hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Campaigns Ledger</span>
      </button>

      <PageHeader
        eyebrow={`${campaign.id} · ${campaign.clientName} · ${campaign.channel}`}
        title={campaign.name}
        subtitle={campaign.rationale}
        accentColor="#8291B7"
        actions={
          <>
            <StatusBadge status={campaign.recommendation} />
            <button
              type="button"
              onClick={() => navigate('/app/budget')}
              className="px-3.5 py-2 rounded-lg bg-[#303F60] border border-[#536887]/50 text-white text-xs font-semibold hover:bg-[#536887] cursor-pointer"
            >
              Review Allocation
            </button>
            <button
              type="button"
              onClick={() => navigate('/app/simulator')}
              className="px-3.5 py-2 rounded-lg border border-[#536887]/50 bg-white/5 text-xs text-white font-semibold cursor-pointer"
            >
              Simulate
            </button>
          </>
        }
      />

      {/* Detail Tabs */}
      <div className="flex border-b border-[#536887]/40 space-x-6 text-xs font-medium">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'performance', label: 'Performance' },
          { id: 'measurement', label: 'Measurement' },
          { id: 'recommendations', label: 'Recommendations & Rationale' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`pb-3 cursor-pointer ${
              activeTab === tab.id
                ? 'border-b-2 border-[#8291B7] text-[#8291B7] font-semibold'
                : 'text-[#8291B7]/70 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-4 space-y-1">
              <span className="text-xs text-[#8291B7] block">Client Account</span>
              <span className="font-semibold text-sm text-white block">{campaign.clientName}</span>
              <span className="font-mono text-[10px] text-[#8291B7] block">{campaign.clientId}</span>
            </div>
            <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-4 space-y-1">
              <span className="text-xs text-[#8291B7] block">Primary Objective</span>
              <span className="font-semibold text-sm text-white block">{campaign.objective}</span>
              <span className="text-[11px] text-[#A8D5BA] block">Active Governance Rule</span>
            </div>
            <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-4 space-y-1">
              <span className="text-xs text-[#8291B7] block">Committed Spend / Budget Cap</span>
              <span className="font-mono font-semibold text-sm text-white block tabular-nums">
                {formatUsd(campaign.spend)} / {formatUsd(campaign.budgetCap)}
              </span>
              <span className="text-[11px] text-[#8291B7] block">Pacing {Math.round((campaign.spend / campaign.budgetCap) * 100)}%</span>
            </div>
            <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-4 space-y-1">
              <span className="text-xs text-[#8291B7] block">Placement &amp; Eligibility</span>
              <span className="font-mono font-semibold text-xs text-white block truncate">{campaign.placement}</span>
              <span className={`text-[11px] font-medium block ${campaign.placementEligible ? 'text-[#A8D5BA]' : 'text-[#E5987E]'}`}>
                {campaign.placementEligible ? 'Brand Safe · Eligible' : 'Placement Paused'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#8291B7]" />
                  <span>Linked Evidence ({linkedEvidence.length})</span>
                </h3>
                <button type="button" onClick={() => navigate('/app/evidence')} className="text-xs text-[#8291B7] hover:underline cursor-pointer">
                  Evidence Center
                </button>
              </div>
              {linkedEvidence.map((ev) => (
                <div key={ev.id} className="p-3 rounded-lg bg-[#303F60] text-xs space-y-1">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-[#8291B7]">{ev.id}</span>
                    <StatusBadge status={ev.status} />
                  </div>
                  <p className="font-semibold text-white">{ev.metricName}</p>
                  <p className="text-[#8291B7]">{ev.observedSummary}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Creative Assets ({linkedCreatives.length})</h3>
                <button type="button" onClick={() => navigate('/app/creative')} className="text-xs text-[#8291B7] hover:underline cursor-pointer">
                  Creative Lab
                </button>
              </div>
              {linkedCreatives.length === 0 ? (
                <p className="text-xs text-[#8291B7]">No creative assets indexed for this campaign.</p>
              ) : (
                linkedCreatives.map((cr) => (
                  <div key={cr.id} className="p-3 rounded-lg bg-[#303F60] text-xs space-y-1">
                    <p className="font-semibold text-white">{cr.title}</p>
                    <p className="font-mono text-[11px] text-[#8291B7]">
                      {cr.format.toUpperCase()} · CTR {cr.ctr}% · {cr.ctaLabel}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">Decisions &amp; Debt</h3>
              {linkedDecisions.map((d) => (
                <div key={d.id} className="p-3 rounded-lg bg-[#303F60] text-xs space-y-1">
                  <div className="flex justify-between items-center font-mono text-[10px]">
                    <span className="text-[#8291B7]">{d.id}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="font-semibold text-white">{formatUsd(d.approvedAllocation)} · {d.owner}</p>
                </div>
              ))}
              {linkedIssues.map((iss) => (
                <button
                  key={iss.id}
                  type="button"
                  onClick={() => navigate('/app/measurement-debt')}
                  className="w-full text-left p-3 rounded-lg bg-[#E5987E]/15 border border-[#E5987E]/30 text-xs space-y-1 cursor-pointer"
                >
                  <p className="font-mono text-[10px] text-[#E5987E] font-semibold">
                    {iss.id} · {iss.severity.toUpperCase()}
                  </p>
                  <p className="font-semibold text-white">{iss.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-[#202B43] border border-[#536887]/40">
              <span className="text-[10px] text-[#8291B7] block">IMPRESSIONS</span>
              <span className="font-semibold text-sm text-white tabular-nums">{impressions.toLocaleString()}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#202B43] border border-[#536887]/40">
              <span className="text-[10px] text-[#8291B7] block">REACH</span>
              <span className="font-semibold text-sm text-white tabular-nums">{reach.toLocaleString()}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#202B43] border border-[#536887]/40">
              <span className="text-[10px] text-[#8291B7] block">CLICKS</span>
              <span className="font-semibold text-sm text-white tabular-nums">{clicks.toLocaleString()}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#202B43] border border-[#536887]/40">
              <span className="text-[10px] text-[#8291B7] block">CTR</span>
              <span className="font-semibold text-sm text-white tabular-nums">{ctr}%</span>
            </div>
            <div className="p-3 rounded-xl bg-[#202B43] border border-[#536887]/40">
              <span className="text-[10px] text-[#8291B7] block">CPC</span>
              <span className="font-semibold text-sm text-white tabular-nums">${cpc}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#202B43] border border-[#536887]/40">
              <span className="text-[10px] text-[#8291B7] block">CONVERSIONS</span>
              <span className="font-semibold text-sm text-white tabular-nums">{campaign.conversions ?? '—'}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#202B43] border border-[#536887]/40">
              <span className="text-[10px] text-[#8291B7] block">CPA / TARGET</span>
              <span className="font-semibold text-sm text-white tabular-nums">${campaign.cpa ?? '—'} / ${campaign.cpaTarget}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#202B43] border border-[#536887]/40">
              <span className="text-[10px] text-[#8291B7] block">ROAS</span>
              <span className="font-semibold text-sm text-white tabular-nums">{campaign.roas ? `${campaign.roas.toFixed(2)}x` : '—'}</span>
            </div>
          </div>

          <ChartPanel cardBg="bg-[#202B43]" borderColor="border-[#536887]/40" title="10-Checkpoint Spend & Revenue Curve" subtitle="Sample campaign pacing over reporting checkpoints">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={campaign.dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8291B7' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#8291B7' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#202B43', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, fontSize: 12, color: '#B8BCC5' }} formatter={(val) => formatUsd(Number(val ?? 0))} />
                  <Area type="monotone" dataKey="revenue" stroke="#8291B7" fill="#8291B7" fillOpacity={0.2} strokeWidth={2} name="Revenue" />
                  <Area type="monotone" dataKey="spend" stroke="#A49AB8" fill="#A49AB8" fillOpacity={0.2} strokeWidth={2} name="Spend" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartPanel>
        </div>
      )}

      {activeTab === 'measurement' && (
        <div className="space-y-5 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-5 space-y-2">
              <span className="font-mono text-[10.5px] uppercase text-[#8291B7] font-semibold">PRIMARY METRIC</span>
              <p className="text-sm font-semibold text-white">Net CPA ($) vs ${campaign.cpaTarget} Target</p>
              <p className="text-[#8291B7]">Observed CPA: {campaign.cpa !== null ? `$${campaign.cpa}` : 'Telemetry Pending'}</p>
              <div className="pt-2">
                <StatusBadge status={campaign.cpa !== null && campaign.cpa <= campaign.cpaTarget ? 'PASSED' : 'ATTENTION'} />
              </div>
            </div>

            <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-5 space-y-2">
              <span className="font-mono text-[10.5px] uppercase text-[#E5987E] font-semibold">SECONDARY GUARDRAIL</span>
              <p className="text-sm font-semibold text-white">{campaign.secondaryMetricName}</p>
              <p className="text-[#8291B7]">
                Observed: {campaign.secondaryValue !== null ? `${campaign.secondaryValue}%` : 'Unavailable'} (Limit: {campaign.secondaryLimit}%)
              </p>
              <div className="pt-2">
                <StatusBadge status={campaign.secondaryPassed ? 'PASSED' : 'FAILED'} />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-white">Attribution Window &amp; Ingestion Latency</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="p-3 rounded-lg bg-[#303F60]">
                <span className="text-[10px] text-[#8291B7] block">REPORTING WINDOW</span>
                <span className="font-semibold text-white">7-Day Click / 1-Day View</span>
              </div>
              <div className="p-3 rounded-lg bg-[#303F60]">
                <span className="text-[10px] text-[#8291B7] block">EVIDENCE FRESHNESS</span>
                <span className="font-semibold text-white">{campaign.freshnessHours} Hours Age</span>
              </div>
              <div className="p-3 rounded-lg bg-[#303F60]">
                <span className="text-[10px] text-[#8291B7] block">EVIDENCE COVERAGE</span>
                <span className="font-semibold text-[#A8D5BA]">{campaign.evidenceCoverage}% Verified</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'recommendations' && (
        <div className="space-y-5 text-xs">
          <div className="rounded-xl bg-[#202B43] border border-[#536887]/40 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Governance Recommendation Verdict</h3>
              <StatusBadge status={campaign.recommendation} />
            </div>
            <p className="text-sm text-[#B8BCC5] font-medium leading-relaxed">{campaign.rationale}</p>

            <div className="pt-3 border-t border-[#536887]/40 grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
              <div className="p-3 rounded-lg bg-[#303F60]">
                <span className="text-[10px] text-[#8291B7] block">PROPOSED BUDGET</span>
                <span className="font-semibold text-[#A8D5BA]">{formatUsd(campaign.proposedBudget)}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#303F60]">
                <span className="text-[10px] text-[#8291B7] block">FINANCIAL EXPOSURE</span>
                <span className="font-semibold text-[#E5987E]">{formatUsd(campaign.proposedBudget - campaign.spend)}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#303F60]">
                <span className="text-[10px] text-[#8291B7] block">REASONING ENGINE</span>
                <span className="font-semibold text-white">Deterministic Rule V4</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
