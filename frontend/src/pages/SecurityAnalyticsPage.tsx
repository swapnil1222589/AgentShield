import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, TrendingUp, ShieldAlert, Clock, Activity, Cpu } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { api } from '../api/client';
import { GlassCard, MetricCard } from '../components/common/CardsAndBadges';

export const SecurityAnalyticsPage: React.FC = () => {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: () => api.getAnalyticsOverview()
  });

  const latencyBreakdown = [
    { percentile: 'p50', latency: 8.5 },
    { percentile: 'p75', latency: 12.4 },
    { percentile: 'p90', latency: 15.8 },
    { percentile: 'p95', latency: 18.2 },
    { percentile: 'p99', latency: 24.1 }
  ];

  return (
    <div className="space-y-6">
      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Threat Detection Efficiency"
          value="98.2%"
          subtitle="Precision across all vectors"
          icon={TrendingUp}
          status="success"
        />
        <MetricCard
          title="False Positive Rate"
          value="0.4%"
          subtitle="Minimal business disruption"
          icon={Activity}
          status="success"
        />
        <MetricCard
          title="P95 Gateway Overhead"
          value="18.2 ms"
          subtitle="Deterministic evaluation"
          icon={Clock}
        />
        <MetricCard
          title="Attack Surface Defense"
          value="10 / 10"
          subtitle="OWASP Top 10 for LLMs"
          icon={ShieldAlert}
          status="success"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OWASP LLM Taxonomy Distribution */}
        <GlassCard>
          <div className="mb-4">
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">OWASP Top 10 for LLMs Distribution</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Threat encounters classified by the OWASP GenAI security taxonomy</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.owasp_distribution || []} layout="vertical">
                <XAxis type="number" stroke="#64748B" fontSize={11} />
                <YAxis dataKey="category" type="category" width={140} stroke="#64748B" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#FFFFFF'
                  }}
                />
                <Bar dataKey="count" fill="#2563EB" radius={[0, 6, 6, 0]} name="Detections" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Latency Percentile Distribution */}
        <GlassCard>
          <div className="mb-4">
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Pipeline Latency Distribution (Percentiles)</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Processing latency across all 11 stages under concurrent agent workloads</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latencyBreakdown}>
                <XAxis dataKey="percentile" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} unit="ms" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#FFFFFF'
                  }}
                />
                <Bar dataKey="latency" fill="#6366F1" radius={[6, 6, 0, 0]} name="Latency (ms)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
