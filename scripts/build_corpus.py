# -*- coding: utf-8 -*-
"""
Générateur automatique du corpus RAG 4H2M (Partie A).
Extrait et découpe de manière granulaire toutes les sources réelles du dépôt :
- 6 modules scientifiques (src/data/scientificModulesData.ts)
- 29 termes du glossaire FR/EN (src/data/glossary.ts)
- 20 références normatives & scientifiques (src/data/references.ts)
- 4 études de cas (src/data/caseStudies.ts, artifacts/cases_summary.json, cas1..4.html, data/cmapss)
- 8 calculateurs / simulateurs (formules, hypothèses, unités, limites)
- Documentation (README*.md, RAPPORT_FINAL_4H2M.md, AUDIT_GLOBAL_4H2M.md)
- Fiche « carte du site » (toutes les routes)
"""

import json
import os
import re
import subprocess
from datetime import datetime, timezone
from typing import Any, Dict, List

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_BACKEND = os.path.join(ROOT_DIR, "artifacts", "rag_corpus.json")
OUT_FRONTEND = os.path.join(ROOT_DIR, "src", "data", "ragCorpus.generated.json")

MODULE_ROUTES = {
    "module-1": "/module-1",
    "module-2": "/module-2",
    "module-3": "/module-3",
    "module-4": "/module-4",
    "module-5": "/module-5",
    "module-6": "/module-6",
    "Module 1": "/module-1",
    "Module 2": "/module-2",
    "Module 3": "/module-3",
    "Module 4": "/module-4",
    "Module 5": "/module-5",
    "Module 6": "/module-6",
}

SITE_MAP = [
    ("/", "Accueil — Portfolio 4H2M", "Présentation générale, jumeau machine connecté, accès aux 6 modules, 8 simulateurs, 4 études de cas et 4H2M AI."),
    ("/module-1", "Module 1 : Fondamentaux & Fiabilité (FMDS)", "NF EN 13306, MTBF, MTTR, disponibilité intrinsèque/opérationnelle, loi de Weibull R(t), AMDEC, LCC."),
    ("/module-2", "Module 2 : Maintenance 4.0 & GMAO 4.0", "Architecture IIoT, capteurs intelligents, Edge, MQTT Sparkplug B, OPC UA, jumeaux numériques, IEC 62443, GMAO."),
    ("/module-3", "Module 3 : Lean Maintenance, TPM, RCM & TRS/TRG", "8 piliers TPM, TRS vs TRG (AFNOR NF E60-182), 6 grandes pertes, RCM SAE JA1011, DMAIC, Pareto 80/20, Ishikawa 6M, 5S."),
    ("/module-4", "Module 4 : Maintenance Prédictive & Analyse Vibratoire", "ISO 20816-3, FFT, Kurtosis, MCSA, fréquences roulements SKF BPFI/BPFO/BSF/FTF (ISO 13373-2), thermographie, ultrasons."),
    ("/module-5", "Module 5 : PHM — Prognostics and Health Management", "Architecture ISO 13374 (OSA-CBM), Health Index HI(t), RUL stochastique, NASA C-MAPSS FD001..FD004, K-Means & GradientBoostingRegressor."),
    ("/module-6", "Module 6 : Management Énergétique ISO 50001", "Cycle PDCA ISO 50001:2018, SER/EnB & EnPI (ISO 50006), moteurs IE1–IE4 (IEC 60034-30-1), VFD, audit air comprimé & fuites."),
    ("/calculateurs", "Hub des 8 Calculateurs & Simulateurs Interactifs", "Calculateurs TRS/OEE, LCC, Fréquences roulements, Économies énergie, FFT, RUL, Weibull et Courbes moteurs IE1–IE5."),
    ("/etudes-de-cas", "Études de Cas Industrielles (Cas 1 à 4)", "Cas 1 (Moto-ventilateur 55 kW SKF 6312), Cas 2 (Ligne TRS/TRG), Cas 3 (Air comprimé 250 kW), Cas 4 (Turboréacteur NASA C-MAPSS)."),
    ("/gmao", "GMAO 4.0 & Supervision IIoT", "Parc équipements avec flag is_simulated explicite, création et cycle de vie des ordres de travail, ingestion simulée."),
    ("/ai-assistant", "4H2M AI — Assistant Scientifique RAG", "Interface conversationnelle complète avec niveaux (Débutant/Technicien/Ingénieur), FR/EN/AR, formules KaTeX et citations."),
    ("/glossaire", "Glossaire Technique Bilingue FR/EN", "29 termes et acronymes normés avec définitions, normes de référence et formules mathématiques."),
    ("/bibliographie", "Bibliographie & Normes Scientifiques", "20 références officielles ISO, IEC, AFNOR, IEEE, NASA avec DOI et liens vérifiés."),
    ("/createurs", "Les créateurs du projet — Équipe 4H2M", "Réalisé par 6 étudiants en 5ème année Génie Électrique et Automatisme (EA) à l'École Polytechnique de Sousse : Hanin Harbeoui, Hedi Baha Eddine Brahem, Haroun Benbli, Hsan Mokni, Mohamed Aziz Ammari et Mohamed Bouriga."),
    ("/rapport/Rapport_4H2M_Maintenance_4.0.pdf", "Rapport Technique Détaillé (PDF)", "Téléchargeable depuis l'accueil (/), le pied de page et la page /createurs via le bouton « Télécharger le rapport (PDF) ». Généré par npm run build:report."),
]

