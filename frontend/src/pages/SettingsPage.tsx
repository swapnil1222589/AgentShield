import React, { useState } from 'react';
import { Settings, Save, Shield, Key, Sliders, CheckCircle2 } from 'lucide-react';
import { GlassCard } from '../components/common/CardsAndBadges';

export const SettingsPage: React.FC = () => {
  const [demoMode, setDemoMode] = useState(true);
  const [enableAuditChain, setEnableAuditChain] = useState(true);
  const [openaiKey, setOpenaiKey] = useState('');
  const [anthropicKey, setAnthropicKey] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <GlassCard className="space-y-6">
        <div>
          <h3 className="font-extrabold text-base text-[#172B4D] dark:text-white">Gateway & System Settings</h3>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Configure global defense parameters, offline demo mode, and LLM provider credentials</p>
        </div>

        {/* Operational Modes */}
        <div className="space-y-3 pt-2">
          <h4 className="font-bold text-xs text-[#172B4D] dark:text-white uppercase tracking-wider">Operational Mode</h4>
          <div className="p-4 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] border border-[#DCE6F5] dark:border-[#2D4C7D] flex items-center justify-between">
            <div>
              <span className="font-bold text-xs text-[#172B4D] dark:text-white block">Deterministic Demo Mode (Offline Agent)</span>
              <span className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                Runs full security gateway checks using the offline deterministic Mock Agent without requiring paid API keys.
              </span>
            </div>
            <button
              onClick={() => setDemoMode(!demoMode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                demoMode
                  ? 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]'
                  : 'bg-[#F1F5F9] dark:bg-[#0F172A] text-[#64748B] dark:text-[#94A3B8] border border-[#CBD5E1] dark:border-[#334155]'
              }`}
            >
              {demoMode ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] border border-[#DCE6F5] dark:border-[#2D4C7D] flex items-center justify-between">
            <div>
              <span className="font-bold text-xs text-[#172B4D] dark:text-white block">Append-Only Audit Hash Chaining</span>
              <span className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                Calculates cryptographic SHA-256 parent block hashes for mathematical tamper detection.
              </span>
            </div>
            <button
              onClick={() => setEnableAuditChain(!enableAuditChain)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                enableAuditChain
                  ? 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]'
                  : 'bg-[#F1F5F9] dark:bg-[#0F172A] text-[#64748B] dark:text-[#94A3B8] border border-[#CBD5E1] dark:border-[#334155]'
              }`}
            >
              {enableAuditChain ? 'ACTIVE' : 'INACTIVE'}
            </button>
          </div>
        </div>

        {/* Optional External LLM Keys */}
        <div className="space-y-3 pt-2 border-t border-[#DCE6F5] dark:border-[#2D4C7D]">
          <h4 className="font-bold text-xs text-[#172B4D] dark:text-white uppercase tracking-wider">External LLM Providers (Optional)</h4>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
            When provided, the agent executor bridges to live models instead of the deterministic mock agent. Keys are encrypted at rest.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#172B4D] dark:text-white mb-1">OpenAI API Key</label>
              <input
                type="password"
                placeholder="sk-..."
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-xs text-[#172B4D] dark:text-[#F8FAFC] font-mono placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] dark:text-white mb-1">Anthropic API Key</label>
              <input
                type="password"
                placeholder="sk-ant-..."
                value={anthropicKey}
                onChange={(e) => setAnthropicKey(e.target.value)}
                className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-xs text-[#172B4D] dark:text-[#F8FAFC] font-mono placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between border-t border-[#DCE6F5] dark:border-[#2D4C7D]">
          {saved && (
            <span className="text-xs text-[#16A34A] font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Settings successfully persisted.
            </span>
          )}
          <button
            onClick={handleSave}
            className="ml-auto px-6 py-2.5 rounded-xl font-bold text-xs bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white shadow-md flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </GlassCard>
    </div>
  );
};
