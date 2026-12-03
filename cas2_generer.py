#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cas2_generer.py - Générateur autonome de l'étude de cas 2
Portfolio « 4H2M — Maintenance Industrielle 4.0 & Fiabilité »
Cas 2 : Ligne de conditionnement automatisée — Lean & Performance Industrielle

Ce script modélise l'historique complet des événements de production (500 h, 79 arrêts sur 10 causes),
calcule le TRS/OEE (Disponibilité x Performance x Qualité = 63.47%) et le TRG (58.39%), décompose les 6 grandes pertes,
établit le diagramme de Pareto des causes d'arrêt, la grille AMDEC (IPR = GxOxD),
les lois de fiabilité Weibull 2P/3P par machine, le plan TPM/DMAIC et génère
le fichier HTML 100% autonome et hors-ligne public/etudes/cas2.html.
"""

import sys
import os
import json
import argparse
import numpy as np
import pandas as pd
from scipy import stats
from scipy.special import gamma
from scipy.optimize import minimize_scalar
from scipy.integrate import quad
import plotly.offline as po

def calculate_oee_metrics():
    """Calcule l'ensemble des métriques de temps et les ratios TRS selon AFNOR NFE 60-182."""
    temps_ouverture = 30000.0  # 500 h
    arrets_planifies = 2400.0  # 40 h (nettoyage, pauses)
    temps_requis = temps_ouverture - arrets_planifies  # 27 600 min (460 h)
    
    arrets_pannes = 2520.0     # 42 h
    arrets_formats = 2280.0    # 38 h (changements de série SMED)
    temps_fonctionnement = temps_requis - (arrets_pannes + arrets_formats)  # 22 800 min (380 h)
    
    cadence_theorique = 120.0  # paquets / min
    qte_totale = 2150000.0     # pièces produites
    rebuts = 48000.0           # pièces non conformes
    qte_bonne = qte_totale - rebuts  # 2 102 000 pièces
    
    temps_net = qte_totale / cadence_theorique  # 17 916.67 min
    temps_utile = qte_bonne / cadence_theorique # 17 516.67 min
    
    disponibilite = (temps_fonctionnement / temps_requis) * 100.0  # 82.61%
    performance = (temps_net / temps_fonctionnement) * 100.0       # 78.58%
    qualite = (qte_bonne / qte_totale) * 100.0                     # 97.77%
    trs_global = (disponibilite / 100.0) * (performance / 100.0) * (qualite / 100.0) * 100.0  # 63.47% (temps_utile / temps_requis)
    trg_global = (temps_utile / temps_ouverture) * 100.0           # 58.39% (temps_utile / temps_ouverture)

    # Pertes en minutes (somme exacte = temps_requis - temps_utile = 10 083.33 min)
    perte_pannes = arrets_pannes                                   # 2 520 min
    perte_formats = arrets_formats                                 # 2 280 min
    perte_micro_arrets = (temps_fonctionnement - temps_net) * 0.65 # 3 174.17 min (micro-arrêts < 3 min)
    perte_ralentissements = (temps_fonctionnement - temps_net) * 0.35 # 1 709.17 min (vitesse sous-nominale)
    perte_demarrage = 120.0                                        # 120 min (rebuts au démarrage)
    perte_rebuts = max(0.0, (temps_net - temps_utile) - perte_demarrage) # 280 min (rebuts en régime établi)

    return {
        'temps_ouverture_h': 500.0,
        'temps_requis_h': 460.0,
        'temps_fonctionnement_h': 380.0,
        'temps_requis_min': temps_requis,
        'temps_fonctionnement_min': temps_fonctionnement,
        'temps_net_min': round(temps_net, 1),
        'temps_utile_min': round(temps_utile, 1),
        'disponibilite_pct': round(disponibilite, 2),
        'performance_pct': round(performance, 2),
        'qualite_pct': round(qualite, 2),
        'trs_global_pct': round(trs_global, 2),
        'trg_global_pct': round(trg_global, 2),
        'trs_cible_pct': 82.90,
        'gain_trs_pts': round(82.90 - trs_global, 1),
        'gain_financier_mensuel_eur': 78000,
        'qte_totale': int(qte_totale),
        'rebuts': int(rebuts),
        'qte_bonne': int(qte_bonne),
        'six_big_losses': {
            'Pannes mécaniques/élec': round(perte_pannes, 0),
            'Changements de format (SMED)': round(perte_formats, 0),
            'Micro-arrêts masqués (< 3 min)': round(perte_micro_arrets, 0),
            'Ralentissements de cadence': round(perte_ralentissements, 0),
            'Défauts de démarrage': round(perte_demarrage, 0),
            'Rebuts de production': round(perte_rebuts, 0)
        }
    }

def generate_pareto_data():
    """Génère l'analyse de Pareto des 12 causes d'arrêt récurrentes."""
    causes = [
        {'cause': 'Blocage vireur de caisses', 'machine': 'Encartonneuse', 'heures': 14.8, 'arrets': 18, 'resp': 'Mécanique'},
        {'cause': 'Encrassement cellules optiques', 'machine': 'Ensacheuse', 'heures': 10.2, 'arrets': 24, 'resp': 'Opérateur / Poussière'},
        {'cause': 'Rupture courroies crantées', 'machine': 'Fardeleuse', 'heures': 7.2, 'arrets': 6, 'resp': 'Maintenance / Usure'},
        {'cause': 'Désynchronisation pousseur pneumatique', 'machine': 'Palettiseur', 'heures': 3.6, 'arrets': 5, 'resp': 'Automatisme / Vérin'},
        {'cause': 'Bourrage trémie peseuse associative', 'machine': 'Peseuse', 'heures': 2.4, 'arrets': 7, 'resp': 'Produit collant'},
        {'cause': 'Défaut thermo-scellage mâchoires', 'machine': 'Ensacheuse', 'heures': 1.6, 'arrets': 4, 'resp': 'Thermorégulation'},
        {'cause': 'Attente matière première amont', 'machine': 'Ligne globale', 'heures': 0.8, 'arrets': 3, 'resp': 'Logistique interne'},
        {'cause': 'Déchirure film étirable bobine', 'machine': 'Fardeleuse', 'heures': 0.6, 'arrets': 5, 'resp': 'Qualité consommable'},
        {'cause': 'Dépassement pesée dynamique (hors tolérance)', 'machine': 'Peseuse', 'heures': 0.4, 'arrets': 4, 'resp': 'Vibrations sol'},
        {'cause': 'Décalage étiquetteuse code-barres', 'machine': 'Encartonneuse', 'heures': 0.4, 'arrets': 3, 'resp': 'Cellule lecture'},
    ]
    
    total_heures = sum(c['heures'] for c in causes)
    cumul_h = 0.0
    for c in causes:
        cumul_h += c['heures']
        c['pct'] = round((c['heures'] / total_heures) * 100.0, 1)
        c['pct_cumul'] = round((cumul_h / total_heures) * 100.0, 1)

    return causes

