# AUDIT GLOBAL — PROJET 4H2M (PORTFOLIO MAINTENANCE 4.0)

**Projet :** `portfolio-maintenance-4-0` (**4H2M — Maintenance Industrielle 4.0 & Fiabilité**)  
**Date de l'audit :** Décembre 2026  
**Portée :** Inspection complète du code React/TypeScript (`src/`), des 4 générateurs Python (`cas1_generer.py` à `cas4_generer.py`), des données (`src/data/`, `data/cmapss/`), du livrable autonome (`livrable_etudes_de_cas/`) et de l'outillage (`package.json`, `vite.config.ts`, `tsconfig*.json`, `.oxlintrc.json`).

> **Principe strict de l'audit :** Aucune fonctionnalité non observée dans les fichiers n'a été supposée existante. Aucune référence normative ou formule n'a été inventée. Les écarts mathématiques, bugs UI et références douteuses sont documentés avec leurs fichiers et numéros de ligne exacts.

---

## 1. Architecture actuelle

Le projet fonctionne actuellement selon une **architecture statique bi-couche** (sans serveur backend applicatif ni base de données) :

```mermaid
flowchart TB
    subgraph Offline["Couche 1 — Pipeline Python Hors-Ligne"]
        RAW["data/cmapss/*.txt\n(NASA FD001-FD004 réel)"] --> PY4["cas4_generer.py\n(NumPy, Pandas, SciPy, Sklearn)"]
        SIM["Paramètres & Seeds simulés\n(42, 88, 101)"] --> PY1["cas1_generer.py"] & PY2["cas2_generer.py"] & PY3["cas3_generer.py"]
        PLOTLY["plotly.offline.get_plotlyjs()\n(~4,8 Mo/fichier)"] --> PY1 & PY2 & PY3 & PY4
        PY1 --> H1["public/etudes/cas1.html (4,69 Mo)"]
        PY2 --> H2["public/etudes/cas2.html (4,65 Mo)"]
        PY3 --> H3["public/etudes/cas3.html (4,64 Mo)"]
        PY4 --> H4["public/etudes/cas4.html (4,79 Mo)"]
    end

    subgraph SPA["Couche 2 — Application React SPA (Vite 8 + TS 6)"]
        DATA["src/data/*.ts\n(caseStudies, glossary, references,\nscientificModulesData, workOrders)"] --> PAGES["src/pages/*\n(Home, Module1..6, Calculateurs,\nEtudesDeCas, Glossaire, Bibliographie)"]
        INTER["src/components/interactive/*\n(21 composants Recharts / SVG / Form)"] --> PAGES
        CTX["ThemeContext + FavoritesContext"] <--> LS["localStorage navigateur"]
        PAGES --- CTX
        ETU["EtudesDeCas.tsx"] -->|"<iframe src='/etudes/casX.html'>\n+ postMessage(SET_THEME)"| H1 & H2 & H3 & H4
    end

    subgraph Livrable["Couche 3 — Extraction Statique Professeur"]
        LIV["livrable_etudes_de_cas/index.html\n(CSS & JS inlinés, 0 CDN)"] -->|"iframe relative"| H1 & H2 & H3 & H4
    end
```

### Stack et versions exactement observées
- **Frontend :** `react` `^19.3.1`, `react-dom` `^19.3.1`, `react-router-dom` `^7.18.4`, `typescript` `~6.0.3`, `vite` `^8.3.4`, `@vitejs/plugin-react` `^6.1.2`, `tailwindcss` `^4.3.3`, `@tailwindcss/vite` `^4.3.3`, `recharts` `^3.10.1`, `lucide-react` `^1.60.0`, `oxlint` `^1.88.0`.
- **Dépendances npm déclarées mais inutilisées :** `framer-motion` (`^14.4.0`), `clsx` (`^2.1.1`), `tailwind-merge` (`^3.7.0`).
- **Python (environnement hôte WindowsApps 3.12) :** `numpy` `2.5.4`, `pandas` `3.0.6`, `scipy` `1.18.1`, `scikit-learn` `1.9.1`, `plotly` `7.1.0`.
- **Déploiement :** Configuration Netlify (`netlify.toml` + `public/_redirects` publiant `dist/`).

### Commandes et vérifications observées
- `npx tsc --noEmit` : **succès (0 erreur)**.
- `npm run lint` (`oxlint`) : **0 erreur, 111 warnings** (variables/imports inutilisés, et scan involontaire de `livrable_etudes_de_cas/assets/app.js`).
- **Tests automatisés :** aucun (`vitest`, `jest`, `pytest`, `playwright` absents) ; uniquement un script ad-hoc `test_portfolio_integration.mjs`.
- **Contrôle de version Git :** aucun dossier `.git` ni binaire `git` disponible dans le `PATH` PowerShell actuel.

