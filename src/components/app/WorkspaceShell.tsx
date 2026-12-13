import React, { useEffect, useState } from 'react';
import {
  Activity,
  History,
  LayoutDashboard,
  Menu,
  Scale,
  X,
} from 'lucide-react';
import { useRouter } from '../../lib/router';
import { useDemoStore } from '../../store/demoStore';
import { Sidebar, SIDEBAR_GROUPS } from './Sidebar';
import { TopHeader } from './TopHeader';

export interface RouteMeta {
  title: string;
  section: string;
  canvasBg: string;
}

export function getRouteMeta(pathname: string): RouteMeta {
  if (pathname.startsWith('/app/campaigns/')) {
    return { title: 'Campaign Detail', section: 'Campaign Intelligence', canvasBg: 'bg-[#172033]' };
  }
  switch (pathname) {
    case '/app/dashboard':
      return { title: 'Decision Intelligence Overview', section: 'Overview', canvasBg: 'bg-[#1A2226]' };
    case '/app/campaigns':
      return { title: 'Campaigns', section: 'Campaign Intelligence', canvasBg: 'bg-[#172033]' };
    case '/app/creative':
      return { title: 'Creative Intelligence', section: 'Campaign Intelligence', canvasBg: 'bg-[#291B28]' };
    case '/app/evidence':
      return { title: 'Evidence Center', section: 'Campaign Intelligence', canvasBg: 'bg-[#22281E]' };
    case '/app/budget':
      return { title: 'Budget Intelligence', section: 'Financial Intelligence', canvasBg: 'bg-[#103328]' };
    case '/app/budget-conflicts':
      return { title: 'Budget Conflicts', section: 'Financial Intelligence', canvasBg: 'bg-[#103328]' };
    case '/app/measurement-debt':
      return { title: 'Measurement Debt', section: 'Financial Intelligence', canvasBg: 'bg-[#4A241A]' };
    case '/app/simulator':
      return { title: 'Decision Simulator', section: 'Decision Workspace', canvasBg: 'bg-[#1A2226]' };
    case '/app/experiments':
      return { title: 'Experiment Lab', section: 'Decision Workspace', canvasBg: 'bg-[#1C1E38]' };
    case '/app/decisions':
      return { title: 'Decision History', section: 'Decision Workspace', canvasBg: 'bg-[#1A232E]' };
    case '/app/clients':
      return { title: 'Clients', section: 'Organization', canvasBg: 'bg-[#282E25]' };
    case '/app/team':
      return { title: 'Team & Roles', section: 'Organization', canvasBg: 'bg-[#1A2226]' };
    case '/app/integrations':
      return { title: 'Integrations', section: 'Organization', canvasBg: 'bg-[#172033]' };
    case '/app/notifications':
      return { title: 'Notifications & Alerts', section: 'Organization', canvasBg: 'bg-[#1A2226]' };
    case '/app/settings':
      return { title: 'Settings', section: 'Preferences', canvasBg: 'bg-[#1A2226]' };
    case '/app/help':
      return { title: 'Help & Support', section: 'Preferences', canvasBg: 'bg-[#1A2226]' };
    default:
      return { title: 'Decision Intelligence Overview', section: 'Overview', canvasBg: 'bg-[#1A2226]' };
  }
}

export const WorkspaceShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname, navigate } = useRouter();
  const { state, toast, clearToast, setClientScope, setReportingPeriod } = useDemoStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768 && window.innerWidth < 1100;
    }
    return false;
  });
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 3600);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  const meta = getRouteMeta(pathname);

  return (
    <div className={`min-h-screen flex ${meta.canvasBg} text-[#20272B] overflow-x-hidden`}>
      <Sidebar collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed((v) => !v)} />

      <div className="flex-1 min-w-0 flex flex-col pb-20 md:pb-0">
        <TopHeader section={meta.section} title={meta.title} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

      {/* Dedicated Mobile Bottom Navigation (< 768px) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#202A2D] text-[#F4F3EF] border-t border-white/15 grid grid-cols-5 h-16"
        aria-label="Mobile bottom navigation"
      >
        {[
          { label: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard },
          { label: 'Campaigns', href: '/app/campaigns', icon: Activity },
          { label: 'Budget', href: '/app/budget', icon: Scale },
          { label: 'Decisions', href: '/app/decisions', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const active =
            pathname === tab.href || (tab.href === '/app/campaigns' && pathname.startsWith('/app/campaigns/'));
          return (
            <button
              key={tab.href}
              type="button"
              onClick={() => {
                setMobileMoreOpen(false);
                navigate(tab.href);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium min-h-[44px] ${
                active ? 'text-[#C5A978]' : 'text-[#D6DBDB]/75'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMoreOpen((v) => !v)}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium min-h-[44px] ${
            mobileMoreOpen ? 'text-[#C5A978]' : 'text-[#D6DBDB]/75'
          }`}
        >
          <Menu className="w-4 h-4" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Navigation & Filter Bottom Sheet */}
      {mobileMoreOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50 flex items-end" onClick={() => setMobileMoreOpen(false)}>
          <div
            className="w-full max-h-[84vh] rounded-t-2xl bg-[#202A2D] text-[#F4F3EF] p-5 overflow-y-auto space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#C5A978]">Workspace Navigation</p>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center"
                aria-label="Close mobile menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={state.selectedClientScope}
                onChange={(e) => setClientScope(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/15 text-xs text-white min-h-[44px]"
              >
                {state.role !== 'client' && <option value="all" className="text-[#20272B]">All 5 Clients</option>}
                {state.clients.map((cl) => (
                  <option key={cl.id} value={cl.id} className="text-[#20272B]">
                    {cl.name}
                  </option>
                ))}
              </select>
              <select
                value={state.reportingPeriod}
                onChange={(e) => setReportingPeriod(e.target.value as typeof state.reportingPeriod)}
                className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/15 text-xs text-white min-h-[44px]"
              >
                <option value="Oct 1–31, 2026" className="text-[#20272B]">Oct 1–31, 2026</option>
                <option value="Sep 1–30, 2026" className="text-[#20272B]">Sep 1–30, 2026</option>
                <option value="Q3 2026" className="text-[#20272B]">Q3 2026</option>
              </select>
            </div>

            <div className="space-y-4">
              {SIDEBAR_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9AA5A6] mb-1.5">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {group.items.map((item) => (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => {
                          setMobileMoreOpen(false);
                          navigate(item.href);
                        }}
                        className="text-left px-3 py-2.5 rounded-lg bg-white/[0.06] hover:bg-white/12 text-xs font-medium truncate min-h-[44px]"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9AA5A6] mb-1.5">PREFERENCES</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      navigate('/app/help');
                    }}
                    className="text-left px-3 py-2.5 rounded-lg bg-white/[0.06] text-xs font-medium min-h-[44px]"
                  >
                    Help & Support
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      navigate('/app/settings');
                    }}
                    className="text-left px-3 py-2.5 rounded-lg bg-white/[0.06] text-xs font-medium min-h-[44px]"
                  >
                    Settings
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 max-w-sm rounded-xl bg-[#202A2D] text-[#F4F3EF] border border-[#C5A978]/40 shadow-2xl px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-xs font-medium">{toast}</p>
          <button type="button" onClick={clearToast} className="text-[#C5A978] text-xs font-mono cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
