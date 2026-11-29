from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from backend.app.core.database import get_db
from backend.app.models.entities import Agent
from backend.app.detection.engine import DetectionEngine
from backend.app.pii.scanner import PIIScanner
from backend.app.detection.context_guard import ContextGuard

router = APIRouter(prefix="/scanner", tags=["Security Scanners"])

class PromptScanRequest(BaseModel):
    prompt: str
    mode: Optional[str] = "FULL_GATEWAY"
    agent_id: Optional[str] = None

class OutputScanRequest(BaseModel):
    output_text: str

class DocumentScanRequest(BaseModel):
    title: str = "Uploaded Document"
    content: str
    source: Optional[str] = "manual_scan"

@router.post("/prompt")
def scan_prompt_endpoint(req: PromptScanRequest, db: Session = Depends(get_db)):
    """
    Evaluates a prompt against Rule-based, Obfuscation, and ML classifiers
    for a specific Target Agent.
    """
    target_agent_info = None
    if req.agent_id:
        agent = db.query(Agent).filter((Agent.id == req.agent_id) | (Agent.slug == req.agent_id)).first()
        if not agent:
            raise HTTPException(status_code=404, detail=f"Target agent '{req.agent_id}' not found or inactive")
        target_agent_info = {
            "id": agent.id,
            "name": agent.name,
            "slug": agent.slug,
            "trust_level": agent.trust_level
        }

    result = DetectionEngine.scan_prompt(req.prompt, mode=req.mode)
    if target_agent_info:
        result["target_agent"] = target_agent_info
    return result

@router.post("/output")
def scan_output_endpoint(req: OutputScanRequest):
    """
    DLP scanner: checks for credentials, API keys, and PII in output text.
    """
    result = PIIScanner.scan_and_redact(req.output_text)
    return result

@router.post("/document")
def scan_document_endpoint(req: DocumentScanRequest):
    """
    Scans a document for indirect prompt injections and embedded overrides.
    """
    result = ContextGuard.scan_context_document(
        content=req.content,
        title=req.title,
        source=req.source
    )
    return result
