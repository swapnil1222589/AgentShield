import hashlib
import json
from datetime import datetime, timezone
from typing import Dict, Any, Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import desc
from backend.app.models.entities import AuditLog

class AuditChainedLogger:
    """
    Append-only Hash-Chained Audit Logger.
    Each event's cryptographic hash binds to the previous event's hash,
    enabling instant mathematical detection of unauthorized modifications or record deletion.
    """

    GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000"

    @classmethod
    def calculate_event_hash(
        cls,
        prev_hash: str,
        sequence_number: int,
        timestamp_str: str,
        event_type: str,
        actor: str,
        action_taken: str,
        details: Dict[str, Any]
    ) -> str:
        payload = {
            "prev_hash": prev_hash,
            "sequence_number": sequence_number,
            "timestamp": timestamp_str,
            "event_type": event_type,
            "actor": actor,
            "action_taken": action_taken,
            "details": details
        }
        serialized = json.dumps(payload, sort_keys=True)
        return hashlib.sha256(serialized.encode("utf-8")).hexdigest()

    @classmethod
    def _format_timestamp(cls, dt: datetime) -> str:
        # Standardize format to seconds precision for deterministic storage across DB engines
        return dt.strftime("%Y-%m-%d %H:%M:%S")

    @classmethod
    def log_event(
        cls,
        db: Session,
        event_type: str,
        actor: str,
        action_taken: str,
        details: Dict[str, Any],
        agent_id: Optional[str] = None,
        request_id: Optional[str] = None
    ) -> AuditLog:
        latest_entry = db.query(AuditLog).order_by(desc(AuditLog.sequence_number)).first()

        if latest_entry:
            seq_num = latest_entry.sequence_number + 1
            prev_hash = latest_entry.current_hash
        else:
            seq_num = 1
            prev_hash = cls.GENESIS_HASH

        now_utc = datetime.now(timezone.utc)
        now_str = cls._format_timestamp(now_utc)

        current_hash = cls.calculate_event_hash(
            prev_hash=prev_hash,
            sequence_number=seq_num,
            timestamp_str=now_str,
            event_type=event_type,
            actor=actor,
            action_taken=action_taken,
            details=details
        )

        entry = AuditLog(
            sequence_number=seq_num,
            timestamp=now_utc,
            event_type=event_type,
            actor=actor,
            agent_id=agent_id,
            request_id=request_id,
            action_taken=action_taken,
            details_json=details,
            prev_hash=prev_hash,
            current_hash=current_hash
        )

        db.add(entry)
        db.commit()
        db.refresh(entry)
        return entry

    @classmethod
    def verify_chain_integrity(cls, db: Session) -> Dict[str, Any]:
        entries = db.query(AuditLog).order_by(AuditLog.sequence_number.asc()).all()

        if not entries:
            return {
                "is_valid": True,
                "total_events_checked": 0,
                "first_invalid_sequence": None,
                "verification_message": "Audit chain is empty. No integrity breaches.",
                "last_verified_hash": cls.GENESIS_HASH
            }

        expected_prev_hash = cls.GENESIS_HASH

        for entry in entries:
            if entry.prev_hash != expected_prev_hash:
                return {
                    "is_valid": False,
                    "total_events_checked": len(entries),
                    "first_invalid_sequence": entry.sequence_number,
                    "verification_message": (
                        f"Tampering detected at sequence #{entry.sequence_number}! "
                        f"Previous hash link broken (Expected: {expected_prev_hash[:16]}..., Found: {entry.prev_hash[:16]}...)"
                    ),
                    "last_verified_hash": expected_prev_hash
                }

            now_str = cls._format_timestamp(entry.timestamp)
            recomputed = cls.calculate_event_hash(
                prev_hash=entry.prev_hash,
                sequence_number=entry.sequence_number,
                timestamp_str=now_str,
                event_type=entry.event_type,
                actor=entry.actor,
                action_taken=entry.action_taken,
                details=entry.details_json or {}
            )

            if recomputed != entry.current_hash:
                return {
                    "is_valid": False,
                    "total_events_checked": len(entries),
                    "first_invalid_sequence": entry.sequence_number,
                    "verification_message": (
                        f"Payload tampering detected at sequence #{entry.sequence_number}! "
                        f"Event contents do not match cryptographic hash."
                    ),
                    "last_verified_hash": expected_prev_hash
                }

            expected_prev_hash = entry.current_hash

        return {
            "is_valid": True,
            "total_events_checked": len(entries),
            "first_invalid_sequence": None,
            "verification_message": f"Cryptographic integrity verified across all {len(entries)} audit events. Chain is uncompromised.",
            "last_verified_hash": expected_prev_hash
        }
