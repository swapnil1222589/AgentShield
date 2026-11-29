import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, LayoutDashboard, Activity, ShieldAlert, TerminalSquare,
  Bot, Key, ShieldCheck, FileSearch, Lock, AlertTriangle,
  Swords, Target, RefreshCw, BarChart3, Globe, ScrollText,
  Code2, Settings, BookOpen, UserCheck, Shield, EyeOff
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  title: string;
  category: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  const commands: CommandItem[] = [
    // Workspace
    { id: 'overview', title: 'Overview Dashboard', category: 'Workspace', path: '/', icon: LayoutDashboard, description: 'Live security posture & telemetry' },
    { id: 'monitor', title: 'Live Security Monitor', category: 'Workspace', path: '/monitor', icon: Activity, description: 'Real-time WebSocket event stream & decisions' },
    { id: 'threats', title: 'Threat Detection', category: 'Workspace', path: '/threats', icon: ShieldAlert, description: 'Multi-layer prompt injection & jailbreak findings' },
    { id: 'scanner', title: 'Prompt Scanner', category: 'Workspace', path: '/scanner', icon: TerminalSquare, description: 'Interactive evasion decoder & ML analysis' },
    { id: 'agents', title: 'Agent Management', category: 'Workspace', path: '/agents', icon: Bot, description: 'Register agents & provision cryptographic API keys' },
    { id: 'tools', title: 'Tool Permissions', category: 'Workspace', path: '/tools', icon: Key, description: 'Deny-by-default tool authorization firewall' },
    { id: 'policies', title: 'Policy Engine', category: 'Workspace', path: '/policies', icon: ShieldCheck, description: 'Action matrices, thresholds & rule priorities' },
    
    // Protection
    { id: 'rag', title: 'RAG Security Scanner', category: 'Protection', path: '/rag', icon: FileSearch, description: 'Poisoned document detection & isolation' },
    { id: 'dlp', title: 'Data Leakage Protection', category: 'Protection', path: '/dlp', icon: EyeOff, description: 'Automated redaction of credentials & PII' },
    { id: 'incidents', title: 'Incident Management', category: 'Protection', path: '/incidents', icon: AlertTriangle, description: 'Security alerts, triage & resolution tracking' },
    { id: 'approvals', title: 'Human Approval Center', category: 'Protection', path: '/approvals', icon: Key, description: 'Cryptographically bound tool authorization queue' },

    // Testing
    { id: 'simulator', title: 'Attack Simulator', category: 'Testing', path: '/simulator', icon: Swords, description: '10 selectable attack scenarios with side-by-side comparison' },
    { id: 'benchmark', title: 'Red Team Lab', category: 'Testing', path: '/benchmark', icon: Target, description: 'Empirical benchmark runner across 200+ test cases' },
    { id: 'replay', title: 'Attack Replay', category: 'Testing', path: '/replay', icon: RefreshCw, description: 'Replay historical attacks through updated policies' },

    // Intelligence
    { id: 'analytics', title: 'Security Analytics', category: 'Intelligence', path: '/analytics', icon: BarChart3, description: 'Threat trends, latency breakdowns & OWASP maps' },
    { id: 'intel', title: 'Threat Intelligence', category: 'Intelligence', path: '/intel', icon: Globe, description: 'MITRE ATLAS matrix & active detection signatures' },
    { id: 'audit', title: 'Audit Logs', category: 'Intelligence', path: '/audit', icon: ScrollText, description: 'Append-only SHA-256 hash-chain verification' },

    // Developers & Settings
    { id: 'playground', title: 'API Playground', category: 'Developers', path: '/playground', icon: Code2, description: 'Direct REST client for testing Gateway APIs' },
    { id: 'integrations', title: 'Integrations & Webhooks', category: 'Developers', path: '/integrations', icon: Shield, description: 'SIEM, Slack, and webhook security telemetry' },
    { id: 'docs', title: 'Documentation', category: 'Developers', path: '/docs', icon: BookOpen, description: 'Architecture, OWASP LLM taxonomy & API reference' },
    { id: 'settings', title: 'Settings', category: 'Settings', path: '/settings', icon: Settings, description: 'System preferences & thresholds' },
  ];

  const filtered = commands.filter(c =>
    c.title.toLowerCase().includes(query.toLowerCase()) ||
    c.category.toLowerCase().includes(query.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(query.toLowerCase()))
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        onClose();
      }
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev < filtered.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : filtered.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          navigate(filtered[selectedIndex].path);
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-[#102B59]/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-white dark:bg-[#152C52] border border-[#DCE6F5] dark:border-[#2D4C7D] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#DCE6F5] dark:border-[#2D4C7D] bg-[#EFF5FF] dark:bg-[#10264A]">
          <Search className="w-4 h-4 text-[#2563EB]" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type a command or search modules... (Press Esc to close)"
            className="flex-1 bg-transparent text-[#172B4D] dark:text-white placeholder-[#64748B] text-xs font-medium focus:outline-none"
            autoFocus
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[9px] font-mono text-[#64748B] bg-white dark:bg-[#0C1E3D] rounded border border-[#DCE6F5] dark:border-[#2D4C7D]">
            ESC
          </kbd>
        </div>

        {/* Command Results */}
        <div className="overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#64748B]">
              No matching commands or pages found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.path);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
                    isSelected
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-[#172B4D] dark:text-[#CBD5E1] hover:bg-[#EFF5FF] dark:hover:bg-[#1B3560]'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-white/20 text-white' : 'bg-[#EFF5FF] dark:bg-[#10264A] text-[#2563EB]'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold truncate">{item.title}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded uppercase font-bold tracking-wider ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-[#EFF5FF] dark:bg-[#10264A] text-[#2563EB]'
                      }`}>
                        {item.category}
                      </span>
                    </div>
                    {item.description && (
                      <p className={`text-[10px] truncate ${isSelected ? 'text-white/80' : 'text-[#64748B]'}`}>
                        {item.description}
                      </p>
                    )}
                  </div>
                  {isSelected && (
                    <kbd className="text-[9px] font-mono font-medium text-white bg-white/20 px-1 py-0.2 rounded">
                      ↵ Enter
                    </kbd>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-3.5 py-2 border-t border-[#DCE6F5] dark:border-[#2D4C7D] bg-[#F8FAFF] dark:bg-[#10264A] flex items-center justify-between text-[10px] text-[#64748B]">
          <span>Navigate with <kbd className="px-1 bg-white border border-[#DCE6F5] rounded">↑</kbd> <kbd className="px-1 bg-white border border-[#DCE6F5] rounded">↓</kbd></span>
          <span>Select <kbd className="px-1 bg-white border border-[#DCE6F5] rounded">Enter</kbd></span>
        </div>
      </div>
    </div>
  );
};