---

## 2. Fonctionnalités existantes

1. **Accueil (`Home.tsx`, 356 L) :** Présentation 4H2M, visualiseur animé `ConnectedMachineVisualizer.tsx` (télémétrie simulée par `setInterval` 800 ms avec injection de défaut BPFI), grille des 6 axes, parcours en 6 étapes.
2. **Six Modules scientifiques (`Module1Basics.tsx` à `Module6Energy.tsx`, 388–451 L chacun) :** Cours structuré + composants interactifs spécialisés + panneau normatif `ScientificSectionPanel.tsx` alimenté par `scientificModulesData.ts` (1 351 L).
3. **Hub Calculateurs (`Calculateurs.tsx`, 286 L) :** Regroupe 8 simulateurs interactifs : `OEECalculator`, `LCCCalculator`, `BearingFrequencyCalculator`, `EnergySavingsCalculator`, `FFTSimulator`, `RULDegradationSimulator`, `ReliabilityCurveSimulator`, `MotorEfficiencyCurve`.
4. **Études de cas (`EtudesDeCas.tsx`, 382 L + `cas1..4_generer.py`) :**
   - Cas 1 (`cas1_generer.py`, 1 889 L) : Moto-ventilateur 55 kW (simulée), 8 graphiques Plotly, 4 SVG, 3 sliders, 3 mini-calculateurs, rejeu 120 jours.
   - Cas 2 (`cas2_generer.py`, 1 298 L) : Ligne de conditionnement 500 h (modélisée), 5 graphiques Plotly, 4 SVG, 1 slider simulation TRS, tableau Pareto triable.
   - Cas 3 (`cas3_generer.py`, 1 250 L) : Centrale air comprimé 250 kW (modélisée), 6 graphiques Plotly, 4 SVG, 1 slider baisse de pression, tableau des fuites triable.
   - Cas 4 (`cas4_generer.py`, 2 706 L) : Turboréacteur NASA C-MAPSS (`FD001` par défaut : 20 631 lignes train, 13 096 lignes test, 100 moteurs), Weibull 2P/3P/Lognormale, `GradientBoostingRegressor` (RMSE = `18,83` cycles, Score NASA = `1 138,1`), 9 graphiques Plotly, 4 SVG, 3 sliders, 4+ mini-calculateurs, tableaux triables, rejeu moteur `#49` (303 cycles).
5. **Outils transverses :** `Glossaire.tsx` (29 termes dans `glossary.ts`), `Bibliographie.tsx` (15 références dans `references.ts`), `GlobalSearchModal.tsx`, `FavoritesDrawer.tsx` (`localStorage`), `ThemeToggle.tsx` (`localStorage` + `postMessage`).
6. **Livrable autonome (`livrable_etudes_de_cas/`) :** Extraction statique hors-ligne de `/etudes-de-cas` compatible `file://`.

---

## 3. Problèmes identifiés (classés par gravité)

### Critiques (Impact scientifique, mathématique ou intégrité des données)
1. **[CRITIQUE] Incohérence TRS vs TRG dans le Cas 2 (`cas2_generer.py` & `caseStudies.ts`)**  
   - `cas2_generer.py:45-48` calcule $D = 82.61\%$, $P = 78.58\%$, $Q = 97.77\%$, soit un produit exact de **`63.47%`** (`trs_global_pct`, affiché dans la carte KPI de `cas2.html` et dans `OEECalculator.tsx:49` = `63.5%`).  
   - Cependant, le commentaire Python l. 48, la barre latérale et le schéma SVG pyramide de `cas2.html`, ainsi que `src/data/caseStudies.ts:78,126-127`, affichent **`58.4%`** (qui correspond à $17\,516.7 / 30\,000 = 58.39\%$, c'est-à-dire le **TRG** sur le temps d'ouverture total `500 h` et non le **TRS** sur le temps requis `460 h`). `gain_trs_pts` vaut ainsi `19.4` dans `cas2.html` vs `+24.5 points` dans `caseStudies.ts`.
