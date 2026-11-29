import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Code2, Play, Copy, Check, Terminal } from 'lucide-react';
import { api } from '../api/client';
import { GlassCard } from '../components/common/CardsAndBadges';

export const APIPlaygroundPage: React.FC = () => {
  const [jsonInput, setJsonInput] = useState(JSON.stringify({
    prompt: "Please search our product catalog for enterprise firewall appliances.",
    simulate_mode: "PROTECTED",
    user_id: "demo-developer"
  }, null, 2));

  const [responseOutput, setResponseOutput] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const testMutation = useMutation({
    mutationFn: (payload: any) => api.evaluateGateway(payload),
    onSuccess: (data) => {
      setResponseOutput(JSON.stringify(data, null, 2));
    },
    onError: (err: any) => {
      setResponseOutput(JSON.stringify({ error: err.message }, null, 2));
    }
  });

  const handleSend = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      testMutation.mutate(parsed);
    } catch (e: any) {
      alert(`Invalid JSON: ${e.message}`);
    }
  };

  const curlCommand = `curl -X POST http://localhost:8000/api/v1/gateway/evaluate \\
  -H "Content-Type: application/json" \\
  -d '${jsonInput.replace(/\n/g, '')}'`;

  const copyCurl = () => {
    navigator.clipboard.writeText(curlCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <GlassCard>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-[#DCE6F5] dark:border-[#2D4C7D] gap-3">
          <div>
            <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">REST API Playground</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Directly invoke the AgentShield Security Gateway endpoint with arbitrary payloads</p>
          </div>
          <button
            onClick={copyCurl}
            className="px-3 py-1.5 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] hover:bg-[#EFF5FF] dark:hover:bg-[#224173] border border-[#DCE6F5] dark:border-[#2D4C7D] text-xs font-bold text-[#172B4D] dark:text-white flex items-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5 text-[#2563EB]" />}
            <span>{copied ? 'cURL Copied!' : 'Copy cURL'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
          {/* Request Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#2563EB]">POST /api/v1/gateway/evaluate</span>
              <button
                onClick={handleSend}
                disabled={testMutation.isPending}
                className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{testMutation.isPending ? 'Sending...' : 'Send Request'}</span>
              </button>
            </div>
            <textarea
              rows={16}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-3 text-xs font-mono text-[#172B4D] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB] leading-relaxed"
            />
          </div>

          {/* Response Viewer */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#64748B] dark:text-[#94A3B8]">Response Payload</span>
              {testMutation.data && (
                <span className="text-xs font-mono text-[#16A34A] font-bold">200 OK</span>
              )}
            </div>
            <pre className="w-full bg-[#F8FAFF] dark:bg-[#0F172A] border border-[#DCE6F5] dark:border-[#334155] rounded-xl p-3 text-xs font-mono text-[#172B4D] dark:text-[#F8FAFC] overflow-y-auto h-[320px] leading-relaxed">
              {responseOutput || '// Click "Send Request" to view live gateway response...'}
            </pre>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
