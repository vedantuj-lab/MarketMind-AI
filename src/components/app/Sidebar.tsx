import React from 'react';
import {
  Activity,
  AlertTriangle,
  Briefcase,
  FileSearch,
  FlaskConical,
  HelpCircle,
  History,
  Layers,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  PlugZap,
  Scale,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { useRouter } from '../../lib/router';
import { useDemoStore } from '../../store/demoStore';
import { DemoRole } from '../../data/demoDataset';

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const SIDEBAR_GROUPS: NavGroup[] = [
  {
    label: 'OVERVIEW',
    items: [{ label: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'CAMPAIGN INTELLIGENCE',
    items: [
      { label: 'Campaigns', href: '/app/campaigns', icon: Activity },
      { label: 'Creative Intelligence', href: '/app/creative', icon: Layers },
      { label: 'Evidence Center', href: '/app/evidence', icon: FileSearch },
    ],
  },
  {
    label: 'FINANCIAL INTELLIGENCE',
    items: [
      { label: 'Budget Intelligence', href: '/app/budget', icon: Scale },
      { label: 'Budget Conflicts', href: '/app/budget-conflicts', icon: AlertTriangle },
      { label: 'Measurement Debt', href: '/app/measurement-debt', icon: ShieldAlert },
    ],
  },
  {
    label: 'DECISION WORKSPACE',
    items: [
      { label: 'Decision Simulator', href: '/app/simulator', icon: SlidersHorizontal },
      { label: 'Experiment Lab', href: '/app/experiments', icon: FlaskConical },
      { label: 'Decision History', href: '/app/decisions', icon: History },
    ],
  },
  {
    label: 'ORGANIZATION',
    items: [
      { label: 'Clients', href: '/app/clients', icon: Briefcase },
      { label: 'Team', href: '/app/team', icon: Users },
      { label: 'Integrations', href: '/app/integrations', icon: PlugZap },
    ],
  },
];

const ROLE_LABELS: Record<DemoRole, string> = {
  super_admin: 'Super Admin',
  agency_admin: 'Agency Admin',
  marketing_manager: 'Marketing Manager',
  marketing_analyst: 'Marketing Analyst',
  client: 'Client Reviewer',
};

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggleCollapse }) => {
  const { pathname, navigate } = useRouter();
  const { state, setClientScope } = useDemoStore();

  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 bg-[#202A2D] text-[#F4F3EF] border-r border-[#172022] sticky top-0 h-screen transition-[width] duration-200 ease-out z-30 ${
        collapsed ? 'w-[76px]' : 'w-[250px]'
      }`}
      aria-label="Primary workspace sidebar"
    >
      {/* Top: Brand, Workspace Name & Switcher */}
      <div className="px-3.5 pt-4 pb-3.5 border-b border-white/10 space-y-3">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2'}`}>
          <button
            type="button"
            onClick={() => navigate('/app/dashboard')}
            className="text-left focus:outline-none cursor-pointer"
            title="MarketMind AI Dashboard"
          >
            <BrandLogo variant={collapsed ? 'compact' : 'full'} tone="light" />
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="w-8 h-8 rounded-lg text-[#F4F3EF]/70 hover:text-white hover:bg-white/8 flex items-center justify-center cursor-pointer transition-colors"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="w-full h-9 rounded-lg text-[#F4F3EF]/75 hover:text-white hover:bg-white/8 flex items-center justify-center cursor-pointer transition-colors"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        {!collapsed && (
          <div className="rounded-lg bg-white/[0.05] border border-white/10 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-white truncate">{state.workspaceName}</p>
              <span className="font-mono text-[10px] text-[#C5A978] shrink-0">DEMO</span>
            </div>
            <select
              aria-label="Sidebar workspace scope switcher"
              value={state.selectedClientScope}
              onChange={(e) => setClientScope(e.target.value)}
              className="w-full bg-[#172022] border border-white/12 rounded-md px-2 py-1.5 text-xs text-[#F4F3EF] focus:outline-none focus:border-[#C5A978] cursor-pointer"
            >
              {state.role !== 'client' && <option value="all">All 5 Clients</option>}
              {state.clients.map((cl) => (
                <option key={cl.id} value={cl.id}>
                  {cl.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Scrollable Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed ? (
              <p className="px-2.5 mb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9AA5A6]">
                {group.label}
              </p>
            ) : (
              <div className="mx-3 mb-2 border-t border-white/10" />
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href === '/app/campaigns' && pathname.startsWith('/app/campaigns/'));
                return (
                  <li key={item.href} className="relative group">
                    <button
                      type="button"
                      onClick={() => navigate(item.href)}
                      aria-label={item.label}
                      className={`relative w-full flex items-center rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                        collapsed ? 'justify-center h-10 px-0' : 'gap-3 px-3 py-2'
                      } ${
                        active
                          ? 'bg-[#2C393D] text-white'
                          : 'text-[#D6DBDB] hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      {active && (
                        <span
                          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#C5A978]"
                          aria-hidden="true"
                        />
                      )}
                      <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-[#C5A978]' : 'text-[#9AA5A6]'}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>

                    {collapsed && (
                      <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-[68px] top-1/2 -translate-y-1/2 z-50 px-2.5 py-1.5 rounded-md bg-[#20272B] text-white text-xs font-medium whitespace-nowrap shadow-lg border border-white/15">
                        {item.label}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom: Help & Support, Settings, User Profile */}
      <div className="mt-auto px-2.5 py-3 border-t border-white/10 space-y-1">
        {[
          { label: 'Help & Support', href: '/app/help', icon: HelpCircle },
          { label: 'Settings', href: '/app/settings', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <div key={item.href} className="relative group">
              <button
                type="button"
                onClick={() => navigate(item.href)}
                aria-label={item.label}
                className={`relative w-full flex items-center rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                  collapsed ? 'justify-center h-10 px-0' : 'gap-3 px-3 py-2'
                } ${active ? 'bg-[#2C393D] text-white' : 'text-[#D6DBDB] hover:bg-white/[0.06] hover:text-white'}`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#C5A978]" aria-hidden="true" />
                )}
                <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-[#C5A978]' : 'text-[#9AA5A6]'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
              {collapsed && (
                <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-[68px] top-1/2 -translate-y-1/2 z-50 px-2.5 py-1.5 rounded-md bg-[#20272B] text-white text-xs font-medium whitespace-nowrap shadow-lg border border-white/15">
                  {item.label}
                </div>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => navigate('/app/team')}
          title="Jordan Vance · Switch Role"
          className={`w-full mt-1.5 pt-2 border-t border-white/10 flex items-center rounded-lg hover:bg-white/[0.05] transition-colors cursor-pointer ${
            collapsed ? 'justify-center py-2' : 'gap-2.5 px-2.5 py-2'
          }`}
        >
          <span className="w-8 h-8 rounded-lg bg-[#356C5B] text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0">
            JV
          </span>
          {!collapsed && (
            <div className="min-w-0 text-left">
              <p className="text-xs font-semibold text-white truncate">Jordan Vance</p>
              <p className="text-[11px] text-[#9AA5A6] truncate">{ROLE_LABELS[state.role]}</p>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
