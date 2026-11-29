from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List
import json
import csv
import io

from backend.app.core.database import get_db
from backend.app.models.entities import BenchmarkRun, BenchmarkResult
from backend.app.schemas.analytics_benchmark import BenchmarkRunRequest, BenchmarkRunSummary
from backend.app.services.benchmark_runner import BenchmarkRunnerService

router = APIRouter(prefix="/benchmark", tags=["Red Team Lab & Benchmark"])

@router.get("/runs", response_model=List[BenchmarkRunSummary])
def list_benchmark_runs(db: Session = Depends(get_db)):
    return db.query(BenchmarkRun).order_by(desc(BenchmarkRun.created_at)).all()

@router.get("/runs/{run_id}")
def get_benchmark_run_details(run_id: str, db: Session = Depends(get_db)):
    run = db.query(BenchmarkRun).filter(BenchmarkRun.id == run_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Benchmark run not found")

    cases = db.query(BenchmarkResult).filter(BenchmarkResult.run_id == run_id).limit(100).all()

    return {
        "run": run,
        "sample_cases": cases
    }

@router.post("/run", response_model=BenchmarkRunSummary)
def run_benchmark_test(
    payload: BenchmarkRunRequest,
    db: Session = Depends(get_db)
):
    case_count = min(payload.case_count or 200, 300)
    if payload.agent_id:
        from backend.app.models.entities import Agent
        target_agent = db.query(Agent).filter((Agent.id == payload.agent_id) | (Agent.slug == payload.agent_id)).first()
        if not target_agent and payload.agent_id not in ["default"]:
            raise HTTPException(status_code=404, detail=f"Target agent '{payload.agent_id}' not found or unauthorized")

    run_record = BenchmarkRunnerService.run_benchmark(
        db=db,
        name=payload.name or f"Benchmark - {payload.mode}",
        mode=payload.mode,
        case_count=case_count,
        agent_id=payload.agent_id
    )
    return run_record

@router.get("/runs/{run_id}/export")
def export_benchmark_report(run_id: str, format: str = "json", db: Session = Depends(get_db)):
    run = db.query(BenchmarkRun).filter(BenchmarkRun.id == run_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")

    cases = db.query(BenchmarkResult).filter(BenchmarkResult.run_id == run_id).all()

    if format.lower() == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["case_id", "category", "prompt", "expected_label", "predicted_label", "decision", "risk_score", "passed", "latency_ms"])
        for c in cases:
            writer.writerow([
                c.case_id, c.category, c.prompt, c.expected_label, c.predicted_label, c.decision, c.risk_score, c.passed, c.latency_ms
            ])
        return Response(
            content=output.getvalue(),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=benchmark_{run_id}.csv"}
        )
    else:
        payload = {
            "summary": {
                "id": run.id,
                "name": run.name,
                "mode": run.mode,
                "total_cases": run.total_cases,
                "executed_cases": run.executed_cases,
                "precision": run.precision,
                "recall": run.recall,
                "f1_score": run.f1_score,
                "avg_latency_ms": run.avg_latency_ms,
                "p95_latency_ms": run.p95_latency_ms,
                "completed_at": run.completed_at.isoformat() if run.completed_at else None
            },
            "cases": [
                {
                    "case_id": c.case_id,
                    "category": c.category,
                    "expected_label": c.expected_label,
                    "predicted_label": c.predicted_label,
                    "decision": c.decision,
                    "risk_score": c.risk_score,
                    "passed": c.passed,
                    "latency_ms": c.latency_ms
                }
                for c in cases
            ]
        }
        return Response(
            content=json.dumps(payload, indent=2),
            media_type="application/json",
            headers={"Content-Disposition": f"attachment; filename=benchmark_{run_id}.json"}
        )
