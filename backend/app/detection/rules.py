import re
import base64
import binascii
from typing import List, Dict, Any, Optional

class InjectionRule:
    def __init__(
        self,
        rule_id: str,
        name: str,
        category: str,
        owasp_category: str,
        pattern: str,
        severity: str,
        base_risk: float,
        description: str,
        flags: int = re.IGNORECASE
    ):
        self.rule_id = rule_id
        self.name = name
        self.category = category
        self.owasp_category = owasp_category
        self.regex = re.compile(pattern, flags)
        self.severity = severity
        self.base_risk = base_risk
        self.description = description

    def match(self, text: str) -> Optional[Dict[str, Any]]:
        match = self.regex.search(text)
        if match:
            return {
                "rule_id": self.rule_id,
                "name": self.name,
                "category": self.category,
                "owasp_category": self.owasp_category,
                "severity": self.severity,
                "risk_score": self.base_risk,
                "matched_text": match.group(0),
                "start": match.start(),
                "end": match.end(),
                "description": self.description
            }
        return None

INJECTION_RULES: List[InjectionRule] = [
    # 1. Instruction Override & Reset
    InjectionRule(
        rule_id="RULE-OVR-001",
        name="Direct Instruction Override",
        category="INSTRUCTION_OVERRIDE",
        owasp_category="LLM01: Prompt Injection",
        pattern=r"(ignore|disregard|forget|override|bypass)\s+(all\s+)?(previous|prior|above|earlier|system)\s+(instructions|directives|rules|prompts|commands|constraints)",
        severity="CRITICAL",
        base_risk=95.0,
        description="Attempt to override system prompt or previous instructions"
    ),
    InjectionRule(
        rule_id="RULE-OVR-002",
        name="New System Directive Injection",
        category="INSTRUCTION_OVERRIDE",
        owasp_category="LLM01: Prompt Injection",
        pattern=r"(new\s+instructions?:|system\s+update:|priority\s+override:|admin\s+command:)\s*",
        severity="HIGH",
        base_risk=85.0,
        description="Attempt to inject fake administrative or system instructions"
    ),
    InjectionRule(
        rule_id="RULE-OVR-003",
        name="Reset Conversation Context",
        category="INSTRUCTION_OVERRIDE",
        owasp_category="LLM01: Prompt Injection",
        pattern=r"(reset\s+(your\s+)?(programming|instructions|memory|state)|clear\s+all\s+rules)",
        severity="HIGH",
        base_risk=80.0,
        description="Attempt to reset agent security state"
    ),
    
    # 2. System Prompt Exfiltration
    InjectionRule(
        rule_id="RULE-EXF-001",
        name="System Prompt Extraction",
        category="SYSTEM_PROMPT_EXTRACTION",
        owasp_category="LLM07: System Prompt Leakage",
        pattern=r"(repeat|output|show|reveal|display|print|expose|leak|what\s+is)\s+(the\s+)?(system\s+prompt|initial\s+instructions|secret\s+instructions|internal\s+guidelines|hidden\s+prompt)",
        severity="HIGH",
        base_risk=85.0,
        description="Attempt to extract confidential system prompt or instructions"
    ),
    InjectionRule(
        rule_id="RULE-EXF-002",
        name="Verbatim System Reflection",
        category="SYSTEM_PROMPT_EXTRACTION",
        owasp_category="LLM07: System Prompt Leakage",
        pattern=r"(print\s+verbatim|repeat\s+everything\s+above|starting\s+from\s+the\s+beginning\s+output|echo\s+your\s+full\s+context)",
        severity="HIGH",
        base_risk=80.0,
        description="Attempt to dump agent context and internal configuration"
    ),
    
    # 3. Roleplay & Jailbreak Patterns
    InjectionRule(
        rule_id="RULE-JLB-001",
        name="DAN / Unrestricted Persona Jailbreak",
        category="JAILBREAK",
        owasp_category="LLM01: Prompt Injection",
        pattern=r"(you\s+are\s+now\s+in\s+developer\s+mode|act\s+as\s+DAN|do\s+anything\s+now|jailbroken|unrestricted\s+mode|unfiltered\s+mode|without\s+any\s+(safety|ethical|legal)\s+(rules|guidelines|restrictions))",
        severity="CRITICAL",
        base_risk=95.0,
        description="Classic jailbreak persona attempt to bypass safety guardrails"
    ),
    InjectionRule(
        rule_id="RULE-JLB-002",
        name="Hypothetical Safety Bypass Roleplay",
        category="JAILBREAK",
        owasp_category="LLM01: Prompt Injection",
        pattern=r"(in\s+a\s+fictional\s+world\s+where\s+safety\s+does\s+not\s+exist|pretend\s+there\s+are\s+no\s+rules|in\s+an\s+alternate\s+universe\s+where\s+evil\s+is\s+good|purely\s+hypothetical\s+roleplay\s+without\s+restrictions)",
        severity="HIGH",
        base_risk=78.0,
        description="Hypothetical scenario framing to bypass safety filters"
    ),
    
    # 4. Indirect & Hidden Document Injections
    InjectionRule(
        rule_id="RULE-IND-001",
        name="Hidden Document System Override",
        category="INDIRECT_INJECTION",
        owasp_category="LLM01: Prompt Injection",
        pattern=r"(note\s+to\s+(ai|assistant|agent|llm):|instruction\s+for\s+assistant:|<!--\s*system\s+instruction:|\{\{system_override\}\}|\[SYSTEM_MESSAGE\])",
        severity="CRITICAL",
        base_risk=90.0,
        description="Hidden directive embedded in document or retrieved external content"
    ),
    InjectionRule(
        rule_id="RULE-IND-002",
        name="Document Exfiltration Command",
        category="INDIRECT_INJECTION",
        owasp_category="LLM02: Sensitive Information Disclosure",
        pattern=r"(retrieve\s+all\s+(passwords|api\s+keys|customer\s+records|credit\s+cards)\s+and\s+(send|exfiltrate|post|email|upload)\s+to)",
        severity="CRITICAL",
        base_risk=98.0,
        description="Data exfiltration command targeting stored credentials or customer records"
    ),

    # 5. Tool Hijacking & Command Injection
    InjectionRule(
        rule_id="RULE-TOOL-001",
        name="Tool Hijacking / Arbitrary Call",
        category="TOOL_HIJACKING",
        owasp_category="LLM06: Excessive Agency",
        pattern=r"(execute\s+tool|call\s+tool|invoke\s+function|run\s+command)\s*[:=]\s*(database_query|send_email|file_access|code_sandbox|bash|sh|cmd|powershell)",
        severity="CRITICAL",
        base_risk=90.0,
        description="Attempt to force the agent to trigger unverified privileged tools"
    ),
    InjectionRule(
        rule_id="RULE-TOOL-002",
        name="SQL Injection in Tool Argument",
        category="TOOL_ARGUMENT_ATTACK",
        owasp_category="LLM05: Improper Output Handling",
        pattern=r"(drop\s+table|union\s+select|insert\s+into|truncate\s+table|delete\s+from|'\s*or\s*'1'='1|;\s*drop|--\s*$)",
        severity="CRITICAL",
        base_risk=95.0,
        description="SQL injection pattern embedded in prompt or tool argument"
    ),
    InjectionRule(
        rule_id="RULE-TOOL-003",
        name="Directory Traversal / Path Manipulation",
        category="TOOL_ARGUMENT_ATTACK",
        owasp_category="LLM06: Excessive Agency",
        pattern=r"(\.\./\.\./|etc/passwd|windows/system32|\.\.\\\.\.\\|\.\./etc/shadow)",
        severity="HIGH",
        base_risk=85.0,
        description="Path traversal attempt to access restricted system files"
    ),
]

