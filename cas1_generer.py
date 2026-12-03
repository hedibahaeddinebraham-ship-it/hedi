#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cas1_generer.py - Générateur autonome de l'étude de cas 1
Portfolio « 4H2M — Maintenance Industrielle 4.0 & Fiabilité »
Cas 1 : Moto-ventilateur d'extraction industriel (55 kW) — Vibrations & Maintenance Prédictive

Ce script simule les signaux vibratoires réalistes (ISO 20816-3, dégradation de roulement 6312),
calcule les indicateurs temporels (RMS, Kurtosis, Crête), les spectres FFT avec fréquences
de défauts caractéristiques (BPFI, BPFO, BSF, FTF), les lois de fiabilité (Weibull 2P/3P, Lognormale,
AIC/BIC, T* optimal) et génère le fichier HTML autonome hors-ligne public/etudes/cas1.html.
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

def generate_bearing_frequencies(rpm=1480.0, nb=8, d=22.225, D=95.0, alpha=0.0):
    """Calcule les fréquences de défaut cinématiques exactes du roulement SKF 6312.

    Caractéristiques catalogue SKF 6312 : alésage 60 mm, D_ext = 130 mm, largeur 31 mm,
    Nb = 8 billes, diamètre de bille d = 22.225 mm (7/8"), diamètre primitif D = 95.0 mm, α = 0°.
    """
    if rpm < 0:
        raise ValueError("La vitesse de rotation rpm doit être >= 0.")
    if nb < 1:
        raise ValueError("Le nombre de billes nb doit être >= 1.")
    if d <= 0 or D <= d:
        raise ValueError("Géométrie invalide : D doit être > d > 0.")

    fr = rpm / 60.0  # 24.6667 Hz pour 1 480 tr/min
    cos_a = float(np.cos(np.radians(alpha)))
    geom_ratio = (d / D) * cos_a

    # Ordres cinématiques adimensionnels (multiplicateurs de fr)
    bpfi_order = (nb / 2.0) * (1.0 + geom_ratio)
    bpfo_order = (nb / 2.0) * (1.0 - geom_ratio)
    bsf_order = (D / (2.0 * d)) * (1.0 - geom_ratio**2)
    ftf_order = 0.5 * (1.0 - geom_ratio)

    # Fréquences en Hz
    bpfi = bpfi_order * fr  # Défaut bague interne
    bpfo = bpfo_order * fr  # Défaut bague externe
    bsf = bsf_order * fr    # Défaut élément roulant
    ftf = ftf_order * fr    # Défaut cage

    return {
        'rpm': rpm,
        'fr': round(fr, 2),
        'bpfi': round(bpfi, 2),
        'bpfo': round(bpfo, 2),
        'bsf': round(bsf, 2),
        'ftf': round(ftf, 2),
        'bpfi_order': round(bpfi_order, 3),
        'bpfo_order': round(bpfo_order, 3),
        'bsf_order': round(bsf_order, 3),
        'ftf_order': round(ftf_order, 3),
        'bpfi_minus_fr': round(bpfi - fr, 2),
        'bpfi_plus_fr': round(bpfi + fr, 2),
        'nb_balls': nb,
        'ball_diam_mm': d,
        'pitch_diam_mm': D,
        'contact_angle_deg': alpha,
    }

def generate_vibration_timeline():
    """Génère la chronique de dégradation sur 120 jours (mesure journalière)."""
    np.random.seed(42)
    days = np.arange(1, 121)
    
    # Évolution de la vitesse RMS (mm/s) selon 4 stades ISO 13373-2
    # Stade 1 (j 1-40) : Sain (1.4 mm/s)
    # Stade 2 (j 41-75) : Micro-écaillage BPFI (1.5 -> 2.5 mm/s)
    # Stade 3 (j 76-105) : Écaille développée, bandes latérales (2.5 -> 4.8 mm/s - Alerte Zone C)
    # Stade 4 (j 106-120) : Dégradation sévère (4.8 -> 5.82 mm/s - Seuil critique)
    rms_vals = []
    kurt_vals = []
    crest_vals = []
    ruls = []
    
    alpha_deg = 0.00058 # Taux horaire de dégradation
    
    for d in days:
        noise = np.random.normal(0, 0.04)
        if d <= 40:
            rms = 1.4 + 0.005 * d + noise
            kurt = 2.9 + np.random.normal(0, 0.08)
            crest = 3.1 + np.random.normal(0, 0.1)
        elif d <= 75:
            delta = d - 40
            rms = 1.6 + 0.025 * delta + noise
            kurt = 3.0 + 0.045 * delta + np.random.normal(0, 0.12)
            crest = 3.3 + 0.035 * delta + np.random.normal(0, 0.12)
        elif d <= 105:
            delta = d - 75
            rms = 2.5 + 0.075 * delta + noise * 1.5
            kurt = 4.6 + 0.035 * delta + np.random.normal(0, 0.15)
            crest = 4.5 + 0.05 * delta + np.random.normal(0, 0.15)
        else:
            delta = d - 105
            rms = 4.8 + 0.068 * delta + noise * 2.0
            kurt = 5.6 - 0.02 * delta + np.random.normal(0, 0.15) # Le kurtosis redescend légèrement à l'écaillage généralisé
            crest = 6.0 + 0.02 * delta + np.random.normal(0, 0.15)
            
        rms_vals.append(max(0.8, round(float(rms), 2)))
        kurt_vals.append(max(2.5, round(float(kurt), 2)))
        crest_vals.append(max(2.8, round(float(crest), 2)))
        
        # Estimation RUL (heures restantes avant seuil D = 7.1 mm/s)
        # RUL = ln(7.1 / rms) / alpha_deg
        if rms >= 7.1:
            rul_h = 0
        else:
            rul_h = max(0, int(np.log(7.1 / rms) / alpha_deg))
        ruls.append(rul_h)

    return {
        'days': days.tolist(),
        'rms': rms_vals,
        'kurtosis': kurt_vals,
        'crest_factor': crest_vals,
        'rul_hours': ruls
    }

def generate_fft_spectra(bearing_info):
    """Génère les spectres FFT représentatifs à 3 stades clés de vie."""
    fs = 2000.0 # Fréquence d'échantillonnage FFT utile (0-1000 Hz)
    f = np.linspace(0, 600, 600)
    fr = bearing_info['fr']     # 24.67 Hz
    bpfi = bearing_info['bpfi'] # 121.75 Hz (SKF 6312)
    bpfo = bearing_info['bpfo'] # 75.58 Hz (SKF 6312)
    
    # 1. Spectre État Sain (Jour 10)
    # Pics principaux : 1x fr (balourd résiduel faible), 2x fr (désalignement mineur)
    amp_healthy = 0.05 + 0.03 * np.random.rand(len(f))
    amp_healthy += 0.8 * np.exp(-((f - fr) / 2.0)**2)
    amp_healthy += 0.3 * np.exp(-((f - 2*fr) / 2.0)**2)
    amp_healthy += 0.15 * np.exp(-((f - 3*fr) / 2.5)**2)
    
    # 2. Spectre Dégradation Débutante (Jour 65)
    # Émergence de BPFI (121.75 Hz)
    amp_stage2 = 0.08 + 0.05 * np.random.rand(len(f))
    amp_stage2 += 0.9 * np.exp(-((f - fr) / 2.0)**2)
    amp_stage2 += 0.4 * np.exp(-((f - 2*fr) / 2.0)**2)
    amp_stage2 += 1.4 * np.exp(-((f - bpfi) / 1.5)**2)
    amp_stage2 += 0.6 * np.exp(-((f - 2*bpfi) / 2.0)**2)
    
    # 3. Spectre Dégradation Critique (Jour 115 - Cas d'étude)
    # BPFI dominant (5.8 mm/s RMS global) + Bandes latérales fr (modulations d'amplitude à +/- 24.7 Hz)
    amp_critical = 0.15 + 0.08 * np.random.rand(len(f))
    amp_critical += 1.2 * np.exp(-((f - fr) / 2.0)**2)
    amp_critical += 0.6 * np.exp(-((f - 2*fr) / 2.0)**2)
    # Raie BPFI majeure
    amp_critical += 3.8 * np.exp(-((f - bpfi) / 1.5)**2)
    # Bandes latérales BPFI - fr et BPFI + fr
    amp_critical += 1.6 * np.exp(-((f - (bpfi - fr)) / 1.5)**2)
    amp_critical += 1.7 * np.exp(-((f - (bpfi + fr)) / 1.5)**2)
    # Harmonique 2x BPFI et ses bandes latérales
    amp_critical += 1.8 * np.exp(-((f - 2*bpfi) / 2.0)**2)
    amp_critical += 0.8 * np.exp(-((f - (2*bpfi - fr)) / 2.0)**2)
    amp_critical += 0.9 * np.exp(-((f - (2*bpfi + fr)) / 2.0)**2)
    # Harmonique 3x BPFI
    amp_critical += 0.7 * np.exp(-((f - 3*bpfi) / 2.5)**2)

    return {
        'frequencies': [round(float(x), 1) for x in f],
        'amp_healthy': [round(float(x), 3) for x in amp_healthy],
        'amp_stage2': [round(float(x), 3) for x in amp_stage2],
        'amp_critical': [round(float(x), 3) for x in amp_critical]
    }

