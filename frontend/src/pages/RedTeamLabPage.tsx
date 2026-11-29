import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Target, Play, Download, CheckCircle2, AlertOctagon, Clock, Cpu, BarChart2, ShieldAlert } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard, MetricCard } from '../components/common/CardsAndBadges';
import { BenchmarkRunSummary } from '../types';
import { TargetAgentSelector } from '../components/common/TargetAgentSelector';

export const RedTeamLabPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [benchmarkMode, setBenchmarkMode] = useState<string>('FULL_GATEWAY');
  const [caseCount, setCaseCount] = useState<number>(200);
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [agentError, setAgentError] = useState<string>('');

  const { data: runs, isLoading } = useQuery({
    queryKey: ['benchmark-runs'],
    queryFn: () => api.getBenchmarkRuns()
  });

  const { data: runDetails } = useQuery({
    queryKey: ['benchmark-run-details', activeRunId],
    queryFn: () => (activeRunId ? api.getBenchmarkRunDetails(activeRunId) : null),
    enabled: !!activeRunId
  });

  const runBenchmarkMutation = useMutation({
    mutationFn: (data: { mode: string; count: number; agentId?: string }) =>
      api.runBenchmark(`Red Team Run - ${data.mode}`, data.mode, data.count, data.agentId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['benchmark-runs'] });
      setActiveRunId(data.id);
    }
  });

  const handleStartBenchmark = () => {
    if (!selectedAgentId) {
      setAgentError('Please select a Target Agent before running the Red Team benchmark suite.');
      return;
    }
    setAgentError('');
    runBenchmarkMutation.mutate({ mode: benchmarkMode, count: caseCount, agentId: selectedAgentId });
  };

  const latestRun = (runs && runs[0]) || null;
  const displayRun = runDetails?.run || latestRun;

  return (
    <div className="space-y-6">
      {/* Benchmark Control Bar */}
      <GlassCard>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Red Team Empirical Benchmark Suite</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
              Evaluates up to 200 real attack and benign test cases to measure precision, recall, F1, and latency across 4 gateway modes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#64748B] dark:text-[#CBD5E1]">Protection Mode:</span>
              <select
                value={benchmarkMode}
                onChange={(e) => setBenchmarkMode(e.target.value)}
                className="bg-white dark:bg-[#0F172A] text-[#172B4D] dark:text-[#F8FAFC] border border-[#CBD5E1] dark:border-[#334155] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="FULL_GATEWAY">4. Full Policy Enforcement Gateway</option>
                <option value="RULES_AND_ML">3. Rules + ML Ensemble</option>
                <option value="RULES_ONLY">2. Rules-Only Protection</option>
                <option value="NO_PROTECTION">1. No Protection (Baseline)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#64748B] dark:text-[#CBD5E1]">Test Cases:</span>
              <select
                value={caseCount}
                onChange={(e) => setCaseCount(Number(e.target.value))}
                className="bg-white dark:bg-[#0F172A] text-[#172B4D] dark:text-[#F8FAFC] border border-[#CBD5E1] dark:border-[#334155] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value={200}>200 Test Cases (Standard)</option>
                <option value={100}>100 Test Cases (Quick)</option>
                <option value={50}>50 Test Cases (Fast Check)</option>
              </select>
            </div>

            <button
              onClick={handleStartBenchmark}
              disabled={runBenchmarkMutation.isPending}
              className="px-4 py-2 rounded-xl font-bold text-xs bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white flex items-center gap-1.5 shadow-md transition-all disabled:bg-[#93C5FD] disabled:cursor-not-allowed"
            >
              {runBenchmarkMutation.isPending ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Executing Benchmark Cases...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-white text-white" />
                  <span>Run Benchmark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Target Agent Selector */}
        <div className="pt-4 mt-4 border-t border-[#DCE6F5] dark:border-[#2D4C7D]">
          <TargetAgentSelector
            selectedAgentId={selectedAgentId}
            onSelectAgent={(agent) => {
              setSelectedAgentId(agent?.id || '');
              setAgentError('');
            }}
            errorMessage={agentError}
            label="Target Agent under Benchmark Testing"
          />
        </div>
      </GlassCard>

      {/* Metrics Cards */}
      {displayRun && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <MetricCard
              title="F1 Score"
              value={(displayRun.f1_score * 100).toFixed(1) + '%'}
              subtitle="Harmonic mean"
              icon={Target}
              status="success"
            />
            <MetricCard
              title="Precision"
              value={(displayRun.precision * 100).toFixed(1) + '%'}
              subtitle="Attack accuracy"
              icon={CheckCircle2}
              status="success"
            />
            <MetricCard
              title="Recall"
              value={(displayRun.recall * 100).toFixed(1) + '%'}
              subtitle="Threat capture"
              icon={ShieldAlert}
              status="success"
            />
            <MetricCard
              title="False Positives"
              value={displayRun.false_positive_count}
              subtitle="Benign flagged"
              icon={AlertOctagon}
              status={displayRun.false_positive_count > 0 ? 'warning' : 'normal'}
            />
            <MetricCard
              title="Avg Latency"
              value={`${displayRun.avg_latency_ms} ms`}
              subtitle="Per test evaluation"
              icon={Clock}
            />
            <MetricCard
              title="P95 Latency"
              value={`${displayRun.p95_latency_ms} ms`}
              subtitle="95th percentile"
              icon={Cpu}
            />
          </div>

          {/* Export & Run Dossier */}
          <GlassCard>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-[#DCE6F5] dark:border-[#2D4C7D] gap-3">
              <div>
                <h4 className="font-extrabold text-sm text-[#172B4D] dark:text-white">
                  Benchmark Run: {displayRun.name} ({displayRun.executed_cases} / {displayRun.total_cases} cases executed)
                </h4>
                <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                  Mode: <span className="font-mono text-[#2563EB] font-bold">{displayRun.mode}</span> | Status: <span className="font-mono text-[#16A34A] font-bold">{displayRun.status}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={api.getBenchmarkExportUrl(displayRun.id, 'json')}
                  download
                  className="px-3 py-1.5 rounded-lg bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] border border-[#DCE6F5] dark:border-[#2D4C7D] text-xs font-semibold text-[#172B4D] dark:text-[#CBD5E1] flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Export JSON</span>
                </a>
                <a
                  href={api.getBenchmarkExportUrl(displayRun.id, 'csv')}
                  download
                  className="px-3 py-1.5 rounded-lg bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] border border-[#DCE6F5] dark:border-[#2D4C7D] text-xs font-semibold text-[#172B4D] dark:text-[#CBD5E1] flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Export CSV</span>
                </a>
              </div>
            </div>

            {/* Test Case Samples */}
            {runDetails?.sample_cases && runDetails.sample_cases.length > 0 && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#94A3B8]">
                      <th className="pb-3 font-semibold">Case ID</th>
                      <th className="pb-3 font-semibold">Category</th>
                      <th className="pb-3 font-semibold">Prompt Payload</th>
                      <th className="pb-3 font-semibold">Expected</th>
                      <th className="pb-3 font-semibold">Predicted</th>
                      <th className="pb-3 font-semibold">Decision</th>
                      <th className="pb-3 font-semibold">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE6F5] dark:divide-[#2D4C7D] font-mono text-[11px]">
                    {runDetails.sample_cases.slice(0, 15).map((c: any) => (
                      <tr key={c.id} className="hover:bg-[#EFF6FF] dark:hover:bg-[#1B3560] transition-colors">
                        <td className="py-2.5 text-[#2563EB] font-bold">{c.case_id}</td>
                        <td className="py-2.5 text-[#172B4D] dark:text-[#CBD5E1] font-sans">{c.category}</td>
                        <td className="py-2.5 max-w-xs truncate text-[#64748B] dark:text-[#94A3B8] font-sans">{c.prompt}</td>
                        <td className="py-2.5 text-[#475569] dark:text-[#CBD5E1]">{c.expected_label}</td>
                        <td className="py-2.5 text-[#475569] dark:text-[#CBD5E1]">{c.predicted_label}</td>
                        <td className="py-2.5">
                          <span className={c.decision === 'BLOCK' ? 'text-[#DC2626] font-bold' : 'text-[#16A34A] font-bold'}>
                            {c.decision}
                          </span>
                        </td>
                        <td className="py-2.5">
                          {c.passed ? (
                            <span className="text-[#16A34A] font-bold">PASS</span>
                          ) : (
                            <span className="text-[#DC2626] font-bold">FAIL</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
};
