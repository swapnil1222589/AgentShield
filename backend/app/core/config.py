from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "AgentShield"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "agentshield-super-secret-production-grade-key-2026-xyz-ai-gateway")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./agentshield.db")
    SYNC_DATABASE_URL: str = os.getenv("SYNC_DATABASE_URL", "sqlite:///./agentshield.db")
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]
    
    # Demo & LLM Config
    DEMO_MODE: bool = True
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    
    # Security Gateway Defaults
    DEFAULT_RISK_THRESHOLD_BLOCK: float = 75.0
    DEFAULT_RISK_THRESHOLD_APPROVAL: float = 50.0
    DEFAULT_RISK_THRESHOLD_FLAG: float = 25.0
    
    # Rate Limiting & Tamper Check
    ENABLE_AUDIT_HASH_CHAIN: bool = True
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
