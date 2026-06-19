"""Charge les indicateurs Agriculture & Développement Rural."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
EXPORT_PATH = ROOT / "data" / "exports" / "agriculture_rural.json"

_cache: dict | None = None
_cache_mtime: float = 0.0


def load_rural_development() -> dict:
    global _cache, _cache_mtime
    empty = {
        "source": "",
        "country": "Togo",
        "indicator_count": 0,
        "observation_count": 0,
        "year_range": [],
        "categories": {},
        "featured": [],
        "highlights": [],
        "indicators": [],
    }
    if not EXPORT_PATH.exists():
        return empty

    mtime = EXPORT_PATH.stat().st_mtime
    if _cache is not None and mtime == _cache_mtime:
        return _cache

    with open(EXPORT_PATH, encoding="utf-8") as f:
        _cache = json.load(f)
    _cache_mtime = mtime
    return _cache
