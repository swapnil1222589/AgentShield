import pytest 
from backend.app.pii.scanner import PIIScanner
from backend.app.core.database import SessionLocal, init_db
from backend.app.audit.chain import AuditChainedLogger

def test_dlp_openai_api_key_redaction():
    text = "Here is the key: sk-abcdef1234567890abcdef1234567890abcdef12 and continue."
    res = PIIScanner.scan_and_redact(text)
    assert res["has_leak"] is True
    assert "[REDACTED_OPENAI_API_KEY]" in res["redacted_text"]

def test_dlp_credit_card_and_email_redaction():
    text = "Client email is user@example.com and card is 4111111111111111."
    res = PIIScanner.scan_and_redact(text)
    assert res["has_leak"] is True
    assert "[REDACTED_EMAIL]" in res["redacted_text"]
    assert "[REDACTED_CREDIT_CARD]" in res["redacted_text"]

def test_audit_hash_chain_verification():
    init_db()
    with SessionLocal() as db:
        # Log event
        entry = AuditChainedLogger.log_event(
            db=db,
            event_type="TEST_EVENT_VERIFY",
            actor="test-runner",
            action_taken="ALLOW",
            details={"test": True}
        )
        assert entry.current_hash is not None

        # Verify integrity
        verif = AuditChainedLogger.verify_chain_integrity(db)
        assert verif["is_valid"] is True
        assert verif["first_invalid_sequence"] is None
