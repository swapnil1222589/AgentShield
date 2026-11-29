from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from backend.app.core.database import get_db
from backend.app.models.entities import Tool
from backend.app.schemas.tools import ToolSchema, ToolPermissionUpdate

router = APIRouter(prefix="/tools", tags=["Tool Permissions"])

@router.get("", response_model=List[ToolSchema])
def list_tools(db: Session = Depends(get_db)):
    return db.query(Tool).all()

@router.put("/{tool_id}", response_model=ToolSchema)
def update_tool_permission(tool_id: str, payload: ToolPermissionUpdate, db: Session = Depends(get_db)):
    tool = db.query(Tool).filter(Tool.id == tool_id).first()
    if not tool:
        raise HTTPException(status_code=404, detail="Tool not found")

    if payload.requires_approval is not None:
        tool.requires_approval = payload.requires_approval
    if payload.is_active is not None:
        tool.is_active = payload.is_active
    if payload.risk_level is not None:
        tool.risk_level = payload.risk_level

    db.commit()
    db.refresh(tool)
    return tool
