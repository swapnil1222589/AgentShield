import React from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Share2, Send, CheckCircle2, ShieldAlert, Cpu, Bell } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard } from '../components/common/CardsAndBadges';

export const IntegrationsPage: React.FC = () => {
  const { data: integrations, isLoading } = useQuery({
    queryKey: ['integrations-list'],
    queryFn: () => api.getIntegrations()
  });

  const testMutation = useMutation({
    mutationFn: (id: string) => api.testIntegration(id),
    onSuccess: (data) => {
      alert(data.message);
    }
  });

  return (
    <div className="space-y-6">
      <GlassCard>
        <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Enterprise Integrations & SIEM Forwarding</h3>
        <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Stream high-severity prompt injections, blocked tool invocations, and audit chains to your SecOps hub</p>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(integrations || []).map((item: any) => (
          <GlassCard key={item.id} className="flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-[#172B4D] dark:text-white">{item.name}</h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EFF6FF] dark:bg-[#10264A] border border-[#BFDBFE] dark:border-[#2D4C7D] text-[#2563EB] dark:text-[#60A5FA] font-bold">
                    {item.type}
                  </span>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  item.status === 'CONNECTED'
                    ? 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]'
                    : 'bg-[#F1F5F9] dark:bg-[#0F172A] text-[#64748B] dark:text-[#94A3B8] border border-[#CBD5E1] dark:border-[#334155]'
                }`}>
                  {item.status}
                </span>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-3 leading-relaxed">{item.description}</p>
            </div>

            <div className="pt-3 border-t border-[#DCE6F5] dark:border-[#2D4C7D] flex items-center justify-between text-xs">
              <span className="text-[#64748B] dark:text-[#94A3B8] font-mono text-[11px]">ID: {item.id}</span>
              <button
                onClick={() => testMutation.mutate(item.id)}
                disabled={testMutation.isPending}
                className="px-3 py-1.5 rounded-xl bg-[#EFF6FF] dark:bg-[#10264A] hover:bg-[#DBEAFE] dark:hover:bg-[#1B3560] text-[#2563EB] dark:text-[#60A5FA] border border-[#BFDBFE] dark:border-[#2D4C7D] font-bold transition-all"
              >
                Send Test Alert
              </button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};
