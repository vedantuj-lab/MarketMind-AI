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
    <div className="space-y-6 text-[#20272B]">
      <PageHeader
        eyebrow="Measurement Debt · Sand, Terracotta & Charcoal"
        title={`Measurement Debt (${issues.length})`}
        subtitle={`Exposed unverified capital: ${formatUsd(activeExposure)}. Quarantine broken attribution before scaling spend.`}
        accentColor="#C47D65"
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#C47D65] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Open Measurement Issue</span>
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5 bg-white border border-[#E2E1DA] p-1 rounded-lg w-fit">
        {(['all', 'open', 'investigating', 'resolved'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded font-mono text-xs uppercase cursor-pointer ${
              statusFilter === st ? 'bg-[#C47D65] text-white font-semibold' : 'text-[#747C7D] hover:text-[#20272B]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {issues.length === 0 ? (
        <EmptyState
          title="No measurement issues in this status"
          description="Switch status filters or open a new telemetry investigation."
          actionLabel="View All Issues"
          onAction={() => setStatusFilter('all')}
        />
      ) : (
        <div className="space-y-4">
          {issues.map((iss) => (
            <div key={iss.id} className="rounded-xl bg-white border border-[#E2E1DA] p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#C47D65]">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span className="font-semibold">{iss.id}</span>
                    <span>·</span>
                    <span>{iss.category}</span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => navigate(`/app/campaigns/${iss.campaignId}`)}
                      className="underline hover:text-[#20272B] cursor-pointer"
                    >
                      {iss.campaignName}
                    </button>
                  </div>
                  <h3 className="text-sm font-semibold text-[#20272B]">{iss.title}</h3>
                  <p className="text-xs text-[#747C7D] leading-relaxed max-w-3xl">{iss.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="px-3 py-1.5 rounded-lg bg-[#F6F1EA] font-mono text-xs">
                    Exposure: <strong className="text-[#9C4E35]">{formatUsd(iss.financialExposure)}</strong>
                  </div>
                  <StatusBadge status={iss.severity} />
                  <select
                    aria-label="Issue severity"
                    value={iss.severity}
                    onChange={(e) => updateIssue(iss.id, { severity: e.target.value as DemoMeasurementIssue['severity'] })}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E1DA] bg-white font-mono text-[11px] uppercase cursor-pointer"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="moderate">Moderate</option>
                    <option value="low">Low</option>
                  </select>
                  <select
                    aria-label="Issue owner"
                    value={iss.owner}
                    onChange={(e) => updateIssue(iss.id, { owner: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E1DA] bg-white text-xs cursor-pointer"
                  >
                    <option value="Data Engineering">Data Engineering</option>
                    <option value="Elena Vance">Elena Vance</option>
                    <option value="Marcus Thorne">Marcus Thorne</option>
                    <option value="Analytics Ops">Analytics Ops</option>
                  </select>
                  {iss.status !== 'resolved' ? (
                    <button
                      type="button"
                      onClick={() => updateIssue(iss.id, { status: 'resolved' })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#356C5B] text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Resolve</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => updateIssue(iss.id, { status: 'investigating' })}
                      className="px-3 py-1.5 rounded-lg border border-[#E2E1DA] text-[#20272B] text-xs font-semibold cursor-pointer"
                    >
                      Reopen
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E1DA] space-y-2">
                {iss.notes.map((n, idx) => (
                  <div key={idx} className="text-xs bg-[#F6F1EA] rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                    <span>
                      <strong className="text-[#9C4E35]">{n.author}:</strong> {n.text}
                    </span>
                    <span className="font-mono text-[10px] text-[#747C7D] shrink-0">{n.date}</span>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteDrafts[iss.id] || ''}
                    onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [iss.id]: e.target.value }))}
                    placeholder="Add investigation note..."
                    className="flex-1 px-3 py-2 rounded-lg border border-[#E2E1DA] bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addIssueNote(iss.id, noteDrafts[iss.id] || '');
                      setNoteDrafts((prev) => ({ ...prev, [iss.id]: '' }));
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#C47D65] cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-[#20272B]/40 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <div className="w-full max-w-lg rounded-xl bg-white border border-[#E2E1DA] p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#E2E1DA] pb-3">
              <h3 className="text-sm font-semibold">Open Measurement Debt Issue</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Issue Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Campaign</label>
                  <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]">
                    {state.campaigns.map((c) => (<option key={c.id} value={c.id}>{c.id} · {c.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as DemoMeasurementIssue['category'])} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]">
                    <option value="Missing Report">Missing Report</option>
                    <option value="Delayed Report">Delayed Report</option>
                    <option value="Incomplete Reporting Window">Incomplete Reporting Window</option>
                    <option value="Conflicting Metrics">Conflicting Metrics</option>
                    <option value="Unverified Source">Unverified Source</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Severity</label>
                  <select value={severity} onChange={(e) => setSeverity(e.target.value as DemoMeasurementIssue['severity'])} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]">
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="moderate">Moderate</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Owner</label>
                  <input type="text" value={owner} onChange={(e) => setOwner(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Exposure ($)</label>
                  <input type="number" min={0} step={500} value={financialExposure} onChange={(e) => setFinancialExposure(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA] font-mono" />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Description</label>
                <textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2E1DA]" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-[#E2E1DA] cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#C47D65] text-white font-semibold cursor-pointer">Create Issue</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
