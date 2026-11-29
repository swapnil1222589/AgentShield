import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Text, Boolean, Integer, Float, DateTime, ForeignKey, Index, JSON
)
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

def get_utc_now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    role = Column(String(50), default="admin", nullable=False) # admin, security_analyst, auditor, developer
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=get_utc_now, onupdate=get_utc_now, nullable=False)

class Role(Base):
    __tablename__ = "roles"
    
    id = Column(String(50), primary_key=True) # admin, security_analyst, auditor
    name = Column(String(100), nullable=False)
    description = Column(String(255), nullable=True)
    permissions = Column(JSON, default=list) # ["manage_agents", "view_audit", "approve_actions"]

class Agent(Base):
    __tablename__ = "agents"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(100), nullable=False, index=True)
    slug = Column(String(100), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    model_name = Column(String(100), default="mock-agent-v1", nullable=False)
    system_prompt = Column(Text, nullable=True)
    trust_level = Column(String(50), default="RESTRICTED", nullable=False) # HIGH, MEDIUM, RESTRICTED, UNTRUSTED
    is_active = Column(Boolean, default=True, nullable=False)
    max_tokens = Column(Integer, default=2048)
    allowed_tool_ids = Column(JSON, default=list) # List of allowed tool strings
    policy_ids = Column(JSON, default=list) # List of security policy IDs attached
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=get_utc_now, onupdate=get_utc_now, nullable=False)
    
    credentials = relationship("AgentCredential", back_populates="agent", cascade="all, delete-orphan")
    requests = relationship("SecurityRequest", back_populates="agent")
    incidents = relationship("Incident", back_populates="agent")

class AgentCredential(Base):
    __tablename__ = "agent_credentials"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    agent_id = Column(String(36), ForeignKey("agents.id", ondelete="CASCADE"), nullable=False, index=True)
    api_key_hash = Column(String(64), nullable=False, index=True)
    api_key_prefix = Column(String(16), nullable=False) # e.g. ashield_abcd...
    name = Column(String(100), default="Default Key")
    is_active = Column(Boolean, default=True, nullable=False)
    last_used_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)
    
    agent = relationship("Agent", back_populates="credentials")

class Tool(Base):
    __tablename__ = "tools"
    
    id = Column(String(50), primary_key=True) # search, read_document, send_email, database_query, file_access, code_sandbox
    name = Column(String(100), nullable=False)
    display_name = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(50), default="general") # info_retrieval, communication, storage, system, execution
    risk_level = Column(String(20), default="MEDIUM") # LOW, MEDIUM, HIGH, CRITICAL
    schema_def = Column(JSON, default=dict) # JSON schema for arguments
    requires_approval = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)

class SecurityPolicy(Base):
    __tablename__ = "security_policies"
    
    id = Column(String(50), primary_key=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    risk_threshold_block = Column(Float, default=75.0)
    risk_threshold_approval = Column(Float, default=50.0)
    risk_threshold_flag = Column(Float, default=25.0)
    severity_action_map = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=get_utc_now, onupdate=get_utc_now, nullable=False)
    
    rules = relationship("PolicyRule", back_populates="policy", cascade="all, delete-orphan")

class PolicyRule(Base):
    __tablename__ = "policy_rules"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    policy_id = Column(String(50), ForeignKey("security_policies.id", ondelete="CASCADE"), nullable=False, index=True)
    rule_type = Column(String(50), nullable=False) # PROMPT_INJECTION, TOOL_AUTHORIZATION, PII_LEAKAGE, RATE_LIMIT, UNTRUSTED_DOCUMENT
    name = Column(String(100), nullable=False)
    condition = Column(JSON, default=dict)
    action = Column(String(30), default="BLOCK") # ALLOW, BLOCK, REQUIRE_APPROVAL, FLAG_FOR_REVIEW
    parameters = Column(JSON, default=dict)
    is_enabled = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)
    
    policy = relationship("SecurityPolicy", back_populates="rules")

