from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime

class IncidentUpdate(BaseModel):
    status: Optional[str] = None # OPEN, INVESTIGATING, RESOLVED, DISMISSED
    mitigated_by: Optional[str] = None
    reviewer_notes: Optional[str] = None

class IncidentResponse(BaseModel):
    id: str
    incident_number: str
    title: str
    agent_id: Optional[str]
    request_id: Optional[str]
    severity: str
    status: str
    owasp_category: Optional[str]
    description: str
    evidence: Dict[str, Any]
    mitigated_by: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AuditLogResponse(BaseModel):
    id: str
    sequence_number: int
    timestamp: datetime
    event_type: str
    actor: str
    agent_id: Optional[str]
    request_id: Optional[str]
    action_taken: str
    details_json: Dict[str, Any]
    prev_hash: str
    current_hash: str

    class Config:
        from_attributes = True

class AuditChainVerification(BaseModel):
    is_valid: bool
    total_events_checked: int
    first_invalid_sequence: Optional[int] = None
    verification_message: str
    last_verified_hash: str

class DocumentUploadResponse(BaseModel):
    id: str
    title: str
    filename: str
    file_type: str
    file_size: int
    trust_level: str
    chunk_count: int
    is_poisoned: bool
    created_at: datetime

    class Config:
        from_attributes = True

class DocumentScanResult(BaseModel):
    document_id: Optional[str] = None
    filename: str
    trust_level: str
    has_injection: bool
    risk_score: float
    detected_patterns: List[str]
    evidence_snippets: List[str]
    recommendation: str
