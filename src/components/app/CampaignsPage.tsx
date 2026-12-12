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
    <div className="space-y-6 text-[#20272B]">
      <PageHeader
        eyebrow="Campaign Intelligence · Cool Slate & Dusty Blue"
        title={`Campaigns (${baseCampaigns.length})`}
        subtitle="Multi-channel pacing, CPA vs target efficiency, downstream quality guardrails, and evidence coverage."
        accentColor="#667D9B"
        actions={
          <div className="flex flex-wrap gap-3 font-mono text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E1DA]">
              <span className="text-[#747C7D]">Healthy: </span>
              <strong className="text-[#356C5B]">{baseCampaigns.filter((c) => c.health === 'healthy').length}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E1DA]">
              <span className="text-[#747C7D]">Constraint Risk: </span>
              <strong className="text-[#C47D65]">{baseCampaigns.filter((c) => c.health === 'constraint_failed').length}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E1DA]">
              <span className="text-[#747C7D]">Incomplete Proof: </span>
              <strong className="text-[#667D9B]">{baseCampaigns.filter((c) => c.health === 'evidence_incomplete').length}</strong>
            </div>
          </div>
        }
      />

      <FilterBar>
        <div className="relative flex-1 min-w-[210px]">
          <Search className="w-3.5 h-3.5 text-[#667D9B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by campaign name, ID (CMP-101), or client..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E2E1DA] bg-[#F3F5F8] text-xs focus:outline-none focus:border-[#667D9B]"
          />
        </div>
        <select
          value={channelFilter}
          onChange={(e) => {
            setChannelFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 rounded-lg border border-[#E2E1DA] bg-white text-xs cursor-pointer"
        >
          <option value="all">All Channels</option>
          {(['Google Ads', 'Meta Ads', 'TikTok Ads', 'LinkedIn Ads', 'Amazon Ads'] as ChannelName[]).map((ch) => (
            <option key={ch} value={ch}>{ch}</option>
          ))}
        </select>
        <select
          value={healthFilter}
          onChange={(e) => {
            setHealthFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 rounded-lg border border-[#E2E1DA] bg-white text-xs cursor-pointer"
        >
          <option value="all">All Health States</option>
          <option value="healthy">Healthy</option>
          <option value="attention">Attention</option>
          <option value="constraint_failed">Constraint Failed</option>
          <option value="evidence_incomplete">Evidence Incomplete</option>
          <option value="paused">Paused</option>
        </select>
        <select
          value={recFilter}
          onChange={(e) => {
            setRecFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 rounded-lg border border-[#E2E1DA] bg-white text-xs cursor-pointer"
        >
          <option value="all">All Recommendations</option>
          <option value="approve">Approve</option>
          <option value="hold">Hold</option>
          <option value="reduce">Reduce</option>
          <option value="pause">Pause</option>
        </select>
      </FilterBar>

      {pageRows.length === 0 ? (
        <EmptyState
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
          <div className="hidden md:block rounded-xl bg-white border border-[#E2E1DA] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F3F5F8] text-[#667D9B] border-b border-[#E2E1DA] font-mono text-[10.5px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">
                      <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 cursor-pointer">
                        <span>Campaign</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3">Platform</th>
                    <th className="py-3 px-3 text-right">
                      <button type="button" onClick={() => toggleSort('spend')} className="inline-flex items-center gap-1 cursor-pointer">
                        <span>Spend</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button type="button" onClick={() => toggleSort('cpa')} className="inline-flex items-center gap-1 cursor-pointer">
                        <span>CPA / Target</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button type="button" onClick={() => toggleSort('roas')} className="inline-flex items-center gap-1 cursor-pointer">
                        <span>ROAS</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3">Secondary Guardrail</th>
                    <th className="py-3 px-3 text-right">
                      <button type="button" onClick={() => toggleSort('evidenceCoverage')} className="inline-flex items-center gap-1 cursor-pointer">
                        <span>Evidence</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4">Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E1DA] text-xs">
                  {pageRows.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/app/campaigns/${c.id}`)}
                      className="hover:bg-[#F3F5F8]/70 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#20272B]">{c.name}</p>
                        <p className="font-mono text-[11px] text-[#667D9B]">
                          {c.id} · {c.clientName}
                        </p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-medium">{c.channel}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold">{formatUsd(c.spend)}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {c.cpa !== null ? `$${c.cpa}` : '—'} <span className="text-[#747C7D]">/ ${c.cpaTarget}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold">
                        {c.roas !== null ? `${c.roas.toFixed(2)}x` : '—'}
                      </td>
                      <td className="py-3 px-3">
                        <p className="text-[11px] font-medium">{c.secondaryMetricName}</p>
                        <p className={`font-mono text-[11px] ${c.secondaryPassed ? 'text-[#356C5B]' : 'text-[#9C4E35]'}`}>
                          {c.secondaryValue !== null ? `${c.secondaryValue}%` : 'Unavailable'} (Limit {c.secondaryLimit}%)
                        </p>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span className="font-semibold">{c.evidenceCoverage}%</span>
                        <span className="block text-[10px] text-[#747C7D] uppercase">{c.evidenceStatus}</span>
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
                className="w-full text-left rounded-xl bg-white border border-[#E2E1DA] p-4 space-y-2.5 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] text-[#667D9B]">{c.id} · {c.clientName}</p>
                    <p className="text-sm font-semibold text-[#20272B]">{c.name}</p>
                  </div>
                  <StatusBadge status={c.recommendation} />
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono text-xs pt-1">
                  <div><span className="text-[10px] text-[#747C7D] block">SPEND</span><span className="font-semibold">{formatUsd(c.spend)}</span></div>
                  <div><span className="text-[10px] text-[#747C7D] block">ROAS</span><span className="font-semibold">{c.roas ? `${c.roas.toFixed(2)}x` : '—'}</span></div>
                  <div><span className="text-[10px] text-[#747C7D] block">EVIDENCE</span><span className="font-semibold">{c.evidenceCoverage}%</span></div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="flex items-center justify-between text-xs text-[#747C7D]">
        <span>
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of{' '}
          {filtered.length} campaigns
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#E2E1DA] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>
          <span className="font-mono">
            Page {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#E2E1DA] disabled:opacity-40 cursor-pointer"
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

  const campaign = state.campaigns.find((c) => c.id === campaignId) || state.campaigns[0];
  const linkedEvidence = state.evidence.filter((e) => e.campaignId === campaign.id);
  const linkedCreatives = state.creatives.filter((cr) => cr.campaignId === campaign.id);
  const linkedDecisions = state.decisions.filter((d) => d.campaignId === campaign.id);
  const linkedIssues = state.issues.filter((i) => i.campaignId === campaign.id);

  return (
    <div className="space-y-6 text-[#20272B]">
      <button
        type="button"
        onClick={() => navigate('/app/campaigns')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#667D9B] hover:text-[#20272B] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Campaigns Ledger</span>
      </button>

      <PageHeader
        eyebrow={`${campaign.id} · ${campaign.clientName} · ${campaign.channel}`}
        title={campaign.name}
        subtitle={campaign.rationale}
        accentColor="#667D9B"
        actions={
          <>
            <StatusBadge status={campaign.recommendation} />
            <button
              type="button"
              onClick={() => navigate('/app/budget')}
              className="px-3.5 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#667D9B] cursor-pointer"
            >
              Review Allocation
            </button>
            <button
              type="button"
              onClick={() => navigate('/app/simulator')}
              className="px-3.5 py-2 rounded-lg border border-[#E2E1DA] bg-white text-xs font-semibold cursor-pointer"
            >
              Simulate
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-[#E2E1DA] p-4">
          <p className="text-xs text-[#747C7D]">Current Spend / Cap</p>
          <p className="font-mono text-xl font-semibold mt-1 tabular-nums">
            {formatUsd(campaign.spend)} <span className="text-xs text-[#747C7D]">/ {formatUsd(campaign.budgetCap)}</span>
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E2E1DA] p-4">
          <p className="text-xs text-[#747C7D]">Primary CPA vs Target</p>
          <p className="font-mono text-xl font-semibold mt-1 tabular-nums">
            {campaign.cpa !== null ? `$${campaign.cpa}` : '—'}{' '}
            <span className="text-xs text-[#747C7D]">/ ${campaign.cpaTarget}</span>
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E2E1DA] p-4">
          <p className="text-xs text-[#747C7D]">{campaign.secondaryMetricName}</p>
          <p className={`font-mono text-xl font-semibold mt-1 tabular-nums ${campaign.secondaryPassed ? 'text-[#356C5B]' : 'text-[#C47D65]'}`}>
            {campaign.secondaryValue !== null ? `${campaign.secondaryValue}%` : 'Unavailable'}
          </p>
          <p className="text-[11px] text-[#747C7D]">Limit {campaign.secondaryLimit}%</p>
        </div>
        <div className="rounded-xl bg-white border border-[#E2E1DA] p-4">
          <p className="text-xs text-[#747C7D]">Evidence & Placement</p>
          <p className="font-mono text-xl font-semibold mt-1 tabular-nums">{campaign.evidenceCoverage}%</p>
          <p className="text-[11px] text-[#747C7D]">{campaign.placement}</p>
        </div>
      </div>

      <ChartPanel title="10-Checkpoint Spend & Revenue Curve" subtitle="Sample campaign pacing over reporting checkpoints">
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={campaign.dailySeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E1DA" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#747C7D' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#747C7D' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(val) => formatUsd(Number(val ?? 0))} />
              <Area type="monotone" dataKey="revenue" stroke="#667D9B" fill="#667D9B" fillOpacity={0.14} strokeWidth={2} name="Revenue" />
              <Area type="monotone" dataKey="spend" stroke="#B77D61" fill="#B77D61" fillOpacity={0.14} strokeWidth={2} name="Spend" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#667D9B]" />
              <span>Linked Evidence ({linkedEvidence.length})</span>
            </h3>
            <button type="button" onClick={() => navigate('/app/evidence')} className="text-xs text-[#667D9B] hover:underline cursor-pointer">
              Evidence Center
            </button>
          </div>
          {linkedEvidence.map((ev) => (
            <div key={ev.id} className="p-3 rounded-lg bg-[#F3F5F8] text-xs space-y-1">
              <div className="flex justify-between font-mono text-[10px]">
                <span>{ev.id}</span>
                <StatusBadge status={ev.status} />
              </div>
              <p className="font-semibold">{ev.metricName}</p>
              <p className="text-[#747C7D]">{ev.observedSummary}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Creative Assets ({linkedCreatives.length})</h3>
            <button type="button" onClick={() => navigate('/app/creative')} className="text-xs text-[#667D9B] hover:underline cursor-pointer">
              Creative Lab
            </button>
          </div>
          {linkedCreatives.length === 0 ? (
            <p className="text-xs text-[#747C7D]">No creative assets indexed for this campaign.</p>
          ) : (
            linkedCreatives.map((cr) => (
              <div key={cr.id} className="p-3 rounded-lg bg-[#F3F5F8] text-xs space-y-1">
                <p className="font-semibold">{cr.title}</p>
                <p className="font-mono text-[11px] text-[#747C7D]">
                  {cr.format.toUpperCase()} · CTR {cr.ctr}% · {cr.ctaLabel}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-3">
          <h3 className="text-sm font-semibold">Decisions & Debt</h3>
          {linkedDecisions.map((d) => (
            <div key={d.id} className="p-3 rounded-lg bg-[#F3F5F8] text-xs space-y-1">
              <div className="flex justify-between items-center font-mono text-[10px]">
                <span>{d.id}</span>
                <StatusBadge status={d.status} />
              </div>
              <p className="font-semibold">{formatUsd(d.approvedAllocation)} · {d.owner}</p>
            </div>
          ))}
          {linkedIssues.map((iss) => (
            <button
              key={iss.id}
              type="button"
              onClick={() => navigate('/app/measurement-debt')}
              className="w-full text-left p-3 rounded-lg bg-[#C47D65]/10 border border-[#C47D65]/30 text-xs space-y-1 cursor-pointer"
            >
              <p className="font-mono text-[10px] text-[#9C4E35] font-semibold">
                {iss.id} · {iss.severity.toUpperCase()}
              </p>
              <p className="font-semibold">{iss.title}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
