import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCheck,
  ChevronDown,
  LogOut,
  RotateCcw,
  Search,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { useRouter } from '../../lib/router';
import { useDemoStore } from '../../store/demoStore';
import { DemoRole } from '../../data/demoDataset';

const ROLE_LABELS: Record<DemoRole, string> = {
  super_admin: 'Super Admin',
  agency_admin: 'Agency Admin',
  marketing_manager: 'Marketing Manager',
  marketing_analyst: 'Marketing Analyst',
  client: 'Client Reviewer',
};

export interface TopHeaderProps {
  section: string;
  title: string;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ section, title }) => {
  const { navigate } = useRouter();
  const {
    state,
    setRole,
    setClientScope,
    setReportingPeriod,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
    exitDemoWorkspace,
  } = useDemoStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const visibleCampaigns = useMemo(() => {
    if (state.selectedClientScope === 'all') return state.campaigns;
    return state.campaigns.filter((c) => c.clientId === state.selectedClientScope);
  }, [state.campaigns, state.selectedClientScope]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const items: Array<{ label: string; sub: string; href: string }> = [];
    visibleCampaigns.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.channel.toLowerCase().includes(q)) {
        items.push({
          label: `${c.id} · ${c.name}`,
          sub: `${c.clientName} · ${c.channel}`,
          href: `/app/campaigns/${c.id}`,
        });
      }
    });
    state.clients.forEach((cl) => {
      if (cl.name.toLowerCase().includes(q) || cl.industry.toLowerCase().includes(q)) {
        items.push({ label: cl.name, sub: `Client · ${cl.industry}`, href: '/app/clients' });
      }
    });
    state.evidence.forEach((ev) => {
      if (ev.id.toLowerCase().includes(q) || ev.metricName.toLowerCase().includes(q)) {
        items.push({ label: `${ev.id} · ${ev.metricName}`, sub: ev.campaignName, href: '/app/evidence' });
      }
    });
    state.decisions.forEach((dc) => {
      if (dc.id.toLowerCase().includes(q) || dc.campaignName.toLowerCase().includes(q)) {
        items.push({ label: `${dc.id} · ${dc.campaignName}`, sub: `Decision · ${dc.status}`, href: '/app/decisions' });
      }
    });
    return items.slice(0, 8);
  }, [searchQuery, visibleCampaigns, state.clients, state.evidence, state.decisions]);

  const handleExit = () => {
    exitDemoWorkspace();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 bg-[#20262B] text-[#F6F3ED] border-b border-white/10 shadow-md">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Breadcrumb + Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/app/dashboard')}
            className="md:hidden shrink-0 cursor-pointer"
            aria-label="MarketMind Overview"
          >
            <BrandLogo variant="compact" tone="light" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-mono text-[#89918F] truncate">
              <span>{state.workspaceName}</span>
              <span aria-hidden="true">/</span>
              <span className="text-[#DCC59B] font-medium">{section}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline text-[#BD806A] font-medium">SAMPLE DATA</span>
            </div>
            <h1 className="text-sm sm:text-base font-semibold text-white truncate">{title}</h1>
          </div>
        </div>

        {/* Right: Search, Date Selector, Notifications, Workspace Selector, Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Global Search */}
          <div className="relative hidden lg:block">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 w-56 xl:w-64 focus-within:border-[#DCC59B] focus-within:bg-white/10 transition-colors">
              <Search className="w-3.5 h-3.5 text-[#89918F] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search campaigns, IDs, clients..."
                className="w-full bg-transparent text-xs text-white placeholder-[#89918F] focus:outline-none"
              />
            </div>
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 mt-1.5 w-80 rounded-xl bg-white text-[#20272B] shadow-xl border border-[#E2E1DA] py-1.5 z-50">
                {searchResults.length === 0 ? (
                  <p className="px-3.5 py-2.5 text-xs text-[#747C7D]">No matching workspace records.</p>
                ) : (
                  searchResults.map((res, idx) => (
                    <button
                      key={`${res.href}-${idx}`}
                      type="button"
                      onMouseDown={() => {
                        setSearchQuery('');
                        navigate(res.href);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#F4F3EF] transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-semibold truncate">{res.label}</p>
                      <p className="text-[11px] text-[#747C7D] truncate">{res.sub}</p>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Date / Reporting Period Selector */}
          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 text-xs text-white">
            <Calendar className="w-3.5 h-3.5 text-[#DCC59B]" />
            <select
              aria-label="Reporting period selector"
              value={state.reportingPeriod}
              onChange={(e) => setReportingPeriod(e.target.value as typeof state.reportingPeriod)}
              className="bg-transparent font-mono text-xs focus:outline-none cursor-pointer text-white"
            >
              <option value="Oct 1–31, 2026" className="text-[#20272B]">Oct 1–31, 2026</option>
              <option value="Sep 1–30, 2026" className="text-[#20272B]">Sep 1–30, 2026</option>
              <option value="Q3 2026" className="text-[#20272B]">Q3 2026</option>
            </select>
          </div>

          {/* Workspace / Client Selector */}
          <select
            aria-label="Header client workspace selector"
            value={state.selectedClientScope}
            onChange={(e) => setClientScope(e.target.value)}
            className="hidden sm:block px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 text-xs font-medium text-white cursor-pointer min-h-[36px]"
          >
            {state.role !== 'client' && <option value="all" className="text-[#20272B]">All 5 Clients</option>}
            {state.clients.map((cl) => (
              <option key={cl.id} value={cl.id} className="text-[#20272B]">
                {cl.name}
              </option>
            ))}
          </select>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E1DA] bg-white text-[#20272B] hover:bg-[#F4F3EF] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B77D61] text-white font-mono text-[10px] flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white text-[#20272B] shadow-2xl border border-[#E2E1DA] z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E2E1DA] flex items-center justify-between">
                  <p className="text-xs font-semibold">Notifications ({unreadCount} unread)</p>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#356C5B] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark all read</span>
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-[#E2E1DA]">
                  {state.notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        navigate(n.route);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-[#F4F3EF] transition-colors cursor-pointer ${
                        n.read ? 'opacity-65' : 'bg-[#F4F3EF]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{n.title}</span>
                        <span className="font-mono text-[10px] text-[#747C7D]">{n.date}</span>
                      </div>
                      <p className="text-xs text-[#747C7D] mt-1">{n.detail}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile & Role Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#E2E1DA] bg-white text-xs font-medium text-[#20272B] hover:bg-[#F4F3EF] transition-colors cursor-pointer min-h-[36px]"
            >
              <span className="w-6 h-6 rounded-md bg-[#202A2D] text-[#C5A978] font-mono text-[10px] font-semibold flex items-center justify-center">
                JV
              </span>
              <span className="hidden sm:inline truncate max-w-[118px]">{ROLE_LABELS[state.role]}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#747C7D]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white text-[#20272B] shadow-2xl border border-[#E2E1DA] py-2 z-50">
                <div className="px-4 py-2 border-b border-[#E2E1DA]">
                  <p className="text-xs font-semibold">Jordan Vance · Northstar</p>
                  <p className="text-[11px] text-[#747C7D]">Switch demo role perspective</p>
                </div>
                <div className="py-1">
                  {(Object.keys(ROLE_LABELS) as DemoRole[]).map((roleKey) => (
                    <button
                      key={roleKey}
                      type="button"
                      onClick={() => {
                        setRole(roleKey);
                        setProfileOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs hover:bg-[#F4F3EF] flex items-center justify-between cursor-pointer ${
                        state.role === roleKey ? 'font-semibold text-[#356C5B]' : ''
                      }`}
                    >
                      <span>{ROLE_LABELS[roleKey]}</span>
                      {state.role === roleKey && <span className="font-mono text-[10px]">ACTIVE</span>}
                    </button>
                  ))}
                </div>
                <div className="border-t border-[#E2E1DA] pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-[#F4F3EF] flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#747C7D]" />
                    <span>Reset Demo Baseline</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      handleExit();
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#9C4E35] hover:bg-[#F4F3EF] flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Exit to Public Website</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