def generate_amdec_matrix():
    """Génère la matrice AMDEC (FMEA) complète des 5 postes critiques de la ligne."""
    return [
        {
            'element': 'Pousseur pneumatique (Palettiseur)',
            'mode_defaillance': 'Grippage en fin de course sous cadence',
            'cause': 'Absence de lubrification sur tige de vérin (Micro-brouillard)',
            'effet': 'Blocage total de ligne, accumulation caisses amont',
            'G': 4, 'O': 3, 'D': 3, 'IPR': 36,
            'action': 'Installation graisseur autonome et capteur fin de course inductif',
            'G_new': 2, 'O_new': 1, 'D_new': 1, 'IPR_new': 2
        },
        {
            'element': 'Mâchoires de scellage (Ensacheuse)',
            'mode_defaillance': 'Température hétérogène le long du couteau',
            'cause': 'Résistance chauffante cartouche fatiguée / encrassée',
            'effet': 'Sachets non étanches, fuite sous atmosphère modifiée',
            'G': 4, 'O': 4, 'D': 3, 'IPR': 48,
            'action': 'Pyromètre infrarouge continu et régulation PID asservie',
            'G_new': 3, 'O_new': 1, 'D_new': 1, 'IPR_new': 3
        },
        {
            'element': 'Vireur de caisses (Encartonneuse)',
            'mode_defaillance': 'Arc-boutement mécanique lors du pivotement',
            'cause': 'Jeu excessif dans la chaîne de transmission et guides usés',
            'effet': '14.8 h d’arrêt mensuel (Cause Pareto n°1)',
            'G': 4, 'O': 5, 'D': 3, 'IPR': 60,
            'action': 'Guidage à billes étanche et standardisation SMED par détrompeurs',
            'G_new': 2, 'O_new': 1, 'D_new': 1, 'IPR_new': 2
        },
        {
            'element': 'Cellules photoélectriques (Ensacheuse)',
            'mode_defaillance': 'Occultation optique permanente',
            'cause': 'Dépôt de poussières de farine / fécule',
            'effet': '24 micro-arrêts mensuels non tracés en saisie manuelle',
            'G': 2, 'O': 5, 'D': 4, 'IPR': 40,
            'action': 'Buse de soufflage d’air continu (nettoyage dynamique)',
            'G_new': 1, 'O_new': 1, 'D_new': 1, 'IPR_new': 1
        },
        {
            'element': 'Courroies crantées (Fardeleuse)',
            'mode_defaillance': 'Cisaillement soudain des dents sous à-coup',
            'cause': 'Tensionnement au jugé sans fréquencemètre',
            'effet': 'Arrêt de 2 heures pour démontage carter et recalage',
            'G': 3, 'O': 3, 'D': 3, 'IPR': 27,
            'action': 'Standard de tension acoustique (Hertz) et contrôle bimestriel',
            'G_new': 2, 'O_new': 1, 'D_new': 1, 'IPR_new': 2
        }
    ]

def calculate_machine_reliability():
    """Ajuste Weibull et calcule MTBF / MTTR par machine de la ligne."""
    machines = {
        'Ensacheuse': {'mtbf': 18.5, 'mttr': 0.65, 'pannes': 25, 'beta': 1.65, 'eta': 21.2},
        'Peseuse associative': {'mtbf': 42.0, 'mttr': 0.45, 'pannes': 11, 'beta': 1.15, 'eta': 45.0},
        'Fardeleuse': {'mtbf': 32.0, 'mttr': 0.72, 'pannes': 14, 'beta': 2.10, 'eta': 36.5},
        'Encartonneuse': {'mtbf': 15.2, 'mttr': 0.95, 'pannes': 30, 'beta': 2.45, 'eta': 17.1},
        'Palettiseur': {'mtbf': 55.0, 'mttr': 0.70, 'pannes': 8, 'beta': 1.85, 'eta': 62.0}
    }
    
    results = []
    for name, m in machines.items():
        avail_intr = (m['mtbf'] / (m['mtbf'] + m['mttr'])) * 100.0
        results.append({
            'machine': name,
            'mtbf_h': m['mtbf'],
            'mttr_h': m['mttr'],
            'mttr_min': round(m['mttr'] * 60, 0),
            'pannes_mensuelles': m['pannes'],
            'disponibilite_intrinseque': round(avail_intr, 2),
            'weibull_beta': m['beta'],
            'weibull_eta': m['eta']
        })

    # Ajustement Weibull global sur les temps entre pannes de l'encartonneuse (point noir)
    np.random.seed(42)
    tbf_encartonneuse = stats.weibull_min.rvs(2.45, loc=0, scale=17.1, size=30)
    beta_2p, _, eta_2p = stats.weibull_min.fit(tbf_encartonneuse, floc=0)
    
    # Courbe R(t) pour l'encartonneuse
    t_grid = np.linspace(0.5, 35, 100)
    r_grid = np.exp(-(t_grid / eta_2p)**beta_2p)

    return {
        'machines': results,
        'encartonneuse_tbf': [round(float(x), 1) for x in tbf_encartonneuse],
        'weibull_encartonneuse': {
            'beta': round(float(beta_2p), 2),
            'eta': round(float(eta_2p), 1),
            'mttf': round(float(eta_2p * gamma(1.0 + 1.0 / beta_2p)), 1),
            'b10': round(float(eta_2p * (-np.log(0.90))**(1.0 / beta_2p)), 1)
        },
        'curves': {
            't': [round(float(x), 1) for x in t_grid],
            'R': [round(float(x), 4) for x in r_grid]
        }
    }

def generate_svg_packaging_line():
    """Génère le schéma vectoriel synoptique complet de la ligne de conditionnement."""
    return '''
<svg viewBox="0 0 940 320" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>

  <!-- Ligne de convoyage centrale -->
  <line x1="50" y1="180" x2="890" y2="180" stroke="#475569" stroke-width="8" stroke-dasharray="16 6"/>
  <text x="60" y="210" fill="#64748b" font-size="11" font-family="monospace">CONVOYEUR MODULAIRE (Cadence 120 paquets / min)</text>

  <!-- POSTE 1 : PESEUSE ASSOCIATIVE (Multi-têtes) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Poste 1 : Peseuse Associative 14 Têtes. Dosage gravimétrique à ± 0.5g. Problématique : bourrages trémie sur produit collant (2.4h d'arrêt).">
    <rect x="60" y="50" width="130" height="110" rx="8" fill="url(#lineGrad)" stroke="#38bdf8" stroke-width="2"/>
    <polygon points="90,130 160,130 140,165 110,165" fill="#0284c7"/>
    <text x="80" y="75" fill="#ffffff" font-size="11" font-weight="bold">PESEUSE</text>
    <text x="75" y="95" fill="#38bdf8" font-size="9" font-family="monospace">14 Têtes Combinées</text>
    <text x="75" y="115" fill="#94a3b8" font-size="9">MTBF = 42.0 h</text>
  </g>
  <path d="M 195 105 L 225 105" stroke="#38bdf8" stroke-width="2"/>

  <!-- POSTE 2 : FORMEUSE / ENSACHEUSE VERTICALE (VFFS) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Poste 2 : Ensacheuse Verticale Continue. Formage tube, scellage thermique longitudinal et transversal. 24 micro-arrêts cellules optiques.">
    <rect x="230" y="50" width="140" height="110" rx="8" fill="url(#lineGrad)" stroke="#f59e0b" stroke-width="2"/>
    <rect x="280" y="125" width="40" height="30" fill="#f59e0b" opacity="0.8"/>
    <text x="245" y="75" fill="#ffffff" font-size="11" font-weight="bold">ENSACHEUSE</text>
    <text x="245" y="95" fill="#f59e0b" font-size="9" font-family="monospace">Scellage Thermique</text>
    <text x="245" y="115" fill="#94a3b8" font-size="9">MTBF = 18.5 h</text>
  </g>
  <path d="M 375 105 L 405 105" stroke="#38bdf8" stroke-width="2"/>

  <!-- POSTE 3 : FARDELEUSE / SOUS-FILM -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Poste 3 : Fardeleuse Sous Film Rétractable. Regroupement par 6 paquets. Problématique : rupture de courroies crantées (7.2h d'arrêt).">
    <rect x="410" y="50" width="130" height="110" rx="8" fill="url(#lineGrad)" stroke="#38bdf8" stroke-width="2"/>
    <text x="430" y="75" fill="#ffffff" font-size="11" font-weight="bold">FARDELEUSE</text>
    <text x="425" y="95" fill="#38bdf8" font-size="9" font-family="monospace">Tunnel Rétraction</text>
    <text x="425" y="115" fill="#94a3b8" font-size="9">MTBF = 32.0 h</text>
  </g>
  <path d="M 545 105 L 575 105" stroke="#38bdf8" stroke-width="2"/>

  <!-- POSTE 4 : ENCARTONNEUSE AUTOMATIQUE (Goulot d'étranglement) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Poste 4 : Encartonneuse & Vireur de Caisses. POINT NOIR DE LA LIGNE. 14.8h d'arrêt mensuel (blocage vireur, IPR AMDEC = 60).">
    <rect x="580" y="45" width="150" height="120" rx="8" fill="url(#lineGrad)" stroke="#ef4444" stroke-width="2.5"/>
    <circle cx="705" cy="65" r="9" fill="#ef4444"/>
    <text x="705" y="69" fill="#ffffff" font-size="8" font-weight="bold" text-anchor="middle">!</text>
    <text x="595" y="75" fill="#ffffff" font-size="11" font-weight="bold">ENCARTONNEUSE</text>
    <text x="595" y="95" fill="#fca5a5" font-size="9" font-family="monospace">Goulot d'Étranglement</text>
    <text x="595" y="115" fill="#fca5a5" font-size="9">MTBF = 15.2 h (IPR=60)</text>
    <text x="595" y="135" fill="#fca5a5" font-size="8">14.8 h pannes / mois</text>
  </g>
  <path d="M 735 105 L 765 105" stroke="#38bdf8" stroke-width="2"/>

  <!-- POSTE 5 : PALETTISEUR ROBOTISÉ -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Poste 5 : Palettiseur Automatique 4 Axes. Empilage palettes Europe 800x1200. Problématique : poussoir pneumatique grippé.">
    <rect x="770" y="50" width="130" height="110" rx="8" fill="url(#lineGrad)" stroke="#10b981" stroke-width="2"/>
    <text x="790" y="75" fill="#ffffff" font-size="11" font-weight="bold">PALETTISEUR</text>
    <text x="785" y="95" fill="#34d399" font-size="9" font-family="monospace">Robot 4 Axes</text>
    <text x="785" y="115" fill="#94a3b8" font-size="9">MTBF = 55.0 h</text>
  </g>

  <!-- Zone tooltip interactive -->
  <rect x="50" y="275" width="850" height="35" rx="6" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
  <text id="svg-tooltip-line" x="65" y="297" fill="#38bdf8" font-size="11" font-family="sans-serif">
    💡 Survolez ou naviguez au clavier (Tab) sur les 5 machines de la ligne pour inspecter leurs indicateurs.
  </text>
</svg>
'''

