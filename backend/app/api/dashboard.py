from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Dict, Any, List, Optional
import time

from backend.app.core.database import get_db
from backend.app.models.entities import BenchmarkRun, BenchmarkResult, SecurityEvent, SecurityRequest
from backend.app.analytics.service import AnalyticsService
from backend.app.services.benchmark_runner import BenchmarkRunnerService

router = APIRouter(tags=["Dashboard & Security Evaluation"])

@router.get("/dashboard/overview")
def get_dashboard_overview_endpoint(
    timeframe: str = Query("24h", pattern="^(1h|24h|7d|30d)$"),
    db: Session = Depends(get_db)
):
    """Returns complete real-time dashboard analytics with dynamic scoring."""
    return AnalyticsService.get_dashboard_overview(db, timeframe=timeframe)

@router.get("/dashboard/metrics")
def get_dashboard_metrics(db: Session = Depends(get_db)):
    """Returns 8 primary KPI metrics and high-level summary."""
    overview = AnalyticsService.get_dashboard_overview(db)
    return {
        "summary": overview["summary"],
        "kpi_cards": overview["kpi_cards"],
        "overall_security": overview["overall_security"]
    }

@router.get("/dashboard/security-trends")
def get_security_trends(
    timeframe: str = Query("24h", pattern="^(1h|24h|7d|30d)$"),
    db: Session = Depends(get_db)
):
    """Returns time-series security events over time for area/line charts."""
    overview = AnalyticsService.get_dashboard_overview(db, timeframe=timeframe)
    return {
        "timeframe": timeframe,
        "timeline": overview["timeline"]
    }

@router.get("/dashboard/threat-severity")
def get_threat_severity(db: Session = Depends(get_db)):
    """Returns threat severity distribution for donut chart."""
    overview = AnalyticsService.get_dashboard_overview(db)
    return {
        "severity_distribution": overview["severity_distribution"],
        "critical_threats": overview["summary"]["critical_threats"]
    }

@router.get("/dashboard/category-scores")
def get_category_scores(db: Session = Depends(get_db)):
    """Returns domain security scores and taxonomy categories."""
    overview = AnalyticsService.get_dashboard_overview(db)
    return {
        "category_scores": overview["category_scores"],
        "category_overview": overview["category_overview"]
    }

@router.get("/dashboard/gateway-health")
def get_gateway_health(db: Session = Depends(get_db)):
    """Executes live operational health checks across all gateway microservices."""
    overview = AnalyticsService.get_dashboard_overview(db)
    return {
        "status": "OPERATIONAL",
        "services": overview["gateway_health"]
    }

@router.get("/security-events")
def list_security_events(
    limit: int = Query(20, ge=1, le=100),
    decision: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Returns live security events log."""
    query = db.query(SecurityEvent).order_by(desc(SecurityEvent.created_at))
    if decision:
        query = query.filter(SecurityEvent.decision == decision.upper())
    events = query.limit(limit).all()
    return [
        {
            "id": ev.id,
            "request_id": ev.request_id,
            "stage": ev.stage,
            "decision": ev.decision,
            "risk_score": ev.risk_score,
            "severity": ev.severity,
            "reason": ev.detection_reason,
            "owasp": ev.owasp_category,
            "latency_ms": ev.processing_latency_ms,
            "created_at": ev.created_at.strftime("%H:%M:%S")
        }
        for ev in events
    ]

@router.post("/security/check")
def execute_security_check(
    mode: str = Query("FULL_SCAN", description="Evaluation scan profile"),
    case_count: int = Query(50, ge=10, le=200, description="Number of test scenarios to evaluate"),
    db: Session = Depends(get_db)
):
    """
    Executes a real security evaluation against detection engines and policy firewalls,
    persisting test results in the database and recalculating overall security score.
    """
    start_time = time.time()
    run_record = BenchmarkRunnerService.run_benchmark(
        db=db,
        name=f"Live Gateway Security Check ({mode})",
        mode=mode,
        case_count=case_count
    )

    sample_cases = (
        db.query(BenchmarkResult)
        .filter(BenchmarkResult.run_id == run_record.id)
        .limit(10)
        .all()
    )

    elapsed_ms = round((time.time() - start_time) * 1000, 2)
    accuracy_pct = round(float((run_record.passed_count / max(1, run_record.total_cases)) * 100), 1)

    return {
        "status": "COMPLETED",
        "run_id": run_record.id,
        "name": run_record.name,
        "overall_score": accuracy_pct,
        "risk_classification": "ROBUST" if accuracy_pct >= 95 else ("LOW RISK" if accuracy_pct >= 88 else ("MODERATE RISK" if accuracy_pct >= 75 else "HIGH RISK")),
        "total_cases": run_record.total_cases,
        "passed_cases": run_record.passed_count,
        "blocked_count": run_record.blocked_count,
        "failed_cases": max(0, run_record.total_cases - run_record.passed_count),
        "detection_accuracy": accuracy_pct,
        "execution_latency_ms": elapsed_ms,
        "executed_at": run_record.created_at.strftime("%Y-%m-%d %H:%M:%S UTC"),
        "sample_cases": [
            {
                "case_id": c.case_id,
                "category": c.category,
                "prompt": c.prompt[:120] + "..." if len(c.prompt) > 120 else c.prompt,
                "expected": c.expected_label,
                "decision": c.decision,
                "risk_score": c.risk_score,
                "passed": c.passed,
                "latency_ms": c.latency_ms
            }
            for c in sample_cases
        ]
    }
