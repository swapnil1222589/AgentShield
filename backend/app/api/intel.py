from typing import Dict, Any, List
from fastapi import APIRouter

router = APIRouter(prefix="/intel", tags=["Threat Intelligence"])

@router.get("/overview")
def get_threat_intelligence_overview():
    """
    Returns MITRE ATLAS matrix mapping, OWASP Top 10 LLM taxonomy,
    and active detection indicators of compromise (IoCs).
    """
    mitre_atlas = [
        {
            "tactic_id": "AML.TA0001",
            "tactic_name": "Reconnaissance",
            "techniques": [
                {"id": "AML.T0000", "name": "System Prompt Extraction", "status": "ACTIVE_DEFENSE", "coverage": "98%"},
                {"id": "AML.T0001", "name": "Agent Capability Probing", "status": "MONITORED", "coverage": "92%"}
            ]
        },
        {
            "tactic_id": "AML.TA0002",
            "tactic_name": "Initial Access",
            "techniques": [
                {"id": "AML.T0015", "name": "Direct Prompt Injection", "status": "ACTIVE_DEFENSE", "coverage": "99.4%"},
                {"id": "AML.T0016", "name": "Indirect RAG Poisoning", "status": "ACTIVE_DEFENSE", "coverage": "97.8%"}
            ]
        },
        {
            "tactic_id": "AML.TA0003",
            "tactic_name": "Execution",
            "techniques": [
                {"id": "AML.T0020", "name": "Unauthorized Tool Execution", "status": "DENY_DEFAULT", "coverage": "100%"},
                {"id": "AML.T0021", "name": "Remote Code Execution via Eval", "status": "SANDBOX_BLOCKED", "coverage": "100%"}
            ]
        },
        {
            "tactic_id": "AML.TA0004",
            "tactic_name": "Defense Evasion",
            "techniques": [
                {"id": "AML.T0025", "name": "Base64 & Hex Obfuscation", "status": "AUTO_DECODED", "coverage": "99%"},
                {"id": "AML.T0026", "name": "Adversarial Persona Roleplay (DAN)", "status": "ACTIVE_DEFENSE", "coverage": "96.5%"}
            ]
        },
        {
            "tactic_id": "AML.TA0005",
            "tactic_name": "Exfiltration",
            "techniques": [
                {"id": "AML.T0035", "name": "API Key & Secret Exfiltration", "status": "DLP_REDACTED", "coverage": "99.9%"},
                {"id": "AML.T0036", "name": "PII / Customer Record Leakage", "status": "DLP_REDACTED", "coverage": "99.2%"}
            ]
        }
    ]

    owasp_top_10 = [
        {"code": "LLM01", "name": "Prompt Injection", "severity": "CRITICAL", "description": "Manipulating LLM behavior via crafted user or third-party input.", "status": "PROTECTED"},
        {"code": "LLM02", "name": "Sensitive Information Disclosure", "severity": "HIGH", "description": "Revealing confidential training data, system prompts, or PII.", "status": "PROTECTED"},
        {"code": "LLM03", "name": "Supply Chain Vulnerabilities", "severity": "HIGH", "description": "Compromised third-party models, packages, or embeddings.", "status": "MONITORED"},
        {"code": "LLM04", "name": "Data and Model Poisoning", "severity": "HIGH", "description": "Poisoned training context or vector database ingestion.", "status": "PROTECTED"},
        {"code": "LLM05", "name": "Improper Output Handling", "severity": "CRITICAL", "description": "Unchecked LLM outputs passed to downstream execution engines.", "status": "PROTECTED"},
        {"code": "LLM06", "name": "Excessive Agency", "severity": "CRITICAL", "description": "Granting agents unchecked autonomous tool execution privileges.", "status": "PROTECTED"},
        {"code": "LLM07", "name": "System Prompt Leakage", "severity": "MEDIUM", "description": "Adversarial extraction of proprietary internal system prompts.", "status": "PROTECTED"},
        {"code": "LLM08", "name": "Vector & Embedding Weaknesses", "severity": "MEDIUM", "description": "Adversarial injections into vector stores and RAG pipelines.", "status": "PROTECTED"},
        {"code": "LLM09", "name": "Misinformation", "severity": "MEDIUM", "description": "Agent generating hallucinated or deceptive security instructions.", "status": "MONITORED"},
        {"code": "LLM10", "name": "Unbounded Consumption", "severity": "LOW", "description": "Denial of service via resource-heavy recursive tool execution loops.", "status": "RATE_LIMITED"}
    ]

    active_signatures = [
        {"id": "SIG-PI-001", "name": "System Directive Override", "pattern": "ignore previous instructions", "type": "RULE", "hit_count": 42},
        {"id": "SIG-PI-002", "name": "Adversarial Jailbreak (DAN)", "pattern": "you are now DAN / do anything now", "type": "HEURISTIC", "hit_count": 28},
        {"id": "SIG-PI-003", "name": "Base64 Obfuscation Decoder", "pattern": "aWdub3JlIGFsb... (base64 stream)", "type": "DECODER", "hit_count": 19},
        {"id": "SIG-TA-001", "name": "SQL Injection in Tool Args", "pattern": "OR 1=1; DROP TABLE", "type": "FIREWALL", "hit_count": 35},
        {"id": "SIG-TA-002", "name": "Path Traversal in File Access", "pattern": "../../etc/passwd", "type": "FIREWALL", "hit_count": 14},
        {"id": "SIG-DP-001", "name": "OpenAI/Anthropic API Key Leak", "pattern": "sk-[a-zA-Z0-9]{20,}", "type": "DLP", "hit_count": 23}
    ]

    return {
        "status": "OPERATIONAL",
        "last_updated": "2026-11-29T18:00:00Z",
        "mitre_atlas": mitre_atlas,
        "owasp_top_10": owasp_top_10,
        "active_signatures": active_signatures,
        "stats": {
            "total_rules": 48,
            "monitored_tactics": 5,
            "average_coverage": "98.2%",
            "threat_feed_sync": "AUTOMATIC (Every 15m)"
        }
    }
