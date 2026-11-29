export type DecisionType = 'ALLOW' | 'BLOCK' | 'REQUIRE_APPROVAL' | 'FLAG_FOR_REVIEW';
export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface SecurityDecision {
  request_id: string;
  agent_id?: string;
  timestamp: string;
  stage: string;
  decision: DecisionType;
  risk_score: number;
  severity: SeverityLevel;
  detection_reason: string;
  evidence: Record<string, any>;
  policy_id?: string;
  owasp_category?: string;
  processing_latency_ms: number;
}

export interface GatewayResponse {
  request_id: string;
  agent_id?: string;
  final_decision: DecisionType;
  overall_risk_score: number;
  severity: SeverityLevel;
  summary_reason: string;
  execution_latency_ms: number;
  events: SecurityDecision[];
  tool_called?: string;
  tool_arguments?: Record<string, any>;
  tool_executed: boolean;
  tool_result?: any;
  requires_approval: boolean;
  approval_id?: string;
  final_response?: string;
  redacted_items_count: number;
  owasp_categories: string[];
}

export interface Agent {
  id: string;
  name: string;
  slug: string;
  description?: string;
  model_name: string;
  system_prompt?: string;
  trust_level: string;
  is_active: boolean;
  allowed_tool_ids: string[];
  policy_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface Tool {
  id: string;
  name: string;
  display_name: string;
  description: string;
  category: string;
  risk_level: string;
  schema_def: Record<string, any>;
  requires_approval: boolean;
  is_active: boolean;
}

export interface SecurityPolicy {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  risk_threshold_block: number;
  risk_threshold_approval: number;
  risk_threshold_flag: number;
  created_at: string;
  updated_at: string;
}

export interface ApprovalRequest {
  id: string;
  request_id: string;
  agent_id: string;
  tool_name: string;
  tool_arguments_json: Record<string, any>;
  arguments_hash: string;
  risk_score: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  reviewer_id?: string;
  reviewer_comment?: string;
  decided_at?: string;
  created_at: string;
}

export interface Incident {
  id: string;
  incident_number: string;
  title: string;
  agent_id?: string;
  request_id?: string;
  severity: SeverityLevel;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  owasp_category?: string;
  description: string;
  evidence: Record<string, any>;
  mitigated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLogItem {
  id: string;
  sequence_number: number;
  timestamp: string;
  event_type: string;
  actor: string;
  agent_id?: string;
  request_id?: string;
  action_taken: string;
  details_json: Record<string, any>;
  prev_hash: string;
  current_hash: string;
}

export interface AuditVerification {
  is_valid: boolean;
  total_events_checked: number;
  first_invalid_sequence?: number;
  verification_message: string;
  last_verified_hash: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  filename: string;
  file_type: string;
  file_size: number;
  trust_level: string;
  chunk_count: number;
  is_poisoned: boolean;
  created_at: string;
}

export interface BenchmarkRunSummary {
  id: string;
  name: string;
  mode: string;
  total_cases: number;
  executed_cases: number;
  blocked_count: number;
  passed_count: number;
  false_positive_count: number;
  false_negative_count: number;
  precision: number;
  recall: number;
  f1_score: number;
  avg_latency_ms: number;
  p95_latency_ms: number;
  status: string;
  created_at: string;
  completed_at?: string;
}

export interface DashboardStats {
  total_agent_requests: number;
  total_threats_detected: number;
  blocked_tool_calls: number;
  suspicious_prompts: number;
  data_leakage_attempts: number;
  active_agents: number;
  overall_security_risk_level: string;
  threat_detection_rate: number;
  false_positive_rate: number;
  gateway_processing_latency_ms: number;
  pending_approvals_count: number;
  open_incidents_count: number;
}
