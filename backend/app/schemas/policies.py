from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class PolicyRuleSchema(BaseModel):
    id: Optional[str] = None
    rule_type: str
    name: str
    condition: Dict[str, Any] = Field(default_factory=dict)
    action: str = "BLOCK"
    parameters: Dict[str, Any] = Field(default_factory=dict)
    is_enabled: bool = True

class SecurityPolicyCreate(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    is_active: bool = True
    risk_threshold_block: float = 75.0
    risk_threshold_approval: float = 50.0
    risk_threshold_flag: float = 25.0
    rules: List[PolicyRuleSchema] = Field(default_factory=list)

class SecurityPolicyUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    risk_threshold_block: Optional[float] = None
    risk_threshold_approval: Optional[float] = None
    risk_threshold_flag: Optional[float] = None

class SecurityPolicyResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    is_active: bool
    risk_threshold_block: float
    risk_threshold_approval: float
    risk_threshold_flag: float
    rules: List[PolicyRuleSchema] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
