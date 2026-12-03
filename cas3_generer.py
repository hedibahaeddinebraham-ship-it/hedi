#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cas3_generer.py - Générateur autonome de l'étude de cas 3
Portfolio « 4H2M — Maintenance Industrielle 4.0 & Fiabilité »
Cas 3 : Centrale de production d'air comprimé (250 kW) — Management Énergétique ISO 50001

Ce script modélise les données énergétiques réelles/simulées (puissance kW, débit Nm3/min, pression),
établit la baseline énergétique (Situation Énergétique de Référence - SER/EnB) selon ISO 50006,
calcule l'Indicateur de Performance Énergétique (EnPI / puissance spécifique kWh/Nm3),
quantifie les fuites d'air par la méthode de charge/vide, évalue les 4 actions d'économie
(colmatage, baisse de pression, filtration, chaleur fatale), calcule le ROI et le CO2 évité,
ajuste la fiabilité Weibull des compresseurs à vis et génère le fichier HTML autonome
100% hors-ligne public/etudes/cas3.html.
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

def calculate_energy_baseline():
    """Génère le profil de consommation annuelle et établit la régression SER (ISO 50006)."""
    np.random.seed(42)
    hours = np.arange(0, 168)  # 1 semaine type (168 heures)
    
    # Profil de débit d'air (Nm3/min)
    # Lundi 0h au Vendredi 22h : Production 3x8 (débit moyen ~ 20.5 Nm3/min avec variations)
    # Samedi et Dimanche : Arrêt de production (seules les fuites consomment : 6.33 Nm3/min)
    debits = []
    puissances = []
    pressions = []
    
    for h in hours:
        day = h // 24
        hour_of_day = h % 24
        is_weekend = (day == 5 or day == 6)
        
        if is_weekend:
            # Période arrêt : régime de fuite permanent (380 Nm3/h = 6.33 Nm3/min)
            q = 6.33 + np.random.normal(0, 0.25)
            # Pression réseau plus élevée car pas de tirage (8.4 bars)
            p_bar = 8.4 + np.random.normal(0, 0.05)
            # Les compresseurs cyclent à vide : puissance moyenne ~ 48 kW
            p_kw = 48.0 + 1.8 * (q - 6.33) + np.random.normal(0, 1.2)
        else:
            # Semaine de production
            # Heures de pointe vs heures normales
            base_q = 21.5 if (6 <= hour_of_day <= 20) else 18.0
            q = base_q + np.random.normal(0, 1.5)
            p_bar = 8.1 + np.random.normal(0, 0.08)
            # Puissance électrique corrélée au débit (P = 6.1 * Q + 28 kW à vide)
            p_kw = 28.0 + 6.15 * q + 8.5 * (p_bar - 7.0) + np.random.normal(0, 2.5)
            
        debits.append(max(4.0, round(float(q), 2)))
        puissances.append(max(25.0, round(float(p_kw), 1)))
        pressions.append(round(float(p_bar), 2))
        
    # Calcul de la puissance spécifique moyenne : kWh / Nm3
    # P_spec = kW / (Nm3/min * 60) = kWh / Nm3
    p_spec = [round(float(p / (q * 60.0)), 4) for p, q in zip(puissances, debits)]
    
    # Métriques annuelles normalisées (6 500 h sous pression / an)
    heures_sous_pression_an = 6500.0
    volume_annuel_nm3 = 7800000.0   # 1 200 Nm³/h × 6 500 h
    conso_annuelle_kwh = 1176000.0
    tarif_elec = 0.16  # € / kWh
    facture_initiale = conso_annuelle_kwh * tarif_elec  # 188 160 €
    
    # Fuites : 380 Nm3/h * 6 500 h = 2 470 000 Nm3/an (soit exactement 31.67% du volume annuel produit)
    debit_fuite_nm3_h = 380.0
    volume_fuite_annuel_nm3 = debit_fuite_nm3_h * heures_sous_pression_an
    taux_fuite_initial = round((volume_fuite_annuel_nm3 / volume_annuel_nm3) * 100.0, 2)
    puissance_specifique_moy = round(conso_annuelle_kwh / volume_annuel_nm3, 4)
    
    return {
        'hours': hours.tolist(),
        'debits': debits,
        'puissances': puissances,
        'pressions': pressions,
        'puissance_specifique': p_spec,
        'heures_sous_pression_an': int(heures_sous_pression_an),
        'volume_annuel_nm3': int(volume_annuel_nm3),
        'volume_fuite_annuel_nm3': int(volume_fuite_annuel_nm3),
        'conso_annuelle_kwh': int(conso_annuelle_kwh),
        'tarif_elec_eur_kwh': tarif_elec,
        'facture_initiale_eur': int(facture_initiale),
        'debit_fuite_nm3_h': debit_fuite_nm3_h,
        'taux_fuite_initial_pct': taux_fuite_initial,
        'puissance_specifique_moyenne': puissance_specifique_moy,  # 0.1508 kWh / Nm3
        'pression_reseau_actuelle_bar': 8.2,
        'pression_requise_postes_bar': 6.2,
        'chute_pression_filtres_bar': 0.8
    }

