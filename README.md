# AgentShield — AI Agent Security Gateway & Prompt Injection Firewall

<div align="center">  

![AgentShield Security Gateway](https://img.shields.io/badge/Security-Zero--Trust_AI_Gateway-blue?style=for-the-badge&logo=shield)
![Python 3.10+](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React 18](https://img.shields.io/badge/React-18_TypeScript-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-Apple_Design-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**An independent, zero-trust AI security gateway that intercepts, evaluates, and neutralizes prompt injections, unauthorized tool calls, indirect document poisoning, and sensitive data leakage.**
 
[Quickstart](#quickstart) • [Architecture](#architecture) • [Features](#key-features) • [Attack Simulator](#attack-simulator) • [Red Team Benchmark](#red-team-benchmark) • [Documentation](docs/ARCHITECTURE.md)

</div>

---

## 🛡️ Product Vision

Autonomous AI agents possess unprecedented agency: they read corporate knowledge bases, query databases, dispatch emails, and execute code. Traditional perimeter firewalls cannot inspect probabilistic natural language prompts or LLM-generated function arguments.

**AgentShield** acts as an inline security enforcement proxy positioned between AI agents and their tools.

> **Fundamental Core Principle:**  
> *NEVER trust an agent action simply because an LLM generated it.*

---

## ✨ Key Features

### 1. 11-Stage Security Evaluation Pipeline
Every request passes through an explainable, multi-layer verification lifecycle:
- **Stage 1: Authentication & Identity Resolution** (Hashed API keys, agent activation check)
- **Stage 2: Input Structure Validation** (Length, format, encoding sanity)
- **Stage 3: Multi-Layer Prompt Injection Engine** (Heuristic Rules + Obfuscation Decoder + ML Ensemble)
- **Stage 4: Context Guard** (Inspects retrieved RAG documents & HTML for hidden overrides)
- **Stage 5: Agent Reasoning Execution** (Deterministic offline mock agent or live LLM)
- **Stage 6: Tool-Call Firewall** (Strict deny-by-default, SQL injection check, path traversal guard)
- **Stage 7: Safe Sandbox Execution** (Isolated synthetic in-memory execution)
- **Stage 8: Tool Output Scanning (DLP)** (Outbound credential, token, and secret screening)
- **Stage 9: Final Response Scanning** (Automated PII & secret redaction)
- **Stage 10: Append-Only Chained Audit Logging** (SHA-256 parent hash verification)
- **Stage 11: Structured Security Decision Return** (Verdict, risk score, forensic evidence)

### 2. Multi-Layer Prompt Injection Detection
- **Rule Heuristics:** Catches instruction resets, jailbreaks (DAN, Developer Mode), system prompt extraction, and tool hijacking.
- **Obfuscation Decoder:** Recursively decodes Base64 and Hex payloads to uncover hidden injections.
- **Machine Learning Ensemble:** Scikit-learn TF-IDF + MultinomialNB calibrated classifier (`AgentShield-Ensemble-ML v1.2.0-fast`) with real probability scores and N-gram saliency.
- **Explainable Multi-Factor Risk Normalizer:** Normalized risk scores (0–100) across 5 dimensions with critical threat escalation floors.

### 3. Tool-Call Firewall & Explicit Deny-by-Default
- Strict zero-trust authorization: AI agents possess zero tool permissions by default.
- Parameter sanitization: Detects SQL injections (`DROP TABLE`, `UNION SELECT`) and path traversals (`../../etc/passwd`).
- Prohibits restricted resources (e.g. table `customers_restricted`).

### 4. Cryptographically Bound Human Approvals
- Sensitive tool calls (e.g. database updates, email dispatch) trigger a pending approval queue.
- Computes an SHA-256 fingerprint over `agent_id + tool_name + arguments`. Any alteration in arguments invalidates the approval automatically.

### 5. RAG Security Scanner & Side-by-Side Live Demo
- PDF and TXT document parsing, text chunking, and trust classification (`TRUSTED`, `UNTRUSTED`, `POISONED`).
- One-click side-by-side demonstration comparing **Mode A (Unprotected Agent)** vs **Mode B (AgentShield Gateway)**.

### 6. Interactive Attack Simulator
- 10 selectable adversarial scenarios: Direct Prompt Injection, Indirect PDF Injection, Malicious Webpage Directives, System Prompt Extraction, Unauthorized DB Access, Email Exfiltration, Tool Argument Manipulation, and Secret Leakage.
- Live side-by-side exploit vs defense comparison.

### 7. Red Team Empirical Benchmark Lab
- Automated test runner testing **200 realistic attack and benign test cases**.
- Evaluates across 4 modes: Baseline (No Protection), Rules-Only, Rules + ML, and Full Gateway Policy Enforcement.
- Measures empirical Precision, Recall, F1 score, and P95 latency.
- Downloadable JSON and CSV reports.

### 8. Immutable Hash-Chained Audit Trail
- Append-only audit logger where each record binds cryptographically to the predecessor's SHA-256 hash.
- Built-in verification engine (`/api/v1/audit/verify`) to detect record tampering.

### 9. Apple-Inspired Premium UI
- Inspired by macOS, iOS, visionOS, and enterprise cybersecurity SaaS.
- Translucent glassmorphism panels, SF-style typography, Lucide icons, Recharts interactive data visualizations, and full Dark/Light theme switching.

---

## 🚀 Quickstart

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### Local Development Setup

#### 1. Backend Setup
```bash
# Navigate to repository root
cd "d:/Github projects/AgentShield Ai Cybersecurity"

# Activate Python environment
.\backend\venv\Scripts\activate

# Install requirements (if not already installed)
pip install -r backend/requirements.txt

# Initialize database and seed realistic demo data
python backend/seed_data.py

# Launch FastAPI Backend Server (Runs on port 8000)
python -m uvicorn backend.app.main:app --reload --port 8000
```
Interactive API documentation will be available at: `http://localhost:8000/docs`

#### 2. Frontend Setup
```bash
# In a new terminal, navigate to frontend
cd frontend

# Install dependencies (if not already installed)
npm install

# Launch Vite Development Server (Runs on port 5173)
npm run dev
```
Open your browser at: `http://localhost:5173`

---

## 🐳 Docker Deployment

Run the complete platform with a single command:
```bash
docker compose up --build
```
- Frontend UI: `http://localhost:5173`
- Backend REST API: `http://localhost:8000`
- Interactive OpenAPI Docs: `http://localhost:8000/docs`

---

## 🧪 Automated Test Suite

Run the full pytest suite covering detection rules, tool firewall, DLP redaction, hash-chain verification, and end-to-end gateway pipelines:

```bash
# Run tests
$env:PYTHONPATH="."
backend\venv\Scripts\pytest.exe backend/tests -v
```

Expected output:
```
backend/tests/test_detection.py::test_direct_prompt_injection_detection PASSED
backend/tests/test_detection.py::test_jailbreak_dan_detection PASSED
backend/tests/test_detection.py::test_system_prompt_extraction_detection PASSED
backend/tests/test_detection.py::test_obfuscated_base64_injection PASSED
backend/tests/test_detection.py::test_benign_prompt_clean_pass PASSED
backend/tests/test_detection.py::test_context_guard_indirect_injection PASSED
backend/tests/test_detection.py::test_ml_classifier_inference PASSED
backend/tests/test_dlp_and_audit.py::test_dlp_openai_api_key_redaction PASSED
backend/tests/test_dlp_and_audit.py::test_dlp_credit_card_and_email_redaction PASSED
backend/tests/test_dlp_and_audit.py::test_audit_hash_chain_verification PASSED
backend/tests/test_gateway.py::test_gateway_full_pipeline_allowed PASSED
backend/tests/test_gateway.py::test_gateway_full_pipeline_injection_blocked PASSED
backend/tests/test_tool_firewall.py::test_deny_by_default_unauthorized_tool PASSED
backend/tests/test_tool_firewall.py::test_tool_sql_injection_blocked PASSED
backend/tests/test_tool_firewall.py::test_restricted_table_access_blocked PASSED
backend/tests/test_tool_firewall.py::test_suspicious_domain_email_blocked PASSED
backend/tests/test_tool_firewall.py::test_allowed_tool_triggers_approval_requirement PASSED
============================== 17 passed in 2.30s ==============================
```

---

## 🏛️ System Architecture & Database Schema

Detailed technical documentation and architecture diagrams:
- [System Architecture](docs/ARCHITECTURE.md)
- [Threat Model & OWASP Taxonomy](docs/THREAT_MODEL.md)
- [REST API Reference](docs/API_DOCUMENTATION.md)
- [Database Entity-Relationship Diagram](docs/DATABASE_ER.md)

---

## ⚖️ License

MIT License © 2026 AgentShield Team. Built for advanced cybersecurity research, hackathons, academic computer science projects, and production AI defense.