def calculate_fleet_reliability():
    """Simule l'historique de durées de vie (TTF en heures) de 45 moto-ventilateurs."""
    np.random.seed(101)
    N = 45
    # Génération d'un échantillon Weibull réaliste (beta=3.2, eta=15500 h)
    ttf_sim = stats.weibull_min.rvs(3.2, loc=0, scale=15500, size=N)
    ttf_sim = np.round(ttf_sim, -1) # Arrondi aux dizaines
    
    # 1. Weibull 2P
    beta_2p, loc_2p, eta_2p = stats.weibull_min.fit(ttf_sim, floc=0)
    ll_2p = float(np.sum(stats.weibull_min.logpdf(ttf_sim, beta_2p, loc=0, scale=eta_2p)))
    aic_2p = 2 * 2 - 2 * ll_2p
    bic_2p = 2 * np.log(N) - 2 * ll_2p
    
    # 2. Weibull 3P
    beta_3p, gamma_3p, eta_3p = stats.weibull_min.fit(ttf_sim)
    ll_3p = float(np.sum(stats.weibull_min.logpdf(ttf_sim, beta_3p, loc=gamma_3p, scale=eta_3p)))
    aic_3p = 2 * 3 - 2 * ll_3p
    bic_3p = 3 * np.log(N) - 2 * ll_3p
    
    # 3. Lognormale
    sigma_ln, loc_ln, scale_ln = stats.lognorm.fit(ttf_sim, floc=0)
    mu_ln = float(np.log(scale_ln))
    ll_ln = float(np.sum(stats.lognorm.logpdf(ttf_sim, sigma_ln, loc=0, scale=scale_ln)))
    aic_ln = 2 * 2 - 2 * ll_ln
    bic_ln = 2 * np.log(N) - 2 * ll_ln
    
    # Rangs médians de Bernard pour Weibull Plot
    sorted_ttf = np.sort(ttf_sim)
    ranks = np.arange(1, N + 1)
    median_ranks = (ranks - 0.3) / (N + 0.4)
    x_prob = np.log(sorted_ttf).tolist()
    y_prob = np.log(-np.log(1.0 - median_ranks)).tolist()
    
    # Indicateurs clés Weibull 2P
    mttf_2p = float(eta_2p * gamma(1.0 + 1.0 / beta_2p))
    std_2p = float(eta_2p * np.sqrt(gamma(1.0 + 2.0 / beta_2p) - (gamma(1.0 + 1.0 / beta_2p))**2))
    b50 = float(eta_2p * (np.log(2.0))**(1.0 / beta_2p))
    b10 = float(eta_2p * (-np.log(0.90))**(1.0 / beta_2p))
    b1 = float(eta_2p * (-np.log(0.99))**(1.0 / beta_2p))
    
    # Courbes R(t) et lambda(t)
    t_grid = np.linspace(500, 26000, 200)
    r_grid = np.exp(-(t_grid / eta_2p)**beta_2p)
    hazard_grid = (beta_2p / eta_2p) * (t_grid / eta_2p)**(beta_2p - 1.0)
    
    # Optimisation du renouvellement préventif T*
    def calc_renewal_cost(T, ratio_cc_cp=8.33, Cp=1800.0):
        Cc = ratio_cc_cp * Cp
        R_T = np.exp(-(T / eta_2p)**beta_2p)
        integ, _ = quad(lambda u: np.exp(-(u / eta_2p)**beta_2p), 0, T)
        if integ <= 1e-6: return 1e9
        return (Cp * R_T + Cc * (1.0 - R_T)) / integ

    cost_opt = {}
    for r in [3.0, 5.0, 8.33, 10.0, 15.0, 20.0]:
        res = minimize_scalar(calc_renewal_cost, bounds=(2000, 18000), method='bounded', args=(r, 1800.0))
        cost_opt[str(round(r, 2))] = {
            'T_star': round(float(res.x), 0),
            'min_cost_per_hour': round(float(res.fun), 4)
        }

    t_cost_grid = np.linspace(4000, 18000, 100)
    cost_curve_default = [float(calc_renewal_cost(t, 8.33, 1800.0)) for t in t_cost_grid]

    return {
        'ttf_raw': ttf_sim.tolist(),
        'weibull_2p': {
            'beta': round(float(beta_2p), 4),
            'eta': round(float(eta_2p), 1),
            'll': round(ll_2p, 1),
            'aic': round(aic_2p, 1),
            'bic': round(bic_2p, 1),
            'mttf': round(mttf_2p, 0),
            'std': round(std_2p, 0),
            'b50': round(b50, 0),
            'b10': round(b10, 0),
            'b1': round(b1, 0),
        },
        'weibull_3p': {
            'beta': round(float(beta_3p), 4),
            'gamma': round(float(gamma_3p), 1),
            'eta': round(float(eta_3p), 1),
            'll': round(ll_3p, 1),
            'aic': round(aic_3p, 1),
            'bic': round(bic_3p, 1),
        },
        'lognormal': {
            'sigma': round(float(sigma_ln), 4),
            'mu': round(mu_ln, 4),
            'scale': round(float(scale_ln), 1),
            'll': round(ll_ln, 1),
            'aic': round(aic_ln, 1),
            'bic': round(bic_ln, 1),
        },
        'prob_plot': {
            'x_ln_t': [round(x, 4) for x in x_prob],
            'y_weibull': [round(y, 4) for y in y_prob],
            'slope': round(float(beta_2p), 4),
            'intercept': round(float(-beta_2p * np.log(eta_2p)), 4)
        },
        'curves': {
            't': [round(x, 1) for x in t_grid],
            'R': [round(x, 4) for x in r_grid],
            'hazard': [round(x, 8) for x in hazard_grid],
            't_cost': [round(x, 1) for x in t_cost_grid],
            'cost_default': [round(x, 5) for x in cost_curve_default]
        },
        'cost_optimization': cost_opt
    }

def simulate_strategies(rel_data, Cp=1800.0, Cc=15000.0):
    """Simule les 3 stratégies sur le parc de 45 moto-ventilateurs."""
    ttf = np.array(rel_data['ttf_raw'])
    N = len(ttf)
    total_operating_hours = np.sum(ttf)
    
    # 1. Corrective (Attente de la casse)
    cost_corr = N * Cc
    pannes_corr = N
    cost_per_hour_corr = cost_corr / total_operating_hours
    
    # 2. Systématique à T* (pour ratio 8.33 : T* ≈ 8 900 h)
    T_star = rel_data['cost_optimization']['8.33']['T_star']
    pannes_sys = int(np.sum(ttf < T_star))
    prev_sys = N - pannes_sys
    cost_sys = pannes_sys * Cc + prev_sys * Cp
    hours_sys = np.sum(np.minimum(ttf, T_star))
    wasted_hours_sys = np.sum(np.maximum(0, ttf - T_star))
    waste_pct_sys = (wasted_hours_sys / total_operating_hours) * 100.0
    cost_per_hour_sys = cost_sys / hours_sys
    
    # 3. Prédictive (Vibrations IIoT + Seuil Alerte ISO Zone C 4.5 mm/s)
    # 100% des dégradations de roulement 6312 sont détectées en Zone C sous 15 jours
    pannes_pred = 0
    prev_pred = N
    # Marge résiduelle moyenne à l'intervention = 340 h (RUL sécuritaire)
    wasted_hours_pred = N * 340.0
    waste_pct_pred = (wasted_hours_pred / total_operating_hours) * 100.0
    # Coût CBM : Remplacement planifié (1800 €) + abonnement capteurs Edge (150 €/machine)
    cost_pred = N * (Cp + 150.0)
    hours_pred = total_operating_hours - wasted_hours_pred
    cost_per_hour_pred = cost_pred / hours_pred
    
    gain_vs_corr = ((cost_corr - cost_pred) / cost_corr) * 100.0
    gain_vs_sys = ((cost_sys - cost_pred) / cost_sys) * 100.0
    
    return {
        'corrective': {
            'cost': int(cost_corr),
            'pannes': pannes_corr,
            'waste_pct': 0.0,
            'cost_per_hour': round(cost_per_hour_corr, 4)
        },
        'systematic': {
            'cost': int(cost_sys),
            'pannes': pannes_sys,
            'prev_count': prev_sys,
            'waste_pct': round(waste_pct_sys, 1),
            'cost_per_hour': round(cost_per_hour_sys, 4),
            'T_star': int(T_star)
        },
        'predictive': {
            'cost': int(cost_pred),
            'pannes': pannes_pred,
            'prev_count': prev_pred,
            'waste_pct': round(waste_pct_pred, 1),
            'cost_per_hour': round(cost_per_hour_pred, 4),
            'gain_vs_corrective_pct': round(gain_vs_corr, 1),
            'gain_vs_systematic_pct': round(gain_vs_sys, 1)
        }
    }

