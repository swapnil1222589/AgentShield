from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List
from datetime import datetime, timezone

from backend.app.core.database import get_db
from backend.app.models.entities import Agent, AgentCredential, SecurityPolicy
from backend.app.schemas.agents import AgentCreate, AgentUpdate, AgentResponse, CredentialCreateResponse
from backend.app.core.security import generate_api_key

router = APIRouter(prefix="/agents", tags=["Agent Management"])

@router.get("", response_model=List[AgentResponse])
def list_agents(db: Session = Depends(get_db)):
    return db.query(Agent).order_by(desc(Agent.created_at)).all()

@router.get("/{agent_id}", response_model=AgentResponse)
def get_agent(agent_id: str, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@router.post("", response_model=AgentResponse, status_code=status.HTTP_201_CREATED)
def create_agent(payload: AgentCreate, db: Session = Depends(get_db)):
    existing = db.query(Agent).filter(Agent.slug == payload.slug).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Agent slug '{payload.slug}' already exists")

    new_agent = Agent(
        name=payload.name,
        slug=payload.slug,
        description=payload.description,
        model_name=payload.model_name or "mock-agent-v1",
        system_prompt=payload.system_prompt,
        trust_level=payload.trust_level or "RESTRICTED",
        is_active=True,
        allowed_tool_ids=payload.allowed_tool_ids,
        policy_ids=payload.policy_ids,
        max_tokens=payload.max_tokens or 2048
    )
    db.add(new_agent)
    db.commit()
    db.refresh(new_agent)
    return new_agent

@router.put("/{agent_id}", response_model=AgentResponse)
def update_agent(agent_id: str, payload: AgentUpdate, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(agent, field, val)
    agent.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(agent)
    return agent

@router.delete("/{agent_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_agent(agent_id: str, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    db.delete(agent)
    db.commit()
    return None

@router.post("/{agent_id}/credentials", response_model=CredentialCreateResponse)
def generate_agent_credential(agent_id: str, name: str = "API Key", db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    raw_key, key_hash, prefix = generate_api_key()
    cred = AgentCredential(
        agent_id=agent.id,
        api_key_hash=key_hash,
        api_key_prefix=prefix,
        name=name,
        is_active=True
    )
    db.add(cred)
    db.commit()
    db.refresh(cred)

    return CredentialCreateResponse(
        id=cred.id,
        agent_id=agent.id,
        name=cred.name,
        raw_api_key=raw_key,
        api_key_prefix=prefix,
        created_at=cred.created_at
    )
