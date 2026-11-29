from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class ToolSchema(BaseModel):
    id: str
    name: str
    display_name: str
    description: str
    category: str
    risk_level: str
    schema_def: Dict[str, Any]
    requires_approval: bool
    is_active: bool

    class Config:
        from_attributes = True

class ToolPermissionUpdate(BaseModel):
    requires_approval: Optional[bool] = None
    is_active: Optional[bool] = None
    risk_level: Optional[str] = None
