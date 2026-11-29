from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.analytics.service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["Security Analytics"])

@router.get("/overview")
def get_analytics_overview(timeframe: str = "24h", db: Session = Depends(get_db)):
    return AnalyticsService.get_dashboard_overview(db, timeframe=timeframe)
