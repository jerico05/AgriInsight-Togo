from fastapi import APIRouter, HTTPException, Query

from services.data_loader import LAYER_NAMES, layer_to_geojson

router = APIRouter(prefix="/api", tags=["layers"])


@router.get("/layers")
def list_layers():
    return {"layers": LAYER_NAMES}


@router.get("/layers/{name}")
def get_layer(
    name: str,
    region: str | None = Query(None),
    limit: int = Query(2000, le=5000),
):
    if name not in LAYER_NAMES:
        raise HTTPException(status_code=404, detail=f"Couche '{name}' introuvable")
    return layer_to_geojson(name, region=region, limit=limit)
