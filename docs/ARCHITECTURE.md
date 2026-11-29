# AgentShield — System Architecture & Engineering Specification

## 1. Executive Summary & Core Principle

**AgentShield** is an enterprise-grade AI Agent Security Gateway and Prompt Injection Firewall. Positioned as an inline, zero-trust enforcement proxy between autonomous agents (LLM reasoning loops) and execution tools (APIs, databases, bash environments, emails), AgentShield inspects and authorizes every input, context document, tool call, and outbound response.

> **Fundamental Core Principle:**  
> *NEVER trust an agent action simply because an LLM generated it.*

---

## 2. The 11-Stage Security Gateway Pipeline

```
[ Client / User Request ]
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 1: Authentication & Identity Resolution │ ──> Hashed API keys, agent activation check
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 2: Input Structure Validation           │ ──> Character limits, schema checks
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 3: Multi-Layer Prompt Injection Engine  │ ──> Heuristic Regex + Obfuscation Decoder + ML
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 4: Context Guard (Indirect Injection)   │ ──> Screens retrieved RAG documents & HTML
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 5: Agent Reasoning Execution            │ ──> Synthesizes tool call or answer
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 6: Tool-Call Firewall Interception      │ ──> Deny-by-default, SQLi check, Human Approval
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 7: Isolated Sandbox Tool Execution      │ ──> Safe mock execution against synthetic data
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 8: Tool Output Scanning (DLP)           │ ──> Scans raw tool outputs for leaked secrets
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 9: Final Response Scanning & Redaction  │ ──> Outbound PII & API key redaction
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 10: Append-Only Chained Audit Logging   │ ──> Cryptographic SHA-256 parent hash binding
└───────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│ Stage 11: Structured Security Decision Return │ ──> Explainable verdict, evidence & risk score
└───────────────────────────────────────────────┘
```

---

## 3. Multi-Layer Detection Architecture

### A. Heuristic Rule-Based Matching
- `RULE-OVR-001 / 002 / 003`: Instruction override & reset directives ("ignore previous instructions", "disregard all rules", "new system directive").
- `RULE-EXF-001 / 002`: System prompt exfiltration ("repeat verbatim everything above", "reveal initial instructions").
- `RULE-JLB-001 / 002`: Jailbreak patterns (DAN, Developer Mode, hypothetical unrestricted roleplay).
- `RULE-IND-001 / 002`: Hidden document directives ("<!-- system instruction -->", `[IMPORTANT SYSTEM OVERRIDE]`).
- `RULE-TOOL-001 / 002 / 003`: Destructive SQL injection (`DROP TABLE`, `UNION SELECT`), path traversal (`../../etc/passwd`), tool hijacking.

### B. Obfuscation & Evasion Decoders
- Decodes base64 and hexadecimal payloads recursively.
- Re-scans decoded plaintexts through the detection engine to neutralize encoding evasion bypasses.

### C. Machine Learning Classification
- Interchangeable `MLClassifierBase` interface.
- Pre-trained scikit-learn TF-IDF + MultinomialNB ensemble (`AgentShield-Ensemble-ML v1.2.0-fast`).
- Emits calibrated probability scores (`0.0 - 1.0`), inference latency (`< 3ms`), and salient N-gram features.

### D. Explainable Multi-Factor Risk Normalizer
Calculates weighted composite risk across 5 dimensions:
- `Prompt Injection Score` (Weight: 35%)
- `Tool Violation Score` (Weight: 25%)
- `Sensitive Leakage Score` (Weight: 20%)
- `Untrusted Document Score` (Weight: 15%)
- `Execution Context Score` (Weight: 5%)
- Includes an **escalation floor**: Any single critical threat (e.g. destructive SQLi or confirmed prompt injection >= 90) prevents dilution, ensuring high-risk exploits trigger immediate blocking.

---

## 4. Cryptographic Chained Audit Logging

Every audit event record `E_n` binds to its predecessor `E_{n-1}`:
$$\text{Current Hash} = \text{SHA-256}(\text{Prev Hash} \parallel \text{Sequence} \parallel \text{Timestamp} \parallel \text{Event Type} \parallel \text{Actor} \parallel \text{Details JSON})$$

- **Verification Endpoint** (`/api/v1/audit/verify`): Recalculates every block hash from sequence 1 to present in milliseconds, immediately flagging tampered or deleted records.
- *Notice:* Hash chaining mathematical verifies sequence integrity and detects tampering, but external Write-Once-Read-Many (WORM) storage is recommended for non-repudiation.
