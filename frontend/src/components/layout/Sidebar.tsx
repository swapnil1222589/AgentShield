import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Activity, ShieldAlert, TerminalSquare, Bot, Key,
  ShieldCheck, FileSearch, Lock, AlertTriangle, Swords, Target,
  RefreshCw, BarChart3, Globe, ScrollText, Share2, Code2,
  Settings, BookOpen, ChevronLeft, ChevronRight, Shield, X, EyeOff
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  pendingApprovals?: number;
  openIncidents?: number;
}

interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  badge?: string;
  count?: number;
  countColor?: string;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggle,
  mobileOpen = false,
  onCloseMobile,
  pendingApprovals = 0,
  openIncidents = 0
}) => {
  const navGroups: NavGroup[] = [
    {
      group: 'WORKSPACE',
      items: [
        { name: 'Overview', path: '/', icon: LayoutDashboard },
        { name: 'Live Security Monitor', path: '/monitor', icon: Activity, badge: 'LIVE' },
        { name: 'Threat Detection', path: '/threats', icon: ShieldAlert },
        { name: 'Prompt Scanner', path: '/scanner', icon: TerminalSquare },
        { name: 'Agent Management', path: '/agents', icon: Bot },
        { name: 'Tool Permissions', path: '/tools', icon: Key },
        { name: 'Policy Engine', path: '/policies', icon: ShieldCheck },
      ]
    },
    {
      group: 'PROTECTION',
      items: [
        { name: 'RAG Security Scanner', path: '/rag', icon: FileSearch },
        { name: 'Data Leakage (DLP)', path: '/dlp', icon: EyeOff },
        { name: 'Incident Management', path: '/incidents', icon: AlertTriangle, count: openIncidents, countColor: 'bg-[#DC2626]' },
        { name: 'Human Approvals', path: '/approvals', icon: Key, count: pendingApprovals, countColor: 'bg-[#F59E0B]' },
      ]
    },
    {
      group: 'TESTING',
      items: [
        { name: 'Attack Simulator', path: '/simulator', icon: Swords },
        { name: 'Red Team Lab', path: '/benchmark', icon: Target },
        { name: 'Attack Replay', path: '/replay', icon: RefreshCw },
      ]
    },
    {
      group: 'INTELLIGENCE',
      items: [
        { name: 'Security Analytics', path: '/analytics', icon: BarChart3 },
        { name: 'Threat Intelligence', path: '/intel', icon: Globe },
        { name: 'Audit Logs', path: '/audit', icon: ScrollText },
      ]
    },
    {
      group: 'DEVELOPERS',
      items: [
        { name: 'API Playground', path: '/playground', icon: Code2 },
        { name: 'Integrations', path: '/integrations', icon: Share2 },
        { name: 'Documentation', path: '/docs', icon: BookOpen },
        { name: 'Settings', path: '/settings', icon: Settings },
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#102B59]/80 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-screen transition-all duration-200 ease-in-out bg-[#102B59] border-r border-[#1C3E75] flex flex-col justify-between select-none ${
          mobileOpen ? 'translate-x-0 w-[224px]' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'lg:w-[62px]' : 'lg:w-[224px]'}`}
      >
        {/* Brand Header */}
        <div>
          <div className="h-[54px] flex items-center justify-between px-3.5 border-b border-[#1C3E75] bg-[#102B59]">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-[#2563EB] flex items-center justify-center flex-shrink-0 text-white shadow-md">
                <Shield className="w-4 h-4 fill-white" />
              </div>
              {(!collapsed || mobileOpen) && (
                <div className="leading-none truncate">
                  <span className="font-extrabold text-[13px] tracking-tight text-white">
                    AgentShield
                  </span>
                  <span className="block text-[9px] tracking-wider uppercase font-bold text-[#38BDF8] mt-0.5">
                    AI Security Gateway
                  </span>
                </div>
              )}
            </div>

            {/* Desktop collapse toggle */}
            <button
              onClick={onToggle}
              className="hidden lg:flex p-1 rounded-md hover:bg-[#1A3B73] text-[#94A9C9] hover:text-white transition-colors"
              title={collapsed ? 'Expand' : 'Collapse'}
            >
              {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            </button>

            {/* Mobile close */}
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1 rounded text-[#94A9C9] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Items in Deep Royal Blue */}
          <nav className="p-2 space-y-3 overflow-y-auto max-h-[calc(100vh-110px)]">
            {navGroups.map((group) => (
              <div key={group.group} className="space-y-0.5">
                {(!collapsed || mobileOpen) && (
                  <div className="px-2.5 pt-1 pb-1 text-[9px] font-bold text-[#728CB3] tracking-wider uppercase">
                    {group.group}
                  </div>
                )}
                {group.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => {
                      if (onCloseMobile) onCloseMobile();
                    }}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-1.5 rounded text-[12px] font-medium transition-all group ${
                        isActive
                          ? 'bg-[#2563EB] text-white font-semibold border-l-3 border-[#38BDF8] shadow-sm'
                          : 'text-[#B4C6E4] hover:text-white hover:bg-[#18396D]'
                      }`
                    }
                    title={collapsed && !mobileOpen ? item.name : undefined}
                  >
                    <item.icon className="w-3.5 h-3.5 flex-shrink-0 transition-transform group-hover:scale-110 text-inherit" />
                    {(!collapsed || mobileOpen) && (
                      <span className="truncate flex-1">{item.name}</span>
                    )}
                    {(!collapsed || mobileOpen) && item.badge && (
                      <span className="text-[8px] font-bold px-1.5 py-0.2 rounded-full bg-[#06B6D4]/30 text-[#38BDF8] border border-[#06B6D4]/50 animate-pulse">
                        {item.badge}
                      </span>
                    )}
                    {(!collapsed || mobileOpen) && item.count !== undefined && item.count > 0 && (
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full text-white ${item.countColor || 'bg-[#2563EB]'}`}>
                        {item.count}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Status */}
        <div className="p-2.5 border-t border-[#1C3E75] text-[11px] bg-[#0C2248]">
          {(!collapsed || mobileOpen) ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-[#B4C6E4] font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                  GATEWAY ACTIVE
                </span>
                <span className="text-[#728CB3] font-mono">v2.3</span>
              </div>
              <p className="text-[10px] text-[#728CB3] truncate">Zero-Trust Firewall</p>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className="w-2 h-2 rounded-full bg-[#38BDF8]" title="Gateway Active" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
