from fastapi import APIRouter

from services.data_loader import load_indicators

router = APIRouter(prefix="/api", tags=["kpis"])


@router.get("/kpis")
def get_kpis():
    data = load_indicators()
    kpis = data.get("kpis", {})
    split = data.get("density", {}).get("exploitation_split", {})
    return {
        "total_exploitations": kpis.get("total_exploitations", 0),
        "grandes_exploitations": kpis.get("grandes_exploitations", 0),
        "petites_exploitations": kpis.get("petites_exploitations", 0),
        "plantations": kpis.get("plantations", 0),
        "zaap_count": kpis.get("zaap_count", 0),
        "zaap_area_ha": kpis.get("zaap_area_ha", 0),
        "cooperatives": kpis.get("cooperatives", 0),
        "marches": kpis.get("marches", 0),
        "pepinieres": kpis.get("pepinieres", 0),
        "exploitation_split": split,
    }
