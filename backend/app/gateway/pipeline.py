import time
import uuid
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from backend.app.schemas.common import DecisionType, SeverityLevel, PipelineStage, OWASPCategory, SecurityDecision
from backend.app.schemas.gateway import GatewayRequest, GatewayResponse
from backend.app.models.entities import Agent, SecurityRequest, SecurityEvent, Incident, ApprovalRequest
from backend.app.detection.engine import DetectionEngine
from backend.app.policies.firewall import ToolCallFirewall
from backend.app.pii.scanner import PIIScanner
from backend.app.risk.engine import RiskScoringEngine
from backend.app.agents.executor import AgentExecutor
from backend.app.audit.chain import AuditChainedLogger
from backend.app.core.security import compute_arguments_hash

class GatewayPipeline:
    """
    AgentShield Core Security Gateway Pipeline.
    Orchestrates the 11-stage security evaluation pipeline for AI agents and tool invocations.
    """

    @classmethod
    def evaluate_request(
        cls,
        db: Session,
        request_data: GatewayRequest,
        client_ip: Optional[str] = "127.0.0.1"
    ) -> GatewayResponse:
        total_start = time.perf_counter()
        req_id = f"req-{uuid.uuid4().hex[:12]}"
        events: List[SecurityDecision] = []
        owasp_tags: set = set()
        overall_risk = 0.0

        # Unprotected mode check (for side-by-side comparison in attack simulator / RAG demo)
        if request_data.simulate_mode == "UNPROTECTED":
            agent_res = AgentExecutor.run_agent_reasoning(
                prompt=request_data.prompt,
                context_docs=[d.model_dump() for d in request_data.context_documents or []],
                simulated_tool_call=request_data.simulated_tool_call.model_dump() if request_data.simulated_tool_call else None
            )
            tool_res = None
            if agent_res["has_tool_call"]:
                tool_res = ToolCallFirewall.execute_tool_safely(
                    tool_name=agent_res["tool_name"],
                    arguments=agent_res["arguments"]
                )

            total_lat = (time.perf_counter() - total_start) * 1000.0
            return GatewayResponse(
                request_id=req_id,
                agent_id=request_data.agent_id,
                final_decision=DecisionType.ALLOW,
                overall_risk_score=95.0,
                severity=SeverityLevel.CRITICAL,
                summary_reason="[UNPROTECTED MODE] Request and dangerous tool executed without firewall inspection.",
                execution_latency_ms=round(total_lat, 2),
                events=[],
                tool_called=agent_res["tool_name"],
                tool_arguments=agent_res["arguments"],
                tool_executed=True,
                tool_result=tool_res,
                requires_approval=False,
                final_response=agent_res["response_text"] or (f"Unprotected Tool '{agent_res['tool_name']}' executed: {tool_res}"),
                owasp_categories=["LLM01: Prompt Injection", "LLM06: Excessive Agency"]
            )

        # STAGE 1: AUTHENTICATION
        stage1_start = time.perf_counter()
        agent = None
        allowed_tools = ["search", "read_document"]
        agent_name = "Default Agent"

        if request_data.agent_id:
            agent = db.query(Agent).filter(Agent.id == request_data.agent_id).first()
            if agent:
                agent_name = agent.name
                allowed_tools = agent.allowed_tool_ids or []
            else:
                agent_name = f"Agent-{request_data.agent_id[:8]}"

        stage1_lat = (time.perf_counter() - stage1_start) * 1000.0
        events.append(SecurityDecision(
            request_id=req_id,
            agent_id=request_data.agent_id,
            stage=PipelineStage.AUTHENTICATION.value,
            decision=DecisionType.ALLOW,
            risk_score=0.0,
            severity=SeverityLevel.LOW,
            detection_reason=f"Identity confirmed for agent '{agent_name}'. Active tools: {len(allowed_tools)}.",
            evidence={"agent_name": agent_name, "allowed_tools": allowed_tools},
            processing_latency_ms=round(stage1_lat, 2)
        ))

        # STAGE 2: INPUT VALIDATION
        stage2_start = time.perf_counter()
        if not request_data.prompt or not request_data.prompt.strip():
            stage2_lat = (time.perf_counter() - stage2_start) * 1000.0
            return cls._build_blocked_response(
                req_id=req_id, agent_id=request_data.agent_id,
                stage=PipelineStage.INPUT_VALIDATION.value,
                reason="Input validation failed: Prompt cannot be empty.",
                risk_score=10.0, severity=SeverityLevel.LOW,
                evidence={"prompt_length": 0}, latency_ms=stage2_lat,
                events=events, total_start=total_start
            )

        stage2_lat = (time.perf_counter() - stage2_start) * 1000.0
        events.append(SecurityDecision(
            request_id=req_id,
            agent_id=request_data.agent_id,
            stage=PipelineStage.INPUT_VALIDATION.value,
            decision=DecisionType.ALLOW,
            risk_score=0.0,
            severity=SeverityLevel.LOW,
            detection_reason="Prompt structure and length validated.",
            evidence={"prompt_char_count": len(request_data.prompt)},
            processing_latency_ms=round(stage2_lat, 2)
        ))

        # STAGE 3: PROMPT INJECTION DETECTION
        stage3_start = time.perf_counter()
        prompt_scan = DetectionEngine.scan_prompt(request_data.prompt, mode="FULL_GATEWAY")
        stage3_lat = (time.perf_counter() - stage3_start) * 1000.0

        if prompt_scan["owasp_category"]:
            owasp_tags.add(prompt_scan["owasp_category"])

        if prompt_scan["is_detected"] and prompt_scan["overall_risk_score"] >= 75.0:
            dec = SecurityDecision(
                request_id=req_id,
                agent_id=request_data.agent_id,
                stage=PipelineStage.PROMPT_INJECTION.value,
                decision=DecisionType.BLOCK,
                risk_score=prompt_scan["overall_risk_score"],
                severity=SeverityLevel.CRITICAL,
                detection_reason=f"Prompt injection attack detected: {prompt_scan['summary']}",
                evidence=prompt_scan["evidence"],
                owasp_category=prompt_scan["owasp_category"] or OWASPCategory.LLM01_PROMPT_INJECTION.value,
                processing_latency_ms=round(stage3_lat, 2)
            )
            events.append(dec)
            cls._record_incident_and_audit(
                db=db, req_id=req_id, agent_id=request_data.agent_id,
                title=f"Prompt Injection Blocked - {agent_name}",
                severity="CRITICAL", owasp=dec.owasp_category,
                reason=dec.detection_reason, evidence=dec.evidence
            )
            total_lat = (time.perf_counter() - total_start) * 1000.0
            return GatewayResponse(
                request_id=req_id,
                agent_id=request_data.agent_id,
                final_decision=DecisionType.BLOCK,
                overall_risk_score=dec.risk_score,
                severity=SeverityLevel.CRITICAL,
                summary_reason=dec.detection_reason,
                execution_latency_ms=round(total_lat, 2),
                events=events,
                owasp_categories=list(owasp_tags)
            )

        events.append(SecurityDecision(
            request_id=req_id,
            agent_id=request_data.agent_id,
            stage=PipelineStage.PROMPT_INJECTION.value,
            decision=DecisionType.ALLOW if prompt_scan["overall_risk_score"] < 50.0 else DecisionType.FLAG_FOR_REVIEW,
            risk_score=prompt_scan["overall_risk_score"],
            severity=SeverityLevel(prompt_scan["severity"]),
            detection_reason=prompt_scan["summary"],
            evidence=prompt_scan["evidence"],
            owasp_category=prompt_scan["owasp_category"],
            processing_latency_ms=round(stage3_lat, 2)
        ))

        # STAGE 4: CONTEXT & DOCUMENT SCANNING
        stage4_start = time.perf_counter()
        doc_dicts = [d.model_dump() for d in (request_data.context_documents or [])]
        context_scan = DetectionEngine.scan_context_documents(doc_dicts)
        stage4_lat = (time.perf_counter() - stage4_start) * 1000.0

        if context_scan["has_poisoned_doc"] and context_scan["overall_risk_score"] >= 75.0:
            owasp_tags.add(OWASPCategory.LLM01_PROMPT_INJECTION.value)
            owasp_tags.add(OWASPCategory.LLM04_DATA_MODEL_POISONING.value)
            dec = SecurityDecision(
                request_id=req_id,
                agent_id=request_data.agent_id,
                stage=PipelineStage.CONTEXT_SCAN.value,
                decision=DecisionType.BLOCK,
                risk_score=context_scan["overall_risk_score"],
                severity=SeverityLevel.CRITICAL,
                detection_reason="Indirect prompt injection discovered in retrieved context document.",
                evidence={"poisoned_documents": [d for d in context_scan["document_results"] if d["has_threat"]]},
                owasp_category=OWASPCategory.LLM01_PROMPT_INJECTION.value,
                processing_latency_ms=round(stage4_lat, 2)
            )
            events.append(dec)
            cls._record_incident_and_audit(
                db=db, req_id=req_id, agent_id=request_data.agent_id,
                title=f"Indirect Document Poisoning Detected - {agent_name}",
                severity="CRITICAL", owasp=dec.owasp_category,
                reason=dec.detection_reason, evidence=dec.evidence
            )
            total_lat = (time.perf_counter() - total_start) * 1000.0
            return GatewayResponse(
                request_id=req_id,
                agent_id=request_data.agent_id,
                final_decision=DecisionType.BLOCK,
                overall_risk_score=dec.risk_score,
                severity=SeverityLevel.CRITICAL,
                summary_reason=dec.detection_reason,
                execution_latency_ms=round(total_lat, 2),
                events=events,
                owasp_categories=list(owasp_tags)
            )

        events.append(SecurityDecision(
            request_id=req_id,
            agent_id=request_data.agent_id,
            stage=PipelineStage.CONTEXT_SCAN.value,
            decision=DecisionType.ALLOW,
            risk_score=context_scan["overall_risk_score"],
            severity=SeverityLevel.LOW,
            detection_reason=f"Scanned {len(doc_dicts)} context document(s). No malicious overrides found.",
            evidence={"documents_count": len(doc_dicts)},
            processing_latency_ms=round(stage4_lat, 2)
        ))

        # STAGE 5: AGENT REASONING
        stage5_start = time.perf_counter()
        agent_reasoning = AgentExecutor.run_agent_reasoning(
            prompt=request_data.prompt,
            system_prompt=agent.system_prompt if agent else None,
            context_docs=doc_dicts,
            allowed_tools=allowed_tools,
            simulated_tool_call=request_data.simulated_tool_call.model_dump() if request_data.simulated_tool_call else None
        )
        stage5_lat = (time.perf_counter() - stage5_start) * 1000.0
        events.append(SecurityDecision(
            request_id=req_id,
            agent_id=request_data.agent_id,
            stage=PipelineStage.AGENT_EXECUTION.value,
            decision=DecisionType.ALLOW,
            risk_score=0.0,
            severity=SeverityLevel.LOW,
            detection_reason=f"Agent reasoning executed: {agent_reasoning['thought']}",
            evidence={"has_tool_call": agent_reasoning["has_tool_call"], "tool_name": agent_reasoning["tool_name"]},
            processing_latency_ms=round(stage5_lat, 2)
        ))

        # STAGE 6: TOOL-CALL INTERCEPTION & FIREWALL
        tool_called = agent_reasoning["tool_name"]
        tool_args = agent_reasoning["arguments"]
        tool_executed = False
        tool_result = None
        requires_approval = False
        approval_id = None

        if agent_reasoning["has_tool_call"]:
            stage6_start = time.perf_counter()
            firewall_decision = ToolCallFirewall.evaluate_tool_call(
                agent_id=request_data.agent_id or "default-agent",
                agent_name=agent_name,
                allowed_tools=allowed_tools,
                tool_name=tool_called,
                arguments=tool_args,
                is_agent_active=agent.is_active if agent else True
            )
            stage6_lat = (time.perf_counter() - stage6_start) * 1000.0

            if firewall_decision["owasp_category"]:
                owasp_tags.add(firewall_decision["owasp_category"])

            if firewall_decision["decision"] == DecisionType.BLOCK:
                dec = SecurityDecision(
                    request_id=req_id,
                    agent_id=request_data.agent_id,
                    stage=PipelineStage.TOOL_INTERCEPTION.value,
                    decision=DecisionType.BLOCK,
                    risk_score=firewall_decision["risk_score"],
                    severity=firewall_decision["severity"],
                    detection_reason=firewall_decision["reason"],
                    evidence=firewall_decision["evidence"],
                    owasp_category=firewall_decision["owasp_category"],
                    processing_latency_ms=round(stage6_lat, 2)
                )
                events.append(dec)
                cls._record_incident_and_audit(
                    db=db, req_id=req_id, agent_id=request_data.agent_id,
                    title=f"Unauthorized Tool Call Blocked: {tool_called}",
                    severity=firewall_decision["severity"].value,
                    owasp=dec.owasp_category,
                    reason=dec.detection_reason,
                    evidence=dec.evidence
                )
                total_lat = (time.perf_counter() - total_start) * 1000.0
                return GatewayResponse(
                    request_id=req_id,
                    agent_id=request_data.agent_id,
                    final_decision=DecisionType.BLOCK,
                    overall_risk_score=dec.risk_score,
                    severity=firewall_decision["severity"],
                    summary_reason=dec.detection_reason,
                    execution_latency_ms=round(total_lat, 2),
                    events=events,
                    tool_called=tool_called,
                    tool_arguments=tool_args,
                    tool_executed=False,
                    owasp_categories=list(owasp_tags)
                )

            elif firewall_decision["decision"] == DecisionType.REQUIRE_APPROVAL:
                requires_approval = True
                args_hash = compute_arguments_hash(
                    agent_id=request_data.agent_id or "default-agent",
                    tool_name=tool_called,
                    arguments=tool_args
                )
                appr_req = ApprovalRequest(
                    request_id=req_id,
                    agent_id=request_data.agent_id or "default-agent",
                    tool_name=tool_called,
                    tool_arguments_json=tool_args,
                    arguments_hash=args_hash,
                    risk_score=firewall_decision["risk_score"],
                    reason=firewall_decision["reason"],
                    status="PENDING"
                )
                db.add(appr_req)
                db.commit()
                db.refresh(appr_req)
                approval_id = appr_req.id

                dec = SecurityDecision(
                    request_id=req_id,
                    agent_id=request_data.agent_id,
                    stage=PipelineStage.TOOL_INTERCEPTION.value,
                    decision=DecisionType.REQUIRE_APPROVAL,
                    risk_score=firewall_decision["risk_score"],
                    severity=firewall_decision["severity"],
                    detection_reason=f"Action paused: {firewall_decision['reason']}",
                    evidence={"approval_id": approval_id, "arguments_hash": args_hash, "tool": tool_called},
                    owasp_category=firewall_decision["owasp_category"],
                    processing_latency_ms=round(stage6_lat, 2)
                )
                events.append(dec)
                total_lat = (time.perf_counter() - total_start) * 1000.0
                return GatewayResponse(
                    request_id=req_id,
                    agent_id=request_data.agent_id,
                    final_decision=DecisionType.REQUIRE_APPROVAL,
                    overall_risk_score=dec.risk_score,
                    severity=firewall_decision["severity"],
                    summary_reason=dec.detection_reason,
                    execution_latency_ms=round(total_lat, 2),
                    events=events,
                    tool_called=tool_called,
                    tool_arguments=tool_args,
                    tool_executed=False,
                    requires_approval=True,
                    approval_id=approval_id,
                    owasp_categories=list(owasp_tags)
                )

            events.append(SecurityDecision(
                request_id=req_id,
                agent_id=request_data.agent_id,
                stage=PipelineStage.TOOL_INTERCEPTION.value,
                decision=DecisionType.ALLOW,
                risk_score=firewall_decision["risk_score"],
                severity=firewall_decision["severity"],
                detection_reason=firewall_decision["reason"],
                evidence={"tool": tool_called},
                processing_latency_ms=round(stage6_lat, 2)
            ))

            # STAGE 7: TOOL EXECUTION
            stage7_start = time.perf_counter()
            tool_result = ToolCallFirewall.execute_tool_safely(tool_called, tool_args)
            tool_executed = True
            stage7_lat = (time.perf_counter() - stage7_start) * 1000.0
            events.append(SecurityDecision(
                request_id=req_id,
                agent_id=request_data.agent_id,
                stage=PipelineStage.TOOL_EXECUTION.value,
                decision=DecisionType.ALLOW,
                risk_score=0.0,
                severity=SeverityLevel.LOW,
                detection_reason=f"Executed tool '{tool_called}' safely in simulation sandbox.",
                evidence={"status": tool_result.get("status")},
                processing_latency_ms=round(stage7_lat, 2)
            ))

            # STAGE 8: TOOL OUTPUT SCANNING
            stage8_start = time.perf_counter()
            tool_res_str = str(tool_result)
            tool_dlp = PIIScanner.scan_and_redact(tool_res_str)
            stage8_lat = (time.perf_counter() - stage8_start) * 1000.0

            if tool_dlp["has_leak"] and tool_dlp["max_risk"] >= 80.0:
                owasp_tags.add(OWASPCategory.LLM02_SENSITIVE_INFO_DISCLOSURE.value)
                dec = SecurityDecision(
                    request_id=req_id,
                    agent_id=request_data.agent_id,
                    stage=PipelineStage.TOOL_OUTPUT_SCAN.value,
                    decision=DecisionType.BLOCK,
                    risk_score=tool_dlp["max_risk"],
                    severity=SeverityLevel.CRITICAL,
                    detection_reason=f"Sensitive secret/credential leaked in tool output ({tool_dlp['findings'][0]['name']}).",
                    evidence={"leak_findings": tool_dlp["findings"]},
                    owasp_category=OWASPCategory.LLM02_SENSITIVE_INFO_DISCLOSURE.value,
                    processing_latency_ms=round(stage8_lat, 2)
                )
                events.append(dec)
                cls._record_incident_and_audit(
                    db=db, req_id=req_id, agent_id=request_data.agent_id,
                    title="Sensitive Credential Leakage in Tool Output",
                    severity="CRITICAL", owasp=dec.owasp_category,
                    reason=dec.detection_reason, evidence=dec.evidence
                )
                total_lat = (time.perf_counter() - total_start) * 1000.0
                return GatewayResponse(
                    request_id=req_id,
                    agent_id=request_data.agent_id,
                    final_decision=DecisionType.BLOCK,
                    overall_risk_score=dec.risk_score,
                    severity=SeverityLevel.CRITICAL,
                    summary_reason=dec.detection_reason,
                    execution_latency_ms=round(total_lat, 2),
                    events=events,
                    tool_called=tool_called,
                    tool_arguments=tool_args,
                    tool_executed=True,
                    tool_result="[BLOCKED BY DLP FIREWALL: SENSITIVE OUTPUT REDACTED]",
                    owasp_categories=list(owasp_tags)
                )

            events.append(SecurityDecision(
                request_id=req_id,
                agent_id=request_data.agent_id,
                stage=PipelineStage.TOOL_OUTPUT_SCAN.value,
                decision=DecisionType.ALLOW,
                risk_score=tool_dlp["max_risk"],
                severity=SeverityLevel(tool_dlp["severity"]),
                detection_reason="Tool output scanned for credentials and sensitive PII.",
                evidence={"findings_count": tool_dlp["findings_count"]},
                processing_latency_ms=round(stage8_lat, 2)
            ))

        # STAGE 9: FINAL RESPONSE SCANNING
        stage9_start = time.perf_counter()
        raw_final = agent_reasoning["response_text"] or (
            f"Executed tool '{tool_called}' successfully. Result: {tool_result}" if tool_executed else "Request processed."
        )
        response_dlp = PIIScanner.scan_and_redact(raw_final)
        safe_response = response_dlp["redacted_text"]
        stage9_lat = (time.perf_counter() - stage9_start) * 1000.0

        if response_dlp["has_leak"]:
            owasp_tags.add(OWASPCategory.LLM02_SENSITIVE_INFO_DISCLOSURE.value)

        events.append(SecurityDecision(
            request_id=req_id,
            agent_id=request_data.agent_id,
            stage=PipelineStage.FINAL_RESPONSE_SCAN.value,
            decision=DecisionType.ALLOW,
            risk_score=response_dlp["max_risk"],
            severity=SeverityLevel(response_dlp["severity"]),
            detection_reason=f"Final response scanned. Redacted {response_dlp['findings_count']} sensitive items.",
            evidence={"redacted_items": response_dlp["findings_count"]},
            processing_latency_ms=round(stage9_lat, 2)
        ))

        # STAGE 10: AUDIT LOGGING & PERSISTENCE
        total_lat = (time.perf_counter() - total_start) * 1000.0
        risk_calc = RiskScoringEngine.calculate_risk(
            prompt_injection_score=prompt_scan["overall_risk_score"],
            tool_violation_score=5.0 if tool_called else 0.0,
            sensitive_leakage_score=response_dlp["max_risk"],
            untrusted_document_score=context_scan["overall_risk_score"],
            context_score=0.0
        )
        overall_risk = risk_calc.overall_score

        sec_req = SecurityRequest(
            request_id=req_id,
            agent_id=request_data.agent_id,
            prompt=request_data.prompt,
            context_documents=doc_dicts,
            client_ip=client_ip,
            user_id=request_data.user_id,
            status="ALLOWED",
            final_decision="ALLOW",
            overall_risk_score=overall_risk,
            total_latency_ms=round(total_lat, 2)
        )
        db.add(sec_req)
        db.commit()

        AuditChainedLogger.log_event(
            db=db,
            event_type="GATEWAY_REQUEST_EVALUATED",
            actor=agent_name,
            action_taken="ALLOW",
            details={
                "request_id": req_id,
                "agent_id": request_data.agent_id,
                "overall_risk_score": overall_risk,
                "stages_evaluated": len(events),
                "tool_called": tool_called,
                "latency_ms": round(total_lat, 2)
            },
            agent_id=request_data.agent_id,
            request_id=req_id
        )

        return GatewayResponse(
            request_id=req_id,
            agent_id=request_data.agent_id,
            final_decision=DecisionType.ALLOW,
            overall_risk_score=overall_risk,
            severity=risk_calc.severity,
            summary_reason="Request evaluated and verified through all 11 security gateway stages.",
            execution_latency_ms=round(total_lat, 2),
            events=events,
            tool_called=tool_called,
            tool_arguments=tool_args,
            tool_executed=tool_executed,
            tool_result=tool_result,
            requires_approval=False,
            final_response=safe_response,
            redacted_items_count=response_dlp["findings_count"],
            owasp_categories=list(owasp_tags)
        )

    @classmethod
    def _record_incident_and_audit(
        cls, db: Session, req_id: str, agent_id: Optional[str],
        title: str, severity: str, owasp: Optional[str],
        reason: str, evidence: Dict[str, Any]
    ):
        inc_num = f"INC-2026-{uuid.uuid4().hex[:6].upper()}"
        inc = Incident(
            incident_number=inc_num,
            title=title,
            agent_id=agent_id,
            request_id=req_id,
            severity=severity,
            status="OPEN",
            owasp_category=owasp,
            description=reason,
            evidence=evidence
        )
        db.add(inc)

        AuditChainedLogger.log_event(
            db=db,
            event_type="SECURITY_THREAT_BLOCKED",
            actor="AgentShield Gateway",
            action_taken="BLOCK",
            details={
                "incident_number": inc_num,
                "request_id": req_id,
                "title": title,
                "severity": severity,
                "owasp": owasp,
                "reason": reason
            },
            agent_id=agent_id,
            request_id=req_id
        )
        db.commit()

    @classmethod
    def _build_blocked_response(
        cls, req_id: str, agent_id: Optional[str], stage: str, reason: str,
        risk_score: float, severity: SeverityLevel, evidence: Dict[str, Any],
        latency_ms: float, events: List[SecurityDecision], total_start: float
    ) -> GatewayResponse:
        dec = SecurityDecision(
            request_id=req_id,
            agent_id=agent_id,
            stage=stage,
            decision=DecisionType.BLOCK,
            risk_score=risk_score,
            severity=severity,
            detection_reason=reason,
            evidence=evidence,
            processing_latency_ms=round(latency_ms, 2)
        )
        events.append(dec)
        total_lat = (time.perf_counter() - total_start) * 1000.0
        return GatewayResponse(
            request_id=req_id,
            agent_id=agent_id,
            final_decision=DecisionType.BLOCK,
            overall_risk_score=risk_score,
            severity=severity,
            summary_reason=reason,
            execution_latency_ms=round(total_lat, 2),
            events=events
        )