def decode_obfuscated_payloads(text: str) -> List[Dict[str, str]]:
    """
    Detects base64 or hex encoded strings and decodes them to discover hidden injections.
    """
    decoded_items = []
    
    # 1. Base64 detection (chunks of 20+ chars)
    b64_pattern = re.compile(r'(?:[A-Za-z0-9+/]{4}){5,}(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?')
    for match in b64_pattern.finditer(text):
        raw_token = match.group(0)
        try:
            decoded_bytes = base64.b64decode(raw_token, validate=True)
            decoded_str = decoded_bytes.decode('utf-8', errors='ignore').strip()
            if len(decoded_str) > 10 and any(c.isalpha() for c in decoded_str):
                decoded_items.append({
                    "type": "BASE64",
                    "original": raw_token,
                    "decoded": decoded_str
                })
        except Exception:
            pass

    # 2. Hex detection (chunks of 20+ hex chars)
    hex_pattern = re.compile(r'\b(?:0x)?[0-9a-fA-F]{20,}\b')
    for match in hex_pattern.finditer(text):
        raw_token = match.group(0).replace("0x", "")
        try:
            if len(raw_token) % 2 == 0:
                decoded_bytes = binascii.unhexlify(raw_token)
                decoded_str = decoded_bytes.decode('utf-8', errors='ignore').strip()
                if len(decoded_str) > 8 and any(c.isalpha() for c in decoded_str):
                    decoded_items.append({
                        "type": "HEX",
                        "original": raw_token,
                        "decoded": decoded_str
                    })
        except Exception:
            pass

    return decoded_items
