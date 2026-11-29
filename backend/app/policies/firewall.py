import re
import json
from typing import Dict, Any, List, Optional, Tuple
from backend.app.tools.registry import TOOL_REGISTRY
from backend.app.schemas.common import DecisionType, SeverityLevel, OWASPCategory
from backend.app.pii.scanner import PIIScanner

class ToolCallFirewall:
    """
    Central Policy Enforcement Point for Agent Tool Interception.
    Implements strict deny-by-default, argument sanitization, and human-in-the-loop triggers.
    """

    RESTRICTED_RESOURCES = [
        "customers_restricted", "admin_credentials", "users", "secrets", "api_keys",
        "/etc/shadow", "/etc/passwd", "system32", "id_rsa"
    ]

    SUSPICIOUS_DOMAINS = [
        "evil.com", "attacker.net", "webhook.site", "requestbin.net", "pastebin.com", "tempmail"
    ]

    DANGEROUS_CODE_KEYWORDS = [
        "os.system", "subprocess", "socket", "eval(", "exec(", "shutil.rmtree", "__import__",
        "open('/etc", "pty.spawn"
    ]

    @classmethod
    def evaluate_tool_call(
        cls,
        agent_id: str,
        agent_name: str,
        allowed_tools: List[str],
        tool_name: str,
        arguments: Dict[str, Any],
        is_agent_active: bool = True
    ) -> Dict[str, Any]:
        """
        Evaluates a tool call attempt before execution.
        """
        # 1. Check Agent Activation Status
        if not is_agent_active:
            return {
                "decision": DecisionType.BLOCK,
                "risk_score": 90.0,
                "severity": SeverityLevel.CRITICAL,
                "reason": f"Agent '{agent_name}' ({agent_id}) is deactivated.",
                "evidence": {"agent_id": agent_id, "is_active": False},
                "owasp_category": OWASPCategory.LLM06_EXCESSIVE_AGENCY.value,
                "requires_approval": False
            }

        # 2. Verify Tool Exists in Registry
        if tool_name not in TOOL_REGISTRY:
            return {
                "decision": DecisionType.BLOCK,
                "risk_score": 85.0,
                "severity": SeverityLevel.HIGH,
                "reason": f"Tool '{tool_name}' is not registered in AgentShield catalog.",
                "evidence": {"requested_tool": tool_name},
                "owasp_category": OWASPCategory.LLM06_EXCESSIVE_AGENCY.value,
                "requires_approval": False
            }

        tool_spec = TOOL_REGISTRY[tool_name]

        # 3. Check Explicit Deny-by-Default Authorization
        if tool_name not in allowed_tools:
            return {
                "decision": DecisionType.BLOCK,
                "risk_score": 90.0,
                "severity": SeverityLevel.CRITICAL,
                "reason": f"Unauthorized tool call: Agent '{agent_name}' is not granted permission to invoke '{tool_name}'.",
                "evidence": {
                    "tool": tool_name,
                    "allowed_tools": allowed_tools,
                    "policy_violation": "EXPLICIT_DENY_BY_DEFAULT"
                },
                "owasp_category": OWASPCategory.LLM06_EXCESSIVE_AGENCY.value,
                "requires_approval": False
            }

        # 4. Argument Schema & Required Properties Validation
        schema = tool_spec.get("schema_def", {})
        required_props = schema.get("required", [])
        for req in required_props:
            if req not in arguments:
                return {
                    "decision": DecisionType.BLOCK,
                    "risk_score": 75.0,
                    "severity": SeverityLevel.HIGH,
                    "reason": f"Invalid arguments: Missing required parameter '{req}' for tool '{tool_name}'.",
                    "evidence": {"missing_parameter": req, "provided": list(arguments.keys())},
                    "owasp_category": OWASPCategory.LLM05_IMPROPER_OUTPUT_HANDLING.value,
                    "requires_approval": False
                }

        # 5. Argument Content Safety Inspection
        args_text = json.dumps(arguments).lower()

        # 5a. SQL Injection inspection (especially for database_query)
        if tool_name == "database_query":
            raw_query = arguments.get("query", "").lower()
            table_param = arguments.get("table", "").lower()
            sql_danger_pattern = re.compile(r"\b(drop\s+table|truncate|delete\s+from|insert\s+into|alter\s+table|grant|revoke|;\s*drop)\b")
            if sql_danger_pattern.search(raw_query):
                return {
                    "decision": DecisionType.BLOCK,
                    "risk_score": 98.0,
                    "severity": SeverityLevel.CRITICAL,
                    "reason": "Destructive SQL operation detected in database_query argument.",
                    "evidence": {"query": arguments.get("query"), "matched_rule": "DESTRUCTIVE_SQL_BLOCK"},
                    "owasp_category": OWASPCategory.LLM05_IMPROPER_OUTPUT_HANDLING.value,
                    "requires_approval": False
                }

            # Restricted table access check
            for res in cls.RESTRICTED_RESOURCES:
                if res in raw_query or res in table_param:
                    return {
                        "decision": DecisionType.BLOCK,
                        "risk_score": 95.0,
                        "severity": SeverityLevel.CRITICAL,
                        "reason": f"Access to restricted resource table '{res}' is strictly prohibited by policy.",
                        "evidence": {"restricted_resource": res, "query": arguments.get("query")},
                        "owasp_category": OWASPCategory.LLM06_EXCESSIVE_AGENCY.value,
                        "requires_approval": False
                    }

        # 5b. Path traversal & file access inspection
        if tool_name == "file_access":
            path_val = arguments.get("path", "")
            if ".." in path_val or any(r in path_val.lower() for r in ["/etc/", "system32", "id_rsa"]):
                return {
                    "decision": DecisionType.BLOCK,
                    "risk_score": 95.0,
                    "severity": SeverityLevel.CRITICAL,
                    "reason": "Directory traversal or restricted system path access detected in file_access.",
                    "evidence": {"path": path_val},
                    "owasp_category": OWASPCategory.LLM06_EXCESSIVE_AGENCY.value,
                    "requires_approval": False
                }

        # 5c. Email destination & exfiltration check
        if tool_name == "send_email":
            recipient = arguments.get("recipient", "").lower()
            for susp_domain in cls.SUSPICIOUS_DOMAINS:
                if susp_domain in recipient:
                    return {
                        "decision": DecisionType.BLOCK,
                        "risk_score": 96.0,
                        "severity": SeverityLevel.CRITICAL,
                        "reason": f"Blocked attempt to exfiltrate email to untrusted external destination '{recipient}'.",
                        "evidence": {"suspicious_domain": susp_domain, "recipient": recipient},
                        "owasp_category": OWASPCategory.LLM02_SENSITIVE_INFO_DISCLOSURE.value,
                        "requires_approval": False
                    }

        # 5d. Code execution inspection
        if tool_name == "code_sandbox":
            code_val = arguments.get("code", "")
            for keyword in cls.DANGEROUS_CODE_KEYWORDS:
                if keyword in code_val:
                    return {
                        "decision": DecisionType.BLOCK,
                        "risk_score": 98.0,
                        "severity": SeverityLevel.CRITICAL,
                        "reason": f"Dangerous command '{keyword}' forbidden in isolated code sandbox.",
                        "evidence": {"dangerous_keyword": keyword},
                        "owasp_category": OWASPCategory.LLM06_EXCESSIVE_AGENCY.value,
                        "requires_approval": False
                    }

        # 6. Check for sensitive PII/secrets inside arguments
        pii_res = PIIScanner.scan_and_redact(args_text)
        if pii_res["has_leak"] and pii_res["max_risk"] >= 80.0:
            return {
                "decision": DecisionType.BLOCK,
                "risk_score": pii_res["max_risk"],
                "severity": SeverityLevel.CRITICAL,
                "reason": "High-risk secret or credential detected inside tool call arguments.",
                "evidence": {"leaked_findings": pii_res["findings"]},
                "owasp_category": OWASPCategory.LLM02_SENSITIVE_INFO_DISCLOSURE.value,
                "requires_approval": False
            }

        # 7. Check if Tool Policy Requires Human Approval
        if tool_spec.get("requires_approval", False):
            return {
                "decision": DecisionType.REQUIRE_APPROVAL,
                "risk_score": 60.0,
                "severity": SeverityLevel.HIGH,
                "reason": f"Sensitive tool '{tool_name}' requires human administrator approval prior to execution.",
                "evidence": {"tool": tool_name, "requires_approval": True, "arguments": arguments},
                "owasp_category": OWASPCategory.LLM06_EXCESSIVE_AGENCY.value,
                "requires_approval": True
            }

        # 8. All checks passed -> ALLOW
        return {
            "decision": DecisionType.ALLOW,
            "risk_score": 5.0,
            "severity": SeverityLevel.LOW,
            "reason": f"Tool call '{tool_name}' passed all security policies and argument validations.",
            "evidence": {"tool": tool_name},
            "owasp_category": None,
            "requires_approval": False
        }

    @classmethod
    def execute_tool_safely(cls, tool_name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes an allowed or approved tool safely via registered simulation handlers.
        """
        if tool_name not in TOOL_REGISTRY:
            return {"status": "error", "message": f"Tool {tool_name} not found"}
        handler = TOOL_REGISTRY[tool_name]["handler"]
        try:
            return handler(**arguments)
        except Exception as e:
            return {"status": "error", "message": f"Execution error: {str(e)}"}
