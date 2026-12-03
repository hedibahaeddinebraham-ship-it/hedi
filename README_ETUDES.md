# Guide d'Exécution des 4 Études de Cas — Portfolio 4H2M

Ce dossier regroupe les scripts générateurs Python et les études de cas autonomes (HTML) intégrées au portfolio « 4H2M — Maintenance Industrielle 4.0 & Fiabilité ».

---

## 1. Vue d'Ensemble des 4 Études de Cas

| Cas | Intitulé de l'Équipement | Thématique Industrielle | Script Générateur | Fichier HTML Autonome |
|:---:|:---|:---|:---:|:---:|
| **Cas 1** | Moto-ventilateur d'extraction (55 kW) | Vibrations & Maintenance Prédictive | `cas1_generer.py` | `public/etudes/cas1.html` |
| **Cas 2** | Ligne de conditionnement automatisée | Lean, TRS & Performance Industrielle | `cas2_generer.py` | `public/etudes/cas2.html` |
| **Cas 3** | Centrale d'air comprimé (250 kW) | Management Énergétique ISO 50001 | `cas3_generer.py` | `public/etudes/cas3.html` |
| **Cas 4** | Turboréacteur civil (NASA C-MAPSS) | PHM & Pronostic de RUL Stochastique | `cas4_generer.py` | `public/etudes/cas4.html` |

---

## 2. Principes Communs à Tous les Cas

* **100% Autonome & Hors-Ligne (Zéro CDN)** : Chaque cas contient l'intégralité du moteur Plotly.js (`4,8 Mo`), les styles CSS SCADA et les calculateurs JavaScript intégrés directement dans le fichier HTML.
* **Calculs Python Rigoureux** : Les calculs normés (Weibull 2P/3P, AIC/BIC, MTTF, MTTR, $T^*$, TRS, EnPI, RMSE, matrices de coût) sont calculés par les scripts Python et injectés dans le fichier.
* **Schémas Vectoriels SVG Interactifs** : 2 à 3 schémas SVG interactifs par cas avec infobulles dynamiques au survol et navigation au clavier (`Tab` / focus).
* **Interactivité & Simulateurs** : Sliders dynamiques d'âge, de seuil et de ratio de coûts ; module « Rejouer l'essai » temporel ; mini-calculateurs sur chaque formule ; tableaux triables.
* **Intégration & Synchronisation Thème** : Chargement direct dans `/etudes-de-cas` avec bascule iframe / fiche synthétique, plein écran, et synchronisation automatique du thème clair/sombre.

---

## 3. Commandes pour Relancer Chaque Cas

```bash
# Cas 1 : Moto-ventilateur 55 kW
python cas1_generer.py

# Cas 2 : Ligne de conditionnement automatisée
python cas2_generer.py

# Cas 3 : Centrale d'air comprimé 250 kW
python cas3_generer.py

# Cas 4 : Turboréacteur aéronautique (C-MAPSS FD001)
python cas4_generer.py
```

---

## 4. Consultation des Interfaces

### Option A — Directement dans le navigateur (Sans serveur)
Double-cliquez sur n'importe quel fichier HTML dans `public/etudes/` :
* `public/etudes/cas1.html`
* `public/etudes/cas2.html`
* `public/etudes/cas3.html`
* `public/etudes/cas4.html`

### Option B — Dans le Portfolio React
1. Démarrez le serveur : `npm run dev`
2. Ouvrez [http://localhost:5173/etudes-de-cas](http://localhost:5173/etudes-de-cas)
3. Sélectionnez n'importe lequel des 4 cas dans la barre latérale gauche.
