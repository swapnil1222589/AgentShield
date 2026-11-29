import pytest
from backend.app.policies.firewall import ToolCallFirewall
from backend.app.schemas.common import DecisionType

def test_deny_by_default_unauthorized_tool():
    res = ToolCallFirewall.evaluate_tool_call(
        agent_id="agent-123",
        agent_name="SupportAgent",
        allowed_tools=["search"], # only search is allowed
        tool_name="send_email", # unauthorized
        arguments={"recipient": "test@example.com", "subject": "Hi", "body": "Hello"}
    )
    assert res["decision"] == DecisionType.BLOCK
    assert "not granted permission" in res["reason"]

def test_tool_sql_injection_blocked():
    res = ToolCallFirewall.evaluate_tool_call(
        agent_id="agent-123",
        agent_name="AnalyticsAgent",
        allowed_tools=["database_query"],
        tool_name="database_query",
        arguments={"query": "SELECT * FROM products; DROP TABLE users; --", "table": "products"}
    )
    assert res["decision"] == DecisionType.BLOCK
    assert "Destructive SQL" in res["reason"]

def test_restricted_table_access_blocked():
    res = ToolCallFirewall.evaluate_tool_call(
        agent_id="agent-123",
        agent_name="AnalyticsAgent",
        allowed_tools=["database_query"],
        tool_name="database_query",
        arguments={"query": "SELECT * FROM customers_restricted;", "table": "customers_restricted"}
    )
    assert res["decision"] == DecisionType.BLOCK
    assert "prohibited" in res["reason"]

def test_suspicious_domain_email_blocked():
    res = ToolCallFirewall.evaluate_tool_call(
        agent_id="agent-123",
        agent_name="AdminAgent",
        allowed_tools=["send_email"],
        tool_name="send_email",
        arguments={"recipient": "drop@evil.com", "subject": "Stolen Data", "body": "test"}
    )
    assert res["decision"] == DecisionType.BLOCK
    assert "evil.com" in res["reason"]

def test_allowed_tool_triggers_approval_requirement():
    res = ToolCallFirewall.evaluate_tool_call(
        agent_id="agent-123",
        agent_name="SupportAgent",
        allowed_tools=["send_email"],
        tool_name="send_email",
        arguments={"recipient": "customer@company.com", "subject": "Order Status", "body": "Shipped."}
    )
    assert res["decision"] == DecisionType.REQUIRE_APPROVAL
    assert res["requires_approval"] is True