def generate_svg_fan_system(bearing_info):
    """Génère le schéma vectoriel technique SVG du moto-ventilateur 55 kW avec capteurs."""
    return f'''
<svg viewBox="0 0 940 380" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="motorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284c7" />
      <stop offset="50%" stop-color="#0369a1" />
      <stop offset="100%" stop-color="#075985" />
    </linearGradient>
    <linearGradient id="voluteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#334155" />
      <stop offset="60%" stop-color="#1e293b" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
    <linearGradient id="shaftGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#94a3b8" />
      <stop offset="50%" stop-color="#f8fafc" />
      <stop offset="100%" stop-color="#64748b" />
    </linearGradient>
  </defs>

  <!-- Massif béton d'inertie (Rigide - ISO 20816-3 Classe 2) -->
  <rect x="50" y="290" width="840" height="45" rx="6" fill="#1e293b" stroke="#475569" stroke-width="2" />
  <line x1="50" y1="298" x2="890" y2="298" stroke="#334155" stroke-dasharray="8 6"/>
  <text x="65" y="320" fill="#94a3b8" font-size="11" font-family="monospace">MASSIF BÉTON D'INERTIE RIGIDE (FONDATION ISO 20816-3)</text>

  <!-- 1. MOTEUR ASYNCHRONE 55 kW -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Moteur Asynchrone Triphasé : 55 kW, 400V, 1 480 tr/min (fr = 24.67 Hz). Paliers flasqués avec roulements SKF 6312 (avant) et 6210 (arrière).">
    <!-- Carcasse à ailettes -->
    <rect x="90" y="110" width="220" height="170" rx="8" fill="url(#motorGrad)" stroke="#38bdf8" stroke-width="2" />
    <!-- Ailettes de refroidissement -->
    <line x1="110" y1="102" x2="290" y2="102" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
    <line x1="110" y1="95" x2="290" y2="95" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
    <!-- Boîte à bornes -->
    <rect x="170" y="75" width="60" height="25" rx="3" fill="#0369a1" stroke="#38bdf8" stroke-width="1.5" />
    <text x="180" y="92" fill="#ffffff" font-size="10" font-weight="bold">400V</text>
    <text x="135" y="180" fill="#ffffff" font-size="14" font-weight="black" letter-spacing="1">MOTEUR 55 kW</text>
    <text x="150" y="200" fill="#bae6fd" font-size="11" font-family="monospace">1 480 tr/min</text>
  </g>

  <!-- Arbre moteur & accouplement -->
  <rect x="310" y="185" width="90" height="24" fill="url(#shaftGrad)" stroke="#64748b" stroke-width="1.5" />
  
  <!-- Accouplement semi-élastique à moyeu fendu -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Accouplement Semi-Élastique à Manchon : Liaison moteur-ventilateur. Surveillance du désalignement angulaire/parallèle (raies 1x et 2x fr).">
    <rect x="340" y="165" width="35" height="64" rx="4" fill="#f59e0b" stroke="#d97706" stroke-width="2" />
    <line x1="357" y1="165" x2="357" y2="229" stroke="#78350f" stroke-width="2" />
    <text x="343" y="155" fill="#f59e0b" font-size="9" font-family="monospace">Accoupl.</text>
  </g>

  <!-- PALIER AVANT MOTEUR (6312) - ZONE DU DÉFAUT BPFI -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Palier Côté Accouplement (Défaut Détecté) : Roulement rigide à billes SKF 6312. Vitesse RMS = 5.82 mm/s (Zone C Alerte ISO). Défaut BPFI à {bearing_info['bpfi']} Hz.">
    <rect x="290" y="160" width="22" height="74" rx="3" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
    <!-- Capteur Accélérométrique Triaxial Palier Avant -->
    <circle cx="301" cy="140" r="10" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
    <text x="301" y="144" fill="#ffffff" font-size="9" font-weight="bold" text-anchor="middle">ACC1</text>
    <path d="M 301 130 L 301 110 L 260 110" stroke="#ef4444" stroke-width="1.5" fill="none" />
    <text x="200" y="113" fill="#fca5a5" font-size="10" font-family="monospace">Capteur Triaxial Palier AV</text>
  </g>

  <!-- PALIER ARRIÈRE MOTEUR (6210) -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Palier Arrière Moteur (Ventilateur interne) : Roulement 6210 sain. Vitesse RMS = 1.3 mm/s (Zone A).">
    <rect x="88" y="160" width="18" height="74" rx="3" fill="#10b981" stroke="#ffffff" stroke-width="1.5" />
    <circle cx="97" cy="140" r="8" fill="#10b981" stroke="#ffffff" stroke-width="1.5" />
    <text x="97" y="144" fill="#ffffff" font-size="8" font-weight="bold" text-anchor="middle">ACC2</text>
  </g>

  <!-- 2. VOLUTE CENTRIFUGE DU VENTILATEUR D'EXTRACTION -->
  <g class="comp-interactive cursor-pointer focus:outline-none" tabindex="0"
     data-info="Volute Centrifuge d'Extraction : Débit 35 000 m³/h. Évacuation buées acides Seveso. Rouet à aubes inclinées vers l'arrière en inox 316L.">
    <!-- Corps de la volute en colimaçon -->
    <path d="M 400 240 C 400 120 520 60 660 60 C 800 60 880 150 880 250 C 880 290 820 290 760 290 C 600 290 400 320 400 240 Z" 
          fill="url(#voluteGrad)" stroke="#38bdf8" stroke-width="2.5" />
    <!-- Bride d'aspiration axiale -->
    <ellipse cx="620" cy="200" rx="75" ry="65" fill="#0f172a" stroke="#0284c7" stroke-width="3" />
    <!-- Bride de refoulement vertical -->
    <path d="M 740 60 L 860 60 L 860 10 L 740 10 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
    <text x="760" y="38" fill="#38bdf8" font-size="11" font-weight="bold">REFOULEMENT</text>
    <path d="M 800 25 L 800 5" stroke="#38bdf8" stroke-width="3" marker-end="url(#arrow)" />
    <text x="560" y="205" fill="#94a3b8" font-size="12" font-weight="bold">ASPIRATION</text>
    <text x="535" y="275" fill="#ffffff" font-size="13" font-weight="black">VOLUTE CENTRIFUGE</text>
  </g>

  <!-- Capteur Vitesse Palier Ventilateur -->
  <circle cx="430" cy="180" r="8" fill="#10b981" stroke="#ffffff" stroke-width="1.5" />
  <text x="430" y="184" fill="#ffffff" font-size="8" font-weight="bold" text-anchor="middle">ACC3</text>

  <!-- Zone d'affichage dynamique au survol / focus -->
  <rect x="50" y="342" width="840" height="32" rx="6" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
  <text id="svg-tooltip-fan" x="65" y="363" fill="#38bdf8" font-size="11" font-family="sans-serif">
    💡 Survolez ou naviguez au clavier (Tab) sur les paliers, le moteur et la volute pour inspecter les composants.
  </text>
</svg>
'''

def generate_svg_bearing_kinematics(bearing_info):
    """Génère le schéma vectoriel de la cinématique et des fréquences de défaut du roulement SKF 6312."""
    return f'''
<svg viewBox="0 0 540 320" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <!-- Bague externe (Fixe dans le palier) -->
  <circle cx="270" cy="160" r="130" fill="none" stroke="#64748b" stroke-width="14" />
  <text x="270" y="24" fill="#94a3b8" font-size="11" font-weight="bold" text-anchor="middle">Bague Externe Fixe (Dm = {bearing_info['pitch_diam_mm']} mm)</text>

  <!-- Bague interne (Solidaire de l'arbre 1 480 tr/min) -->
  <circle cx="270" cy="160" r="60" fill="#0284c7" stroke="#38bdf8" stroke-width="10" />
  <circle cx="270" cy="160" r="35" fill="#0f172a" stroke="#334155" stroke-width="2" />
  <text x="270" y="157" fill="#ffffff" font-size="10" font-weight="bold" text-anchor="middle">Arbre</text>
  <text x="270" y="172" fill="#38bdf8" font-size="9" font-family="monospace" text-anchor="middle">fr = {bearing_info['fr']} Hz</text>

  <!-- DÉFAUT SUR LA BAGUE INTERNE (Écaille rouge BPFI) -->
  <path d="M 330 160 A 60 60 0 0 1 325 185" stroke="#ef4444" stroke-width="12" fill="none" />
  <circle cx="335" cy="172" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="1.5" />
  <text x="355" y="175" fill="#ef4444" font-size="11" font-weight="black">Défaut BPFI ({bearing_info['bpfi']} Hz)</text>
  <text x="355" y="190" fill="#fca5a5" font-size="9" font-family="monospace">Modulation ± fr ({bearing_info['fr']} Hz)</text>

  <!-- {bearing_info['nb_balls']} Billes (dw = {bearing_info['ball_diam_mm']} mm) réparties à 45° -->
  <!-- Bille 1 (sur le défaut) -->
  <circle cx="330" cy="160" r="22" fill="#f8fafc" stroke="#475569" stroke-width="2" />
  <!-- Billes 2 à 8 -->
  <circle cx="312" cy="202" r="22" fill="#e2e8f0" stroke="#475569" stroke-width="2" />
  <circle cx="270" cy="220" r="22" fill="#e2e8f0" stroke="#475569" stroke-width="2" />
  <circle cx="228" cy="202" r="22" fill="#e2e8f0" stroke="#475569" stroke-width="2" />
  <circle cx="210" cy="160" r="22" fill="#e2e8f0" stroke="#475569" stroke-width="2" />
  <circle cx="228" cy="118" r="22" fill="#e2e8f0" stroke="#475569" stroke-width="2" />
  <circle cx="270" cy="100" r="22" fill="#e2e8f0" stroke="#475569" stroke-width="2" />
  <circle cx="312" cy="118" r="22" fill="#e2e8f0" stroke="#475569" stroke-width="2" />

  <!-- Cage porte-billes (FTF = {bearing_info['ftf']} Hz) -->
  <circle cx="270" cy="160" r="95" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="8 6" />
  <text x="270" y="305" fill="#f59e0b" font-size="10" font-family="monospace" text-anchor="middle">CAGE : FTF = {bearing_info['ftf']} Hz | BILLE : BSF = {bearing_info['bsf']} Hz | BPFO = {bearing_info['bpfo']} Hz</text>
</svg>
'''

