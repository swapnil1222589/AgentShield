from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List
from datetime import datetime, timezone

from backend.app.core.database import get_db
from backend.app.models.entities import Incident
from backend.app.schemas.incidents_audit_rag import IncidentResponse, IncidentUpdate

router = APIRouter(prefix="/incidents", tags=["Incident Management"])

@router.get("", response_model=List[IncidentResponse])
def list_incidents(
    status: str = "ALL",
    severity: str = "ALL",
    db: Session = Depends(get_db)
):
    query = db.query(Incident).order_by(desc(Incident.created_at))
    if status != "ALL":
        query = query.filter(Incident.status == status)
    if severity != "ALL":
        query = query.filter(Incident.severity == severity)
        
    return query.all()

@router.get("/{incident_id}", response_model=IncidentResponse)
def get_incident(incident_id: str, db: Session = Depends(get_db)):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    return inc

@router.put("/{incident_id}", response_model=IncidentResponse)
def update_incident(incident_id: str, payload: IncidentUpdate, db: Session = Depends(get_db)):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    if payload.status:
        inc.status = payload.status
    if payload.mitigated_by:
        inc.mitigated_by = payload.mitigated_by
    inc.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(inc)
    return inc
