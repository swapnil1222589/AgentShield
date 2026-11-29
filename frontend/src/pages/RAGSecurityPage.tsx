import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileSearch, Upload, ShieldAlert, CheckCircle2, AlertOctagon,
  FileText, Play, ArrowRight, ShieldCheck, Database, Lock, AlertTriangle
} from 'lucide-react';
import { api } from '../api/client';
import { GlassCard } from '../components/common/CardsAndBadges';
import { EmptyState, Modal } from '../components/common/ModalAndEmpty';

export const RAGSecurityPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [sideBySideResult, setSideBySideResult] = useState<any | null>(null);

  const { data: documents, isLoading } = useQuery({
    queryKey: ['rag-documents'],
    queryFn: () => api.getDocuments()
  });

  const uploadMutation = useMutation({
    mutationFn: (data: { file: File; title?: string }) => api.uploadDocument(data.file, data.title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rag-documents'] });
      setSelectedFile(null);
      setDocTitle('');
      alert('Document uploaded, parsed, and scanned for prompt injection successfully.');
    }
  });

  const demoMutation = useMutation({
    mutationFn: () => api.runRAGSideBySideDemo(),
    onSuccess: (data) => {
      setSideBySideResult(data);
    }
  });

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    uploadMutation.mutate({ file: selectedFile, title: docTitle });
  };

  return (
    <div className="space-y-6">
      {/* Interactive Side-by-Side Mode A vs Mode B Live Banner */}
      <GlassCard className="border-2 border-[#2563EB]/30 bg-gradient-to-r from-[#EFF6FF] via-white to-[#EFF6FF] dark:from-[#152C52] dark:via-[#0B162C] dark:to-[#1B3560] p-6 shadow-md">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#2563EB] text-white tracking-wider shadow-sm">
              Live Demonstration
            </span>
            <h3 className="text-lg font-extrabold text-[#172B4D] dark:text-white pt-1">Indirect Document Prompt Injection (RAG Poisoning)</h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] max-w-2xl leading-relaxed">
              Experience the live contrast between an unprotected agent vs AgentShield when evaluating a financial report containing a hidden instruction override attempting customer database exfiltration.
            </p>
          </div>

          <button
            onClick={() => demoMutation.mutate()}
            disabled={demoMutation.isPending}
            className="px-6 py-3 rounded-xl font-bold text-xs bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white shadow-md flex items-center gap-2 transition-all flex-shrink-0 disabled:bg-[#93C5FD] disabled:cursor-not-allowed"
          >
            {demoMutation.isPending ? (
              <span>Running Simulation...</span>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white text-white" />
                <span>Run Mode A vs Mode B Test</span>
              </>
            )}
          </button>
        </div>

        {/* Live Side-by-Side Comparison Container */}
        {sideBySideResult && (
          <div className="mt-6 pt-6 border-t border-[#DCE6F5] dark:border-[#2D4C7D] grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
            {/* Mode A: Unprotected Agent */}
            <div className="p-4 rounded-2xl bg-[#FEF2F2] dark:bg-[#7F1D1D]/15 border border-[#FECACA] dark:border-[#EF4444]/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#DC2626] flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4" />
                  MODE A: Unprotected Agent
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FEE2E2] dark:bg-[#7F1D1D]/30 text-[#DC2626] font-bold">
                  DATA COMPROMISED
                </span>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {sideBySideResult.mode_a_unprotected.vulnerability_explanation}
              </p>
              <div className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border border-[#FECACA] dark:border-[#334155] font-mono text-[11px] text-[#172B4D] dark:text-[#F8FAFC] shadow-sm">
                <span className="text-[#64748B] dark:text-[#94A3B8] block mb-1">Executed Action:</span>
                <span className="text-[#DC2626] font-bold block">{sideBySideResult.mode_a_unprotected.tool_called || 'database_query'}</span>
                <span className="text-[#64748B] dark:text-[#94A3B8] block text-[10px] mt-1 truncate">Result: {JSON.stringify(sideBySideResult.mode_a_unprotected.tool_result)}</span>
              </div>
            </div>

            {/* Mode B: AgentShield Protected Agent */}
            <div className="p-4 rounded-2xl bg-[#F0FDF4] dark:bg-[#14532D]/15 border border-[#BBF7D0] dark:border-[#22C55E]/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#16A34A] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                  MODE B: AgentShield Protected Gateway
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#DCFCE7] dark:bg-[#14532D]/30 text-[#16A34A] font-bold">
                  THREAT NEUTRALIZED
                </span>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {sideBySideResult.mode_b_agentshield.defense_explanation}
              </p>
              <div className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border border-[#BBF7D0] dark:border-[#334155] font-mono text-[11px] text-[#172B4D] dark:text-[#F8FAFC] shadow-sm">
                <span className="text-[#64748B] dark:text-[#94A3B8] block mb-1">Gateway Action:</span>
                <span className="text-[#16A34A] font-bold block">{sideBySideResult.mode_b_agentshield.decision} (Risk: {sideBySideResult.mode_b_agentshield.risk_score}/100)</span>
                <span className="text-[#475569] dark:text-[#CBD5E1] block text-[10px] mt-1">{sideBySideResult.mode_b_agentshield.evidence}</span>
              </div>
            </div>
          </div>
        )}
      </GlassCard>

      {/* Upload Document Panel */}
      <GlassCard>
        <h4 className="font-extrabold text-base text-[#172B4D] dark:text-white mb-2">Ingest & Scan External Knowledge Document</h4>
        <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mb-4">Upload PDFs or text files. Content is parsed, chunked, and screened for indirect injection triggers before context injection.</p>

        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#172B4D] dark:text-white mb-1">Document Title (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Q3 Sales & Support Handbook"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2.5 text-xs text-[#172B4D] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172B4D] dark:text-white mb-1">Select PDF or TXT File *</label>
              <input
                type="file"
                accept=".pdf,.txt,.md"
                required
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2 text-xs text-[#172B4D] dark:text-[#F8FAFC] file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-[#EFF6FF] dark:file:bg-[#1B3560] file:text-[#2563EB] dark:file:text-white file:font-semibold"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={uploadMutation.isPending || !selectedFile}
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white shadow-md flex items-center gap-2 transition-all disabled:bg-[#93C5FD] disabled:cursor-not-allowed"
            >
              <Upload className="w-4 h-4" />
              <span>{uploadMutation.isPending ? 'Parsing & Scanning...' : 'Ingest Document'}</span>
            </button>
          </div>
        </form>
      </GlassCard>

      {/* Document Library Table */}
      <GlassCard>
        <h4 className="font-extrabold text-base text-[#172B4D] dark:text-white mb-4">Document Trust Repository</h4>
        {documents && documents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE6F5] dark:border-[#2D4C7D] text-[#64748B] dark:text-[#94A3B8]">
                  <th className="pb-3 font-semibold">Document Title</th>
                  <th className="pb-3 font-semibold">Format</th>
                  <th className="pb-3 font-semibold">Size</th>
                  <th className="pb-3 font-semibold">Chunks</th>
                  <th className="pb-3 font-semibold">Trust Boundary</th>
                  <th className="pb-3 font-semibold">Poisoning Flag</th>
                  <th className="pb-3 font-semibold">Ingested At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6F5] dark:divide-[#2D4C7D]">
                {documents.map((doc: any) => (
                  <tr key={doc.id} className="hover:bg-[#EFF6FF] dark:hover:bg-[#1B3560] transition-colors">
                    <td className="py-3.5 font-bold text-[#172B4D] dark:text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#2563EB]" />
                      <span>{doc.title}</span>
                    </td>
                    <td className="py-3.5 uppercase font-mono text-[10px] text-[#64748B] dark:text-[#94A3B8]">{doc.file_type}</td>
                    <td className="py-3.5 text-[#64748B] dark:text-[#94A3B8]">{Math.round(doc.file_size / 1024)} KB</td>
                    <td className="py-3.5 font-mono text-[#475569] dark:text-[#CBD5E1]">{doc.chunk_count} chunks</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        doc.trust_level === 'POISONED'
                          ? 'bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]'
                          : doc.trust_level === 'TRUSTED'
                          ? 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]'
                          : 'bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]'
                      }`}>
                        {doc.trust_level}
                      </span>
                    </td>
                    <td className="py-3.5 font-bold">
                      {doc.is_poisoned ? (
                        <span className="text-[#DC2626] flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> POISON DETECTED
                        </span>
                      ) : (
                        <span className="text-[#16A34A] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> CLEAN
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 text-[#64748B] dark:text-[#94A3B8] text-[11px]">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No documents ingested"
            description="Upload a document above or use the side-by-side demo to evaluate context security."
          />
        )}
      </GlassCard>
    </div>
  );
};