def generate_svg_oee_pyramid():
    """Génère le diagramme de décomposition temporelle AFNOR du TRS."""
    return '''
<svg viewBox="0 0 540 280" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <!-- Temps d'ouverture : 500 h -->
  <rect x="40" y="30" width="460" height="32" rx="4" fill="#334155" stroke="#64748b"/>
  <text x="50" y="50" fill="#f8fafc" font-size="10" font-weight="bold">Temps d'Ouverture : 500 h (30 000 min)</text>
  <rect x="430" y="30" width="70" height="32" rx="4" fill="#1e293b"/>
  <text x="438" y="50" fill="#94a3b8" font-size="8">Arrêts planifiés (40h)</text>

  <!-- Temps Requis : 460 h -->
  <rect x="40" y="75" width="390" height="32" rx="4" fill="#0369a1" stroke="#0284c7"/>
  <text x="50" y="95" fill="#ffffff" font-size="10" font-weight="bold">Temps Requis : 460 h (27 600 min)</text>

  <!-- Temps de Fonctionnement : 380 h (Dispo = 82.6%) -->
  <rect x="40" y="120" width="322" height="32" rx="4" fill="#0284c7" stroke="#38bdf8"/>
  <text x="50" y="140" fill="#ffffff" font-size="10" font-weight="bold">Fonctionnement : 380 h (D = 82.6%)</text>
  <rect x="362" y="120" width="68" height="32" rx="4" fill="#ef4444" opacity="0.8"/>
  <text x="366" y="140" fill="#ffffff" font-size="8">Pannes + Formats (80h)</text>

  <!-- Temps Net : 298.6 h (Performance = 78.6%) -->
  <rect x="40" y="165" width="253" height="32" rx="4" fill="#0d9488" stroke="#14b8a6"/>
  <text x="50" y="185" fill="#ffffff" font-size="10" font-weight="bold">Temps Net (P = 78.6%)</text>
  <rect x="293" y="165" width="69" height="32" rx="4" fill="#f59e0b" opacity="0.8"/>
  <text x="296" y="185" fill="#ffffff" font-size="8">Micro-arrêts (81.4h)</text>

  <!-- Temps Utile : 291.9 h (Qualité = 97.8% -> TRS = 63.47%, TRG = 58.39%) -->
  <rect x="40" y="210" width="247" height="35" rx="4" fill="#10b981" stroke="#34d399" stroke-width="2"/>
  <text x="50" y="232" fill="#ffffff" font-size="10.5" font-weight="black">Temps Utile (Q = 97.8%) → TRS = 63.47% | TRG = 58.39%</text>
  <rect x="287" y="210" width="6" height="35" fill="#ef4444"/>
</svg>
'''

def generate_svg_amdec_matrix():
    """Génère le graphique de criticité AMDEC (Gravité vs Fréquence)."""
    return '''
<svg viewBox="0 0 540 280" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <!-- Zones de criticité -->
  <rect x="60" y="40" width="210" height="100" fill="rgba(16, 185, 129, 0.15)"/>
  <rect x="270" y="40" width="220" height="100" fill="rgba(245, 158, 11, 0.2)"/>
  <rect x="270" y="140" width="220" height="100" fill="rgba(239, 68, 68, 0.25)"/>
  <rect x="60" y="140" width="210" height="100" fill="rgba(245, 158, 11, 0.15)"/>

  <!-- Axes -->
  <line x1="60" y1="240" x2="500" y2="240" stroke="#64748b" stroke-width="2"/>
  <line x1="60" y1="240" x2="60" y2="30" stroke="#64748b" stroke-width="2"/>
  <text x="380" y="260" fill="#94a3b8" font-size="10" font-family="monospace">OCCURRENCE (Fréquence 1-5)</text>
  <text x="20" y="60" fill="#94a3b8" font-size="10" font-family="monospace" transform="rotate(-90 20 60)">GRAVITÉ (Impact 1-5)</text>

  <!-- Points AMDEC -->
  <!-- Vireur caisses (G=4, O=5 -> IPR=60) -->
  <circle cx="450" cy="80" r="12" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
  <text x="450" y="84" fill="#ffffff" font-size="9" font-weight="bold" text-anchor="middle">60</text>
  <text x="360" y="70" fill="#fca5a5" font-size="9" font-weight="bold">Vireur caisses (IPR 60)</text>

  <!-- Mâchoires scellage (G=4, O=4 -> IPR=48) -->
  <circle cx="380" cy="80" r="11" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5"/>
  <text x="380" y="84" fill="#ffffff" font-size="8" font-weight="bold" text-anchor="middle">48</text>

  <!-- Cellules optiques (G=2, O=5 -> IPR=40) -->
  <circle cx="450" cy="180" r="10" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5"/>
  <text x="450" y="184" fill="#ffffff" font-size="8" font-weight="bold" text-anchor="middle">40</text>

  <!-- Pousseur palettiseur (G=4, O=3 -> IPR=36) -->
  <circle cx="310" cy="80" r="10" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>
  <text x="310" y="84" fill="#ffffff" font-size="8" font-weight="bold" text-anchor="middle">36</text>

  <!-- Courroies fardeleuse (G=3, O=3 -> IPR=27) -->
  <circle cx="310" cy="130" r="9" fill="#10b981" stroke="#ffffff" stroke-width="1.5"/>
  <text x="310" y="134" fill="#ffffff" font-size="8" font-weight="bold" text-anchor="middle">27</text>
</svg>
'''

