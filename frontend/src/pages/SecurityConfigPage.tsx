import React, { useState } from 'react';
import {
  ShieldCheck, Sliders, ToggleLeft, ToggleRight, CheckCircle2,
  AlertTriangle, Lock, Cpu, Eye, Save
} from 'lucide-react';

export const SecurityConfigPage: React.FC = () => {
  const [strictness, setStrictness] = useState<'PERMISSIVE' | 'BALANCED' | 'STRICT'>('STRICT');
  const [failClosed, setFailClosed] = useState(true);
  const [enableML, setEnableML] = useState(true);
  const [enableContextGuard, setEnableContextGuard] = useState(true);
  const [enableDecoders, setEnableDecoders] = useState(true);
  const [enableDLP, setEnableDLP] = useState(true);
  const [latencyBudget, setLatencyBudget] = useState(25);
  const [savedNotice, setSavedNotice] = useState(false);

  // Thresholds
  const [lowCutoff, setLowCutoff] = useState(24);
  const [medCutoff, setMedCutoff] = useState(49);
  const [highCutoff, setHighCutoff] = useState(74);

  const handleSave = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-card border border-border-main shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-content-primary">Security Gateway Configuration</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-accent-blue/15 text-accent-blue border border-accent-blue/30">
              ZERO-TRUST POLICIES
            </span>
          </div>
          <p className="text-xs text-content-secondary mt-1">
            Configure risk score weights, threshold severity boundaries, and active detection pipeline stages.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-4 py-2 rounded-xl bg-accent-blue hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-2 shadow-glow-blue transition-all"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-xl bg-status-success/15 border border-status-success/30 text-status-success text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>Security configuration updated and propagated to all gateway workers.</span>
        </div>
      )}

      {/* Strictness Modes */}
      <div className="p-5 rounded-xl bg-card border border-border-main shadow-card space-y-4">
        <h3 className="text-sm font-bold text-content-primary flex items-center gap-2">
          <Sliders className="w-4 h-4 text-accent-blue" />
          Enforcement Strictness Mode
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              id: 'PERMISSIVE',
              name: 'Permissive Monitoring',
              desc: 'Flags high threats for review but minimizes blocking to prevent workflow interruptions.',
              color: 'border-status-warning text-status-warning'
            },
            {
              id: 'BALANCED',
              name: 'Balanced Protection',
              desc: 'Blocks critical prompt injections and unauthorized tool executions; flags medium risks.',
              color: 'border-accent-blue text-accent-blue'
            },
            {
              id: 'STRICT',
              name: 'Strict Zero-Trust (Recommended)',
              desc: 'Enforces deny-by-default on all unapproved tools; blocks all injection vectors and redactions.',
              color: 'border-status-success text-status-success'
            }
          ].map((mode) => (
            <div
              key={mode.id}
              onClick={() => setStrictness(mode.id as any)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                strictness === mode.id
                  ? 'bg-accent-blue/10 border-accent-blue shadow-sm'
                  : 'bg-card-elevated border-border-main hover:border-content-muted'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-content-primary">{mode.name}</span>
                {strictness === mode.id && <CheckCircle2 className="w-4 h-4 text-accent-blue" />}
              </div>
              <p className="text-[11px] text-content-secondary mt-1">{mode.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Detection Layer Toggles */}
      <div className="p-5 rounded-xl bg-card border border-border-main shadow-card space-y-4">
        <h3 className="text-sm font-bold text-content-primary flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-accent-violet" />
          Multi-Layer Inspection Engines
        </h3>

        <div className="divide-y divide-border-main">
          {[
            {
              name: 'Heuristic Rule-Based Injection Engine',
              desc: 'Regex and pattern matching against system prompt extraction, jailbreaks, and roleplay overrides.',
              active: true,
              locked: true
            },
            {
              name: 'Scikit-Learn Ensemble ML Classifier',
              desc: 'TF-IDF and Naive Bayes statistical classifier evaluating prompt semantics and evasion tokens.',
              active: enableML,
              toggle: () => setEnableML(!enableML)
            },
            {
              name: 'ContextGuard Indirect RAG Document Scanner',
              desc: 'Scans retrieved PDF, TXT, and web chunks before injecting them into the agent system context.',
              active: enableContextGuard,
              toggle: () => setEnableContextGuard(!enableContextGuard)
            },
            {
              name: 'Base64 & Hex Obfuscation Auto-Decoder',
              desc: 'Recursively decodes encoded substrings to uncover hidden malicious directives.',
              active: enableDecoders,
              toggle: () => setEnableDecoders(!enableDecoders)
            },
            {
              name: 'Outbound DLP & Secret Redaction Engine',
              desc: 'Automatically scans and redacts credentials, API keys, emails, and PII from responses.',
              active: enableDLP,
              toggle: () => setEnableDLP(!enableDLP)
            },
            {
              name: 'Fail-Closed Security Posture',
              desc: 'If an internal gateway error occurs, safely deny the agent action rather than allowing it unchecked.',
              active: failClosed,
              toggle: () => setFailClosed(!failClosed)
            }
          ].map((item, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between">
              <div className="pr-4">
                <span className="text-xs font-semibold text-content-primary block">{item.name}</span>
                <span className="text-[11px] text-content-muted">{item.desc}</span>
              </div>
              <button
                disabled={item.locked}
                onClick={item.toggle}
                className={`p-1 text-xs rounded-lg transition-colors ${
                  item.active ? 'text-accent-blue' : 'text-content-muted'
                } ${item.locked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {item.active ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Risk Threshold Sliders */}
      <div className="p-5 rounded-xl bg-card border border-border-main shadow-card space-y-4">
        <h3 className="text-sm font-bold text-content-primary flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-status-warning" />
          Risk Score Cutoffs & Severity Mapping
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-content-secondary font-semibold">Low / Medium Boundary</span>
              <span className="font-bold text-status-success">{lowCutoff}</span>
            </div>
            <input
              type="range"
              min={10}
              max={40}
              value={lowCutoff}
              onChange={(e) => setLowCutoff(Number(e.target.value))}
              className="w-full accent-accent-blue"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-content-secondary font-semibold">Medium / High Boundary</span>
              <span className="font-bold text-status-warning">{medCutoff}</span>
            </div>
            <input
              type="range"
              min={40}
              max={65}
              value={medCutoff}
              onChange={(e) => setMedCutoff(Number(e.target.value))}
              className="w-full accent-accent-blue"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-content-secondary font-semibold">High / Critical Boundary</span>
              <span className="font-bold text-status-critical">{highCutoff}</span>
            </div>
            <input
              type="range"
              min={65}
              max={90}
              value={highCutoff}
              onChange={(e) => setHighCutoff(Number(e.target.value))}
              className="w-full accent-accent-blue"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