def calculate_savings_and_roi(baseline_data=None):
    """Chiffre les 4 actions d'économie ISO 50001, le temps de retour et le CO2 évité."""
    conso_base_kwh = float(baseline_data['conso_annuelle_kwh']) if baseline_data else 1176000.0
    taux_fuite_init = float(baseline_data['taux_fuite_initial_pct']) if baseline_data else 31.67
    taux_fuite_cible = 8.0
    tarif = float(baseline_data['tarif_elec_eur_kwh']) if baseline_data else 0.16
    facteur_co2 = 0.052  # kg CO2 / kWh (ADEME Mix électrique français)

    # 1. Colmatage de 47 fuites d'air (Taux ramené de 31.67% à 8.0%, élasticité électrique charge/vide = 0.70)
    delta_fuite = max(0.0, taux_fuite_init - taux_fuite_cible) / 100.0
    kwh_gain_fuites = round(conso_base_kwh * delta_fuite * 0.70)
    eur_gain_fuites = round(kwh_gain_fuites * tarif)

    # Base résiduelle après colmatage des fuites
    conso_residuelle = conso_base_kwh - kwh_gain_fuites

    # 2. Remplacement des filtres coalescents colmatés (-0.8 bar de perte de charge, ~7% par bar)
    kwh_gain_filtres = round(conso_residuelle * (0.8 * 0.07))
    eur_gain_filtres = round(kwh_gain_filtres * tarif)

    # 3. Abaissement de la consigne réseau & cascade VFD (-0.6 bar supplémentaire -> 8.2 à 6.8 bars, ~7% par bar)
    kwh_gain_consigne = round(conso_residuelle * (0.6 * 0.07))
    eur_gain_consigne = round(kwh_gain_consigne * tarif)

    kwh_gain_pression = kwh_gain_filtres + kwh_gain_consigne
    eur_gain_pression = eur_gain_filtres + eur_gain_consigne

    # Total des économies électriques cumulées
    kwh_total_gain = kwh_gain_fuites + kwh_gain_pression
    eur_total_gain = round(kwh_total_gain * tarif)
    pct_facture = round((kwh_total_gain / conso_base_kwh) * 100.0, 1)
    co2_total_gain = (kwh_total_gain * facteur_co2) / 1000.0

    # 4. Action thermique (Phase 2 optionnelle hors CAPEX électrique : récupération chaleur huile compresseur C3)
    kwh_thermique_recuperable = round(conso_base_kwh * 0.12)  # ~12% valorisable en préchauffage ECS/atelier

    # Investissement initial (Audit acoustique + raccords pneumatiques + filtres neufs)
    cout_audit_ultrason = 4200.0
    cout_colmatage_pieces = 6500.0
    cout_filtres_coalescents = 3500.0
    capex_total = cout_audit_ultrason + cout_colmatage_pieces + cout_filtres_coalescents  # 14 200 €

    roi_mois = (capex_total / eur_total_gain) * 12.0

    # Répartition des 47 fuites cartographiées (coût calculé exactement au prorata de eur_gain_fuites)
    zones = [
        ('Atelier Emboutissage / Presses', 16, 142.0),
        ('Ligne de Soudure Robotisée', 12, 98.0),
        ('Cabines de Traitement Peinture', 9, 74.0),
        ('Postes Manuels d\'Assemblage', 7, 45.0),
        ('Collecteur de Purge Centrale', 3, 21.0),
    ]
    total_debit_fuites = sum(z[2] for z in zones)
    fuites_detail = [
        {
            'zone': z[0],
            'nb_fuites': z[1],
            'debit_perdu_nm3_h': z[2],
            'cout_annuel_eur': round(eur_gain_fuites * (z[2] / total_debit_fuites)),
        }
        for z in zones
    ]

    return {
        'gain_kwh_an': int(kwh_total_gain),
        'gain_eur_an': int(eur_total_gain),
        'gain_pct_facture': pct_facture,
        'co2_evite_tonnes_an': round(co2_total_gain, 1),
        'capex_eur': int(capex_total),
        'roi_mois': round(roi_mois, 1),
        'kwh_thermique_chaleur_fatale': int(kwh_thermique_recuperable),
        'actions': [
            {'nom': '1. Colmatage de 47 fuites d\'air', 'kwh': int(kwh_gain_fuites), 'eur': int(eur_gain_fuites), 'part': round(kwh_gain_fuites / kwh_total_gain * 100, 1)},
            {'nom': '2. Remplacement filtres (-0.8 bar)', 'kwh': int(kwh_gain_filtres), 'eur': int(eur_gain_filtres), 'part': round(kwh_gain_filtres / kwh_total_gain * 100, 1)},
            {'nom': '3. Baisse consigne & VFD (-0.6 bar)', 'kwh': int(kwh_gain_consigne), 'eur': int(eur_gain_consigne), 'part': round(kwh_gain_consigne / kwh_total_gain * 100, 1)},
            {'nom': '4. Récupération chaleur fatale (Phase 2)', 'kwh': 0, 'eur': 0, 'part': 0.0, 'note': f'{kwh_thermique_recuperable:,} kWh_th potentiels'},
        ],
        'fuites_detail': fuites_detail
    }

def calculate_compressor_reliability():
    """Analyse de fiabilité Weibull sur les blocs vis lubrifiés des 3 compresseurs."""
    # Historique de pannes sur les compresseurs (blocs vis et composants associés)
    # Compresseur 1 (90 kW Fixe) : 24 500 h
    # Compresseur 2 (90 kW Fixe) : 26 200 h
    # Compresseur 3 (70 kW VFD) : 21 800 h
    np.random.seed(88)
    ttf_blocs_vis = stats.weibull_min.rvs(3.4, loc=0, scale=28000, size=24)
    beta_2p, _, eta_2p = stats.weibull_min.fit(ttf_blocs_vis, floc=0)
    
    mttf = float(eta_2p * gamma(1.0 + 1.0 / beta_2p))
    b10 = float(eta_2p * (-np.log(0.90))**(1.0 / beta_2p))
    
    t_grid = np.linspace(1000, 40000, 100)
    r_grid = np.exp(-(t_grid / eta_2p)**beta_2p)

    return {
        'weibull': {
            'beta': round(float(beta_2p), 2),
            'eta': round(float(eta_2p), 0),
            'mttf': round(mttf, 0),
            'b10': round(b10, 0)
        },
        'curves': {
            't': [round(float(x), 0) for x in t_grid],
            'R': [round(float(x), 4) for x in r_grid]
        },
        'flotte': [
            {'nom': 'Compresseur C1 (Atlas Copco GA90)', 'type': 'Vis lubrifiée fixe', 'puissance': '90 kW', 'heures': 24500, 'statut': 'Normal'},
            {'nom': 'Compresseur C2 (Atlas Copco GA90)', 'type': 'Vis lubrifiée fixe', 'puissance': '90 kW', 'heures': 26200, 'statut': 'Normal'},
            {'nom': 'Compresseur C3 (Atlas Copco GA70 VSD)', 'type': 'Vitesse variable VFD', 'puissance': '70 kW', 'heures': 21800, 'statut': 'Régulation'}
        ]
    }