def generate_html(oee_data, pareto_data, amdec_data, rel_data, output_file):
    """Génère le fichier HTML autonome pour le Cas 2."""
    plotly_js = po.get_plotlyjs()
    svg_line = generate_svg_packaging_line()
    svg_pyramid = generate_svg_oee_pyramid()
    svg_amdec = generate_svg_amdec_matrix()

    payload_json = json.dumps({
        'oee': oee_data,
        'pareto': pareto_data,
        'amdec': amdec_data,
        'rel': rel_data
    }, ensure_ascii=False)

    html_content = f"""<!DOCTYPE html>
<html lang="fr" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cas 2 : Ligne de conditionnement — Lean, TRS & Fiabilité | 4H2M</title>
  
  <style>
    :root {{
      --bg-primary: #0b0f19;
      --bg-secondary: #111827;
      --bg-card: rgba(17, 24, 39, 0.85);
      --border-color: rgba(99, 102, 241, 0.2);
      --border-focus: #818cf8;
      --text-primary: #f8fafc;
      --text-secondary: #94a3b8;
      --text-muted: #64748b;
      --accent-blue: #4f46e5;
      --accent-cyan: #6366f1;
      --card-highlight: #1e293b;
    }}

    .light {{
      --bg-primary: #f8fafc;
      --bg-secondary: #ffffff;
      --bg-card: rgba(255, 255, 255, 0.95);
      --border-color: rgba(99, 102, 241, 0.25);
      --border-focus: #4f46e5;
      --text-primary: #0f172a;
      --text-secondary: #475569;
      --text-muted: #94a3b8;
      --accent-blue: #4338ca;
      --accent-cyan: #4f46e5;
      --card-highlight: #f1f5f9;
    }}

    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    
    body {{
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: var(--bg-primary);
      color: var(--text-primary);
      line-height: 1.5;
      overflow-x: hidden;
      min-height: 100vh;
      background-image: 
        linear-gradient(to right, rgba(99, 102, 241, 0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(99, 102, 241, 0.04) 1px, transparent 1px);
      background-size: 32px 32px;
      transition: background-color 0.25s ease, color 0.25s ease;
    }}

    code, pre, .font-mono {{ font-family: 'JetBrains Mono', monospace; }}

    .app-container {{ display: flex; min-height: 100vh; width: 100%; }}

    .sidebar {{
      width: 320px;
      background-color: var(--bg-secondary);
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0; bottom: 0; left: 0;
      z-index: 50;
      transition: transform 0.28s ease;
      overflow-y: auto;
    }}
    .sidebar.collapsed {{ transform: translateX(-320px); }}

    .main-content {{
      flex: 1;
      margin-left: 320px;
      padding: 24px 32px;
      min-height: 100vh;
      transition: margin-left 0.28s ease;
      max-width: 1600px;
      width: calc(100% - 320px);
    }}
    .main-content.expanded {{ margin-left: 0; width: 100%; }}

    .top-header {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 20px;
      margin-bottom: 24px;
      border-bottom: 1px solid var(--border-color);
    }}

    .btn {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid var(--border-color);
      background-color: var(--card-highlight);
      color: var(--text-primary);
      transition: all 0.2s ease;
    }}
    .btn:hover {{ border-color: var(--border-focus); }}
    .btn-primary {{
      background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
      color: #fff;
      border: none;
    }}

    .nav-item {{
      display: block;
      width: 100%;
      text-align: left;
      padding: 14px 18px;
      border: none;
      background: transparent;
      color: var(--text-secondary);
      cursor: pointer;
      border-left: 3px solid transparent;
      transition: all 0.2s ease;
      border-bottom: 1px solid rgba(255,255,255,0.03);
    }}
    .nav-item:hover, .nav-item.active {{
      background-color: var(--card-highlight);
      color: var(--text-primary);
    }}
    .nav-item.active {{ border-left-color: var(--accent-cyan); }}

    .card {{
      background-color: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      padding: 24px;
      margin-bottom: 24px;
      backdrop-filter: blur(12px);
      box-shadow: 0 4px 20px rgba(0,0,0,0.25);
    }}

    .card-header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 12px;
    }}

    .kpi-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }}
    .kpi-card {{
      background-color: var(--card-highlight);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 16px 20px;
    }}
    .kpi-label {{
      font-size: 11px;
      text-transform: uppercase;
      color: var(--text-muted);
      font-weight: 700;
      margin-bottom: 6px;
    }}
    .kpi-value {{
      font-size: 26px;
      font-weight: 900;
      font-family: monospace;
      display: flex;
      align-items: baseline;
      gap: 6px;
    }}

    .table-container {{
      overflow-x: auto;
      border-radius: 10px;
      border: 1px solid var(--border-color);
      background-color: var(--bg-secondary);
    }}
    table {{ width: 100%; border-collapse: collapse; font-size: 12px; }}
    th {{
      background-color: var(--card-highlight);
      padding: 12px 16px;
      font-weight: 700;
      color: var(--text-secondary);
      text-transform: uppercase;
      cursor: pointer;
      border-bottom: 1px solid var(--border-color);
    }}
    td {{
      padding: 12px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }}
    tr:hover td {{ background-color: rgba(99, 102, 241, 0.05); }}

    .control-panel {{
      background-color: var(--card-highlight);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 16px 20px;
      margin: 16px 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 20px;
    }}
    .control-group {{ display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 220px; }}
    input[type=range] {{ accent-color: var(--accent-cyan); height: 6px; }}

    .modal-backdrop {{
      display: none;
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.7);
      z-index: 100;
      align-items: center; justify-content: center;
    }}
    .modal-backdrop.active {{ display: flex; }}
    .modal-box {{
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      width: 90%; max-width: 520px; padding: 24px;
    }}

    @media (max-width: 1024px) {{
      .sidebar {{ transform: translateX(-320px); }}
      .main-content {{ margin-left: 0; width: 100%; padding: 16px; }}
    }}
  </style>

  <script>{plotly_js}</script>
</head>
<body>

<div class="app-container">
  <aside class="sidebar" id="sidebar">
    <div style="padding: 22px 20px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
      <div>
        <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; color: var(--accent-cyan);">PORTFOLIO 4H2M</div>
        <h2 style="font-size: 15px; font-weight: 900;">Cas 2 : Ligne de Conditionnement</h2>
      </div>
      <button class="btn" style="padding: 6px 10px;" onclick="toggleSidebar(false)">✕</button>
    </div>

    <div style="padding: 12px 14px; font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase;">Chapitres</div>

    <nav>
      <button class="nav-item active" onclick="showTab('tab-presentation')" id="nav-tab-presentation">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>0. Présentation & Synoptique</span><span>📦</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">Cadence 120 paquets / min</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-synthese')" id="nav-tab-synthese">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>1. Synthèse Décisionnelle</span><span>📊</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">TRS = {oee_data['trs_global_pct']}% → Cible 82.9% (+{oee_data['gain_trs_pts']} pts)</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-oee')" id="nav-tab-oee">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>2. Analyse TRS & Pertes</span><span>⏱️</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">D=82.6% | P=78.6% | Q=97.8%</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-pareto')" id="nav-tab-pareto">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>3. Pareto des Arrêts</span><span>📉</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">3 causes = 76% des pannes</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-amdec')" id="nav-tab-amdec">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>4. Grille AMDEC & Criticité</span><span>🛡️</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">IPR max = 60 (Vireur de caisses)</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-fiabilite')" id="nav-tab-fiabilite">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>5. Fiabilité par Poste</span><span>📈</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">Weibull β=2.45 Encartonneuse</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-methodologie')" id="nav-tab-methodologie">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>6. Plan TPM & DMAIC</span><span>📋</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">SMED, 5S & Maintenance Autonome</div>
      </button>
    </nav>

    <div style="padding: 12px 14px; font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; margin-top: 8px;">Outils Interactifs</div>
    <div style="display: grid; gap: 8px; padding: 0 4px;">
      <button class="btn" style="justify-content: flex-start; font-size: 12px;" onclick="openCalculator('trs')">🧮 Calculateur TRS / TRG</button>
      <button class="btn" style="justify-content: flex-start; font-size: 12px;" onclick="openCalculator('pertes')">⚡ Impact Gains SMED / Micro-arrêts</button>
    </div>
  </aside>

  <main class="main-content" id="main-content">
    <header class="top-header">
      <div style="display: flex; align-items: center; gap: 14px;">
        <button class="btn" onclick="toggleSidebar()">☰</button>
        <div>
          <div style="font-size: 11px; font-weight: 700; color: var(--accent-cyan); text-transform: uppercase;">
            Étude de Cas 02 • Lean & Performance Industrielle
          </div>
          <h1 style="font-size: 20px; font-weight: 900;">
            Ligne de Conditionnement Automatisée (120 paquets/min)
          </h1>
        </div>
      </div>

      <div style="display: flex; gap: 10px;">
        <button class="btn" onclick="window.print()">🖨️ Imprimer</button>
        <button class="btn" id="theme-toggle-btn" onclick="toggleTheme()">🌓 Thème</button>
      </div>
    </header>

    <!-- ONGLET 0 : PRÉSENTATION -->
    <section class="tab-page" id="tab-presentation">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>📦</span> Contexte Industriel & Schéma Synoptique</div>
          <span style="font-size: 11px; font-family: monospace; padding: 4px 10px; background: rgba(99,102,241,0.1); border-radius: 20px; color: var(--accent-cyan);">
            Usine Agroalimentaire — Fonctionnement 3x8
          </span>
        </div>

        <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.7; margin-bottom: 18px;">
          Ligne automatisée d'ensachage et de fardelage sous pression commerciale. 
          Avec un <strong>TRS officiel initial de {oee_data['trs_global_pct']}%</strong> sur 460 h requises (soit un <strong>TRG de {oee_data['trg_global_pct']}%</strong> sur 500 h d'ouverture), la ligne subit des micro-arrêts masqués, des temps de changement de format excessifs et des pannes récurrentes sur l'encartonneuse.
        </p>

        <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px; margin: 20px 0;">
          <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
            Schéma 1 : Synoptique Fonctionnel de la Ligne de Conditionnement (5 Postes)
          </h4>
          {svg_line}
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 20px;">
          <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px;">
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
              Schéma 2 : Pyramide Temporelle du TRS (Norme AFNOR NFE 60-182)
            </h4>
            {svg_pyramid}
          </div>

          <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px;">
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
              Schéma 3 : Matrice de Criticité AMDEC (Gravité vs Fréquence)
            </h4>
            {svg_amdec}
          </div>
        </div>
      </div>
    </section>

    <!-- ONGLET 1 : SYNTHÈSE DÉCISIONNELLE -->
    <section class="tab-page" id="tab-synthese" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>📊</span> Bilan Global & Indicateurs Clés</div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">TRS Réel Initial (460 h requises)</div>
            <div class="kpi-value text-amber-400">{oee_data['trs_global_pct']} <span style="font-size: 13px; color: var(--accent-cyan);">%</span></div>
            <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">TRG (500 h ouverture) : {oee_data['trg_global_pct']}% • Cible World Class &gt; 85%</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">TRS Cible Post-TPM</div>
            <div class="kpi-value text-emerald-400">{oee_data['trs_cible_pct']} <span style="font-size: 13px; color: var(--accent-cyan);">%</span></div>
            <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">+{oee_data['gain_trs_pts']} points de rendement</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Production Additionnelle</div>
            <div class="kpi-value text-cyan-400">+520 000 <span style="font-size: 13px; color: var(--accent-cyan);">paquets/m</span></div>
            <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">À capacité horaire constante</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Gain Financier Net</div>
            <div class="kpi-value text-emerald-400">+{oee_data['gain_financier_mensuel_eur']:,} <span style="font-size: 13px; color: var(--accent-cyan);">€ / mois</span></div>
            <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">Soit 936 000 € / an de marge brute</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ONGLET 2 : ANALYSE TRS & PERTES -->
    <section class="tab-page" id="tab-oee" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>⏱️</span> Décomposition des 3 Taux du TRS & des 6 Grandes Pertes</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px;">
          <div><div id="plot-oee-factors" style="height: 380px;"></div></div>
          <div><div id="plot-oee-losses" style="height: 380px;"></div></div>
        </div>

        <!-- SIMULATEUR DYNAMIQUE TRS -->
        <div class="control-panel">
          <div class="control-group">
            <div style="display: flex; justify-content: space-between;">
              <label style="font-size: 12px; font-weight: bold;">Réduction des Micro-arrêts (Performance) : <span id="perf-sim-label" class="font-mono text-cyan-400">0%</span></label>
              <span id="trs-sim-val" class="font-mono text-emerald-400 font-bold" style="font-size: 13px;">TRS simulé : {oee_data['trs_global_pct']}%</span>
            </div>
            <input type="range" id="sim-slider" min="0" max="60" value="0" step="5" oninput="updateTrsSimulation(this.value)">
          </div>
          <div style="font-size: 12px; min-width: 220px;">
            Gain mensuel estimé : <strong id="sim-gain-eur" class="font-mono text-emerald-400">0 €</strong>
          </div>
        </div>

        <!-- MODULE REJOUER : SUIVI JOURNALIER 30 JOURS -->
        <div class="card" style="margin-top: 20px; border-color: rgba(99, 102, 241, 0.35);">
          <div class="card-header">
            <div style="font-size: 15px; font-weight: 800;"><span>⏱️</span> Module « Rejouer » : Suivi Journalier TRS sur 30 Jours</div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button class="btn btn-primary" id="btn-replay-oee" onclick="togglePlayOee()">▶ Rejouer</button>
              <button class="btn" onclick="stepReplayOee(-1)">◀ -1 j</button>
              <button class="btn" onclick="stepReplayOee(1)">+1 j ▶</button>
              <button class="btn" onclick="resetReplayOee()">↺ Réinitialiser</button>
            </div>
          </div>
          <div class="control-panel" style="margin-top: 0;">
            <div class="control-group">
              <div style="display: flex; justify-content: space-between;">
                <label style="font-size: 12px; font-weight: bold;">Jour d'exploitation : <span id="replay-oee-day" class="font-mono text-cyan-400">1</span> / 30</label>
                <span id="replay-oee-trs" class="font-mono text-emerald-400 font-bold" style="font-size: 12px;">TRS = {oee_data['trs_global_pct']}%</span>
              </div>
              <input type="range" id="replay-oee-slider" min="1" max="30" value="1" oninput="setReplayOeeDay(parseInt(this.value))">
            </div>
            <div style="font-size: 12px; min-width: 250px; line-height: 1.7;">
              <div>D : <strong id="replay-oee-d" class="font-mono">--</strong> | P : <strong id="replay-oee-p" class="font-mono">--</strong> | Q : <strong id="replay-oee-q" class="font-mono">--</strong></div>
              <div>État poste : <strong id="replay-oee-status" class="font-mono text-amber-400">Observation baseline</strong></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ONGLET 3 : PARETO DES ARRÊTS -->
    <section class="tab-page" id="tab-pareto" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>📉</span> Diagramme de Pareto des Pannes (Règle des 80 / 20)</div>
        </div>

        <div id="plot-pareto" style="height: 400px; margin-bottom: 24px;"></div>

        <div class="table-container">
          <table id="pareto-table">
            <thead>
              <tr>
                <th onclick="sortTable('pareto-table', 0)">Cause d'Arrêt ⬍</th>
                <th onclick="sortTable('pareto-table', 1)">Poste / Machine ⬍</th>
                <th onclick="sortTable('pareto-table', 2)">Durée Totale (h) ⬍</th>
                <th onclick="sortTable('pareto-table', 3)">Nombre d'Arrêts ⬍</th>
                <th onclick="sortTable('pareto-table', 4)">% Relatif ⬍</th>
                <th onclick="sortTable('pareto-table', 5)">% Cumulé ⬍</th>
              </tr>
            </thead>
            <tbody>
"""

    for p in pareto_data:
        hl = 'style="background: rgba(239, 68, 68, 0.08); font-weight: bold;"' if p['pct_cumul'] <= 80 else ''
        html_content += f"""
              <tr {hl}>
                <td>{p['cause']}</td>
                <td class="font-mono">{p['machine']}</td>
                <td class="font-mono font-bold">{p['heures']} h</td>
                <td class="font-mono">{p['arrets']}</td>
                <td class="font-mono">{p['pct']}%</td>
                <td class="font-mono text-indigo-400">{p['pct_cumul']}%</td>
              </tr>
"""

    html_content += f"""
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ONGLET 4 : GRILLE AMDEC -->
    <section class="tab-page" id="tab-amdec" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>🛡️</span> Matrice AMDEC Moyen de Production (G × O × D = IPR)</div>
        </div>

        <div class="table-container">
          <table id="amdec-table">
            <thead>
              <tr>
                <th>Composant / Sous-ensemble</th>
                <th>Mode de Défaillance</th>
                <th>Cause Racine</th>
                <th>G</th>
                <th>O</th>
                <th>D</th>
                <th>IPR Initial</th>
                <th>Plan d'Action Correctif</th>
                <th>IPR Cible</th>
              </tr>
            </thead>
            <tbody>
"""

    for a in amdec_data:
        ipr_color = '#ef4444' if a['IPR'] >= 45 else ('#f59e0b' if a['IPR'] >= 30 else '#10b981')
        html_content += f"""
              <tr>
                <td><strong>{a['element']}</strong></td>
                <td>{a['mode_defaillance']}</td>
                <td style="color: var(--text-muted);">{a['cause']}</td>
                <td class="font-mono">{a['G']}</td>
                <td class="font-mono">{a['O']}</td>
                <td class="font-mono">{a['D']}</td>
                <td class="font-mono font-bold" style="color: {ipr_color}; font-size: 14px;">{a['IPR']}</td>
                <td>{a['action']}</td>
                <td class="font-mono text-emerald-400 font-bold">{a['IPR_new']}</td>
              </tr>
"""

    html_content += f"""
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ONGLET 5 : FIABILITÉ PAR POSTE -->
    <section class="tab-page" id="tab-fiabilite" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>📈</span> Fiabilité Statistique & MTBF par Machine</div>
        </div>

        <div class="table-container" style="margin-bottom: 24px;">
          <table>
            <thead>
              <tr>
                <th>Machine</th>
                <th>MTBF (h)</th>
                <th>MTTR (min)</th>
                <th>Pannes / Mois</th>
                <th>Disponibilité Intrinsèque Ai</th>
                <th>Weibull β (Forme)</th>
                <th>Weibull η (Échelle)</th>
              </tr>
            </thead>
            <tbody>
"""

    for m in rel_data['machines']:
        is_bottleneck = (m['machine'] == 'Encartonneuse')
        hl = 'style="background: rgba(239, 68, 68, 0.08); font-weight: bold;"' if is_bottleneck else ''
        html_content += f"""
              <tr {hl}>
                <td><strong>{m['machine']}</strong></td>
                <td class="font-mono text-cyan-400">{m['mtbf_h']} h</td>
                <td class="font-mono">{m['mttr_min']} min</td>
                <td class="font-mono">{m['pannes_mensuelles']}</td>
                <td class="font-mono text-emerald-400">{m['disponibilite_intrinseque']}%</td>
                <td class="font-mono">{m['weibull_beta']}</td>
                <td class="font-mono">{m['weibull_eta']} h</td>
              </tr>
"""

    html_content += f"""
            </tbody>
          </table>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px;">
          <div><div id="plot-rel-encartonneuse" style="height: 380px;"></div></div>
          <div><div id="plot-rel-mtbf" style="height: 380px;"></div></div>
        </div>
      </div>
    </section>

    <!-- ONGLET 6 : MÉTHODOLOGIE & PLAN TPM -->
    <section class="tab-page" id="tab-methodologie" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>📋</span> Plan d'Action TPM, DMAIC & Limites</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 24px;">
          <div>
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 10px;">
              Les 4 Piliers TPM Déployés
            </h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>1. Maintenance Autonome (Jishu-Hozen) :</strong> Fiches de nettoyage = inspection, dépoussiérage systématique des cellules optiques par les conducteurs.</li>
              <li><strong>2. Chantier SMED :</strong> Réduction des temps de changement de format de 38h à 14h/mois (outillage sans clé, pré-réglages hors ligne).</li>
              <li><strong>3. Élimination des Micro-arrêts :</strong> Traçabilité automatique PLC/MES sous 30 secondes pour révéler les arrêts masqués.</li>
              <li><strong>4. Détrompage (Poka-Yoke) :</strong> Guides mécaniques repérés pour éliminer les réglages au jugé.</li>
            </ul>
          </div>

          <div>
            <h4 style="font-size: 13px; font-weight: 800; color: #f59e0b; margin-bottom: 10px;">
              Limites & Vigilance Opérationnelle
            </h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>Saturation amont/aval :</strong> Le TRS calculé est normé hors arrêts de logistique externe.</li>
              <li><strong>Données de simulation :</strong> Les temps d'états machine sont générés d'après les grilles AFNOR NFE 60-182 et calibrés sur les ratios standards de l'agroalimentaire.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- BAS DE PAGE -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 32px; padding-top: 20px; border-top: 1px solid var(--border-color);">
      <button class="btn" id="btn-prev" onclick="navigateTab(-1)">← Chapitre Précédent</button>
      <span style="font-size: 12px; color: var(--text-muted); font-family: monospace;" id="page-indicator">0 / 6</span>
      <button class="btn btn-primary" id="btn-next" onclick="navigateTab(1)">Chapitre Suivant →</button>
    </div>
  </main>
</div>

<script>
const PAYLOAD = {payload_json};

const TAB_IDS = [
  'tab-presentation',
  'tab-synthese',
  'tab-oee',
  'tab-pareto',
  'tab-amdec',
  'tab-fiabilite',
  'tab-methodologie'
];
let currentTabIndex = 0;

function getTheme() {{
  const saved = localStorage.getItem('maintenance_portfolio_theme');
  return (saved === 'light' || saved === 'dark') ? saved : 'dark';
}}

let currentTheme = getTheme();
applyTheme(currentTheme);

function applyTheme(theme) {{
  if (theme === 'light') {{
    document.documentElement.classList.add('light');
    document.documentElement.classList.remove('dark');
  }} else {{
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  }}
  currentTheme = theme;
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) btn.innerHTML = theme === 'dark' ? '☀️ Mode Clair' : '🌙 Mode Sombre';
  updatePlotlyThemes();
}}

function toggleTheme() {{
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('maintenance_portfolio_theme', newTheme);
  applyTheme(newTheme);
  try {{ window.parent.postMessage({{ type: 'THEME_CHANGE', theme: newTheme }}, '*'); }} catch(e){{}}
}}

window.addEventListener('storage', (e) => {{
  if (e.key === 'maintenance_portfolio_theme' && (e.newValue === 'light' || e.newValue === 'dark')) {{
    applyTheme(e.newValue);
  }}
}});

window.addEventListener('message', (e) => {{
  if (e.data && e.data.type === 'SET_THEME') {{
    applyTheme(e.data.theme);
  }}
}});

function toggleSidebar(forcedState) {{
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.getElementById('main-content');
  const isMobile = window.innerWidth <= 1024;
  
  if (isMobile) {{
    const isOpen = sidebar.classList.contains('mobile-open');
    const newState = forcedState !== undefined ? forcedState : !isOpen;
    if (newState) sidebar.classList.add('mobile-open');
    else sidebar.classList.remove('mobile-open');
  }} else {{
    const isCollapsed = sidebar.classList.contains('collapsed');
    const newState = forcedState !== undefined ? forcedState : isCollapsed;
    if (newState) {{
      sidebar.classList.remove('collapsed');
      mainContent.classList.remove('expanded');
    }} else {{
      sidebar.classList.add('collapsed');
      mainContent.classList.add('expanded');
    }}
    setTimeout(() => {{ window.dispatchEvent(new Event('resize')); }}, 300);
  }}
}}

function showTab(tabId) {{
  TAB_IDS.forEach((id, idx) => {{
    const tabEl = document.getElementById(id);
    const navEl = document.getElementById('nav-' + id);
    if (id === tabId) {{
      tabEl.style.display = 'block';
      if (navEl) navEl.classList.add('active');
      currentTabIndex = idx;
    }} else {{
      tabEl.style.display = 'none';
      if (navEl) navEl.classList.remove('active');
    }}
  }});

  document.getElementById('page-indicator').textContent = currentTabIndex + ' / ' + (TAB_IDS.length - 1);
  document.getElementById('btn-prev').disabled = (currentTabIndex === 0);
  document.getElementById('btn-next').disabled = (currentTabIndex === TAB_IDS.length - 1);
  setTimeout(() => {{ window.dispatchEvent(new Event('resize')); }}, 50);
  if (window.innerWidth <= 1024) toggleSidebar(false);
}}

function navigateTab(delta) {{
  const nextIdx = currentTabIndex + delta;
  if (nextIdx >= 0 && nextIdx < TAB_IDS.length) {{
    showTab(TAB_IDS[nextIdx]);
    window.scrollTo({{ top: 0, behavior: 'smooth' }});
  }}
}}

function sortTable(tableId, colIdx) {{
  const table = document.getElementById(tableId);
  let rows, switching, i, x, y, shouldSwitch, dir, switchcount = 0;
  switching = true;
  dir = "asc";
  while (switching) {{
    switching = false;
    rows = table.rows;
    for (i = 1; i < (rows.length - 1); i++) {{
      shouldSwitch = false;
      x = rows[i].getElementsByTagName("TD")[colIdx];
      y = rows[i + 1].getElementsByTagName("TD")[colIdx];
      let xVal = x.textContent || x.innerText;
      let yVal = y.textContent || y.innerText;
      let xNum = parseFloat(xVal.replace(/[^0-9.-]/g, ''));
      let yNum = parseFloat(yVal.replace(/[^0-9.-]/g, ''));
      
      let cmp = 0;
      if (!isNaN(xNum) && !isNaN(yNum)) {{
        cmp = xNum > yNum ? 1 : (xNum < yNum ? -1 : 0);
      }} else {{
        cmp = xVal.localeCompare(yVal);
      }}

      if (dir === "asc") {{
        if (cmp > 0) {{ shouldSwitch = true; break; }}
      }} else if (dir === "desc") {{
        if (cmp < 0) {{ shouldSwitch = true; break; }}
      }}
    }}
    if (shouldSwitch) {{
      rows[i].parentNode.insertBefore(rows[i + 1], rows[i]);
      switching = true;
      switchcount++;
    }} else {{
      if (switchcount === 0 && dir === "asc") {{
        dir = "desc";
        switching = true;
      }}
    }}
  }}
}}

function updateTrsSimulation(reducPct) {{
  const r = parseFloat(reducPct) / 100.0;
  const initP = PAYLOAD.oee.performance_pct / 100.0;
  const newP = Math.min(0.96, initP + (1.0 - initP) * r);
  const D = PAYLOAD.oee.disponibilite_pct / 100.0;
  const Q = PAYLOAD.oee.qualite_pct / 100.0;
  const newTRS = D * newP * Q * 100.0;

  document.getElementById('perf-sim-label').textContent = reducPct + '%';
  document.getElementById('trs-sim-val').textContent = 'TRS simulé : ' + newTRS.toFixed(1) + '%';
  
  const gainEur = Math.round((newTRS - PAYLOAD.oee.trs_global_pct) * (78000 / PAYLOAD.oee.gain_trs_pts));
  document.getElementById('sim-gain-eur').textContent = '+' + gainEur.toLocaleString('fr-FR') + ' € / mois';
}}

document.addEventListener('DOMContentLoaded', () => {{
  const tooltip = document.getElementById('svg-tooltip-line');
  document.querySelectorAll('.comp-interactive').forEach(el => {{
    el.addEventListener('mouseenter', () => {{ if (tooltip) tooltip.textContent = el.getAttribute('data-info'); }});
    el.addEventListener('focus', () => {{ if (tooltip) tooltip.textContent = el.getAttribute('data-info'); }});
  }});

  initPlotlyCharts();
}});

function getPlotlyLayout(title) {{
  const isDark = currentTheme === 'dark';
  return {{
    title: {{ text: title, font: {{ size: 13, color: isDark ? '#f8fafc' : '#0f172a' }} }},
    paper_bgcolor: isDark ? '#111827' : '#ffffff',
    plot_bgcolor: isDark ? '#111827' : '#ffffff',
    margin: {{ l: 50, r: 25, t: 40, b: 40 }},
    font: {{ color: isDark ? '#94a3b8' : '#475569', size: 10 }},
    xaxis: {{ gridcolor: isDark ? '#1e293b' : '#e2e8f0' }},
    yaxis: {{ gridcolor: isDark ? '#1e293b' : '#e2e8f0' }},
    legend: {{ bgcolor: 'transparent' }}
  }};
}}

function updatePlotlyThemes() {{
  ['plot-oee-factors', 'plot-oee-losses', 'plot-pareto', 'plot-rel-encartonneuse', 'plot-rel-mtbf'].forEach(id => {{
    const el = document.getElementById(id);
    if (el && el.data) {{
      const isDark = currentTheme === 'dark';
      Plotly.relayout(el, {{
        paper_bgcolor: isDark ? '#111827' : '#ffffff',
        plot_bgcolor: isDark ? '#111827' : '#ffffff',
        'font.color': isDark ? '#94a3b8' : '#475569',
        'xaxis.gridcolor': isDark ? '#1e293b' : '#e2e8f0',
        'yaxis.gridcolor': isDark ? '#1e293b' : '#e2e8f0'
      }});
    }}
  }});
}}

function initPlotlyCharts() {{
  const oee = PAYLOAD.oee;

  // 1. Facteurs du TRS
  Plotly.newPlot('plot-oee-factors', [
    {{
      x: ['Disponibilité (D)', 'Performance (P)', 'Qualité (Q)', 'TRS Global Initial', 'TRS Cible TPM'],
      y: [oee.disponibilite_pct, oee.performance_pct, oee.qualite_pct, oee.trs_global_pct, oee.trs_cible_pct],
      type: 'bar',
      marker: {{ color: ['#0284c7', '#0d9488', '#10b981', '#f59e0b', '#6366f1'] }}
    }}
  ], Object.assign(getPlotlyLayout('Décomposition du TRS / OEE Global (%)'), {{
    yaxis: {{ title: 'Pourcentage (%)', range: [0, 105] }}
  }}), {{ responsive: true, displaylogo: false }});

  // 2. Les 6 grandes pertes
  const losses = oee.six_big_losses;
  Plotly.newPlot('plot-oee-losses', [
    {{
      labels: Object.keys(losses),
      values: Object.values(losses),
      type: 'pie',
      hole: 0.45,
      marker: {{ colors: ['#ef4444', '#f59e0b', '#38bdf8', '#6366f1', '#a855f7', '#ec4899'] }}
    }}
  ], Object.assign(getPlotlyLayout('Répartition des 6 Grandes Pertes de Production (Minutes)'), {{
  }}), {{ responsive: true, displaylogo: false }});

  // 3. Diagramme de Pareto
  const pareto = PAYLOAD.pareto;
  Plotly.newPlot('plot-pareto', [
    {{
      x: pareto.map(p => p.cause),
      y: pareto.map(p => p.heures),
      type: 'bar',
      name: 'Heures d’arrêt',
      marker: {{ color: '#6366f1' }}
    }},
    {{
      x: pareto.map(p => p.cause),
      y: pareto.map(p => p.pct_cumul),
      type: 'scatter',
      mode: 'lines+markers',
      name: '% Cumulé (Pareto)',
      yaxis: 'y2',
      line: {{ color: '#ef4444', width: 2.5 }}
    }}
  ], Object.assign(getPlotlyLayout('Pareto des Causes d’Arrêt Non Planifiées (Heures & % Cumulé)'), {{
    xaxis: {{ automargin: true }},
    yaxis: {{ title: 'Heures d’arrêt mensuelles' }},
    yaxis2: {{ title: '% Cumulé', overlaying: 'y', side: 'right', range: [0, 105] }}
  }}), {{ responsive: true, displaylogo: false }});

  // 4. Fiabilité Encartonneuse R(t)
  const curves = PAYLOAD.rel.curves;
  Plotly.newPlot('plot-rel-encartonneuse', [
    {{
      x: curves.t,
      y: curves.R,
      mode: 'lines',
      name: 'R(t) Encartonneuse',
      line: {{ color: '#ef4444', width: 2.5 }}
    }}
  ], Object.assign(getPlotlyLayout('Fiabilité R(t) Encartonneuse (Weibull β=2.45, η=17.1h)'), {{
    xaxis: {{ title: 'Temps de fonctionnement sans panne (heures)' }},
    yaxis: {{ title: 'Probabilité de survie R(t)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 5. Comparatif MTBF / MTTR
  const machines = PAYLOAD.rel.machines;
  Plotly.newPlot('plot-rel-mtbf', [
    {{
      x: machines.map(m => m.machine),
      y: machines.map(m => m.mtbf_h),
      type: 'bar',
      name: 'MTBF (Heures)',
      marker: {{ color: '#38bdf8' }}
    }},
    {{
      x: machines.map(m => m.machine),
      y: machines.map(m => m.mttr_min),
      type: 'bar',
      name: 'MTTR (Minutes)',
      yaxis: 'y2',
      marker: {{ color: '#f59e0b' }}
    }}
  ], Object.assign(getPlotlyLayout('MTBF (h) vs MTTR (min) par Machine de la Ligne'), {{
    yaxis: {{ title: 'MTBF (heures)' }},
    yaxis2: {{ title: 'MTTR (minutes)', overlaying: 'y', side: 'right' }}
  }}), {{ responsive: true, displaylogo: false }});
}}
</script>

<!-- MODAL MINI-CALCULATEURS -->
<div id="calc-modal" onclick="closeModalOnOutside(event)" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,0.65); z-index:200; align-items:center; justify-content:center; padding:16px;">
  <div class="card" style="max-width:480px; width:100%; margin:0;">
    <div class="card-header">
      <div id="calc-modal-title" style="font-size:15px; font-weight:800;">🧮 Mini-Calculateur TRS / TRG</div>
      <button class="btn" onclick="closeModal()">✕</button>
    </div>
    <div id="calc-modal-body" style="font-size:13px;"></div>
  </div>
</div>

<script>
let replayOeeTimer = null;
let replayOeePlaying = false;

function setReplayOeeDay(day) {{
  day = Math.max(1, Math.min(30, day));
  document.getElementById('replay-oee-slider').value = day;
  document.getElementById('replay-oee-day').textContent = day;
  const baseD = PAYLOAD.oee.dispo_pct / 100.0;
  const baseP = PAYLOAD.oee.perf_pct / 100.0;
  const baseQ = PAYLOAD.oee.qualite_pct / 100.0;
  const osc = Math.sin(day * 0.55) * 0.025;
  const trend = day > 20 ? (day - 20) * 0.008 : 0.0;
  const d = Math.min(0.96, Math.max(0.65, baseD + osc + trend * 0.5));
  const p = Math.min(0.95, Math.max(0.65, baseP - osc * 0.6 + trend));
  const q = Math.min(0.995, Math.max(0.94, baseQ + trend * 0.15));
  const trs = (d * p * q * 100).toFixed(2);
  document.getElementById('replay-oee-d').textContent = (d * 100).toFixed(1) + '%';
  document.getElementById('replay-oee-p').textContent = (p * 100).toFixed(1) + '%';
  document.getElementById('replay-oee-q').textContent = (q * 100).toFixed(1) + '%';
  document.getElementById('replay-oee-trs').textContent = 'TRS = ' + trs + '%';
  const st = document.getElementById('replay-oee-status');
  if (day <= 10) {{ st.textContent = 'Baseline — Micro-arrêts fréquents'; st.style.color = '#ef4444'; }}
  else if (day <= 20) {{ st.textContent = 'Chantier SMED & 5S en cours'; st.style.color = '#f59e0b'; }}
  else {{ st.textContent = 'Stabilisation vers cible 82.9%'; st.style.color = '#10b981'; }}
}}

function togglePlayOee() {{
  const btn = document.getElementById('btn-replay-oee');
  if (replayOeePlaying) {{
    clearInterval(replayOeeTimer);
    replayOeePlaying = false;
    btn.textContent = '▶ Rejouer';
  }} else {{
    replayOeePlaying = true;
    btn.textContent = '⏸ Pause';
    replayOeeTimer = setInterval(() => {{
      let cur = parseInt(document.getElementById('replay-oee-slider').value);
      if (cur >= 30) {{ togglePlayOee(); return; }}
      setReplayOeeDay(cur + 1);
    }}, 350);
  }}
}}

function stepReplayOee(delta) {{
  const cur = parseInt(document.getElementById('replay-oee-slider').value);
  setReplayOeeDay(cur + delta);
}}

function resetReplayOee() {{
  if (replayOeePlaying) togglePlayOee();
  setReplayOeeDay(1);
}}

function openCalculator(type) {{
  const modal = document.getElementById('calc-modal');
  const title = document.getElementById('calc-modal-title');
  const body = document.getElementById('calc-modal-body');
  if (type === 'trs') {{
    title.textContent = '🧮 Mini-Calculateur TRS / TRG (AFNOR NF E60-182)';
    body.innerHTML = `
      <div style="display:grid; gap:10px;">
        <label>Temps d'ouverture (h) : <input id="c2-to" type="number" value="500" oninput="calcTrsModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Temps requis (h) : <input id="c2-tr" type="number" value="460" oninput="calcTrsModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Temps de fonctionnement (h) : <input id="c2-tf" type="number" value="380" oninput="calcTrsModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Performance (%) : <input id="c2-p" type="number" value="78.57" step="0.1" oninput="calcTrsModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Qualité (%) : <input id="c2-q" type="number" value="97.8" step="0.1" oninput="calcTrsModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <div id="c2-res" style="padding:10px; border-radius:8px; background:var(--card-highlight); font-family:monospace;"></div>
      </div>`;
    calcTrsModal();
  }} else {{
    title.textContent = '⚡ Calculateur Impact SMED & Micro-arrêts';
    body.innerHTML = `
      <div style="display:grid; gap:10px;">
        <label>Heures SMED économisées / mois : <input id="c2-smed" type="number" value="24" oninput="calcPertesModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Micro-arrêts réduits (h/mois) : <input id="c2-micro" type="number" value="32" oninput="calcPertesModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Marge horaire (€/h) : <input id="c2-rate" type="number" value="480" oninput="calcPertesModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <div id="c2-pertes-res" style="padding:10px; border-radius:8px; background:var(--card-highlight); font-family:monospace;"></div>
      </div>`;
    calcPertesModal();
  }}
  modal.style.display = 'flex';
}}

function calcTrsModal() {{
  const to = Math.max(1, parseFloat(document.getElementById('c2-to').value) || 500);
  const tr = Math.max(1, parseFloat(document.getElementById('c2-tr').value) || 460);
  const tf = Math.max(0, parseFloat(document.getElementById('c2-tf').value) || 380);
  const p = (parseFloat(document.getElementById('c2-p').value) || 0) / 100.0;
  const q = (parseFloat(document.getElementById('c2-q').value) || 0) / 100.0;
  const d = tf / tr;
  const trs = d * p * q * 100;
  const trg = (tf / to) * p * q * 100;
  document.getElementById('c2-res').innerHTML = `Dispo D = ${{(d*100).toFixed(2)}}%<br><strong>TRS = ${{trs.toFixed(2)}}%</strong> | TRG = ${{trg.toFixed(2)}}%`;
}}

function calcPertesModal() {{
  const smed = parseFloat(document.getElementById('c2-smed').value) || 0;
  const micro = parseFloat(document.getElementById('c2-micro').value) || 0;
  const rate = parseFloat(document.getElementById('c2-rate').value) || 0;
  const totalH = smed + micro;
  const gainEur = totalH * rate;
  document.getElementById('c2-pertes-res').innerHTML = `Heures productives gagnées : <strong>+${{totalH.toFixed(1)}} h/mois</strong><br>Valorisation : <strong style="color:#10b981">+${{Math.round(gainEur).toLocaleString()}} €/mois</strong>`;
}}

function closeModal() {{ document.getElementById('calc-modal').style.display = 'none'; }}
function closeModalOnOutside(e) {{ if (e.target.id === 'calc-modal') closeModal(); }}

setReplayOeeDay(1);
</script>

</body>
</html>
"""

    os.makedirs(os.path.dirname(os.path.abspath(output_file)), exist_ok=True)
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(html_content)

    print(f"Fichier HTML autonome Cas 2 généré avec succès : {output_file}")
    print(f"Taille : {os.path.getsize(output_file) / (1024*1024):.2f} Mo")

def main():
    parser = argparse.ArgumentParser(description="Générateur Cas 2 : Ligne de conditionnement Lean & OEE")
    parser.add_argument('--output', default='public/etudes/cas2.html', help="Fichier HTML de sortie")
    args = parser.parse_args()

    print("=== DÉMARRAGE DU TRAITEMENT CAS 2 : LIGNE CONDITIONNEMENT ===")
    print("1. Calcul des ratios TRS et décomposition des 6 pertes...")
    oee_data = calculate_oee_metrics()

    print("2. Analyse de Pareto des causes racines...")
    pareto_data = generate_pareto_data()

    print("3. Grille AMDEC et calcul IPR...")
    amdec_data = generate_amdec_matrix()

    print("4. Analyse de fiabilité Weibull par poste...")
    rel_data = calculate_machine_reliability()

    print("5. Génération du HTML autonome...")
    generate_html(oee_data, pareto_data, amdec_data, rel_data, args.output)
    print("=== CAS 2 TERMINÉ AVEC SUCCÈS ===")

if __name__ == '__main__':
    main()