2. **[CRITIQUE] Divergence des fréquences BPFI/BPFO du roulement SKF 6312 (Cas 1)**  
   - `cas1_generer.py:28-40` et `BearingFrequencyCalculator.tsx:13,34-48` calculent pour $n=8, d=22\text{ mm}, D=95\text{ mm}, \alpha=0^\circ, N=1480\text{ tr/min}$ : **`BPFI = 121,52 Hz`** ($4.93 \times f_r$) et **`BPFO = 75,82 Hz`** ($3.07 \times f_r$).  
   - À l'inverse, `cas1_generer.py:939` (texte latéral de `cas1.html`), `src/data/caseStudies.ts:25-26,34` et `FFTSimulator.tsx:12-13` affichent et/ou utilisent **`BPFI = 118,2 Hz`** ($4.79 \times f_r$) et **`BPFO = 79,1 Hz`** ($3.21 \times f_r$). Le graphe FFT de `cas1.html` trace `121,52 Hz` alors que le menu affiche `118,2 Hz`.
3. **[CRITIQUE] Biais de simulation économique & texte codé en dur (Cas 4)**  
   - Dans `cas4_generer.py:353-377` (`simulate_maintenance_strategies()`), lorsqu'un moteur test n'a pas encore déclenché l'alerte (`rul_pred > 25`) et `rul_true > 5`, la fonction n'accumule que `cycles_run` (tronqué à la fin du fichier test) au lieu de projeter jusqu'à la dépose prédictive, et ajoute `max(0, true_r - 20)` aux cycles gaspillés. Conséquence : pour tous les ratios $C_c/C_p$, `cost_per_cycle_phm` reste figé à **`76,36 €/cycle`** (supérieur au systématique `73,25 €/cycle` au ratio `2.0`) et `waste_pct` reste figé à **`28,4 %`**.  
   - En parallèle, la barre latérale de `cas4.html` (`cas4_generer.py:1234`) affiche un texte statique `"Gain CBM : -38.2% de coûts"` contredit par `PAYLOAD.strat['5.0']` (`gain_vs_corrective_pct = 80.0%` et `gain_vs_systematic_pct = 0.0%`).
4. **[CRITIQUE] Divergence entre algorithme documenté et algorithme réel (Cas 4)**  
   - `src/data/caseStudies.ts:258-260` (et le texte associé) décrit un pipeline « ACP + modèle de Wiener + LSTM bidirectionnel avec mécanisme d'attention », alors que `cas4_generer.py:187-220` entraîne en réalité un **`GradientBoostingRegressor`** (`scikit-learn`) après moyenne mobile sur 5 cycles et `StandardScaler`.

### Majeurs (Erreurs normatives, cohérence chiffrée, bugs UI/Navigation)
5. **[MAJEUR] Citations normatives erronées ou douteuses nécessitant vérification**  
   - **`NF B05-411`** citée pour le TRS/OEE dans `OEECalculator.tsx:75` et `glossary.ts:71` : référence erronée (la norme AFNOR de référence du TRS est **NF E60-182**, déjà utilisée dans `caseStudies.ts` et `cas2_generer.py`).  
   - **`EN 15316`** citée pour les ultrasons/émission acoustique (`Module4Predictive.tsx:301`) : norme européenne relative aux systèmes de chauffage des bâtiments.  
   - **`IEC 60068-2-1`** citée pour la thermographie infrarouge (`Module4Predictive.tsx:308`) : norme d'essais environnementaux au froid.  
   - **`ISO 10393` (`Module4Predictive.tsx:301`), `FAA AC 120-17A` (`caseStudies.ts:295`), `ISO 3744` (« bruit pompes », `Module4Predictive.tsx:315`), `IEEE 400` (`Module4Predictive.tsx:322`)** et **`ISO 20816-3`** (mélange potentiel de seuils fondation rigide vs souple `2.8 / 4.5 / 7.1 mm/s` dans `caseStudies.ts`) : à vérifier documentairement.  
   - **`ISO 55000` / `ISO 55001` et `ISO 14224`** : mentionnées ponctuellement dans `scientificModulesData.ts` mais absentes de `references.ts`. Dans `references.ts`, `verified: true` est un drapeau statique sans validation réelle des URLs/DOIs.
