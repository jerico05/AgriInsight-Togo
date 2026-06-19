from fastapi import APIRouter

from ai.decision_engine import run_decision_analysis

router = APIRouter(prefix="/api/decision", tags=["decision"])


@router.get("/analysis")
def decision_analysis():
    return run_decision_analysis()
