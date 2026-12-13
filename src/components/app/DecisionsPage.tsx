import React, { useMemo, useState } from 'react';
import { PlayCircle, Search } from 'lucide-react';
import { useDemoStore, formatUsd } from '../../store/demoStore';
import { useRouter } from '../../lib/router';
import { DemoDecision } from '../../data/demoDataset';
import { DetailDrawer, EmptyState, FilterBar, PageHeader, StatusBadge } from '../ui/DesignSystem';

export const DecisionsPage: React.FC = () => {
  const { state, replayDecision } = useDemoStore();
  const { navigate } = useRouter();

  const [campaignQuery, setCampaignQuery] = useState('');
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | DemoDecision['status']>('all');
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');

  const [selectedDecision, setSelectedDecision] = useState<DemoDecision | null>(null);
  const [replayOutput, setReplayOutput] = useState<ReturnType<typeof replayDecision>>(null);

  const uniqueDates = useMemo(() => Array.from(new Set(state.decisions.map((d) => d.date))).sort().reverse(), [state.decisions]);
  const uniqueOwners = useMemo(() => Array.from(new Set(state.decisions.map((d) => d.owner))).sort(), [state.decisions]);

  const scopedDecisions = useMemo(() => {
    if (state.selectedClientScope === 'all') return state.decisions;
    return state.decisions.filter((d) => d.clientId === state.selectedClientScope);
  }, [state.decisions, state.selectedClientScope]);

  const counts = useMemo(
    () => ({
      total: scopedDecisions.length,
      approved: scopedDecisions.filter((d) => d.status === 'approved').length,
      pending: scopedDecisions.filter((d) => d.status === 'pending').length,
      rejected: scopedDecisions.filter((d) => d.status === 'rejected').length,
    }),
    [scopedDecisions]
  );

  const filtered = useMemo(() => {
    const q = campaignQuery.trim().toLowerCase();
    return scopedDecisions.filter((d) => {
      if (clientFilter !== 'all' && d.clientId !== clientFilter) return false;
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (ownerFilter !== 'all' && d.owner !== ownerFilter) return false;
      if (dateFilter !== 'all' && d.date !== dateFilter) return false;
      if (
        q &&
        !d.id.toLowerCase().includes(q) &&
        !d.campaignName.toLowerCase().includes(q) &&
        !d.clientName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scopedDecisions, clientFilter, statusFilter, ownerFilter, dateFilter, campaignQuery]);

  const openInspector = (dec: DemoDecision) => {
    setSelectedDecision(dec);
    setReplayOutput(null);
  };

  const handleReplay = (decisionId: string) => {
    const result = replayDecision(decisionId);
    setReplayOutput(result);
  };

  const linkedCampaign = selectedDecision
    ? state.campaigns.find((c) => c.id === selectedDecision.campaignId) || null
    : null;
  const linkedEvidence = selectedDecision
    ? state.evidence.filter((e) => selectedDecision.evidenceRefs.includes(e.id))
    : [];

  return (
    <div className="space-y-6 text-[#8D9AA6]">
      <PageHeader
        eyebrow="Decision History · Midnight Slate & Gold Audit Ledger"
        title="Decision History"
        subtitle="An auditable record of recommendations, supporting evidence and investment approvals."
        accentColor="#B79A6B"
        actions={
          <button
            type="button"
            onClick={() => navigate('/app/budget')}
            className="px-4 py-2 rounded-lg border border-[#637B96]/40 bg-[#303F55] text-xs font-semibold text-white hover:bg-[#637B96] cursor-pointer"
          >
            Open Budget Intelligence
          </button>
        }
      />

      {/* Top Audit Summary: 4 Midnight Slate Blocks */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#273344] border border-[#637B96]/40 p-4">
          <p className="text-xs font-medium text-[#8D9AA6]">Total Decisions</p>
          <p className="font-mono text-2xl font-semibold text-white tabular-nums mt-1">{counts.total}</p>
        </div>
        <div className="rounded-xl bg-[#273344] border border-[#637B96]/40 p-4">
          <p className="text-xs font-medium text-[#8D9AA6]">Approved</p>
          <p className="font-mono text-2xl font-semibold text-[#A8D5BA] tabular-nums mt-1">{counts.approved}</p>
        </div>
        <div className="rounded-xl bg-[#273344] border border-[#637B96]/40 p-4">
          <p className="text-xs font-medium text-[#8D9AA6]">Pending</p>
          <p className="font-mono text-2xl font-semibold text-[#B79A6B] tabular-nums mt-1">{counts.pending}</p>
        </div>
        <div className="rounded-xl bg-[#273344] border border-[#637B96]/40 p-4">
          <p className="text-xs font-medium text-[#8D9AA6]">Rejected</p>
          <p className="font-mono text-2xl font-semibold text-[#E5987E] tabular-nums mt-1">{counts.rejected}</p>
        </div>
      </section>

      {/* Filter Bar: Date, Client, Campaign, Status, Decision Owner */}
      <FilterBar barBg="bg-[#273344]" borderColor="border-[#637B96]/40">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-[#637B96] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={campaignQuery}
            onChange={(e) => setCampaignQuery(e.target.value)}
            placeholder="Filter by campaign or decision ID..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#637B96]/50 bg-[#303F55] text-xs text-white placeholder-[#8D9AA6] focus:outline-none focus:border-[#B79A6B]"
          />
        </div>
        <select
          aria-label="Filter by date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-lg border border-[#637B96]/50 bg-[#303F55] font-mono text-xs text-white cursor-pointer"
        >
          <option value="all" className="text-[#20272B]">All Dates</option>
          {uniqueDates.map((dt) => (
            <option key={dt} value={dt} className="text-[#20272B]">{dt}</option>
          ))}
        </select>
        <select
          aria-label="Filter by client"
          value={clientFilter}
          onChange={(e) => setClientFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-lg border border-[#637B96]/50 bg-[#303F55] text-xs text-white cursor-pointer"
        >
          <option value="all" className="text-[#20272B]">All Clients</option>
          {state.clients.map((cl) => (
            <option key={cl.id} value={cl.id} className="text-[#20272B]">{cl.name}</option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="px-2.5 py-1.5 rounded-lg border border-[#637B96]/50 bg-[#303F55] text-xs text-white cursor-pointer"
        >
          <option value="all" className="text-[#20272B]">All Statuses</option>
          <option value="approved" className="text-[#20272B]">Approved</option>
          <option value="pending" className="text-[#20272B]">Pending</option>
          <option value="rejected" className="text-[#20272B]">Rejected</option>
        </select>
        <select
          aria-label="Filter by decision owner"
          value={ownerFilter}
          onChange={(e) => setOwnerFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-lg border border-[#637B96]/50 bg-[#303F55] text-xs text-white cursor-pointer"
        >
          <option value="all" className="text-[#20272B]">All Owners</option>
          {uniqueOwners.map((ow) => (
            <option key={ow} value={ow} className="text-[#20272B]">{ow}</option>
          ))}
        </select>
      </FilterBar>

      {/* Structured Decision Audit Timeline */}
      {filtered.length === 0 ? (
        <EmptyState
          cardBg="bg-[#273344]"
          borderColor="border-[#637B96]/40"
          title="No audit records match these filters"
          description="Clear one or more filters to view the full decision audit timeline."
          actionLabel="Clear Filters"
          onAction={() => {
            setCampaignQuery('');
            setClientFilter('all');
            setStatusFilter('all');
            setOwnerFilter('all');
            setDateFilter('all');
          }}
        />
      ) : (
        <div className="relative pl-6 border-l border-[#637B96]/40 space-y-3">
          {filtered.map((dec) => (
            <div
              key={dec.id}
              onClick={() => openInspector(dec)}
              className="relative rounded-xl bg-[#273344] border border-[#637B96]/40 hover:border-[#B79A6B] p-4 sm:p-5 transition-colors cursor-pointer text-[#8D9AA6]"
            >
              {/* Thin Muted Gold Timeline Connector Node */}
              <span
                className="absolute -left-[29px] top-6 w-2.5 h-2.5 rounded-full bg-[#B79A6B] ring-4 ring-[#1A232E]"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                <div className="lg:col-span-5 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#B79A6B]">
                    <span className="font-semibold text-[#B79A6B]">{dec.id}</span>
                    <span>·</span>
                    <span className="text-[#8D9AA6]">{dec.date}</span>
                    <span>·</span>
                    <span className="text-[#8D9AA6]">{dec.clientName}</span>
                  </div>
                  <p className="text-sm font-semibold text-white">{dec.campaignName}</p>
                  <p className="text-xs text-[#8D9AA6]">Owner: {dec.owner}</p>
                </div>

                <div className="lg:col-span-4 grid grid-cols-2 gap-3 font-mono text-xs">
                  <div>
                    <span className="text-[10px] text-[#8D9AA6] block">RECOMMENDED</span>
                    <span className="font-semibold tabular-nums text-white">{formatUsd(dec.recommendedAllocation)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8D9AA6] block">APPROVED</span>
                    <span className="font-semibold text-[#A8D5BA] tabular-nums">{formatUsd(dec.approvedAllocation)}</span>
                  </div>
                </div>

                <div className="lg:col-span-3 flex flex-wrap items-center lg:justify-end gap-2">
                  <StatusBadge status={dec.snapshotInputs.evidenceStatus} />
                  <StatusBadge status={dec.status} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Audit Drawer */}
      <DetailDrawer
        open={Boolean(selectedDecision)}
        onClose={() => setSelectedDecision(null)}
        eyebrow={selectedDecision ? `${selectedDecision.id} · Audit Record · ${selectedDecision.date}` : undefined}
        title={selectedDecision?.campaignName || ''}
        subtitle={selectedDecision ? `${selectedDecision.clientName} · Decision Owner: ${selectedDecision.owner}` : undefined}
        footer={
          selectedDecision && (
            <>
              <button
                type="button"
                onClick={() => navigate(`/app/campaigns/${selectedDecision.campaignId}`)}
                className="px-3.5 py-2 rounded-lg border border-[#637B96]/40 bg-[#303F55] text-xs font-semibold text-white cursor-pointer"
              >
                Open Campaign
              </button>
              <button
                type="button"
                onClick={() => handleReplay(selectedDecision.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B79A6B] text-[#20272B] text-xs font-semibold hover:bg-[#D9BD91] cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Replay Decision</span>
              </button>
            </>
          )
        }
      >
        {selectedDecision && (
          <div className="space-y-4 text-xs text-[#8D9AA6]">
            {replayOutput && (
              <div className="rounded-xl border border-[#B79A6B] bg-[#303F55] p-4 space-y-2 text-white">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#B79A6B] font-semibold">
                  Deterministic Replay Result
                </p>
                <div className="grid grid-cols-2 gap-3 font-mono">
                  <div>
                    <span className="text-[10px] text-[#8D9AA6] block">HISTORICAL APPROVAL</span>
                    <span className="font-semibold">{formatUsd(replayOutput.decision.approvedAllocation)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8D9AA6] block">CURRENT ENGINE OUTPUT</span>
                    <span className="font-semibold text-[#A8D5BA]">
                      {replayOutput.currentRecommendation} · {formatUsd(replayOutput.currentAllocation)}
                    </span>
                  </div>
                </div>
                <p className="text-white font-medium">
                  {replayOutput.changed
                    ? 'Drift detected relative to snapshot inputs — review recommended.'
                    : 'Consistent with historical decision under current metrics.'}
                </p>
              </div>
            )}

            {/* 1. Original Inputs */}
            <section className="p-4 rounded-xl bg-[#303F55] border border-[#637B96]/40 space-y-1.5 text-white">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#B79A6B]">1. Original Inputs</p>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <p>Snapshot CPA: <strong>{selectedDecision.snapshotInputs.cpa ? `$${selectedDecision.snapshotInputs.cpa}` : '—'}</strong></p>
                <p>Target CPA: <strong>${selectedDecision.snapshotInputs.cpaTarget}</strong></p>
                <p>Guardrail Value: <strong>{selectedDecision.snapshotInputs.secondaryValue !== null ? `${selectedDecision.snapshotInputs.secondaryValue}%` : 'Unavailable'}</strong></p>
                <p>Guardrail Limit: <strong>{selectedDecision.snapshotInputs.secondaryLimit}%</strong></p>
              </div>
            </section>

            {/* 2. Supporting Evidence */}
            <section className="p-4 rounded-xl bg-[#273344] border border-[#637B96]/40 space-y-2 text-white">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#B79A6B]">2. Supporting Evidence</p>
                <StatusBadge status={selectedDecision.snapshotInputs.evidenceStatus} />
              </div>
              {linkedEvidence.length === 0 ? (
                <p className="text-[#8D9AA6]">Refs: {selectedDecision.evidenceRefs.join(', ') || 'Pending ingestion'}</p>
              ) : (
                <ul className="space-y-1.5">
                  {linkedEvidence.map((ev) => (
                    <li key={ev.id} className="text-white">
                      <span className="font-mono font-semibold text-[#B79A6B]">{ev.id}</span> · {ev.metricName} ({ev.reportingSource}, {ev.freshnessHours}h)
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* 3. Financial Constraints */}
            <section className="p-4 rounded-xl bg-[#273344] border border-[#637B96]/40 space-y-1.5 text-white">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#B79A6B]">3. Financial Constraints</p>
              <p>
                Campaign Monthly Cap: <strong className="font-mono">{linkedCampaign ? formatUsd(linkedCampaign.budgetCap) : '—'}</strong> ·
                Placement: <strong className="font-mono">{linkedCampaign?.placement || 'Standard'}</strong>
              </p>
            </section>

            {/* 4. Calculations */}
            <section className="p-4 rounded-xl bg-[#273344] border border-[#637B96]/40 space-y-1.5 text-white">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#B79A6B]">4. Calculations</p>
              <p className="font-mono">
                CPA Efficiency Ratio:{' '}
                {selectedDecision.snapshotInputs.cpa
                  ? `${((selectedDecision.snapshotInputs.cpaTarget / selectedDecision.snapshotInputs.cpa) * 100).toFixed(0)}% of target headroom`
                  : 'Insufficient conversion telemetry'}
              </p>
            </section>

            {/* 5. Recommendation */}
            <section className="p-4 rounded-xl bg-[#273344] border border-[#637B96]/40 flex items-center justify-between text-white">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#B79A6B]">5. Recommendation</p>
                <p className="font-mono text-base font-semibold tabular-nums mt-0.5 text-[#B79A6B]">
                  {formatUsd(selectedDecision.recommendedAllocation)}
                </p>
              </div>
              <StatusBadge status={selectedDecision.status} />
            </section>

            {/* 6. Approval Record */}
            <section className="p-4 rounded-xl bg-[#273344] border border-[#637B96]/40 space-y-1 text-white">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#B79A6B]">6. Approval Record</p>
              <p>
                Approved Amount: <strong className="font-mono text-[#A8D5BA]">{formatUsd(selectedDecision.approvedAllocation)}</strong> · Sign-off by{' '}
                <strong>{selectedDecision.owner}</strong> on {selectedDecision.date}
              </p>
            </section>

            {/* 7. Rationale */}
            <section className="p-4 rounded-xl bg-[#303F55] border border-[#637B96]/40 space-y-1.5 text-white">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#B79A6B]">7. Rationale</p>
              <p className="leading-relaxed text-[#8D9AA6]">{selectedDecision.ruleSummary}</p>
            </section>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
