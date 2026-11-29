from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from backend.app.core.config import settings
from backend.app.core.database import init_db, SessionLocal
from backend.app.services.seed import seed_database

# Import routers
from backend.app.api.auth import router as auth_router
from backend.app.api.gateway import router as gateway_router
from backend.app.api.agents import router as agents_router
from backend.app.api.tools import router as tools_router
from backend.app.api.policies import router as policies_router
from backend.app.api.scanner import router as scanner_router
from backend.app.api.approvals import router as approvals_router
from backend.app.api.incidents import router as incidents_router
from backend.app.api.audit import router as audit_router
from backend.app.api.rag import router as rag_router
from backend.app.api.simulator import router as simulator_router
from backend.app.api.benchmark import router as benchmark_router
from backend.app.api.analytics import router as analytics_router
from backend.app.api.integrations import router as integrations_router
from backend.app.api.replay import router as replay_router
from backend.app.api.intel import router as intel_router
from backend.app.api.users import router as users_router
from backend.app.api.dashboard import router as dashboard_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("agentshield")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing AgentShield Database & Cryptographic Verification...")
    init_db()
    with SessionLocal() as session:
        seed_database(session)
    logger.info("AgentShield Core Services Started Successfully.")
    yield
    logger.info("AgentShield Gateway Shutting Down.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Advanced AI Agent Security Gateway & Prompt Injection Firewall",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
v1_prefix = settings.API_V1_STR
app.include_router(auth_router, prefix=v1_prefix)
app.include_router(gateway_router, prefix=v1_prefix)
app.include_router(agents_router, prefix=v1_prefix)
app.include_router(tools_router, prefix=v1_prefix)
app.include_router(policies_router, prefix=v1_prefix)
app.include_router(scanner_router, prefix=v1_prefix)
app.include_router(approvals_router, prefix=v1_prefix)
app.include_router(incidents_router, prefix=v1_prefix)
app.include_router(audit_router, prefix=v1_prefix)
app.include_router(rag_router, prefix=v1_prefix)
app.include_router(simulator_router, prefix=v1_prefix)
app.include_router(benchmark_router, prefix=v1_prefix)
app.include_router(analytics_router, prefix=v1_prefix)
app.include_router(integrations_router, prefix=v1_prefix)
app.include_router(replay_router, prefix=v1_prefix)
app.include_router(intel_router, prefix=v1_prefix)
app.include_router(users_router, prefix=v1_prefix)
app.include_router(dashboard_router, prefix=v1_prefix)

@app.get("/health")
@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "AgentShield AI Gateway",
        "version": settings.VERSION,
        "firewall_mode": "ACTIVE_ENFORCEMENT"
    }

@app.get("/")
async def root():
    return {
        "app": "AgentShield",
        "version": settings.VERSION,
        "docs_url": "/docs",
        "api_v1": v1_prefix
    }
