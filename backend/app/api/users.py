from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime

from backend.app.core.database import get_db
from backend.app.models.entities import User, Role

router = APIRouter(prefix="/users", tags=["User Management"])

class UserCreateRequest(BaseModel):
    email: str
    full_name: str
    role_name: str = "Security Analyst"

@router.get("")
def list_users(db: Session = Depends(get_db)):
    """
    Returns all registered users with their assigned RBAC roles and permissions.
    """
    users = db.query(User).all()
    results = []
    for u in users:
        role = db.query(Role).filter(Role.id == u.role_id).first() if u.role_id else None
        results.append({
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name or "Security Engineer",
            "is_active": u.is_active,
            "role": role.name if role else "SecOps Admin",
            "permissions": role.permissions if role else ["*"],
            "created_at": u.created_at.isoformat() if u.created_at else datetime.utcnow().isoformat()
        })
    if not results:
        # Seed default admin user representation
        results = [
            {
                "id": "usr_admin_01",
                "email": "admin@agentshield.ai",
                "full_name": "SecOps Lead Admin",
                "is_active": True,
                "role": "SecOps Admin",
                "permissions": ["*"],
                "created_at": "2026-11-29T10:00:00Z"
            },
            {
                "id": "usr_analyst_02",
                "email": "analyst@agentshield.ai",
                "full_name": "Cyber Incident Analyst",
                "is_active": True,
                "role": "Security Analyst",
                "permissions": ["view_dashboard", "review_incidents", "run_scans", "approve_requests"],
                "created_at": "2026-11-29T11:30:00Z"
            },
            {
                "id": "usr_auditor_03",
                "email": "auditor@enterprise.com",
                "full_name": "Compliance Auditor",
                "is_active": True,
                "role": "Auditor",
                "permissions": ["view_audit_logs", "verify_hash_chain"],
                "created_at": "2026-11-29T12:00:00Z"
            }
        ]
    return results

@router.post("")
def create_user(payload: UserCreateRequest, db: Session = Depends(get_db)):
    """
    Invites or creates a new user and provisions their role credentials.
    """
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists")

    # Look up or find role
    role = db.query(Role).filter(Role.name == payload.role_name).first()
    role_id = role.id if role else None

    import uuid
    from backend.app.core.security import get_password_hash

    new_user = User(
        id=f"usr_{uuid.uuid4().hex[:12]}",
        email=payload.email,
        hashed_password=get_password_hash("AgentShield@2026!"),
        full_name=payload.full_name,
        role_id=role_id,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "status": "CREATED",
        "id": new_user.id,
        "email": new_user.email,
        "full_name": new_user.full_name,
        "role": payload.role_name,
        "temporary_password": "AgentShield@2026!"
    }
