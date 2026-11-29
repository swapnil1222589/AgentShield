import bcrypt
import jwt
from datetime import datetime, timedelta, timezone
from typing import Optional, Any
import hashlib
import secrets
from backend.app.core.config import settings

def hash_password(password: str) -> str:
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def create_access_token(subject: str | Any, expires_delta: Optional[timedelta] = None) -> str:
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")
    return encoded_jwt

def decode_access_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        return payload
    except Exception:
        return None

def generate_api_key(prefix: str = "ashield_") -> tuple[str, str, str]:
    """
    Returns (raw_key, key_hash, key_prefix)
    Only raw_key is displayed once to the user.
    """
    random_part = secrets.token_urlsafe(32)
    raw_key = f"{prefix}{random_part}"
    key_prefix = raw_key[:12]
    key_hash = hashlib.sha256(raw_key.encode('utf-8')).hexdigest()
    return raw_key, key_hash, key_prefix

def hash_api_key(raw_key: str) -> str:
    return hashlib.sha256(raw_key.encode('utf-8')).hexdigest()

def compute_arguments_hash(agent_id: str, tool_name: str, arguments: dict | str) -> str:
    """
    Creates an immutable fingerprint tying an approval directly to the exact agent, tool, and arguments.
    """
    import json
    if isinstance(arguments, dict):
        args_str = json.dumps(arguments, sort_keys=True)
    else:
        args_str = str(arguments)
    combined = f"{agent_id}::{tool_name}::{args_str}"
    return hashlib.sha256(combined.encode('utf-8')).hexdigest()
