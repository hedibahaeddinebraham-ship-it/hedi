# -*- coding: utf-8 -*-
"""Base de connaissances RAG hybride 4H2M (BM25 + synonymes FR/EN + re-classement)."""

import json
import math
import os
import re
import unicodedata
from collections import Counter
from dataclasses import dataclass, field
from typing import Dict, List, Tuple

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
CORPUS_JSON_PATH = os.path.join(ROOT_DIR, "artifacts", "rag_corpus.json")

_TOKEN_RE = re.compile(r"[a-zA-Z0-9.-]+")

SYNONYM_GROUPS: List[List[str]] = [
    ["trs", "oee", "rendement", "synthetique", "effectiveness"],
    ["trg", "tre", "ouverture"],
    ["roulement", "bearing", "skf", "6312", "bpfi", "bpfo", "bsf", "ftf"],
    ["vibration", "vibratoire", "fft", "spectre", "spectrum", "20816", "rms"],
    ["fiabilite", "reliability", "weibull", "mttf", "mtbf", "fmds"],
    ["reparation", "repair", "mttr", "disponibilite", "availability"],
    ["energie", "energy", "50001", "50006", "enpi", "ser", "compresseur", "compressor", "fuites", "leaks"],
    ["rul", "phm", "cmapss", "c-mapss", "turboreacteur", "turbofan", "pronostic", "prognostics", "fd001"],
    ["gmao", "cmms", "ordre", "travail", "work", "iiot", "mqtt", "opcua", "opc"],
    ["lean", "tpm", "rcm", "dmaic", "pareto", "ishikawa", "5s", "smed"],
    ["calculateur", "calculateurs", "simulateur", "simulateurs", "calculator", "formula", "formule"],
    ["carte", "site", "sitemap", "navigation", "pages", "routes", "modules"],
    ["createur", "createurs", "equipe", "team", "auteur", "auteurs", "etudiants", "polytechnique", "sousse"],
    ["rapport", "pdf", "telecharger", "download", "report", "document"],
]

SYNONYM_MAP: Dict[str, List[str]] = {}
for grp in SYNONYM_GROUPS:
    for w in grp:
        SYNONYM_MAP[w] = [x for x in grp if x != w]

DOMAIN_HINTS: List[str] = sorted(
    set(
        [w for grp in SYNONYM_GROUPS for w in grp]
        + [
            "maintenance", "4h2m", "iso", "afnor", "nf", "iec", "ieee", "sae", "astm",
            "nf", "13306", "13374", "13373", "13381", "14224", "55000", "60812", "62443",
            "e60", "182", "amdec", "fmea", "ipr", "lcc", "tco", "kurtosis", "mcsa",
            "cbm", "correctif", "preventif", "predictif", "conditionnel", "glossaire",
            "bibliographie", "etude", "cas", "module", "capteur", "thermographie",
            "ultrason", "moteur", "ie1", "ie2", "ie3", "ie4", "vfd", "rmse", "kmeans",
            "gradient", "norme", "standard", "simule", "simulation", "nasa", "hi",
            "portfolio", "cree", "realise", "hanin", "hedi", "haroun", "hsan", "mohamed",
            "harbeoui", "brahem", "benbli", "mokni", "ammari", "bouriga", "creator", "creators",
        ]
    )
)


def _strip_accents(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text)
    return "".join(c for c in nfkd if not unicodedata.combining(c))


def tokenize(text: str) -> List[str]:
    cleaned = _strip_accents(text.lower())
    return [t for t in _TOKEN_RE.findall(cleaned) if len(t) > 1]


@dataclass
class KBChunk:
    id: str
    title: str
    route: str
    text: str
    source: str = ""
    module: str = ""
    lang: str = "fr"
    level: str = "all"
    category: str = "general"
    keywords: List[str] = field(default_factory=list)


def load_corpus_chunks() -> List[KBChunk]:
    if os.path.isfile(CORPUS_JSON_PATH):
        with open(CORPUS_JSON_PATH, "r", encoding="utf-8") as f:
            payload = json.load(f)
        return [
            KBChunk(
                id=c["id"],
                title=c["title"],
                route=c["route"],
                text=c["text"],
                source=c.get("source", ""),
                module=c.get("module", ""),
                lang=c.get("lang", "fr"),
                level=c.get("level", "all"),
                category=c.get("category", "general"),
                keywords=c.get("keywords", []),
            )
            for c in payload.get("chunks", [])
        ]
    return [
        KBChunk("fallback-1", "Module 1 : Fondamentaux", "/module-1", "NF EN 13306, MTBF, MTTR, Weibull, AMDEC.", module="Module 1"),
        KBChunk("fallback-2", "Cas 1 : SKF 6312", "/etudes-de-cas#case-motor-55kw", "SKF 6312 BPFI 121.75 Hz, BPFO 75.58 Hz.", module="Cas 1"),
    ]