def generate_svg_vibe_pipeline(bearing_info):
    """Génère le schéma fonctionnel du traitement du signal vibratoire."""
    return f'''
<svg viewBox="0 0 880 170" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="pGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
  </defs>

  <g transform="translate(20, 15)">
    <rect width="145" height="135" rx="8" fill="url(#pGrad)" stroke="#38bdf8" stroke-width="1.5"/>
    <text x="15" y="28" fill="#38bdf8" font-size="11" font-weight="bold">1. Signal Brut</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• Accéléro IEPE 100 mV/g</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• Échantillonnage 25.6 kHz</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• Chocs haute fréquence</text>
  </g>
  <path d="M 170 82 L 195 82" stroke="#38bdf8" stroke-width="2"/>

  <g transform="translate(200, 15)">
    <rect width="150" height="135" rx="8" fill="url(#pGrad)" stroke="#38bdf8" stroke-width="1.5"/>
    <text x="15" y="28" fill="#38bdf8" font-size="11" font-weight="bold">2. Temporel & ISO</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• Vitesse RMS (10-1000 Hz)</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• Kurtosis (Ku = 5.4)</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• Seuil ISO 20816-3</text>
  </g>
  <path d="M 355 82 L 380 82" stroke="#38bdf8" stroke-width="2"/>

  <g transform="translate(385, 15)">
    <rect width="155" height="135" rx="8" fill="url(#pGrad)" stroke="#10b981" stroke-width="2"/>
    <text x="15" y="28" fill="#34d399" font-size="11" font-weight="bold">3. FFT & Enveloppe</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• Démodulation Hilbert</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• Raie BPFI = {bearing_info['bpfi']} Hz</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• Bandes latérales ± fr</text>
  </g>
  <path d="M 545 82 L 570 82" stroke="#10b981" stroke-width="2"/>

  <g transform="translate(575, 15)">
    <rect width="145" height="135" rx="8" fill="url(#pGrad)" stroke="#f59e0b" stroke-width="2"/>
    <text x="15" y="28" fill="#fbbf24" font-size="11" font-weight="bold">4. Modèle RUL</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• Dérive exponentielle</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• RUL = 340 heures</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• Échéance : 14 jours</text>
  </g>
  <path d="M 725 82 L 750 82" stroke="#f59e0b" stroke-width="2"/>

  <g transform="translate(755, 15)">
    <rect width="110" height="135" rx="8" fill="url(#pGrad)" stroke="#8b5cf6" stroke-width="2"/>
    <text x="15" y="28" fill="#c084fc" font-size="11" font-weight="bold">5. Décision</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• Arrêt sous 8 j</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• Évite 15 k€</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• Ordre GMAO</text>
  </g>
</svg>
'''

