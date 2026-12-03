# 4H2M — Maintenance Industrielle 4.0 & Fiabilité

Plateforme scientifique, pédagogique et industrielle dédiée à l'ingénierie de la fiabilité, la maintenance prédictive (PHM), la performance Lean (TRS/TRG) et le management énergétique (ISO 50001).

## Architecture du projet

- **Frontend Web** : React 19, TypeScript, Vite 8, Tailwind CSS v4, Recharts, Lucide React
  - **6 modules scientifiques** (`/module-1` à `/module-6`)
  - **8 calculateurs & simulateurs interactifs** (`/calculateurs`)
  - **4 études de cas industrielles** (`/etudes-de-cas` + rapports autonomes HTML/Plotly dans `public/etudes/cas1..4.html`)
  - **Glossaire bilingue & Bibliographie normée** (`/glossaire`, `/bibliographie`) + recherche globale `Ctrl+K`
  - **Thème sombre / clair** synchronisé avec les rapports embarqués
- **Générateurs scientifiques Python** : `cas1_generer.py` à `cas4_generer.py` (NumPy, SciPy, scikit-learn, Plotly, NASA C-MAPSS `FD001..FD004`)
- **Tests** : `tests/python/` (`unittest` / `pytest`) et `tests/unit/` (`node --test` / `Vitest`)

## Démarrage rapide

```bash
# Frontend
npm install
npm run dev          # http://localhost:5173
npm run lint         # oxlint src (0 erreur, 0 warning)
npm run build        # tsc -b && vite build

# Génération des études de cas Python
python cas1_generer.py
python cas2_generer.py
python cas3_generer.py
python cas4_generer.py

# Tests Python
python -m unittest discover -s tests/python -v
```

## Notes méthodologiques & transparence

- Les études de cas 1 à 3 reposent sur des modèles analytiques et simulations physiques représentatives calibrées sur les normes **ISO 20816-3**, **AFNOR NF E60-182** et **ISO 50001 / 50006**.
- L'étude de cas 4 exploite les données réelles du benchmark **NASA C-MAPSS** (`FD001..FD004`) dans `data/cmapss/`.
