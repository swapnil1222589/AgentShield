import React, { useState } from 'react';
import {
  Sun, Moon, Search, Bell, Swords, TerminalSquare,
  RefreshCw, CheckCircle2, ChevronDown, Menu, Shield
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onOpenCommandPalette: () => void;
  onToggleMobileSidebar?: () => void;
  pendingApprovals?: number;
  openIncidents?: number;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onOpenCommandPalette,
  onToggleMobileSidebar,
  pendingApprovals = 0,
  openIncidents = 0
}) => {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="h-[54px] border-b border-[#DCE6F5] dark:border-[#2D4C7D] bg-white dark:bg-[#10264A] sticky top-0 z-30 px-4 flex items-center justify-between select-none shadow-sm">
      <div className="flex items-center gap-2.5">
        {/* Mobile menu trigger */}
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-1 rounded text-[#64748B] hover:text-[#172B4D] hover:bg-[#EFF5FF] dark:hover:bg-[#152C52]"
          title="Open Navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#172B4D] dark:text-[#F8FAFC]">
            {title}
          </span>
          {subtitle && (
            <>
              <span className="text-[#94A3B8] text-xs">/</span>
              <span className="text-[11px] text-[#64748B] dark:text-[#CBD5E1] hidden md:inline">
                {subtitle}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Search Command Palette Trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#EFF5FF] dark:bg-[#152C52] border border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#CBD5E1] hover:text-[#172B4D] dark:hover:text-white text-xs transition-colors"
          title="Search (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5 text-[#2563EB]" />
          <span className="hidden sm:inline text-[11px]">Search modules...</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[9px] font-mono text-[#64748B] bg-white dark:bg-[#0C1E3D] rounded border border-[#DCE6F5] dark:border-[#2D4C7D]">
            ⌘K
          </kbd>
        </button>

        {/* Azure Blue Gateway Status Pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EFF5FF] dark:bg-[#152C52] border border-[#BFDBFE] dark:border-[#2D4C7D] text-[11px] font-semibold text-[#2563EB] dark:text-[#38BDF8]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
          <span>ZERO-TRUST ENFORCING</span>
        </div>

        {/* Quick Actions Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowQuickActions(!showQuickActions)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-bold transition-all shadow-sm"
          >
            <span>Actions</span>
            <ChevronDown className="w-3 h-3 text-white" />
          </button>

          {showQuickActions && (
            <div
              className="absolute right-0 mt-1.5 w-48 bg-white dark:bg-[#152C52] border border-[#DCE6F5] dark:border-[#2D4C7D] rounded-xl shadow-xl p-1 z-50 text-xs animate-in fade-in"
              onMouseLeave={() => setShowQuickActions(false)}
            >
              <button
                onClick={() => { navigate('/simulator'); setShowQuickActions(false); }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#172B4D] dark:text-[#CBD5E1] hover:bg-[#EFF5FF] dark:hover:bg-[#1B3560] transition-colors text-left"
              >
                <Swords className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>Simulate Attack</span>
              </button>
              <button
                onClick={() => { navigate('/scanner'); setShowQuickActions(false); }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#172B4D] dark:text-[#CBD5E1] hover:bg-[#EFF5FF] dark:hover:bg-[#1B3560] transition-colors text-left"
              >
                <TerminalSquare className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Scan Prompt</span>
              </button>
              <button
                onClick={() => { navigate('/replay'); setShowQuickActions(false); }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#172B4D] dark:text-[#CBD5E1] hover:bg-[#EFF5FF] dark:hover:bg-[#1B3560] transition-colors text-left"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#0EA5E9]" />
                <span>Replay Attack</span>
              </button>
              <button
                onClick={() => { navigate('/audit'); setShowQuickActions(false); }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#172B4D] dark:text-[#CBD5E1] hover:bg-[#EFF5FF] dark:hover:bg-[#1B3560] transition-colors text-left"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>Verify Hash Chain</span>
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 rounded-lg bg-white dark:bg-[#152C52] border border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#CBD5E1] hover:text-[#172B4D] dark:hover:text-white hover:bg-[#EFF5FF] dark:hover:bg-[#1B3560] transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-3.5 h-3.5" />
            {(pendingApprovals > 0 || openIncidents > 0) && (
              <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#DC2626] animate-ping" />
            )}
          </button>

          {showNotifications && (
            <div
              className="absolute right-0 mt-1.5 w-64 bg-white dark:bg-[#152C52] border border-[#DCE6F5] dark:border-[#2D4C7D] rounded-xl shadow-xl p-2.5 z-50 text-xs animate-in fade-in"
              onMouseLeave={() => setShowNotifications(false)}
            >
              <div className="flex items-center justify-between pb-1.5 border-b border-[#DCE6F5] dark:border-[#2D4C7D] font-semibold text-[#172B4D] dark:text-white text-[11px]">
                <span>Security Alerts</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#EFF5FF] dark:bg-[#1B3560] text-[#2563EB] font-bold">
                  {pendingApprovals + openIncidents} active
                </span>
              </div>
              <div className="py-2 space-y-1.5 text-[11px]">
                {pendingApprovals > 0 && (
                  <div
                    onClick={() => { navigate('/approvals'); setShowNotifications(false); }}
                    className="p-1.5 rounded bg-[#FEF3C7] border border-[#FDE68A] cursor-pointer text-[#B45309] hover:bg-[#FDE68A]"
                  >
                    <strong>{pendingApprovals} Pending Approvals</strong>
                  </div>
                )}
                {openIncidents > 0 && (
                  <div
                    onClick={() => { navigate('/incidents'); setShowNotifications(false); }}
                    className="p-1.5 rounded bg-[#FEE2E2] border border-[#FECACA] cursor-pointer text-[#B91C1C] hover:bg-[#FECACA]"
                  >
                    <strong>{openIncidents} Open Incidents</strong>
                  </div>
                )}
                {pendingApprovals === 0 && openIncidents === 0 && (
                  <div className="text-[#64748B] py-1 text-center">All systems nominal.</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg bg-white dark:bg-[#152C52] border border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#CBD5E1] hover:text-[#172B4D] dark:hover:text-white hover:bg-[#EFF5FF] dark:hover:bg-[#1B3560] transition-colors"
          title={`Switch Theme`}
        >
          {theme === 'dark' ? (
            <Sun className="w-3.5 h-3.5 text-[#F59E0B]" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-[#2563EB]" />
          )}
        </button>
      </div>
    </header>
  );
};
