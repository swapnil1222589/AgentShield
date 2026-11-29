import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle, ShieldAlert, Search, Filter } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard, SeverityBadge, OWASPBadge } from '../components/common/CardsAndBadges';
import { EmptyState, Modal } from '../components/common/ModalAndEmpty';

export const IncidentManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedIncident, setSelectedIncident] = useState<any | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');

  const { data: incidents, isLoading } = useQuery({
    queryKey: ['incidents-list', statusFilter],
    queryFn: () => api.getIncidents(statusFilter, 'ALL')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateIncident(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents-list'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setSelectedIncident(null);
      setResolutionNote('');
      alert('Incident status updated successfully.');
    }
  });

  const handleStatusChange = (newStatus: string) => {
    if (!selectedIncident) return;
    updateMutation.mutate({
      id: selectedIncident.id,
      data: {
        status: newStatus,
        mitigated_by: 'CISO / SecOps Admin',
        reviewer_notes: resolutionNote
      }
    });
  };

  return (
    <div className="space-y-6">
      <GlassCard>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Security Incident Response</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Triage, investigate and mitigate high-severity AI gateway security breaches</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#64748B] dark:text-[#CBD5E1]">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white dark:bg-[#0F172A] text-[#172B4D] dark:text-[#F8FAFC] border border-[#CBD5E1] dark:border-[#334155] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="ALL">All Incidents</option>
              <option value="OPEN">Open Incidents</option>
              <option value="INVESTIGATING">Under Investigation</option>
              <option value="RESOLVED">Resolved Incidents</option>
            </select>
          </div>
        </div>
      </GlassCard>

      <GlassCard>
        {incidents && incidents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#94A3B8]">
                  <th className="pb-3 font-semibold">Incident #</th>
                  <th className="pb-3 font-semibold">Title</th>
                  <th className="pb-3 font-semibold">OWASP Taxonomy</th>
                  <th className="pb-3 font-semibold">Severity</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Detected</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6F5] dark:divide-[#2D4C7D]">
                {incidents.map((inc: any) => (
                  <tr key={inc.id} className="hover:bg-[#EFF6FF] dark:hover:bg-[#1B3560] transition-colors">
                    <td className="py-3.5 font-mono text-[#2563EB] font-bold">{inc.incident_number}</td>
                    <td className="py-3.5 font-bold text-[#172B4D] dark:text-white">{inc.title}</td>
                    <td className="py-3.5"><OWASPBadge category={inc.owasp_category} /></td>
                    <td className="py-3.5"><SeverityBadge severity={inc.severity} /></td>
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
                      {new Date(inc.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => setSelectedIncident(inc)}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] text-[#172B4D] dark:text-white border border-[#DCE6F5] dark:border-[#2D4C7D]"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No incidents found"
            description="All incidents resolved. System is running cleanly."
          />
        )}
      </GlassCard>

      {/* Incident Triage Modal */}
      {selectedIncident && (
        <Modal
          isOpen={!!selectedIncident}
          onClose={() => setSelectedIncident(null)}
          title={`Triage Incident: ${selectedIncident.incident_number}`}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <SeverityBadge severity={selectedIncident.severity} />
              <OWASPBadge category={selectedIncident.owasp_category} />
              <span className="text-[#64748B] dark:text-[#CBD5E1]">Current Status: <strong className="text-[#172B4D] dark:text-white">{selectedIncident.status}</strong></span>
            </div>

            <div>
              <h4 className="font-bold text-[#172B4D] dark:text-white text-sm mb-1">{selectedIncident.title}</h4>
              <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{selectedIncident.description}</p>
            </div>

            {selectedIncident.evidence && (
              <div>
                <span className="text-[#172B4D] dark:text-white block mb-1 font-bold">Evidence Payload:</span>
                <pre className="p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#0F172A] border border-[#DCE6F5] dark:border-[#334155] font-mono text-[11px] text-[#172B4D] dark:text-[#F8FAFC] overflow-x-auto">
                  {JSON.stringify(selectedIncident.evidence, null, 2)}
                </pre>
              </div>
            )}

            <div>
              <label className="block text-[#172B4D] dark:text-white font-bold mb-1">Mitigation Note / Root Cause Analysis:</label>
              <textarea
                rows={2}
                placeholder="Details on agent policy tightening or prompt guardrail updates..."
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-[#172B4D] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="pt-4 flex items-center justify-end gap-2 border-t border-[#DCE6F5] dark:border-[#2D4C7D]">
              <button
                onClick={() => handleStatusChange('INVESTIGATING')}
                disabled={updateMutation.isPending}
                className="px-4 py-2 rounded-xl bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A] font-bold hover:bg-[#FDE68A]"
              >
                Mark Investigating
              </button>
              <button
                onClick={() => handleStatusChange('RESOLVED')}
                disabled={updateMutation.isPending}
                className="px-4 py-2 rounded-xl bg-[#16A34A] text-white font-bold hover:bg-[#15803D] shadow-md"
              >
                Mark Resolved & Closed
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
