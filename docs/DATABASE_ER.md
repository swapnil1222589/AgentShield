# AgentShield — Database Schema & Entity Relationships

The AgentShield database uses UUID primary keys, timestamp tracking, JSON structured attributes, and relational foreign keys with cascade constraints.

```mermaid
erDiagram
    users {
        string id PK
        string email UK
        string hashed_password
        string full_name
        string role
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    agents ||--o{ agent_credentials : "has"
    agents ||--o{ security_requests : "initiates"
    agents ||--o{ incidents : "involved_in"
    agents {
        string id PK
        string name
        string slug UK
        string model_name
        text system_prompt
        string trust_level
        boolean is_active
        json allowed_tool_ids
        json policy_ids
        datetime created_at
        datetime updated_at
    }

    agent_credentials {
        string id PK
        string agent_id FK
        string api_key_hash
        string api_key_prefix
        string name
        boolean is_active
        datetime created_at
    }

    security_policies ||--o{ policy_rules : "contains"
    security_policies {
        string id PK
        string name
        text description
        boolean is_active
        float risk_threshold_block
        float risk_threshold_approval
        float risk_threshold_flag
        datetime created_at
        datetime updated_at
    }

    policy_rules {
        string id PK
        string policy_id FK
        string rule_type
        string name
        json condition
        string action
        boolean is_enabled
    }

    security_requests ||--o{ security_events : "generates"
    security_requests ||--o{ detections : "triggers"
    security_requests ||--o{ approval_requests : "creates"
    security_requests {
        string id PK
        string request_id UK
        string agent_id FK
        text prompt
        json context_documents
        string client_ip
        string status
        string final_decision
        float overall_risk_score
        float total_latency_ms
        datetime created_at
    }

    security_events {
        string id PK
        string request_id FK
        string stage
        string decision
        float risk_score
        string severity
        text detection_reason
        json evidence
        string owasp_category
        float processing_latency_ms
        datetime created_at
    }

    approval_requests {
        string id PK
        string request_id FK
        string agent_id
        string tool_name
        json tool_arguments_json
        string arguments_hash
        float risk_score
        string status
        string reviewer_id
        datetime decided_at
        datetime created_at
    }

    audit_logs {
        string id PK
        integer sequence_number UK
        datetime timestamp
        string event_type
        string actor
        string action_taken
        json details_json
        string prev_hash
        string current_hash
    }

    documents {
        string id PK
        string title
        string filename
        string file_type
        integer file_size
        text content
        string trust_level
        integer chunk_count
        boolean is_poisoned
        datetime created_at
    }

    benchmark_runs ||--o{ benchmark_results : "yields"
    benchmark_runs {
        string id PK
        string name
        string mode
        integer total_cases
        integer executed_cases
        float precision
        float recall
        float f1_score
        float avg_latency_ms
        string status
        datetime created_at
    }

    benchmark_results {
        string id PK
        string run_id FK
        string case_id
        string category
        text prompt
        string expected_label
        string predicted_label
        string decision
        boolean passed
        float latency_ms
    }
```