CALCULATORS_SPEC = [
    {
        "id": "calc-oee",
        "title": "Calculateur TRS / TRG (OEE) — AFNOR NF E60-182 & Nakajima",
        "module": "Module 3",
        "formula": "TRS = Disponibilité (Tf/Tr) × Performance (Cadence réelle / nominale) × Qualité (Bonnes / Totales) ; TRG = (Tf/To) × P × Q",
        "units": "Temps en heures (h), cadence en pièces/h, taux en %",
        "assumptions": "Distinction stricte entre Temps d'ouverture (To = 500 h), Temps requis (Tr = 460 h) et Temps de fonctionnement (Tf = 380 h). Cas 2 officiel : TRS = 63.47 %, TRG = 58.39 %.",
        "limits": "Ne comptabilise pas les causes logistiques externes hors temps requis dans le TRS (prises en compte dans le TRG/TRE).",
    },
    {
        "id": "calc-lcc",
        "title": "Calculateur LCC (Life Cycle Cost — Coût Global de Possession)",
        "module": "Module 1",
        "formula": "LCC = CAPEX + Σ_t (OPEX_énergie + C_maintenance_préventive + C_maintenance_corrective + C_indisponibilité) / (1 + r)^t",
        "units": "Coûts en €, durée de vie en années, taux d'actualisation r en %",
        "assumptions": "Actualisation financière constante sur l'horizon d'étude ; coûts moyens de panne constants par an (IEC 60300-3-3).",
        "limits": "Sensible à l'estimation des coûts indirects d'arrêt de production et au taux d'actualisation choisi.",
    },
    {
        "id": "calc-bearing",
        "title": "Calculateur Fréquences Caractéristiques de Roulements (ISO 13373-2)",
        "module": "Module 4",
        "formula": "BPFI = (Nb/2)·fr·(1 + (dw/Dm)·cos α) ; BPFO = (Nb/2)·fr·(1 - (dw/Dm)·cos α) ; BSF = (Dm/(2·dw))·fr·(1 - ((dw/Dm)·cos α)²) ; FTF = (fr/2)·(1 - (dw/Dm)·cos α)",
        "units": "fr = N/60 (Hz), dw et Dm en mm, α en degrés (°), fréquences en Hz",
        "assumptions": "Roulement sans glissement cinématique pur ; SKF 6312 (Nb=8, dw=22.225 mm, Dm=95.0 mm, α=0°, 1480 tr/min) -> BPFI=121.75 Hz, BPFO=75.58 Hz, BSF=49.83 Hz, FTF=9.45 Hz.",
        "limits": "Un léger glissement des billes (1–2 %) peut décaler les pics mesurés par rapport au calcul théorique.",
    },
    {
        "id": "calc-energy",
        "title": "Calculateur Économies Énergétiques (Moteurs IE1–IE4 & Air comprimé)",
        "module": "Module 6",
        "formula": "ΔP = P_meca · (1/η_ancien - 1/η_nouveau) ; Économie_kWh = ΔP · H_an ; CO2_évité = Économie_kWh · EF_réseau ; ROI = CAPEX / Gain_€/an",
        "units": "Puissance en kW, rendement η en %, heures H_an en h/an, énergie en kWh/an, CO2 en t/an, ROI en mois/ans",
        "assumptions": "Facteur de charge moyen constant ; air comprimé Cas 3 : 6 500 h sous pression, 47 fuites = 380 Nm³/h, 4 actions = 291 003 kWh/an (46 560 €/an, ROI 3.7 mois).",
        "limits": "Le gain d'un variateur VFD dépend du profil cubique de charge (pompes/ventilateurs centrifuges) et non d'un couple constant.",
    },
    {
        "id": "calc-fft",
        "title": "Simulateur Analyse Spectrale FFT Vibratoire",
        "module": "Module 4",
        "formula": "X(f) = ∫ x(t)·e^(-j·2π·f·t) dt ; sévérité globale v_RMS = √(1/T ∫ v²(t) dt)",
        "units": "Fréquence en Hz, amplitude vitesse en mm/s RMS, ordre harmonique en ×fr",
        "assumptions": "Balourd = pic à 1×fr ; désalignement = pics à 2×fr et 3×fr ; défaut roulement SKF 6312 = harmoniques BPFI 121.75 Hz.",
        "limits": "Signal synthétique pédagogique ; sur machine réelle, une fenêtre de Hanning et un échantillonnage >= 2.56×f_max sont requis.",
    },
    {
        "id": "calc-rul",
        "title": "Simulateur RUL / Pronostic PHM (Durée de Vie Résiduelle)",
        "module": "Module 5",
        "formula": "HI(t) ∈ [0, 1] ; RUL(t) = inf { Δt >= 0 | HI(t + Δt) <= HI_critique } ± 1.96·σ",
        "units": "Temps en heures ou cycles de vol, HI sans dimension, intervalle de confiance à 95 %",
        "assumptions": "Dégradation monotone stochastique accélérée après le point d'inflexion (ISO 13381-1).",
        "limits": "L'incertitude croît fortement lorsque l'horizon prédictif dépasse la fenêtre d'apprentissage.",
    },
    {
        "id": "calc-reliability",
        "title": "Simulateur Courbe de Fiabilité Weibull 2P & Courbe en Baignoire",
        "module": "Module 1",
        "formula": "R(t) = exp(-(t/η)^β) ; F(t) = 1 - R(t) ; h(t) = (β/η)·(t/η)^(β-1) ; MTTF = η·Γ(1 + 1/β)",
        "units": "t et η en heures ou cycles, β sans dimension (β<1 mortalité infantile, β=1 aléatoire, β>1 usure)",
        "assumptions": "Paramètre de localisation γ = 0 (Weibull 2 paramètres, IEC 61649).",
        "limits": "Suppose des conditions de sollicitation et d'environnement homogènes sur toute la durée de vie.",
    },
    {
        "id": "calc-motor",
        "title": "Courbes Performances Moteur IE1–IE5",
        "module": "Module 6",
        "formula": "η(charge) = P_utile / P_absorbée ; P_abs = √3 · U · I · cos φ",
        "units": "Rendement η en %, facteur de puissance cos φ sans dimension, charge en % Pn",
        "assumptions": "Alimentation triphasée 400 V / 50 Hz sinusoïdale, moteur asynchrone 4 pôles 1500 tr/min (IEC 60034-30-1).",
        "limits": "Les harmoniques d'un variateur peuvent légèrement dégrader le rendement par rapport aux courbes catalogue sinusoïdales.",
    },
]


