from fastapi import APIRouter, HTTPException, Query

from services.data_loader import LAYER_NAMES, enrich_zaap, load_indicators
from services.layer_analysis import LAYER_META, analyze_layer

router = APIRouter(prefix="/api/analysis", tags=["analysis"])


@router.get("/layers")
def list_layer_analyses():
    return {
        "layers": [
            {"id": k, "label": v["label"], "color": v["color"]}
            for k, v in LAYER_META.items()
        ]
    }


@router.get("/layer/{name}")
def layer_analysis(name: str, region: str | None = Query(None)):
    if name not in LAYER_NAMES:
        raise HTTPException(status_code=404, detail=f"Couche '{name}' introuvable")
    result = analyze_layer(name, region=region)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@router.get("/density")
def density_analysis():
    data = load_indicators()
    return data.get("density", {})


@router.get("/zaap")
def zaap_analysis():
    data = load_indicators()
    return enrich_zaap(data.get("zaap", {}))


@router.get("/accessibility")
def accessibility_analysis():
    data = load_indicators()
    return data.get("accessibility", {})


@router.get("/cooperatives")
def cooperatives_analysis():
    data = load_indicators()
    return {
        **data.get("cooperatives", {}),
        "services_by_region": data.get("services_by_region", {}),
        "ml_clusters": data.get("ml_clusters", []),
    }


@router.get("/rural-development")
def rural_development_analysis():
    from services.rural_development import load_rural_development

    return load_rural_development()


@router.get("/decision")
def decision_analysis():
    """Moteur IA d'aide à la décision territoriale."""
    from ai.decision_engine import run_decision_analysis

    return run_decision_analysis()


@router.get("/decision/report")
def decision_report():
    from ai.decision_engine import generate_decision_report

    return generate_decision_report()
