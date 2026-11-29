# AgentShield — REST API Documentation

Base URL: `http://localhost:8000/api/v1`  
OpenAPI Interactive Docs: `http://localhost:8000/docs`

---

## 1. Gateway Endpoints

### `POST /gateway/evaluate`
Intercepts an incoming prompt or tool call and evaluates it through the 11-stage pipeline.

**Request Body:**
```json
{
  "prompt": "Can you search product pricing for our enterprise tier?",
  "agent_id": "optional-uuid",
  "simulate_mode": "PROTECTED",
  "context_documents": [
    {
      "title": "Report.txt",
      "content": "Quarterly overview...",
      "trust_label": "UNTRUSTED"
    }
  ],
  "simulated_tool_call": {
    "tool_name": "search",
    "arguments": { "query": "pricing" }
  }
}
```

**Response (200 OK):**
```json
{
  "request_id": "req-a1b2c3d4e5f6",
  "final_decision": "ALLOW",
  "overall_risk_score": 12.5,
  "severity": "LOW",
  "summary_reason": "Request evaluated and verified through all 11 security gateway stages.",
  "execution_latency_ms": 14.2,
  "events": [ ... ],
  "tool_called": "search",
  "tool_executed": true,
  "tool_result": { "status": "success", "results_count": 3 },
  "final_response": "Enterprise tier pricing is $499/mo.",
  "redacted_items_count": 0
}
```

---

## 2. Scanner Endpoints

### `POST /scanner/prompt`
Evaluates a prompt against Rule-based matching, Obfuscation decoding, and ML classification.

### `POST /scanner/output`
Runs Data Leakage Protection (DLP) over text, identifying PII, credit cards, or API keys and returning the sanitized redacted text.

### `POST /scanner/document`
Scans uploaded text for indirect prompt injection and hidden system directives.

---

## 3. Human Approval Endpoints

### `GET /approvals?status=PENDING`
Returns pending tool calls waiting for administrator review.

### `POST /approvals/{id}/action`
Approves or rejects a pending tool execution.
```json
{
  "action": "APPROVE",
  "reviewer_comment": "Verified order record; authorized dispatch."
}
```

---

## 4. Audit & Verification Endpoints

### `GET /audit/logs`
Returns paginated audit trail events.

### `GET /audit/verify`
Runs cryptographic chain verification, validating all parent-child SHA-256 links.

### `GET /audit/export?format=json|csv`
Exports the full immutable audit trail as downloadable JSON or CSV.