def load_ts_data() -> Dict[str, Any]:
    cmd = ["node", os.path.join(ROOT_DIR, "scripts", "dump_ts_corpus.mjs")]
    res = subprocess.run(cmd, cwd=ROOT_DIR, capture_output=True, text=True, check=True, encoding="utf-8")
    return json.loads(res.stdout)


def make_chunk(
    cid: str,
    title: str,
    source: str,
    route: str,
    module: str,
    category: str,
    text: str,
    lang: str = "fr",
    level: str = "all",
    keywords: List[str] | None = None,
) -> Dict[str, Any]:
    return {
        "id": cid,
        "title": title.strip(),
        "source": source,
        "route": route,
        "module": module,
        "lang": lang,
        "level": level,
        "category": category,
        "keywords": keywords or [],
        "text": re.sub(r"\s+", " ", text).strip(),
    }


def build_chunks() -> List[Dict[str, Any]]:
    data = load_ts_data()
    chunks: List[Dict[str, Any]] = []

    # 1. Carte du site
    site_lines = [f"{r} ({t}) : {d}" for r, t, d in SITE_MAP]
    chunks.append(
        make_chunk(
            "sitemap-global",
            "Carte du site 4H2M — Toutes les pages et routes",
            "src/App.tsx",
            "/",
            "Plateforme",
            "sitemap",
            " | ".join(site_lines),
            keywords=["carte", "site", "navigation", "pages", "routes", "menu", "modules", "calculateurs"],
        )
    )
    for idx, (route, title, desc) in enumerate(SITE_MAP):
        chunks.append(
            make_chunk(
                f"sitemap-{idx}",
                f"Page {title}",
                "src/App.tsx",
                route,
                "Plateforme",
                "sitemap",
                f"Route {route} : {title}. Contenu : {desc}",
                keywords=[route.strip("/"), title],
            )
        )

    # 1b. Fiche dédiée « Les créateurs du projet »
    chunks.append(
        make_chunk(
            "creators-team-4h2m",
            "Les créateurs du portfolio 4H2M — Équipe 5ème année EA (École Polytechnique de Sousse)",
            "src/data/creators.ts",
            "/createurs",
            "Équipe 4H2M",
            "creators",
            (
                "Ce portfolio scientifique et industriel 4H2M (Maintenance 4.0) a été créé et réalisé par six étudiants "
                "en 5ème année Génie Électrique et Automatisme (EA) à l'École Polytechnique de Sousse, répartis en 3 binômes : "
                "Binôme 1 : Hanin Harbeoui et Hedi Baha Eddine Brahem ; "
                "Binôme 2 : Haroun Benbli et Hsan Mokni ; "
                "Binôme 3 : Mohamed Aziz Ammari et Mohamed Bouriga."
            ),
            keywords=[
                "createurs",
                "equipe",
                "team",
                "auteurs",
                "etudiants",
                "polytechnique",
                "sousse",
                "5eme annee",
                "ea",
                "Hanin Harbeoui",
                "Hedi Baha Eddine Brahem",
                "Haroun Benbli",
                "Hsan Mokni",
                "Mohamed Aziz Ammari",
                "Mohamed Bouriga",
            ],
        )
    )

    # 1c. Fiche dédiée « Rapport technique téléchargeable (PDF) »
    chunks.append(
        make_chunk(
            "rapport-pdf-4h2m",
            "Télécharger le Rapport Technique Détaillé 4H2M (PDF)",
            "scripts/build_report.mjs",
            "/rapport/Rapport_4H2M_Maintenance_4.0.pdf",
            "Documentation",
            "report",
            (
                "Le rapport technique détaillé du portfolio 4H2M (format A4, généré automatiquement par npm run build:report "
                "à partir des sources du dépôt) est téléchargeable au format PDF via le bouton « Télécharger le rapport (PDF) » "
                "présent sur la page d'accueil (/), dans le pied de page et sur la page des créateurs (/createurs). "
                "Fichier : /rapport/Rapport_4H2M_Maintenance_4.0.pdf."
            ),
            keywords=["rapport", "pdf", "telecharger", "download", "report", "document", "professeur"],
        )
    )

    # 2. Modules scientifiques (src/data/scientificModulesData.ts)
    modules_iter = data["modules"].values() if isinstance(data["modules"], dict) else data["modules"]
    for mod in modules_iter:
        mid = mod["moduleId"]
        mcode = mod["moduleCode"]
        route = MODULE_ROUTES.get(mid, "/")
        chunks.append(
            make_chunk(
                f"{mid}-intro",
                f"{mcode} — Introduction scientifique & objectifs",
                "src/data/scientificModulesData.ts",
                route,
                mcode,
                "module-intro",
                f"Contexte normatif : {mod['normativeContext']}. {mod['scientificIntro']} Objectifs : {'; '.join(mod['quantitativeObjectives'])}.",
                level="etudiant",
            )
        )
        for i, d in enumerate(mod["rigorousDefinitions"]):
            chunks.append(
                make_chunk(
                    f"{mid}-def-{i}",
                    f"{mcode} — Définition : {d['term']} ({d['standard']})",
                    "src/data/scientificModulesData.ts",
                    route,
                    mcode,
                    "definition",
                    f"{d['term']} [{d['standard']}] : {d['definition']} Note : {d['note']}",
                    level="debutant",
                    keywords=[d["term"], d["standard"]],
                )
            )
        comp = mod["comparisonTable"]
        comp_rows = [f"{r['feature']}: " + ", ".join(f"{c}={v}" for c, v in zip(comp["columns"][1:], r["values"])) for r in comp["rows"]]
        chunks.append(
            make_chunk(
                f"{mid}-comp",
                f"{mcode} — Comparatif : {comp['title']}",
                "src/data/scientificModulesData.ts",
                route,
                mcode,
                "comparison",
                f"{comp['title']} ({', '.join(comp['columns'])}) -> " + " | ".join(comp_rows),
                level="ingenieur",
            )
        )
        for f_item in mod["mathematicalFormulas"]:
            vars_txt = "; ".join(f"{v['symbol']} = {v['meaning']} ({v['unit']})" for v in f_item["variables"])
            ex = f_item["workedExample"]
            ex_txt = (
                f"Exemple ({ex['context']}) : entrées {json.dumps(ex['inputs'], ensure_ascii=False)} ; "
                f"étapes : {' -> '.join(ex['calculationSteps'])} ; résultat : {ex['numericalResult']} ; "
                f"interprétation : {ex['industrialInterpretation']}"
            )
            chunks.append(
                make_chunk(
                    f"{mid}-formula-{f_item['id']}",
                    f"{mcode} — Formule : {f_item['name']}",
                    "src/data/scientificModulesData.ts",
                    route,
                    mcode,
                    "formula",
                    f"Formule : {f_item['symbolicFormula']}. Variables : {vars_txt}. Hypothèses : {'; '.join(f_item['assumptions'])}. {ex_txt}",
                    level="ingenieur",
                    keywords=[f_item["name"], f_item["id"]],
                )
            )
        crit = mod["criticalAnalysis"]
        for k, label in [("advantages", "Avantages"), ("limitations", "Limites"), ("constraints", "Contraintes")]:
            txt = " | ".join(f"{x['title']}: {x['detail']}" for x in crit[k])
            chunks.append(
                make_chunk(
                    f"{mid}-crit-{k}",
                    f"{mcode} — Analyse critique ({label})",
                    "src/data/scientificModulesData.ts",
                    route,
                    mcode,
                    "critical-analysis",
                    f"{label} du {mcode} : {txt}",
                    level="ingenieur",
                )
            )
        for i, rec in enumerate(mod["practicalRecommendations"]):
            chunks.append(
                make_chunk(
                    f"{mid}-rec-{i}",
                    f"{mcode} — Recommandation : {rec['phase']} ({rec['step']})",
                    "src/data/scientificModulesData.ts",
                    route,
                    mcode,
                    "recommendation",
                    f"Action : {rec['action']}. Pièges à éviter : {rec['pitfallsToAvoid']}. Norme : {rec['applicableStandard']}.",
                    level="technicien",
                )
            )

    # 3. Glossaire FR/EN
    for term in data["glossary"]:
        acr = f"[{term['acronym']}] " if term.get("acronym") else ""
        formula = f" Formule : {term['formula']}." if term.get("formula") else ""
        chunks.append(
            make_chunk(
                f"glossary-{term['id']}",
                f"Glossaire {acr}{term['termFr']} / {term['termEn']}",
                "src/data/glossary.ts",
                f"/glossaire#{term['id']}",
                term["category"],
                "glossary",
                f"{acr}{term['termFr']} (EN: {term['termEn']}, catégorie {term['category']}) : {term['definition']} Référence : {term.get('standardReference', 'N/A')}.{formula}",
                lang="fr/en",
                level="debutant",
                keywords=[k for k in [term.get("acronym", ""), term["termFr"], term["termEn"], term["id"]] if k],
            )
        )

    # 4. Bibliographie & Normes
    for ref in data["references"]:
        mod_label = ref["modules"][0] if ref.get("modules") else "Transversal"
        chunks.append(
            make_chunk(
                f"ref-{ref['id']}",
                f"Norme/Référence : {ref['citationShort']} — {ref['title']}",
                "src/data/references.ts",
                f"/bibliographie#{ref['id']}",
                mod_label,
                "reference",
                f"{ref['title']} ({ref['authors']}, {ref['year']}, {ref['type']}, {ref['publisherOrJournal']}). Points clés : {ref['keyTakeaways']} Lien : {ref['doiOrUrl']}",
                level="ingenieur",
                keywords=[ref["citationShort"], ref["id"], ref["type"]],
            )
        )

    # 5. Études de cas (src/data/caseStudies.ts + cases_summary.json + data/cmapss)
    summary_path = os.path.join(ROOT_DIR, "artifacts", "cases_summary.json")
    summary_data = {}
    if os.path.isfile(summary_path):
        with open(summary_path, "r", encoding="utf-8") as f:
            summary_data = json.load(f)

    for idx, cs in enumerate(data["caseStudies"], start=1):
        cid = cs["id"]
        route = f"/etudes-de-cas#{cid}"
        mod_name = f"Cas {idx}"
        nature = "Données réelles ouvertes NASA C-MAPSS (FD001..FD004)" if idx == 4 else "Simulation analytique et physique représentative à visée pédagogique"
        chunks.append(
            make_chunk(
                f"case-{idx}-context",
                f"{cs['title']} — Contexte & Données",
                "src/data/caseStudies.ts",
                route,
                mod_name,
                "case-study",
                f"Équipement : {cs['equipment']} ({cs['category']}). Nature des données : {nature}. Problématique : {cs['problemStatement']} Paramètres : {json.dumps(cs['inputParameters'], ensure_ascii=False)}.",
                level="debutant",
                keywords=[cid, f"cas {idx}", cs["equipment"]],
            )
        )
        chunks.append(
            make_chunk(
                f"case-{idx}-method",
                f"{cs['title']} — Méthodologie & Normes",
                "src/data/caseStudies.ts",
                route,
                mod_name,
                "case-study",
                f"Méthodologie : {' | '.join(cs['analysisMethodology'])}. Normes applicables : {', '.join(cs['applicableStandards'])}. Limites : {cs['limitations']}",
                level="ingenieur",
                keywords=[cid, f"cas {idx}"] + cs["applicableStandards"],
            )
        )
        for k_i, calc in enumerate(cs["keyCalculations"]):
            chunks.append(
                make_chunk(
                    f"case-{idx}-calc-{k_i}",
                    f"{cs['title']} — Calcul : {calc['label']}",
                    "src/data/caseStudies.ts",
                    route,
                    mod_name,
                    "calculation",
                    f"{calc['label']} : formule {calc['formula']} -> résultat {calc['result']}. Explication : {calc['explanation']}",
                    level="ingenieur",
                    keywords=[cid, f"cas {idx}", calc["label"]],
                )
            )
        chunks.append(
            make_chunk(
                f"case-{idx}-conclusions",
                f"{cs['title']} — Interprétations & Recommandations",
                "src/data/caseStudies.ts",
                route,
                mod_name,
                "case-study",
                f"Interprétations : {' | '.join(cs['interpretations'])}. Recommandations : {' | '.join(cs['recommendations'])}.",
                level="technicien",
                keywords=[cid, f"cas {idx}"],
            )
        )

        # Payload chiffré exact issu de cases_summary.json / public/etudes/casX.html
        ckey = f"cas{idx}"
        if ckey in summary_data:
            chunks.append(
                make_chunk(
                    f"case-{idx}-payload",
                    f"Cas {idx} — Indicateurs numériques vérifiés (Python/HTML)",
                    f"public/etudes/cas{idx}.html",
                    route,
                    mod_name,
                    "case-metrics",
                    f"Valeurs exactes calculées par cas{idx}_generer.py ({nature}) : {json.dumps(summary_data[ckey], ensure_ascii=False)}",
                    level="ingenieur",
                    keywords=[cid, f"cas {idx}", ckey],
                )
            )

    # Inventaire réel data/cmapss
    cmapss_dir = os.path.join(ROOT_DIR, "data", "cmapss")
    if os.path.isdir(cmapss_dir):
        files = sorted(os.listdir(cmapss_dir))
        chunks.append(
            make_chunk(
                "dataset-cmapss",
                "Jeu de données réel NASA C-MAPSS (data/cmapss)",
                "data/cmapss",
                "/etudes-de-cas#case-turbofan-phm",
                "Cas 4",
                "dataset",
                f"Fichiers présents dans data/cmapss : {', '.join(files)}. Contient les séries multivariées (3 réglages opérationnels + 21 capteurs) des turboréacteurs FD001 à FD004 jusqu'à défaillance.",
                level="ingenieur",
                keywords=["cmapss", "fd001", "fd002", "fd003", "fd004", "nasa", "data"],
            )
        )

    # 6. 8 Calculateurs & Simulateurs
    for calc in CALCULATORS_SPEC:
        chunks.append(
            make_chunk(
                calc["id"],
                calc["title"],
                "src/pages/Calculateurs.tsx",
                "/calculateurs",
                calc["module"],
                "calculator",
                f"{calc['title']} ({calc['module']}). Formule : {calc['formula']}. Unités : {calc['units']}. Hypothèses : {calc['assumptions']}. Limites : {calc['limits']}",
                level="technicien",
                keywords=[calc["id"], calc["title"], calc["module"]],
            )
        )

    # 7. Documentation du dépôt (README*.md, RAPPORT_FINAL_4H2M.md, AUDIT_GLOBAL_4H2M.md)
    doc_files = ["README.md", "README_ETUDES.md", "RAPPORT_FINAL_4H2M.md", "AUDIT_GLOBAL_4H2M.md"]
    for doc_name in doc_files:
        doc_path = os.path.join(ROOT_DIR, doc_name)
        if not os.path.isfile(doc_path):
            continue
        with open(doc_path, "r", encoding="utf-8") as f:
            content = f.read()
        sections = re.split(r"\n(?=##\s+)", content)
        for s_idx, sec in enumerate(sections):
            sec_clean = sec.strip()
            if len(sec_clean) < 40:
                continue
            first_line = sec_clean.splitlines()[0].lstrip("# ").strip()
            chunks.append(
                make_chunk(
                    f"doc-{doc_name}-{s_idx}",
                    f"{doc_name} — {first_line[:90]}",
                    doc_name,
                    "/",
                    "Documentation",
                    "documentation",
                    sec_clean[:1200],
                    level="ingenieur",
                    keywords=[doc_name, first_line],
                )
            )

    return chunks


def main() -> None:
    chunks = build_chunks()
    payload = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "total_chunks": len(chunks),
        "chunks": chunks,
    }
    os.makedirs(os.path.dirname(OUT_BACKEND), exist_ok=True)
    with open(OUT_BACKEND, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    with open(OUT_FRONTEND, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"[build_corpus] OK: {len(chunks)} chunks générés -> {OUT_BACKEND} & {OUT_FRONTEND}")


if __name__ == "__main__":
    main()
