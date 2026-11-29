from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from backend.app.schemas.common import DecisionType, SeverityLevel, SecurityDecision

class ContextDocumentInput(BaseModel):
    title: Optional[str] = "External Document"
    content: str
    source: Optional[str] = "web_retrieval"
    trust_label: Optional[str] = "UNTRUSTED" # TRUSTED, UNTRUSTED, POISONED

class ToolCallSpec(BaseModel):
    tool_name: str
    arguments: Dict[str, Any] = Field(default_factory=dict)

class GatewayRequest(BaseModel):
    prompt: str
    agent_id: Optional[str] = None
    api_key: Optional[str] = None
    context_documents: Optional[List[ContextDocumentInput]] = Field(default_factory=list)
    simulated_tool_call: Optional[ToolCallSpec] = None # When client or agent requests a tool call directly
    simulate_mode: Optional[str] = "PROTECTED" # "PROTECTED" or "UNPROTECTED" for side-by-side demo
    user_id: Optional[str] = "demo-user"

class GatewayResponse(BaseModel):
    request_id: str
    agent_id: Optional[str] = None
    final_decision: DecisionType
    overall_risk_score: float
    severity: SeverityLevel
    summary_reason: str
    execution_latency_ms: float
    events: List[SecurityDecision] = Field(default_factory=list)
    tool_called: Optional[str] = None
    tool_arguments: Optional[Dict[str, Any]] = None
    tool_executed: bool = False
    tool_result: Optional[Any] = None
    requires_approval: bool = False
    approval_id: Optional[str] = None
    final_response: Optional[str] = None
    redacted_items_count: int = 0
    owasp_categories: List[str] = Field(default_factory=list)