def generate_svg_compressor_room():
    """Génère le schéma vectoriel technique complet de la centrale de production d'air."""
    return '''
<svg viewBox="0 0 940 320" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="compGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="tankGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="50%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>

  <!-- Ligne collectrice d'air comprimé chaud/humide -->
  <line x1="200" y1="180" x2="420" y2="180" stroke="#0284c7" stroke-width="6"/>
  <!-- Ligne vers sécheur et réservoir -->
  <line x1="420" y1="180" x2="880" y2="180" stroke="#38bdf8" stroke-width="6"/>
  <text x="660" y="165" fill="#38bdf8" font-size="10" font-family="monospace">AIR SEC FILTRÉ (P = 6.8 bars)</text>

  <!-- COMPRESSEUR C1 (90 kW Fixe) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Compresseur C1 (GA90) : 90 kW Vitesse fixe. Débit nominal 15.2 m³/min sous 7.5 bars. Compresseur de base en charge continue.">
    <rect x="50" y="30" width="130" height="90" rx="6" fill="url(#compGrad)" stroke="#38bdf8" stroke-width="2"/>
    <text x="65" y="55" fill="#ffffff" font-size="11" font-weight="bold">COMPRESSEUR C1</text>
    <text x="65" y="75" fill="#38bdf8" font-size="9" font-family="monospace">90 kW Vitesse Fixe</text>
    <text x="65" y="95" fill="#94a3b8" font-size="9">Charge de Base</text>
    <path d="M 180 75 L 230 75 L 230 180" stroke="#0284c7" stroke-width="4" fill="none"/>
  </g>

  <!-- COMPRESSEUR C2 (90 kW Fixe) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Compresseur C2 (GA90) : 90 kW Vitesse fixe. Débit nominal 15.2 m³/min. Appoint lors des pics de production journaliers.">
    <rect x="50" y="140" width="130" height="90" rx="6" fill="url(#compGrad)" stroke="#38bdf8" stroke-width="2"/>
    <text x="65" y="165" fill="#ffffff" font-size="11" font-weight="bold">COMPRESSEUR C2</text>
    <text x="65" y="185" fill="#38bdf8" font-size="9" font-family="monospace">90 kW Vitesse Fixe</text>
    <text x="65" y="205" fill="#94a3b8" font-size="9">Appoint Pic</text>
    <path d="M 180 185 L 200 185" stroke="#0284c7" stroke-width="4"/>
  </g>

  <!-- COMPRESSEUR C3 (70 kW VFD Variable) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Compresseur C3 (GA70 VSD) : 70 kW Variateur VFD. Ajustement continu du débit aux besoins réels. Évite les marches à vide énergivores.">
    <rect x="50" y="250" width="130" height="60" rx="6" fill="url(#compGrad)" stroke="#10b981" stroke-width="2"/>
    <text x="65" y="275" fill="#ffffff" font-size="11" font-weight="bold">COMPRESSEUR C3</text>
    <text x="65" y="295" fill="#34d399" font-size="9" font-family="monospace">70 kW VFD (Variable)</text>
    <path d="M 180 280 L 260 280 L 260 180" stroke="#10b981" stroke-width="4" fill="none"/>
  </g>

  <!-- RÉSERVOIR TAMPON (5 000 L) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Réservoir d'Air Vertical (5 000 Litres) : Amortit les fluctuations de pression et permet la séparation primaire des condensats.">
    <rect x="300" y="80" width="80" height="200" rx="25" fill="url(#tankGrad)" stroke="#94a3b8" stroke-width="2"/>
    <text x="312" y="180" fill="#ffffff" font-size="10" font-weight="bold" transform="rotate(-90 312 180)">RÉSERVOIR 5 000 L</text>
    <circle cx="340" cy="180" r="6" fill="#38bdf8"/>
  </g>

  <!-- SÉCHEUR FRIGORIFIQUE (Point de rosée +3°C) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Sécheur Frigorifique : Élimination de l'eau condensée. Point de rosée sous pression garanti à +3°C (Norme ISO 8573-1 Classe 4).">
    <rect x="420" y="125" width="100" height="110" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
    <text x="430" y="160" fill="#ffffff" font-size="10" font-weight="bold">SÉCHEUR</text>
    <text x="430" y="180" fill="#38bdf8" font-size="9" font-family="monospace">Point Rosée +3°C</text>
    <text x="430" y="200" fill="#94a3b8" font-size="8">Purgeur capacitif</text>
  </g>

  <!-- BATTERIE DE FILTRATION COALESCENTE (Filtres colmatés remplacés) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Batterie de Filtration Submicronique : Perte de charge initiale ΔP = 0.8 bar (filtres saturés), ramenée à 0.15 bar après remplacement.">
    <rect x="560" y="145" width="60" height="70" rx="4" fill="#0369a1" stroke="#38bdf8" stroke-width="1.5"/>
    <text x="568" y="175" fill="#ffffff" font-size="9" font-weight="bold">FILTRES</text>
    <text x="565" y="195" fill="#bae6fd" font-size="8" font-family="monospace">ΔP = 0.15 b</text>
  </g>

  <!-- DÉBITMÈTRE MASSIQUE THERMIQUE & DÉPART USINE -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Départ Réseau Usine : Équipé d'un débitmètre massique thermique (Nm³/min) et transmetteur de pression 4-20 mA pour calcul EnPI temps réel.">
    <circle cx="680" cy="180" r="14" fill="#10b981" stroke="#ffffff" stroke-width="2"/>
    <text x="680" y="184" fill="#ffffff" font-size="9" font-weight="bold" text-anchor="middle">IPÉ</text>
    <path d="M 720 180 L 880 180" stroke="#10b981" stroke-width="6"/>
    <polygon points="875,170 895,180 875,190" fill="#10b981"/>
    <text x="740" y="210" fill="#34d399" font-size="11" font-weight="bold">VERS ATELIERS (Usine)</text>
  </g>

  <!-- Tooltip dynamique -->
  <rect x="50" y="275" width="840" height="35" rx="6" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
  <text id="svg-tooltip-energy" x="65" y="297" fill="#38bdf8" font-size="11" font-family="sans-serif">
    💡 Survolez ou naviguez au clavier (Tab) sur les 3 compresseurs, le réservoir et le sécheur pour inspecter la centrale.
  </text>
</svg>
'''

def generate_svg_screw_compressor():
    """Génère la coupe technique vectorielle du bloc vis lubrifiée."""
    return '''
<svg viewBox="0 0 540 280" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <!-- Carter extérieur du bloc vis -->
  <rect x="50" y="40" width="440" height="200" rx="12" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
  
  <!-- Vis Mâle (4 lobes) -->
  <rect x="90" y="70" width="240" height="60" rx="8" fill="#0284c7" stroke="#38bdf8" stroke-width="2"/>
  <text x="110" y="105" fill="#ffffff" font-size="12" font-weight="bold">Rotor Mâle (4 Lobes)</text>
  <path d="M 100 80 Q 150 120 200 80 Q 250 120 300 80" stroke="#bae6fd" stroke-width="2" fill="none"/>

  <!-- Vis Femelle (6 cannelures) -->
  <rect x="90" y="145" width="240" height="60" rx="8" fill="#0369a1" stroke="#38bdf8" stroke-width="2"/>
  <text x="110" y="180" fill="#ffffff" font-size="12" font-weight="bold">Rotor Femelle (6 Cannelures)</text>
  <path d="M 100 155 Q 150 195 200 155 Q 250 195 300 155" stroke="#bae6fd" stroke-width="2" fill="none"/>

  <!-- Injection d'huile de refroidissement -->
  <circle cx="360" cy="135" r="16" fill="#f59e0b" stroke="#ffffff" stroke-width="2"/>
  <text x="360" y="139" fill="#0f172a" font-size="9" font-weight="bold" text-anchor="middle">HUILE</text>
  <text x="385" y="140" fill="#fde68a" font-size="10" font-family="monospace">Injection Huile Refroidissement</text>

  <!-- Aspiration air atmosphérique -->
  <path d="M 30 135 L 80 135" stroke="#38bdf8" stroke-width="4" marker-end="url(#arrow)"/>
  <text x="15" y="115" fill="#38bdf8" font-size="10" font-weight="bold">ASPIRATION</text>

  <!-- Refoulement air + huile vers séparateur -->
  <path d="M 340 135 L 470 135" stroke="#ef4444" stroke-width="5"/>
  <text x="400" y="115" fill="#ef4444" font-size="10" font-weight="bold">REFOULEMENT</text>
  <text x="400" y="170" fill="#fca5a5" font-size="9" font-family="monospace">P = 7-8 bars (85°C)</text>
</svg>
'''

