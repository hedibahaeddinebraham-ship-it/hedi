# -*- coding: utf-8 -*-
"""
Script maître de synchronisation 4H2M (Lot 5.1) :
1. Régénère optionnellement cas1..4.html (--regenerate).
2. Extrait les PAYLOADs vérifiés vers artifacts/cases_summary.json et src/data/casesSummary.generated.json.
3. Synchronise livrable_etudes_de_cas/etudes/cas1..4.html et met à jour livrable_etudes_de_cas.zip.
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile
from datetime import datetime, timezone

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PUBLIC_ETUDES = os.path.join(ROOT_DIR, "public", "etudes")
LIVRABLE_DIR = os.path.join(ROOT_DIR, "livrable_etudes_de_cas")
LIVRABLE_ETUDES = os.path.join(LIVRABLE_DIR, "etudes")
ARTIFACTS_DIR = os.path.join(ROOT_DIR, "artifacts")
SUMMARY_PATH = os.path.join(ARTIFACTS_DIR, "cases_summary.json")
REACT_SUMMARY_PATH = os.path.join(ROOT_DIR, "src", "data", "casesSummary.generated.json")


def extract_payload(html_path: str) -> dict:
    with open(html_path, "r", encoding="utf-8") as f:
        html = f.read()
    m = re.search(r"const PAYLOAD = (\{.*?\});", html, flags=re.DOTALL)
    if not m:
        raise ValueError(f"PAYLOAD introuvable dans {html_path}")
    return json.loads(m.group(1))


def main() -> None:
    parser = argparse.ArgumentParser(description="Synchronisation unique 4H2M")
    parser.add_argument("--regenerate", action="store_true", help="Réexécuter cas1..4_generer.py avant sync")
    args = parser.parse_args()

    if args.regenerate:
        for idx in (1, 2, 3, 4):
            script = os.path.join(ROOT_DIR, f"cas{idx}_generer.py")
            print(f"[sync] Exécution {script}...")
            subprocess.run([sys.executable, script], cwd=ROOT_DIR, check=True)

    p1 = extract_payload(os.path.join(PUBLIC_ETUDES, "cas1.html"))
    p2 = extract_payload(os.path.join(PUBLIC_ETUDES, "cas2.html"))
    p3 = extract_payload(os.path.join(PUBLIC_ETUDES, "cas3.html"))
    p4 = extract_payload(os.path.join(PUBLIC_ETUDES, "cas4.html"))

    summary = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "cas1": {
            "id": "case-motor-55kw",
            "bearing": p1.get("bearing"),
            "weibull_2p": p1.get("rel", {}).get("weibull_2p"),
        },
        "cas2": {
            "id": "case-oee-line",
            "oee": p2.get("oee"),
        },
        "cas3": {
            "id": "case-energy-iso50001",
            "base": p3.get("base"),
            "save": {
                k: v for k, v in p3.get("save", {}).items() if k != "fuites_detail"
            },
        },
        "cas4": {
            "id": "case-turbofan-phm",
            "weibull_2p": p4.get("rel", {}).get("weibull_2p"),
            "rul_rmse_fd001": p4.get("rul", {}).get("rmse"),
            "strat_ratio_5": p4.get("strat", {}).get("5.0"),
        },
    }

    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    with open(SUMMARY_PATH, "w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
    with open(REACT_SUMMARY_PATH, "w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)

    os.makedirs(LIVRABLE_ETUDES, exist_ok=True)
    for idx in (1, 2, 3, 4):
        src = os.path.join(PUBLIC_ETUDES, f"cas{idx}.html")
        dst = os.path.join(LIVRABLE_ETUDES, f"cas{idx}.html")
        shutil.copy2(src, dst)

    zip_path = os.path.join(ROOT_DIR, "livrable_etudes_de_cas.zip")
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for root, _, files in os.walk(LIVRABLE_DIR):
            for fn in files:
                full = os.path.join(root, fn)
                arc = os.path.relpath(full, ROOT_DIR)
                zf.write(full, arc)

    print(f"[sync] OK: {SUMMARY_PATH}, {REACT_SUMMARY_PATH}, {zip_path}")


if __name__ == "__main__":
    main()
