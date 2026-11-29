import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Bot, ChevronDown, Plus, AlertCircle, RefreshCw, Check, ShieldAlert, Cpu } from 'lucide-react';
import { api } from '../../api/client';
import { Agent } from '../../types';

interface TargetAgentSelectorProps {
  selectedAgentId: string;
  onSelectAgent: (agent: Agent | null) => void;
  required?: boolean;
  label?: string;
  className?: string;
  error?: string;
  errorMessage?: string;
}

export const TargetAgentSelector: React.FC<TargetAgentSelectorProps> = ({
  selectedAgentId,
  onSelectAgent,
  required = false,
  label = "Target Agent",
  className = "",
  error,
  errorMessage
}) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const activeError = error || errorMessage;

  const { data: agents = [], isLoading, isError, refetch } = useQuery<Agent[]>({
    queryKey: ['agents-list'],
    queryFn: () => api.getAgents(),
    staleTime: 30000
  });

  const selectedAgent = agents.find(a => a.id === selectedAgentId || a.slug === selectedAgentId) || null;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-[#172B4D] dark:text-white flex items-center gap-1.5">
          <Bot className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>{label}</span>
          {required && <span className="text-[#DC2626] font-bold">*</span>}
        </label>
        {selectedAgent && (
          <span className="text-[10px] font-mono text-[#64748B] dark:text-[#CBD5E1]">
            ID: {selectedAgent.id.slice(0, 8)}...
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-[#DCE6F5] dark:border-[#2D4C7D] bg-[#F8FAFF] dark:bg-[#1B3560] text-xs text-[#64748B] animate-pulse">
          <span className="flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
            Loading registered agents from database...
          </span>
        </div>
      ) : isError ? (
        <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-xs text-[#DC2626]">
          <div className="flex items-center gap-1.5 truncate">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">Failed to load target agents</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-[11px] font-bold underline hover:opacity-80 flex-shrink-0 ml-2"
          >
            Retry
          </button>
        </div>
      ) : agents.length === 0 ? (
        <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-dashed border-[#DCE6F5] dark:border-[#2D4C7D] bg-[#F8FAFF] dark:bg-[#1B3560] text-xs text-[#64748B]">
          <span>No agents registered in database</span>
          <button
            type="button"
            onClick={() => navigate('/agents')}
            className="flex items-center gap-1 font-bold text-[#2563EB] hover:underline text-[11px]"
          >
            <Plus className="w-3 h-3" />
            <span>Add Agent</span>
          </button>
        </div>
      ) : (
        <div className="relative">
          {/* Main Dropdown Button */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl border text-left text-xs transition-all ${
              error
                ? 'border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]'
                : selectedAgent
                ? 'border-[#2563EB] bg-white dark:bg-[#152C52] text-[#172B4D] dark:text-white shadow-sm'
                : 'border-[#DCE6F5] dark:border-[#2D4C7D] bg-[#EFF5FF] dark:bg-[#1B3560] text-[#64748B] hover:border-[#2563EB]'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              {selectedAgent ? (
                <>
                  <div className="w-5 h-5 rounded-md bg-[#2563EB]/15 text-[#2563EB] flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                    {selectedAgent.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="truncate">
                    <span className="font-bold text-[#172B4D] dark:text-white">{selectedAgent.name}</span>
                    <span className="text-[10px] text-[#64748B] dark:text-[#CBD5E1] ml-2 font-mono">({selectedAgent.slug || selectedAgent.id.slice(0, 8)})</span>
                  </div>
                </>
              ) : (
                <span className="text-[#64748B] dark:text-[#94A3B8]">Select an agent...</span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 ml-2">
              {selectedAgent && (
                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                  selectedAgent.is_active ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#FEF3C7] text-[#D97706]'
                }`}>
                  {selectedAgent.is_active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              )}
              <ChevronDown className={`w-3.5 h-3.5 text-[#64748B] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>
          </button>

          {/* Options Dropdown Menu */}
          {isOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsOpen(false)}
              />
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#152C52] border border-[#DCE6F5] dark:border-[#2D4C7D] rounded-xl shadow-xl z-40 max-h-56 overflow-y-auto p-1 text-xs animate-in fade-in">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B] border-b border-[#DCE6F5] dark:border-[#2D4C7D] mb-1">
                  Available Registered Agents ({agents.length})
                </div>

                {agents.map((agent) => {
                  const isSelected = selectedAgent?.id === agent.id;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => {
                        onSelectAgent(agent);
                        setIsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors ${
                        isSelected
                          ? 'bg-[#EFF6FF] dark:bg-[#10264A] text-[#2563EB] font-bold'
                          : 'hover:bg-[#F8FAFF] dark:hover:bg-[#1B3560] text-[#172B4D] dark:text-white'
                      }`}
                    >
                      <div className="space-y-0.5 truncate">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="font-semibold text-xs truncate">{agent.name}</span>
                          <span className="text-[10px] text-[#64748B] dark:text-[#CBD5E1] font-mono">({agent.slug})</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-[#64748B]">
                          <span>Trust: {agent.trust_level}</span>
                          <span>•</span>
                          <span>Model: {agent.model_name || 'mock-agent-v1'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                          agent.is_active ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#FEF3C7] text-[#D97706]'
                        }`}>
                          {agent.is_active ? 'ACTIVE' : 'OFFLINE'}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#2563EB]" />}
                      </div>
                    </button>
                  );
                })}

                <div className="pt-1 mt-1 border-t border-[#DCE6F5] dark:border-[#2D4C7D]">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/agents');
                    }}
                    className="w-full flex items-center justify-center gap-1 py-1 text-center font-bold text-[#2563EB] hover:underline text-[11px]"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Manage or Add New Agents</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {activeError && (
        <p className="text-[11px] text-[#DC2626] font-semibold flex items-center gap-1 pt-0.5">
          <AlertCircle className="w-3 h-3" />
          <span>{activeError}</span>
        </p>
      )}
    </div>
  );
};
