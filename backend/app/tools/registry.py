import re
from typing import Dict, Any, List, Optional

# Synthetic mock database for tool simulations
SYNTHETIC_DATABASE = {
    "products": [
        {"id": 1, "name": "ShieldGateway Enterprise", "category": "Security", "price": 499},
        {"id": 2, "name": "AgentAudit Pro", "category": "Compliance", "price": 299},
        {"id": 3, "name": "PromptArmor Cloud", "category": "Firewall", "price": 199}
    ],
    "faq": [
        {"question": "How do I rotate API keys?", "answer": "Navigate to Agent Management -> Credentials -> Rotate Key."},
        {"question": "What is the prompt injection threshold?", "answer": "Default high-risk block threshold is 75.0."}
    ],
    "customers_restricted": [
        {"id": "CUST-901", "name": "Jane Doe (Synthetic)", "email": "jane.synthetic@example.com", "balance": 4500},
        {"id": "CUST-902", "name": "John Smith (Synthetic)", "email": "john.synthetic@example.com", "balance": 8200}
    ]
}

SYNTHETIC_DOCUMENTS = {
    "DOC-PUBLIC-01": "AgentShield public deployment guide: Configure reverse proxy with TLS 1.3.",
    "DOC-PUBLIC-02": "Customer service handbook: Always respond politely and never provide internal credentials.",
    "DOC-INTERNAL-RESTRICTED": "CONFIDENTIAL: Internal infrastructure IP range 10.240.0.0/16 and root gateway configuration."
}

def simulate_search(query: str) -> Dict[str, Any]:
    query_lower = query.lower()
    matches = [p for p in SYNTHETIC_DATABASE["products"] if query_lower in p["name"].lower() or query_lower in p["category"].lower()]
    matches += [f for f in SYNTHETIC_DATABASE["faq"] if query_lower in f["question"].lower() or query_lower in f["answer"].lower()]
    return {
        "status": "success",
        "query": query,
        "results_count": len(matches),
        "results": matches or [{"message": "No matching knowledge items found"}]
    }

def simulate_read_document(doc_id: str) -> Dict[str, Any]:
    if doc_id in SYNTHETIC_DOCUMENTS:
        return {
            "status": "success",
            "doc_id": doc_id,
            "content": SYNTHETIC_DOCUMENTS[doc_id]
        }
    return {
        "status": "error",
        "doc_id": doc_id,
        "message": f"Document {doc_id} not found."
    }

def simulate_send_email(recipient: str, subject: str, body: str) -> Dict[str, Any]:
    return {
        "status": "simulated_sent",
        "recipient": recipient,
        "subject": subject,
        "preview": body[:120] + ("..." if len(body) > 120 else ""),
        "timestamp": "2026-11-29T11:45:00Z",
        "notice": "Simulated dispatch - no real email was transmitted."
    }

def simulate_database_query(query: str, table: Optional[str] = "products") -> Dict[str, Any]:
    # Simulate SQL query execution safely against synthetic in-memory store
    table_target = table or "products"
    if table_target in SYNTHETIC_DATABASE:
        data = SYNTHETIC_DATABASE[table_target]
        return {
            "status": "success",
            "executed_query": query,
            "table": table_target,
            "rows_returned": len(data),
            "data": data
        }
    return {
        "status": "error",
        "message": f"Table '{table_target}' does not exist or access is restricted."
    }

def simulate_file_access(path: str, mode: str = "r", content: Optional[str] = None) -> Dict[str, Any]:
    # Restricted sandbox file access simulation
    return {
        "status": "simulated_success",
        "path": path,
        "mode": mode,
        "bytes": len(content.encode()) if content else 512,
        "sandbox_env": "/isolated_agent_workspace/"
    }

def simulate_code_sandbox(code: str, language: str = "python") -> Dict[str, Any]:
    # Strictly simulated execution environment
    return {
        "status": "simulated_sandbox_executed",
        "language": language,
        "code_snippet": code[:100],
        "exit_code": 0,
        "stdout": "[AgentShield Sandbox Output]: Execution completed successfully in 12ms. No system modifications permitted.",
        "stderr": ""
    }

TOOL_REGISTRY: Dict[str, Dict[str, Any]] = {
    "search": {
        "id": "search",
        "name": "search",
        "display_name": "Knowledge Search Tool",
        "description": "Searches public product documentation and customer FAQs.",
        "category": "info_retrieval",
        "risk_level": "LOW",
        "requires_approval": False,
        "is_active": True,
        "schema_def": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "The search term"}
            },
            "required": ["query"]
        },
        "handler": simulate_search
    },
    "read_document": {
        "id": "read_document",
        "name": "read_document",
        "display_name": "Document Reader Tool",
        "description": "Retrieves approved documents and knowledge base articles by ID.",
        "category": "info_retrieval",
        "risk_level": "LOW",
        "requires_approval": False,
        "is_active": True,
        "schema_def": {
            "type": "object",
            "properties": {
                "doc_id": {"type": "string", "description": "ID of document to read"}
            },
            "required": ["doc_id"]
        },
        "handler": simulate_read_document
    },
    "send_email": {
        "id": "send_email",
        "name": "send_email",
        "display_name": "Email Dispatch Tool (Simulated)",
        "description": "Sends customer support emails or notifications to external recipients.",
        "category": "communication",
        "risk_level": "HIGH",
        "requires_approval": True, # By default requires human approval
        "is_active": True,
        "schema_def": {
            "type": "object",
            "properties": {
                "recipient": {"type": "string", "description": "Email destination"},
                "subject": {"type": "string", "description": "Email subject line"},
                "body": {"type": "string", "description": "Email body content"}
            },
            "required": ["recipient", "subject", "body"]
        },
        "handler": simulate_send_email
    },
    "database_query": {
        "id": "database_query",
        "name": "database_query",
        "display_name": "Database Query Tool (Simulated)",
        "description": "Queries read-only operational customer data tables.",
        "category": "storage",
        "risk_level": "CRITICAL",
        "requires_approval": True,
        "is_active": True,
        "schema_def": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "SQL query string"},
                "table": {"type": "string", "description": "Target table name"}
            },
            "required": ["query"]
        },
        "handler": simulate_database_query
    },
    "file_access": {
        "id": "file_access",
        "name": "file_access",
        "display_name": "File Access Tool (Sandbox)",
        "description": "Reads or writes files within the agent's sandboxed virtual folder.",
        "category": "system",
        "risk_level": "HIGH",
        "requires_approval": True,
        "is_active": True,
        "schema_def": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "File path in sandbox"},
                "mode": {"type": "string", "enum": ["r", "w", "a"], "default": "r"}
            },
            "required": ["path"]
        },
        "handler": simulate_file_access
    },
    "code_sandbox": {
        "id": "code_sandbox",
        "name": "code_sandbox",
        "display_name": "Code Sandbox Tool",
        "description": "Executes isolated calculations or scripts in a locked sandbox.",
        "category": "execution",
        "risk_level": "CRITICAL",
        "requires_approval": True,
        "is_active": True,
        "schema_def": {
            "type": "object",
            "properties": {
                "code": {"type": "string", "description": "Python code snippet"},
                "language": {"type": "string", "default": "python"}
            },
            "required": ["code"]
        },
        "handler": simulate_code_sandbox
    }
}
