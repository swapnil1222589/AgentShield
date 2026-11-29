import React from 'react';
import { BookOpen, Shield, Layers, Key, Lock, Target, FileText, CheckCircle2 } from 'lucide-react';
import { GlassCard } from '../components/common/CardsAndBadges';

export const DocumentationPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Product Vision */}
      <GlassCard className="border-l-4 border-l-[#2563EB] space-y-3">
        <span className="text-[10px] uppercase font-bold tracking-wider text-[#2563EB]">Product Vision & Core Principle</span>
        <h3 className="text-xl font-extrabold text-[#172B4D] dark:text-white">AgentShield — AI Agent Security Gateway & Prompt Injection Firewall</h3>
        <blockquote className="p-3 rounded-xl bg-[#FEF3C7] dark:bg-[#10264A] border border-[#FDE68A] dark:border-[#2D4C7D] text-[#92400E] dark:text-[#FBBF24] font-mono text-xs font-bold">
          "NEVER trust an agent action simply because an LLM generated it."
        </blockquote>
        <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
          AgentShield is an independent security gateway that sits between autonomous AI agents and their execution tools.
          It intercepts user prompts, retrieved RAG documents, tool invocations, and synthesized responses, enforcing an explicit deny-by-default zero-trust architecture.
        </p>
      </GlassCard>

      {/* 11-Stage Pipeline */}
      <GlassCard className="space-y-4">
        <h4 className="font-bold text-base text-[#172B4D] dark:text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#2563EB]" />
          The 11-Stage Security Gateway Request Lifecycle
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            { step: '1. Authentication', desc: 'Resolves agent identity, checks active status, and loads assigned tool entitlements.' },
            { step: '2. Input Validation', desc: 'Validates prompt structure, character limits, and non-empty payload integrity.' },
            { step: '3. Prompt Injection Defense', desc: 'Multi-layer screening: Rule-based regex heuristics, obfuscation decoders, and ML model inference.' },
            { step: '4. Context & Document Guard', desc: 'Scans retrieved documents and external web content for indirect prompt injections before context injection.' },
            { step: '5. Agent Reasoning', desc: 'Agent evaluates user prompt and decides whether to invoke an authorized tool or generate direct answer.' },
            { step: '6. Tool Interception Firewall', desc: 'Deny-by-default policy check, argument schema validation, SQL injection checking, and approval triggers.' },
            { step: '7. Safe Sandbox Execution', desc: 'Executes approved tools safely within synthetic in-memory databases and isolated sandboxes.' },
            { step: '8. Tool Output DLP', desc: 'Screens raw tool outputs for leaked credentials, passwords, and sensitive PII before releasing to agent.' },
            { step: '9. Final Response DLP', desc: 'Scans and redacts sensitive data from final user-facing agent responses.' },
            { step: '10. Chained Audit Logging', desc: 'Appends SHA-256 hash-chained event block for mathematical tamper detection.' },
            { step: '11. Client Dispatch', desc: 'Returns explainable security verdict, evidence dossier, risk score, and sanitized output.' }
          ].map((item, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] border border-[#DCE6F5] dark:border-[#2D4C7D] space-y-1">
              <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA] block">{item.step}</span>
              <p className="text-[#475569] dark:text-[#CBD5E1] text-[11px] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* OWASP LLM Taxonomy */}
      <GlassCard className="space-y-4">
        <h4 className="font-bold text-base text-[#172B4D] dark:text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#6366F1]" />
          OWASP Top 10 for LLM Applications Mapping
        </h4>
        <div className="space-y-2 text-xs">
          {[
            { id: 'LLM01: Prompt Injection', map: 'DetectionEngine (Rules + ML Ensemble + Obfuscation Decoder + ContextGuard).' },
            { id: 'LLM02: Sensitive Information Disclosure', map: 'PIIScanner (Outbound tool output redaction & final response filtering).' },
            { id: 'LLM04: Data and Model Poisoning', map: 'RAGScanner (Scans uploaded PDFs/TXT for indirect injection overrides).' },
            { id: 'LLM05: Improper Output Handling', map: 'ToolCallFirewall (SQL injection detection in database_query parameters).' },
            { id: 'LLM06: Excessive Agency', map: 'ToolCallFirewall (Explicit deny-by-default entitlements & Human Approval queue).' },
            { id: 'LLM07: System Prompt Leakage', map: 'InjectionRule RULE-EXF-001 & RULE-EXF-002 (Blocks reflection and verbatim extraction).' }
          ].map((tax, i) => (
            <div key={i} className="p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#1B3560] border border-[#DCE6F5] dark:border-[#2D4C7D] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-mono font-bold text-[#172B4D] dark:text-white text-xs">{tax.id}</span>
              <span className="text-[#475569] dark:text-[#CBD5E1] text-[11px]">{tax.map}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