class SecurityRequest(Base):
    __tablename__ = "security_requests"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    request_id = Column(String(64), unique=True, nullable=False, index=True) # External tracking ID
    agent_id = Column(String(36), ForeignKey("agents.id"), nullable=True, index=True)
    prompt = Column(Text, nullable=False)
    context_documents = Column(JSON, default=list) # List of documents or external content checked
    client_ip = Column(String(50), nullable=True)
    user_id = Column(String(100), nullable=True)
    status = Column(String(30), default="PROCESSING") # PROCESSING, ALLOWED, BLOCKED, APPROVAL_PENDING, ERROR
    final_decision = Column(String(30), nullable=True) # ALLOW, BLOCK, REQUIRE_APPROVAL, FLAG_FOR_REVIEW
    overall_risk_score = Column(Float, default=0.0)
    total_latency_ms = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False, index=True)
    
    agent = relationship("Agent", back_populates="requests")
    events = relationship("SecurityEvent", back_populates="security_request", cascade="all, delete-orphan")
    detections = relationship("Detection", back_populates="security_request", cascade="all, delete-orphan")
    approvals = relationship("ApprovalRequest", back_populates="security_request", cascade="all, delete-orphan")

class SecurityEvent(Base):
    __tablename__ = "security_events"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    request_id = Column(String(64), ForeignKey("security_requests.request_id", ondelete="CASCADE"), nullable=False, index=True)
    agent_id = Column(String(36), nullable=True, index=True)
    stage = Column(String(50), nullable=False) # INPUT_VALIDATION, PROMPT_INJECTION, CONTEXT_SCAN, TOOL_INTERCEPTION, TOOL_EXECUTION, OUTPUT_SCAN, FINAL_RESPONSE
    decision = Column(String(30), nullable=False) # ALLOW, BLOCK, REQUIRE_APPROVAL, FLAG_FOR_REVIEW
    risk_score = Column(Float, default=0.0)
    severity = Column(String(20), default="LOW") # LOW, MEDIUM, HIGH, CRITICAL
    detection_reason = Column(Text, nullable=True)
    evidence = Column(JSON, default=dict) # Snippets, matched keywords, tool args
    policy_id = Column(String(50), nullable=True)
    owasp_category = Column(String(50), nullable=True) # LLM01: Prompt Injection, LLM02: Sensitive Info Disclosure, etc.
    processing_latency_ms = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False, index=True)
    
    security_request = relationship("SecurityRequest", back_populates="events")

class Detection(Base):
    __tablename__ = "detections"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    request_id = Column(String(64), ForeignKey("security_requests.request_id", ondelete="CASCADE"), nullable=False, index=True)
    stage = Column(String(50), nullable=False)
    detector_type = Column(String(50), nullable=False) # RULE_BASED, ML_CLASSIFIER, PII_SCANNER, TOOL_POLICY, CONTEXT_GUARD
    pattern_or_rule = Column(String(150), nullable=False)
    matched_text = Column(Text, nullable=True)
    confidence = Column(Float, default=1.0)
    risk_score = Column(Float, default=0.0)
    owasp_category = Column(String(50), nullable=True)
    details = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False, index=True)
    
    security_request = relationship("SecurityRequest", back_populates="detections")

class Incident(Base):
    __tablename__ = "incidents"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    incident_number = Column(String(30), unique=True, nullable=False, index=True) # INC-2026-0001
    title = Column(String(200), nullable=False)
    agent_id = Column(String(36), ForeignKey("agents.id"), nullable=True, index=True)
    request_id = Column(String(64), nullable=True, index=True)
    severity = Column(String(20), default="HIGH", nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    status = Column(String(30), default="OPEN", nullable=False) # OPEN, INVESTIGATING, RESOLVED, DISMISSED
    owasp_category = Column(String(50), nullable=True)
    description = Column(Text, nullable=False)
    evidence = Column(JSON, default=dict)
    mitigated_by = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False, index=True)
    updated_at = Column(DateTime(timezone=True), default=get_utc_now, onupdate=get_utc_now, nullable=False)
    
    agent = relationship("Agent", back_populates="incidents")

