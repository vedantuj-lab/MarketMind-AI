import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, FileSearch, GitBranch, Layers, Scale, Search } from 'lucide-react';
import { useDemoStore } from '../../store/demoStore';
import { useRouter } from '../../lib/router';
import { DemoEvidence, EvidenceVerificationStatus } from '../../data/demoDataset';
import { DetailDrawer, FilterBar, PageHeader, StatusBadge } from '../ui/DesignSystem';

export const EvidencePage: React.FC = () => {
  const { state } = useDemoStore();
  const { navigate } = useRouter();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EvidenceVerificationStatus>('all');
  const [selected, setSelected] = useState<DemoEvidence | null>(state.evidence[0] || null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeGraphNode, setActiveGraphNode] = useState<'campaign' | 'metric' | 'report' | 'snapshot' | 'decision'>('snapshot');

  const visibleEvidence = useMemo(() => {
    const scoped =
      state.selectedClientScope === 'all'
        ? state.evidence
        : state.evidence.filter((e) => e.clientId === state.selectedClientScope);
    const q = query.trim().toLowerCase();
    return scoped.filter((e) => {
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (
        q &&
        !e.id.toLowerCase().includes(q) &&
        !e.campaignName.toLowerCase().includes(q) &&
        !e.metricName.toLowerCase().includes(q) &&
        !e.reportingSource.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.evidence, state.selectedClientScope, query, statusFilter]);

  const activeRecord =
    selected && visibleEvidence.some((e) => e.id === selected.id) ? selected : visibleEvidence[0] || null;
  const linkedCampaign = activeRecord ? state.campaigns.find((c) => c.id === activeRecord.campaignId) : null;
  const linkedDecision = activeRecord?.linkedDecisionId
    ? state.decisions.find((d) => d.id === activeRecord.linkedDecisionId)
    : null;

  return (
    <div className="space-y-6 text-[#20272B]">
      <PageHeader
        eyebrow="Evidence Center · Parchment, Olive & Brass"
        title={`Evidence Center (${visibleEvidence.length})`}
        subtitle="Interactive Lineage Graph: Campaign → Metric → Report → Evidence → Decision."
        accentColor="#5C6947"
        actions={
          <div className="flex flex-wrap gap-1.5 bg-white border border-[#E2E1DA] p-1 rounded-lg font-mono text-xs">
            {(['all', 'verified', 'pending', 'partial', 'unavailable'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded uppercase cursor-pointer ${
                  statusFilter === st ? 'bg-[#5C6947] text-white font-semibold' : 'text-[#747C7D] hover:text-[#20272B]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        }
      />

      {/* Interactive 5-Node Lineage Graph Strip */}
      {activeRecord && (
        <div className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#E2E1DA] pb-3">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-[#5C6947]" />
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#9D8147] font-semibold">
                Interactive Lineage Graph · {activeRecord.id}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="text-xs font-semibold text-[#5C6947] hover:underline cursor-pointer"
            >
              Open Record Drawer
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
            {[
              { key: 'campaign', label: '1. Campaign', val: activeRecord.campaignName, sub: activeRecord.campaignId },
              { key: 'metric', label: '2. Metric Definition', val: activeRecord.metricName, sub: '7-Day Settlement SLA' },
              { key: 'report', label: '3. Report Source', val: activeRecord.reportingSource, sub: activeRecord.reportingPeriod },
              { key: 'snapshot', label: '4. Evidence Snapshot', val: `${activeRecord.freshnessHours}h Freshness`, sub: activeRecord.status.toUpperCase() },
              { key: 'decision', label: '5. Linked Decision', val: linkedDecision ? `${linkedDecision.id}` : 'Awaiting Approval', sub: linkedDecision ? linkedDecision.status.toUpperCase() : 'Pending' },
            ].map((node) => {
              const active = activeGraphNode === node.key;
              return (
                <button
                  key={node.key}
                  type="button"
                  onClick={() => setActiveGraphNode(node.key as typeof activeGraphNode)}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#5C6947] text-white border-[#5C6947] shadow-md ring-2 ring-[#9D8147]/40'
                      : 'bg-[#F5F2EA] text-[#20272B] border-[#E2E1DA] hover:border-[#5C6947]/50'
                  }`}
                >
                  <span className={`font-mono text-[10px] uppercase font-semibold block ${active ? 'text-[#DCC59B]' : 'text-[#5C6947]'}`}>
                    {node.label}
                  </span>
                  <p className="font-semibold mt-1 truncate">{node.val}</p>
                  <p className={`font-mono text-[10px] mt-0.5 truncate ${active ? 'text-white/80' : 'text-[#747C7D]'}`}>
                    {node.sub}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Connected Node Details Inspector */}
          <div className="rounded-lg bg-[#F5F2EA] border border-[#E2E1DA] p-4 text-xs space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[11px] text-[#5C6947]">
              <span className="font-semibold uppercase">Node Focus: {activeGraphNode.toUpperCase()}</span>
              <span>{activeRecord.id}</span>
            </div>
            {activeGraphNode === 'campaign' && (
              <p className="text-[#20272B] leading-relaxed">
                Bound Campaign: <strong>{activeRecord.campaignName}</strong> ({activeRecord.campaignId}). Objective:{' '}
                {linkedCampaign?.objective}. Active Placement: {linkedCampaign?.placement}.
              </p>
            )}
            {activeGraphNode === 'metric' && (
              <p className="text-[#20272B] leading-relaxed">
                Metric Definition: <strong>{activeRecord.metricName}</strong>. Formula: {activeRecord.definition}.
              </p>
            )}
            {activeGraphNode === 'report' && (
              <p className="text-[#20272B] leading-relaxed">
                Source System: <strong>{activeRecord.reportingSource}</strong>. Reporting Window:{' '}
                {activeRecord.reportingPeriod}. Publication Date: {activeRecord.publishedAt || 'Continuous Ingestion'}.
              </p>
            )}
            {activeGraphNode === 'snapshot' && (
              <p className="text-[#20272B] leading-relaxed">
                Evidence Status: <strong>{activeRecord.status.toUpperCase()}</strong>. Freshness SLA:{' '}
                {activeRecord.freshnessHours} hours. Summary: {activeRecord.observedSummary}.
              </p>
            )}
            {activeGraphNode === 'decision' && (
              <p className="text-[#20272B] leading-relaxed">
                Linked Decision: <strong>{linkedDecision ? linkedDecision.id : 'Pending Sign-Off'}</strong>. Approved Amount:{' '}
                {linkedDecision ? `$${linkedDecision.approvedAllocation.toLocaleString()}` : '—'}. Owner:{' '}
                {linkedDecision ? linkedDecision.owner : 'Governance Engine'}.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-3">
          <FilterBar>
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 text-[#5C6947] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search evidence ID, metric, reporting source, or campaign..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E2E1DA] bg-[#F5F2EA]/70 text-xs focus:outline-none focus:border-[#5C6947]"
              />
            </div>
          </FilterBar>

          <div className="rounded-xl bg-white border border-[#E2E1DA] divide-y divide-[#E2E1DA] max-h-[540px] overflow-y-auto">
            {visibleEvidence.map((ev) => {
              const isSelected = activeRecord?.id === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setSelected(ev);
                    setDrawerOpen(true);
                  }}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#F5F2EA]' : 'hover:bg-[#F5F2EA]/55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#5C6947]">
                      {ev.id} · {ev.metricName}
                    </span>
                    <StatusBadge status={ev.status} />
                  </div>
                  <p className="text-xs font-medium text-[#20272B] mt-1">{ev.campaignName}</p>
                  <p className="text-[11px] text-[#747C7D] mt-0.5">
                    {ev.reportingSource} · {ev.freshnessHours}h ago · {ev.reportingPeriod}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5">
          {activeRecord && (
            <div className="rounded-xl bg-white border border-[#E2E1DA] p-6 space-y-4 sticky top-24">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#9D8147] font-semibold">{activeRecord.id}</span>
                <StatusBadge status={activeRecord.status} />
              </div>
              <h3 className="font-serif text-2xl text-[#20272B]">{activeRecord.metricName}</h3>
              <p className="text-xs text-[#5C6947] font-medium">
                {activeRecord.campaignName} ({activeRecord.campaignId})
              </p>

              <div className="rounded-lg bg-[#F5F2EA] p-4 space-y-1.5 text-xs">
                <p className="font-mono text-[10px] uppercase text-[#747C7D]">Canonical Formula</p>
                <p className="leading-relaxed">{activeRecord.definition}</p>
              </div>

              <div className="rounded-lg bg-[#F5F2EA] p-4 space-y-1.5 text-xs">
                <p className="font-mono text-[10px] uppercase text-[#747C7D]">Observed Snapshot</p>
                <p className="leading-relaxed">{activeRecord.observedSummary}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-lg bg-[#F4F3EF]">
                  <span className="text-[10px] text-[#747C7D] block">SOURCE</span>
                  <span className="font-semibold">{activeRecord.reportingSource}</span>
                </div>
                <div className="p-3 rounded-lg bg-[#F4F3EF]">
                  <span className="text-[10px] text-[#747C7D] block">FRESHNESS</span>
                  <span className="font-semibold">{activeRecord.freshnessHours} hours</span>
                </div>
              </div>

              {linkedCampaign && (
                <button
                  type="button"
                  onClick={() => navigate(`/app/campaigns/${linkedCampaign.id}`)}
                  className="w-full py-2.5 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#5C6947] cursor-pointer"
                >
                  Open Linked Campaign ({linkedCampaign.id})
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <DetailDrawer
        open={drawerOpen && Boolean(activeRecord)}
        onClose={() => setDrawerOpen(false)}
        eyebrow={activeRecord ? `${activeRecord.id} · ${activeRecord.reportingSource}` : undefined}
        title={activeRecord?.metricName || ''}
        subtitle={activeRecord?.campaignName}
      >
        {activeRecord && (
          <div className="space-y-4 text-xs">
            <StatusBadge status={activeRecord.status} />
            <div className="p-4 rounded-lg bg-[#F5F2EA] space-y-1">
              <p className="font-mono text-[10px] uppercase text-[#747C7D]">Observed Summary</p>
              <p className="leading-relaxed">{activeRecord.observedSummary}</p>
            </div>
            <div className="p-4 rounded-lg border border-[#E2E1DA] space-y-1">
              <p className="font-mono text-[10px] uppercase text-[#747C7D]">Definition</p>
              <p className="leading-relaxed">{activeRecord.definition}</p>
            </div>
            <div className="p-4 rounded-lg border border-[#E2E1DA] space-y-1 font-mono">
              <p>Reporting Window: {activeRecord.reportingPeriod}</p>
              <p>Published: {activeRecord.publishedAt || 'Not yet published'}</p>
              <p>Freshness: {activeRecord.freshnessHours}h</p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
