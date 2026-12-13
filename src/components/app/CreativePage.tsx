import React, { useMemo, useState } from 'react';
import { Columns2, Film, Image as ImageIcon, Play, Sparkles } from 'lucide-react';
import { useDemoStore, formatUsd } from '../../store/demoStore';
import { DemoCreative } from '../../data/demoDataset';
import { PageHeader } from '../ui/DesignSystem';

export const CreativePage: React.FC = () => {
  const { state } = useDemoStore();
  const [formatFilter, setFormatFilter] = useState<'all' | 'image' | 'video'>('all');
  const [compareIds, setCompareIds] = useState<[string, string]>([
    state.creatives[0]?.id || 'CRT-201',
    state.creatives[1]?.id || 'CRT-202',
  ]);
  const [activeVideoId, setActiveVideoId] = useState<string>(
    state.creatives.find((c) => c.format === 'video')?.id || state.creatives[0]?.id || 'CRT-202'
  );
  const [scrubSec, setScrubSec] = useState<number>(0);

  const creatives = useMemo(() => {
    const scoped =
      state.selectedClientScope === 'all'
        ? state.creatives
        : state.creatives.filter((c) => c.clientId === state.selectedClientScope);
    if (formatFilter === 'all') return scoped;
    return scoped.filter((c) => c.format === formatFilter);
  }, [state.creatives, state.selectedClientScope, formatFilter]);

  const compareA = state.creatives.find((c) => c.id === compareIds[0]) || creatives[0];
  const compareB = state.creatives.find((c) => c.id === compareIds[1]) || creatives[1] || creatives[0];

  const activeVideo = state.creatives.find((c) => c.id === activeVideoId) || creatives.find((c) => c.format === 'video');

  const currentSegment = useMemo(() => {
    if (!activeVideo || activeVideo.segments.length === 0) return null;
    let chosen = activeVideo.segments[0];
    for (const seg of activeVideo.segments) {
      if (scrubSec >= seg.sec) chosen = seg;
    }
    return chosen;
  }, [activeVideo, scrubSec]);

  return (
    <div className="space-y-6 text-[#A99AB8]">
      <PageHeader
        eyebrow="Creative Intelligence · Deep Aubergine, Coral & Apricot"
        title={`Creative Assets (${creatives.length})`}
        subtitle="Variant diagnostics, CTA conversion benchmarking, and timestamped video retention checks (sample segment data)."
        accentColor="#D6A17E"
        actions={
          <div className="flex items-center gap-1 bg-[#40283E] border border-[#89576A]/40 p-1 rounded-lg">
            {(['all', 'image', 'video'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`px-3 py-1 rounded font-mono text-xs uppercase cursor-pointer ${
                  formatFilter === fmt ? 'bg-[#89576A] text-white font-semibold' : 'text-[#A99AB8] hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 rounded-xl bg-[#40283E] border border-[#89576A]/40 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#D6A17E] font-semibold">
                Sample Segment Analysis · Scrubber
              </p>
              <h3 className="text-sm font-semibold text-white">Video Retention &amp; CTA Drop-Off</h3>
            </div>
            <select
              value={activeVideo?.id || ''}
              onChange={(e) => {
                setActiveVideoId(e.target.value);
                setScrubSec(0);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[#89576A]/50 bg-[#613A56] text-xs font-medium text-white cursor-pointer"
            >
              {state.creatives
                .filter((c) => c.format === 'video')
                .map((v) => (
                  <option key={v.id} value={v.id} className="text-[#20272B]">
                    {v.id} · {v.title}
                  </option>
                ))}
            </select>
          </div>

          {activeVideo && activeVideo.analysisStatus === 'insufficient_media_data' ? (
            <div className="rounded-lg bg-[#613A56]/60 border border-[#C27D78]/30 p-6 text-center space-y-1.5">
              <p className="font-mono text-xs uppercase text-[#C27D78] font-semibold">Insufficient Media Data</p>
              <p className="text-xs text-[#A99AB8]">
                Segment telemetry for {activeVideo.title} has not reached minimum impression thresholds.
              </p>
            </div>
          ) : (
            activeVideo && (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#613A56] text-white p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#C27D78] flex items-center justify-center shrink-0">
                      <Play className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{activeVideo.title}</p>
                      <p className="font-mono text-[11px] text-[#D6A17E]">
                        t = {scrubSec}s / {activeVideo.durationSec ?? 30}s · {currentSegment?.label}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-white/75 shrink-0">Sample Segment Data</span>
                </div>

                <div>
                  <input
                    type="range"
                    min={0}
                    max={activeVideo.durationSec ?? 30}
                    step={1}
                    value={scrubSec}
                    onChange={(e) => setScrubSec(Number(e.target.value))}
                    aria-label="Video timestamp scrubber"
                    className="w-full accent-[#C27D78] cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-[#A99AB8] mt-1">
                    {activeVideo.segments.map((seg) => (
                      <button
                        key={seg.sec}
                        type="button"
                        onClick={() => setScrubSec(seg.sec)}
                        className="hover:text-white cursor-pointer"
                      >
                        {seg.sec}s
                      </button>
                    ))}
                  </div>
                </div>

                {currentSegment && (
                  <div className="grid grid-cols-3 gap-3 rounded-lg bg-[#613A56]/60 p-3.5 text-xs text-white">
                    <div>
                      <span className="font-mono text-[10px] text-[#D6A17E] block">RETENTION</span>
                      <span className="font-mono text-base font-semibold tabular-nums">{currentSegment.retentionPct}%</span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-[#D6A17E] block">SEGMENT CTR</span>
                      <span className="font-mono text-base font-semibold tabular-nums">{currentSegment.segmentCtr}%</span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-[#D6A17E] block">NOTE</span>
                      <span className="text-[11px] font-medium block leading-snug">{currentSegment.note}</span>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>

        <div className="xl:col-span-6 rounded-xl bg-[#40283E] border border-[#89576A]/40 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Columns2 className="w-4 h-4 text-[#D6A17E]" />
            <h3 className="text-sm font-semibold text-white">Side-by-Side Variant &amp; CTA Comparison</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { item: compareA, idx: 0 as const },
              { item: compareB, idx: 1 as const },
            ].map(({ item, idx }) => (
              <div key={idx} className="rounded-lg bg-[#613A56]/60 border border-[#89576A]/40 p-3.5 space-y-3">
                <select
                  value={item?.id || ''}
                  onChange={(e) => {
                    const next: [string, string] = [...compareIds] as [string, string];
                    next[idx] = e.target.value;
                    setCompareIds(next);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#40283E] border border-[#89576A]/40 text-xs font-semibold text-white cursor-pointer"
                >
                  {state.creatives.map((c) => (
                    <option key={c.id} value={c.id} className="text-[#20272B]">
                      {c.id} · {c.title}
                    </option>
                  ))}
                </select>
                {item && (
                  <>
                    <CreativeThumbnail creative={item} />
                    <div className="grid grid-cols-2 gap-2 font-mono text-xs pt-1 text-white">
                      <div><span className="text-[10px] text-[#A99AB8] block">CTR</span><span className="font-semibold">{item.ctr}%</span></div>
                      <div><span className="text-[10px] text-[#A99AB8] block">CTA CONV</span><span className="font-semibold">{item.ctaRate}%</span></div>
                      <div><span className="text-[10px] text-[#A99AB8] block">CTA LABEL</span><span className="font-sans font-semibold text-[#D6A17E]">{item.ctaLabel}</span></div>
                      <div><span className="text-[10px] text-[#A99AB8] block">SPEND</span><span className="font-semibold">{formatUsd(item.spend)}</span></div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {creatives.map((cr) => (
          <div
            key={cr.id}
            className="rounded-xl bg-[#40283E] border border-[#89576A]/40 p-4 flex flex-col justify-between gap-3 text-white"
          >
            <div className="space-y-2.5">
              <CreativeThumbnail creative={cr} />
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] text-[#D6A17E]">
                  <span>{cr.id} · {cr.variant}</span>
                  <span className="uppercase">{cr.format}</span>
                </div>
                <h4 className="text-sm font-semibold mt-0.5 text-white">{cr.title}</h4>
                <p className="text-[11px] text-[#A99AB8]">{cr.clientName} · {cr.channel}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-[#89576A]/40 flex items-center justify-between font-mono text-xs">
              <span>CTR {cr.ctr}%</span>
              <span className="text-[#D6A17E] font-semibold">{cr.ctaLabel}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CreativeThumbnail: React.FC<{ creative: DemoCreative }> = ({ creative }) => (
  <div
    className="relative rounded-lg overflow-hidden aspect-[16/10] p-3.5 flex flex-col justify-between text-white"
    style={{
      background: `linear-gradient(135deg, ${creative.thumbAccent} 0%, #40283E 78%, ${creative.thumbSecondary} 145%)`,
    }}
  >
    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider opacity-85">
      <span className="inline-flex items-center gap-1">
        {creative.format === 'video' ? <Film className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
        <span>{creative.format}</span>
      </span>
      <span>{creative.channel}</span>
    </div>
    <div className="space-y-1">
      <p className="font-serif text-sm leading-snug line-clamp-2">{creative.headline}</p>
      <span className="inline-flex items-center gap-1 text-[10px] font-mono bg-white/15 px-2 py-0.5 rounded">
        <Sparkles className="w-2.5 h-2.5" />
        <span>{creative.ctaLabel}</span>
      </span>
    </div>
  </div>
);
