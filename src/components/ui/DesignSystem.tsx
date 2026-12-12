import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Clock, Minus, X } from 'lucide-react';

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  accentColor?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  accentColor = '#356C5B',
  actions,
}) => (
  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E2E1DA]">
    <div className="space-y-1 max-w-3xl">
      {eyebrow && (
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] font-medium" style={{ color: accentColor }}>
          {eyebrow}
        </p>
      )}
      <h2 className="font-serif text-[28px] sm:text-[34px] leading-[1.12] tracking-[-0.015em] text-[#20272B]">
        {title}
      </h2>
      <p className="text-sm text-[#747C7D] leading-relaxed">{subtitle}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export interface MetricCardProps {
  label: string;
  value: string;
  deltaText: string;
  deltaTone?: 'positive' | 'negative' | 'neutral';
  statusLabel: string;
  statusTone?: 'ok' | 'warn' | 'risk' | 'neutral';
  sparkline?: number[];
  strokeColor?: string;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  deltaText,
  deltaTone = 'neutral',
  statusLabel,
  statusTone = 'neutral',
  sparkline = [40, 44, 42, 48, 46, 52, 55],
  strokeColor = '#356C5B',
  onClick,
}) => {
  const min = Math.min(...sparkline);
  const max = Math.max(...sparkline);
  const span = Math.max(1, max - min);
  const pts = sparkline
    .map((v, i) => {
      const x = (i / Math.max(1, sparkline.length - 1)) * 64;
      const y = 20 - ((v - min) / span) * 16;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const deltaColor =
    deltaTone === 'positive'
      ? 'text-[#356C5B]'
      : deltaTone === 'negative'
        ? 'text-[#C47D65]'
        : 'text-[#747C7D]';

  const statusTextColor =
    statusTone === 'ok'
      ? 'text-[#356C5B]'
      : statusTone === 'warn'
        ? 'text-[#9B7A43]'
        : statusTone === 'risk'
          ? 'text-[#B5593E]'
          : 'text-[#747C7D]';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`text-left w-full rounded-xl bg-white border border-[#E2E1DA] p-4 flex flex-col justify-between gap-3 transition-colors ${
        onClick ? 'hover:border-[#20272B]/35 cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[#747C7D] leading-snug">{label}</span>
        <span className={`font-mono text-[10px] font-medium whitespace-nowrap ${statusTextColor}`}>{statusLabel}</span>
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-2xl font-semibold text-[#20272B] tabular-nums tracking-tight truncate">
            {value}
          </p>
          <p className={`text-[11px] font-medium mt-0.5 tabular-nums truncate ${deltaColor}`}>{deltaText}</p>
        </div>

        <svg width="64" height="24" viewBox="0 0 64 24" className="shrink-0 overflow-visible" aria-hidden="true">
          <polyline fill="none" stroke={strokeColor} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" points={pts} />
        </svg>
      </div>
    </Tag>
  );
};

export interface ChartPanelProps {
  title: string;
  subtitle?: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const ChartPanel: React.FC<ChartPanelProps> = ({
  title,
  subtitle,
  controls,
  children,
  className = '',
}) => (
  <div className={`rounded-xl bg-white border border-[#E2E1DA] p-5 flex flex-col gap-4 ${className}`}>
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-[#20272B]">{title}</h3>
        {subtitle && <p className="text-xs text-[#747C7D] mt-0.5">{subtitle}</p>}
      </div>
      {controls && <div className="flex flex-wrap items-center gap-2 shrink-0">{controls}</div>}
    </div>
    <div className="w-full min-w-0">{children}</div>
  </div>
);

export type StatusKind = 'verified' | 'approved' | 'active' | 'pending' | 'partial' | 'hold' | 'warning' | 'rejected' | 'critical' | 'unavailable';

export const StatusBadge: React.FC<{ status: string; kind?: StatusKind }> = ({ status, kind }) => {
  const normalized = (kind || status).toLowerCase();
  let cls = 'text-[#747C7D] border-[#E2E1DA] bg-[#F4F3EF]/70';
  let Icon = Minus;

  if (['verified', 'approved', 'approve', 'active', 'healthy', 'completed', 'resolved'].includes(normalized)) {
    cls = 'text-[#285447] border-[#356C5B]/25 bg-[#356C5B]/8';
    Icon = CheckCircle2;
  } else if (['pending', 'partial', 'hold', 'investigating', 'attention', 'moderate', 'inconclusive', 'review'].includes(normalized)) {
    cls = 'text-[#8C6D37] border-[#C5A978]/40 bg-[#C5A978]/12';
    Icon = Clock;
  } else if (['rejected', 'critical', 'high', 'unavailable', 'reduce', 'pause', 'constraint_failed', 'evidence_incomplete', 'open'].includes(normalized)) {
    cls = 'text-[#9C4E35] border-[#C47D65]/35 bg-[#C47D65]/10';
    Icon = AlertCircle;
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono text-[10px] font-medium uppercase tracking-wider whitespace-nowrap ${cls}`}>
      <Icon className="w-3 h-3 shrink-0" />
      <span>{status.replace(/_/g, ' ')}</span>
    </span>
  );
};

export interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  open,
  onClose,
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#20272B]/35 backdrop-blur-[1px] flex justify-end transition-opacity"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl bg-white text-[#20272B] h-full border-l border-[#E2E1DA] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E2E1DA] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            {eyebrow && (
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#356C5B] font-medium">{eyebrow}</p>
            )}
            <h3 className="font-serif text-2xl text-[#20272B] mt-0.5 truncate">{title}</h3>
            {subtitle && <p className="text-xs text-[#747C7D] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-[#E2E1DA] flex items-center justify-center text-[#747C7D] hover:text-[#20272B] hover:bg-[#F4F3EF] cursor-pointer shrink-0"
            aria-label="Close detail drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-[#E2E1DA] bg-[#F4F3EF]/60 flex items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export interface FilterBarProps {
  children: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export const FilterBar: React.FC<FilterBarProps> = ({ children, rightSlot }) => (
  <div className="rounded-xl bg-white border border-[#E2E1DA] p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
    <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">{children}</div>
    {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="rounded-xl bg-white border border-[#E2E1DA] p-10 text-center space-y-2.5">
    <p className="font-serif text-xl text-[#20272B]">{title}</p>
    <p className="text-xs text-[#747C7D] max-w-md mx-auto leading-relaxed">{description}</p>
    {actionLabel && onAction && (
      <div className="pt-2">
        <button
          type="button"
          onClick={onAction}
          className="px-4 py-2 rounded-lg bg-[#20272B] text-white text-xs font-semibold hover:bg-[#356C5B] cursor-pointer"
        >
          {actionLabel}
        </button>
      </div>
    )}
  </div>
);

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  onRowClick,
  emptyTitle = 'No matching records',
  emptyDescription = 'Adjust your filters or search criteria to see workspace records.',
}: {
  rows: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="rounded-xl bg-white border border-[#E2E1DA] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E1DA] bg-[#F4F3EF]/75 text-[#747C7D] font-mono text-[11px] uppercase tracking-wider">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-3 px-4 font-medium whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E1DA] text-xs text-[#20272B]">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={
                  onRowClick
                    ? 'hover:bg-[#F4F3EF]/65 transition-colors cursor-pointer'
                    : 'hover:bg-[#F4F3EF]/35 transition-colors'
                }
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-3 px-4 align-middle ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
