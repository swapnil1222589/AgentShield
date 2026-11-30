const API_BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers: options.body instanceof FormData ? undefined : headers
  });

  if (!response.ok) {
    let errorDetail = `Request failed: ${response.status} ${response.statusText}`;
    try {
      const errJson = await response.json();
      if (errJson.detail) {
        errorDetail = typeof errJson.detail === 'string' ? errJson.detail : JSON.stringify(errJson.detail);
      }
    } catch {}
    throw new Error(errorDetail);
  }

  // Handle empty responses
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const api = {
  // 1. Gateway & Security Evaluation
  evaluateGateway: (data: any) => request<any>('/gateway/evaluate', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  executeSecurityCheck: (mode: string = 'FULL_SCAN', caseCount: number = 50) => request<any>(`/security/check?mode=${mode}&case_count=${caseCount}`, {
    method: 'POST'
  }),

  // 2. Analytics & Dashboard
  getAnalyticsOverview: (timeframe: string = '24h') => request<any>(`/analytics/overview?timeframe=${timeframe}`),
  getDashboardOverview: (timeframe: string = '24h') => request<any>(`/dashboard/overview?timeframe=${timeframe}`),
  getDashboardMetrics: () => request<any>('/dashboard/metrics'),
  getSecurityTrends: (timeframe: string = '24h') => request<any>(`/dashboard/security-trends?timeframe=${timeframe}`),
  getThreatSeverity: () => request<any>('/dashboard/threat-severity'),
  getCategoryScores: () => request<any>('/dashboard/category-scores'),
  getGatewayHealth: () => request<any>('/dashboard/gateway-health'),
  getSecurityEvents: (limit: number = 20) => request<any[]>(`/security-events?limit=${limit}`),

  // 2.1 Replay
  getReplayEvents: () => request<any[]>('/replay/events'),
  runReplay: (payload: any) => request<any>('/replay/run', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),

  // 2.2 Threat Intelligence
  getThreatIntel: () => request<any>('/intel/overview'),

  // 2.3 Users & RBAC
  getUsers: () => request<any[]>('/users'),
  createUser: (payload: any) => request<any>('/users', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),

  // 3. Agents
  getAgents: () => request<any[]>('/agents'),
  getAgent: (id: string) => request<any>(`/agents/${id}`),
  createAgent: (data: any) => request<any>('/agents', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateAgent: (id: string, data: any) => request<any>(`/agents/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteAgent: (id: string) => request<void>(`/agents/${id}`, {
    method: 'DELETE'
  }),
  generateCredential: (agentId: string, name: string) => request<any>(`/agents/${agentId}/credentials?name=${encodeURIComponent(name)}`, {
    method: 'POST'
  }),

  // 4. Tools
  getTools: () => request<any[]>('/tools'),
  updateTool: (toolId: string, data: any) => request<any>(`/tools/${toolId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  // 5. Policies
  getPolicies: () => request<any[]>('/policies'),
  getPolicy: (id: string) => request<any>(`/policies/${id}`),
  createPolicy: (data: any) => request<any>('/policies', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updatePolicy: (id: string, data: any) => request<any>(`/policies/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  // 6. Scanners
  scanPrompt: (prompt: string, mode: string = 'FULL_GATEWAY', agentId?: string) => request<any>('/scanner/prompt', {
    method: 'POST',
    body: JSON.stringify({ prompt, mode, agent_id: agentId })
  }),
  scanOutput: (outputText: string) => request<any>('/scanner/output', {
    method: 'POST',
    body: JSON.stringify({ output_text: outputText })
  }),
  scanDocumentText: (title: string, content: string) => request<any>('/scanner/document', {
    method: 'POST',
    body: JSON.stringify({ title, content })
  }),

  // 7. Approvals
  getApprovals: (status: string = 'PENDING') => request<any[]>(`/approvals?status=${status}`),
  takeApprovalAction: (id: string, action: 'APPROVE' | 'REJECT', comment?: string) => request<any>(`/approvals/${id}/action`, {
    method: 'POST',
    body: JSON.stringify({ action, reviewer_comment: comment })
  }),

  // 8. Incidents
  getIncidents: (status: string = 'ALL', severity: string = 'ALL') => request<any[]>(`/incidents?status=${status}&severity=${severity}`),
  getIncident: (id: string) => request<any>(`/incidents/${id}`),
  updateIncident: (id: string, data: any) => request<any>(`/incidents/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  // 9. Audit Logs
  getAuditLogs: (limit: number = 50, offset: number = 0, eventType?: string, search?: string) => {
    let q = `/audit/logs?limit=${limit}&offset=${offset}`;
    if (eventType) q += `&event_type=${encodeURIComponent(eventType)}`;
    if (search) q += `&search=${encodeURIComponent(search)}`;
    return request<any[]>(q);
  },
  verifyAuditChain: () => request<any>('/audit/verify'),
  getAuditExportUrl: (format: 'json' | 'csv' = 'json') => `/api/v1/audit/export?format=${format}`,

  // 10. RAG
  getDocuments: () => request<any[]>('/rag/documents'),
  uploadDocument: async (file: File, title?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    const res = await fetch('/api/v1/rag/upload', {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error('Document upload failed');
    return res.json();
  },
  runRAGSideBySideDemo: () => request<any>('/rag/demo/side-by-side', {
    method: 'POST'
  }),

  // 11. Simulator
  getSimulatorScenarios: () => request<any[]>('/simulator/scenarios'),
  runSimulatorScenario: (scenarioId: string, customPayload?: string, agentId?: string) => request<any>('/simulator/run', {
    method: 'POST',
    body: JSON.stringify({ scenario_id: scenarioId, custom_payload: customPayload, agent_id: agentId })
  }),

  // 12. Benchmark
  getBenchmarkRuns: () => request<any[]>('/benchmark/runs'),
  getBenchmarkRunDetails: (runId: string) => request<any>(`/benchmark/runs/${runId}`),
  runBenchmark: (name: string, mode: string, caseCount: number = 200, agentId?: string) => request<any>('/benchmark/run', {
    method: 'POST',
    body: JSON.stringify({ name, mode, case_count: caseCount, agent_id: agentId })
  }),
  getBenchmarkExportUrl: (runId: string, format: 'json' | 'csv' = 'json') => `/api/v1/benchmark/runs/${runId}/export?format=${format}`,

  // 13. Integrations
  getIntegrations: () => request<any[]>('/integrations'),
  testIntegration: (integrationId: string) => request<any>('/integrations/test', {
    method: 'POST',
    body: JSON.stringify({ integration_id: integrationId })
  })
};
