# ROADMAP 4H2M — PLAN DE DÉVELOPPEMENT PROGRESSIF

Ce document organise l'évolution du projet **4H2M — Maintenance Industrielle 4.0 & Fiabilité** par lots progressifs et contrôlés, conformément à l'audit [AUDIT_GLOBAL_4H2M.md](file:///c:/Users/Asus/.gemini/antigravity-ide/scratch/portfolio-maintenance-4-0/AUDIT_GLOBAL_4H2M.md).

**Légende des statuts :** `à faire` | `en cours` | `terminé`

---

## Phase 0 — Initialisation & Audit (Préalable)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **P0.1** | Audit global technique, scientifique et normatif | Analyser tout le dépôt, identifier les écarts mathématiques/normatifs, bugs UI et risques | `AUDIT_GLOBAL_4H2M.md`, tout le dépôt | Aucune | Audit complet documenté avec preuves fichier/ligne | Tous les écarts vérifiés dans le code réel ; aucune fonctionnalité inventée | `terminé` |
| **P0.2** | Planification structurée | Établir la feuille de route par lots avec critères mesurables | `ROADMAP_4H2M.md` | P0.1 | Plan séquencé par lots (1 à 9) | Chaque tâche précise fichiers, dépendances, critères et statut | `terminé` |
| **P0.3** | Mise sous contrôle de version Git | Installer/activer Git (`git init`) et créer le commit initial de référence avant tout refactoring | `.gitignore`, ensemble du dépôt | P0.2, validation utilisateur | Historique Git opérationnel avec point de restauration initial (`f80f154`) | `git status` propre, tag `v0.1-audit-baseline` créé | `terminé` |

---

## Matrice des décisions nécessitant une validation humaine & Dépendances

| ID Décision | Sujet | Lot(s) bloqué(s) / impacté(s) | Options possibles | Statut validation |
|---|---|---|---|---|
| **D1** | **Cas 2 — TRS vs TRG (`63,47 %` vs `58,4 %`)** | **L1.2**, L2.3, L5.1 | Option A (recommandée) : conserver les durées actuelles (`TRS = 63,47 %` sur `460 h` requises, `TRG = 58,39 %` sur `500 h` d'ouverture) et mettre à jour textes/pyramide. Option B : ajuster les pannes pour obtenir un TRS réel de `58,4 %`. | `En attente avant L1.2` |
| **D2** | **Cas 1 — Géométrie SKF 6312 (`d=22,225 mm` vs `22,0 mm`)** | **L1.1** | Vérification catalogue SKF 6312 : `Z = 8`, `d_w = 22,225 mm (7/8")`, `D_m = 95,0 mm`, `α = 0°` → `BPFI = 4,9358·fr (121,75 Hz)`, `BPFO = 3,0642·fr (75,58 Hz)`. Remplacement des anciennes valeurs erronées `118,2 / 79,1 Hz` (`4,79 / 3,21 × fr`). | `Résolue par vérification catalogue SKF (L1.1)` |
| **D3** | **Cas 4 — Simulation économique CBM & alignement ML** | **L2.1**, L2.2 | Corriger `simulate_maintenance_strategies()` pour projeter la durée de vie jusqu'au seuil `RUL = 25` et aligner la documentation sur `GradientBoostingRegressor` (avant extension `FD002/FD004`). | `En attente avant L2.1` |
| **D4** | **Architecture Backend / BDD & Fournisseur IA** | **L6.2**, **L7.1**, L8.1, L9.1 | Choix PostgreSQL + TimescaleDB vs InfluxDB ; choix fournisseur IA principal (OpenAI vs Ollama local). | `En attente avant L6/L7` |
| **D5** | **Mutualisation Plotly dans le livrable hors-ligne** | **L5.1** | Conserver Plotly embarqué dans chaque `casX.html` (~4,8 Mo/fichier) ou mutualiser `plotly.min.js` en local pour réduire la taille totale. | `En attente avant L5` |

### Graphe synthétique des dépendances entre lots
`P0.1 → P0.2 → P0.3 (Git) → [L1.1 (D2) → L1.2 (D1) → L1.3 → L1.4] → [L2.1 (D3) → L2.2 → L2.3] → L3.1..L3.3 → L4.1..L4.3 → L5.1 (D5) → L6.1..L6.3 (D4) → L7..L9 (D4)`

---

## Lot 1 — Fiabilisation scientifique & normative (Priorité 1)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **L1.1** | Correction Cas 1 (Roulement SKF 6312) | Aligner géométrie réelle SKF 6312 ($N_b=8, d=22,225\text{ mm}, D=95\text{ mm}, \alpha=0^\circ$), formules BPFI/BPFO/BSF/FTF, textes latéraux, SVG, `caseStudies.ts`, `Module4Predictive.tsx`, `FFTSimulator.tsx` et `BearingFrequencyCalculator.tsx` | `cas1_generer.py`, `src/data/caseStudies.ts`, `src/pages/Module4Predictive.tsx`, `src/components/interactive/FFTSimulator.tsx`, `src/components/interactive/BearingFrequencyCalculator.tsx`, `src/utils/bearingKinematics.ts` | P0.3, D2 | 100 % de cohérence entre calcul cinématique, spectre FFT, simulateurs et fiches | Écart nul entre Python, TypeScript/React et `caseStudies.ts` + tests unitaires passants | `en cours` |
| **L1.2** | Correction Cas 2 (TRS vs TRG & pertes) | Lever la confusion `63,47 %` (TRS) vs `58,4 %` (TRG), corriger `gain_trs_pts`, unifier les comptages d'arrêts et supprimer les `120 min` ajoutées arbitrairement | `cas2_generer.py`, `src/data/caseStudies.ts`, `src/components/interactive/OEECalculator.tsx`, `src/data/glossary.ts` | Décision D1 | Calcul TRS conforme AFNOR NF E60-182 avec TRG affiché distinctement | $D \times P \times Q = \text{TRS}$ vérifié à `0,01 %` près partout | `à faire` |
| **L1.3** | Correction Cas 3 (Air comprimé & ROI) | Corriger le taux de fuite annuel vs débit nominal (`380 Nm³/h`), chiffrer les 4 actions annoncées et harmoniser avec `EnergySavingsCalculator.tsx` | `cas3_generer.py`, `src/data/caseStudies.ts`, `src/components/interactive/EnergySavingsCalculator.tsx` | P0.3 | Bilans kWh, €, CO₂ et ROI cohérents et traçables entre Python et React | Même jeu d'entrée produit les mêmes économies en Python et dans le calculateur | `à faire` |
| **L1.4** | Audit & assainissement normatif global | Remplacer `NF B05-411` par `NF E60-182` ; corriger `EN 15316` et `IEC 60068-2-1` dans `Module4Predictive.tsx` ; vérifier `ISO 10393`, `ISO 20816-3`, `IEC 62443`, `FAA AC 120-17A` ; ajouter fiches `ISO 55000/55001`, `ISO 14224`, `ISO 50006` | `src/components/interactive/OEECalculator.tsx`, `src/data/glossary.ts`, `src/pages/Module4Predictive.tsx`, `src/data/references.ts`, `src/data/caseStudies.ts`, `src/data/scientificModulesData.ts` | P0.3 | Toutes les normes citées sont vérifiées et distinguent exigence, recommandation et hypothèse | 0 norme erronée ou hors domaine ; URLs/DOIs contrôlés | `à faire` |

---

## Lot 2 — Corrections & harmonisation des études de cas (Priorités 1 & 2)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **L2.1** | Correction simulation CBM Cas 4 & description ML | Corriger `simulate_maintenance_strategies()` (fin de vie projetée jusqu'au seuil RUL) ; remplacer le texte latéral figé `-38.2%` par la valeur calculée ; aligner la méthodologie sur `GradientBoostingRegressor` | `cas4_generer.py`, `src/data/caseStudies.ts` | Décision D3 | Résultats CBM cohérents sur tous ratios $C_c/C_p$, description fidèle au modèle réel | Gain coût/cycle CBM cohérent et vérifié sur tous ratios | `à faire` |
| **L2.2** | Pipeline multi-datasets C-MAPSS (`FD001..FD004`) | Étendre `cas4_generer.py` avec normalisation par régime opératoire (clustering K-Means sur `op_setting_1..3` pour `FD002`/`FD004`) et générer le tableau benchmark réel | `cas4_generer.py`, `data/cmapss/*` | L2.1 | Support réel de `FD001` à `FD004` et tableau comparatif calculé (plus statique) | Exécution CLI réussie sur `FD001..FD004` avec métriques RMSE et Score NASA réels | `à faire` |
| **L2.3** | Harmonisation structurelle Cas 1 à 4 | Appliquer les 10 sections communes aux 4 cas ; ajouter mini-calculateurs et module « Rejouer » dans Cas 2 et Cas 3 | `cas1_generer.py`..`cas4_generer.py` | L1.1–L1.3, L2.1 | Parité fonctionnelle et structurelle complète entre les 4 rapports HTML | Chaque cas offre 10 sections harmonisées, SVG clavier/souris, calculateurs, rejeu et tri | `à faire` |

---

## Lot 3 — Corrections UI/UX, navigation & thème (Priorités 1 & 2)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **L3.1** | Correctifs bugs React (`Bibliographie`, ancres, `Ctrl+K`) | Corriger `TYPE_COLORS` dans `Bibliographie.tsx` ; lire `useLocation().hash` dans `EtudesDeCas`, `Glossaire`, `Bibliographie` ; activer `Ctrl+K` global dans `App.tsx` ; corriger libellés `GlobalSearchModal.tsx` | `src/pages/Bibliographie.tsx`, `src/pages/EtudesDeCas.tsx`, `src/pages/Glossaire.tsx`, `src/App.tsx`, `src/components/common/GlobalSearchModal.tsx` | L1.4 | Tous les liens internes, filtres, badges et raccourcis fonctionnent | Navigation directe vers `#id` et ouverture `Ctrl+K` vérifiées | `à faire` |
| **L3.2** | Support complet thème clair (`.light`) & responsive | Remplacer les classes sombres figées (`bg-slate-900`, `text-white`) par des classes/variables compatibles `.dark`/`.light` sur toutes les pages et composants | `src/index.css`, `src/components/layout/*`, `src/pages/*`, `src/components/interactive/*` | L3.1 | Contraste WCAG conforme en mode clair comme en mode sombre sur mobile et desktop | Inspection visuelle clair/sombre sans texte illisible ni débordement | `à faire` |
| **L3.3** | Nettoyage dépendances & outillage | Retirer les paquets inutilisés (`framer-motion`, `clsx`, `tailwind-merge` ou les exploiter), éliminer les 111 warnings `oxlint`, corriger `.vscode/launch.json` et `README.md` | `package.json`, `.oxlintrc.json`, `.vscode/launch.json`, `README.md`, composants concernés | L3.2 | `npm run lint` à 0 erreur et 0 warning ; build `vite build` propre | `npm run lint`, `npx tsc --noEmit` et `npm run build` à 0 warning/erreur | `à faire` |

---

## Lot 4 — Stratégie de tests automatisés (Priorité 2)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **L4.1** | Suite de tests Python (`pytest`) | Tester formules cinématiques, calcul TRS/TRG, bilans ISO 50001, MLE Weibull, `simulate_maintenance_strategies` et validité JSON des HTML générés | `tests/python/test_cas1.py`..`test_cas4.py`, `requirements-dev.txt` | L1.1–L2.3 | Couverture unitaire complète des modèles analytiques Python | `pytest` passe à 100 % avec assertions déterministes | `à faire` |
| **L4.2** | Suite de tests React/TS (`Vitest` + RTL) | Extraire la logique mathématique pure dans `src/utils/` et la tester avec `Vitest`, tester les 8 calculateurs et la recherche globale | `vitest.config.ts`, `src/utils/*`, `src/**/*.test.tsx`, `package.json` | L3.1 | Tests unitaires et composants rapides exécutables en CI | `npm run test` passe à 100 % | `à faire` |
| **L4.3** | Tests E2E (`Playwright`) | Tester toutes les routes, le changement de thème synchronisé avec les iframes, la recherche, le mobile drawer et l'ouverture `file://` du livrable | `playwright.config.ts`, `tests/e2e/*.spec.ts` | L3.2, L4.2 | Non-régression automatisée desktop (1440×900) et mobile (390×844) | 0 erreur console, 100 % des graphes Plotly/Recharts rendus | `à faire` |

---

## Lot 5 — Harmonisation & synchronisation automatique (Priorité 2)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **L5.1** | Source unique de vérité (`artifacts/cases_summary.json`) | Faire exporter par Python un JSON maître consommé par React (`src/data/caseStudies.ts`) et par `livrable_etudes_de_cas` | `cas1..4_generer.py`, `src/data/caseStudies.ts`, `scripts/sync_all.py` | L2.3, L4.1 | Zéro divergence possible entre chiffres Python, fiches React et livrable | Script `python scripts/sync_all.py` régénère HTML + JSON + livrable sans écart | `à faire` |

---

## Lot 6 — Assistant IA explicatif « 4H2M AI » (Mission transversale)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **L6.1** | Base de connaissances & Index RAG 4H2M | Extraire et chunker le contenu réel (M1–M6, 29 termes glossaire, 15 références, 8 calculateurs, JSON des 4 cas) avec métadonnées de citations internes | `backend/app/rag/*`, `scripts/build_kb.py` | L5.1 | Index vectoriel/BM25 local citant routes et formules exactes | Taux de rappel vérifié sur 30 questions types FR/EN | `à faire` |
| **L6.2** | Micro-service FastAPI IA multi-fournisseurs | Implémenter `/api/ai/chat` avec adaptateurs interchangeables (OpenAI API / Ollama local / fallback déterministe), rate-limiting, garde-fous anti-hallucination et `.env` | `backend/app/main.py`, `backend/app/ai/*`, `.env.example` | L6.1 | API sécurisée sans aucune clé exposée côté frontend | Tests `pytest` sur prompts adversariaux, coupure fournisseur et respect des règles | `à faire` |
| **L6.3** | Interface Chat flottante + Page `/ai-assistant` | Ajouter bouton flottant global, tiroir conversationnel, suggestions, niveaux (`débutant`/`étudiant`/`ingénieur`), multi-langue (FR/EN/AR), copie et liens internes | `src/components/ai/AIAssistantWidget.tsx`, `src/pages/AIAssistant.tsx`, `src/App.tsx`, `src/components/layout/Navbar.tsx` | L6.2 | Expérience IA intégrée et responsive conforme à l'identité **4H2M AI** | Tests Playwright de bout en bout (session, liens internes, fallback erreur) | `à faire` |

---

## Lot 7 — Backend industriel & Base de données (Priorité 3)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **L7.1** | Étude & schéma PostgreSQL + TimescaleDB | Définir schémas relationnels (équipements, utilisateurs RBAC, gammes, OT, stocks) et hypertables séries temporelles (avec flag `is_simulated`) | `backend/app/db/models.py`, `migrations/*`, `docker-compose.yml` | Décision D4, L6.2 | Stockage hybride relationnel + timeseries opérationnel | Migrations Alembic propres ; benchmarks d'insertion/requête validés | `à faire` |
| **L7.2** | API CRUD Équipements, Auth & Indicateurs | Exposer endpoints REST documentés OpenAPI pour actifs, KPIs maintenance et historique des analyses | `backend/app/routers/*` | L7.1 | API FastAPI testable sous Swagger UI | Couverture `pytest` API > 85 % | `à faire` |

---

## Lot 8 — Acquisition industrielle & Protocoles OT (Priorité 3)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **L8.1** | Connecteurs MQTT & OPC UA + Simulateur IIoT séparé | Implémenter clients d'ingestion MQTT (Sparkplug B) et OPC UA (`asyncua`), avec simulateur de flux explicite distinct des capteurs réels | `backend/app/ingestion/*`, `docker-compose.yml` (Mosquitto) | L7.1 | Ingestion temps réel historisée dans TimescaleDB avec alertes seuils ISO 20816 | Tests d'intégration sur broker MQTT / serveur OPC UA simulé | `à faire` |

---

## Lot 9 — GMAO connectée & IA industrielle (Priorité 3)

| ID | Tâche | Description | Fichiers concernés | Dépendances | Résultat attendu | Critères de validation | Statut |
|---|---|---|---|---|---|---|---|
| **L9.1** | Module GMAO persistante connectée aux alertes | Remplacer `workOrders.ts` statique par une vraie GMAO (actifs, OT, gammes préventives, pièces de rechange, alertes automatiques) | `backend/app/routers/cmms.py`, `src/pages/CMMS.tsx` | L7.2, L8.1 | Création automatique d'OT sur alarme avec cycle de vie complet | Tests E2E création/planification/clôture OT persistés en BDD | `à faire` |
| **L9.2** | Pipeline ML industriel validé (Anomalies & RUL) | Déployer détection d'anomalies, classification de défauts et pronostic RUL évalués sur benchmarks réels (CWRU/IMS/C-MAPSS) | `backend/app/ml/*` | L2.2, L7.1, L8.1 | Modèles versionnés avec métriques RMSE, F1 et score NASA tracés | Validation croisée documentée ; aucune affirmation non validée | `à faire` |
