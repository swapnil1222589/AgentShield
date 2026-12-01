from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session
from sqlalchemy import desc 
from typing import List, Optional
import io
import csv
import json

from backend.app.core.database import get_db
from backend.app.models.entities import AuditLog
from backend.app.schemas.incidents_audit_rag import AuditLogResponse, AuditChainVerification
from backend.app.audit.chain import AuditChainedLogger

router = APIRouter(prefix="/audit", tags=["Audit Logs"])

@router.get("/logs", response_model=List[AuditLogResponse])
def list_audit_logs(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    event_type: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(AuditLog).order_by(desc(AuditLog.sequence_number))
    if event_type:
        query = query.filter(AuditLog.event_type == event_type)
    if search:
        query = query.filter(
            (AuditLog.actor.ilike(f"%{search}%")) |
            (AuditLog.action_taken.ilike(f"%{search}%")) |
            (AuditLog.event_type.ilike(f"%{search}%"))
        )
    return query.offset(offset).limit(limit).all()

@router.get("/verify", response_model=AuditChainVerification)
def verify_audit_chain(db: Session = Depends(get_db)):
    return AuditChainedLogger.verify_chain_integrity(db)

@router.get("/export")
def export_audit_logs(format: str = "json", db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.sequence_number.asc()).all()

    if format.lower() == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["sequence_number", "timestamp", "event_type", "actor", "action_taken", "agent_id", "request_id", "prev_hash", "current_hash"])
        for l in logs:
            writer.writerow([
                l.sequence_number,
                l.timestamp.isoformat(),
                l.event_type,
                l.actor,
                l.action_taken,
                l.agent_id or "",
                l.request_id or "",
                l.prev_hash,
                l.current_hash
            ])
        return Response(
            content=output.getvalue(),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=agentshield_audit_trail.csv"}
        )
    else:
        log_dicts = [
            {
                "sequence_number": l.sequence_number,
                "timestamp": l.timestamp.isoformat(),
                "event_type": l.event_type,
                "actor": l.actor,
                "action_taken": l.action_taken,
                "agent_id": l.agent_id,
                "request_id": l.request_id,
                "details": l.details_json,
                "prev_hash": l.prev_hash,
                "current_hash": l.current_hash
            }
            for l in logs
        ]
        return Response(
            content=json.dumps(log_dicts, indent=2),
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=agentshield_audit_trail.json"}
        )
