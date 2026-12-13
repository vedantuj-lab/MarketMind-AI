import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useDemoStore, formatUsd } from '../../store/demoStore';
import { PageHeader, StatusBadge } from '../ui/DesignSystem';

export const SimulatorPage: React.FC = () => {
  const { state, updateAllocationProposed } = useDemoStore();
  const [selectedCampaignId, setSelectedCampaignId] = useState(state.campaigns[0]?.id || 'CMP-101');
  const [spendShiftPct, setSpendShiftPct] = useState<number>(15);
  const [cpaSensitivityPct, setCpaSensitivityPct] = useState<number>(6);
  const [simulatedSecondaryRate, setSimulatedSecondaryRate] = useState<number>(2.1);
  const [simulateStaleEvidence, setSimulateStaleEvidence] = useState<boolean>(false);

  const campaign = state.campaigns.find((c) => c.id === selectedCampaignId) || state.campaigns[0];
  const matchingAlloc = state.allocations.find((a) => a.campaignId === campaign.id);

  const presets = [
    { label: 'Scale Winner (+25%)', shift: 25, cpaDelta: 4, sec: 1.8, stale: false },
    { label: 'Conservative Trim (-20%)', shift: -20, cpaDelta: -5, sec: 1.6, stale: false },
    { label: 'Refund Spike Stress', shift: 15, cpaDelta: 8, sec: 4.9, stale: false },
    { label: 'Stale Attribution Feed', shift: 20, cpaDelta: 0, sec: 1.9, stale: true },
  ];

  const simulation = useMemo(() => {
    const projectedSpend = Math.round(campaign.spend * (1 + spendShiftPct / 100));
    const baseCpa = campaign.cpa ?? campaign.cpaTarget;
    const projectedCpa = Number((baseCpa * (1 + cpaSensitivityPct / 100)).toFixed(2));
    const projectedConversions = projectedCpa > 0 ? Math.round(projectedSpend / projectedCpa) : 0;
    const avgOrder = campaign.revenue && campaign.conversions ? campaign.revenue / Math.max(1, campaign.conversions) : 145;
    const projectedRevenue = Math.round(projectedConversions * avgOrder);
    const projectedRoas = projectedSpend > 0 ? Number((projectedRevenue / projectedSpend).toFixed(2)) : 0;

    const violations: string[] = [];
    if (projectedSpend > campaign.budgetCap) {
      violations.push(`Exceeds campaign cap (${formatUsd(projectedSpend)} vs ${formatUsd(campaign.budgetCap)})`);
    }
    if (projectedCpa > campaign.cpaTarget) {
      violations.push(`Projected CPA ($${projectedCpa}) misses target ($${campaign.cpaTarget})`);
    }
    if (simulatedSecondaryRate > campaign.secondaryLimit) {
      violations.push(`${campaign.secondaryMetricName} (${simulatedSecondaryRate}%) breaches limit (${campaign.secondaryLimit}%)`);
    }
    const evidenceBroken = simulateStaleEvidence || campaign.evidenceStatus !== 'verified';
    if (evidenceBroken) {
      violations.push('Evidence gate incomplete or stale — expansion blocked');
    }

    let recommendation: 'approve' | 'hold' | 'reduce' = 'approve';
    if (evidenceBroken) recommendation = 'hold';
    if (simulatedSecondaryRate > campaign.secondaryLimit || projectedCpa > campaign.cpaTarget * 1.12) {
      recommendation = 'reduce';
    } else if (violations.length > 0 && recommendation === 'approve') {
      recommendation = 'hold';
    }

    return {
      projectedSpend,
      projectedCpa,
      projectedConversions,
      projectedRevenue,
      projectedRoas,
      violations,
      recommendation,
    };
  }, [campaign, spendShiftPct, cpaSensitivityPct, simulatedSecondaryRate, simulateStaleEvidence]);

  return (
    <div className="space-y-6 text-[#AAB2B0]">
      <PageHeader
        eyebrow="Decision Simulator · Midnight Graphite & Deep Petrol"
        title="Decision Simulator"
        subtitle="Stress-test budget shifts against CPA sensitivity, secondary guardrails, and evidence freshness rules."
        accentColor="#D9BD91"
        actions={
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setSpendShiftPct(p.shift);
                  setCpaSensitivityPct(p.cpaDelta);
                  setSimulatedSecondaryRate(p.sec);
                  setSimulateStaleEvidence(p.stale);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#173E3A] border border-[#558A78]/40 hover:border-[#D9BD91] text-xs font-medium text-white cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 rounded-xl bg-[#20262B] text-[#F6F3ED] border border-white/12 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#D9BD91]" />
              <h3 className="text-sm font-semibold text-white">Scenario Parameters</h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setSpendShiftPct(0);
                setCpaSensitivityPct(0);
                setSimulatedSecondaryRate(campaign.secondaryValue ?? 2.0);
                setSimulateStaleEvidence(false);
              }}
              className="inline-flex items-center gap-1 text-xs text-[#D9BD91] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div>
            <label className="block font-mono text-[10.5px] uppercase text-[#D9BD91] mb-1.5">Target Campaign</label>
            <select
              value={campaign.id}
              onChange={(e) => {
                const next = state.campaigns.find((c) => c.id === e.target.value);
                setSelectedCampaignId(e.target.value);
                if (next?.secondaryValue !== null && next?.secondaryValue !== undefined) {
                  setSimulatedSecondaryRate(next.secondaryValue);
                }
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#173E3A] border border-white/15 text-xs text-white cursor-pointer"
            >
              {state.campaigns.map((c) => (
                <option key={c.id} value={c.id} className="text-[#20272B]">{c.id} · {c.name} ({c.clientName})</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[#AAB2B0]">Spend Adjustment</span>
              <span className="text-[#D9BD91] font-semibold">
                {spendShiftPct > 0 ? `+${spendShiftPct}%` : `${spendShiftPct}%`} ({formatUsd(simulation.projectedSpend)})
              </span>
            </div>
            <input type="range" min={-50} max={60} step={5} value={spendShiftPct} onChange={(e) => setSpendShiftPct(Number(e.target.value))} className="w-full accent-[#D9BD91] cursor-pointer" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[#AAB2B0]">Marginal CPA Elasticity</span>
              <span className="text-[#D9BD91] font-semibold">
                {cpaSensitivityPct > 0 ? `+${cpaSensitivityPct}%` : `${cpaSensitivityPct}%`} (${simulation.projectedCpa})
              </span>
            </div>
            <input type="range" min={-20} max={40} step={2} value={cpaSensitivityPct} onChange={(e) => setCpaSensitivityPct(Number(e.target.value))} className="w-full accent-[#558A78] cursor-pointer" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[#AAB2B0]">{campaign.secondaryMetricName}</span>
              <span className="text-[#D9BD91] font-semibold">{simulatedSecondaryRate}% (Limit {campaign.secondaryLimit}%)</span>
            </div>
            <input type="range" min={0.5} max={8} step={0.1} value={simulatedSecondaryRate} onChange={(e) => setSimulatedSecondaryRate(Number(e.target.value))} className="w-full accent-[#B8795C] cursor-pointer" />
          </div>

          <label className="flex items-center justify-between p-3 rounded-lg bg-[#173E3A] border border-white/10 cursor-pointer text-xs text-white">
            <span>Simulate Stale Evidence Feed</span>
            <input type="checkbox" checked={simulateStaleEvidence} onChange={(e) => setSimulateStaleEvidence(e.target.checked)} className="w-4 h-4 accent-[#D9BD91]" />
          </label>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#173E3A] border border-[#D9BD91]/35 p-6 space-y-5 text-[#F6F3ED]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#D9BD91]">Simulated Outcome</p>
              <h3 className="font-serif text-2xl text-white">{campaign.name}</h3>
            </div>
            <StatusBadge status={`Verdict: ${simulation.recommendation}`} kind={simulation.recommendation === 'approve' ? 'approved' : simulation.recommendation === 'hold' ? 'pending' : 'rejected'} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
            <div className="p-3.5 rounded-lg bg-[#20262B]">
              <span className="text-[10px] text-[#AAB2B0] block">PROJECTED SPEND</span>
              <span className="text-lg font-semibold tabular-nums text-white">{formatUsd(simulation.projectedSpend)}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-[#20262B]">
              <span className="text-[10px] text-[#AAB2B0] block">PROJECTED REVENUE</span>
              <span className="text-lg font-semibold tabular-nums text-[#558A78]">{formatUsd(simulation.projectedRevenue)}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-[#20262B]">
              <span className="text-[10px] text-[#AAB2B0] block">CONVERSIONS</span>
              <span className="text-lg font-semibold tabular-nums text-white">{simulation.projectedConversions}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-[#20262B]">
              <span className="text-[10px] text-[#AAB2B0] block">SIMULATED ROAS</span>
              <span className="text-lg font-semibold tabular-nums text-[#D9BD91]">{simulation.projectedRoas}x</span>
            </div>
          </div>

          <div className="rounded-lg bg-[#20262B]/80 border border-white/10 p-4 space-y-2.5">
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#D9BD91]">Decision Reversal &amp; Guardrail Audit</p>
            {simulation.violations.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-[#558A78] font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>All financial limits, secondary constraints, and evidence gates pass under this scenario.</span>
              </div>
            ) : (
              <ul className="space-y-1.5">
                {simulation.violations.map((v) => (
                  <li key={v} className="flex items-center gap-2 text-xs text-[#E5987E] font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {matchingAlloc && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-white/10">
              <span className="text-xs text-[#AAB2B0]">
                Apply simulated budget ({formatUsd(simulation.projectedSpend)}) to Budget Intelligence?
              </span>
              <button
                type="button"
                onClick={() => updateAllocationProposed(matchingAlloc.id, simulation.projectedSpend)}
                className="px-4 py-2 rounded-lg bg-[#D9BD91] text-[#20272B] text-xs font-semibold hover:bg-[#E5CB9F] cursor-pointer"
              >
                Push to Budget Sheet ({matchingAlloc.id})
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
