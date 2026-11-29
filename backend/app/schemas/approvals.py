from pydantic import BaseModel, Field
from typing import Optional, Any, Dict
from datetime import datetime

class ApprovalActionRequest(BaseModel):
    action: str = Field(..., description="APPROVE or REJECT")
    reviewer_id: Optional[str] = "security-admin"
    reviewer_comment: Optional[str] = None
    expected_arguments_hash: Optional[str] = None # Verify exact tool args didn't change

class ApprovalResponse(BaseModel):
    id: str
    request_id: str
    agent_id: str
    tool_name: str
    tool_arguments_json: Dict[str, Any]
    arguments_hash: str
    risk_score: float
    reason: str
    status: str
    reviewer_id: Optional[str]
    reviewer_comment: Optional[str]
    decided_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True