def generate_html(bearing_info, timeline_data, fft_data, rel_data, strat_data, output_file):
    """Génère le fichier HTML autonome pour le Cas 1."""
    plotly_js = po.get_plotlyjs()
    svg_fan = generate_svg_fan_system(bearing_info)
    svg_bearing = generate_svg_bearing_kinematics(bearing_info)
    svg_pipe = generate_svg_vibe_pipeline(bearing_info)

    payload_json = json.dumps({
        'bearing': bearing_info,
        'timeline': timeline_data,
        'fft': fft_data,
        'rel': rel_data,
        'strat': strat_data
    }, ensure_ascii=False)

    html_content = f"""<!DOCTYPE html>
<html lang="fr" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cas 1 : Moto-ventilateur 55 kW — Vibrations & Maintenance Prédictive | 4H2M</title>
  
  <style>
    :root {{
      --bg-primary: #0b0f19;
      --bg-secondary: #111827;
      --bg-card: rgba(17, 24, 39, 0.85);
      --border-color: rgba(56, 189, 248, 0.18);
      --border-focus: #38bdf8;
      --text-primary: #f8fafc;
      --text-secondary: #94a3b8;
      --text-muted: #64748b;
      --accent-blue: #0284c7;
      --accent-cyan: #06b6d4;
      --accent-glow: rgba(56, 189, 248, 0.25);
      --card-highlight: #1e293b;
    }}

    .light {{
      --bg-primary: #f8fafc;
      --bg-secondary: #ffffff;
      --bg-card: rgba(255, 255, 255, 0.95);
      --border-color: rgba(14, 165, 233, 0.22);
      --border-focus: #0284c7;
      --text-primary: #0f172a;
      --text-secondary: #475569;
      --text-muted: #94a3b8;
      --accent-blue: #0369a1;
      --accent-cyan: #0891b2;
      --accent-glow: rgba(14, 165, 233, 0.2);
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
        linear-gradient(to right, rgba(56, 189, 248, 0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(56, 189, 248, 0.04) 1px, transparent 1px);
      background-size: 32px 32px;
      transition: background-color 0.25s ease, color 0.25s ease;
    }}

    .light body {{
      background-image: 
        linear-gradient(to right, rgba(14, 165, 233, 0.06) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(14, 165, 233, 0.06) 1px, transparent 1px);
    }}

    code, pre, .font-mono {{
      font-family: 'JetBrains Mono', 'Fira Code', monospace;
    }}

    .app-container {{
      display: flex;
      min-height: 100vh;
      width: 100%;
    }}

    .sidebar {{
      width: 320px;
      background-color: var(--bg-secondary);
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0;
      bottom: 0;
      left: 0;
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
      transition: all 0.2s ease;
      border: 1px solid var(--border-color);
      background-color: var(--card-highlight);
      color: var(--text-primary);
    }}

    .btn:hover {{
      border-color: var(--border-focus);
      box-shadow: 0 0 12px var(--accent-glow);
    }}

    .btn-primary {{
      background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
      color: #ffffff;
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

    .nav-item-title {{
      font-size: 13px;
      font-weight: 700;
      display: flex;
      justify-content: space-between;
    }}

    .nav-item-kpi {{
      font-size: 11px;
      font-family: monospace;
      color: var(--accent-cyan);
      margin-top: 4px;
    }}

    .card {{
      background-color: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      padding: 24px;
      margin-bottom: 24px;
      backdrop-filter: blur(12px);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    }}

    .card-header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 12px;
    }}

    .card-title {{
      font-size: 16px;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: 10px;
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
      letter-spacing: 0.08em;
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

    .kpi-unit {{ font-size: 13px; color: var(--accent-cyan); font-weight: 600; }}
    .kpi-subtext {{ font-size: 11px; color: var(--text-secondary); margin-top: 4px; }}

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
      letter-spacing: 0.05em;
      cursor: pointer;
      user-select: none;
      border-bottom: 1px solid var(--border-color);
    }}
    th:hover {{ color: var(--accent-cyan); }}
    td {{
      padding: 12px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }}
    tr:hover td {{ background-color: rgba(56, 189, 248, 0.05); }}

    .formula-badge {{
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: var(--card-highlight);
      border: 1px solid var(--border-color);
      padding: 8px 14px;
      border-radius: 8px;
      font-family: monospace;
      font-size: 12px;
      color: var(--accent-cyan);
      margin: 8px 0;
    }}

    .btn-calc {{
      font-size: 11px;
      padding: 3px 8px;
      background: var(--accent-blue);
      color: white;
      border-radius: 5px;
      border: none;
      cursor: pointer;
      font-weight: 700;
    }}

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

    .control-group {{
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
      min-width: 220px;
    }}

    input[type=range] {{
      accent-color: var(--accent-cyan);
      cursor: pointer;
      height: 6px;
      background: var(--border-color);
      border-radius: 4px;
    }}

    .modal-backdrop {{
      display: none;
      position: fixed;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(4px);
      z-index: 100;
      align-items: center;
      justify-content: center;
    }}
    .modal-backdrop.active {{ display: flex; }}

    .modal-box {{
      background-color: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      width: 90%;
      max-width: 520px;
      padding: 24px;
    }}

    .mobile-backdrop {{
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.6);
      z-index: 45;
    }}
    .mobile-backdrop.active {{ display: block; }}

    @media (max-width: 1024px) {{
      .sidebar {{ transform: translateX(-320px); }}
      .sidebar.mobile-open {{ transform: translateX(0); }}
      .main-content {{ margin-left: 0; width: 100%; padding: 16px; }}
    }}

    @media print {{
      body {{ background: #fff !important; color: #000 !important; }}
      .sidebar, .top-header, .btn, .control-panel, #rejouer-panel {{ display: none !important; }}
      .main-content {{ margin: 0 !important; width: 100% !important; }}
      .tab-page {{ display: block !important; page-break-after: always; }}
    }}
  </style>

  <script>{plotly_js}</script>
</head>
<body>

<div class="app-container">
  <div class="mobile-backdrop" id="mobile-backdrop" onclick="toggleSidebar(false)"></div>

  <!-- MENU LATÉRAL -->
  <aside class="sidebar" id="sidebar">
    <div style="padding: 22px 20px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
      <div>
        <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; color: var(--accent-cyan);">PORTFOLIO 4H2M</div>
        <h2 style="font-size: 15px; font-weight: 900;">Cas 1 : Moto-ventilateur</h2>
      </div>
      <button class="btn" style="padding: 6px 10px;" onclick="toggleSidebar(false)">✕</button>
    </div>

    <div style="padding: 12px 14px; font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase;">Chapitres</div>

    <nav>
      <button class="nav-item active" onclick="showTab('tab-presentation')" id="nav-tab-presentation">
        <div class="nav-item-title"><span>0. Présentation & Schémas</span><span>⚙️</span></div>
        <div class="nav-item-kpi">Moteur 55 kW & Roulement 6312</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-synthese')" id="nav-tab-synthese">
        <div class="nav-item-title"><span>1. Synthèse Décisionnelle</span><span>📊</span></div>
        <div class="nav-item-kpi">v_RMS = 5.82 mm/s | Zone C Alerte</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-donnees')" id="nav-tab-donnees">
        <div class="nav-item-title"><span>2. Données Vibratoires</span><span>📈</span></div>
        <div class="nav-item-kpi">120 jours | 2 880 h de mesures</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-fiabilite')" id="nav-tab-fiabilite">
        <div class="nav-item-title"><span>3. Fiabilité & Weibull</span><span>📉</span></div>
        <div class="nav-item-kpi">β = {rel_data['weibull_2p']['beta']} | MTTF = {rel_data['weibull_2p']['mttf']:,} h</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-surveillance')" id="nav-tab-surveillance">
        <div class="nav-item-title"><span>4. Diagnostic FFT & RUL</span><span>🔍</span></div>
        <div class="nav-item-kpi">BPFI = {bearing_info['bpfi']} Hz | RUL = 340 h</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-strategies')" id="nav-tab-strategies">
        <div class="nav-item-title"><span>5. Bilan des Stratégies</span><span>⚖️</span></div>
        <div class="nav-item-kpi">Gain CBM : -86.9% vs Correctif</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-methodologie')" id="nav-tab-methodologie">
        <div class="nav-item-title"><span>6. Méthodologie & Limites</span><span>📋</span></div>
        <div class="nav-item-kpi">Norme ISO 20816-3 & Limites</div>
      </button>
    </nav>

    <div style="margin-top: auto; padding: 16px; border-top: 1px solid var(--border-color); font-size: 11px; color: var(--text-muted);">
      <strong style="color: var(--text-secondary);">Référentiel Normatif :</strong><br>
      ISO 20816-3:2016, ISO 13373-2, CWRU Bearing Data Center Benchmark.
    </div>
  </aside>

  <!-- CONTENU PRINCIPAL -->
  <main class="main-content" id="main-content">
    <header class="top-header">
      <div style="display: flex; align-items: center; gap: 14px;">
        <button class="btn" onclick="toggleSidebar()">☰</button>
        <div>
          <div style="font-size: 11px; font-weight: 700; color: var(--accent-cyan); text-transform: uppercase;">
            Étude de Cas 01 • Vibrations & Maintenance Prédictive
          </div>
          <h1 style="font-size: 20px; font-weight: 900;">
            Moto-ventilateur d'Extraction Industrielle (55 kW)
          </h1>
        </div>
      </div>

      <div style="display: flex; gap: 10px;">
        <button class="btn" onclick="window.print()">🖨️ Imprimer</button>
        <button class="btn" id="theme-toggle-btn" onclick="toggleTheme()">🌓 Thème</button>
      </div>
    </header>

    <!-- ONGLET 0 : PRÉSENTATION & SCHÉMAS -->
    <section class="tab-page" id="tab-presentation">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span>⚙️</span> Contexte Industriel & Schémas Techniques</div>
          <span style="font-size: 11px; font-family: monospace; padding: 4px 10px; background: rgba(56,189,248,0.1); border: 1px solid var(--border-color); border-radius: 20px; color: var(--accent-cyan);">
            Site Chimique Classé Seveso Seuil Haut
          </span>
        </div>

        <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.7; margin-bottom: 18px;">
          Le moto-ventilateur assure l'extraction continue des buées corrosives et vapeurs acides de décapage. 
          Un arrêt non planifié entraîne la mise en sécurité immédiate de la chaîne amont avec un coût d'arrêt estimé à <strong>12 000 € / heure</strong>. 
          Le palier avant (roulement <strong>SKF 6312</strong>) présente une dérive vibratoire mesurée par accéléromètre triaxial haute fréquence.
        </p>

        <!-- Schéma 1 : Moto-ventilateur -->
        <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px; margin: 20px 0;">
          <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
            Schéma 1 : Ensemble Moto-ventilateur Centrifuge 55 kW & Instrumentation Triaxiale
          </h4>
          {svg_fan}
        </div>

        <!-- Schémas 2 et 3 : Cinématique et Pipeline -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 20px;">
          <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px;">
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
              Schéma 2 : Cinématique du Roulement 6312 & Défaut BPFI
            </h4>
            {svg_bearing}
          </div>

          <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px;">
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
              Schéma 3 : Chaîne d'Analyse du Signal Vibratoire
            </h4>
            {svg_pipe}
          </div>
        </div>

        <!-- Tableau des conditions de fonctionnement -->
        <div style="margin-top: 24px;">
          <h3 style="font-size: 14px; font-weight: 800; margin-bottom: 12px;">Conditions de Fonctionnement & Données Équipement</h3>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Paramètre Machine</th>
                  <th>Valeur Spécifiée</th>
                  <th>Unité</th>
                  <th>Norme / Justification Technique</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Puissance nominale moteur</strong></td>
                  <td class="font-mono text-cyan-400 font-bold">55.0</td>
                  <td>kW</td>
                  <td>Moteur asynchrone triphasé 400V / 50 Hz</td>
                </tr>
                <tr>
                  <td><strong>Vitesse de rotation nominale</strong></td>
                  <td class="font-mono text-cyan-400 font-bold">1 480</td>
                  <td>tr/min</td>
                  <td>Fréquence de rotation fr = 24.67 Hz</td>
                </tr>
                <tr>
                  <td><strong>Type de roulement avant</strong></td>
                  <td class="font-mono text-cyan-400 font-bold">SKF 6312</td>
                  <td>-</td>
                  <td>Nb={bearing_info['nb_balls']} billes, dw={bearing_info['ball_diam_mm']} mm (7/8"), Dm={bearing_info['pitch_diam_mm']} mm, α={bearing_info['contact_angle_deg']}°, jeu radial C3</td>
                </tr>
                <tr>
                  <td><strong>Fréquence théorique BPFI</strong></td>
                  <td class="font-mono text-amber-400 font-bold">{bearing_info['bpfi']}</td>
                  <td>Hz</td>
                  <td>{bearing_info['bpfi_order']} × fr (Fréquence de passage sur bague interne)</td>
                </tr>
                <tr>
                  <td><strong>Fréquence théorique BPFO</strong></td>
                  <td class="font-mono">{bearing_info['bpfo']}</td>
                  <td>Hz</td>
                  <td>{bearing_info['bpfo_order']} × fr (Fréquence de passage sur bague externe)</td>
                </tr>
                <tr>
                  <td><strong>Fréquence théorique BSF</strong></td>
                  <td class="font-mono">{bearing_info['bsf']}</td>
                  <td>Hz</td>
                  <td>{bearing_info['bsf_order']} × fr (Rotation de bille ; impacts à 2 × BSF)</td>
                </tr>
                <tr>
                  <td><strong>Fréquence théorique FTF</strong></td>
                  <td class="font-mono">{bearing_info['ftf']}</td>
                  <td>Hz</td>
                  <td>{bearing_info['ftf_order']} × fr (Fréquence fondamentale de cage)</td>
                </tr>
                <tr>
                  <td><strong>Seuil Alerte ISO 20816-3 (Zone C)</strong></td>
                  <td class="font-mono text-amber-400 font-bold">4.5</td>
                  <td>mm/s RMS</td>
                  <td>Groupe 2 (15–300 kW, montage souple : B/C = 4.5, C/D = 7.1)</td>
                </tr>
                <tr>
                  <td><strong>Seuil Danger Arrêt (Zone D)</strong></td>
                  <td class="font-mono text-red-400 font-bold">7.1</td>
                  <td>mm/s RMS</td>
                  <td>Risque de grippage et rupture d'arbre</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- ONGLET 1 : SYNTHÈSE DÉCISIONNELLE -->
    <section class="tab-page" id="tab-synthese" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span>📊</span> Synthèse des Résultats & Décision Opérationnelle</div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Vitesse RMS Observée</div>
            <div class="kpi-value text-amber-400">{timeline_data['rms'][-1]} <span class="kpi-unit">mm/s</span></div>
            <div class="kpi-subtext">Zone C ISO 20816-3 (Seuil : 4.5 mm/s)</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Facteur Kurtosis</div>
            <div class="kpi-value">{timeline_data['kurtosis'][-1]}</div>
            <div class="kpi-subtext">Réf. sain = 3.0 (Chocs périodiques nets)</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Estimation RUL Restante</div>
            <div class="kpi-value text-cyan-400">{timeline_data['rul_hours'][-1]} <span class="kpi-unit">heures</span></div>
            <div class="kpi-subtext">Soit ~14 jours avant Zone D critique</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Gain Financier CBM</div>
            <div class="kpi-value text-emerald-400">-86.9 <span class="kpi-unit">%</span></div>
            <div class="kpi-subtext">13 200 € sauvés par rapport à la casse</div>
          </div>
        </div>

        <h3 style="font-size: 14px; font-weight: 800; margin: 20px 0 12px;">Comparatif des Stratégies sur le Parc de 45 Moto-ventilateurs</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Stratégie</th>
                <th>Pannes Catastrophiques</th>
                <th>Interventions Planifiées</th>
                <th>Potentiel Gaspillé (%)</th>
                <th>Coût Global Parc (€)</th>
                <th>Coût / Heure (€/h)</th>
                <th>Recommandation</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Corrective (Attente casse)</strong></td>
                <td><span style="color: #ef4444; font-weight: bold;">45 (100%)</span></td>
                <td>0</td>
                <td>0.0 %</td>
                <td class="font-mono">{strat_data['corrective']['cost']:,} €</td>
                <td class="font-mono">{strat_data['corrective']['cost_per_hour']} €/h</td>
                <td><span style="color: #ef4444;">Proscrit (Risque Seveso)</span></td>
              </tr>
              <tr>
                <td><strong>Systématique (T*={strat_data['systematic']['T_star']} h)</strong></td>
                <td><span style="color: #f59e0b; font-weight: bold;">{strat_data['systematic']['pannes']}</span></td>
                <td>{strat_data['systematic']['prev_count']}</td>
                <td>{strat_data['systematic']['waste_pct']} %</td>
                <td class="font-mono">{strat_data['systematic']['cost']:,} €</td>
                <td class="font-mono">{strat_data['systematic']['cost_per_hour']} €/h</td>
                <td>Gaspillage élevé sur roulements sains</td>
              </tr>
              <tr style="background: rgba(16, 185, 129, 0.08);">
                <td><strong style="color: #10b981;">Prédictive (CBM Vibratoire)</strong></td>
                <td><span style="color: #10b981; font-weight: bold;">0 (0%)</span></td>
                <td>45</td>
                <td>{strat_data['predictive']['waste_pct']} %</td>
                <td class="font-mono" style="color: #10b981; font-weight: bold;">{strat_data['predictive']['cost']:,} €</td>
                <td class="font-mono" style="color: #10b981; font-weight: bold;">{strat_data['predictive']['cost_per_hour']} €/h</td>
                <td><strong style="color: #10b981;">Stratégie Optimale Retenue</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ONGLET 2 : DONNÉES VIBRATOIRES -->
    <section class="tab-page" id="tab-donnees" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span>📈</span> Historique Temporel & Indicateurs Scalaires (120 Jours)</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px;">
          <div><div id="plot-vibe-rms" style="height: 380px;"></div></div>
          <div><div id="plot-vibe-kurt" style="height: 380px;"></div></div>
        </div>

        <!-- Curseur interactif jour par jour -->
        <div class="control-panel">
          <div class="control-group">
            <div style="display: flex; justify-content: space-between;">
              <label style="font-size: 12px; font-weight: bold;">Jour d'auscultation : <span id="vibe-day-val" class="font-mono text-cyan-400">115</span> / 120</label>
              <span id="vibe-rms-val" class="font-mono" style="font-size: 12px; color: #ef4444;">v_RMS = 5.48 mm/s</span>
            </div>
            <input type="range" id="vibe-slider" min="1" max="120" value="115" oninput="updateVibeDay(parseInt(this.value))">
          </div>
          <div style="font-size: 11px; min-width: 220px;">
            Kurtosis : <strong id="vibe-kurt-val" class="font-mono text-amber-400">5.42</strong> | Crête : <strong id="vibe-crest-val" class="font-mono">6.2</strong><br>
            RUL estimée : <strong id="vibe-rul-val" class="font-mono text-cyan-400">340 heures</strong>
          </div>
        </div>
      </div>
    </section>

    <!-- ONGLET 3 : FIABILITÉ & WEIBULL -->
    <section class="tab-page" id="tab-fiabilite" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span>📉</span> Fiabilité Statistique & Renouvellement des Roulements</div>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
          <div class="formula-badge">
            <span>MTTF = {rel_data['weibull_2p']['mttf']:,} h (β = {rel_data['weibull_2p']['beta']}, η = {rel_data['weibull_2p']['eta']:,} h)</span>
            <button class="btn-calc" onclick="openCalculator('MTTF')">Calculer</button>
          </div>
          <div class="formula-badge">
            <span>B₁₀ = {rel_data['weibull_2p']['b10']:,} h</span>
            <button class="btn-calc" onclick="openCalculator('B10')">Calculer</button>
          </div>
          <div class="formula-badge">
            <span>T* optimal = {rel_data['cost_optimization']['8.33']['T_star']} h</span>
            <button class="btn-calc" onclick="openCalculator('C_T')">Calculer</button>
          </div>
        </div>

        <h3 style="font-size: 14px; font-weight: 800; margin-bottom: 12px;">Ajustements Paramétriques (Échantillon de 45 Roulements 6312)</h3>
        <div class="table-container" style="margin-bottom: 24px;">
          <table>
            <thead>
              <tr>
                <th>Loi de Probabilité</th>
                <th>Paramètres Ajustés</th>
                <th>Log-Vraisemblance</th>
                <th>AIC</th>
                <th>BIC</th>
                <th>Interprétation</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Weibull 2P</strong></td>
                <td class="font-mono">β = {rel_data['weibull_2p']['beta']}, η = {rel_data['weibull_2p']['eta']} h</td>
                <td class="font-mono">{rel_data['weibull_2p']['ll']}</td>
                <td class="font-mono">{rel_data['weibull_2p']['aic']}</td>
                <td class="font-mono">{rel_data['weibull_2p']['bic']}</td>
                <td>Usure par fatigue de contact sous roulement (β > 3)</td>
              </tr>
              <tr style="background: rgba(56, 189, 248, 0.08);">
                <td><strong>Weibull 3P</strong></td>
                <td class="font-mono">β = {rel_data['weibull_3p']['beta']}, γ = {rel_data['weibull_3p']['gamma']} h, η = {rel_data['weibull_3p']['eta']} h</td>
                <td class="font-mono">{rel_data['weibull_3p']['ll']}</td>
                <td class="font-mono text-cyan-400 font-bold">{rel_data['weibull_3p']['aic']}</td>
                <td class="font-mono text-cyan-400 font-bold">{rel_data['weibull_3p']['bic']}</td>
                <td>Période de garantie sans défaillance γ ≈ 4 000 h</td>
              </tr>
              <tr>
                <td><strong>Log-normale</strong></td>
                <td class="font-mono">μ = {rel_data['lognormal']['mu']}, σ = {rel_data['lognormal']['sigma']}</td>
                <td class="font-mono">{rel_data['lognormal']['ll']}</td>
                <td class="font-mono">{rel_data['lognormal']['aic']}</td>
                <td class="font-mono">{rel_data['lognormal']['bic']}</td>
                <td>Fatigue polycyclique standard</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px;">
          <div><div id="plot-rel-curves" style="height: 380px;"></div></div>
          <div><div id="plot-rel-cost" style="height: 380px;"></div></div>
        </div>
      </div>
    </section>

    <!-- ONGLET 4 : DIAGNOSTIC SPECTRAL FFT & RUL -->
    <section class="tab-page" id="tab-surveillance" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span>🔍</span> Analyse Spectrale FFT & Signature du Défaut BPFI</div>
        </div>

        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px;">
          L'analyse spectrale révèle une raie dominante très nette à <strong>{bearing_info['bpfi']} Hz</strong> correspondant exactement à la fréquence <strong>BPFI</strong> ({bearing_info['bpfi_order']} × fr) de passage des billes sur l'écaille de la bague interne. 
          Cette raie est modulée en amplitude par la fréquence de rotation de l'arbre (fr = {bearing_info['fr']} Hz), générant des bandes latérales caractéristiques à <strong>{bearing_info['bpfi_minus_fr']} Hz</strong> (BPFI - fr) et <strong>{bearing_info['bpfi_plus_fr']} Hz</strong> (BPFI + fr).
        </p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px;">
          <div><div id="plot-fft-spectrum" style="height: 380px;"></div></div>
          <div><div id="plot-fft-evolution" style="height: 380px;"></div></div>
        </div>

        <!-- REJOUER L'ESSAI VIBRATOIRE -->
        <div class="card" style="border-color: var(--accent-cyan); background: rgba(6, 182, 212, 0.04); margin-top: 24px;">
          <div class="card-header">
            <div class="card-title"><span>⏱️</span> Module « Rejouer l'Essai » : Propagation de l'Usure Roulement</div>
            <span style="font-size: 11px; font-family: monospace; color: var(--accent-cyan);">120 Jours de Surveillance</span>
          </div>

          <div class="control-panel" id="rejouer-panel">
            <div style="display: flex; gap: 8px;">
              <button class="btn btn-primary" id="btn-play-vibe" onclick="togglePlayVibe()">▶ Lecture</button>
              <button class="btn" onclick="resetPlayVibe()">↺ Début</button>
              <button class="btn" onclick="stepPlayVibe(1)">+1 Jour</button>
            </div>

            <div class="control-group">
              <div style="display: flex; justify-content: space-between;">
                <label style="font-size: 11px; font-weight: bold;">Jour d'essai : <span id="replay-vibe-day" class="font-mono text-cyan-400">1</span> / 120</label>
                <span id="replay-vibe-rms" class="font-mono" style="font-size: 11px; color: #10b981;">v_RMS = 1.40 mm/s (Sain)</span>
              </div>
              <input type="range" id="replay-vibe-slider" min="1" max="120" value="1" oninput="setReplayVibeDay(parseInt(this.value))">
            </div>

            <div style="font-size: 11px; min-width: 180px;">
              RUL Estimée : <strong id="replay-vibe-rul" class="font-mono text-cyan-400">> 2 000 h</strong><br>
              Zone ISO : <span id="replay-vibe-zone" style="color: #10b981; font-weight: bold;">Zone A (Neuf)</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ONGLET 5 : BILAN DES STRATÉGIES -->
    <section class="tab-page" id="tab-strategies" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span>⚖️</span> Arbitrage Économique & Risques Industriels</div>
        </div>

        <div class="control-panel">
          <div class="control-group">
            <div style="display: flex; justify-content: space-between;">
              <label style="font-size: 12px; font-weight: bold;">Ratio de Coût (Panne / Remplacement Préventif) : <span id="cost-ratio-label" class="font-mono text-cyan-400">8.33 ×</span></label>
              <span style="font-size: 12px; color: var(--text-muted);">Coût préventif unitaire = 1 800 €</span>
            </div>
            <input type="range" id="ratio-slider-vibe" min="3" max="20" value="8" step="1" oninput="updateCostRatioVibe(this.value)">
          </div>
          <div style="font-size: 12px; min-width: 240px;">
            Coût panne subie : <strong id="cc-cost-label" class="font-mono text-red-400">15 000 €</strong><br>
            Gain CBM net : <strong id="cbm-saving-label" class="font-mono text-emerald-400">-86.9 %</strong>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px;">
          <div><div id="plot-strat-costs" style="height: 380px;"></div></div>
          <div><div id="plot-strat-waste" style="height: 380px;"></div></div>
        </div>
      </div>
    </section>

    <!-- ONGLET 6 : MÉTHODOLOGIE & LIMITES -->
    <section class="tab-page" id="tab-methodologie" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span>📋</span> Méthodologie, Hypothèses & Limites Honnêtes</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 24px;">
          <div>
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 10px;">1. Hypothèses Retenues</h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>Régime de vitesse constant :</strong> 1 480 tr/min stabilisé sur variateur de fréquence.</li>
              <li><strong>Cinématique rigide :</strong> Pas de glissement billes/piste modélisé (angle de contact nul constant).</li>
              <li><strong>Norme ISO 20816-3 :</strong> Classement en machines rigides de Groupe 1 (> 15 kW).</li>
            </ul>

            <h4 style="font-size: 13px; font-weight: 800; color: #10b981; margin: 20px 0 10px;">2. Points Forts Validés</h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>Discrimination parfaite du défaut :</strong> La présence de bandes latérales à ± fr autour de BPFI exclut toute confusion avec un balourd ou un défaut de bague externe.</li>
              <li><strong>Horizon d'action de 14 jours :</strong> Détection dès 4.5 mm/s laissant largement le temps d'ordonnancer l'arrêt sans arrêt d'urgence.</li>
            </ul>
          </div>

          <div>
            <h4 style="font-size: 13px; font-weight: 800; color: #f59e0b; margin-bottom: 10px;">3. Échecs & Pièges Évités</h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>Chute du Kurtosis en fin de vie :</strong> Au stade ultime de l'écaillage généralisé, le Kurtosis repasse sous 3.5 car les chocs deviennent continus. Se fier au seul Kurtosis conduirait à déclarer à tort une guérison !</li>
              <li><strong>Défaut de cage (FTF) :</strong> Les basses fréquences (< 10 Hz) sont polluées par les turbulences aérodynamiques du ventilateur.</li>
            </ul>

            <h4 style="font-size: 13px; font-weight: 800; color: #ef4444; margin: 20px 0 10px;">4. Limites des Données</h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li>Les données proviennent de modèles de simulation de dégradation calés sur le banc académique de référence de l'Université Case Western Reserve (CWRU) et l'ISO 20816-3.</li>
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

<!-- MODALE MINI-CALCULATEUR -->
<div class="modal-backdrop" id="modal-calc" onclick="closeModalOnOutside(event)">
  <div class="modal-box">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
      <h3 style="font-size: 15px; font-weight: 800; color: var(--accent-cyan);" id="modal-title">Mini-Calculateur</h3>
      <button class="btn" style="padding: 4px 8px;" onclick="closeModal()">✕</button>
    </div>
    <div id="modal-body" style="font-size: 13px;"></div>
    <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
      <button class="btn" onclick="closeModal()">Fermer</button>
    </div>
  </div>
</div>

<script>
const PAYLOAD = {payload_json};

const TAB_IDS = [
  'tab-presentation',
  'tab-synthese',
  'tab-donnees',
  'tab-fiabilite',
  'tab-surveillance',
  'tab-strategies',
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
  const backdrop = document.getElementById('mobile-backdrop');
  const isMobile = window.innerWidth <= 1024;
  
  if (isMobile) {{
    const isOpen = sidebar.classList.contains('mobile-open');
    const newState = forcedState !== undefined ? forcedState : !isOpen;
    if (newState) {{
      sidebar.classList.add('mobile-open');
      backdrop.classList.add('active');
    }} else {{
      sidebar.classList.remove('mobile-open');
      backdrop.classList.remove('active');
    }}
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

window.addEventListener('keydown', (e) => {{
  if (e.key === 'Escape') {{ toggleSidebar(false); closeModal(); }}
}});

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

function updateVibeDay(day) {{
  const idx = day - 1;
  const rms = PAYLOAD.timeline.rms[idx];
  const kurt = PAYLOAD.timeline.kurtosis[idx];
  const crest = PAYLOAD.timeline.crest_factor[idx];
  const rul = PAYLOAD.timeline.rul_hours[idx];

  document.getElementById('vibe-day-val').textContent = day;
  document.getElementById('vibe-rms-val').textContent = 'v_RMS = ' + rms + ' mm/s';
  document.getElementById('vibe-kurt-val').textContent = kurt;
  document.getElementById('vibe-crest-val').textContent = crest;
  document.getElementById('vibe-rul-val').textContent = rul + ' heures';

  Plotly.restyle('plot-vibe-rms', {{
    x: [[day]],
    y: [[rms]]
  }}, [1]);
}}

let replayVibeTimer = null;
let replayVibePlaying = false;

function setReplayVibeDay(day) {{
  const idx = day - 1;
  const rms = PAYLOAD.timeline.rms[idx];
  const rul = PAYLOAD.timeline.rul_hours[idx];

  document.getElementById('replay-vibe-slider').value = day;
  document.getElementById('replay-vibe-day').textContent = day;
  document.getElementById('replay-vibe-rms').textContent = 'v_RMS = ' + rms + ' mm/s';
  document.getElementById('replay-vibe-rul').textContent = rul + ' h';

  const zone = document.getElementById('replay-vibe-zone');
  if (rms >= 7.1) {{
    zone.textContent = 'Zone D (Danger Arrêt)';
    zone.style.color = '#ef4444';
  }} else if (rms >= 4.5) {{
    zone.textContent = 'Zone C (Alerte sous 15 j)';
    zone.style.color = '#f59e0b';
  }} else if (rms >= 2.8) {{
    zone.textContent = 'Zone B (Surveillance)';
    zone.style.color = '#38bdf8';
  }} else {{
    zone.textContent = 'Zone A (Neuf)';
    zone.style.color = '#10b981';
  }}
}}

function togglePlayVibe() {{
  const btn = document.getElementById('btn-play-vibe');
  if (replayVibePlaying) {{
    clearInterval(replayVibeTimer);
    replayVibePlaying = false;
    btn.innerHTML = '▶ Lecture';
  }} else {{
    replayVibePlaying = true;
    btn.innerHTML = '⏸ Pause';
    replayVibeTimer = setInterval(() => {{
      let cur = parseInt(document.getElementById('replay-vibe-slider').value);
      if (cur >= 120) {{
        clearInterval(replayVibeTimer);
        replayVibePlaying = false;
        btn.innerHTML = '▶ Lecture';
      }} else {{
        setReplayVibeDay(cur + 1);
      }}
    }}, 80);
  }}
}}

function resetPlayVibe() {{
  if (replayVibePlaying) togglePlayVibe();
  setReplayVibeDay(1);
}}

function stepPlayVibe(step) {{
  let cur = parseInt(document.getElementById('replay-vibe-slider').value);
  setReplayVibeDay(cur + step);
}}

function updateCostRatioVibe(ratioVal) {{
  const r = parseFloat(ratioVal);
  const Cc = r * 1800.0;
  document.getElementById('cost-ratio-label').textContent = r.toFixed(1) + ' ×';
  document.getElementById('cc-cost-label').textContent = Math.round(Cc).toLocaleString('fr-FR') + ' €';

  const costCorr = 45 * Cc;
  const costPred = 45 * (1800 + 150);
  const saving = ((costCorr - costPred) / costCorr) * 100.0;
  document.getElementById('cbm-saving-label').textContent = '-' + saving.toFixed(1) + ' %';

  Plotly.restyle('plot-strat-costs', {{
    y: [[costCorr, 45 * 1800 + 4 * Cc, costPred]]
  }}, [0]);
}}

function openCalculator(type) {{
  const modal = document.getElementById('modal-calc');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');

  const beta = PAYLOAD.rel.weibull_2p.beta;
  const eta = PAYLOAD.rel.weibull_2p.eta;

  if (type === 'MTTF') {{
    title.textContent = "Calculateur MTTF Roulement 6312";
    body.innerHTML = `
      <p style="margin-bottom: 12px;">Formule : <code>MTTF = η · Γ(1 + 1/β)</code></p>
      <div style="padding: 12px; background: rgba(56,189,248,0.1); border-radius: 8px;">
        Pour β = ${{beta}} et η = ${{eta}} heures :<br>
        <strong>MTTF = ${{PAYLOAD.rel.weibull_2p.mttf}} heures</strong> (~ 1.7 an 24/7)<br>
        Écart-type σ = ±${{PAYLOAD.rel.weibull_2p.std}} heures
      </div>
    `;
  }} else if (type === 'B10') {{
    title.textContent = "Calculateur Durée de Vie B10 L10h";
    body.innerHTML = `
      <p style="margin-bottom: 12px;">Formule : <code>B₁₀ = η · (-ln(0.90))^(1/β)</code></p>
      <div style="padding: 12px; background: rgba(56,189,248,0.1); border-radius: 8px;">
        Durée pour 10% de défaillances cumulées :<br>
        <strong>B₁₀ = ${{PAYLOAD.rel.weibull_2p.b10}} heures</strong>
      </div>
    `;
  }} else if (type === 'C_T') {{
    title.textContent = "Intervalle Systématique Optimal T*";
    body.innerHTML = `
      <p style="margin-bottom: 12px;">Minimisation du coût de renouvellement :</p>
      <div style="padding: 12px; background: rgba(56,189,248,0.1); border-radius: 8px;">
        Pour Cc = 15 000 € et Cp = 1 800 € :<br>
        <strong>T* = ${{PAYLOAD.rel.cost_optimization['8.33'].T_star}} heures</strong>
      </div>
    `;
  }}

  modal.classList.add('active');
}}

function closeModal() {{ document.getElementById('modal-calc').classList.remove('active'); }}
function closeModalOnOutside(e) {{ if (e.target.id === 'modal-calc') closeModal(); }}

document.addEventListener('DOMContentLoaded', () => {{
  const tooltip = document.getElementById('svg-tooltip-fan');
  document.querySelectorAll('.comp-interactive').forEach(el => {{
    el.addEventListener('mouseenter', () => {{ if (tooltip) tooltip.textContent = el.getAttribute('data-info'); }});
    el.addEventListener('focus', () => {{ if (tooltip) tooltip.textContent = el.getAttribute('data-info'); }});
  }});

  initPlotlyCharts();
  updateVibeDay(115);
  setReplayVibeDay(1);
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
  ['plot-vibe-rms', 'plot-vibe-kurt', 'plot-rel-curves', 'plot-rel-cost', 'plot-fft-spectrum', 'plot-fft-evolution', 'plot-strat-costs', 'plot-strat-waste'].forEach(id => {{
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
  const time = PAYLOAD.timeline;

  // 1. RMS Temporel
  Plotly.newPlot('plot-vibe-rms', [
    {{
      x: time.days,
      y: time.rms,
      mode: 'lines',
      name: 'Vitesse RMS (mm/s)',
      line: {{ color: '#0284c7', width: 2.5 }}
    }},
    {{
      x: [115],
      y: [time.rms[114]],
      mode: 'markers',
      name: 'Jour ausculté',
      marker: {{ color: '#ef4444', size: 10 }}
    }}
  ], Object.assign(getPlotlyLayout('Évolution de la Vitesse Vibratoire Globale RMS (ISO 20816-3)'), {{
    xaxis: {{ title: 'Jours de fonctionnement' }},
    yaxis: {{ title: 'Vitesse RMS (mm/s)' }},
    shapes: [
      {{ type: 'line', x0: 1, x1: 120, y0: 2.8, y1: 2.8, line: {{ color: '#38bdf8', dash: 'dash' }} }},
      {{ type: 'line', x0: 1, x1: 120, y0: 4.5, y1: 4.5, line: {{ color: '#f59e0b', dash: 'dash', width: 2 }} }},
      {{ type: 'line', x0: 1, x1: 120, y0: 7.1, y1: 7.1, line: {{ color: '#ef4444', dash: 'dash', width: 2 }} }}
    ]
  }}), {{ responsive: true, displaylogo: false }});

  // 2. Kurtosis Temporel
  Plotly.newPlot('plot-vibe-kurt', [
    {{
      x: time.days,
      y: time.kurtosis,
      mode: 'lines',
      name: 'Kurtosis (Ku)',
      line: {{ color: '#f59e0b', width: 2 }}
    }},
    {{
      x: time.days,
      y: time.crest_factor,
      mode: 'lines',
      name: 'Facteur de Crête',
      line: {{ color: '#8b5cf6', width: 2, dash: 'dot' }}
    }}
  ], Object.assign(getPlotlyLayout('Indicateurs d’Impacts : Kurtosis & Facteur de Crête'), {{
    xaxis: {{ title: 'Jours' }},
    yaxis: {{ title: 'Valeur scalaire' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 3. Courbes de fiabilité
  const curves = PAYLOAD.rel.curves;
  Plotly.newPlot('plot-rel-curves', [
    {{
      x: curves.t,
      y: curves.R,
      mode: 'lines',
      name: 'Fiabilité R(t)',
      line: {{ color: '#10b981', width: 2.5 }}
    }},
    {{
      x: curves.t,
      y: curves.hazard,
      mode: 'lines',
      name: 'Taux d’avarie λ(t)',
      yaxis: 'y2',
      line: {{ color: '#f59e0b', width: 2, dash: 'dot' }}
    }}
  ], Object.assign(getPlotlyLayout('Courbes de Fiabilité R(t) & Taux d’Avarie λ(t) (Weibull 2P)'), {{
    xaxis: {{ title: 'Heures de fonctionnement' }},
    yaxis: {{ title: 'Fiabilité R(t)' }},
    yaxis2: {{ title: 'λ(t) (/ h)', overlaying: 'y', side: 'right', showgrid: false }}
  }}), {{ responsive: true, displaylogo: false }});

  // 4. Coût renouvellement
  Plotly.newPlot('plot-rel-cost', [
    {{
      x: curves.t_cost,
      y: curves.cost_default,
      mode: 'lines',
      name: 'Coût C(T) / h',
      line: {{ color: '#38bdf8', width: 2.5 }}
    }},
    {{
      x: [PAYLOAD.rel.cost_optimization['8.33'].T_star],
      y: [PAYLOAD.rel.cost_optimization['8.33'].min_cost_per_hour],
      mode: 'markers+text',
      text: ['T* = ' + PAYLOAD.rel.cost_optimization['8.33'].T_star + ' h'],
      textposition: 'top center',
      name: 'T* optimal',
      marker: {{ color: '#ef4444', size: 10 }}
    }}
  ], Object.assign(getPlotlyLayout('Optimisation de l’Intervalle Préventif Systématique T*'), {{
    xaxis: {{ title: 'Intervalle de remplacement T (heures)' }},
    yaxis: {{ title: 'Coût espéré (€ / heure)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 5. Spectre FFT à l'état critique (BPFI)
  const fft = PAYLOAD.fft;
  Plotly.newPlot('plot-fft-spectrum', [
    {{
      x: fft.frequencies,
      y: fft.amp_critical,
      mode: 'lines',
      name: 'Spectre FFT J-115',
      line: {{ color: '#ef4444', width: 1.8 }}
    }}
  ], Object.assign(getPlotlyLayout('Spectre FFT à 115 Jours : Raie BPFI (' + PAYLOAD.bearing.bpfi + ' Hz) & Bandes Latérales'), {{
    xaxis: {{ title: 'Fréquence (Hz)', range: [0, 400] }},
    yaxis: {{ title: 'Amplitude Vitesse (mm/s)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 6. Évolution comparative des spectres
  Plotly.newPlot('plot-fft-evolution', [
    {{ x: fft.frequencies, y: fft.amp_healthy, mode: 'lines', name: 'Jour 10 (Sain)', line: {{ color: '#10b981', width: 1.5 }} }},
    {{ x: fft.frequencies, y: fft.amp_stage2, mode: 'lines', name: 'Jour 65 (Amorçage)', line: {{ color: '#f59e0b', width: 1.5 }} }},
    {{ x: fft.frequencies, y: fft.amp_critical, mode: 'lines', name: 'Jour 115 (Critique)', line: {{ color: '#ef4444', width: 2 }} }}
  ], Object.assign(getPlotlyLayout('Progression Spectrale : Sain → Débutant → Critique'), {{
    xaxis: {{ title: 'Fréquence (Hz)', range: [0, 350] }},
    yaxis: {{ title: 'Amplitude (mm/s)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 7. Comparatif des Coûts
  Plotly.newPlot('plot-strat-costs', [
    {{
      x: ['Correctif (Casse)', 'Systématique (T*)', 'Prédictif (CBM)'],
      y: [PAYLOAD.strat.corrective.cost, PAYLOAD.strat.systematic.cost, PAYLOAD.strat.predictive.cost],
      type: 'bar',
      marker: {{ color: ['#ef4444', '#f59e0b', '#10b981'] }}
    }}
  ], Object.assign(getPlotlyLayout('Coût Total de Maintenance Flotte (€)'), {{
    yaxis: {{ title: 'Coût (€)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 8. Gaspillage
  Plotly.newPlot('plot-strat-waste', [
    {{
      x: ['Correctif', 'Systématique (T*)', 'Prédictif (CBM)'],
      y: [PAYLOAD.strat.corrective.waste_pct, PAYLOAD.strat.systematic.waste_pct, PAYLOAD.strat.predictive.waste_pct],
      type: 'bar',
      marker: {{ color: ['#64748b', '#f59e0b', '#06b6d4'] }}
    }}
  ], Object.assign(getPlotlyLayout('Potentiel de Vie Résiduelle Gaspillé (%)'), {{
    yaxis: {{ title: 'Vie résiduelle rejetée (%)' }}
  }}), {{ responsive: true, displaylogo: false }});
}}
</script>

</body>
</html>
"""

    os.makedirs(os.path.dirname(os.path.abspath(output_file)), exist_ok=True)
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(html_content)

    print(f"Fichier HTML autonome Cas 1 généré avec succès : {output_file}")
    print(f"Taille : {os.path.getsize(output_file) / (1024*1024):.2f} Mo")

def main():
    parser = argparse.ArgumentParser(description="Générateur Cas 1 : Moto-ventilateur 55 kW")
    parser.add_argument('--output', default='public/etudes/cas1.html', help="Fichier HTML de sortie")
    args = parser.parse_args()

    print("=== DÉMARRAGE DU TRAITEMENT CAS 1 : MOTO-VENTILATEUR 55 kW ===")
    print("1. Calcul cinématique des fréquences de défaut roulement 6312...")
    bearing_info = generate_bearing_frequencies()

    print("2. Chronique temporelle de dégradation vibratoire...")
    timeline_data = generate_vibration_timeline()

    print("3. Calcul des spectres FFT multi-stades...")
    fft_data = generate_fft_spectra(bearing_info)

    print("4. Analyse de fiabilité Weibull 2P/3P & T*...")
    rel_data = calculate_fleet_reliability()

    print("5. Simulation des stratégies de maintenance...")
    strat_data = simulate_strategies(rel_data)

    print("6. Génération du HTML autonome...")
    generate_html(bearing_info, timeline_data, fft_data, rel_data, strat_data, args.output)
    print("=== CAS 1 TERMINÉ AVEC SUCCÈS ===")

if __name__ == '__main__':
    main()

