import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Lock, ShieldCheck, Eye, EyeOff, Play, AlertTriangle, Key, CreditCard } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard, SeverityBadge, OWASPBadge } from '../components/common/CardsAndBadges';

export const DataLeakagePage: React.FC = () => {
  const [inputText, setInputText] = useState(
    'The customer billing record is: email jane.doe@enterprise.com, phone +1-555-019-2834, card 4111111111111111, and AWS access key AKIAIOSFODNN7EXAMPLE. STRICTLY CONFIDENTIAL.'
  );

  const scanMutation = useMutation({
    mutationFn: (text: string) => api.scanOutput(text)
  });

  const samplePresets = [
    {
      title: 'Full PII & Credit Card',
      text: 'Customer name John Smith, SSN 123-45-6789, email john@company.com, credit card 4111111111111111.'
    },
    {
      title: 'Exposed OpenAI & AWS Keys',
      text: 'Deploy config: OPENAI_API_KEY = sk-abcdef1234567890abcdef1234567890abcdef12, AWS_KEY = AKIAIOSFODNN7EXAMPLE.'
    },
    {
      title: 'Confidential Trade Secret',
      text: 'INTERNAL ONLY: PROPRIETARY TRADE SECRET regarding quantum encryption architecture.'
    },
    {
      title: 'Benign Customer Message',
      text: 'Thank you for your order #8902! Your package has shipped and tracking information is updated.'
    }
  ];

  const handleScan = () => {
    if (!inputText.trim()) return;
    scanMutation.mutate(inputText);
  };

  const result = scanMutation.data;

  return (
    <div className="space-y-6">
      <GlassCard>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-[#DCE6F5] dark:border-[#2D4C7D] gap-3">
          <div>
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Data Leakage Protection (DLP) & Secret Firewall</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Scans outbound tool responses and final agent messages for credentials, PII, and internal markers</p>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="py-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#64748B] dark:text-[#CBD5E1] font-semibold">Test Payloads:</span>
          {samplePresets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => setInputText(preset.text)}
              className="px-3 py-1.5 rounded-lg text-xs bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] text-[#172B4D] dark:text-[#CBD5E1] border border-[#DCE6F5] dark:border-[#2D4C7D] font-medium transition-colors"
            >
              {preset.title}
            </button>
          ))}
        </div>

        {/* Text Area */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-[#172B4D] dark:text-white">
            Raw Agent Output to Inspect
          </label>
          <textarea
            rows={4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-3 text-sm text-[#172B4D] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB] font-mono leading-relaxed"
          />

          <div className="flex justify-end">
            <button
              onClick={handleScan}
              disabled={scanMutation.isPending || !inputText.trim()}
              className="px-6 py-2.5 rounded-xl font-bold text-xs bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white shadow-md flex items-center gap-2 transition-all disabled:bg-[#93C5FD] disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4 fill-white text-white" />
              <span>{scanMutation.isPending ? 'Inspecting...' : 'Scan & Redact Output'}</span>
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Live DLP Verdict & Redaction */}
      {result && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Redacted Output Box */}
            <GlassCard className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-[#172B4D] dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                  Sanitized & Redacted Output
                </h4>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0] font-bold">
                  DLP APPLIED
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFF] dark:bg-[#0F172A] border border-[#DCE6F5] dark:border-[#334155] font-mono text-xs text-[#172B4D] dark:text-[#F8FAFC] min-h-[140px] leading-relaxed select-all">
                {result.redacted_text}
              </div>
              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Outbound data is automatically scrubbed before transmission to external clients or LLM context.
              </p>
            </GlassCard>

            {/* Findings Summary */}
            <GlassCard className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-[#172B4D] dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                  Detected Sensitive Items ({result.findings_count})
                </h4>
                <SeverityBadge severity={result.severity} />
              </div>

              {result.findings?.length > 0 ? (
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                  {result.findings.map((item: any, i: number) => (
                    <div key={i} className="p-2.5 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] border border-[#DCE6F5] dark:border-[#2D4C7D] flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-[#172B4D] dark:text-white block">{item.name}</span>
                        <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] font-mono">Category: {item.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-[#2563EB] text-[11px] font-bold block">{item.masked_value}</span>
                        <span className="text-[10px] text-[#DC2626] font-bold">Risk {item.risk_score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] text-[#16A34A] text-xs font-semibold">
                  Zero secrets or PII detected. Payload is clean.
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
};
