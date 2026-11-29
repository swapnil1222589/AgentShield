import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import {
  Globe, ShieldAlert, CheckCircle2, Search, Zap,
  Activity, ArrowUpRight, Filter, ShieldCheck, Lock, ExternalLink
} from 'lucide-react';

export const ThreatIntelPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'atlas' | 'owasp' | 'signatures'>('atlas');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: intel, isLoading } = useQuery<any>({
    queryKey: ['threat-intelligence'],
    queryFn: () => api.getThreatIntel()
  });

  const mitreAtlas = intel?.mitre_atlas || [];
  const owaspTop10 = intel?.owasp_top_10 || [];
  const signatures = intel?.active_signatures || [];
  const stats = intel?.stats || {
    total_rules: 48,
    monitored_tactics: 5,
    average_coverage: '98.2%',
    threat_feed_sync: 'AUTOMATIC'
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-card border border-border-main shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-content-primary">Threat Intelligence & MITRE ATLAS</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-status-success/15 text-status-success border border-status-success/30">
              LIVE SIGNATURES SYNCED
            </span>
          </div>
          <p className="text-xs text-content-secondary mt-1">
            Global adversarial taxonomy mapping, OWASP Top 10 for Agentic AI, and continuous indicator-of-compromise (IoC) feeds.
          </p>
        </div>

        {/* Quick Stats Pill */}
        <div className="flex items-center gap-4 bg-card-elevated px-4 py-2 rounded-xl border border-border-main">
          <div>
            <span className="text-[10px] text-content-muted block uppercase font-bold">Coverage</span>
            <span className="text-sm font-extrabold text-accent-blue">{stats.average_coverage}</span>
          </div>
          <div className="border-l border-border-main pl-4">
            <span className="text-[10px] text-content-muted block uppercase font-bold">Active Rules</span>
            <span className="text-sm font-extrabold text-content-primary">{stats.total_rules} Signatures</span>
          </div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-card p-1 rounded-xl border border-border-main">
          <button
            onClick={() => setActiveTab('atlas')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'atlas'
                ? 'bg-accent-blue text-white shadow-sm'
                : 'text-content-muted hover:text-content-primary'
            }`}
          >
            MITRE ATLAS Matrix
          </button>
          <button
            onClick={() => setActiveTab('owasp')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'owasp'
                ? 'bg-accent-blue text-white shadow-sm'
                : 'text-content-muted hover:text-content-primary'
            }`}
          >
            OWASP LLM Top 10
          </button>
          <button
            onClick={() => setActiveTab('signatures')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'signatures'
                ? 'bg-accent-blue text-white shadow-sm'
                : 'text-content-muted hover:text-content-primary'
            }`}
          >
            Active Signatures & IoCs
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-content-muted absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter techniques or patterns..."
            className="w-full bg-card border border-border-main rounded-xl pl-9 pr-3 py-1.5 text-xs text-content-primary placeholder-content-muted focus:outline-none focus:border-accent-blue"
          />
        </div>
      </div>

      {/* TAB 1: MITRE ATLAS Matrix */}
      {activeTab === 'atlas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mitreAtlas.map((tactic: any) => (
            <div key={tactic.tactic_id} className="p-4 rounded-xl bg-card border border-border-main shadow-card space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border-main">
                <div>
                  <span className="text-[10px] font-mono font-bold text-accent-blue block">{tactic.tactic_id}</span>
                  <h3 className="text-sm font-bold text-content-primary">{tactic.tactic_name}</h3>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-card-elevated text-content-muted border border-border-main font-semibold">
                  {tactic.techniques.length} Techniques
                </span>
              </div>

              <div className="space-y-2">
                {tactic.techniques.map((tech: any) => (
                  <div key={tech.id} className="p-2.5 rounded-lg bg-card-elevated border border-border-main flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-content-muted">{tech.id}</span>
                        <span className="font-semibold text-content-primary">{tech.name}</span>
                      </div>
                      <span className="text-[10px] text-content-muted block mt-0.5">Coverage: {tech.coverage}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-status-success/15 text-status-success border border-status-success/30">
                      {tech.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: OWASP Top 10 for LLMs */}
      {activeTab === 'owasp' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {owaspTop10.map((item: any) => (
            <div key={item.code} className="p-4 rounded-xl bg-card border border-border-main shadow-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-accent-blue/15 text-accent-blue border border-accent-blue/30 font-mono text-xs font-bold">
                  {item.code}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  item.severity === 'CRITICAL' ? 'bg-status-critical/15 text-status-critical' : 'bg-status-warning/15 text-status-warning'
                }`}>
                  {item.severity}
                </span>
              </div>
              <h3 className="text-sm font-bold text-content-primary">{item.name}</h3>
              <p className="text-xs text-content-secondary">{item.description}</p>
              <div className="pt-2 flex justify-between items-center text-[11px] text-content-muted border-t border-border-main">
                <span>Mitigation Status:</span>
                <span className="font-bold text-status-success flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Active Signatures & IoCs */}
      {activeTab === 'signatures' && (
        <div className="p-5 rounded-xl bg-card border border-border-main shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-card-elevated text-content-muted border-b border-border-main">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Rule ID</th>
                  <th className="py-2.5 px-3 font-semibold">Signature Name</th>
                  <th className="py-2.5 px-3 font-semibold">Pattern / Heuristic</th>
                  <th className="py-2.5 px-3 font-semibold">Type</th>
                  <th className="py-2.5 px-3 font-semibold">Hit Count</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-main">
                {signatures.map((sig: any) => (
                  <tr key={sig.id} className="hover:bg-card-elevated/50 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-[11px] text-accent-blue">{sig.id}</td>
                    <td className="py-2.5 px-3 font-semibold text-content-primary">{sig.name}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-content-secondary max-w-xs truncate">{sig.pattern}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-card-elevated text-content-muted border border-border-main">
                        {sig.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-content-primary">{sig.hit_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
