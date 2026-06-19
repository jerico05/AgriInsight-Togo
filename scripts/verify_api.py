#!/usr/bin/env python3
"""Vérifie que toutes les routes API consommées par le frontend répondent correctement."""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
port_file = ROOT / "backend" / ".dev-port"
if port_file.exists():
    BASE = f"http://127.0.0.1:{port_file.read_text(encoding='ascii').strip()}"
else:
    BASE = os.environ.get("API_BASE_URL", "http://127.0.0.1:8000")

ENDPOINTS: list[tuple[str, str]] = [
    ("GET", "/api/health"),
    ("GET", "/api/kpis"),
    ("GET", "/api/analysis/density"),
    ("GET", "/api/analysis/zaap"),
    ("GET", "/api/analysis/accessibility"),
    ("GET", "/api/analysis/cooperatives"),
    ("GET", "/api/analysis/rural-development"),
    ("GET", "/api/analysis/layer/cooperatives"),
    ("GET", "/api/layers/cooperatives?limit=10"),
    ("GET", "/api/insights"),
    ("GET", "/api/decision/analysis"),
    ("GET", "/api/reports/national"),
    ("GET", "/api/reports/decision"),
]


def check(method: str, path: str) -> tuple[bool, str]:
    url = f"{BASE}{path}"
    req = urllib.request.Request(url, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read()
            if resp.status != 200:
                return False, f"HTTP {resp.status}"
            try:
                json.loads(body)
            except json.JSONDecodeError:
                return False, "réponse non-JSON"
            return True, f"OK ({len(body)} o)"
    except urllib.error.HTTPError as e:
        return False, f"HTTP {e.code}"
    except urllib.error.URLError as e:
        return False, f"connexion: {e.reason}"


def main() -> int:
    print(f"Vérification API — {BASE}\n")
    ok_count = 0
    for method, path in ENDPOINTS:
        ok, msg = check(method, path)
        status = "OK" if ok else "FAIL"
        print(f"  [{status}] {method} {path} -- {msg}")
        if ok:
            ok_count += 1

    print(f"\n{ok_count}/{len(ENDPOINTS)} endpoints OK")
    return 0 if ok_count == len(ENDPOINTS) else 1


if __name__ == "__main__":
    sys.exit(main())
