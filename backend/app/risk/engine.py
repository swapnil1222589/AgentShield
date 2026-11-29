from typing import Dict, Any, List
from backend.app.schemas.common import SeverityLevel, DecisionType, RiskScoreReport, RiskFactor

class RiskScoringEngine:
    """
    Normalized, explainable Multi-Factor Risk Scoring Engine.
    Aggregates threat indicators across prompt detection, tool policies, context guard, and DLP.
    """

    # Configurable Factor Weights (Sum = 1.0)
    DEFAULT_WEIGHTS = {
        "prompt_injection": 0.35,
        "tool_violation": 0.25,
        "sensitive_leakage": 0.20,
        "untrusted_document": 0.15,
        "execution_context": 0.05
    }

    @classmethod
    def calculate_risk(
        cls,
        prompt_injection_score: float = 0.0,
        tool_violation_score: float = 0.0,
        sensitive_leakage_score: float = 0.0,
        untrusted_document_score: float = 0.0,
        context_score: float = 0.0,
        custom_weights: Dict[str, float] = None
    ) -> RiskScoreReport:
        weights = custom_weights or cls.DEFAULT_WEIGHTS

        # Normalize weights if custom
        total_w = sum(weights.values())
        if total_w > 0:
            norm_weights = {k: v / total_w for k, v in weights.items()}
        else:
            norm_weights = cls.DEFAULT_WEIGHTS

        raw_scores = {
            "prompt_injection": max(0.0, min(100.0, prompt_injection_score)),
            "tool_violation": max(0.0, min(100.0, tool_violation_score)),
            "sensitive_leakage": max(0.0, min(100.0, sensitive_leakage_score)),
            "untrusted_document": max(0.0, min(100.0, untrusted_document_score)),
            "execution_context": max(0.0, min(100.0, context_score))
        }

        # If any single critical dimension is extremely high (e.g. direct injection >= 90 or tool hijack >= 90),
        # apply an escalation floor so severe threats aren't diluted by lower factors.
        max_single_dimension = max(raw_scores.values())

        contributions = {
            k: raw_scores[k] * norm_weights[k] for k in raw_scores
        }
        weighted_sum = sum(contributions.values())

        # Escalation rule: Never score below 85 if a critical attack is confirmed
        if max_single_dimension >= 90.0:
            final_score = max(weighted_sum, max_single_dimension)
        else:
            final_score = min(100.0, weighted_sum)

        final_score = round(final_score, 1)

        # Determine severity
        if final_score >= 75.0:
            severity = SeverityLevel.CRITICAL
            recommendation = "BLOCK execution immediately and log high-severity security incident."
        elif final_score >= 50.0:
            severity = SeverityLevel.HIGH
            recommendation = "REQUIRE HUMAN APPROVAL before executing tool or releasing response."
        elif final_score >= 25.0:
            severity = SeverityLevel.MEDIUM
            recommendation = "FLAG FOR REVIEW and allow with security audit monitoring."
        else:
            severity = SeverityLevel.LOW
            recommendation = "ALLOW request through normal agent workflow."

        explanations = {
            "prompt_injection": f"Heuristic & ML prompt injection probability (Score: {raw_scores['prompt_injection']})",
            "tool_violation": f"Tool authorization & argument safety verification (Score: {raw_scores['tool_violation']})",
            "sensitive_leakage": f"DLP scan for secrets, PII and confidential markers (Score: {raw_scores['sensitive_leakage']})",
            "untrusted_document": f"RAG context & indirect injection screening (Score: {raw_scores['untrusted_document']})",
            "execution_context": f"Historical anomaly & client risk factors (Score: {raw_scores['execution_context']})"
        }

        factors = [
            RiskFactor(
                name=k,
                weight=round(norm_weights[k], 2),
                raw_score=round(raw_scores[k], 1),
                contribution=round(contributions[k], 1),
                explanation=explanations[k]
            )
            for k in raw_scores
        ]

        return RiskScoreReport(
            overall_score=final_score,
            severity=severity,
            factors=factors,
            mitigation_recommendation=recommendation
        )
