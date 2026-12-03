# -*- coding: utf-8 -*-
"""Base de connaissances RAG locale construite sur le corpus réel 4H2M (Lot 6.1)."""

import json
import math
import os
import re
from collections import Counter
from dataclasses import dataclass
from typing import List

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))


@dataclass
class KBChunk:
    id: str
    title: str
    route: str
    text: str


_TOKEN_RE = re.compile(r"[a-zA-ZÀ-ÿ0-9_.-]+")


def _tokenize(text: str) -> List[str]:
    return [t.lower() for t in _TOKEN_RE.findall(text) if len(t) > 1]


def build_corpus() -> List[KBChunk]:
    chunks: List[KBChunk] = [
        KBChunk(
            "m1",
            "Module 1 : Fondamentaux & Fiabilité (AFNOR NF EN 13306, Weibull, FMDS)",
            "/module-1",
            "Concepts de maintenance corrective, préventive systématique et conditionnelle (AFNOR NF EN 13306). "
            "Indicateurs MTBF, MTTR, disponibilité intrinsèque A_i = MTBF / (MTBF + MTTR), loi de Weibull R(t) = exp(-(t/eta)^beta), AMDEC et coût global LCC.",
        ),
        KBChunk(
            "m2",
            "Module 2 : Maintenance 4.0, IIoT & GMAO 4.0",
            "/module-2",
            "Architecture IIoT : capteurs intelligents, passerelles Edge, protocoles MQTT Sparkplug B et OPC UA, SCADA, Cloud/TimescaleDB, jumeau numérique, GMAO 4.0 et cybersécurité industrielle IEC 62443.",
        ),
        KBChunk(
            "m3",
            "Module 3 : Lean Maintenance, TPM, RCM & TRS/TRG",
            "/module-3",
            "8 piliers TPM, méthodologie RCM (SAE JA1011), DMAIC Six Sigma, Pareto 80/20, diagramme d'Ishikawa 6M, 5S, SMED. "
            "Calcul TRS = Disponibilité x Performance x Qualité selon AFNOR NF E60-182 et distinction avec le TRG (temps d'ouverture).",
        ),
        KBChunk(
            "m4",
            "Module 4 : Maintenance Prédictive & Analyse Vibratoire",
            "/module-4",
            "Analyse vibratoire ISO 20816-3 (vitesse RMS mm/s, zones A/B/C/D), transformée de Fourier FFT, Kurtosis, MCSA, thermographie infrarouge (ISO 18436-7), ultrasons (ISO 18436-8). "
            "Fréquences cinématiques des roulements BPFI, BPFO, BSF, FTF selon ISO 13373-2.",
        ),
        KBChunk(
            "m5",
            "Module 5 : PHM — Prognostics and Health Management",
            "/module-5",
            "Architecture ISO 13374 (OSA-CBM), construction de Health Index HI(t), estimation de durée de vie résiduelle RUL (Remaining Useful Life), "
            "benchmark NASA C-MAPSS FD001..FD004, normalisation par régime opératoire K-Means et régression GradientBoostingRegressor.",
        ),
        KBChunk(
            "m6",
            "Module 6 : Management Énergétique ISO 50001",
            "/module-6",
            "Cycle PDCA ISO 50001:2018, Usages Énergétiques Significatifs (UES/SEU), Indicateurs de Performance Énergétique (EnPI) et Situation Énergétique de Référence (SER / ISO 50006). "
            "Rendement moteurs IE1 à IE4, audit air comprimé, détection de fuites ultrasonores et abaissement de pression.",
        ),
        KBChunk(
            "calc",
            "Hub des 8 Calculateurs & Simulateurs Interactifs",
            "/calculateurs",
            "Calculateurs interactifs 4H2M : MTBF/MTTR, Weibull R(t), TRS/TRG NF E60-182, Spectre FFT, Fréquences roulement SKF BPFI/BPFO/BSF/FTF, RUL PHM, Économies énergie air comprimé et moteurs IE4, Coût de Cycle de Vie LCC.",
        ),
    ]

    summary_path = os.path.join(ROOT_DIR, "artifacts", "cases_summary.json")
    if os.path.isfile(summary_path):
        with open(summary_path, "r", encoding="utf-8") as f:
            s = json.load(f)
        c1 = s.get("cas1", {}).get("bearing", {})
        c2 = s.get("cas2", {}).get("oee", {})
        c3 = s.get("cas3", {})
        c4 = s.get("cas4", {})
        chunks.extend([
            KBChunk(
                "cas1",
                "Étude de Cas 1 : Moto-ventilateur 55 kW & Roulement SKF 6312",
                "/etudes-de-cas#case-motor-55kw",
                f"Roulement SKF 6312 (Nb={c1.get('nb', 8)}, dw={c1.get('dw_mm', 22.225)} mm, Dm={c1.get('dm_mm', 95.0)} mm, 1480 tr/min). "
                f"Fréquences exactes : BPFI={c1.get('bpfi', 121.75)} Hz, BPFO={c1.get('bpfo', 75.58)} Hz, BSF={c1.get('bsf', 49.83)} Hz, FTF={c1.get('ftf', 9.45)} Hz. Zone C alerte ISO 20816-3.",
            ),
            KBChunk(
                "cas2",
                "Étude de Cas 2 : Ligne de conditionnement — TRS vs TRG",
                "/etudes-de-cas#case-oee-line",
                f"Temps d'ouverture 500 h, temps requis 460 h, temps de fonctionnement 380 h. "
                f"TRS officiel = {c2.get('trs_global_pct', 63.47)}% (D=82.61%, P=78.57%, Q=97.8%), TRG = {c2.get('trg_global_pct', 58.39)}%. Objectif TRS = 82.9%.",
            ),
            KBChunk(
                "cas3",
                "Étude de Cas 3 : Centrale d'air comprimé 250 kW (ISO 50001)",
                "/etudes-de-cas#case-energy-iso50001",
                f"Centrale 250 kW (6500 h sous pression), 47 fuites = 380 Nm3/h (31.67%). "
                f"4 actions ISO 50001 totalisant {c3.get('save', {}).get('gain_kwh_an', 291003)} kWh/an, "
                f"{c3.get('save', {}).get('gain_eur_an', 46560)} EUR/an, ROI {c3.get('save', {}).get('roi_mois', 3.7)} mois.",
            ),
            KBChunk(
                "cas4",
                "Étude de Cas 4 : Turboréacteur NASA C-MAPSS (FD001..FD004)",
                "/etudes-de-cas#case-turbofan-phm",
                f"Benchmark NASA C-MAPSS FD001..FD004. Weibull beta={c4.get('weibull_2p', {}).get('beta', 4.41)}, "
                f"GradientBoostingRegressor RMSE={c4.get('rul_rmse_fd001', 18.83)} cycles sur FD001, "
                f"gain CBM = -{c4.get('strat_ratio_5', {}).get('predictive', {}).get('gain_vs_corrective_pct', 80.0)}% vs correctif au ratio 5:1.",
            ),
        ])

    return chunks


class LocalRAGIndex:
    def __init__(self) -> None:
        self.chunks = build_corpus()
        self._df = Counter()
        self._tf = []
        for ch in self.chunks:
            toks = _tokenize(f"{ch.title} {ch.text}")
            c = Counter(toks)
            self._tf.append(c)
            for t in c:
                self._df[t] += 1

    def search(self, query: str, top_k: int = 3) -> List[KBChunk]:
        q_toks = _tokenize(query)
        if not q_toks:
            return self.chunks[:top_k]
        n_docs = len(self.chunks)
        scored = []
        for idx, ch in enumerate(self.chunks):
            tf = self._tf[idx]
            score = 0.0
            for t in q_toks:
                if t in tf:
                    idf = math.log(1.0 + (n_docs / (1.0 + self._df[t])))
                    score += (1.0 + math.log(tf[t])) * idf
            if score > 0:
                scored.append((score, ch))
        scored.sort(key=lambda x: x[0], reverse=True)
        if not scored:
            return self.chunks[:top_k]
        return [c for _, c in scored[:top_k]]