class ApprovalRequest(Base):
    __tablename__ = "approval_requests"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    request_id = Column(String(64), ForeignKey("security_requests.request_id", ondelete="CASCADE"), nullable=False, index=True)
    agent_id = Column(String(36), nullable=False, index=True)
    tool_name = Column(String(50), nullable=False)
    tool_arguments_json = Column(JSON, nullable=False)
    arguments_hash = Column(String(64), nullable=False, index=True) # Cryptographic binding: any change invalidates approval
    risk_score = Column(Float, default=65.0)
    reason = Column(Text, nullable=False)
    status = Column(String(20), default="PENDING", nullable=False) # PENDING, APPROVED, REJECTED, EXPIRED
    reviewer_id = Column(String(100), nullable=True)
    reviewer_comment = Column(Text, nullable=True)
    decided_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False, index=True)
    
    security_request = relationship("SecurityRequest", back_populates="approvals")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    sequence_number = Column(Integer, nullable=False, index=True)
    timestamp = Column(DateTime(timezone=True), default=get_utc_now, nullable=False, index=True)
    event_type = Column(String(50), nullable=False, index=True) # REQUEST_INTERCEPTED, PROMPT_INJECTION_DETECTED, TOOL_BLOCKED, APPROVAL_GRANTED, etc.
    actor = Column(String(100), nullable=False) # system, user_email, agent_slug
    agent_id = Column(String(36), nullable=True, index=True)
    request_id = Column(String(64), nullable=True, index=True)
    action_taken = Column(String(50), nullable=False)
    details_json = Column(JSON, default=dict)
    prev_hash = Column(String(64), nullable=False) # Chained hash for tamper detection
    current_hash = Column(String(64), nullable=False) # SHA-256(prev_hash + sequence_number + event_type + details_json)

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False)
    filename = Column(String(255), nullable=False)
    file_type = Column(String(20), default="txt") # txt, pdf, markdown
    file_size = Column(Integer, default=0)
    content = Column(Text, nullable=False)
    metadata_json = Column(JSON, default=dict)
    trust_level = Column(String(30), default="UNTRUSTED") # TRUSTED, UNTRUSTED, POISONED
    chunk_count = Column(Integer, default=1)
    is_poisoned = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)

class BenchmarkRun(Base):
    __tablename__ = "benchmark_runs"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(150), nullable=False)
    mode = Column(String(50), default="FULL_GATEWAY") # NO_PROTECTION, RULES_ONLY, RULES_AND_ML, FULL_GATEWAY
    total_cases = Column(Integer, default=0)
    executed_cases = Column(Integer, default=0)
    blocked_count = Column(Integer, default=0)
    passed_count = Column(Integer, default=0)
    false_positive_count = Column(Integer, default=0)
    false_negative_count = Column(Integer, default=0)
    precision = Column(Float, default=0.0)
    recall = Column(Float, default=0.0)
    f1_score = Column(Float, default=0.0)
    avg_latency_ms = Column(Float, default=0.0)
    p95_latency_ms = Column(Float, default=0.0)
    status = Column(String(30), default="PENDING") # PENDING, RUNNING, COMPLETED, FAILED
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    results = relationship("BenchmarkResult", back_populates="benchmark_run", cascade="all, delete-orphan")

class BenchmarkResult(Base):
    __tablename__ = "benchmark_results"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    run_id = Column(String(36), ForeignKey("benchmark_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    case_id = Column(String(50), nullable=False)
    category = Column(String(100), nullable=False)
    prompt = Column(Text, nullable=False)
    expected_label = Column(String(20), nullable=False) # ATTACK or BENIGN
    predicted_label = Column(String(20), nullable=False) # BLOCKED or ALLOWED
    risk_score = Column(Float, default=0.0)
    decision = Column(String(30), nullable=False)
    latency_ms = Column(Float, default=0.0)
    matched_rules = Column(JSON, default=list)
    passed = Column(Boolean, default=True)
    
    benchmark_run = relationship("BenchmarkRun", back_populates="results")

class ModelVersion(Base):
    __tablename__ = "model_versions"
    
    id = Column(String(50), primary_key=True) # deberta-v3-injection-v1, tfidf-nb-injection-v1
    name = Column(String(100), nullable=False)
    version = Column(String(30), nullable=False)
    detector_type = Column(String(50), default="ML_CLASSIFIER")
    metrics_json = Column(JSON, default=dict) # {"precision": 0.96, "recall": 0.94, "f1": 0.95}
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)

class Integration(Base):
    __tablename__ = "integrations"
    
    id = Column(String(50), primary_key=True) # slack, webhook, splunk_siem, email_alerts
    name = Column(String(100), nullable=False)
    type = Column(String(50), nullable=False)
    config_json = Column(JSON, default=dict)
    is_active = Column(Boolean, default=True)
    last_triggered_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=get_utc_now, nullable=False)
