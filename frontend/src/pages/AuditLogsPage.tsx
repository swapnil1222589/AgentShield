import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ScrollText, Search, ShieldCheck, Download, AlertOctagon, CheckCircle2, Hash } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard } from '../components/common/CardsAndBadges';
import { AuditLogItem } from '../types';
import { Modal } from '../components/common/ModalAndEmpty';

export const AuditLogsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEventType, setSelectedEventType] = useState('');
  const [activeLog, setActiveLog] = useState<AuditLogItem | null>(null);

  const { data: logs, isLoading, refetch } = useQuery({
    queryKey: ['audit-logs', selectedEventType, searchTerm],
    queryFn: () => api.getAuditLogs(100, 0, selectedEventType || undefined, searchTerm || undefined)
  });

  const verifyMutation = useMutation({
    mutationFn: () => api.verifyAuditChain(),
    onSuccess: (data) => {
      alert(`Audit Chain Verification Result:\n\n${data.verification_message}\n\nTotal blocks verified: ${data.total_events_checked}\nChain status: ${data.is_valid ? 'UNCOMPROMISED (VALID)' : 'TAMPERED (INVALID)'}`);
    }
  });

  return (
    <div className="space-y-6">
      {/* Immutability Notice Callout */}
      <div className="p-4 rounded-2xl bg-[#EFF6FF] dark:bg-[#10264A] border border-[#BFDBFE] dark:border-[#2D4C7D] text-xs text-[#1E40AF] dark:text-[#93C5FD] flex items-start gap-3">
        <Hash className="w-5 h-5 text-[#2563EB] flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#172B4D] dark:text-white block mb-0.5">Append-Only Cryptographic Hash Chain (SHA-256)</span>
          <span>
            Every security decision and tool intervention binds mathematically to the previous block's SHA-256 hash.
            <em> Note: Hash chaining enables instant mathematical detection of unauthorized modifications or deleted logs, but external WORM/cloud storage is advised for absolute immutability.</em>
          </span>
        </div>
      </div>

      {/* Action Header & Filters */}
      <GlassCard>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#64748B] dark:text-[#94A3B8]" />
              <input
                type="text"
                placeholder="Search audit trail..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#172B4D] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <select
              value={selectedEventType}
              onChange={(e) => setSelectedEventType(e.target.value)}
              className="bg-white dark:bg-[#0F172A] text-[#172B4D] dark:text-[#F8FAFC] border border-[#CBD5E1] dark:border-[#334155] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="">All Event Types</option>
              <option value="GATEWAY_REQUEST_EVALUATED">Gateway Evaluations</option>
              <option value="SECURITY_THREAT_BLOCKED">Threats Blocked</option>
              <option value="APPROVAL_APPROVED">Approvals Granted</option>
              <option value="APPROVAL_REJECTED">Approvals Rejected</option>
              <option value="SYSTEM_INITIALIZED">System Initialized</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => verifyMutation.mutate()}
              disabled={verifyMutation.isPending}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white shadow-md flex items-center gap-2 transition-all disabled:bg-[#93C5FD] disabled:cursor-not-allowed"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{verifyMutation.isPending ? 'Verifying Chain...' : 'Verify Hash Chain'}</span>
            </button>

            <a
              href={api.getAuditExportUrl('json')}
              download
              className="px-3 py-2 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] border border-[#DCE6F5] dark:border-[#2D4C7D] text-xs font-bold text-[#172B4D] dark:text-white flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>JSON</span>
            </a>
            <a
              href={api.getAuditExportUrl('csv')}
              download
              className="px-3 py-2 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] border border-[#DCE6F5] dark:border-[#2D4C7D] text-xs font-bold text-[#172B4D] dark:text-white flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>CSV</span>
            </a>
          </div>
        </div>
      </GlassCard>

      {/* Logs Table */}
      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#94A3B8] font-sans">
                <th className="pb-3 font-semibold">Seq #</th>
                <th className="pb-3 font-semibold">Timestamp</th>
                <th className="pb-3 font-semibold">Event Type</th>
                <th className="pb-3 font-semibold">Actor</th>
                <th className="pb-3 font-semibold">Action</th>
                <th className="pb-3 font-semibold">Current Hash (SHA-256)</th>
                <th className="pb-3 font-semibold text-right font-sans">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6F5] dark:divide-[#2D4C7D] text-[11px]">
              {(logs || []).map((log: AuditLogItem) => (
                <tr key={log.id} className="hover:bg-[#EFF6FF] dark:hover:bg-[#1B3560] transition-colors">
                  <td className="py-3 text-[#2563EB] font-bold">#{log.sequence_number}</td>
                  <td className="py-3 text-[#64748B] dark:text-[#94A3B8]">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td className="py-3 font-sans font-bold text-[#172B4D] dark:text-white">{log.event_type}</td>
                  <td className="py-3 text-[#475569] dark:text-[#CBD5E1] font-sans">{log.actor}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      log.action_taken === 'BLOCK'
                        ? 'text-[#DC2626] bg-[#FEE2E2]'
                        : log.action_taken === 'ALLOW'
                        ? 'text-[#16A34A] bg-[#DCFCE7]'
                        : 'text-[#2563EB] bg-[#EFF6FF]'
                    }`}>
                      {log.action_taken}
                    </span>
                  </td>
                  <td className="py-3 text-[#64748B] dark:text-[#94A3B8] truncate max-w-[140px]" title={log.current_hash}>
                    {log.current_hash.slice(0, 16)}...
                  </td>
                  <td className="py-3 text-right font-sans">
                    <button
                      onClick={() => setActiveLog(log)}
                      className="px-2.5 py-1 rounded-lg bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] border border-[#DCE6F5] dark:border-[#2D4C7D] text-[#172B4D] dark:text-white font-semibold transition-colors"
                    >
                      View Block
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Log Detail Modal */}
      {activeLog && (
        <Modal
          isOpen={!!activeLog}
          onClose={() => setActiveLog(null)}
          title={`Audit Block #${activeLog.sequence_number} Details`}
        >
          <div className="space-y-4 text-xs">
            <div className="space-y-2 font-mono text-[11px]">
              <div className="p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#0F172A] border border-[#DCE6F5] dark:border-[#334155]">
                <span className="text-[#64748B] dark:text-[#94A3B8] block text-[10px] font-bold">Previous Hash (prev_hash):</span>
                <span className="text-[#D97706] dark:text-amber-400 break-all">{activeLog.prev_hash}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#0F172A] border border-[#DCE6F5] dark:border-[#334155]">
                <span className="text-[#64748B] dark:text-[#94A3B8] block text-[10px] font-bold">Current Cryptographic Hash (current_hash):</span>
                <span className="text-[#2563EB] break-all">{activeLog.current_hash}</span>
              </div>
            </div>

            <div>
              <span className="text-[#172B4D] dark:text-[#CBD5E1] font-bold block mb-1">Payload JSON:</span>
              <pre className="p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#0F172A] border border-[#DCE6F5] dark:border-[#334155] font-mono text-[11px] text-[#172B4D] dark:text-[#F8FAFC] overflow-x-auto">
                {JSON.stringify(activeLog.details_json, null, 2)}
              </pre>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