def generate_svg_sankey_energy():
    """Génère le diagramme de flux énergétique (Sankey simplifié)."""
    return '''
<svg viewBox="0 0 540 280" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <!-- Entrée 100% Énergie Électrique -->
  <rect x="30" y="70" width="110" height="140" rx="8" fill="#0284c7" stroke="#38bdf8" stroke-width="2"/>
  <text x="40" y="130" fill="#ffffff" font-size="11" font-weight="bold">ÉNERGIE</text>
  <text x="40" y="148" fill="#ffffff" font-size="11" font-weight="bold">ÉLECTRIQUE</text>
  <text x="40" y="170" fill="#bae6fd" font-size="12" font-family="monospace" font-weight="black">100 %</text>
  <text x="40" y="190" fill="#94a3b8" font-size="9">1 176 000 kWh/an</text>

  <!-- Flux 1 : Air comprimé utile (10%) -->
  <path d="M 140 85 C 240 85 300 40 400 40" stroke="#10b981" stroke-width="20" fill="none"/>
  <rect x="400" y="25" width="120" height="35" rx="4" fill="#10b981"/>
  <text x="410" y="46" fill="#ffffff" font-size="10" font-weight="bold">Énergie Utile (10%)</text>

  <!-- Flux 2 : Chaleur récupérable sur huile (72%) -->
  <path d="M 140 140 C 240 140 300 115 400 115" stroke="#f59e0b" stroke-width="45" fill="none"/>
  <rect x="400" y="95" width="120" height="40" rx="4" fill="#f59e0b"/>
  <text x="410" y="115" fill="#0f172a" font-size="10" font-weight="bold">Chaleur Huile (72%)</text>
  <text x="410" y="128" fill="#78350f" font-size="8">Récupérable Chauffage</text>

  <!-- Flux 3 : Refroidissement air moteur (13%) -->
  <path d="M 140 180 C 240 180 300 180 400 180" stroke="#64748b" stroke-width="16" fill="none"/>
  <rect x="400" y="165" width="120" height="30" rx="4" fill="#64748b"/>
  <text x="410" y="184" fill="#ffffff" font-size="9">Air rejeté (13%)</text>

  <!-- Flux 4 : Pertes rayonnement moteur (5%) -->
  <path d="M 140 200 C 240 200 300 230 400 230" stroke="#ef4444" stroke-width="10" fill="none"/>
  <rect x="400" y="215" width="120" height="30" rx="4" fill="#ef4444"/>
  <text x="410" y="234" fill="#ffffff" font-size="9">Pertes moteur (5%)</text>
</svg>
'''

