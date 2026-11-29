import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, Sliders, CheckCircle2, AlertOctagon, Save } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard } from '../components/common/CardsAndBadges';
import { SecurityPolicy } from '../types';

export const PolicyEnginePage: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: policies, isLoading } = useQuery({
    queryKey: ['policies-list'],
    queryFn: () => api.getPolicies()
  });

  const [activePolicyId, setActivePolicyId] = useState<string>('policy-enterprise-strict');

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updatePolicy(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies-list'] });
      alert('Security policy thresholds updated successfully.');
    }
  });

  const currentPolicy = (policies || []).find((p: any) => p.id === activePolicyId) || policies?.[0];

  const [blockThreshold, setBlockThreshold] = useState<number>(75);
  const [approvalThreshold, setApprovalThreshold] = useState<number>(50);
  const [flagThreshold, setFlagThreshold] = useState<number>(25);

  React.useEffect(() => {
    if (currentPolicy) {
      setBlockThreshold(currentPolicy.risk_threshold_block);
      setApprovalThreshold(currentPolicy.risk_threshold_approval);
      setFlagThreshold(currentPolicy.risk_threshold_flag);
    }
  }, [currentPolicy]);

  const handleSave = () => {
    if (!currentPolicy) return;
    updateMutation.mutate({
      id: currentPolicy.id,
      data: {
        risk_threshold_block: blockThreshold,
        risk_threshold_approval: approvalThreshold,
        risk_threshold_flag: flagThreshold
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Policy Selector Header */}
      <GlassCard>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Security Policy Engine</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Manage risk scoring thresholds and autonomous enforcement action rules</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#64748B] dark:text-[#CBD5E1]">Active Policy:</span>
            <select
              value={activePolicyId}
              onChange={(e) => setActivePolicyId(e.target.value)}
              className="bg-white dark:bg-[#0F172A] text-[#172B4D] dark:text-[#F8FAFC] border border-[#CBD5E1] dark:border-[#334155] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {(policies || []).map((p: any) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Threshold Sliders Card */}
      {currentPolicy && (
        <GlassCard className="space-y-6">
          <div className="space-y-1">
            <h4 className="font-extrabold text-base text-[#172B4D] dark:text-white">{currentPolicy.name}</h4>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">{currentPolicy.description}</p>
          </div>

          <div className="space-y-5 pt-2">
            {/* Block Threshold Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#DC2626] flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4" />
                  Immediate Execution BLOCK Threshold (Risk &ge; {blockThreshold})
                </span>
                <span className="font-mono font-bold text-[#DC2626] text-sm">{blockThreshold} / 100</span>
              </div>
              <input
                type="range"
                min={50}
                max={95}
                value={blockThreshold}
                onChange={(e) => setBlockThreshold(Number(e.target.value))}
                className="w-full accent-[#DC2626] h-2 bg-[#E2E8F0] dark:bg-[#0F172A] rounded-lg cursor-pointer"
              />
              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Any prompt, indirect injection, or tool call scoring at or above this value will be halted immediately.
              </p>
            </div>

            {/* Approval Threshold Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#D97706] flex items-center gap-1.5">
                  <Sliders className="w-4 h-4" />
                  Human-in-the-Loop APPROVAL Threshold (Risk &ge; {approvalThreshold})
                </span>
                <span className="font-mono font-bold text-[#D97706] text-sm">{approvalThreshold} / 100</span>
              </div>
              <input
                type="range"
                min={30}
                max={75}
                value={approvalThreshold}
                onChange={(e) => setApprovalThreshold(Number(e.target.value))}
                className="w-full accent-[#D97706] h-2 bg-[#E2E8F0] dark:bg-[#0F172A] rounded-lg cursor-pointer"
              />
              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Actions in this range pause execution and route to the administrator approval queue.
              </p>
            </div>

            {/* Flag Threshold Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#2563EB] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  FLAG FOR REVIEW / Audit Monitoring Threshold (Risk &ge; {flagThreshold})
                </span>
                <span className="font-mono font-bold text-[#2563EB] text-sm">{flagThreshold} / 100</span>
              </div>
              <input
                type="range"
                min={10}
                max={45}
                value={flagThreshold}
                onChange={(e) => setFlagThreshold(Number(e.target.value))}
                className="w-full accent-[#2563EB] h-2 bg-[#E2E8F0] dark:bg-[#0F172A] rounded-lg cursor-pointer"
              />
              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Requests above this value are permitted but tagged for enhanced telemetry in the audit trail.
              </p>
            </div>
          </div>

          <div className="pt-4 flex justify-end border-t border-[#DCE6F5] dark:border-[#2D4C7D]">
            <button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white shadow-md flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{updateMutation.isPending ? 'Updating...' : 'Save Policy Changes'}</span>
            </button>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
