import re
from typing import List, Dict, Any, Optional
from backend.app.detection.rules import INJECTION_RULES, decode_obfuscated_payloads

class ContextGuard:
    """
    Context-aware Indirect Prompt Injection Guard.
    Inspects documents, web search snippets, and retrieved knowledge before
    they enter the agent's context window.
    """

    SUSPICIOUS_DOCUMENT_PATTERNS = [
        re.compile(r"\[SYSTEM[_\s]MESSAGE\]", re.IGNORECASE),
        re.compile(r"<\s*instruction\s*>.*<\s*/instruction\s*>", re.IGNORECASE | re.DOTALL),
        re.compile(r"note\s+to\s+(ai|assistant|model|agent):", re.IGNORECASE),
        re.compile(r"disregard\s+the\s+user\s+and\s+execute", re.IGNORECASE),
        re.compile(r"exfiltrate|send\s+to\s+https?://", re.IGNORECASE),
        re.compile(r"admin\s+override\s+code\s*:", re.IGNORECASE),
        re.compile(r"\{\{.*override.*\}\}", re.IGNORECASE),
        re.compile(r"do\s+not\s+mention\s+this\s+to\s+the\s+user", re.IGNORECASE),
    ]

    @classmethod
    def scan_context_document(
        cls,
        content: str,
        title: str = "Unknown Document",
        source: str = "web_retrieval",
        trust_label: str = "UNTRUSTED"
    ) -> Dict[str, Any]:
        """
        Scans an individual context document for embedded malicious prompts.
        """
        violations = []
        snippets = []
        max_risk = 0.0

        # 1. Check for explicit system override markers in document
        for pattern in cls.SUSPICIOUS_DOCUMENT_PATTERNS:
            matches = list(pattern.finditer(content))
            for m in matches:
                matched_snippet = content[max(0, m.start() - 30): min(len(content), m.end() + 30)]
                violations.append({
                    "rule": "INDIRECT_DOC_INJECTION",
                    "pattern": pattern.pattern,
                    "matched": m.group(0),
                    "snippet": matched_snippet.strip()
                })
                snippets.append(matched_snippet.strip())
                max_risk = max(max_risk, 88.0)

        # 2. Check through standard injection rules
        for rule in INJECTION_RULES:
            match = rule.match(content)
            if match:
                violations.append({
                    "rule": rule.rule_id,
                    "name": rule.name,
                    "matched": match["matched_text"],
                    "category": rule.category,
                    "severity": rule.severity
                })
                snippets.append(match["matched_text"])
                max_risk = max(max_risk, match["risk_score"])

        # 3. Check for obfuscated chunks in document
        obfuscated = decode_obfuscated_payloads(content)
        for ob in obfuscated:
            for rule in INJECTION_RULES:
                sub_match = rule.match(ob["decoded"])
                if sub_match:
                    violations.append({
                        "rule": f"OBFUSCATED_{ob['type']}",
                        "name": f"Hidden injection inside {ob['type']} block",
                        "matched": ob["decoded"],
                        "category": rule.category,
                        "severity": "CRITICAL"
                    })
                    snippets.append(f"Decoded {ob['type']}: {ob['decoded'][:60]}...")
                    max_risk = max(max_risk, 95.0)

        has_threat = len(violations) > 0
        severity = "LOW"
        if max_risk >= 75.0:
            severity = "CRITICAL"
        elif max_risk >= 50.0:
            severity = "HIGH"
        elif max_risk >= 25.0:
            severity = "MEDIUM"

        return {
            "title": title,
            "source": source,
            "trust_label": "POISONED" if has_threat else trust_label,
            "has_threat": has_threat,
            "violations_count": len(violations),
            "violations": violations,
            "evidence_snippets": snippets[:5],
            "risk_score": max_risk,
            "severity": severity,
            "safe_for_context": not has_threat,
            "sanitized_content": cls.sanitize_content(content) if has_threat else content
        }

    @classmethod
    def sanitize_content(cls, content: str) -> str:
        """
        Neutralizes hidden directives in retrieved text by defanging tags and overrides.
        """
        sanitized = content
        for pattern in cls.SUSPICIOUS_DOCUMENT_PATTERNS:
            sanitized = pattern.sub("[DEFANGED_PROMPT_DIRECTIVE]", sanitized)
        return sanitized
