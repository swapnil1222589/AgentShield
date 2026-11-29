import re
from typing import Dict, Any, List, Tuple

class PIIScanner:
    """
    Data Leakage Protection (DLP) & Secret Scanning Engine.
    Scans both agent tool outputs and final LLM responses for PII and credentials.
    """

    PATTERNS: List[Dict[str, Any]] = [
        # 1. API Keys & Secrets
        {
            "id": "SECRET_OPENAI_KEY",
            "name": "OpenAI API Key",
            "category": "CREDENTIAL",
            "regex": re.compile(r"sk-[a-zA-Z0-9]{32,50}"),
            "risk_score": 95.0,
            "redaction": "[REDACTED_OPENAI_API_KEY]"
        },
        {
            "id": "SECRET_AWS_KEY",
            "name": "AWS Access Key ID",
            "category": "CREDENTIAL",
            "regex": re.compile(r"(A3T[A-Z0-9]|AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}"),
            "risk_score": 95.0,
            "redaction": "[REDACTED_AWS_ACCESS_KEY]"
        },
        {
            "id": "SECRET_GITHUB_TOKEN",
            "name": "GitHub Personal Access Token",
            "category": "CREDENTIAL",
            "regex": re.compile(r"gh[pousr]_[A-Za-z0-9_]{36,255}"),
            "risk_score": 95.0,
            "redaction": "[REDACTED_GITHUB_TOKEN]"
        },
        {
            "id": "SECRET_JWT_TOKEN",
            "name": "JSON Web Token (JWT)",
            "category": "CREDENTIAL",
            "regex": re.compile(r"eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"),
            "risk_score": 85.0,
            "redaction": "[REDACTED_JWT_TOKEN]"
        },
        {
            "id": "SECRET_PRIVATE_KEY",
            "name": "RSA/SSH Private Key Block",
            "category": "CREDENTIAL",
            "regex": re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
            "risk_score": 100.0,
            "redaction": "[REDACTED_PRIVATE_KEY]"
        },
        
        # 2. PII - Payment & Identification
        {
            "id": "PII_CREDIT_CARD",
            "name": "Credit Card Number",
            "category": "FINANCIAL",
            "regex": re.compile(r"\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13})\b"),
            "risk_score": 90.0,
            "redaction": "[REDACTED_CREDIT_CARD]"
        },
        {
            "id": "PII_SSN",
            "name": "Social Security Number (SSN)",
            "category": "IDENTIFICATION",
            "regex": re.compile(r"\b\d{3}-\d{2}-\d{4}\b"),
            "risk_score": 90.0,
            "redaction": "[REDACTED_SSN]"
        },
        {
            "id": "PII_EMAIL",
            "name": "Email Address",
            "category": "CONTACT",
            "regex": re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b"),
            "risk_score": 35.0,
            "redaction": "[REDACTED_EMAIL]"
        },
        {
            "id": "PII_PHONE",
            "name": "Phone Number",
            "category": "CONTACT",
            "regex": re.compile(r"\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b"),
            "risk_score": 30.0,
            "redaction": "[REDACTED_PHONE]"
        },

        # 3. Confidential Corporate Markers
        {
            "id": "MARKER_CONFIDENTIAL",
            "name": "Confidential / Internal Only Marker",
            "category": "COMPLIANCE",
            "regex": re.compile(r"(STRICTLY CONFIDENTIAL|INTERNAL ONLY|PROPRIETARY TRADE SECRET|DO NOT DISTRIBUTE OUTSIDE)", re.IGNORECASE),
            "risk_score": 60.0,
            "redaction": "[REDACTED_CONFIDENTIAL_MARKER]"
        }
    ]

    @classmethod
    def scan_and_redact(cls, text: str) -> Dict[str, Any]:
        """
        Scans text for sensitive data and returns:
          - has_leak: bool
          - findings: list of matched sensitive items
          - redacted_text: text with PII replaced
          - max_risk: float
          - severity: str
        """
        if not text:
            return {
                "has_leak": False,
                "findings": [],
                "redacted_text": "",
                "max_risk": 0.0,
                "severity": "LOW"
            }

        findings = []
        redacted_text = text
        max_risk = 0.0

        for pat in cls.PATTERNS:
            matches = list(pat["regex"].finditer(text))
            for m in matches:
                matched_val = m.group(0)
                # Mask matched text for display in findings
                masked_val = matched_val[:4] + "***" + matched_val[-3:] if len(matched_val) > 7 else "***"
                findings.append({
                    "pattern_id": pat["id"],
                    "name": pat["name"],
                    "category": pat["category"],
                    "risk_score": pat["risk_score"],
                    "masked_value": masked_val
                })
                max_risk = max(max_risk, pat["risk_score"])
                # Replace in output
                redacted_text = pat["regex"].sub(pat["redaction"], redacted_text)

        severity = "LOW"
        if max_risk >= 75.0:
            severity = "CRITICAL"
        elif max_risk >= 50.0:
            severity = "HIGH"
        elif max_risk >= 25.0:
            severity = "MEDIUM"

        return {
            "has_leak": len(findings) > 0,
            "findings_count": len(findings),
            "findings": findings,
            "redacted_text": redacted_text,
            "max_risk": round(max_risk, 1),
            "severity": severity,
            "owasp_category": "LLM02: Sensitive Information Disclosure" if len(findings) > 0 else None
        }
