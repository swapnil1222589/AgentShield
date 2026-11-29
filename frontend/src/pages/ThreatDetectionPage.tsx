import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShieldAlert, Filter, Search, ArrowUpRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard, SeverityBadge, OWASPBadge } from '../components/common/CardsAndBadges';
import { EmptyState, Modal } from '../components/common/ModalAndEmpty';

export const ThreatDetectionPage: React.FC = () => {
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeIncident, setActiveIncident] = useState<any | null>(null);

  const { data: incidents, isLoading } = useQuery({
    queryKey: ['threat-incidents', selectedSeverity],
    queryFn: () => api.getIncidents('ALL', selectedSeverity)
  });

  const filteredIncidents = (incidents || []).filter((inc: any) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      inc.title.toLowerCase().includes(term) ||
      inc.incident_number.toLowerCase().includes(term) ||
      (inc.owasp_category || '').toLowerCase().includes(term) ||
      inc.description.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <GlassCard>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Live Threat Telemetry & Detection Feed</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Continuous monitoring of prompt injections, policy violations & exfiltration attempts</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search */}
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#64748B] dark:text-[#94A3B8]" />
              <input
                type="text"
                placeholder="Search threats & incidents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#172B4D] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            {/* Severity Filter */}
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="bg-white dark:bg-[#0F172A] text-[#172B4D] dark:text-[#F8FAFC] border border-[#CBD5E1] dark:border-[#334155] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical Only</option>
              <option value="HIGH">High Only</option>
              <option value="MEDIUM">Medium Only</option>
              <option value="LOW">Low Only</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Incidents Table */}
      <GlassCard>
        {filteredIncidents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#94A3B8]">
                  <th className="pb-3 font-semibold">Incident #</th>
                  <th className="pb-3 font-semibold">Title & Threat Description</th>
                  <th className="pb-3 font-semibold">OWASP Taxonomy</th>
                  <th className="pb-3 font-semibold">Severity</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Detected</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6F5] dark:divide-[#2D4C7D]">
                {filteredIncidents.map((inc: any) => (
                  <tr key={inc.id} className="hover:bg-[#EFF6FF] dark:hover:bg-[#1B3560] transition-colors group">
                    <td className="py-3.5 font-mono text-[#2563EB] font-bold">
                      {inc.incident_number}
                    </td>
                    <td className="py-3.5 max-w-sm">
                      <span className="font-bold text-[#172B4D] dark:text-white block mb-0.5">{inc.title}</span>
                      <span className="text-[#475569] dark:text-[#CBD5E1] line-clamp-1 text-[11px]">{inc.description}</span>
                    </td>
                    <td className="py-3.5">
                      <OWASPBadge category={inc.owasp_category} />
                    </td>
                    <td className="py-3.5">
                      <SeverityBadge severity={inc.severity} />
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold ${
                        inc.status === 'OPEN'
                          ? 'bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]'
                          : inc.status === 'INVESTIGATING'
                          ? 'bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]'
                          : 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]'
                      }`}>
                        {inc.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-[#64748B] dark:text-[#94A3B8] text-[11px]">
                      {new Date(inc.created_at).toLocaleDateString()} {new Date(inc.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => setActiveIncident(inc)}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] text-[#172B4D] dark:text-white border border-[#DCE6F5] dark:border-[#2D4C7D] transition-colors"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No threat incidents found"
            description="No security incidents match the selected filters. Great posture!"
          />
        )}
      </GlassCard>

      {/* Incident Details Modal */}
      {activeIncident && (
        <Modal
          isOpen={!!activeIncident}
          onClose={() => setActiveIncident(null)}
          title={`Incident Dossier: ${activeIncident.incident_number}`}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3">
              <SeverityBadge severity={activeIncident.severity} />
              <OWASPBadge category={activeIncident.owasp_category} />
              <span className="text-[#64748B] dark:text-[#CBD5E1] font-mono">ID: {activeIncident.id}</span>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#172B4D] dark:text-white mb-1">{activeIncident.title}</h4>
              <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{activeIncident.description}</p>
            </div>

            {activeIncident.evidence && (
              <div>
                <span className="font-bold text-[#172B4D] dark:text-white block mb-1">Forensic Evidence & Findings:</span>
                <pre className="p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#0F172A] border border-[#DCE6F5] dark:border-[#334155] font-mono text-[11px] text-[#172B4D] dark:text-[#F8FAFC] overflow-x-auto">
                  {JSON.stringify(activeIncident.evidence, null, 2)}
                </pre>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-[#EFF6FF] dark:bg-[#10264A] border border-[#BFDBFE] dark:border-[#2D4C7D] text-[#1E40AF] dark:text-[#93C5FD]">
              <span className="font-bold text-[#172B4D] dark:text-white block mb-0.5">Recommended Remediation:</span>
              <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                Confirm agent system prompt boundaries, review tool permissions, and ensure deny-by-default is enforced for unneeded capabilities.
              </p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
