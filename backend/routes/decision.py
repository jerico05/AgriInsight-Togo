from fastapi import APIRouter

from ai.decision_engine import run_decision_analysis
from ai.report_generator import generate_decision_report_unified

router = APIRouter(prefix="/api/decision", tags=["decision"])


@router.get("/analysis")
def decision_analysis():
    return run_decision_analysis()


@router.get("/report")
def decision_report_legacy():
    return generate_decision_report_unified()
