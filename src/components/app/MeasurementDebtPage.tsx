import React, { useMemo, useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Plus, ShieldAlert, X } from 'lucide-react';
import { useDemoStore, formatUsd } from '../../store/demoStore';
import { useRouter } from '../../lib/router';
import { DemoMeasurementIssue } from '../../data/demoDataset';
import { EmptyState, PageHeader, StatusBadge } from '../ui/DesignSystem';

export const MeasurementDebtPage: React.FC = () => {
  const { state, createIssue, updateIssue, addIssueNote } = useDemoStore();
  const { navigate } = useRouter();

  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'investigating' | 'resolved'>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [campaignId, setCampaignId] = useState(state.campaigns[0]?.id || 'CMP-101');
  const [category, setCategory] = useState<DemoMeasurementIssue['category']>('Missing Report');
  const [severity, setSeverity] = useState<DemoMeasurementIssue['severity']>('high');
  const [owner, setOwner] = useState('Data Engineering');
  const [financialExposure, setFinancialExposure] = useState(12500);
  const [description, setDescription] = useState('');

  const issues = useMemo(() => {
    const scoped =
      state.selectedClientScope === 'all'
        ? state.issues
        : state.issues.filter((i) => i.clientId === state.selectedClientScope);
    if (statusFilter === 'all') return scoped;
    return scoped.filter((i) => i.status === statusFilter);
  }, [state.issues, state.selectedClientScope, statusFilter]);

  const activeExposure = issues
    .filter((i) => i.status !== 'resolved')
    .reduce((acc, i) => acc + i.financialExposure, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const camp = state.campaigns.find((c) => c.id === campaignId) || state.campaigns[0];
    createIssue({
      campaignId: camp.id,
      campaignName: camp.name,
      clientId: camp.clientId,
      category,
      title: title.trim(),
      description: description.trim(),
      severity,
      owner,
      financialExposure,
      status: 'open',
    });
    setTitle('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 text-[#C5A486]">
      <PageHeader
        eyebrow="Measurement Debt · Burnt Sienna, Terracotta & Amber"
        title={`Measurement Debt (${issues.length})`}
        subtitle={`Exposed unverified capital: ${formatUsd(activeExposure)}. Quarantine broken attribution before scaling spend.`}
        accentColor="#C69B55"
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#8F4935] border border-[#B6654C]/40 text-white text-xs font-semibold hover:bg-[#B6654C] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Open Measurement Issue</span>
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5 bg-[#8F4935]/60 border border-[#B6654C]/40 p-1 rounded-lg w-fit">
        {(['all', 'open', 'investigating', 'resolved'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded font-mono text-xs uppercase cursor-pointer transition-colors ${
              statusFilter === st ? 'bg-[#B6654C] text-white font-semibold' : 'text-[#C5A486] hover:text-white'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {issues.length === 0 ? (
        <EmptyState
          cardBg="bg-[#8F4935]/80"
          borderColor="border-[#B6654C]/40"
          title="No measurement issues in this status"
          description="Switch status filters or open a new telemetry investigation."
          actionLabel="View All Issues"
          onAction={() => setStatusFilter('all')}
        />
      ) : (
        <div className="space-y-4">
          {issues.map((iss) => (
            <div key={iss.id} className="rounded-xl bg-[#8F4935]/80 border border-[#B6654C]/40 p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#C69B55]">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span className="font-semibold">{iss.id}</span>
                    <span>·</span>
                    <span>{iss.category}</span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => navigate(`/app/campaigns/${iss.campaignId}`)}
                      className="underline hover:text-white cursor-pointer"
                    >
                      {iss.campaignName}
                    </button>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{iss.title}</h3>
                  <p className="text-xs text-[#C5A486] leading-relaxed max-w-3xl">{iss.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="px-3 py-1.5 rounded-lg bg-[#514038] font-mono text-xs border border-[#A34F3E]/40">
                    Exposure: <strong className="text-[#C69B55]">{formatUsd(iss.financialExposure)}</strong>
                  </div>
                  <StatusBadge status={iss.severity} />
                  <select
                    aria-label="Issue severity"
                    value={iss.severity}
                    onChange={(e) => updateIssue(iss.id, { severity: e.target.value as DemoMeasurementIssue['severity'] })}
                    className="px-2.5 py-1.5 rounded-lg border border-[#B6654C]/40 bg-[#514038] font-mono text-[11px] text-white uppercase cursor-pointer"
                  >
                    <option value="critical" className="text-[#20272B]">Critical</option>
                    <option value="high" className="text-[#20272B]">High</option>
                    <option value="moderate" className="text-[#20272B]">Moderate</option>
                    <option value="low" className="text-[#20272B]">Low</option>
                  </select>
                  <select
                    aria-label="Issue owner"
                    value={iss.owner}
                    onChange={(e) => updateIssue(iss.id, { owner: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-xs text-white cursor-pointer"
                  >
                    <option value="Data Engineering" className="text-[#20272B]">Data Engineering</option>
                    <option value="Elena Vance" className="text-[#20272B]">Elena Vance</option>
                    <option value="Marcus Thorne" className="text-[#20272B]">Marcus Thorne</option>
                    <option value="Analytics Ops" className="text-[#20272B]">Analytics Ops</option>
                  </select>
                  {iss.status !== 'resolved' ? (
                    <button
                      type="button"
                      onClick={() => updateIssue(iss.id, { status: 'resolved' })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#B6654C] text-white text-xs font-semibold hover:bg-[#8F4935] cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Resolve</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => updateIssue(iss.id, { status: 'investigating' })}
                      className="px-3 py-1.5 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-white text-xs font-semibold cursor-pointer"
                    >
                      Reopen
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#B6654C]/40 space-y-2">
                {iss.notes.map((n, idx) => (
                  <div key={idx} className="text-xs bg-[#514038] rounded-lg px-3 py-2 flex items-center justify-between gap-2 border border-[#A34F3E]/30">
                    <span className="text-white">
                      <strong className="text-[#C69B55]">{n.author}:</strong> {n.text}
                    </span>
                    <span className="font-mono text-[10px] text-[#C5A486] shrink-0">{n.date}</span>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteDrafts[iss.id] || ''}
                    onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [iss.id]: e.target.value }))}
                    placeholder="Add investigation note..."
                    className="flex-1 px-3 py-2 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-xs text-white placeholder-[#C5A486]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addIssueNote(iss.id, noteDrafts[iss.id] || '');
                      setNoteDrafts((prev) => ({ ...prev, [iss.id]: '' }));
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#B6654C] text-white text-xs font-semibold hover:bg-[#8F4935] cursor-pointer shrink-0"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    <span>Add Note</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <div className="w-full max-w-lg rounded-xl bg-[#8F4935] border border-[#B6654C]/50 p-6 space-y-4 shadow-2xl text-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#B6654C]/40 pb-3">
              <h3 className="text-sm font-semibold">Open Measurement Debt Issue</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer text-[#C5A486] hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Issue Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Campaign</label>
                  <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-white">
                    {state.campaigns.map((c) => (<option key={c.id} value={c.id} className="text-[#20272B]">{c.id} · {c.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as DemoMeasurementIssue['category'])} className="w-full px-3 py-2 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-white">
                    <option value="Missing Report" className="text-[#20272B]">Missing Report</option>
                    <option value="Delayed Report" className="text-[#20272B]">Delayed Report</option>
                    <option value="Incomplete Reporting Window" className="text-[#20272B]">Incomplete Reporting Window</option>
                    <option value="Conflicting Metrics" className="text-[#20272B]">Conflicting Metrics</option>
                    <option value="Unverified Source" className="text-[#20272B]">Unverified Source</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Severity</label>
                  <select value={severity} onChange={(e) => setSeverity(e.target.value as DemoMeasurementIssue['severity'])} className="w-full px-3 py-2 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-white">
                    <option value="critical" className="text-[#20272B]">Critical</option>
                    <option value="high" className="text-[#20272B]">High</option>
                    <option value="moderate" className="text-[#20272B]">Moderate</option>
                    <option value="low" className="text-[#20272B]">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Owner</label>
                  <input type="text" value={owner} onChange={(e) => setOwner(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-white" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Exposure ($)</label>
                  <input type="number" min={0} step={500} value={financialExposure} onChange={(e) => setFinancialExposure(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-white font-mono" />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Description</label>
                <textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#B6654C]/40 bg-[#514038] text-white" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-[#B6654C]/40 text-[#C5A486] cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#B6654C] text-white font-semibold cursor-pointer">Create Issue</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