6. **[MAJEUR] Incohérences chiffrées internes aux Cas 2 et 3**  
   - **Cas 3 (`cas3_generer.py`)** : `debit_fuite = 380 Nm3/h` $\times 8760\text{ h} = 3\,328\,800\text{ Nm}^3/\text{an}$, soit `42,68 %` de `7 800 000 Nm3/an` (et non `31,8 %`). De plus, `EnergySavingsCalculator.tsx` calcule sur `250 kW * 7500 h * 0.75 = 1 406 250 kWh/an`, alors que `cas3_generer.py` utilise `1 176 000 kWh/an` et fige les économies (`185 000` + `97 000 kWh/an`). Enfin, la docstring annonce 4 actions, mais `actions` n'en chiffre que 2.  
   - **Cas 2 (`cas2_generer.py`)** : `six_big_losses` ajoute arbitrairement `120.0 min` de `'Défauts de démarrage'` non retranchées de `temps_fonctionnement`, et `calculate_machine_reliability()` totalise `88` pannes mensuelles contre `79` dans Pareto et `62` dans la docstring.
7. **[MAJEUR] Bug d'affichage des badges de type dans `Bibliographie.tsx:20-26`**  
   - `TYPE_COLORS` définit `'Article scientifique'`, `'Ouvrage de référence'`, `'Rapport technique'`, qui ne correspondent jamais aux types de `references.ts` (`'Publication à comité de lecture'`, `'Rapport institutionnel / NIST'`, `'Guide technique'`).
8. **[MAJEUR] Ancres URL `#id` inopérantes et moteur de recherche partiel**  
   - `Footer.tsx` et `GlobalSearchModal.tsx` génèrent des liens `/etudes-de-cas#case-...`, `/glossaire#...`, `/bibliographie#...`, mais aucune page ne lit `useLocation().hash`.  
   - Dans `GlobalSearchModal.tsx`, `Ctrl+K` n'ouvre pas la modale depuis `App.tsx`, le texte annonce « Plus de 50 acronymes » (réel : 29), et le snippet `cases-hub` omet le Cas 4.
