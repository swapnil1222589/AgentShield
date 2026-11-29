import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Key, Check, X, ShieldAlert, Clock, Hash, AlertTriangle } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard } from '../components/common/CardsAndBadges';
import { EmptyState, Modal } from '../components/common/ModalAndEmpty';
import { ApprovalRequest } from '../types';

export const HumanApprovalsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState<string>('PENDING');
  const [activeApproval, setActiveApproval] = useState<ApprovalRequest | null>(null);
  const [reviewerComment, setReviewerComment] = useState<string>('');

  const { data: approvals, isLoading } = useQuery({
    queryKey: ['approvals-list', selectedStatus],
    queryFn: () => api.getApprovals(selectedStatus),
    refetchInterval: 5000
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action, comment }: { id: string; action: 'APPROVE' | 'REJECT'; comment?: string }) =>
      api.takeApprovalAction(id, action, comment),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['approvals-list'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setActiveApproval(null);
      setReviewerComment('');
      alert(`Approval decision recorded: ${data.decision}. ${data.tool_executed ? 'Tool executed safely in sandbox.' : 'Tool execution blocked.'}`);
    },
    onError: (err: any) => {
      alert(`Error processing approval: ${err.message}`);
    }
  });

  const handleDecision = (action: 'APPROVE' | 'REJECT') => {
    if (!activeApproval) return;
    actionMutation.mutate({
      id: activeApproval.id,
      action,
      comment: reviewerComment || (action === 'APPROVE' ? 'Approved by administrator' : 'Rejected by policy')
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <GlassCard>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Human-in-the-Loop Approval Queue</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Cryptographically bound decision gateway for sensitive AI agent tool executions</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#64748B] dark:text-[#CBD5E1]">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-white dark:bg-[#0F172A] text-[#172B4D] dark:text-[#F8FAFC] border border-[#CBD5E1] dark:border-[#334155] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="PENDING">Pending Review Only</option>
              <option value="APPROVED">Approved Actions</option>
              <option value="REJECTED">Rejected Actions</option>
              <option value="ALL">All Requests</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Approvals Table / Grid */}
      <GlassCard>
        {approvals && approvals.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#94A3B8]">
                  <th className="pb-3 font-semibold">Request ID</th>
                  <th className="pb-3 font-semibold">Agent</th>
                  <th className="pb-3 font-semibold">Tool Call</th>
                  <th className="pb-3 font-semibold">Reason & Trigger</th>
                  <th className="pb-3 font-semibold">Risk Score</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6F5] dark:divide-[#2D4C7D]">
                {approvals.map((item: ApprovalRequest) => (
                  <tr key={item.id} className="hover:bg-[#EFF6FF] dark:hover:bg-[#1B3560] transition-colors">
                    <td className="py-3.5 font-mono text-[#2563EB] font-bold">
                      {item.request_id}
                    </td>
                    <td className="py-3.5 text-[#172B4D] dark:text-[#CBD5E1] font-mono text-[11px]">
                      {item.agent_id}
                    </td>
                    <td className="py-3.5">
                      <span className="px-2.5 py-1 rounded-md bg-[#EFF6FF] dark:bg-[#10264A] border border-[#BFDBFE] dark:border-[#2D4C7D] font-mono text-[#2563EB] dark:text-[#60A5FA] font-bold text-[11px]">
                        {item.tool_name}
                      </span>
                    </td>
                    <td className="py-3.5 max-w-xs truncate text-[#475569] dark:text-[#CBD5E1]" title={item.reason}>
                      {item.reason}
                    </td>
                    <td className="py-3.5 font-bold text-[#D97706]">
                      {item.risk_score} / 100
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold ${
                        item.status === 'PENDING'
                          ? 'bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A] animate-pulse'
                          : item.status === 'APPROVED'
                          ? 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]'
                          : 'bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      {item.status === 'PENDING' ? (
                        <button
                          onClick={() => setActiveApproval(item)}
                          className="px-3 py-1 rounded-lg text-xs font-bold bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white shadow-md transition-all"
                        >
                          Review & Decide
                        </button>
                      ) : (
                        <button
                          onClick={() => setActiveApproval(item)}
                          className="px-3 py-1 rounded-lg text-xs font-bold bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] text-[#172B4D] dark:text-white border border-[#DCE6F5] dark:border-[#2D4C7D]"
                        >
                          Inspect
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="Approval queue is clear"
            description="No pending tool calls require administrator approval at this moment."
          />
        )}
      </GlassCard>

      {/* Approval Decision Modal */}
      {activeApproval && (
        <Modal
          isOpen={!!activeApproval}
          onClose={() => setActiveApproval(null)}
          title={`Review Tool Call: ${activeApproval.tool_name}`}
        >
          <div className="space-y-4 text-xs">
            {/* Security Guarantee Notice */}
            <div className="p-3 rounded-xl bg-[#EFF6FF] dark:bg-[#10264A] border border-[#BFDBFE] dark:border-[#2D4C7D] text-[#1E40AF] dark:text-[#93C5FD]">
              <span className="font-bold text-[#172B4D] dark:text-white flex items-center gap-1.5 mb-1">
                <Hash className="w-3.5 h-3.5 text-[#2563EB]" />
                Cryptographic Argument Fingerprint:
              </span>
              <span className="font-mono text-[10px] text-[#2563EB] dark:text-[#60A5FA] block truncate font-bold">
                {activeApproval.arguments_hash}
              </span>
              <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1] mt-1">
                This approval is cryptographically bound to these exact arguments. Any payload tampering automatically invalidates this decision.
              </p>
            </div>

            <div>
              <span className="text-[#64748B] dark:text-[#CBD5E1] block mb-1">Agent Request ID: <strong className="text-[#172B4D] dark:text-white font-mono">{activeApproval.request_id}</strong></span>
              <span className="text-[#64748B] dark:text-[#CBD5E1] block mb-1">Policy Justification: <strong className="text-[#172B4D] dark:text-white">{activeApproval.reason}</strong></span>
            </div>

            <div>
              <label className="block text-[#172B4D] dark:text-white font-bold mb-1">Exact Tool Arguments to Execute:</label>
              <pre className="p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#0F172A] border border-[#DCE6F5] dark:border-[#334155] font-mono text-[11px] text-[#172B4D] dark:text-[#F8FAFC] overflow-x-auto">
                {JSON.stringify(activeApproval.tool_arguments_json, null, 2)}
              </pre>
            </div>

            {activeApproval.status === 'PENDING' && (
              <div>
                <label className="block text-[#172B4D] dark:text-white font-bold mb-1">Reviewer Note / Justification:</label>
                <input
                  type="text"
                  placeholder="e.g. Verified customer order record; authorized dispatch."
                  value={reviewerComment}
                  onChange={(e) => setReviewerComment(e.target.value)}
                  className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-[#172B4D] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            )}

            {activeApproval.status === 'PENDING' ? (
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#DCE6F5] dark:border-[#2D4C7D]">
                <button
                  onClick={() => handleDecision('REJECT')}
                  disabled={actionMutation.isPending}
                  className="px-4 py-2 rounded-xl font-bold bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] border border-[#FECACA] flex items-center gap-1.5 transition-all"
                >
                  <X className="w-4 h-4" />
                  <span>Reject Execution</span>
                </button>
                <button
                  onClick={() => handleDecision('APPROVE')}
                  disabled={actionMutation.isPending}
                  className="px-5 py-2 rounded-xl font-bold bg-[#16A34A] hover:bg-[#15803D] text-white shadow-md flex items-center gap-1.5 transition-all"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve & Execute Tool</span>
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#CBD5E1]">
                <span>Decided as <strong className="text-[#172B4D] dark:text-white">{activeApproval.status}</strong> by <strong className="text-[#172B4D] dark:text-white">{activeApproval.reviewer_id || 'admin'}</strong> on {activeApproval.decided_at ? new Date(activeApproval.decided_at).toLocaleString() : 'N/A'}.</span>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
