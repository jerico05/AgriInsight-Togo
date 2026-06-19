"""Télécharge les 9 jeux de données agricoles depuis opendata.gouv.tg."""

from __future__ import annotations

import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import requests

API_BASE = "https://opendata.gouv.tg/api/1/datasets"
ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"

DATASETS = {
    "grandes_exploitations": "donnees-ouvertes-sur-les-grandes-exploitations-agricoles-etablissements",
    "petites_exploitations": "donnees-ouvertes-sur-les-petites-exploitations-agricoles-au-togo",
    "plantations": "donnees-ouvertes-sur-les-etablissement-de-plantations-agricoles-au-togo",
    "zaap_formes": "donnees-ouvertes-sur-les-zaaps-formes-surfaciques-au-togo",
    "zaap_champs": "donnees-ouvertes-sur-les-zaaps-et-zapbs-champs-individuels-au-togo",
    "cooperatives": "donnees-ouvertes-sur-les-cooperatives-agricoles-au-togo",
    "marches": "donnees-ouvertes-sur-les-marches",
    "pepinieres": "donnees-ouvertes-sur-les-pepinieres-agricoles-au-togo",
    "agriculture_rural": "donnees-ouvertes-sur-lagriculture-et-le-developpement-rural-au-togo",
}


def fetch_dataset_meta(slug: str, retries: int = 3) -> dict:
    url = f"{API_BASE}/{slug}/"
    for attempt in range(retries):
        try:
            resp = requests.get(url, timeout=60)
            resp.raise_for_status()
            return resp.json()
        except requests.RequestException as exc:
            if attempt == retries - 1:
                raise
            print(f"  Retry {attempt + 1}/{retries} for {slug}: {exc}")
            time.sleep(2 ** attempt)
    raise RuntimeError(f"Failed to fetch {slug}")


def pick_main_resource(meta: dict) -> dict | None:
    resources = meta.get("resources", [])
    main = [r for r in resources if r.get("type") == "main"]
    if main:
        return main[0]
    csv_resources = [r for r in resources if r.get("format", "").lower() == "csv"]
    return csv_resources[0] if csv_resources else None


def download_file(url: str, dest: Path, retries: int = 3) -> None:
    for attempt in range(retries):
        try:
            resp = requests.get(url, timeout=120, stream=True)
            resp.raise_for_status()
            dest.parent.mkdir(parents=True, exist_ok=True)
            with open(dest, "wb") as f:
                for chunk in resp.iter_content(chunk_size=65536):
                    f.write(chunk)
            return
        except requests.RequestException as exc:
            if attempt == retries - 1:
                raise
            print(f"  Download retry {attempt + 1}: {exc}")
            time.sleep(2 ** attempt)


def main() -> int:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    manifest: dict = {"downloaded_at": datetime.now(timezone.utc).isoformat(), "datasets": {}}
    errors: list[str] = []

    for key, slug in DATASETS.items():
        print(f"Fetching {key} ({slug})...")
        try:
            meta = fetch_dataset_meta(slug)
            resource = pick_main_resource(meta)
            if not resource:
                errors.append(f"{key}: no main resource found")
                continue

            url = resource["url"]
            dest = RAW_DIR / f"{key}.csv"
            print(f"  Downloading -> {dest.name} ({resource.get('filesize', '?')} bytes)")
            download_file(url, dest)

            manifest["datasets"][key] = {
                "slug": slug,
                "title": meta.get("title"),
                "url": url,
                "resource_id": resource.get("id"),
                "checksum": resource.get("checksum"),
                "filesize": resource.get("filesize"),
                "local_path": str(dest.relative_to(ROOT)),
            }
            print(f"  OK: {dest.stat().st_size} bytes")
        except Exception as exc:
            errors.append(f"{key}: {exc}")
            print(f"  ERROR: {exc}")

    manifest_path = RAW_DIR / "manifest.json"
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    print(f"\nManifest saved to {manifest_path}")
    if errors:
        print(f"\n{len(errors)} error(s):")
        for e in errors:
            print(f"  - {e}")
        return 1
    print(f"\nAll {len(DATASETS)} datasets downloaded successfully.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