class LocalRAGIndex:
    def __init__(self) -> None:
        self.chunks = load_corpus_chunks()
        self._df: Counter = Counter()
        self._tf: List[Counter] = []
        self._doc_lens: List[int] = []
        for ch in self.chunks:
            kw_str = " ".join(ch.keywords)
            toks = tokenize(f"{ch.title} {ch.title} {kw_str} {ch.module} {ch.text}")
            c = Counter(toks)
            self._tf.append(c)
            self._doc_lens.append(len(toks) or 1)
            for t in c:
                self._df[t] += 1
        self._avg_dl = (sum(self._doc_lens) / len(self._doc_lens)) if self.chunks else 1.0

    def is_in_domain(self, query: str) -> bool:
        toks = set(tokenize(query))
        return any(t in DOMAIN_HINTS for t in toks)

    def _detect_boost_targets(self, query: str) -> Tuple[List[str], List[str], List[str]]:
        q_norm = _strip_accents(query.lower())
        mod_boosts: List[str] = []
        route_boosts: List[str] = []
        cat_boosts: List[str] = []
        for i in range(1, 7):
            if f"module {i}" in q_norm or f"module-{i}" in q_norm or f"m{i}" in q_norm.split():
                mod_boosts.extend([f"Module {i}", f"M{i}"])
                route_boosts.append(f"/module-{i}")
        for i in range(1, 5):
            if f"cas {i}" in q_norm or f"case {i}" in q_norm or f"cas{i}" in q_norm:
                mod_boosts.append(f"Cas {i}")
        if "6312" in q_norm or "bpfi" in q_norm:
            mod_boosts.append("Cas 1")
            route_boosts.append("/etudes-de-cas#case-motor-55kw")
        if "fft" in q_norm:
            route_boosts.append("/calculateurs")
            cat_boosts.append("calculator")
        if any(w in q_norm for w in ["roi", "economie", "annuelle", "gain", "rmse", "kwh"]):
            cat_boosts.append("case-metrics")
        if any(w in q_norm for w in ["calcul", "formule", "bpfi", "trs", "trg", "rmse", "mtbf", "mttr", "oee", "rul"]):
            cat_boosts.extend(["formula", "calculation", "calculator", "case-metrics"])
        if any(w in q_norm for w in ["carte", "sitemap", "pages", "navigation", "trouve"]):
            cat_boosts.append("sitemap")
        if any(w in q_norm for w in ["createur", "equipe", "team", "auteur", "polytechnique", "sousse", "cree", "realise"]):
            route_boosts.append("/createurs")
            cat_boosts.append("creators")
        if any(w in q_norm for w in ["rapport", "pdf", "telecharger", "download", "report"]):
            route_boosts.append("/rapport/Rapport_4H2M_Maintenance_4.0.pdf")
            cat_boosts.append("report")
        return mod_boosts, route_boosts, cat_boosts

    def search_with_scores(
        self, query: str, top_k: int = 6, level: str = "technicien"
    ) -> List[Tuple[float, KBChunk]]:
        q_toks = tokenize(query)
        if not q_toks:
            return [(1.0, c) for c in self.chunks[:top_k]]

        expanded: Dict[str, float] = {}
        for t in q_toks:
            expanded[t] = max(expanded.get(t, 0.0), 1.0)
            for syn in SYNONYM_MAP.get(t, []):
                expanded[syn] = max(expanded.get(syn, 0.0), 0.45)

        n_docs = len(self.chunks)
        k1, b = 1.5, 0.75
        mod_boosts, route_boosts, cat_boosts = self._detect_boost_targets(query)
        scored: List[Tuple[float, KBChunk]] = []

        for idx, ch in enumerate(self.chunks):
            tf = self._tf[idx]
            dl = self._doc_lens[idx]
            score = 0.0
            for term, weight in expanded.items():
                if term in tf:
                    f = tf[term]
                    df = self._df[term]
                    idf = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))
                    bm25 = (f * (k1 + 1.0)) / (f + k1 * (1.0 - b + b * (dl / self._avg_dl)))
                    score += weight * idf * bm25

            if score <= 0:
                continue

            if mod_boosts and any(mb.lower() in ch.module.lower() for mb in mod_boosts):
                score *= 1.65
                if ch.category in {"case-study", "case-metrics", "calculation", "module-intro"}:
                    score *= 1.3
            if route_boosts and any(ch.route.startswith(rb) for rb in route_boosts):
                score *= 1.45
            if cat_boosts and ch.category in cat_boosts:
                score *= 1.85 if ch.category == "case-metrics" else 1.45
            if ch.level == level or (level == "etudiant" and ch.level == "technicien"):
                score *= 1.1

            scored.append((score, ch))

        scored.sort(key=lambda x: x[0], reverse=True)
        return scored[:top_k]

    def search(self, query: str, top_k: int = 6, level: str = "technicien") -> List[KBChunk]:
        return [c for _, c in self.search_with_scores(query, top_k=top_k, level=level)]
