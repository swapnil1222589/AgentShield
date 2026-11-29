import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CommandPalette } from '../common/CommandPalette';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';

export const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const location = useLocation();

  // Fetch live stats for notifications and banner
  const { data: analytics } = useQuery<any>({
    queryKey: ['analytics-overview'],
    queryFn: () => api.getAnalyticsOverview('24h'),
    refetchInterval: 12000,
    retry: 1
  });

  const getPageMeta = (path: string) => {
    switch (path) {
      case '/': return { title: 'Overview', subtitle: 'Live security posture & telemetry' };
      case '/monitor': return { title: 'Live Security Monitor', subtitle: 'Real-time agent request stream & decisions' };
      case '/threats': return { title: 'Threat Detection', subtitle: 'Multi-layer prompt injection & jailbreak findings' };
      case '/scanner': return { title: 'Prompt Scanner', subtitle: 'Interactive evasion decoder & ML analysis' };
      case '/agents': return { title: 'Agent Management', subtitle: 'Autonomous agent registration & credentials' };
      case '/tools': return { title: 'Tool Permissions', subtitle: 'Explicit deny-by-default tool policy' };
      case '/policies': return { title: 'Policy Engine', subtitle: 'Security rules, risk thresholds & actions' };
      case '/rag': return { title: 'RAG Security Scanner', subtitle: 'Poisoned document detection & isolation' };
      case '/dlp': return { title: 'Data Leakage Protection', subtitle: 'Outbound credential & PII redaction' };
      case '/incidents': return { title: 'Incident Management', subtitle: 'Security alerts & triage workflow' };
      case '/approvals': return { title: 'Human Approvals', subtitle: 'Privileged tool execution queue' };
      case '/simulator': return { title: 'Attack Simulator', subtitle: '10 adversarial scenarios & side-by-side verification' };
      case '/benchmark': return { title: 'Red Team Lab', subtitle: 'Empirical benchmark runner across 200+ test cases' };
      case '/replay': return { title: 'Attack Replay', subtitle: 'Replay historical events through updated policies' };
      case '/analytics': return { title: 'Security Analytics', subtitle: 'Threat trends & latency metrics' };
      case '/intel': return { title: 'Threat Intelligence', subtitle: 'MITRE ATLAS matrix & active detection rules' };
      case '/audit': return { title: 'Audit Logs', subtitle: 'Immutable append-only SHA-256 hash-chain' };
      case '/playground': return { title: 'API Playground', subtitle: 'REST client for testing Gateway APIs' };
      case '/integrations': return { title: 'Integrations', subtitle: 'SIEM and webhook security telemetry' };
      case '/docs': return { title: 'Documentation', subtitle: 'Taxonomy, architecture & API guides' };
      case '/settings': return { title: 'Settings', subtitle: 'System preferences & thresholds' };
      case '/settings/security': return { title: 'Security Configuration', subtitle: 'Strictness modes & weights' };
      case '/settings/users': return { title: 'User Management', subtitle: 'Role-based access control' };
      default: return { title: 'AgentShield', subtitle: 'AI Security Gateway' };
    }
  };

  const currentMeta = getPageMeta(location.pathname);

  return (
    <div className="min-h-screen bg-[#F3F7FF] dark:bg-[#0B162C] text-[#172B4D] dark:text-[#F8FAFC] transition-colors duration-150">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        pendingApprovals={analytics?.summary?.pending_approvals || 0}
        openIncidents={analytics?.summary?.open_incidents || 0}
      />

      <div
        className={`transition-all duration-200 ease-in-out flex flex-col min-h-screen ${
          collapsed ? 'lg:pl-[62px]' : 'lg:pl-[224px]'
        }`}
      >
        <Header
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pendingApprovals={analytics?.summary?.pending_approvals || 0}
          openIncidents={analytics?.summary?.open_incidents || 0}
        />

        <main className="flex-1 p-3.5 sm:p-5 max-w-[1720px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </div>
  );
};
