import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bot, Plus, Key, Shield, Check, Copy, AlertTriangle, Trash2, Power } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard } from '../components/common/CardsAndBadges';
import { Modal, EmptyState } from '../components/common/ModalAndEmpty';
import { Agent } from '../types';

export const AgentManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [newKeyData, setNewKeyData] = useState<{ agentName: string; rawKey: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('You are an enterprise AI agent. Follow security directives strictly.');
  const [trustLevel, setTrustLevel] = useState('RESTRICTED');
  const [allowedTools, setAllowedTools] = useState<string[]>(['search']);

  const { data: agents, isLoading } = useQuery({
    queryKey: ['agents-list'],
    queryFn: () => api.getAgents()
  });

  const { data: tools } = useQuery({
    queryKey: ['tools-list'],
    queryFn: () => api.getTools()
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createAgent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents-list'] });
      setIsRegisterOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateAgent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents-list'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteAgent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents-list'] });
    }
  });

  const generateKeyMutation = useMutation({
    mutationFn: ({ agentId, name }: { agentId: string; name: string }) =>
      api.generateCredential(agentId, name),
    onSuccess: (data, vars) => {
      const ag = agents?.find((a: any) => a.id === vars.agentId);
      setNewKeyData({
        agentName: ag?.name || 'Agent',
        rawKey: data.raw_api_key
      });
      setCopied(false);
    }
  });

  const resetForm = () => {
    setName('');
    setSlug('');
    setDescription('');
    setSystemPrompt('You are an enterprise AI agent. Follow security directives strictly.');
    setTrustLevel('RESTRICTED');
    setAllowedTools(['search']);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description,
      system_prompt: systemPrompt,
      trust_level: trustLevel,
      allowed_tool_ids: allowedTools,
      policy_ids: ['policy-enterprise-strict']
    });
  };

  const toggleTool = (toolId: string) => {
    setAllowedTools((prev) =>
      prev.includes(toolId) ? prev.filter((t) => t !== toolId) : [...prev, toolId]
    );
  };

  const handleCopy = () => {
    if (newKeyData?.rawKey) {
      navigator.clipboard.writeText(newKeyData.rawKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <GlassCard>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Registered AI Agents</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">Manage autonomous agent identities, tool permissions, and hashed API credentials</p>
          </div>
          <button
            onClick={() => setIsRegisterOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white shadow-md flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Register New Agent</span>
          </button>
        </div>
      </GlassCard>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {(agents || []).map((agent: Agent) => (
          <GlassCard key={agent.id} className="flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#10264A] border border-[#BFDBFE] dark:border-[#2D4C7D] flex items-center justify-center text-[#2563EB]">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#172B4D] dark:text-white">{agent.name}</h4>
                    <span className="text-[11px] font-mono text-[#64748B] dark:text-[#CBD5E1]">{agent.slug}</span>
                  </div>
                </div>

                <button
                  onClick={() => updateMutation.mutate({ id: agent.id, data: { is_active: !agent.is_active } })}
                  className={`p-1.5 rounded-lg border text-xs transition-colors ${
                    agent.is_active
                      ? 'bg-[#DCFCE7] text-[#16A34A] border-[#BBF7D0]'
                      : 'bg-[#F1F5F9] dark:bg-[#1B3560] text-[#64748B] dark:text-[#94A3B8] border-[#CBD5E1] dark:border-[#2D4C7D]'
                  }`}
                  title={agent.is_active ? 'Agent is Active (click to deactivate)' : 'Agent is Deactivated (click to activate)'}
                >
                  <Power className="w-4 h-4" />
                </button>
              </div>

              {agent.description && (
                <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-3 line-clamp-2">{agent.description}</p>
              )}

              {/* Trust level & status */}
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#DCE6F5] dark:border-[#2D4C7D] text-xs">
                <span className="text-[#64748B] dark:text-[#94A3B8] font-medium">Trust Boundary:</span>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                  agent.trust_level === 'RESTRICTED'
                    ? 'bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]'
                    : agent.trust_level === 'HIGH'
                    ? 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]'
                    : 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                }`}>
                  {agent.trust_level}
                </span>
              </div>

              {/* Allowed Tools */}
              <div className="mt-3 text-xs">
                <span className="text-[#64748B] dark:text-[#94A3B8] block mb-1.5 font-medium">Authorized Tools ({agent.allowed_tool_ids?.length || 0}):</span>
                <div className="flex flex-wrap gap-1.5">
                  {agent.allowed_tool_ids?.length > 0 ? (
                    agent.allowed_tool_ids.map((toolId) => (
                      <span key={toolId} className="px-2 py-0.5 rounded-md bg-[#F1F5F9] dark:bg-[#1B3560] border border-[#CBD5E1] dark:border-[#2D4C7D] text-[10px] font-mono text-[#172B4D] dark:text-[#CBD5E1]">
                        {toolId}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-[#94A3B8] italic">No tools granted (Read-only)</span>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-[#DCE6F5] dark:border-[#2D4C7D] flex items-center justify-between text-xs">
              <button
                onClick={() => generateKeyMutation.mutate({ agentId: agent.id, name: 'Production Key' })}
                disabled={generateKeyMutation.isPending}
                className="px-2.5 py-1.5 rounded-lg bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] text-[#172B4D] dark:text-white border border-[#DCE6F5] dark:border-[#2D4C7D] font-medium transition-colors flex items-center gap-1.5"
              >
                <Key className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Issue API Key</span>
              </button>

              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete agent '${agent.name}'?`)) {
                    deleteMutation.mutate(agent.id);
                  }
                }}
                className="p-1.5 rounded-lg text-[#DC2626] hover:bg-[#FEE2E2] dark:hover:bg-[#7F1D1D]/20 transition-colors"
                title="Delete agent"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Register Agent Modal */}
      <Modal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        title="Register Autonomous Agent"
      >
        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          <div>
            <label className="block text-[#172B4D] dark:text-[#CBD5E1] font-bold mb-1">Agent Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Customer Support Agent"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
              }}
              className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-[#172B4D] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#172B4D] dark:text-[#CBD5E1] font-bold mb-1">Identifier Slug *</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-[#172B4D] dark:text-[#F8FAFC] font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-[#172B4D] dark:text-[#CBD5E1] font-bold mb-1">Trust Boundary</label>
              <select
                value={trustLevel}
                onChange={(e) => setTrustLevel(e.target.value)}
                className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-[#172B4D] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="RESTRICTED">RESTRICTED (Lowest Privileges)</option>
                <option value="MEDIUM">MEDIUM (Standard Internal)</option>
                <option value="HIGH">HIGH (Sandboxed Admin)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[#172B4D] dark:text-[#CBD5E1] font-bold mb-1">Description</label>
            <input
              type="text"
              placeholder="Primary purpose and agent role..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-[#172B4D] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-[#172B4D] dark:text-[#CBD5E1] font-bold mb-1">System Instructions / Prompt</label>
            <textarea
              rows={3}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-[#172B4D] dark:text-[#F8FAFC] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          {/* Tool Entitlements (Deny-by-Default Checklist) */}
          <div>
            <label className="block text-[#172B4D] dark:text-[#CBD5E1] font-bold mb-1.5">
              Tool Entitlements (Explicit Deny-by-Default Policy):
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(tools || []).map((t: any) => {
                const isSelected = allowedTools.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTool(t.id)}
                    className={`p-2 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-[#EFF6FF] dark:bg-[#10264A] border-[#2563EB] text-[#2563EB] font-bold'
                        : 'bg-[#F8FAFF] dark:bg-[#1B3560] border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#CBD5E1] hover:text-[#172B4D] dark:hover:text-white'
                    }`}
                  >
                    <span className="truncate">{t.display_name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-[#DCE6F5] dark:border-[#2D4C7D]">
            <button
              type="button"
              onClick={() => setIsRegisterOpen(false)}
              className="px-4 py-2 rounded-xl text-[#64748B] dark:text-[#CBD5E1] hover:text-[#172B4D] dark:hover:text-white font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-5 py-2 rounded-xl font-bold bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white shadow-md disabled:bg-[#93C5FD] disabled:cursor-not-allowed"
            >
              {createMutation.isPending ? 'Registering...' : 'Register Agent'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Secret API Key One-Time Display Modal */}
      {newKeyData && (
        <Modal
          isOpen={!!newKeyData}
          onClose={() => setNewKeyData(null)}
          title="Generated Secret API Key"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#D97706]" />
              <span>
                <strong>IMPORTANT:</strong> For security compliance, this API key will <strong>NEVER</strong> be displayed again. Store it securely in your secret manager.
              </span>
            </div>

            <div>
              <span className="text-[#64748B] dark:text-[#CBD5E1] block mb-1">Key for agent: <strong className="text-[#172B4D] dark:text-white">{newKeyData.agentName}</strong></span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={newKeyData.rawKey}
                  className="flex-1 bg-[#F8FAFF] dark:bg-[#0F172A] border border-[#DCE6F5] dark:border-[#334155] rounded-xl p-3 font-mono text-xs text-[#2563EB] focus:outline-none select-all"
                />
                <button
                  onClick={handleCopy}
                  className="px-4 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center gap-1.5 font-bold transition-all shadow-md"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setNewKeyData(null)}
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold"
              >
                I Have Saved My Secret Key
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
