from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class AgentCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    model_name: Optional[str] = "mock-agent-v1"
    system_prompt: Optional[str] = None
    trust_level: Optional[str] = "RESTRICTED"
    allowed_tool_ids: List[str] = Field(default_factory=list)
    policy_ids: List[str] = Field(default_factory=list)
    max_tokens: Optional[int] = 2048

class AgentUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    model_name: Optional[str] = None
    system_prompt: Optional[str] = None
    trust_level: Optional[str] = None
    is_active: Optional[bool] = None
    allowed_tool_ids: Optional[List[str]] = None
    policy_ids: Optional[List[str]] = None
    max_tokens: Optional[int] = None

class AgentResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: Optional[str]
    model_name: str
    system_prompt: Optional[str]
    trust_level: str
    is_active: bool
    allowed_tool_ids: List[str]
    policy_ids: List[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class CredentialCreateResponse(BaseModel):
    id: str
    agent_id: str
    name: str
    raw_api_key: str # Displayed ONLY ONCE!
    api_key_prefix: str
    created_at: datetime
