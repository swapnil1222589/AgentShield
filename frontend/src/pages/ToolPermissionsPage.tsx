import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Key, ShieldCheck, AlertCircle, Database, Mail, Search, FileText, Code, CheckCircle2, ShieldAlert } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard, SeverityBadge } from '../components/common/CardsAndBadges';
import { TargetAgentSelector } from '../components/common/TargetAgentSelector';
import { Tool, Agent } from '../types';

export const ToolPermissionsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  const { data: tools, isLoading } = useQuery({
    queryKey: ['tools-list'],
    queryFn: () => api.getTools()
  });

  const updateToolMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateTool(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tools-list'] });
    }
  });

  const updateAgentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateAgent(id, data),
    onSuccess: (updatedAgent) => {
      setSelectedAgent(updatedAgent);
      queryClient.invalidateQueries({ queryKey: ['agents-list'] });
    }
  });

  const handleToggleAgentTool = (toolId: string) => {
    if (!selectedAgent) return;
    const currentTools: string[] = selectedAgent.allowed_tool_ids || [];
    const newTools = currentTools.includes(toolId)
      ? currentTools.filter((id) => id !== toolId)
      : [...currentTools, toolId];

    updateAgentMutation.mutate({
      id: selectedAgent.id,
      data: { allowed_tool_ids: newTools }
    });
  };

  const getToolIcon = (id: string) => {
    switch (id) {
      case 'database_query': return Database;
      case 'send_email': return Mail;
      case 'search': return Search;
      case 'read_document': return FileText;
      case 'code_sandbox': return Code;
      default: return Key;
    }
  };

  return (
    <div className="space-y-6">
      {/* Target Agent Selector */}
      <GlassCard>
        <TargetAgentSelector
          selectedAgentId={selectedAgent?.id || ''}
          onSelectAgent={(agent) => setSelectedAgent(agent)}
          label="Select Target Agent to Inspect & Manage Specific Tool Entitlements"
        />
      </GlassCard>

      {/* Policy Concept Callout */}
      <div className="p-4 rounded-2xl bg-[#EFF6FF] dark:bg-[#10264A] border border-[#BFDBFE] dark:border-[#2D4C7D] text-xs text-[#1E40AF] dark:text-[#93C5FD] flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#2563EB] flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#172B4D] dark:text-white block mb-0.5">Explicit Deny-by-Default Tool Policy Enforced</span>
          <span className="text-[#475569] dark:text-[#CBD5E1]">
            AI agents possess zero tool permissions by default. Any tool invocation without an active entitlement is halted at Stage 6 of the gateway. Tools configured with "Requires Approval" automatically trigger the cryptographic human approval queue.
          </span>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {(tools || []).map((tool: Tool) => {
          const Icon = getToolIcon(tool.id);
          const isAllowedForAgent = selectedAgent
            ? (selectedAgent.allowed_tool_ids || []).includes(tool.id)
            : false;

          return (
            <GlassCard key={tool.id} className="flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#10264A] border border-[#BFDBFE] dark:border-[#2D4C7D] flex items-center justify-center text-[#2563EB]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#172B4D] dark:text-white">{tool.display_name}</h4>
                      <span className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">{tool.id}</span>
                    </div>
                  </div>
                  <SeverityBadge severity={tool.risk_level} />
                </div>

                <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-3 leading-relaxed">
                  {tool.description}
                </p>

                {/* Schema definition preview */}
                <div className="mt-4 pt-3 border-t border-[#DCE6F5] dark:border-[#2D4C7D] text-xs">
                  <span className="text-[#64748B] dark:text-[#94A3B8] font-bold block mb-1">Required Parameters:</span>
                  <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                    {(tool.schema_def?.required || []).map((req: string) => (
                      <span key={req} className="px-2 py-0.5 rounded bg-[#F8FAFF] dark:bg-[#0F172A] text-[#2563EB] dark:text-[#60A5FA] border border-[#DCE6F5] dark:border-[#334155] font-bold">
                        {req}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Agent Entitlement Section if an agent is selected */}
              {selectedAgent && (
                <div className="pt-3 border-t border-[#BFDBFE] dark:border-[#2D4C7D] bg-[#EFF6FF] dark:bg-[#10264A] -mx-4 -mb-1 px-4 py-3 rounded-b-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#172B4D] dark:text-white font-bold flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-[#2563EB]" />
                      {selectedAgent.name}:
                    </span>
                    <button
                      onClick={() => handleToggleAgentTool(tool.id)}
                      disabled={updateAgentMutation.isPending}
                      className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all ${
                        isAllowedForAgent
                          ? 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]'
                          : 'bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]'
                      }`}
                    >
                      {isAllowedForAgent ? 'ENTITLED (ALLOWED)' : 'DENIED (BLOCKED)'}
                    </button>
                  </div>
                </div>
              )}

              {/* Controls: Requires Approval & Active toggles */}
              <div className="space-y-2 pt-3 border-t border-[#DCE6F5] dark:border-[#2D4C7D] text-xs">
                <div className="flex items-center justify-between p-2 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] border border-[#DCE6F5] dark:border-[#2D4C7D]">
                  <span className="text-[#172B4D] dark:text-[#CBD5E1] font-semibold">Require Human Approval:</span>
                  <button
                    onClick={() =>
                      updateToolMutation.mutate({
                        id: tool.id,
                        data: { requires_approval: !tool.requires_approval }
                      })
                    }
                    className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-colors ${
                      tool.requires_approval
                        ? 'bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]'
                        : 'bg-[#F1F5F9] dark:bg-[#0F172A] text-[#64748B] dark:text-[#94A3B8] border border-[#CBD5E1] dark:border-[#334155]'
                    }`}
                  >
                    {tool.requires_approval ? 'MANDATORY' : 'AUTO-PASS'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] border border-[#DCE6F5] dark:border-[#2D4C7D]">
                  <span className="text-[#172B4D] dark:text-[#CBD5E1] font-semibold">Global Tool Status:</span>
                  <button
                    onClick={() =>
                      updateToolMutation.mutate({
                        id: tool.id,
                        data: { is_active: !tool.is_active }
                      })
                    }
                    className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-colors ${
                      tool.is_active
                        ? 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]'
                        : 'bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]'
                    }`}
                  >
                    {tool.is_active ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};
