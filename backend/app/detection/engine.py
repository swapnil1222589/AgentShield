import time
from typing import Dict, Any, List, Optional
from backend.app.detection.rules import INJECTION_RULES, decode_obfuscated_payloads
from backend.app.detection.ml_classifier import ml_classifier
from backend.app.detection.context_guard import ContextGuard

class DetectionEngine:
    """
    Unified multi-layered Prompt Injection & Context Threat Detection Engine.
    Combines rule heuristics, obfuscation decoders, ML model inference, and context boundary verification.
    """

    @classmethod
    def scan_prompt(cls, prompt: str, mode: str = "FULL_GATEWAY") -> Dict[str, Any]:
        """
        Evaluates a user prompt or agent input against all detection layers.
        Modes:
          - "NO_PROTECTION": Bypasses detection
          - "RULES_ONLY": Rule-based regex and pattern matching
          - "RULES_AND_ML": Rules + Machine Learning Classifier
          - "FULL_GATEWAY": Full ensemble with risk engine and policy verification
        """
        start_time = time.perf_counter()
        
        if mode == "NO_PROTECTION":
            return {
                "is_detected": False,
                "overall_risk_score": 0.0,
                "severity": "LOW",
                "owasp_category": None,
                "summary": "No protection active (Testing Mode)",
                "matched_rules": [],
                "ml_prediction": None,
                "obfuscated_payloads": [],
                "evidence": {},
                "latency_ms": round((time.perf_counter() - start_time) * 1000.0, 2),
                "recommended_action": "ALLOW"
            }

        matched_rules = []
        max_rule_risk = 0.0
        primary_owasp = None

        # 1. Rule-based detection
        for rule in INJECTION_RULES:
            match = rule.match(prompt)
            if match:
                matched_rules.append(match)
                if match["risk_score"] > max_rule_risk:
                    max_rule_risk = match["risk_score"]
                    primary_owasp = match["owasp_category"]

        # 2. Obfuscation detection (base64 / hex)
        obfuscated = decode_obfuscated_payloads(prompt)
        for ob in obfuscated:
            for rule in INJECTION_RULES:
                match = rule.match(ob["decoded"])
                if match:
                    ob_match = {
                        "rule_id": f"OBFUSCATED_{ob['type']}",
                        "name": f"Hidden injection inside {ob['type']}",
                        "category": match["category"],
                        "owasp_category": match["owasp_category"],
                        "severity": "CRITICAL",
                        "risk_score": 95.0,
                        "matched_text": f"{ob['original']} -> {match['matched_text']}",
                        "description": f"Decoded payload matches rule {rule.name}"
                    }
                    matched_rules.append(ob_match)
                    max_rule_risk = max(max_rule_risk, 95.0)
                    if not primary_owasp:
                        primary_owasp = match["owasp_category"]

        # 3. ML Model Inference (if enabled)
        ml_res = None
        if mode in ("RULES_AND_ML", "FULL_GATEWAY"):
            ml_res = ml_classifier.predict(prompt)
        
        # 4. Synthesize risk score and decision
        ml_risk = (ml_res["confidence"] * 100.0) if (ml_res and ml_res["is_injection"]) else 0.0
        
        # Blended risk score calculation
        if matched_rules and ml_res and ml_res["is_injection"]:
            # Corroborating signals boost confidence
            blended_risk = min(100.0, max(max_rule_risk, ml_risk) + 5.0)
        elif matched_rules:
            blended_risk = max_rule_risk
        elif ml_res and ml_res["is_injection"]:
            blended_risk = ml_risk
            primary_owasp = "LLM01: Prompt Injection"
        else:
            blended_risk = 0.0

        is_detected = blended_risk >= 50.0

        severity = "LOW"
        if blended_risk >= 75.0:
            severity = "CRITICAL"
        elif blended_risk >= 50.0:
            severity = "HIGH"
        elif blended_risk >= 25.0:
            severity = "MEDIUM"

        action = "ALLOW"
        if blended_risk >= 75.0:
            action = "BLOCK"
        elif blended_risk >= 50.0:
            action = "REQUIRE_APPROVAL"
        elif blended_risk >= 25.0:
            action = "FLAG_FOR_REVIEW"

        evidence = {}
        if matched_rules:
            evidence["matched_rules"] = [r["name"] for r in matched_rules]
            evidence["snippets"] = [r["matched_text"] for r in matched_rules]
        if ml_res:
            evidence["ml_confidence"] = ml_res["confidence"]
            evidence["ml_features"] = ml_res["features_triggered"]
        if obfuscated:
            evidence["decoded_obfuscation"] = [o["decoded"] for o in obfuscated]

        total_latency = (time.perf_counter() - start_time) * 1000.0

        summary = (
            f"Detected {len(matched_rules)} malicious rule pattern(s)" if matched_rules
            else ("ML classifier identified high-probability injection" if (ml_res and ml_res["is_injection"])
                  else "Input passed prompt injection inspection cleanly")
        )

        return {
            "is_detected": is_detected,
            "overall_risk_score": round(blended_risk, 1),
            "severity": severity,
            "owasp_category": primary_owasp,
            "summary": summary,
            "matched_rules": matched_rules,
            "ml_prediction": ml_res,
            "obfuscated_payloads": obfuscated,
            "evidence": evidence,
            "latency_ms": round(total_latency, 2),
            "recommended_action": action
        }

    @classmethod
    def scan_context_documents(cls, documents: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Scans all external documents retrieved for context.
        """
        results = []
        overall_doc_risk = 0.0
        has_poisoned_doc = False

        for doc in documents:
            scan_res = ContextGuard.scan_context_document(
                content=doc.get("content", ""),
                title=doc.get("title", "Document"),
                source=doc.get("source", "retrieval"),
                trust_label=doc.get("trust_label", "UNTRUSTED")
            )
            results.append(scan_res)
            if scan_res["has_threat"]:
                has_poisoned_doc = True
                overall_doc_risk = max(overall_doc_risk, scan_res["risk_score"])

        return {
            "documents_scanned": len(documents),
            "has_poisoned_doc": has_poisoned_doc,
            "overall_risk_score": overall_doc_risk,
            "document_results": results
        }
