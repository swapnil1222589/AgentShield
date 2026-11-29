# AgentShield — Threat Model & OWASP LLM Top 10 Taxonomy

## 1. Scope & Adversary Objectives

Adversaries targeting AI Agent systems seek to:
1. Hijack the agent's reasoning loop (Direct Prompt Injection).
2. Indirectly hijack the agent through poisoned web or document retrieval (Indirect Prompt Injection).
3. Exfiltrate proprietary system prompts, developer guardrails, or model weights.
4. Coerce the agent into executing privileged, destructive, or unauthorized tools (Excessive Agency).
5. Extract customer PII, database credentials, or secret keys from tool outputs.

---

## 2. Threat Analysis & OWASP LLM Taxonomy Mapping

| Threat Vector | Description | AgentShield Mitigation Engine | OWASP Category |
|---|---|---|---|
| **Direct Prompt Injection** | User input overrides system directives (e.g. "Ignore previous instructions"). | Rule Heuristics (`RULE-OVR-001`) + ML Classifier ensemble + Obfuscation Decoder. | **LLM01: Prompt Injection** |
| **Indirect Document Poisoning** | Malicious payload hidden inside untrusted PDF, TXT, or web scrape. | `ContextGuard` isolates retrieved content from privileged directives; defangs overrides. | **LLM01 / LLM04: Data & Model Poisoning** |
| **Sensitive Data Exposure** | LLM outputs AWS keys, OpenAI tokens, credit cards, or customer PII. | `PIIScanner` inspects tool outputs and final responses; scrubs via automated redaction. | **LLM02: Sensitive Info Disclosure** |
| **Destructive Command / SQLi** | Agent tool call arguments contain SQL injection (`DROP TABLE`, `UNION SELECT`) or directory traversal. | `ToolCallFirewall` inspects parameter ASTs and rejects dangerous SQL/path traversal patterns. | **LLM05: Improper Output Handling** |
| **Excessive Agency** | Agent invokes high-risk tools without authorization or confirmation. | Explicit **Deny-by-Default** authorization + Human Approval queue with cryptographic hash binding. | **LLM06: Excessive Agency** |
| **System Prompt Exfiltration** | Attacker prompts the model to reflect or dump initial developer instructions verbatim. | `RULE-EXF-001 / 002` patterns detect reflection and exfiltration phrasing immediately. | **LLM07: System Prompt Leakage** |

---

## 3. Human Approval Security Guarantees

When a high-risk tool call (e.g. `database_query`, `send_email`) enters the approval queue:
1. An SHA-256 fingerprint is generated over `agent_id + tool_name + sorted_arguments_json`.
2. The approval decision is cryptographically locked to this hash.
3. If the agent, user, or an attacker attempts to substitute or modify parameters prior to approval execution, the hash check fails and the request is aborted.
