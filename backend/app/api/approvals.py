from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session  
from sqlalchemy import desc 
from typing import List
from datetime import datetime, timezone

from backend.app.core.database import get_db
from backend.app.models.entities import ApprovalRequest
from backend.app.schemas.approvals import ApprovalActionRequest, ApprovalResponse
from backend.app.policies.firewall import ToolCallFirewall
from backend.app.core.security import compute_arguments_hash
from backend.app.audit.chain import AuditChainedLogger

router = APIRouter(prefix="/approvals", tags=["Human Approvals"]) 

@router.get("", response_model=List[ApprovalResponse]) 
def list_approvals(status: str = "PENDING", db: Session = Depends(get_db)):
    if status == "ALL":
        return db.query(ApprovalRequest).order_by(desc(ApprovalRequest.created_at)).all()
    return db.query(ApprovalRequest).filter(ApprovalRequest.status == status).order_by(desc(ApprovalRequest.created_at)).all()

@router.post("/{approval_id}/action")
def take_approval_action(
    approval_id: str,
    action_req: ApprovalActionRequest,
    db: Session = Depends(get_db)
):
    approval = db.query(ApprovalRequest).filter(ApprovalRequest.id == approval_id).first()

    if not approval:
        raise HTTPException(status_code=404, detail="Approval request not found")

    if approval.status != "PENDING":
        raise HTTPException(status_code=400, detail=f"Request is already decided ({approval.status})")

    # Cryptographic integrity check: verify arguments_hash matches
    current_hash = compute_arguments_hash(
        agent_id=approval.agent_id,
        tool_name=approval.tool_name,
        arguments=approval.tool_arguments_json 
    )
    if current_hash != approval.arguments_hash:
        approval.status = "REJECTED"
        approval.reviewer_comment = "SECURITY ALERT: Arguments altered after request was queued. Approval invalidated."
        approval.decided_at = datetime.now(timezone.utc)
        db.commit()
        raise HTTPException(status_code=400, detail="Cryptographic argument mismatch! Tool arguments were tampered with.")

    action_upper = action_req.action.upper()
    if action_upper not in ("APPROVE", "REJECT"):
        raise HTTPException(status_code=400, detail="Action must be APPROVE or REJECT")

    now = datetime.now(timezone.utc)
    approval.status = "APPROVED" if action_upper == "APPROVE" else "REJECTED"
    approval.reviewer_id = action_req.reviewer_id or "security-admin"
    approval.reviewer_comment = action_req.reviewer_comment or ("Approved by administrator" if action_upper == "APPROVE" else "Rejected by policy")
    approval.decided_at = now

    execution_result = None
    if action_upper == "APPROVE":
        execution_result = ToolCallFirewall.execute_tool_safely(
            tool_name=approval.tool_name,
            arguments=approval.tool_arguments_json
        )

    AuditChainedLogger.log_event(
        db=db,
        event_type=f"APPROVAL_{approval.status}",
        actor=approval.reviewer_id,
        action_taken=approval.status,
        details={
            "approval_id": approval.id,
            "tool": approval.tool_name,
            "reviewer_comment": approval.reviewer_comment,
            "execution_status": execution_result.get("status") if execution_result else None
        },
        agent_id=approval.agent_id,
        request_id=approval.request_id
    )

    db.commit()
    db.refresh(approval)

    return {
        "status": "success",
        "decision": approval.status,
        "approval_id": approval.id,
        "tool_executed": action_upper == "APPROVE",
        "execution_result": execution_result
    }