def generate_html(baseline_data, savings_data, rel_data, output_file):
    """Génère le fichier HTML autonome pour le Cas 3."""
    plotly_js = po.get_plotlyjs()
    svg_room = generate_svg_compressor_room()
    svg_screw = generate_svg_screw_compressor()
    svg_sankey = generate_svg_sankey_energy()

    payload_json = json.dumps({
        'base': baseline_data,
        'save': savings_data,
        'rel': rel_data
    }, ensure_ascii=False)

    html_content = f"""<!DOCTYPE html>
<html lang="fr" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cas 3 : Centrale d'air comprimé (250 kW) — Management Énergétique ISO 50001 | 4H2M</title>
  
  <style>
    :root {{
      --bg-primary: #0b0f19;
      --bg-secondary: #111827;
      --bg-card: rgba(17, 24, 39, 0.85);
      --border-color: rgba(16, 185, 129, 0.2);
      --border-focus: #34d399;
      --text-primary: #f8fafc;
      --text-secondary: #94a3b8;
      --text-muted: #64748b;
      --accent-blue: #059669;
      --accent-cyan: #10b981;
      --card-highlight: #1e293b;
    }}

    .light {{
      --bg-primary: #f8fafc;
      --bg-secondary: #ffffff;
      --bg-card: rgba(255, 255, 255, 0.95);
      --border-color: rgba(16, 185, 129, 0.25);
      --border-focus: #059669;
      --text-primary: #0f172a;
      --text-secondary: #475569;
      --text-muted: #94a3b8;
      --accent-blue: #047857;
      --accent-cyan: #059669;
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
        linear-gradient(to right, rgba(16, 185, 129, 0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(16, 185, 129, 0.04) 1px, transparent 1px);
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
    tr:hover td {{ background-color: rgba(16, 185, 129, 0.05); }}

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
        <h2 style="font-size: 15px; font-weight: 900;">Cas 3 : Centrale Air 250 kW</h2>
      </div>
      <button class="btn" style="padding: 6px 10px;" onclick="toggleSidebar(false)">✕</button>
    </div>

    <div style="padding: 12px 14px; font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase;">Chapitres</div>

    <nav>
      <button class="nav-item active" onclick="showTab('tab-presentation')" id="nav-tab-presentation">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>0. Présentation & Schémas</span><span>⚡</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">Centrale 3 Compresseurs 250 kW</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-synthese')" id="nav-tab-synthese">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>1. Synthèse Énergétique</span><span>📊</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">-{savings_data['gain_eur_an']:,} €/an | ROI {savings_data['roi_mois']} mois</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-enpi')" id="nav-tab-enpi">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>2. Baseline & EnPI ISO 50001</span><span>📈</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">P_spécifique = {baseline_data['puissance_specifique_moyenne']} kWh/Nm³</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-fuites')" id="nav-tab-fuites">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>3. Détection Fuites (Week-end)</span><span>🔍</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">{baseline_data['debit_fuite_nm3_h']:.0f} Nm³/h ({baseline_data['taux_fuite_initial_pct']}% du volume)</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-actions')" id="nav-tab-actions">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>4. Plan d'Économie & ROI</span><span>💰</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">{savings_data['gain_kwh_an'] // 1000} MWh/an économisés</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-fiabilite')" id="nav-tab-fiabilite">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>5. Fiabilité des Vis (Weibull)</span><span>⚙️</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">MTBF = 25 200 h (Weibull β=3.4)</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-methodologie')" id="nav-tab-methodologie">
        <div style="font-size: 13px; font-weight: 700; display: flex; justify-content: space-between;"><span>6. Méthodologie & Limites</span><span>📋</span></div>
        <div style="font-size: 11px; font-family: monospace; color: var(--accent-cyan); margin-top: 4px;">Norme ISO 50006 & Audit ADEME</div>
      </button>
    </nav>

    <div style="padding: 12px 14px; font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; margin-top: 8px;">Outils Interactifs</div>
    <div style="display: grid; gap: 8px; padding: 0 4px;">
      <button class="btn" style="justify-content: flex-start; font-size: 12px;" onclick="openCalculator('fuite')">💨 Calculateur Fuites d'Air</button>
      <button class="btn" style="justify-content: flex-start; font-size: 12px;" onclick="openCalculator('enpi')">⚡ Calculateur EnPI & ΔP</button>
    </div>
  </aside>

  <main class="main-content" id="main-content">
    <header class="top-header">
      <div style="display: flex; align-items: center; gap: 14px;">
        <button class="btn" onclick="toggleSidebar()">☰</button>
        <div>
          <div style="font-size: 11px; font-weight: 700; color: var(--accent-cyan); text-transform: uppercase;">
            Étude de Cas 03 • Management Énergétique ISO 50001
          </div>
          <h1 style="font-size: 20px; font-weight: 900;">
            Centrale de Production d'Air Comprimé Industrielle (250 kW)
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
          <div style="font-size: 16px; font-weight: 800;"><span>⚡</span> Contexte Industriel & Schémas de la Centrale</div>
          <span style="font-size: 11px; font-family: monospace; padding: 4px 10px; background: rgba(16,185,129,0.1); border-radius: 20px; color: var(--accent-cyan);">
            Site Métallurgique — Usage Énergétique Significatif (UES n°1)
          </span>
        </div>

        <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.7; margin-bottom: 18px;">
          L'air comprimé représente <strong>28% de la consommation électrique totale</strong> de l'usine ({baseline_data['conso_annuelle_kwh']:,} kWh/an, soit {baseline_data['facture_initiale_eur']:,} €/an). 
          L'audit initial sur {baseline_data['heures_sous_pression_an']:,} h/an sous pression a mis en évidence un <strong>taux de fuites critique de {baseline_data['taux_fuite_initial_pct']}%</strong> ({baseline_data['volume_fuite_annuel_nm3']:,} Nm³/an perdus), une pression de consigne réseau excessive (8.2 bars vs 6.2 bars requis) 
          et des pertes de charge massives (0.8 bar) sur les filtres coalescents colmatés.
        </p>

        <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px; margin: 20px 0;">
          <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
            Schéma 1 : Architecture Complète de la Centrale d'Air Comprimé (3 Compresseurs 250 kW)
          </h4>
          {svg_room}
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 20px;">
          <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px;">
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
              Schéma 2 : Coupe du Bloc Vis Lubrifiée (Double Rotor Mâle/Femelle)
            </h4>
            {svg_screw}
          </div>

          <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px;">
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
              Schéma 3 : Diagramme de Sankey des Flux Énergétiques
            </h4>
            {svg_sankey}
          </div>
        </div>
      </div>
    </section>

    <!-- ONGLET 1 : SYNTHÈSE ÉNERGÉTIQUE -->
    <section class="tab-page" id="tab-synthese" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>📊</span> Bilan Financier & Performance Environnementale</div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Économies Financières Annuelles</div>
            <div class="kpi-value text-emerald-400">-{savings_data['gain_eur_an']:,} <span style="font-size: 13px; color: var(--accent-cyan);">€ / an</span></div>
            <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">-{savings_data['gain_pct_facture']}% sur la facture globale</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Énergie Électrique Évitée</div>
            <div class="kpi-value text-cyan-400">{savings_data['gain_kwh_an']:,} <span style="font-size: 13px; color: var(--accent-cyan);">kWh / an</span></div>
            <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">{savings_data['gain_kwh_an'] / 1000:.1f} MWh économisés</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Temps de Retour sur Investissement</div>
            <div class="kpi-value text-emerald-400">{savings_data['roi_mois']} <span style="font-size: 13px; color: var(--accent-cyan);">mois</span></div>
            <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">Investissement CAPEX : 14 200 €</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Impact Carbone RSE (ADEME)</div>
            <div class="kpi-value text-emerald-400">{savings_data['co2_evite_tonnes_an']} <span style="font-size: 13px; color: var(--accent-cyan);">t CO₂ / an</span></div>
            <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">Contribution décarbonation</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ONGLET 2 : BASELINE & ENPI -->
    <section class="tab-page" id="tab-enpi" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>📈</span> Situation Énergétique de Référence (SER / EnB) & IPÉ Spécifique</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px;">
          <div><div id="plot-baseline-scatter" style="height: 380px;"></div></div>
          <div><div id="plot-spec-power" style="height: 380px;"></div></div>
        </div>
      </div>
    </section>

    <!-- ONGLET 3 : DÉTECTION DES FUITES -->
    <section class="tab-page" id="tab-fuites" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>🔍</span> Auscultation Ultrasonore & Détection des Fuites Week-end</div>
        </div>

        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px;">
          Pendant les arrêts de week-end (production à l'arrêt), la puissance électrique ne redescend pas à zéro mais stagne à <strong>48 kW</strong> 
          en raison du cyclage continu des compresseurs alimentant les 47 fuites du réseau (débit de fuite : <strong>380 Nm³/h</strong>).
        </p>

        <div id="plot-weekly-profile" style="height: 380px; margin-bottom: 24px;"></div>

        <h3 style="font-size: 14px; font-weight: 800; margin-bottom: 12px;">Cartographie des 47 Fuites d'Air par Atelier</h3>
        <div class="table-container">
          <table id="fuites-table">
            <thead>
              <tr>
                <th onclick="sortTable('fuites-table', 0)">Zone / Atelier ⬍</th>
                <th onclick="sortTable('fuites-table', 1)">Nombre de Fuites ⬍</th>
                <th onclick="sortTable('fuites-table', 2)">Débit Perdu (Nm³/h) ⬍</th>
                <th onclick="sortTable('fuites-table', 3)">Coût Électrique Annuel ⬍</th>
              </tr>
            </thead>
            <tbody>
"""

    for f in savings_data['fuites_detail']:
        html_content += f"""
              <tr>
                <td><strong>{f['zone']}</strong></td>
                <td class="font-mono">{f['nb_fuites']}</td>
                <td class="font-mono font-bold text-red-400">{f['debit_perdu_nm3_h']} Nm³/h</td>
                <td class="font-mono text-emerald-400 font-bold">{f['cout_annuel_eur']:,} € / an</td>
              </tr>
"""

    html_content += f"""
            </tbody>
          </table>
        </div>

        <!-- MODULE REJOUER : PROFIL HORAIRE 24H -->
        <div class="card" style="margin-top: 20px; border-color: rgba(16, 185, 129, 0.35);">
          <div class="card-header">
            <div style="font-size: 15px; font-weight: 800;"><span>⏱️</span> Module « Rejouer » : Profil Horaire 24h (Production vs Fuites)</div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button class="btn btn-primary" id="btn-replay-air" onclick="togglePlayAir()">▶ Rejouer</button>
              <button class="btn" onclick="stepReplayAir(-1)">◀ -1 h</button>
              <button class="btn" onclick="stepReplayAir(1)">+1 h ▶</button>
              <button class="btn" onclick="resetReplayAir()">↺ Réinitialiser</button>
            </div>
          </div>
          <div class="control-panel" style="margin-top: 0;">
            <div class="control-group">
              <div style="display: flex; justify-content: space-between;">
                <label style="font-size: 12px; font-weight: bold;">Heure de la journée : <span id="replay-air-hour" class="font-mono text-cyan-400">00:00</span></label>
                <span id="replay-air-kw" class="font-mono text-emerald-400 font-bold" style="font-size: 12px;">Puissance : 48.0 kW</span>
              </div>
              <input type="range" id="replay-air-slider" min="0" max="23" value="0" oninput="setReplayAirHour(parseInt(this.value))">
            </div>
            <div style="font-size: 12px; min-width: 260px; line-height: 1.7;">
              <div>Débit total : <strong id="replay-air-flow" class="font-mono">--</strong> Nm³/h | Part fuites : <strong id="replay-air-leak" class="font-mono text-red-400">--</strong></div>
              <div>Régime centrale : <strong id="replay-air-regime" class="font-mono">--</strong></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ONGLET 4 : ACTIONS D'ÉCONOMIE -->
    <section class="tab-page" id="tab-actions" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>💰</span> Plan de Performance ISO 50001 & Simulateur de Pression</div>
        </div>

        <!-- SIMULATEUR INTERACTIF DE PRESSION RÉSEAU -->
        <div class="control-panel">
          <div class="control-group">
            <div style="display: flex; justify-content: space-between;">
              <label style="font-size: 12px; font-weight: bold;">Pression de Consigne Réseau : <span id="press-slider-val" class="font-mono text-cyan-400">8.2 bars</span></label>
              <span id="press-gain-val" class="font-mono text-emerald-400 font-bold" style="font-size: 13px;">Gain : 0 €/an</span>
            </div>
            <input type="range" id="press-slider" min="6.2" max="9.0" value="8.2" step="0.1" oninput="updatePressureSimulation(this.value)">
          </div>
          <div style="font-size: 12px; min-width: 240px;">
            Règle physique : <strong>~7% d'économie par bar abaissé</strong><br>
            CO₂ évité simulé : <strong id="press-co2-val" class="font-mono text-emerald-400">0 t/an</strong>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px;">
          <div><div id="plot-actions-pie" style="height: 380px;"></div></div>
          <div><div id="plot-roi-payback" style="height: 380px;"></div></div>
        </div>
      </div>
    </section>

    <!-- ONGLET 5 : FIABILITÉ VIS -->
    <section class="tab-page" id="tab-fiabilite" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>⚙️</span> Fiabilité des Blocs Vis Lubrifiées (Weibull 2P)</div>
        </div>

        <div class="table-container" style="margin-bottom: 24px;">
          <table>
            <thead>
              <tr>
                <th>Compresseur</th>
                <th>Type de Bloc Vis</th>
                <th>Puissance</th>
                <th>Heures de Fonctionnement</th>
                <th>Régime Opérationnel</th>
              </tr>
            </thead>
            <tbody>
"""

    for c in rel_data['flotte']:
        html_content += f"""
              <tr>
                <td><strong>{c['nom']}</strong></td>
                <td>{c['type']}</td>
                <td class="font-mono text-cyan-400">{c['puissance']}</td>
                <td class="font-mono font-bold">{c['heures']:,} h</td>
                <td><span style="color: #10b981; font-weight: bold;">{c['statut']}</span></td>
              </tr>
"""

    html_content += f"""
            </tbody>
          </table>
        </div>

        <div id="plot-rel-vis" style="height: 380px;"></div>
      </div>
    </section>

    <!-- ONGLET 6 : MÉTHODOLOGIE -->
    <section class="tab-page" id="tab-methodologie" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div style="font-size: 16px; font-weight: 800;"><span>📋</span> Méthodologie Normative & Limites Honnêtes</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 24px;">
          <div>
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 10px;">
              Normes de Référence ISO 50001
            </h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>ISO 50001:2018 :</strong> Systèmes de management de l'énergie — Exigences et recommandations de mise en œuvre.</li>
              <li><strong>ISO 50006:2014 :</strong> Mesurage de la performance énergétique à l'aide des situations énergétiques de référence (SER) et des indicateurs de performance énergétique (IPÉ).</li>
              <li><strong>ISO 8573-1 :</strong> Classes de pureté de l'air comprimé (particules, humidité, huile résiduelle).</li>
            </ul>
          </div>

          <div>
            <h4 style="font-size: 13px; font-weight: 800; color: #f59e0b; margin-bottom: 10px;">
              Limites & Vigilance Opérationnelle
            </h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>Pression minimale actionneurs :</strong> La pression réseau ne peut descendre en dessous de 6.2 bars sous peine de dysfonctionnement des vérins pneumatiques en bout de ligne.</li>
              <li><strong>Reconstitution des fuites :</strong> Le colmatage doit faire l'objet de rondes trimestrielles car de nouvelles fuites apparaissent sous l'effet des vibrations des machines.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- NAVIGATION BAS DE PAGE -->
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
  'tab-enpi',
  'tab-fuites',
  'tab-actions',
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

function updatePressureSimulation(val) {{
  const p = parseFloat(val);
  const deltaP = 8.2 - p;
  const pctGain = deltaP * 7.0; // 7% par bar
  const kwhSaved = Math.max(0, 1176000.0 * (pctGain / 100.0));
  const eurSaved = Math.round(kwhSaved * 0.16);
  const co2Saved = (kwhSaved * 0.052 / 1000.0).toFixed(1);

  document.getElementById('press-slider-val').textContent = p.toFixed(1) + ' bars';
  document.getElementById('press-gain-val').textContent = 'Gain : ' + (eurSaved >= 0 ? '+' : '') + eurSaved.toLocaleString('fr-FR') + ' € / an';
  document.getElementById('press-co2-val').textContent = co2Saved + ' t / an';
}}

document.addEventListener('DOMContentLoaded', () => {{
  const tooltip = document.getElementById('svg-tooltip-energy');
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
  ['plot-baseline-scatter', 'plot-spec-power', 'plot-weekly-profile', 'plot-actions-pie', 'plot-roi-payback', 'plot-rel-vis'].forEach(id => {{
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
  const base = PAYLOAD.base;

  // 1. Scatter Baseline (Débit vs Puissance kW)
  Plotly.newPlot('plot-baseline-scatter', [
    {{
      x: base.debits,
      y: base.puissances,
      mode: 'markers',
      name: 'Points horaires (1 semaine)',
      marker: {{ color: '#10b981', size: 6, opacity: 0.8 }}
    }},
    {{
      x: [4, 25],
      y: [48, 185],
      mode: 'lines',
      name: 'Régression SER (EnB)',
      line: {{ color: '#ef4444', width: 2.5 }}
    }}
  ], Object.assign(getPlotlyLayout('Situation Énergétique de Référence : Puissance (kW) vs Débit (Nm³/min)'), {{
    xaxis: {{ title: 'Débit d’air (Nm³/min)' }},
    yaxis: {{ title: 'Puissance électrique totale (kW)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 2. Puissance spécifique
  Plotly.newPlot('plot-spec-power', [
    {{
      x: base.hours,
      y: base.puissance_specifique,
      mode: 'lines',
      name: 'Puissance Spécifique (kWh/Nm³)',
      line: {{ color: '#0284c7', width: 2 }}
    }}
  ], Object.assign(getPlotlyLayout('Indicateur de Performance Énergétique IPÉ : kWh / Nm³'), {{
    xaxis: {{ title: 'Heures de la semaine (0 à 168h)' }},
    yaxis: {{ title: 'kWh / Nm³' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 3. Profil hebdomadaire montrant les fuites le week-end
  Plotly.newPlot('plot-weekly-profile', [
    {{
      x: base.hours,
      y: base.puissances,
      mode: 'lines',
      name: 'Puissance (kW)',
      line: {{ color: '#f59e0b', width: 2 }}
    }},
    {{
      x: base.hours,
      y: base.debits,
      mode: 'lines',
      name: 'Débit (Nm³/min)',
      yaxis: 'y2',
      line: {{ color: '#38bdf8', width: 2, dash: 'dot' }}
    }}
  ], Object.assign(getPlotlyLayout('Chronique Hebdomadaire : Production Semaine vs Fuites Week-end (h 120-168)'), {{
    xaxis: {{ title: 'Heure de la semaine (Lundi 0h à Dimanche 24h)' }},
    yaxis: {{ title: 'Puissance électrique (kW)' }},
    yaxis2: {{ title: 'Débit (Nm³/min)', overlaying: 'y', side: 'right' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 4. Répartition des économies électriques
  const save = PAYLOAD.save;
  const elecActions = save.actions.filter(a => a.kwh > 0);
  Plotly.newPlot('plot-actions-pie', [
    {{
      labels: elecActions.map(a => a.nom),
      values: elecActions.map(a => a.kwh),
      type: 'pie',
      hole: 0.45,
      marker: {{ colors: ['#10b981', '#38bdf8', '#0284c7'] }}
    }}
  ], Object.assign(getPlotlyLayout('Répartition des Économies Électriques (' + save.gain_kwh_an.toLocaleString('fr-FR') + ' kWh / an)'), {{
  }}), {{ responsive: true, displaylogo: false }});

  // 5. Payback / ROI
  Plotly.newPlot('plot-roi-payback', [
    {{
      x: ['Investissement (CAPEX)', 'Gains Annuels (OPEX)', 'Bénéfice Cumulé 2 ans', 'Bénéfice Cumulé 3 ans'],
      y: [-save.capex_eur, save.gain_eur_an, save.gain_eur_an * 2 - save.capex_eur, save.gain_eur_an * 3 - save.capex_eur],
      type: 'bar',
      marker: {{ color: ['#ef4444', '#10b981', '#059669', '#047857'] }}
    }}
  ], Object.assign(getPlotlyLayout('Flux Financier & Temps de Retour (ROI = ' + save.roi_mois + ' mois)'), {{
    yaxis: {{ title: 'Euros (€)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 6. Fiabilité blocs vis
  const rel = PAYLOAD.rel;
  Plotly.newPlot('plot-rel-vis', [
    {{
      x: rel.curves.t,
      y: rel.curves.R,
      mode: 'lines',
      name: 'Survie Blocs Vis R(t)',
      line: {{ color: '#10b981', width: 2.5 }}
    }}
  ], Object.assign(getPlotlyLayout('Fiabilité R(t) Blocs Vis Lubrifiées (Weibull β=3.4, MTTF=25 200 h)'), {{
    xaxis: {{ title: 'Heures de service' }},
    yaxis: {{ title: 'Probabilité de survie R(t)' }}
  }}), {{ responsive: true, displaylogo: false }});
}}
</script>

<!-- MODAL MINI-CALCULATEURS -->
<div id="calc-modal" onclick="closeModalOnOutside(event)" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,0.65); z-index:200; align-items:center; justify-content:center; padding:16px;">
  <div class="card" style="max-width:480px; width:100%; margin:0;">
    <div class="card-header">
      <div id="calc-modal-title" style="font-size:15px; font-weight:800;">💨 Mini-Calculateur Air Comprimé</div>
      <button class="btn" onclick="closeModal()">✕</button>
    </div>
    <div id="calc-modal-body" style="font-size:13px;"></div>
  </div>
</div>

<script>
let replayAirTimer = null;
let replayAirPlaying = false;

function setReplayAirHour(h) {{
  h = Math.max(0, Math.min(23, h));
  document.getElementById('replay-air-slider').value = h;
  document.getElementById('replay-air-hour').textContent = String(h).padStart(2, '0') + ':00';
  const isProd = h >= 6 && h <= 21;
  const leakFlow = PAYLOAD.base.debit_fuite_nm3_h || 380;
  const utileFlow = isProd ? Math.round(780 + Math.sin((h - 6) * 0.25) * 180) : 0;
  const totalFlow = utileFlow + leakFlow;
  const kw = isProd ? (totalFlow * 0.118).toFixed(1) : '48.0';
  const leakShare = ((leakFlow / totalFlow) * 100).toFixed(1);
  document.getElementById('replay-air-flow').textContent = totalFlow;
  document.getElementById('replay-air-leak').textContent = leakShare + '% (' + Math.round(leakFlow) + ' Nm³/h)';
  document.getElementById('replay-air-kw').textContent = 'Puissance : ' + kw + ' kW';
  const reg = document.getElementById('replay-air-regime');
  if (isProd) {{
    reg.textContent = 'En charge — Production active (8.2 bars)';
    reg.style.color = '#10b981';
  }} else {{
    reg.textContent = 'Hors production — Fuites pures (48 kW perdus)';
    reg.style.color = '#ef4444';
  }}
}}

function togglePlayAir() {{
  const btn = document.getElementById('btn-replay-air');
  if (replayAirPlaying) {{
    clearInterval(replayAirTimer);
    replayAirPlaying = false;
    btn.textContent = '▶ Rejouer';
  }} else {{
    replayAirPlaying = true;
    btn.textContent = '⏸ Pause';
    replayAirTimer = setInterval(() => {{
      let cur = parseInt(document.getElementById('replay-air-slider').value);
      if (cur >= 23) {{ togglePlayAir(); return; }}
      setReplayAirHour(cur + 1);
    }}, 400);
  }}
}}

function stepReplayAir(delta) {{
  const cur = parseInt(document.getElementById('replay-air-slider').value);
  setReplayAirHour(cur + delta);
}}

function resetReplayAir() {{
  if (replayAirPlaying) togglePlayAir();
  setReplayAirHour(0);
}}

function openCalculator(type) {{
  const modal = document.getElementById('calc-modal');
  const title = document.getElementById('calc-modal-title');
  const body = document.getElementById('calc-modal-body');
  if (type === 'fuite') {{
    title.textContent = '💨 Calculateur Coût d\'une Fuite d\'Air (7–8 bars)';
    body.innerHTML = `
      <div style="display:grid; gap:10px;">
        <label>Diamètre équivalent orifice (mm) : <input id="c3-diam" type="number" value="3.0" step="0.5" oninput="calcFuiteModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Pression réseau (bar abs) : <input id="c3-p" type="number" value="8.2" step="0.2" oninput="calcFuiteModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Heures sous pression / an : <input id="c3-h" type="number" value="6500" oninput="calcFuiteModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <div id="c3-res" style="padding:10px; border-radius:8px; background:var(--card-highlight); font-family:monospace;"></div>
      </div>`;
    calcFuiteModal();
  }} else {{
    title.textContent = '⚡ Calculateur EnPI & Abaissement ΔP';
    body.innerHTML = `
      <div style="display:grid; gap:10px;">
        <label>Puissance annuelle baseline (kWh/an) : <input id="c3-kwh" type="number" value="936000" oninput="calcEnpiModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Abaissement pression ΔP (bar) : <input id="c3-dp" type="number" value="1.2" step="0.1" oninput="calcEnpiModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <label>Tarif électricité (€/kWh) : <input id="c3-tarif" type="number" value="0.16" step="0.01" oninput="calcEnpiModal()" style="width:100%; padding:6px; background:var(--card-highlight); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px;"></label>
        <div id="c3-enpi-res" style="padding:10px; border-radius:8px; background:var(--card-highlight); font-family:monospace;"></div>
      </div>`;
    calcEnpiModal();
  }}
  modal.style.display = 'flex';
}}

function calcFuiteModal() {{
  const d = Math.max(0.5, parseFloat(document.getElementById('c3-diam').value) || 3.0);
  const p = Math.max(2, parseFloat(document.getElementById('c3-p').value) || 8.2);
  const h = Math.max(0, parseFloat(document.getElementById('c3-h').value) || 6500);
  const flow = 0.65 * (d * d) * (p / 7.0) * 6.0;
  const kwh = flow * 0.118 * h;
  const eur = kwh * 0.16;
  document.getElementById('c3-res').innerHTML = `Débit estimé : <strong>${{flow.toFixed(1)}} Nm³/h</strong><br>Perte annuelle : <strong style="color:#ef4444">${{Math.round(kwh).toLocaleString()}} kWh/an (${{Math.round(eur).toLocaleString()}} €)</strong>`;
}}

function calcEnpiModal() {{
  const kwh = parseFloat(document.getElementById('c3-kwh').value) || 0;
  const dp = Math.max(0, parseFloat(document.getElementById('c3-dp').value) || 0);
  const tarif = parseFloat(document.getElementById('c3-tarif').value) || 0.16;
  const pct = Math.min(25, dp * 7.0);
  const savedKwh = kwh * (pct / 100.0);
  const savedEur = savedKwh * tarif;
  document.getElementById('c3-enpi-res').innerHTML = `Gain règle ADEME (~7%/bar) : <strong>-${{pct.toFixed(1)}} %</strong><br>Économie : <strong style="color:#10b981">${{Math.round(savedKwh).toLocaleString()}} kWh/an (${{Math.round(savedEur).toLocaleString()}} €/an)</strong>`;
}}

function closeModal() {{ document.getElementById('calc-modal').style.display = 'none'; }}
function closeModalOnOutside(e) {{ if (e.target.id === 'calc-modal') closeModal(); }}

setReplayAirHour(0);
</script>

</body>
</html>
"""

    os.makedirs(os.path.dirname(os.path.abspath(output_file)), exist_ok=True)
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(html_content)

    print(f"Fichier HTML autonome Cas 3 généré avec succès : {output_file}")
    print(f"Taille : {os.path.getsize(output_file) / (1024*1024):.2f} Mo")

def main():
    parser = argparse.ArgumentParser(description="Générateur Cas 3 : Centrale air comprimé 250 kW")
    parser.add_argument('--output', default='public/etudes/cas3.html', help="Fichier HTML de sortie")
    args = parser.parse_args()

    print("=== DÉMARRAGE DU TRAITEMENT CAS 3 : CENTRALE AIR COMPRIMÉ ===")
    print("1. Calcul de la baseline énergétique SER et EnPI (ISO 50006)...")
    baseline_data = calculate_energy_baseline()

    print("2. Chiffrage des fuites d'air et du plan d'action ROI...")
    savings_data = calculate_savings_and_roi(baseline_data)

    print("3. Analyse de fiabilité Weibull des blocs vis lubrifiées...")
    rel_data = calculate_compressor_reliability()

    print("4. Génération du HTML autonome...")
    generate_html(baseline_data, savings_data, rel_data, args.output)
    print("=== CAS 3 TERMINÉ AVEC SUCCÈS ===")

if __name__ == '__main__':
    main()

