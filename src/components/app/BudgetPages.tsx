import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Check, Scale, X } from 'lucide-react';
import { useDemoStore, formatUsd } from '../../store/demoStore';
import { useRouter } from '../../lib/router';
import { ChartPanel, EmptyState, PageHeader, StatusBadge } from '../ui/DesignSystem';

export const BudgetIntelligencePage: React.FC = () => {
  const { state, updateAllocationProposed, decideAllocation } = useDemoStore();
  const { navigate } = useRouter();
  const [distTab, setDistTab] = useState<'channel' | 'client'>('channel');

  const allocations = useMemo(() => {
    if (state.selectedClientScope === 'all') return state.allocations;
    return state.allocations.filter((a) => a.clientId === state.selectedClientScope);
  }, [state.allocations, state.selectedClientScope]);

  const availableBudget = useMemo(() => {
    if (state.selectedClientScope === 'all') return state.totalAvailableBudget;
    const cl = state.clients.find((c) => c.id === state.selectedClientScope);
    return cl ? cl.monthlyBudget : state.totalAvailableBudget;
  }, [state.selectedClientScope, state.clients, state.totalAvailableBudget]);

  const clientTotals = useMemo(() => {
    const map = new Map<string, number>();
    state.allocations.forEach((a) => {
      map.set(a.clientId, (map.get(a.clientId) || 0) + a.proposedAllocation);
    });
    return map;
  }, [state.allocations]);

  const summary = useMemo(() => {
    const committed = allocations.reduce((s, a) => s + a.currentSpend, 0);
    const proposed = allocations.reduce((s, a) => s + a.proposedAllocation, 0);
    const unallocated = availableBudget - proposed;
    const shortfall = Math.max(0, proposed - availableBudget);
    return { committed, proposed, unallocated, shortfall };
  }, [allocations, availableBudget]);

  const distributionData = useMemo(() => {
    if (distTab === 'channel') {
      const map = new Map<string, { label: string; current: number; proposed: number }>();
      allocations.forEach((a) => {
        const cur = map.get(a.channel) || { label: a.channel.replace(' Ads', ''), current: 0, proposed: 0 };
        cur.current += a.currentSpend;
        cur.proposed += a.proposedAllocation;
        map.set(a.channel, cur);
      });
      return Array.from(map.values());
    }
    const map = new Map<string, { label: string; current: number; proposed: number }>();
    allocations.forEach((a) => {
      const shortClient = a.clientName.split(' ')[0];
      const cur = map.get(a.clientId) || { label: shortClient, current: 0, proposed: 0 };
      cur.current += a.currentSpend;
      cur.proposed += a.proposedAllocation;
      map.set(a.clientId, cur);
    });
    return Array.from(map.values());
  }, [allocations, distTab]);

  const conflictingItems = useMemo(
    () =>
      allocations.filter(
        (a) =>
          a.proposedAllocation > a.campaignLimit ||
          (clientTotals.get(a.clientId) || 0) > a.clientLimit ||
          (a.evidenceStatus !== 'verified' && a.proposedAllocation > a.currentSpend)
      ),
    [allocations, clientTotals]
  );

  const alternativeRebalance = useMemo(() => {
    if (conflictingItems.length === 0) return null;
    const target = conflictingItems[0];
    const safeCap = Math.min(target.campaignLimit, target.evidenceStatus === 'verified' ? target.campaignLimit : target.currentSpend);
    return {
      allocationId: target.id,
      campaignName: target.campaignName,
      suggestedAmount: safeCap,
    };
  }, [conflictingItems]);

  return (
    <div className="space-y-6 text-[#DCC59B]">
      <PageHeader
        eyebrow="Financial Intelligence · Deep Emerald & Gold"
        title="Budget Intelligence"
        subtitle="Evaluate investment opportunities, control budget exposure and understand allocation trade-offs."
        accentColor="#C2A36D"
        actions={
          <button
            type="button"
            onClick={() => navigate('/app/budget-conflicts')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C2A36D]/40 bg-[#1E5B47] text-xs font-semibold text-white hover:bg-[#39866A] cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-[#DCC59B]" />
            <span>Conflict Analysis ({conflictingItems.length})</span>
          </button>
        }
      />

      {/* Top Financial Summary: 4 Deep Emerald Blocks */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#164A3A] border border-[#39866A]/40 p-4 space-y-1">
          <p className="text-xs font-medium text-[#8BAF9A]">Total Available Budget</p>
          <p className="font-mono text-2xl font-semibold text-white tabular-nums">{formatUsd(availableBudget)}</p>
          <p className="text-[11px] text-[#8BAF9A]">Authorized sample portfolio ceiling</p>
        </div>
        <div className="rounded-xl bg-[#164A3A] border border-[#39866A]/40 p-4 space-y-1">
          <p className="text-xs font-medium text-[#8BAF9A]">Committed Investment</p>
          <p className="font-mono text-2xl font-semibold text-white tabular-nums">{formatUsd(summary.committed)}</p>
          <p className="text-[11px] text-[#8BAF9A]">Active run-rate across {allocations.length} plans</p>
        </div>
        <div className="rounded-xl bg-[#164A3A] border border-[#39866A]/40 p-4 space-y-1">
          <p className="text-xs font-medium text-[#8BAF9A]">Proposed Allocation</p>
          <p className="font-mono text-2xl font-semibold text-[#DCC59B] tabular-nums">{formatUsd(summary.proposed)}</p>
          <p className="text-[11px] text-[#8BAF9A]">
            {summary.proposed >= summary.committed ? '+' : ''}
            {formatUsd(summary.proposed - summary.committed)} net adjustment
          </p>
        </div>
        <div className="rounded-xl bg-[#164A3A] border border-[#39866A]/40 p-4 space-y-1">
          <p className="text-xs font-medium text-[#8BAF9A]">Unallocated Budget</p>
          <p
            className={`font-mono text-2xl font-semibold tabular-nums ${
              summary.unallocated < 0 ? 'text-[#B8795C]' : 'text-white'
            }`}
          >
            {formatUsd(summary.unallocated)}
          </p>
          <p className="text-[11px] text-[#C2A36D] font-medium">
            {summary.unallocated < 0 ? 'Over portfolio cap' : 'Remaining reserve capacity'}
          </p>
        </div>
      </section>

      {/* Main Split Financial Workspace */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT (8 cols): Campaign Allocation Table */}
        <div className="xl:col-span-8 rounded-xl bg-[#164A3A] border border-[#39866A]/40 overflow-hidden">
          <div className="px-5 py-4 border-b border-[#39866A]/40 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">Campaign Allocation Sheet</h3>
              <p className="text-xs text-[#8BAF9A]">Adjust proposed budget inputs to test live financial totals</p>
            </div>
            <span className="font-mono text-[11px] text-[#8BAF9A]">{allocations.length} sample allocations</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#39866A]/40 bg-[#1E5B47] text-[#8BAF9A] font-mono text-[10.5px] uppercase tracking-wider">
                  <th className="py-3 px-4">Campaign</th>
                  <th className="py-3 px-3">Client / Platform</th>
                  <th className="py-3 px-3 text-right">Current Budget</th>
                  <th className="py-3 px-3 text-right">Proposed Budget</th>
                  <th className="py-3 px-3 text-right">Change</th>
                  <th className="py-3 px-3">Evidence Quality</th>
                  <th className="py-3 px-4 text-right">Recommendation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#39866A]/30 text-xs text-[#DCC59B]">
                {allocations.map((alloc) => {
                  const delta = alloc.proposedAllocation - alloc.currentSpend;
                  const pct = alloc.currentSpend > 0 ? ((delta / alloc.currentSpend) * 100).toFixed(1) : '0.0';
                  const overCap = alloc.proposedAllocation > alloc.campaignLimit;
                  const recLabel =
                    alloc.approvalStatus !== 'pending'
                      ? alloc.approvalStatus
                      : alloc.evidenceStatus !== 'verified'
                        ? 'hold'
                        : overCap
                          ? 'reduce'
                          : 'approve';

                  return (
                    <tr key={alloc.id} className="hover:bg-[#1E5B47]/50 transition-colors">
                      <td className="py-3 px-4 min-w-[190px]">
                        <button
                          type="button"
                          onClick={() => navigate(`/app/campaigns/${alloc.campaignId}`)}
                          className="font-semibold text-white hover:text-[#DCC59B] hover:underline text-left cursor-pointer"
                        >
                          {alloc.campaignName}
                        </button>
                        <p className="font-mono text-[10px] text-[#8BAF9A]">
                          {alloc.id} · Cap {formatUsd(alloc.campaignLimit)}
                        </p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p className="font-medium text-white">{alloc.clientName}</p>
                        <p className="text-[11px] text-[#8BAF9A]">{alloc.channel}</p>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#8BAF9A]">
                        {formatUsd(alloc.currentSpend)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <input
                          aria-label={`Proposed budget for ${alloc.campaignName}`}
                          type="number"
                          min={0}
                          step={500}
                          value={alloc.proposedAllocation}
                          onChange={(e) => updateAllocationProposed(alloc.id, Number(e.target.value))}
                          className={`w-28 text-right px-2.5 py-1.5 rounded-lg border font-mono text-xs font-semibold tabular-nums focus:outline-none ${
                            overCap
                              ? 'border-[#B8795C] bg-[#B8795C]/20 text-[#E5987E]'
                              : 'border-[#39866A]/50 bg-[#1E5B47] text-[#DCC59B] focus:border-[#DCC59B]'
                          }`}
                        />
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                          delta > 0 ? 'text-[#8BAF9A]' : delta < 0 ? 'text-[#B8795C]' : 'text-[#8BAF9A]'
                        }`}
                      >
                        {delta > 0 ? '+' : ''}
                        {formatUsd(delta)}
                        <span className="block text-[10px] text-[#8BAF9A]">
                          {delta > 0 ? '+' : ''}
                          {pct}%
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={alloc.evidenceStatus} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <StatusBadge status={recLabel} />
                          <button
                            type="button"
                            onClick={() => decideAllocation(alloc.id, 'approved')}
                            title="Approve allocation"
                            aria-label={`Approve ${alloc.campaignName}`}
                            className="w-7 h-7 rounded border border-[#39866A] text-[#8BAF9A] hover:bg-[#39866A] hover:text-white flex items-center justify-center cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => decideAllocation(alloc.id, 'rejected')}
                            title="Reject allocation"
                            aria-label={`Reject ${alloc.campaignName}`}
                            className="w-7 h-7 rounded border border-[#B8795C]/40 text-[#B8795C] hover:bg-[#B8795C] hover:text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT (4 cols): Distribution Chart + Conflict Analysis Panel */}
        <div className="xl:col-span-4 space-y-5">
          <ChartPanel
            cardBg="bg-[#164A3A]"
            borderColor="border-[#39866A]/40"
            title="Budget Distribution"
            subtitle="Current vs proposed allocation"
            controls={
              <div className="inline-flex rounded-lg bg-[#1E5B47] p-0.5 border border-[#39866A]/40">
                {(['channel', 'client'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDistTab(t)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium capitalize cursor-pointer ${
                      distTab === t ? 'bg-[#39866A] text-white shadow-xs' : 'text-[#8BAF9A]'
                    }`}
                  >
                    By {t}
                  </button>
                ))}
              </div>
            }
          >
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distributionData} margin={{ top: 4, right: 6, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10.5, fill: '#8BAF9A' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 10.5, fill: '#8BAF9A' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#164A3A', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, fontSize: 11, color: '#DCC59B' }}
                    formatter={(val) => formatUsd(Number(val ?? 0))}
                  />
                  <Bar dataKey="current" name="Current" fill="#C2A36D" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="proposed" name="Proposed" fill="#8BAF9A" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartPanel>

          {/* Budget Conflict Analysis Panel */}
          <div className="rounded-xl bg-[#164A3A] border border-[#39866A]/40 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#39866A]/40 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-white">Budget Conflict Analysis</h3>
                <p className="text-xs text-[#8BAF9A]">Cap exposure &amp; trade-off summary</p>
              </div>
              <StatusBadge
                status={conflictingItems.length > 0 ? `${conflictingItems.length} flagged` : 'balanced'}
                kind={conflictingItems.length > 0 ? 'warning' : 'verified'}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#1E5B47]">
                <span className="text-[11px] text-[#8BAF9A] block">Requested Amount</span>
                <span className="font-mono text-sm font-semibold text-white tabular-nums">{formatUsd(summary.proposed)}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#1E5B47]">
                <span className="text-[11px] text-[#8BAF9A] block">Available Amount</span>
                <span className="font-mono text-sm font-semibold text-white tabular-nums">{formatUsd(availableBudget)}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#1E5B47] col-span-2 flex items-center justify-between">
                <span className="text-[11px] text-[#8BAF9A]">Financial Shortfall / Variance</span>
                <span
                  className={`font-mono text-sm font-semibold tabular-nums ${
                    summary.shortfall > 0 ? 'text-[#B8795C]' : 'text-[#8BAF9A]'
                  }`}
                >
                  {summary.shortfall > 0 ? `-${formatUsd(summary.shortfall)} shortfall` : `${formatUsd(summary.unallocated)} reserve`}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#8BAF9A]">
                Conflicting Campaigns ({conflictingItems.length})
              </p>
              {conflictingItems.length === 0 ? (
                <p className="text-xs text-[#8BAF9A]">All proposed budgets sit within campaign limits and evidence checks.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {conflictingItems.slice(0, 4).map((c) => (
                    <li key={c.id} className="flex items-center justify-between py-1 border-b border-[#39866A]/30 last:border-0">
                      <span className="truncate font-medium pr-2 text-white">{c.campaignName}</span>
                      <span className="font-mono text-[#B8795C] shrink-0 tabular-nums">
                        {formatUsd(c.proposedAllocation)} / {formatUsd(c.campaignLimit)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {alternativeRebalance && (
              <div className="pt-2 border-t border-[#39866A]/40 space-y-2.5">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#8BAF9A]">
                    Alternative Allocation
                  </p>
                  <p className="text-xs text-white mt-0.5">
                    Clamp <strong>{alternativeRebalance.campaignName}</strong> to compliant cap{' '}
                    <span className="font-mono font-semibold text-[#DCC59B]">{formatUsd(alternativeRebalance.suggestedAmount)}</span>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateAllocationProposed(alternativeRebalance.allocationId, alternativeRebalance.suggestedAmount)
                  }
                  className="w-full py-2 rounded-lg bg-[#39866A] text-white text-xs font-semibold hover:bg-[#1E5B47] cursor-pointer"
                >
                  Apply Alternative Allocation
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

/* ---------------- BUDGET CONFLICTS (/app/budget-conflicts) ---------------- */

export const BudgetConflictsPage: React.FC = () => {
  const { state, updateAllocationProposed } = useDemoStore();
  const { navigate } = useRouter();

  const conflicts = useMemo(() => {
    const list: Array<{
      id: string;
      severity: 'high' | 'moderate';
      title: string;
      clientName: string;
      detail: string;
      allocationId: string;
      suggestedCap: number;
      requested: number;
    }> = [];

    state.allocations.forEach((a) => {
      if (a.proposedAllocation > a.campaignLimit) {
        list.push({
          id: `CNF-${a.id}`,
          severity: 'high',
          title: `Campaign Ceiling Breach · ${a.campaignName}`,
          clientName: a.clientName,
          detail: `Proposed ${formatUsd(a.proposedAllocation)} exceeds campaign limit of ${formatUsd(a.campaignLimit)} on ${a.channel}.`,
          allocationId: a.id,
          suggestedCap: a.campaignLimit,
          requested: a.proposedAllocation,
        });
      }
      if (a.evidenceStatus !== 'verified' && a.proposedAllocation > a.currentSpend) {
        list.push({
          id: `CNF-EV-${a.id}`,
          severity: 'moderate',
          title: `Unverified Spend Expansion · ${a.campaignName}`,
          clientName: a.clientName,
          detail: `Proposed increase to ${formatUsd(a.proposedAllocation)} while evidence is ${a.evidenceStatus}.`,
          allocationId: a.id,
          suggestedCap: a.currentSpend,
          requested: a.proposedAllocation,
        });
      }
    });

    state.clients.forEach((cl) => {
      const clientAllocs = state.allocations.filter((a) => a.clientId === cl.id);
      const sum = clientAllocs.reduce((s, a) => s + a.proposedAllocation, 0);
      if (sum > cl.monthlyBudget && clientAllocs[0]) {
        list.push({
          id: `CNF-CLI-${cl.id}`,
          severity: 'high',
          title: `Client Monthly Envelope Conflict · ${cl.name}`,
          clientName: cl.name,
          detail: `Combined channel proposals total ${formatUsd(sum)} vs ${formatUsd(cl.monthlyBudget)} monthly authorization.`,
          allocationId: clientAllocs[0].id,
          suggestedCap: Math.max(5000, clientAllocs[0].proposedAllocation - (sum - cl.monthlyBudget)),
          requested: sum,
        });
      }
    });

    return list;
  }, [state.allocations, state.clients]);

  return (
    <div className="space-y-6 text-[#DCC59B]">
      <PageHeader
        eyebrow="Financial Intelligence · Conflict Resolution"
        title={`Budget Conflicts (${conflicts.length})`}
        subtitle="Identify competing channel proposals, campaign ceiling breaches, and unverified expansion requests."
        accentColor="#C2A36D"
        actions={
          <button
            type="button"
            onClick={() => navigate('/app/budget')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#39866A] text-white text-xs font-semibold hover:bg-[#1E5B47] cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Return to Budget Sheet</span>
          </button>
        }
      />

      {conflicts.length === 0 ? (
        <EmptyState
          cardBg="bg-[#164A3A]"
          borderColor="border-[#39866A]/40"
          title="Zero Active Budget Conflicts"
          description="All proposed allocations comply with campaign limits, client envelopes, and evidence requirements."
          actionLabel="Open Budget Intelligence"
          onAction={() => navigate('/app/budget')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {conflicts.map((cnf) => (
            <div key={cnf.id} className="rounded-xl bg-[#164A3A] border border-[#39866A]/40 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#8BAF9A]">
                    {cnf.id} · {cnf.clientName}
                  </span>
                  <StatusBadge status={cnf.severity} kind={cnf.severity === 'high' ? 'critical' : 'warning'} />
                </div>
                <h3 className="text-sm font-semibold text-white">{cnf.title}</h3>
                <p className="text-xs text-[#8BAF9A] leading-relaxed">{cnf.detail}</p>
              </div>
              <div className="pt-3 border-t border-[#39866A]/40 flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-[#8BAF9A]">
                  Compliant cap: <strong className="text-white">{formatUsd(cnf.suggestedCap)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => updateAllocationProposed(cnf.allocationId, cnf.suggestedCap)}
                  className="px-3.5 py-2 rounded-lg bg-[#39866A] text-white text-xs font-semibold hover:bg-[#1E5B47] cursor-pointer"
                >
                  Apply Compliant Cap
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
