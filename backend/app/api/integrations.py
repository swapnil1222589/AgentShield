from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from typing import Optional, Dict, Any, List

router = APIRouter(prefix="/integrations", tags=["Integrations & SIEM"])

MOCK_INTEGRATIONS = [
    {
        "id": "slack-alerts",
        "name": "Slack Security Channel Webhook",
        "type": "SLACK",
        "description": "Dispatches critical security alerts and approval requests to #secops-alerts.",
        "status": "CONNECTED",
        "is_active": True,
        "config": {"channel": "#secops-alerts", "webhook_url": "https://hooks.slack.com/services/SIMULATED/SEC/ALERT"}
    },
    {
        "id": "splunk-siem",
        "name": "Splunk Enterprise SIEM Forwarder",
        "type": "SIEM",
        "description": "Streams hash-chained audit events to Splunk HEC index 'agentshield_audit'.",
        "status": "CONNECTED",
        "is_active": True,
        "config": {"hec_endpoint": "https://splunk.internal.net:8088/v1/event", "index": "agentshield_audit"}
    },
    {
        "id": "datadog-monitor",
        "name": "Datadog APM & Metrics",
        "type": "METRICS",
        "description": "Emits p95 gateway evaluation latency, block counts, and false positive metrics.",
        "status": "CONNECTED",
        "is_active": True,
        "config": {"site": "datadoghq.com", "service": "agentshield-gateway"}
    },
    {
        "id": "pagerduty-oncall",
        "name": "PagerDuty High-Severity Escalation",
        "type": "PAGERDUTY",
        "description": "Triggers high-priority incident paging when prompt injection risk exceeds 90.",
        "status": "DISCONNECTED",
        "is_active": False,
        "config": {}
    }
]

@router.get("")
async def list_integrations():
    return MOCK_INTEGRATIONS

class TestWebhookRequest(BaseModel):
    integration_id: str

@router.post("/test")
async def test_integration_dispatch(payload: TestWebhookRequest):
    return {
        "status": "success",
        "integration_id": payload.integration_id,
        "message": f"Simulated test alert sent to {payload.integration_id}. Response: 200 OK."
    }