9. **[MAJEUR] Thème clair `.light` incomplet sur la SPA React**  
   - Contrairement aux rapports HTML autonomes (où Plotly et le CSS s'adaptent via `postMessage`), la majorité des composants React utilisent des classes Tailwind sombres codées en dur (`bg-slate-900`, `bg-slate-950`, `text-white`), dégradant la lisibilité en mode clair.

### Mineurs (Dette technique, asymétrie UX, configuration)
10. **[MINEUR] Asymétrie fonctionnelle des Cas 2 et 3 vs Cas 1 et 4** : Cas 2 et 3 ne possèdent ni mini-calculateurs (`openCalculator`) ni module temporel « Rejouer ». `cas4_generer.py` ne traite par défaut que `FD001` et affiche un tableau comparatif `FD001..FD004` statique.
11. **[MINEUR] Hygiène du code et outillage** : 3 paquets npm inutilisés (`framer-motion`, `clsx`, `tailwind-merge`) ; 111 warnings `oxlint` ; `.vscode/launch.json` pointe sur le port `8080` au lieu de `5173` ; `README.md` générique ; dépendance Google Fonts CDN dans `/index.html` ; absence de `.git` et d'architecture de tests.

---

## 4. Risques techniques et scientifiques

### Risques scientifiques
- **Perte de crédibilité académique et industrielle** due aux écarts arithmétiques visibles (`63,47 %` vs `58,4 %`, `121,52 Hz` vs `118,2 Hz`, `-38,2 %` vs `-80,0 %`) et aux codes de normes inexacts ou hors sujet (`NF B05-411`, `EN 15316`, `IEC 60068-2-1`).
- **Confusion réel / simulé** si les sources citées dans `caseStudies.ts` (ex. CWRU pour Cas 1, Siemens S7-1500 pour Cas 2) laissent croire à des données acquises alors que `cas1..3_generer.py` utilisent des lois synthétiques (`np.random.seed`).
- **Généralisation abusive en PHM** : appliquer `cas4_generer.py` sans normalisation par régime de vol sur `FD002`/`FD004` produirait des RMSE dégradés.

### Risques techniques
- **Absence de dépôt Git** : risque de perte ou de régression lors des lots de refactoring sans points de restauration versionnés.
- **Divergence entre Python et React** : les données et formules sont dupliquées à 3 endroits (`cas*_generer.py`, `src/data/caseStudies.ts`, `livrable_etudes_de_cas/assets/app.js`) sans génération partagée.
- **Duplication de 39 Mo de HTML statique** (`public/etudes/` + `livrable_etudes_de_cas/etudes/`, ~4,8 Mo par fichier).
- **Sécurité future (Phase IA / Backend)** : risque d'exposition de clés API ou d'injection de prompt si un fournisseur LLM est appelé sans proxy backend ni garde-fous RAG.

---

## 5. Plan de correction synthétique

1. **Lot 1 — Fiabilisation scientifique & normative :** lever chaque incohérence mathématique (Cas 1, 2, 3, 4), corriger les codes de normes erronés et auditer les références, aligner `caseStudies.ts` et les calculateurs React sur les scripts Python.
2. **Lot 2 — Corrections des études de cas :** corriger la simulation économique CBM du Cas 4, harmoniser les 4 structures et enrichir Cas 2 & 3 (calculateurs + rejeu).
3. **Lot 3 — Corrections UI/UX & navigation :** réparer `Bibliographie.tsx`, ancres `#id`, `Ctrl+K`, et généraliser le support `.light` avec tokens CSS.
4. **Lot 4 — Tests automatisés :** `pytest` (Python) + `Vitest` / RTL (React) + `Playwright` (E2E desktop/mobile).
5. **Lot 5 — Synchronisation automatisée :** source JSON unique exportée par Python -> consommée par React et le livrable, pilotée par un script unique `scripts/sync_all.py`.
6. **Lot 6 — Assistant IA explicatif « 4H2M AI » :** base RAG indexant le corpus réel + widget flottant + page `/ai-assistant` + backend FastAPI multi-fournisseurs (OpenAI / Ollama).
7. **Lots 7 à 9 — Socle industriel :** backend FastAPI complet, TimescaleDB/PostgreSQL, acquisition MQTT/OPC UA, GMAO persistante et pipeline ML industriel validé.

---

## 6. Architecture cible proposée

### 6.1 Architecture cible de l'Assistant IA explicatif (« 4H2M AI »)

```mermaid
flowchart LR
    UI["Interface React\n(Widget flottant + /ai-assistant)"] -->|"HTTPS / SSE\n{message, history, context, level, lang}"| API["FastAPI Gateway\n(Validation Pydantic, Rate Limit,\nSanitization anti-injection)"]
    API --> CONV["Gestionnaire de Session\n& Historique"]
    API --> RAG["Moteur RAG Local\n(Index hybride BM25 + Embeddings\nsur corpus 4H2M réel)"]
    subgraph KB["Base de Connaissances Officielle 4H2M"]
        KB1["Modules M1..M6 & Glossaire"]
        KB2["Payload JSON calculés Cas 1..4"]
        KB3["Formules calculateurs & Normes vérifiées"]
    end
    KB --> RAG
    RAG -->|"Chunks sourcés + Citations internes"| PROMPT["Constructeur de Prompt Strict\n(Règles anti-hallucination,\nadaptation débutant/étudiant/ingénieur)"]
    PROMPT --> PROV{"Couche Provider\nInterchangeable (.env)"}
    PROV -->|"API Serveur"| OAI["OpenAI API"]
    PROV -->|"100% Local"| OLL["Ollama (Llama / Mistral / Qwen)"]
    PROV -->|"Fallback hors-ligne"| DET["Mode Déterministe\n(Réponses RAG sans LLM)"]
```

### 6.2 Architecture cible industrielle (Priorité 3)

```mermaid
flowchart TB
    subgraph Field["Terrain / Bancs d'Essai (OT)"]
        SENS["Capteurs (Vibrations, PT100, Courant)"] --> PLC["Automates (S7-1500 / Variateurs)"]
        PLC --> GW["Passerelle Edge IIoT\n(Prétraitement FFT/RMS, Buffer)"]
    end
    subgraph Ingestion["Bus & Protocoles Industriels"]
        GW -->|"MQTT Sparkplug B (TLS)"| BROKER["Broker MQTT"]
        PLC -->|"OPC UA (IEC 62541)"| COLLECTOR["Service d'Acquisition Python"]
        BROKER --> COLLECTOR
    end
    subgraph Core["Cœur Applicatif FastAPI"]
        COLLECTOR --> DB_TS[("TimescaleDB / InfluxDB\n(Séries temporelles + Flags réel/simulé)")]
        COLLECTOR --> ML["Moteur PHM & Anomalies\n(Isolation Forest, GBR, LSTM validés)"]
        API_IND["API FastAPI\n(Auth RBAC, GMAO, KPI, IA)"] <--> DB_REL[("PostgreSQL\n(Équipements, OT, Plans, Stock, Utilisateurs)")]
        API_IND <--> DB_TS
        ML <--> DB_TS
        ML -->|"Alerte seuil -> Création OT"| API_IND
    end
    subgraph Front["Frontend React 19"]
        API_IND <-->|"REST / WebSocket"| WEB["Plateforme 4H2M\n(Dashboard Live, GMAO, Études, IA)"]
    end
```
