from fastapi import APIRouter

from ai.insights_generator import generate_insights

router = APIRouter(prefix="/api", tags=["insights"])


@router.get("/insights")
def insights():
    return {"insights": generate_insights()}
