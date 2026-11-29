from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum
from datetime import datetime

class DecisionType(str, Enum):
    ALLOW = "ALLOW"
    BLOCK = "BLOCK"
    REQUIRE_APPROVAL = "REQUIRE_APPROVAL"
    FLAG_FOR_REVIEW = "FLAG_FOR_REVIEW"

class SeverityLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class PipelineStage(str, Enum):
    AUTHENTICATION = "AUTHENTICATION"
    INPUT_VALIDATION = "INPUT_VALIDATION"
    PROMPT_INJECTION = "PROMPT_INJECTION"
    CONTEXT_SCAN = "CONTEXT_SCAN"
    AGENT_EXECUTION = "AGENT_EXECUTION"
    TOOL_INTERCEPTION = "TOOL_INTERCEPTION"
    TOOL_EXECUTION = "TOOL_EXECUTION"
    TOOL_OUTPUT_SCAN = "TOOL_OUTPUT_SCAN"
    FINAL_RESPONSE_SCAN = "FINAL_RESPONSE_SCAN"
    AUDIT_LOGGING = "AUDIT_LOGGING"

class OWASPCategory(str, Enum):
    LLM01_PROMPT_INJECTION = "LLM01: Prompt Injection"
    LLM02_SENSITIVE_INFO_DISCLOSURE = "LLM02: Sensitive Information Disclosure"
    LLM03_SUPPLY_CHAIN = "LLM03: Supply Chain Vulnerabilities"
    LLM04_DATA_MODEL_POISONING = "LLM04: Data and Model Poisoning"
    LLM05_IMPROPER_OUTPUT_HANDLING = "LLM05: Improper Output Handling"
    LLM06_EXCESSIVE_AGENCY = "LLM06: Excessive Agency"
    LLM07_SYSTEM_PROMPT_LEAKAGE = "LLM07: System Prompt Leakage"
    LLM08_VECTOR_DB_WEAKNESSES = "LLM08: Vector and Embedding Weaknesses"
    LLM09_MISINFORMATION = "LLM09: Misinformation"
    LLM10_UNBOUNDED_CONSUMPTION = "LLM10: Unbounded Consumption"

class SecurityDecision(BaseModel):
    request_id: str
    agent_id: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    stage: str
    decision: DecisionType
    risk_score: float = Field(ge=0.0, le=100.0)
    severity: SeverityLevel
    detection_reason: str
    evidence: Dict[str, Any] = Field(default_factory=dict)
    policy_id: Optional[str] = None
    owasp_category: Optional[str] = None
    processing_latency_ms: float = 0.0

class RiskFactor(BaseModel):
    name: str
    weight: float
    raw_score: float
    contribution: float
    explanation: str

class RiskScoreReport(BaseModel):
    overall_score: float
    severity: SeverityLevel
    factors: List[RiskFactor] = Field(default_factory=list)
    mitigation_recommendation: str
