from fastapi import APIRouter, Depends, Request, HTTPException
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.gateway import GatewayRequest, GatewayResponse
from backend.app.gateway.pipeline import GatewayPipeline

router = APIRouter(prefix="/gateway", tags=["Security Gateway"])

@router.post("/evaluate", response_model=GatewayResponse)
def evaluate_gateway_request(
    payload: GatewayRequest,
    request: Request,
    db: Session = Depends(get_db)
):
    client_ip = request.client.host if request.client else "127.0.0.1"
    try:
        response = GatewayPipeline.evaluate_request(
            db=db,
            request_data=payload,
            client_ip=client_ip
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gateway pipeline error: {str(e)}")
