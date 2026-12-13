import React, { useMemo, useState } from 'react';
import { FlaskConical, Plus, X } from 'lucide-react';
import { useDemoStore, formatUsd } from '../../store/demoStore';
import { DemoExperiment } from '../../data/demoDataset';
import { EmptyState, PageHeader, StatusBadge } from '../ui/DesignSystem';

export const ExperimentsPage: React.FC = () => {
  const { state, createExperiment, updateExperimentStatus } = useDemoStore();
  const [statusTab, setStatusTab] = useState<'all' | DemoExperiment['status']>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [campaignId, setCampaignId] = useState(state.campaigns[0]?.id || 'CMP-101');
  const [hypothesis, setHypothesis] = useState('');
  const [primaryMetric, setPrimaryMetric] = useState('Net CPA ($)');
  const [secondaryMetric, setSecondaryMetric] = useState('Refund Rate (%)');
  const [budget, setBudget] = useState(8500);
  const [durationDays, setDurationDays] = useState(21);

  const experiments = useMemo(() => {
    const scoped =
      state.selectedClientScope === 'all'
        ? state.experiments
        : state.experiments.filter((e) => e.clientId === state.selectedClientScope);
    if (statusTab === 'all') return scoped;
    return scoped.filter((e) => e.status === statusTab);
  }, [state.experiments, state.selectedClientScope, statusTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !hypothesis.trim()) return;
    createExperiment({
      title: title.trim(),
      campaignId,
      hypothesis: hypothesis.trim(),
      primaryMetric,
      secondaryMetric,
      budget,
      durationDays,
    });
    setTitle('');
    setHypothesis('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 text-[#A394BD]">
      <PageHeader
        eyebrow="Experiment Lab · Midnight Indigo, Violet & Cyan"
        title={`Experiment Lab (${experiments.length})`}
        subtitle="Controlled A/B hypotheses paired with secondary guardrail checks and strict statistical honesty."
        accentColor="#83AEB5"
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#484575] border border-[#856EAA]/40 text-white text-xs font-semibold hover:bg-[#856EAA] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Demo Experiment</span>
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5 bg-[#292C54] border border-[#856EAA]/40 p-1 rounded-lg w-fit">
        {(['all', 'planned', 'active', 'completed', 'inconclusive'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusTab(tab)}
            className={`px-3.5 py-1.5 rounded font-mono text-xs uppercase cursor-pointer transition-colors ${
              statusTab === tab ? 'bg-[#856EAA] text-white font-semibold' : 'text-[#A394BD] hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {experiments.length === 0 ? (
        <EmptyState
          cardBg="bg-[#292C54]"
          borderColor="border-[#856EAA]/40"
          title="No experiments in this tab"
          description="Switch status tabs or create a new demo experiment proposal."
          actionLabel="View All Experiments"
          onAction={() => setStatusTab('all')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {experiments.map((exp) => (
            <div key={exp.id} className="rounded-xl bg-[#292C54] border border-[#856EAA]/40 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] text-[#83AEB5] font-semibold">
                    {exp.id} · {exp.campaignName} ({exp.campaignId})
                  </p>
                  <h3 className="text-base font-semibold text-white mt-0.5">{exp.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={exp.status} />
                  <select
                    aria-label={`Status for ${exp.title}`}
                    value={exp.status}
                    onChange={(e) => updateExperimentStatus(exp.id, e.target.value as DemoExperiment['status'])}
                    className="px-2 py-1 rounded border border-[#856EAA]/40 bg-[#484575] font-mono text-[10.5px] text-white uppercase cursor-pointer"
                  >
                    <option value="planned" className="text-[#20272B]">Planned</option>
                    <option value="active" className="text-[#20272B]">Active</option>
                    <option value="completed" className="text-[#20272B]">Completed</option>
                    <option value="inconclusive" className="text-[#20272B]">Inconclusive</option>
                  </select>
                </div>
              </div>

              <p className="text-xs text-[#A394BD] leading-relaxed">{exp.hypothesis}</p>

              <div className="grid grid-cols-3 gap-2 font-mono text-xs bg-[#484575] rounded-lg p-3 text-white">
                <div>
                  <span className="text-[10px] text-[#83AEB5] block">PRIMARY</span>
                  <span className="font-semibold">{exp.primaryMetric}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#83AEB5] block">GUARDRAIL</span>
                  <span className="font-semibold">{exp.secondaryMetric}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#83AEB5] block">BUDGET / DAYS</span>
                  <span className="font-semibold tabular-nums text-[#83AEB5]">
                    {formatUsd(exp.budget)} · {exp.durationDays}d
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {exp.arms.map((arm) => {
                  const convRate = arm.sampleSize > 0 ? ((arm.conversions / arm.sampleSize) * 100).toFixed(2) : '—';
                  return (
                    <div key={arm.name} className="rounded-lg bg-[#484575]/60 border border-[#8296C2]/40 p-3 space-y-1">
                      <p className="text-xs font-semibold text-white">{arm.name}</p>
                      <p className="font-mono text-xs text-[#83AEB5] tabular-nums">
                        n = {arm.sampleSize.toLocaleString()} · Conv = {arm.conversions} ({convRate}%)
                      </p>
                      <p className="font-mono text-[11px] text-[#A394BD] tabular-nums">
                        Secondary: {arm.sampleSize > 0 ? `${arm.secondaryValue}%` : '—'}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div
                className={`rounded-lg p-3 text-xs leading-relaxed border ${
                  exp.significanceSupported
                    ? 'bg-[#484575] border-[#83AEB5]/40 text-white'
                    : 'bg-[#484575]/40 border-[#856EAA]/30 text-[#A394BD]'
                }`}
              >
                <span className="font-mono text-[10px] uppercase font-semibold block mb-0.5 text-[#83AEB5]">
                  {exp.significanceSupported ? 'Verified Sample Verdict' : 'Honest Statistical Note (Significance Unsupported)'}
                </span>
                {exp.statisticalNote}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <div className="w-full max-w-lg rounded-xl bg-[#292C54] border border-[#856EAA]/40 p-6 space-y-4 shadow-2xl text-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#856EAA]/40 pb-3">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-[#83AEB5]" />
                <h3 className="text-sm font-semibold">Create Demo Experiment</h3>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer text-[#A394BD] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">Experiment Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="UGC Proof Opening vs Product Demo Hook"
                  className="w-full px-3 py-2 rounded-lg border border-[#856EAA]/40 bg-[#484575] text-white placeholder-[#A394BD]"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Target Campaign</label>
                <select
                  value={campaignId}
                  onChange={(e) => setCampaignId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#856EAA]/40 bg-[#484575] text-white"
                >
                  {state.campaigns.map((c) => (
                    <option key={c.id} value={c.id} className="text-[#20272B]">
                      {c.id} · {c.name} ({c.clientName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Hypothesis</label>
                <textarea
                  required
                  rows={2}
                  value={hypothesis}
                  onChange={(e) => setHypothesis(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#856EAA]/40 bg-[#484575] text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Primary Metric</label>
                  <input type="text" value={primaryMetric} onChange={(e) => setPrimaryMetric(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#856EAA]/40 bg-[#484575] text-white" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Secondary Guardrail</label>
                  <input type="text" value={secondaryMetric} onChange={(e) => setSecondaryMetric(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#856EAA]/40 bg-[#484575] text-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Test Budget ($)</label>
                  <input type="number" min={1000} step={500} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#856EAA]/40 bg-[#484575] text-white font-mono" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Duration (Days)</label>
                  <input type="number" min={7} max={90} value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#856EAA]/40 bg-[#484575] text-white font-mono" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-[#856EAA]/40 cursor-pointer text-[#A394BD]">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#856EAA] text-white font-semibold cursor-pointer">Save Experiment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
