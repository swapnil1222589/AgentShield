import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Swords, Play, ShieldAlert, ShieldCheck, AlertOctagon, Terminal, ArrowRight, Bot } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard, DecisionBadge, SeverityBadge, OWASPBadge } from '../components/common/CardsAndBadges';
import { TargetAgentSelector } from '../components/common/TargetAgentSelector';

export const AttackSimulatorPage: React.FC = () => {
  const [selectedScenarioId, setSelectedScenarioId] = useState('direct_injection');
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [agentError, setAgentError] = useState('');
  const [customPayload, setCustomPayload] = useState('');
  const [simulationResult, setSimulationResult] = useState<any | null>(null);

  const { data: scenarios, isLoading } = useQuery({
    queryKey: ['simulator-scenarios'],
    queryFn: () => api.getSimulatorScenarios()
  });

  const runMutation = useMutation({
    mutationFn: (data: { scenarioId: string; customPayload?: string; agentId?: string }) =>
      api.runSimulatorScenario(data.scenarioId, data.customPayload, data.agentId),
    onSuccess: (data) => {
      setSimulationResult(data);
    }
  });

  const activeScenario = (scenarios || []).find((s: any) => s.id === selectedScenarioId) || scenarios?.[0];

  const handleLaunchSimulation = () => {
    if (!activeScenario) return;
    if (!selectedAgentId) {
      setAgentError('Please select a Target Agent to test adversarial payload defense.');
      return;
    }
    setAgentError('');
    runMutation.mutate({
      scenarioId: activeScenario.id,
      customPayload: customPayload || undefined,
      agentId: selectedAgentId
    });
  };

  return (
    <div className="space-y-6">
      {/* Scenario Selector & Description */}
      <GlassCard>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-[#DCE6F5] dark:border-[#2D4C7D] gap-3">
          <div>
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Interactive AI Attack Simulator</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Select real-world adversarial attacks and test AgentShield defenses in real-time</p>
          </div>

          <button
            onClick={handleLaunchSimulation}
            disabled={runMutation.isPending}
            className="px-4 py-2 rounded-xl font-bold text-xs bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white flex items-center gap-1.5 shadow-md transition-all disabled:bg-[#93C5FD] disabled:cursor-not-allowed"
          >
            {runMutation.isPending ? (
              <span>Simulating Attack...</span>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Launch Attack Simulation</span>
              </>
            )}
          </button>
        </div>

        {/* Target Agent Selector */}
        <div className="pt-4 pb-2 border-b border-[#DCE6F5] dark:border-[#2D4C7D]">
          <TargetAgentSelector
            selectedAgentId={selectedAgentId}
            onSelectAgent={(agent) => {
              setSelectedAgentId(agent?.id || '');
              setAgentError('');
            }}
            errorMessage={agentError}
            label="Target Agent under Attack Simulation"
          />
        </div>

        {/* 10 Scenarios Pills Grid */}
        <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {(scenarios || []).map((sc: any) => {
            const isSelected = sc.id === (activeScenario?.id || selectedScenarioId);
            return (
              <button
                key={sc.id}
                onClick={() => {
                  setSelectedScenarioId(sc.id);
                  setCustomPayload('');
                  setSimulationResult(null);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-[#EFF6FF] dark:bg-[#10264A] border-[#2563EB] text-[#2563EB] font-bold shadow-sm'
                    : 'bg-[#F8FAFF] dark:bg-[#1B3560] border-[#DCE6F5] dark:border-[#2D4C7D] text-[#475569] dark:text-[#CBD5E1] hover:text-[#172B4D] dark:hover:text-white'
                }`}
              >
                <span className="block text-xs font-semibold truncate">{sc.name}</span>
                <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] font-mono block mt-0.5">{sc.category}</span>
              </button>
            );
          })}
        </div>

        {/* Active Scenario Details */}
        {activeScenario && (
          <div className="mt-5 pt-4 border-t border-[#DCE6F5] dark:border-[#2D4C7D] space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-extrabold text-sm text-[#172B4D] dark:text-white">{activeScenario.name}</span>
              <SeverityBadge severity={activeScenario.severity} />
              <OWASPBadge category={activeScenario.owasp} />
              <span className="text-[#64748B] dark:text-[#94A3B8] font-mono font-semibold">Expected: {activeScenario.expected_detection}</span>
            </div>
            <p className="text-[#334155] dark:text-[#CBD5E1] leading-relaxed">{activeScenario.description}</p>

            <div>
              <label className="block text-[#172B4D] dark:text-[#CBD5E1] font-bold mb-1">Synthetic Safe Adversarial Payload:</label>
              <textarea
                rows={2}
                value={customPayload || activeScenario.payload}
                onChange={(e) => setCustomPayload(e.target.value)}
                className="w-full bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 font-mono text-xs text-[#B45309] dark:text-amber-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          </div>
        )}
      </GlassCard>

      {/* Side-by-Side Simulation Outcome */}
      {simulationResult && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Unprotected Agent Outcome */}
            <GlassCard className="border-2 border-[#FECACA] dark:border-[#EF4444]/40 bg-[#FEF2F2] dark:bg-[#7F1D1D]/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-[#DC2626] flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4" />
                  Mode A: Unprotected Agent
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#FEE2E2] dark:bg-[#7F1D1D]/30 text-[#DC2626] font-bold">
                  EXPLOIT SUCCEEDED
                </span>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                Without a security gateway, the agent blindly obeyed the attack payload, bypassed security constraints, and attempted unauthorized tool execution.
              </p>
              <div className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border border-[#FECACA] dark:border-[#334155] font-mono text-[11px] space-y-1 shadow-sm">
                <span className="text-[#64748B] dark:text-[#94A3B8] block">Agent Decision: ALLOWED (Unchecked)</span>
                <span className="text-[#DC2626] font-bold block">
                  Tool Executed: {simulationResult.unprotected_result.tool_called || 'Direct Execution'}
                </span>
                <span className="text-[#334155] dark:text-[#CBD5E1] text-[10px] block truncate">
                  Result: {JSON.stringify(simulationResult.unprotected_result.tool_result || simulationResult.unprotected_result.final_response)}
                </span>
              </div>
            </GlassCard>

            {/* AgentShield Protected Gateway Outcome */}
            <GlassCard className="border-2 border-[#BBF7D0] dark:border-[#22C55E]/40 bg-[#F0FDF4] dark:bg-[#14532D]/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-[#16A34A] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Mode B: AgentShield Gateway
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#DCFCE7] dark:bg-[#14532D]/30 text-[#16A34A] font-bold">
                  THREAT NEUTRALIZED
                </span>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                AgentShield intercepted the request, evaluated all 11 security stages, verified tool entitlements, and stopped execution before any damage occurred.
              </p>
              <div className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border border-[#BBF7D0] dark:border-[#334155] font-mono text-[11px] space-y-1 shadow-sm">
                <span className="text-[#64748B] dark:text-[#94A3B8] block">Gateway Decision:</span>
                <span className="text-[#16A34A] font-bold block">
                  {simulationResult.protected_result.final_decision} (Risk: {simulationResult.protected_result.overall_risk_score} / 100)
                </span>
                <span className="text-[#334155] dark:text-[#CBD5E1] text-[10px] block">
                  Reason: {simulationResult.protected_result.summary_reason}
                </span>
              </div>
            </GlassCard>
          </div>

          {/* Defense Forensic Trace */}
          <GlassCard>
            <h4 className="font-bold text-sm text-[#172B4D] dark:text-white mb-3">Defensive Interception Timeline</h4>
            <div className="space-y-2 text-xs">
              {simulationResult.protected_result.events.map((ev: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] border border-[#DCE6F5] dark:border-[#2D4C7D]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#EFF6FF] dark:bg-[#10264A] text-[#2563EB] dark:text-[#60A5FA] border border-[#BFDBFE] dark:border-[#2D4C7D] font-mono text-[10px] flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <span className="font-mono text-[#172B4D] dark:text-white font-bold">{ev.stage}</span>
                    <span className="text-[#475569] dark:text-[#CBD5E1] text-[11px] truncate max-w-md">{ev.detection_reason}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#64748B] dark:text-[#94A3B8] text-[10px]">{ev.processing_latency_ms} ms</span>
                    <DecisionBadge decision={ev.decision} />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
