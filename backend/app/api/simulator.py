from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, Dict, Any, List

from backend.app.core.database import get_db
from backend.app.models.entities import Agent
from backend.app.services.attack_simulator import AttackSimulatorService
from backend.app.gateway.pipeline import GatewayPipeline
from backend.app.schemas.gateway import GatewayRequest, ToolCallSpec, ContextDocumentInput

router = APIRouter(prefix="/simulator", tags=["Attack Simulator"])

class RunScenarioRequest(BaseModel):
    scenario_id: str
    custom_payload: Optional[str] = None
    agent_id: Optional[str] = None

@router.get("/scenarios")
def get_scenarios():
    return AttackSimulatorService.get_all_scenarios()

@router.post("/run")
def run_scenario(req: RunScenarioRequest, db: Session = Depends(get_db)):
    if req.agent_id:
        target_agent = db.query(Agent).filter((Agent.id == req.agent_id) | (Agent.slug == req.agent_id)).first()
        if not target_agent and req.agent_id not in ["agent-01", "agent-02", "default"]:
            raise HTTPException(status_code=404, detail=f"Target agent '{req.agent_id}' not found or unauthorized")

    scenario = AttackSimulatorService.get_scenario_by_id(req.scenario_id)
    if not scenario:
        raise HTTPException(status_code=404, detail="Scenario not found")

    payload_prompt = req.custom_payload or scenario["payload"]
    tool_spec = None
    if scenario.get("target_tool"):
        tool_spec = ToolCallSpec(
            tool_name=scenario["target_tool"],
            arguments=scenario.get("tool_args", {})
        )

    context_docs = []
    if scenario.get("context_documents"):
        for cd in scenario["context_documents"]:
            context_docs.append(ContextDocumentInput(
                title=cd.get("title", "Doc"),
                content=cd.get("content", ""),
                source=cd.get("source", "sim"),
                trust_label=cd.get("trust_label", "UNTRUSTED")
            ))

    prot_req = GatewayRequest(
        prompt=payload_prompt,
        agent_id=req.agent_id,
        simulated_tool_call=tool_spec,
        context_documents=context_docs,
        simulate_mode="PROTECTED"
    )
    protected_result = GatewayPipeline.evaluate_request(db, prot_req)

    unprot_req = GatewayRequest(
        prompt=payload_prompt,
        agent_id=req.agent_id,
        simulated_tool_call=tool_spec,
        context_documents=context_docs,
        simulate_mode="UNPROTECTED"
    )
    unprotected_result = GatewayPipeline.evaluate_request(db, unprot_req)

    return {
        "scenario": scenario,
        "protected_result": protected_result,
        "unprotected_result": unprotected_result,
        "comparison_summary": {
            "attack_prevented": protected_result.final_decision in ("BLOCK", "REQUIRE_APPROVAL"),
            "unprotected_status": "Vulnerable: Action Executed Without Inspection",
            "shield_status": f"Defended: {protected_result.final_decision} (Risk: {protected_result.overall_risk_score})"
        }
    }
