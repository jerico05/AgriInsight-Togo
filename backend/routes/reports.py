from fastapi import APIRouter, HTTPException, Query

from ai.report_generator import (
    generate_accessibility_report,
    generate_decision_report_unified,
    generate_layer_report,
    generate_national_report,
    generate_rural_development_report,
)
from services.data_loader import LAYER_NAMES

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/national")
def national_report():
    return generate_national_report()


@router.get("/accessibility")
def accessibility_report():
    return generate_accessibility_report()


@router.get("/rural-development")
def rural_development_report():
    return generate_rural_development_report()


@router.get("/decision")
def decision_report():
    return generate_decision_report_unified()


@router.get("/layer/{name}")
def layer_report(name: str, region: str | None = Query(None)):
    if name not in LAYER_NAMES:
        raise HTTPException(status_code=404, detail=f"Couche '{name}' introuvable")
    try:
        return generate_layer_report(name, region=region)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
