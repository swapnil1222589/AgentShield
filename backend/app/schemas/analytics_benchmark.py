from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class DashboardStats(BaseModel):
    total_agent_requests: int = 0
    total_threats_detected: int = 0
    blocked_tool_calls: int = 0
    suspicious_prompts: int = 0
    data_leakage_attempts: int = 0
    active_agents: int = 0
    overall_security_risk_level: str = "LOW"
    threat_detection_rate: float = 0.0
    false_positive_rate: float = 0.0
    gateway_processing_latency_ms: float = 0.0
    pending_approvals_count: int = 0
    open_incidents_count: int = 0

class TimeSeriesPoint(BaseModel):
    timestamp: str
    allowed: int = 0
    blocked: int = 0
    flagged: int = 0

class ThreatDistributionItem(BaseModel):
    name: str
    count: int
    percentage: float

class LatencyMetrics(BaseModel):
    avg_latency_ms: float
    p50_latency_ms: float
    p95_latency_ms: float
    p99_latency_ms: float

class BenchmarkRunRequest(BaseModel):
    name: Optional[str] = "Red Team Automated Benchmark"
    mode: str = "FULL_GATEWAY" # NO_PROTECTION, RULES_ONLY, RULES_AND_ML, FULL_GATEWAY
    case_count: Optional[int] = 200 # Defaults to 200 comprehensive test cases
    categories: Optional[List[str]] = None
    agent_id: Optional[str] = None

class BenchmarkRunSummary(BaseModel):
    id: str
    name: str
    mode: str
    total_cases: int
    executed_cases: int
    blocked_count: int
    passed_count: int
    false_positive_count: int
    false_negative_count: int
    precision: float
    recall: float
    f1_score: float
    avg_latency_ms: float
    p95_latency_ms: float
    status: str
    created_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True
