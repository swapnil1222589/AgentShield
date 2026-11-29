from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.core.database import get_db
from backend.app.models.entities import SecurityPolicy, PolicyRule
from backend.app.schemas.policies import SecurityPolicyCreate, SecurityPolicyUpdate, SecurityPolicyResponse

router = APIRouter(prefix="/policies", tags=["Policy Engine"])

@router.get("", response_model=List[SecurityPolicyResponse])
def list_policies(db: Session = Depends(get_db)):
    return db.query(SecurityPolicy).all()

@router.get("/{policy_id}", response_model=SecurityPolicyResponse)
def get_policy(policy_id: str, db: Session = Depends(get_db)):
    policy = db.query(SecurityPolicy).filter(SecurityPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    return policy

@router.post("", response_model=SecurityPolicyResponse, status_code=status.HTTP_201_CREATED)
def create_policy(payload: SecurityPolicyCreate, db: Session = Depends(get_db)):
    existing = db.query(SecurityPolicy).filter(SecurityPolicy.id == payload.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Policy ID already exists")

    new_policy = SecurityPolicy(
        id=payload.id,
        name=payload.name,
        description=payload.description,
        is_active=payload.is_active,
        risk_threshold_block=payload.risk_threshold_block,
        risk_threshold_approval=payload.risk_threshold_approval,
        risk_threshold_flag=payload.risk_threshold_flag
    )
    db.add(new_policy)
    db.commit()
    db.refresh(new_policy)
    return new_policy

@router.put("/{policy_id}", response_model=SecurityPolicyResponse)
def update_policy(policy_id: str, payload: SecurityPolicyUpdate, db: Session = Depends(get_db)):
    policy = db.query(SecurityPolicy).filter(SecurityPolicy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(policy, field, val)

    db.commit()
    db.refresh(policy)
    return policy
