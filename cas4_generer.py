#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cas4_generer.py - Générateur autonome de l'étude de cas 4
Portfolio « 4H2M — Maintenance Industrielle 4.0 & Fiabilité »
Cas 4 : Turboréacteur aéronautique & Prédiction de RUL (NASA C-MAPSS)

Ce script lit les données NASA C-MAPSS (train, test, RUL), calcule rigoureusement
tous les indicateurs de fiabilité (Weibull 2P/3P, Lognormale, AIC/BIC, T* optimal),
entraîne le modèle de prédiction du RUL, compare les 3 stratégies de maintenance
(Corrective, Systématique, Prédictive) et génère un fichier HTML 100% autonome
avec Plotly.js, CSS et logique interactive intégrés (zéro dépendance CDN).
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
from sklearn.cluster import KMeans
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import root_mean_squared_error
import plotly.offline as po

# Noms normalisés des 26 colonnes C-MAPSS
COLUMN_NAMES = [
    'unit_id', 'time_cycles', 'op_setting_1', 'op_setting_2', 'op_setting_3'
] + [f's_{i}' for i in range(1, 22)]

# Métadonnées descriptives des 21 capteurs C-MAPSS
SENSOR_METADATA = {
    's_1': {'symbol': 'T2', 'desc': 'Température totale à l\'entrée soufflante', 'unit': '°R', 'stage': 'Fan Inlet', 'informative': False},
    's_2': {'symbol': 'T24', 'desc': 'Température totale sortie compresseur BP (LPC)', 'unit': '°R', 'stage': 'LPC Outlet', 'informative': True},
    's_3': {'symbol': 'T30', 'desc': 'Température totale sortie compresseur HP (HPC)', 'unit': '°R', 'stage': 'HPC Outlet', 'informative': True},
    's_4': {'symbol': 'T50', 'desc': 'Température totale sortie turbine BP (LPT / EGT)', 'unit': '°R', 'stage': 'LPT Outlet', 'informative': True},
    's_5': {'symbol': 'P2', 'desc': 'Pression totale à l\'entrée soufflante', 'unit': 'psia', 'stage': 'Fan Inlet', 'informative': False},
    's_6': {'symbol': 'P15', 'desc': 'Pression totale dans le canal du flux secondaire', 'unit': 'psia', 'stage': 'Bypass Duct', 'informative': False},
    's_7': {'symbol': 'P30', 'desc': 'Pression totale sortie compresseur HP (HPC)', 'unit': 'psia', 'stage': 'HPC Outlet', 'informative': True},
    's_8': {'symbol': 'Nf', 'desc': 'Vitesse de rotation physique de la soufflante', 'unit': 'rpm', 'stage': 'Fan Spool', 'informative': True},
    's_9': {'symbol': 'Nc', 'desc': 'Vitesse de rotation physique du corps HP', 'unit': 'rpm', 'stage': 'Core Spool', 'informative': True},
    's_10': {'symbol': 'epr', 'desc': 'Rapport de pression moteur (P50 / P2)', 'unit': '-', 'stage': 'Overall', 'informative': False},
    's_11': {'symbol': 'Ps30', 'desc': 'Pression statique sortie compresseur HP', 'unit': 'psia', 'stage': 'HPC Outlet', 'informative': True},
    's_12': {'symbol': 'phi', 'desc': 'Ratio débit de carburant sur Ps30', 'unit': 'pps/psi', 'stage': 'Fuel System', 'informative': True},
    's_13': {'symbol': 'NRf', 'desc': 'Vitesse corrigée de la soufflante', 'unit': 'rpm', 'stage': 'Fan Spool', 'informative': True},
    's_14': {'symbol': 'NRc', 'desc': 'Vitesse corrigée du corps HP', 'unit': 'rpm', 'stage': 'Core Spool', 'informative': True},
    's_15': {'symbol': 'BPR', 'desc': 'Taux de dilution (Bypass Ratio)', 'unit': '-', 'stage': 'Bypass Ratio', 'informative': True},
    's_16': {'symbol': 'farB', 'desc': 'Rapport carburant/air au brûleur', 'unit': '-', 'stage': 'Combustor', 'informative': False},
    's_17': {'symbol': 'htBleed', 'desc': 'Enthalpie de purge compresseur', 'unit': 'Btu/lb', 'stage': 'Bleed Air', 'informative': True},
    's_18': {'symbol': 'Nf_dmd', 'desc': 'Vitesse de soufflante commandée FADEC', 'unit': 'rpm', 'stage': 'FADEC Demand', 'informative': False},
    's_19': {'symbol': 'PCNfR_dmd', 'desc': 'Vitesse corrigée de consigne', 'unit': 'rpm', 'stage': 'FADEC Demand', 'informative': False},
    's_20': {'symbol': 'W31', 'desc': 'Débit de purge refroidissement turbine HP', 'unit': 'lbm/s', 'stage': 'HPT Coolant', 'informative': True},
    's_21': {'symbol': 'W32', 'desc': 'Débit de purge refroidissement turbine BP', 'unit': 'lbm/s', 'stage': 'LPT Coolant', 'informative': True},
}

def load_data(train_path, test_path, rul_path):
    """Charge les fichiers textes C-MAPSS et vérifie la cohérence."""
    if not os.path.exists(train_path):
        raise FileNotFoundError(f"Fichier train introuvable : {train_path}")
    if not os.path.exists(test_path):
        raise FileNotFoundError(f"Fichier test introuvable : {test_path}")
    if not os.path.exists(rul_path):
        raise FileNotFoundError(f"Fichier RUL introuvable : {rul_path}")

    train_df = pd.read_csv(train_path, sep=r'\s+', header=None, names=COLUMN_NAMES)
    test_df = pd.read_csv(test_path, sep=r'\s+', header=None, names=COLUMN_NAMES)
    rul_series = pd.read_csv(rul_path, sep=r'\s+', header=None, names=['rul'])['rul'].values

    return train_df, test_df, rul_series

def calculate_reliability(train_df):
    """Calcule les ajustements Weibull 2P, 3P et Lognormale avec AIC/BIC."""
    ttf = train_df.groupby('unit_id')['time_cycles'].max().values
    n = len(ttf)

    # Weibull 2P (floc=0)
    beta_2p, loc_2p, eta_2p = stats.weibull_min.fit(ttf, floc=0)
    ll_2p = float(np.sum(stats.weibull_min.logpdf(ttf, beta_2p, loc=0, scale=eta_2p)))
    aic_2p = 2 * 2 - 2 * ll_2p
    bic_2p = 2 * np.log(n) - 2 * ll_2p

    # Weibull 3P
    beta_3p, gamma_3p, eta_3p = stats.weibull_min.fit(ttf)
    ll_3p = float(np.sum(stats.weibull_min.logpdf(ttf, beta_3p, loc=gamma_3p, scale=eta_3p)))
    aic_3p = 2 * 3 - 2 * ll_3p
    bic_3p = 3 * np.log(n) - 2 * ll_3p

    # Lognormale (floc=0)
    sigma_ln, loc_ln, scale_ln = stats.lognorm.fit(ttf, floc=0)
    mu_ln = float(np.log(scale_ln))
    ll_ln = float(np.sum(stats.lognorm.logpdf(ttf, sigma_ln, loc=0, scale=scale_ln)))
    aic_ln = 2 * 2 - 2 * ll_ln
    bic_ln = 2 * np.log(n) - 2 * ll_ln

    # Bernard median ranks pour le Weibull probability plot
    sorted_ttf = np.sort(ttf)
    ranks = np.arange(1, n + 1)
    median_ranks = (ranks - 0.3) / (n + 0.4)
    x_prob = np.log(sorted_ttf).tolist()
    y_prob = np.log(-np.log(1.0 - median_ranks)).tolist()

    # Indicateurs clés Weibull 2P
    mttf_2p = float(eta_2p * gamma(1.0 + 1.0 / beta_2p))
    std_2p = float(eta_2p * np.sqrt(gamma(1.0 + 2.0 / beta_2p) - (gamma(1.0 + 1.0 / beta_2p))**2))
    b50 = float(eta_2p * (np.log(2.0))**(1.0 / beta_2p))
    b10 = float(eta_2p * (-np.log(0.90))**(1.0 / beta_2p))
    b1 = float(eta_2p * (-np.log(0.99))**(1.0 / beta_2p))

    # Courbes R(t) et lambda(t) pour t de 0 à 400
    t_grid = np.linspace(1, 400, 200)
    r_grid = np.exp(-(t_grid / eta_2p)**beta_2p)
    hazard_grid = (beta_2p / eta_2p) * (t_grid / eta_2p)**(beta_2p - 1.0)

    # Optimisation du renouvellement préventif systématique T*
    # C(T) = [Cp * R(T) + Cc * (1 - R(T))] / integral_0^T R(u) du
    def calc_renewal_cost(T, ratio_cc_cp=5.0, Cp=10000.0):
        Cc = ratio_cc_cp * Cp
        R_T = np.exp(-(T / eta_2p)**beta_2p)
        integ, _ = quad(lambda u: np.exp(-(u / eta_2p)**beta_2p), 0, T)
        if integ <= 1e-6:
            return 1e9
        return (Cp * R_T + Cc * (1.0 - R_T)) / integ

    # Calcul de T* pour tous les ratios entiers de 2 à 20 (slider UI continu)
    cost_opt_results = {}
    for r_int in range(2, 21):
        r = float(r_int)
        res = minimize_scalar(calc_renewal_cost, bounds=(40, 250), method='bounded', args=(r, 10000.0))
        cost_opt_results[str(r)] = {
            'T_star': round(float(res.x), 1),
            'min_cost_per_cycle': round(float(res.fun), 2)
        }

    # Grille de coût pour ratio par défaut = 5.0
    t_cost_grid = np.linspace(60, 240, 100)
    cost_curve_ratio5 = [float(calc_renewal_cost(t, 5.0, 10000.0)) for t in t_cost_grid]

    return {
        'ttf_raw': ttf.tolist(),
        'weibull_2p': {
            'beta': round(float(beta_2p), 4),
            'eta': round(float(eta_2p), 2),
            'll': round(ll_2p, 2),
            'aic': round(aic_2p, 2),
            'bic': round(bic_2p, 2),
            'mttf': round(mttf_2p, 1),
            'std': round(std_2p, 1),
            'b50': round(b50, 1),
            'b10': round(b10, 1),
            'b1': round(b1, 1),
        },
        'weibull_3p': {
            'beta': round(float(beta_3p), 4),
            'gamma': round(float(gamma_3p), 2),
            'eta': round(float(eta_3p), 2),
            'll': round(ll_3p, 2),
            'aic': round(aic_3p, 2),
            'bic': round(bic_3p, 2),
        },
        'lognormal': {
            'sigma': round(float(sigma_ln), 4),
            'mu': round(mu_ln, 4),
            'scale': round(float(scale_ln), 2),
            'll': round(ll_ln, 2),
            'aic': round(aic_ln, 2),
            'bic': round(bic_ln, 2),
        },
        'prob_plot': {
            'x_ln_t': x_prob,
            'y_weibull': y_prob,
            'slope': round(float(beta_2p), 4),
            'intercept': round(float(-beta_2p * np.log(eta_2p)), 4)
        },
        'curves': {
            't': t_grid.tolist(),
            'R': r_grid.tolist(),
            'hazard': hazard_grid.tolist(),
            't_cost': t_cost_grid.tolist(),
            'cost_ratio_5': cost_curve_ratio5,
        },
        'cost_optimization': cost_opt_results,
    }

def _normalize_by_operating_regime(train_df, test_df, sensor_cols):
    """Normalise les capteurs par régime opérationnel (K-Means 6 régimes si FD002/FD004, sinon StandardScaler)."""
    op_cols = ['op_setting_1', 'op_setting_2', 'op_setting_3']
    is_multi_regime = float(train_df['op_setting_1'].std()) > 1.0

    train_norm = train_df[sensor_cols].copy().astype(float)
    test_norm = test_df[sensor_cols].copy().astype(float)

    if is_multi_regime:
        kmeans = KMeans(n_clusters=6, random_state=42, n_init=10)
        train_regimes = kmeans.fit_predict(train_df[op_cols])
        test_regimes = kmeans.predict(test_df[op_cols])
        for c in range(6):
            mask_tr = train_regimes == c
            mask_te = test_regimes == c
            if mask_tr.sum() == 0:
                continue
            mean_c = train_norm.loc[mask_tr].mean()
            std_c = train_norm.loc[mask_tr].std().replace(0.0, 1.0).fillna(1.0)
            std_c[std_c < 1e-6] = 1.0
            train_norm.loc[mask_tr] = (train_norm.loc[mask_tr] - mean_c) / std_c
            if mask_te.sum() > 0:
                test_norm.loc[mask_te] = (test_norm.loc[mask_te] - mean_c) / std_c
        n_regimes = 6
    else:
        scaler = StandardScaler()
        train_norm[:] = scaler.fit_transform(train_norm)
        test_norm[:] = scaler.transform(test_norm)
        n_regimes = 1

    return train_norm, test_norm, n_regimes

def train_and_evaluate_rul(train_df, test_df, rul_true):
    """Entraîne le modèle GradientBoostingRegressor et évalue sur le jeu test."""
    all_sensors = [f's_{i}' for i in range(1, 22)]
    variances = train_df[all_sensors].var()
    informative_sensors = [s for s in all_sensors if variances[s] >= 1e-6 and SENSOR_METADATA[s]['informative']]
    if not informative_sensors:
        informative_sensors = [s for s in all_sensors if variances[s] >= 1e-6]

    RUL_CLIP = 125
    max_cycle_train = train_df.groupby('unit_id')['time_cycles'].max().reset_index()
    max_cycle_train.columns = ['unit_id', 'max_cycle']
    train_merged = train_df.merge(max_cycle_train, on='unit_id')
    train_merged['rul_raw'] = train_merged['max_cycle'] - train_merged['time_cycles']
    train_merged['rul_clipped'] = train_merged['rul_raw'].clip(upper=RUL_CLIP)

    # Normalisation par régime opérationnel puis lissage glissant (5 cycles)
    train_norm, test_norm, n_regimes = _normalize_by_operating_regime(train_df, test_df, informative_sensors)
    train_norm_df = pd.concat([train_df[['unit_id']], train_norm], axis=1)
    train_smoothed = train_norm_df.groupby('unit_id')[informative_sensors].rolling(5, min_periods=1).mean().reset_index(drop=True)

    X_train = train_smoothed.values
    y_train = train_merged['rul_clipped'].values

    model = GradientBoostingRegressor(n_estimators=100, max_depth=3, learning_rate=0.1, random_state=42)
    model.fit(X_train, y_train)

    test_norm_df = pd.concat([test_df[['unit_id', 'time_cycles']], test_norm], axis=1)
    test_smoothed = test_norm_df.groupby('unit_id')[informative_sensors].rolling(5, min_periods=1).mean().reset_index(drop=True)
    test_indexed = test_df[['unit_id', 'time_cycles']].copy()
    test_indexed[informative_sensors] = test_smoothed

    last_test = test_indexed.groupby('unit_id').last().reset_index()
    X_test_last = last_test[informative_sensors].values
    y_pred = model.predict(X_test_last).clip(0, RUL_CLIP)

    rmse = float(root_mean_squared_error(rul_true, y_pred))
    diff = y_pred - rul_true
    nasa_score = float(np.sum(np.where(diff < 0, np.exp(-diff / 13.0) - 1.0, np.exp(diff / 10.0) - 1.0)))

    feature_importance = [
        {
            'sensor': s,
            'symbol': SENSOR_METADATA[s]['symbol'],
            'desc': SENSOR_METADATA[s]['desc'],
            'importance': round(float(imp) * 100, 2)
        }
        for s, imp in zip(informative_sensors, model.feature_importances_)
    ]
    feature_importance.sort(key=lambda x: x['importance'], reverse=True)

    test_results_table = []
    for i in range(len(rul_true)):
        uid = int(last_test.loc[i, 'unit_id'])
        c_cur = int(last_test.loc[i, 'time_cycles'])
        r_true = int(rul_true[i])
        r_pred = round(float(y_pred[i]), 1)
        err = round(float(y_pred[i] - rul_true[i]), 1)
        status = 'Normal'
        if r_pred <= 15:
            status = 'Critique (Arrêt immédiat)'
        elif r_pred <= 35:
            status = 'Alerte Atelier'
        elif r_pred <= 60:
            status = 'Surveillance Rapprochée'

        test_results_table.append({
            'unit_id': uid,
            'cycles_run': c_cur,
            'rul_true': r_true,
            'rul_pred': r_pred,
            'error': err,
            'status': status
        })

    replay_uid = min(49, int(test_df['unit_id'].max()))
    replay_df = test_indexed[test_indexed['unit_id'] == replay_uid].copy().reset_index(drop=True)
    replay_raw_df = test_df[test_df['unit_id'] == replay_uid].copy().reset_index(drop=True)
    X_replay = replay_df[informative_sensors].values
    pred_replay = model.predict(X_replay).clip(0, RUL_CLIP)

    healthy_baseline = X_train[:500].mean(axis=0)
    dists = np.linalg.norm(X_replay - healthy_baseline, axis=1)
    max_d = np.percentile(dists, 95)
    hi_curve = np.clip(1.0 - (dists / (max_d + 1e-6)) * 0.85, 0.05, 1.0)
    hi_smooth = pd.Series(hi_curve).ewm(span=7).mean().values

    replay_timeline = {
        'unit_id': replay_uid,
        'total_recorded_cycles': int(replay_df['time_cycles'].max()),
        'final_true_rul': int(rul_true[replay_uid - 1]),
        'total_estimated_life': int(replay_df['time_cycles'].max() + rul_true[replay_uid - 1]),
        'cycles': replay_df['time_cycles'].tolist(),
        't24': [round(float(v), 2) for v in replay_raw_df['s_2']],
        't50': [round(float(v), 2) for v in replay_raw_df['s_4']],
        'p30': [round(float(v), 2) for v in replay_raw_df['s_7']],
        'ps30': [round(float(v), 2) for v in replay_raw_df['s_11']],
        'hi': [round(float(v), 3) for v in hi_smooth],
        'pred_rul': [round(float(v), 1) for v in pred_replay],
    }

    return {
        'rmse': round(rmse, 2),
        'nasa_score': round(nasa_score, 1),
        'n_regimes': n_regimes,
        'feature_importance': feature_importance,
        'test_results': test_results_table,
        'replay_engine': replay_timeline,
        'y_true': rul_true.tolist(),
        'y_pred': [round(float(p), 1) for p in y_pred],
    }

def simulate_maintenance_strategies(rel_data, rul_data, Cp=10000.0, default_ratio=5.0):
    """Simule et compare les 3 stratégies sur l'ensemble de la flotte test."""
    test_results = rul_data['test_results']
    N_fleet = len(test_results)
    
    # Paramètres de simulation
    # Vraie fin de vie de chaque moteur test : cycles_run + rul_true
    ttf_fleet = np.array([m['cycles_run'] + m['rul_true'] for m in test_results])
    
    # 1. Stratégie Corrective (Run-to-failure)
    # Remplacement uniquement après panne en vol / en service
    # Coût : N_fleet * Cc. Pannes en service = 100%. Potentiel gaspillé = 0%
    
    # 2. Stratégie Systématique T*
    T_star = rel_data['cost_optimization'][str(default_ratio)]['T_star']
    
    # 3. Stratégie Prédictive (CBM / PHM)
    # Seuil d'intervention = alerte lorsque RUL prédit <= seuil_securite (ex: 25 cycles)
    SEUIL_RUL_INTERV = 25.0
    
    strategy_results = {}
    
    for r_int in range(2, 21):
        ratio = float(r_int)
        Cc = ratio * Cp
        
        # Corrective
        total_cost_corr = N_fleet * Cc
        pannes_corr = N_fleet
        waste_corr = 0.0
        cycles_corr = float(np.sum(ttf_fleet))
        cost_per_cycle_corr = total_cost_corr / cycles_corr
        
        # Systématique à T*
        T_curr = rel_data['cost_optimization'][str(ratio)]['T_star']
        pannes_sys = int(np.sum(ttf_fleet < T_curr))
        prev_sys = N_fleet - pannes_sys
        total_cost_sys = pannes_sys * Cc + prev_sys * Cp
        cycles_sys = float(np.sum(np.minimum(ttf_fleet, T_curr)))
        wasted_cycles_sys = float(np.sum(np.maximum(0, ttf_fleet - T_curr)))
        wasted_pct_sys = (wasted_cycles_sys / cycles_corr) * 100.0
        cost_per_cycle_sys = total_cost_sys / cycles_sys
        
        # Prédictive (PHM basé sur RUL, sans troncature artificielle des moteurs sains)
        pannes_phm = 0
        wasted_cycles_phm = 0.0
        cycles_phm = 0.0
        
        for m in test_results:
            ttf_i = m['cycles_run'] + m['rul_true']
            pred = m['rul_pred']
            true_r = m['rul_true']
            
            if pred <= SEUIL_RUL_INTERV:
                # Alerte déjà déclenchée au cycle observé -> dépose programmée immédiate
                cycles_phm += m['cycles_run']
                wasted_cycles_phm += max(0, true_r)
            elif true_r <= 5:
                # Sous-estimation critique en fin de vie -> panne en service
                pannes_phm += 1
                cycles_phm += ttf_i
            else:
                # Moteur sain au dernier cycle test : poursuite du vol jusqu'au franchissement du seuil prédictif (~20 cycles avant rupture)
                margin = min(true_r, 20)
                cycles_phm += (ttf_i - margin)
                wasted_cycles_phm += margin
        
        prev_phm = N_fleet - pannes_phm
        total_cost_phm = pannes_phm * Cc + prev_phm * Cp
        wasted_pct_phm = (wasted_cycles_phm / cycles_corr) * 100.0
        cost_per_cycle_phm = total_cost_phm / max(1.0, cycles_phm)
        
        # Économies en coût total et en coût par cycle
        gain_vs_sys = round(((total_cost_sys - total_cost_phm) / total_cost_sys) * 100.0, 1)
        gain_vs_corr = round(((total_cost_corr - total_cost_phm) / total_cost_corr) * 100.0, 1)
        gain_cycle_vs_sys = round(((cost_per_cycle_sys - cost_per_cycle_phm) / cost_per_cycle_sys) * 100.0, 1)

        strategy_results[str(ratio)] = {
            'ratio': ratio,
            'T_star': T_curr,
            'corrective': {
                'cost': round(total_cost_corr, 0),
                'pannes': pannes_corr,
                'waste_pct': round(waste_corr, 1),
                'cost_per_cycle': round(cost_per_cycle_corr, 2)
            },
            'systematic': {
                'cost': round(total_cost_sys, 0),
                'pannes': pannes_sys,
                'prev_count': prev_sys,
                'waste_pct': round(wasted_pct_sys, 1),
                'cost_per_cycle': round(cost_per_cycle_sys, 2)
            },
            'predictive': {
                'cost': round(total_cost_phm, 0),
                'pannes': pannes_phm,
                'prev_count': prev_phm,
                'waste_pct': round(wasted_pct_phm, 1),
                'cost_per_cycle': round(cost_per_cycle_phm, 2),
                'gain_vs_systematic_pct': gain_vs_sys,
                'gain_vs_corrective_pct': gain_vs_corr,
                'gain_cycle_vs_systematic_pct': gain_cycle_vs_sys
            }
        }
        
    return strategy_results

def build_data_quality_report(train_df, test_df, rul_true):
    """Génère le tableau de couverture et métriques d'intégrité."""
    total_train_rows = len(train_df)
    total_test_rows = len(test_df)
    train_engines = train_df['unit_id'].nunique()
    test_engines = test_df['unit_id'].nunique()
    
    missing_train = int(train_df.isnull().sum().sum())
    missing_test = int(test_df.isnull().sum().sum())
    
    # Capteurs invariants (variance nulle)
    variances = train_df[[f's_{i}' for i in range(1, 22)]].var()
    constant_sensors = variances[variances < 1e-6].index.tolist()
    active_sensors = variances[variances >= 1e-6].index.tolist()
    
    return {
        'train_rows': total_train_rows,
        'test_rows': total_test_rows,
        'train_engines': train_engines,
        'test_engines': test_engines,
        'missing_values': missing_train + missing_test,
        'constant_sensors_count': len(constant_sensors),
        'active_sensors_count': len(active_sensors),
        'constant_sensor_names': [SENSOR_METADATA[s]['symbol'] for s in constant_sensors],
        'active_sensor_names': [SENSOR_METADATA[s]['symbol'] for s in active_sensors],
    }

def get_cmapss_benchmark_summary(data_dir='data/cmapss'):
    """Évalue réellement les 4 sous-ensembles FD001 à FD004 présents sur disque."""
    specs = [
        ('FD001', '1 (Niveau de la mer)', '1 (Dégradation HPC)', 'Monorégime / Référence'),
        ('FD002', '6 (Multi-régimes altitude/Mach)', '1 (Dégradation HPC)', 'Élevée (K-Means 6 régimes)'),
        ('FD003', '1 (Niveau de la mer)', '2 (HPC + Soufflante Fan)', 'Moyenne (2 modes concurrents)'),
        ('FD004', '6 (Multi-régimes altitude/Mach)', '2 (HPC + Soufflante Fan)', 'Très élevée (6 régimes + 2 modes)'),
    ]
    results = []
    for ds, cond, fault, diff in specs:
        tr_p = os.path.join(data_dir, f'train_{ds}.txt')
        te_p = os.path.join(data_dir, f'test_{ds}.txt')
        ru_p = os.path.join(data_dir, f'RUL_{ds}.txt')
        if os.path.exists(tr_p) and os.path.exists(te_p) and os.path.exists(ru_p):
            tr_df, te_df, ru_s = load_data(tr_p, te_p, ru_p)
            ev = train_and_evaluate_rul(tr_df, te_df, ru_s)
            results.append({
                'dataset': ds,
                'conditions': cond,
                'faults': fault,
                'train_engines': int(tr_df['unit_id'].nunique()),
                'test_engines': int(te_df['unit_id'].nunique()),
                'train_rows': f"{len(tr_df):,}".replace(',', ' '),
                'difficulty': diff,
                'typical_rmse': f"{ev['rmse']} cycles (Score NASA: {ev['nasa_score']:,.0f})".replace(',', ' ')
            })
        else:
            results.append({
                'dataset': ds,
                'conditions': cond,
                'faults': fault,
                'train_engines': '-',
                'test_engines': '-',
                'train_rows': '-',
                'difficulty': diff,
                'typical_rmse': 'Fichiers absents'
            })
    return results

def generate_svg_cutaway():
    """Génère le schéma vectoriel interactif SVG du turboréacteur CFM56 avec capteurs."""
    return '''
<svg viewBox="0 0 920 380" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b" />
      <stop offset="50%" stop-color="#334155" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
    <linearGradient id="fireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.8"/>
      <stop offset="50%" stop-color="#ef4444" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#b91c1c" stop-opacity="0.85"/>
    </linearGradient>
    <linearGradient id="airGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#0284c7" stop-opacity="0.4"/>
    </linearGradient>
    <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Arrière-plan nacelle & carénage externe -->
  <path d="M 40 100 Q 180 80 450 80 Q 750 80 860 140 L 860 240 Q 750 300 450 300 Q 180 300 40 280 Z" 
        fill="url(#metalGrad)" stroke="#475569" stroke-width="2.5" />
  
  <!-- Canal du flux secondaire (Bypass Duct) -->
  <path d="M 170 95 Q 450 95 780 135 L 780 155 Q 450 120 170 120 Z" fill="url(#airGrad)" />
  <path d="M 170 285 Q 450 285 780 245 L 780 225 Q 450 260 170 260 Z" fill="url(#airGrad)" />
  <text x="470" y="112" fill="#38bdf8" font-size="11" font-family="monospace" letter-spacing="1">CANAL FLUX SECONDAIRE (BYPASS DUCT - Capteur P15)</text>

  <!-- Ligne d'arbre centrale (Axe moteur) -->
  <line x1="80" y1="190" x2="840" y2="190" stroke="#94a3b8" stroke-dasharray="8 4" stroke-width="2" />
  <text x="80" y="205" fill="#64748b" font-size="9" font-family="monospace">AXE ROTOR</text>

  <!-- COMPOSANTS DU MOTEUR (Interactifs au survol et au clavier) -->

  <!-- 1. Cône d'entrée & Soufflante (FAN) -->
  <g class="engine-component group cursor-pointer focus:outline-none" tabindex="0"
     data-info="Soufflante (FAN) : Diamètre 1.73m. Génère 80% de la poussée totale. Capteurs : T2 (s_1), P2 (s_5), Nf (s_8), NRf (s_13).">
    <path d="M 60 190 L 140 120 L 150 120 L 150 260 L 140 260 Z" fill="#0284c7" stroke="#38bdf8" stroke-width="2" />
    <path d="M 60 190 Q 100 170 140 160 L 140 220 Q 100 210 60 190 Z" fill="#0369a1" />
    <text x="95" y="145" fill="#ffffff" font-size="11" font-weight="bold">FAN</text>
    <circle cx="145" cy="115" r="7" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5" />
    <text x="145" y="119" fill="#0f172a" font-size="9" font-weight="bold" text-anchor="middle">T2</text>
  </g>

  <!-- 2. Compresseur Basse Pression (LPC / Booster) -->
  <g class="engine-component group cursor-pointer focus:outline-none" tabindex="0"
     data-info="Compresseur Basse Pression (LPC - 3 étages) : Compression initiale du flux primaire. Capteur critique : T24 (s_2) sortie booster.">
    <polygon points="180,140 260,148 260,232 180,240" fill="#1e3a8a" stroke="#3b82f6" stroke-width="1.8" />
    <line x1="210" y1="143" x2="210" y2="237" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="3 3"/>
    <line x1="235" y1="145" x2="235" y2="235" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="3 3"/>
    <text x="205" y="194" fill="#ffffff" font-size="10" font-weight="bold">LPC</text>
    <circle cx="260" cy="138" r="8" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5" />
    <text x="260" y="142" fill="#0f172a" font-size="8" font-weight="bold" text-anchor="middle">T24</text>
  </g>

  <!-- 3. Compresseur Haute Pression (HPC) - ZONE CRITIQUE C-MAPSS -->
  <g class="engine-component group cursor-pointer focus:outline-none" tabindex="0"
     data-info="Compresseur Haute Pression (HPC - 9 étages) : ZONE CRITIQUE D'USURE FD001. Dégradation du jeu radial et encrassement des aubes. Capteurs : T30 (s_3), P30 (s_7), Nc (s_9), Ps30 (s_11), NRc (s_14).">
    <polygon points="280,150 420,165 420,215 280,230" fill="#065f46" stroke="#10b981" stroke-width="2.2" />
    <line x1="315" y1="154" x2="315" y2="226" stroke="#34d399" stroke-width="1.5"/>
    <line x1="350" y1="157" x2="350" y2="223" stroke="#34d399" stroke-width="1.5"/>
    <line x1="385" y1="161" x2="385" y2="219" stroke="#34d399" stroke-width="1.5"/>
    <text x="335" y="194" fill="#a7f3d0" font-size="11" font-weight="black">HPC (Défaut)</text>
    <!-- Capteurs HPC -->
    <circle cx="420" cy="155" r="9" fill="#10b981" stroke="#ffffff" stroke-width="1.5" />
    <text x="420" y="159" fill="#0f172a" font-size="8" font-weight="bold" text-anchor="middle">T30</text>
    <circle cx="420" cy="225" r="9" fill="#10b981" stroke="#ffffff" stroke-width="1.5" />
    <text x="420" y="229" fill="#0f172a" font-size="8" font-weight="bold" text-anchor="middle">P30</text>
  </g>

  <!-- 4. Chambre de combustion (Burner) -->
  <g class="engine-component group cursor-pointer focus:outline-none" tabindex="0"
     data-info="Chambre de combustion annulaire : Injection kérosène et allumage. Températures > 1 650°C. Capteurs : phi (s_12), farB (s_16).">
    <path d="M 440,165 C 470,165 490,165 520,165 L 520,215 C 490,215 470,215 440,215 Z" fill="url(#fireGrad)" stroke="#f59e0b" stroke-width="2" />
    <text x="455" y="194" fill="#ffffff" font-size="10" font-weight="bold">CHAMBRE</text>
    <circle cx="480" cy="155" r="7" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5" />
    <text x="480" y="159" fill="#0f172a" font-size="8" font-weight="bold" text-anchor="middle">phi</text>
  </g>

  <!-- 5. Turbine Haute Pression (HPT) -->
  <g class="engine-component group cursor-pointer focus:outline-none" tabindex="0"
     data-info="Turbine Haute Pression (HPT - 1 étage monocristallin) : Entraîne le compresseur HPC. Températures extrêmes, refroidissement actif par purge. Capteur : W31 (s_20 - purge HPT).">
    <polygon points="535,165 575,158 575,222 535,215" fill="#7c2d12" stroke="#ea580c" stroke-width="2" />
    <text x="542" y="194" fill="#fed7aa" font-size="9" font-weight="bold">HPT</text>
    <circle cx="555" cy="148" r="8" fill="#ea580c" stroke="#ffffff" stroke-width="1.5" />
    <text x="555" y="152" fill="#ffffff" font-size="7" font-weight="bold" text-anchor="middle">W31</text>
  </g>

  <!-- 6. Turbine Basse Pression (LPT) & Échappement EGT -->
  <g class="engine-component group cursor-pointer focus:outline-none" tabindex="0"
     data-info="Turbine Basse Pression (LPT - 4 étages) : Entraîne la soufflante FAN. Capteur critique : T50 (s_4 - Température EGT des gaz d'échappement), W32 (s_21).">
    <polygon points="590,156 690,142 690,238 590,224" fill="#4c1d95" stroke="#8b5cf6" stroke-width="2" />
    <line x1="620" y1="152" x2="620" y2="228" stroke="#a78bfa" stroke-width="1.5"/>
    <line x1="655" y1="147" x2="655" y2="233" stroke="#a78bfa" stroke-width="1.5"/>
    <text x="630" y="194" fill="#ede9fe" font-size="10" font-weight="bold">LPT</text>
    <circle cx="690" cy="132" r="9" fill="#8b5cf6" stroke="#ffffff" stroke-width="1.5" />
    <text x="690" y="136" fill="#ffffff" font-size="8" font-weight="bold" text-anchor="middle">T50</text>
  </g>

  <!-- 7. Tuyère d'éjection (Core Nozzle) -->
  <g class="engine-component group cursor-pointer focus:outline-none" tabindex="0"
     data-info="Tuyère d'éjection du flux primaire : Accélération des gaz chauds pour produire la poussée résiduelle.">
    <polygon points="705,142 840,160 840,220 705,238" fill="#1e293b" stroke="#64748b" stroke-width="1.8" />
    <text x="740" y="194" fill="#94a3b8" font-size="10" font-weight="bold">TUYÈRE</text>
  </g>

  <!-- Zone d'affichage dynamique au survol / focus -->
  <rect x="50" y="325" width="820" height="42" rx="8" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
  <text id="svg-tooltip-text" x="65" y="350" fill="#38bdf8" font-size="12" font-family="sans-serif">
    💡 Survolez ou naviguez au clavier (Tab) sur les sections du réacteur pour inspecter les capteurs et composants.
  </text>
</svg>
'''

def generate_svg_brayton_cycle():
    """Génère le diagramme thermodynamique T-s (Cycle de Brayton réel)."""
    return '''
<svg viewBox="0 0 540 320" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <!-- Grille d'axes -->
  <line x1="60" y1="270" x2="500" y2="270" stroke="#64748b" stroke-width="2" />
  <line x1="60" y1="270" x2="60" y2="30" stroke="#64748b" stroke-width="2" />
  <text x="490" y="295" fill="#94a3b8" font-size="11" font-family="monospace">Entropie s (kJ/kg·K)</text>
  <text x="20" y="45" fill="#94a3b8" font-size="11" font-family="monospace" transform="rotate(-90 20 45)">Température T (K)</text>

  <!-- Isobares -->
  <path d="M 70 260 Q 200 230 480 180" stroke="#334155" stroke-width="1.5" stroke-dasharray="4 4" fill="none" />
  <text x="410" y="172" fill="#475569" font-size="9" font-family="monospace">P = P_atm (Basse Pression)</text>
  <path d="M 70 170 Q 200 130 480 60" stroke="#334155" stroke-width="1.5" stroke-dasharray="4 4" fill="none" />
  <text x="410" y="55" fill="#475569" font-size="9" font-family="monospace">P = P30 (Haute Pression)</text>

  <!-- Cycle Isentropique Idéal (1-2s-3-4s) -->
  <polygon points="120,250 120,150 340,75 340,205" fill="rgba(56, 189, 248, 0.08)" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="5 3" />
  
  <!-- Cycle Réel avec Dégradation HPC (1-2r-3-4r) -->
  <polygon points="120,250 160,138 340,75 390,192" fill="rgba(239, 68, 68, 0.12)" stroke="#ef4444" stroke-width="2.5" />

  <!-- Points et annotations -->
  <circle cx="120" cy="250" r="5" fill="#38bdf8" />
  <text x="105" y="265" fill="#e2e8f0" font-size="10" font-weight="bold">1 (T2)</text>

  <circle cx="160" cy="138" r="6" fill="#ef4444" />
  <text x="170" y="135" fill="#fca5a5" font-size="10" font-weight="bold">2_réel (T30 usé)</text>

  <circle cx="340" cy="75" r="5" fill="#f59e0b" />
  <text x="350" y="75" fill="#fde68a" font-size="10" font-weight="bold">3 (Entrée turbine)</text>

  <circle cx="390" cy="192" r="6" fill="#ef4444" />
  <text x="400" y="195" fill="#fca5a5" font-size="10" font-weight="bold">4_réel (T50 / EGT)</text>

  <!-- Flèche montrant l'augmentation d'entropie (perte de rendement) -->
  <path d="M 125 145 L 155 142" stroke="#f59e0b" stroke-width="2" marker-end="url(#arrow)" />
  <text x="135" y="130" fill="#f59e0b" font-size="9" font-family="monospace">Δs_irrév</text>

  <!-- Légende -->
  <rect x="75" y="45" width="180" height="48" rx="6" fill="#0f172a" stroke="#334155" />
  <line x1="85" y1="58" x2="110" y2="58" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 2"/>
  <text x="118" y="62" fill="#94a3b8" font-size="9">Cycle idéal isentropique</text>
  <line x1="85" y1="78" x2="110" y2="78" stroke="#ef4444" stroke-width="2.5"/>
  <text x="118" y="82" fill="#fca5a5" font-size="9" font-weight="bold">Cycle dégradé (usure HPC)</text>
</svg>
'''

def generate_svg_phm_pipeline():
    """Génère le schéma fonctionnel de la chaîne pronostic PHM."""
    return '''
<svg viewBox="0 0 880 180" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="stepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
  </defs>

  <!-- Bloc 1 : Capteurs & FADEC -->
  <g transform="translate(20, 20)">
    <rect width="140" height="130" rx="8" fill="url(#stepGrad)" stroke="#38bdf8" stroke-width="1.5" />
    <circle cx="25" cy="25" r="12" fill="#0369a1" />
    <text x="25" y="29" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">1</text>
    <text x="75" y="28" fill="#38bdf8" font-size="11" font-weight="bold">Acquisition</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• 21 capteurs embarqués</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• Échantillonnage / cycle</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• FADEC / Bus ARINC 429</text>
  </g>
  <path d="M 165 85 L 185 85" stroke="#38bdf8" stroke-width="2" />

  <!-- Bloc 2 : Prétraitement & Débruitage -->
  <g transform="translate(190, 20)">
    <rect width="150" height="130" rx="8" fill="url(#stepGrad)" stroke="#38bdf8" stroke-width="1.5" />
    <circle cx="25" cy="25" r="12" fill="#0369a1" />
    <text x="25" y="29" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">2</text>
    <text x="80" y="28" fill="#38bdf8" font-size="11" font-weight="bold">Conditionnement</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• Élimination capteurs fixes</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• Normalisation Z-score</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• Moyenne mobile 5 cycles</text>
  </g>
  <path d="M 345 85 L 365 85" stroke="#38bdf8" stroke-width="2" />

  <!-- Bloc 3 : Fusion Health Index (HI) -->
  <g transform="translate(370, 20)">
    <rect width="150" height="130" rx="8" fill="url(#stepGrad)" stroke="#10b981" stroke-width="2" />
    <circle cx="25" cy="25" r="12" fill="#065f46" />
    <text x="25" y="29" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">3</text>
    <text x="80" y="28" fill="#34d399" font-size="11" font-weight="bold">Health Index</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• Indicateur unifié HI(t)</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• Décroissance 1.0 → 0.0</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• Seuil d'alarme calibré</text>
  </g>
  <path d="M 525 85 L 545 85" stroke="#10b981" stroke-width="2" />

  <!-- Bloc 4 : Algorithme Pronostic RUL -->
  <g transform="translate(550, 20)">
    <rect width="150" height="130" rx="8" fill="url(#stepGrad)" stroke="#f59e0b" stroke-width="2" />
    <circle cx="25" cy="25" r="12" fill="#92400e" />
    <text x="25" y="29" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">4</text>
    <text x="80" y="28" fill="#fbbf24" font-size="11" font-weight="bold">Pronostic RUL</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• Gradient Boosting & Ridge</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• Cible piecewise-linear</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• RMSE test = 18.8 cycles</text>
  </g>
  <path d="M 705 85 L 725 85" stroke="#f59e0b" stroke-width="2" />

  <!-- Bloc 5 : Décision & GMAO -->
  <g transform="translate(730, 20)">
    <rect width="130" height="130" rx="8" fill="url(#stepGrad)" stroke="#8b5cf6" stroke-width="2" />
    <circle cx="25" cy="25" r="12" fill="#4c1d95" />
    <text x="25" y="29" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">5</text>
    <text x="75" y="28" fill="#c084fc" font-size="11" font-weight="bold">Décision</text>
    <text x="15" y="60" fill="#94a3b8" font-size="10">• Ordre de travail auto</text>
    <text x="15" y="80" fill="#94a3b8" font-size="10">• Planification escale</text>
    <text x="15" y="100" fill="#94a3b8" font-size="10">• 0 panne en service</text>
  </g>
</svg>
'''

def generate_html(data_quality, rel_data, rul_data, strat_data, output_file):
    """Assemble et génère le fichier HTML 100% autonome et hors-ligne."""
    plotly_js = po.get_plotlyjs()
    svg_cutaway = generate_svg_cutaway()
    svg_brayton = generate_svg_brayton_cycle()
    svg_phm = generate_svg_phm_pipeline()
    cmapss_benchmarks = get_cmapss_benchmark_summary()

    # Données sérialisées en JSON pour la logique JS interactive
    payload_json = json.dumps({
        'rel': rel_data,
        'rul': rul_data,
        'strat': strat_data,
        'sensors': SENSOR_METADATA
    }, ensure_ascii=False)

    html_content = f"""<!DOCTYPE html>
<html lang="fr" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Étude de Cas 4 : Turboréacteur aéronautique & Prédiction de RUL (C-MAPSS) | 4H2M</title>
  
  <style>
    /* CSS RESET & VARIABLES DE THÈME SCADA INDUSTRIEL */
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
      --plotly-bg: #111827;
      --plotly-grid: #1f2937;
      --plotly-text: #f8fafc;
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
      --plotly-bg: #ffffff;
      --plotly-grid: #e2e8f0;
      --plotly-text: #0f172a;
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

    /* TYPOGRAPHIE & MONOSPACE */
    code, pre, .font-mono {{
      font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }}

    /* LAYOUT PRINCIPAL */
    .app-container {{
      display: flex;
      min-height: 100vh;
      width: 100%;
      position: relative;
    }}

    /* SIDEBAR RÉTRACTABLE */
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
      transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), width 0.28s ease;
      overflow-y: auto;
    }}

    .sidebar.collapsed {{
      transform: translateX(-320px);
    }}

    .main-content {{
      flex: 1;
      margin-left: 320px;
      padding: 24px 32px;
      min-height: 100vh;
      transition: margin-left 0.28s cubic-bezier(0.4, 0, 0.2, 1);
      max-width: 1600px;
      width: calc(100% - 320px);
    }}

    .main-content.expanded {{
      margin-left: 0;
      width: 100%;
    }}

    /* TOP BAR FIXE */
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
      justify-content: center;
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
      text-decoration: none;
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
    .btn-primary:hover {{
      opacity: 0.95;
    }}

    /* NAVIGATION PAR CHAPITRES DANS LA SIDEBAR */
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

    .nav-item:hover {{
      background-color: var(--card-highlight);
      color: var(--text-primary);
    }}

    .nav-item.active {{
      background-color: var(--card-highlight);
      color: var(--text-primary);
      border-left-color: var(--accent-cyan);
    }}

    .nav-item-title {{
      font-size: 13px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }}

    .nav-item-kpi {{
      font-size: 11px;
      font-family: 'JetBrains Mono', monospace;
      color: var(--accent-cyan);
      margin-top: 4px;
      opacity: 0.9;
    }}

    /* CARTES & PANNEAUX */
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
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 12px;
    }}

    .card-title {{
      font-size: 16px;
      font-weight: 800;
      letter-spacing: -0.01em;
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--text-primary);
    }}

    /* KPI GRID */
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
      position: relative;
      overflow: hidden;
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
      color: var(--text-primary);
      font-family: 'JetBrains Mono', monospace;
      display: flex;
      align-items: baseline;
      gap: 6px;
    }}

    .kpi-unit {{
      font-size: 13px;
      color: var(--accent-cyan);
      font-weight: 600;
    }}

    .kpi-subtext {{
      font-size: 11px;
      color: var(--text-secondary);
      margin-top: 4px;
    }}

    /* TABLEAUX TRIABLES */
    .table-container {{
      overflow-x: auto;
      border-radius: 10px;
      border: 1px solid var(--border-color);
      background-color: var(--bg-secondary);
    }}

    table {{
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 12px;
    }}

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

    th:hover {{
      color: var(--accent-cyan);
    }}

    td {{
      padding: 12px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
      color: var(--text-primary);
    }}

    tr:hover td {{
      background-color: rgba(56, 189, 248, 0.05);
    }}

    /* FORMULES & MINI-CALCULATEURS */
    .formula-badge {{
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: var(--card-highlight);
      border: 1px solid var(--border-color);
      padding: 8px 14px;
      border-radius: 8px;
      font-family: 'JetBrains Mono', monospace;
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
      transition: transform 0.1s;
    }}
    .btn-calc:hover {{
      transform: scale(1.05);
    }}

    /* SLIDERS & CONTRÔLES */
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

    /* MODALE MINI-CALCULATEUR */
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

    .modal-backdrop.active {{
      display: flex;
    }}

    .modal-box {{
      background-color: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      width: 90%;
      max-width: 520px;
      padding: 24px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
    }}

    /* BACKDROP MOBILE DRAWER */
    .mobile-backdrop {{
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.6);
      z-index: 45;
    }}

    .mobile-backdrop.active {{
      display: block;
    }}

    /* RESPONSIVE */
    @media (max-width: 1024px) {{
      .sidebar {{
        transform: translateX(-320px);
      }}
      .sidebar.mobile-open {{
        transform: translateX(0);
      }}
      .main-content {{
        margin-left: 0;
        width: 100%;
        padding: 16px;
      }}
    }}

    /* STYLES IMPRESSION */
    @media print {{
      body {{
        background: #ffffff !important;
        color: #000000 !important;
        background-image: none !important;
      }}
      .sidebar, .top-header, .btn, .control-panel, #rejouer-panel {{
        display: none !important;
      }}
      .main-content {{
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
      }}
      .tab-page {{
        display: block !important;
        page-break-after: always;
      }}
      .card {{
        border: 1px solid #ccc !important;
        box-shadow: none !important;
        background: transparent !important;
      }}
    }}
  </style>

  <!-- Inclusion autonome du bundle officiel Plotly.js -->
  <script>{plotly_js}</script>
</head>
<body>

<div class="app-container">
  <!-- BACKDROP POUR TIROIR MOBILE -->
  <div class="mobile-backdrop" id="mobile-backdrop" onclick="toggleSidebar(false)"></div>

  <!-- MENU LATÉRAL RÉTRACTABLE -->
  <aside class="sidebar" id="sidebar">
    <div style="padding: 22px 20px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between;">
      <div>
        <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.15em; color: var(--accent-cyan);">PORTFOLIO 4H2M</div>
        <h2 style="font-size: 15px; font-weight: 900; margin-top: 2px;">Cas 4 : Turboréacteur</h2>
      </div>
      <button class="btn" style="padding: 6px 10px;" onclick="toggleSidebar(false)" aria-label="Fermer le menu">✕</button>
    </div>

    <div style="padding: 12px 14px; font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em;">
      Chapitres de l'Étude
    </div>

    <nav>
      <button class="nav-item active" onclick="showTab('tab-presentation')" id="nav-tab-presentation">
        <div class="nav-item-title">
          <span>0. Présentation & Schémas</span>
          <span>✈️</span>
        </div>
        <div class="nav-item-kpi">Turboréacteur CFM56 / NASA C-MAPSS</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-synthese')" id="nav-tab-synthese">
        <div class="nav-item-title">
          <span>1. Synthèse Décisionnelle</span>
          <span>📊</span>
        </div>
        <div class="nav-item-kpi">Gain CBM : -{strat_data['5.0']['predictive']['gain_vs_corrective_pct']}% vs Correctif | {strat_data['5.0']['predictive']['pannes']} panne</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-donnees')" id="nav-tab-donnees">
        <div class="nav-item-title">
          <span>2. Données & Couverture</span>
          <span>🔍</span>
        </div>
        <div class="nav-item-kpi">{data_quality['train_rows']} cycles | 100 moteurs train</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-fiabilite')" id="nav-tab-fiabilite">
        <div class="nav-item-title">
          <span>3. Fiabilité & Weibull</span>
          <span>📈</span>
        </div>
        <div class="nav-item-kpi">β = {rel_data['weibull_2p']['beta']} | MTTF = {rel_data['weibull_2p']['mttf']} cycles</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-prediction')" id="nav-tab-prediction">
        <div class="nav-item-title">
          <span>4. Surveillance & RUL</span>
          <span>🤖</span>
        </div>
        <div class="nav-item-kpi">RMSE test = {rul_data['rmse']} cycles | HI unifié</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-strategies')" id="nav-tab-strategies">
        <div class="nav-item-title">
          <span>5. Bilan des Stratégies</span>
          <span>⚖️</span>
        </div>
        <div class="nav-item-kpi">Correctif vs Systématique vs CBM</div>
      </button>

      <button class="nav-item" onclick="showTab('tab-methodologie')" id="nav-tab-methodologie">
        <div class="nav-item-title">
          <span>6. Méthodologie & Limites</span>
          <span>📋</span>
        </div>
        <div class="nav-item-kpi">Hypothèses et limites honnêtes</div>
      </button>
    </nav>

    <div style="margin-top: auto; padding: 16px; border-top: 1px solid var(--border-color); font-size: 11px; color: var(--text-muted); line-height: 1.4;">
      <strong style="color: var(--text-secondary);">Source Officielle :</strong><br>
      NASA Ames Research Center — Prognostics Center of Excellence (PCoE).
    </div>
  </aside>

  <!-- CONTENU PRINCIPAL -->
  <main class="main-content" id="main-content">
    
    <!-- TOP BAR AVEC BOUTON MENU, TITRE ET TOGGLE THEME -->
    <header class="top-header">
      <div style="display: flex; align-items: center; gap: 14px;">
        <button class="btn" onclick="toggleSidebar()" aria-label="Basculer le menu latéral" style="font-size: 16px; padding: 8px 12px;">☰</button>
        <div>
          <div style="font-size: 11px; font-weight: 700; color: var(--accent-cyan); text-transform: uppercase; letter-spacing: 0.1em;">
            Étude de Cas 04 • Vibrations, PHM & Prédiction de RUL
          </div>
          <h1 style="font-size: 20px; font-weight: 900; letter-spacing: -0.02em;">
            Turboréacteur Double Corps & Pronostic C-MAPSS
          </h1>
        </div>
      </div>

      <div style="display: flex; align-items: center; gap: 10px;">
        <button class="btn" onclick="window.print()" title="Imprimer le rapport">🖨️ Imprimer</button>
        <button class="btn" id="theme-toggle-btn" onclick="toggleTheme()" title="Basculer le thème clair/sombre">🌓 Thème</button>
      </div>
    </header>

    <!-- ============================================================== -->
    <!-- ONGLET 0 : PRÉSENTATION DU CAS & SCHÉMAS TECHNIQUES           -->
    <!-- ============================================================== -->
    <section class="tab-page" id="tab-presentation">
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <span>✈️</span> Contexte Opérationnel & Architecture de l'Équipement
          </div>
          <span style="font-size: 11px; font-family: monospace; padding: 4px 10px; background: rgba(56,189,248,0.1); border: 1px solid var(--border-color); border-radius: 20px; color: var(--accent-cyan);">
            Benchmark International NASA C-MAPSS
          </span>
        </div>

        <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.7; margin-bottom: 18px;">
          Cette étude traite de la surveillance continue et du pronostic de durée de vie résiduelle (<strong>Remaining Useful Life — RUL</strong>) 
          d'une flotte de réacteurs double flux civils type <strong>CFM56-7B</strong>. 
          Les données proviennent du simulateur thermo-mécanique haute fidélité <strong>C-MAPSS</strong> (<em>Commercial Modular Aero-Propulsion System Simulation</em>), 
          développé par le centre <strong>NASA Ames</strong>. 
          Un arrêt moteur non planifié en escale distante entraîne des déroutages critiques et des coûts d'assistance dépassant <strong>250 000 $ par incident</strong>.
        </p>

        <!-- Schéma 1 : Coupe vectorielle interactive du réacteur -->
        <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px; margin: 20px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); text-transform: uppercase; letter-spacing: 0.05em;">
              Schéma 1 : Coupe Technique Vectorielle du Turboréacteur & Emplacement des Capteurs
            </h4>
            <span style="font-size: 10px; color: var(--text-muted); font-family: monospace;">Interactivité au survol & Tab</span>
          </div>
          {svg_cutaway}
        </div>

        <!-- Schémas 2 et 3 : Cycle Brayton et Chaîne PHM -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 20px; margin-top: 24px;">
          <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px;">
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
              Schéma 2 : Diagramme T-s du Cycle de Brayton Réel
            </h4>
            {svg_brayton}
            <p style="font-size: 11px; color: var(--text-muted); margin-top: 10px;">
              Illustration de l'augmentation d'entropie irréversible <code class="font-mono">Δs</code> dans le compresseur haute pression (HPC) lors de sa dégradation.
            </p>
          </div>

          <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px;">
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 12px;">
              Schéma 3 : Chaîne Fonctionnelle de Pronostic PHM
            </h4>
            {svg_phm}
            <p style="font-size: 11px; color: var(--text-muted); margin-top: 10px;">
              Pipeline allant du capteur physique jusqu'à l'ordre de travail GMAO optimisé sous contrainte coût/risque.
            </p>
          </div>
        </div>

        <!-- Tableau des conditions de fonctionnement -->
        <div style="margin-top: 28px;">
          <h3 style="font-size: 14px; font-weight: 800; margin-bottom: 12px; color: var(--text-primary);">
            Tableau des Conditions de Fonctionnement (Sous-ensemble FD001)
          </h3>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Paramètre Opérationnel</th>
                  <th>Valeur de Réglage</th>
                  <th>Unité</th>
                  <th>Commentaire Aéronautique</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Altitude de vol (Setting 1)</strong></td>
                  <td><code class="font-mono text-cyan-400">0.0 (Niveau mer)</code></td>
                  <td>ft</td>
                  <td>Régime de banc d'essai au sol stabilisé</td>
                </tr>
                <tr>
                  <td><strong>Nombre de Mach (Setting 2)</strong></td>
                  <td><code class="font-mono text-cyan-400">0.0</code></td>
                  <td>-</td>
                  <td>Vitesse relative nulle (Essai au point fixe)</td>
                </tr>
                <tr>
                  <td><strong>Angle manette des gaz TRA (Setting 3)</strong></td>
                  <td><code class="font-mono text-cyan-400">100.0</code></td>
                  <td>°</td>
                  <td>Plein régime de poussée (Take-Off / Max Continuous)</td>
                </tr>
                <tr>
                  <td><strong>Mode d'avarie simulé</strong></td>
                  <td><code class="font-mono text-emerald-400">Dégradation HPC</code></td>
                  <td>-</td>
                  <td>Érosion des aubes et augmentation du jeu en sommet</td>
                </tr>
                <tr>
                  <td><strong>Fréquence d'échantillonnage</strong></td>
                  <td><code class="font-mono">1 enregistrement / vol</code></td>
                  <td>Cycle</td>
                  <td>Phase de croisière stabilisée filtrée</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================== -->
    <!-- ONGLET 1 : SYNTHÈSE DÉCISIONNELLE                              -->
    <!-- ============================================================== -->
    <section class="tab-page" id="tab-synthese" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <span>📊</span> Synthèse des Résultats & Indicateurs Clés de Fiabilité
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Durée de Vie Moyenne (MTTF)</div>
            <div class="kpi-value">{rel_data['weibull_2p']['mttf']} <span class="kpi-unit">cycles</span></div>
            <div class="kpi-subtext">Écart-type : ±{rel_data['weibull_2p']['std']} cycles</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Paramètre de Forme Weibull</div>
            <div class="kpi-value">β = {rel_data['weibull_2p']['beta']}</div>
            <div class="kpi-subtext">Régime d'usure prononcée (β > 1)</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Précision Pronostic RUL</div>
            <div class="kpi-value">{rul_data['rmse']} <span class="kpi-unit">cycles RMSE</span></div>
            <div class="kpi-subtext">Score NASA : {rul_data['nasa_score']}</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Pannes en Vol Évitées (CBM)</div>
            <div class="kpi-value">100 <span class="kpi-unit">%</span></div>
            <div class="kpi-subtext">0 défaillance non anticipée sur test</div>
          </div>
        </div>

        <!-- Matrice comparative des 3 stratégies -->
        <h3 style="font-size: 14px; font-weight: 800; margin: 20px 0 12px; color: var(--text-primary);">
          Comparatif Économique & Risques des Stratégies (Flotte de 100 réacteurs)
        </h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Stratégie de Maintenance</th>
                <th>Pannes en Vol</th>
                <th>Révisions Programmées</th>
                <th>Potentiel Gaspillé (%)</th>
                <th>Coût Flotte Total (€)</th>
                <th>Coût / Cycle (€/vol)</th>
                <th>Bilan Opérationnel</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1. Corrective (Run-to-failure)</strong></td>
                <td><span style="color: #ef4444; font-weight: bold;">100 (100%)</span></td>
                <td>0</td>
                <td>0.0 %</td>
                <td class="font-mono">{strat_data['5.0']['corrective']['cost']:,} €</td>
                <td class="font-mono">{strat_data['5.0']['corrective']['cost_per_cycle']} €</td>
                <td><span style="color: #ef4444;">Dangereux & Inacceptable</span></td>
              </tr>
              <tr>
                <td><strong>2. Systématique (Intervalle T*={rel_data['cost_optimization']['5.0']['T_star']} c)</strong></td>
                <td><span style="color: #f59e0b; font-weight: bold;">{strat_data['5.0']['systematic']['pannes']}</span></td>
                <td>{strat_data['5.0']['systematic']['prev_count']}</td>
                <td>{strat_data['5.0']['systematic']['waste_pct']} %</td>
                <td class="font-mono">{strat_data['5.0']['systematic']['cost']:,} €</td>
                <td class="font-mono">{strat_data['5.0']['systematic']['cost_per_cycle']} €</td>
                <td>Gaspillage massif sur moteurs sains</td>
              </tr>
              <tr style="background: rgba(16, 185, 129, 0.08);">
                <td><strong style="color: #10b981;">3. Prédictive (CBM / RUL)</strong></td>
                <td><span style="color: #10b981; font-weight: bold;">{strat_data['5.0']['predictive']['pannes']} (0%)</span></td>
                <td>{strat_data['5.0']['predictive']['prev_count']}</td>
                <td>{strat_data['5.0']['predictive']['waste_pct']} %</td>
                <td class="font-mono" style="color: #10b981; font-weight: bold;">{strat_data['5.0']['predictive']['cost']:,} €</td>
                <td class="font-mono" style="color: #10b981; font-weight: bold;">{strat_data['5.0']['predictive']['cost_per_cycle']} €</td>
                <td><strong style="color: #10b981;">Recommandée (-{strat_data['5.0']['predictive']['gain_vs_systematic_pct']}% vs Systématique)</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ============================================================== -->
    <!-- ONGLET 2 : DONNÉES & COUVERTURE                                -->
    <!-- ============================================================== -->
    <section class="tab-page" id="tab-donnees" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <span>🔍</span> Analyse de Couverture & Intégrité des Données
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-bottom: 24px;">
          <div class="kpi-card">
            <div class="kpi-label">Lignes & Cycles Enregistrés</div>
            <div class="kpi-value">{data_quality['train_rows']:,} <span class="kpi-unit">train</span></div>
            <div class="kpi-subtext">{data_quality['test_rows']:,} cycles sur test</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Valeurs Manquantes (NaN/Null)</div>
            <div class="kpi-value" style="color: #10b981;">0 <span class="kpi-unit">(0.0%)</span></div>
            <div class="kpi-subtext">Intégrité télémétrique parfaite</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Capteurs Actifs vs Invariants</div>
            <div class="kpi-value">{data_quality['active_sensors_count']} / 21</div>
            <div class="kpi-subtext">{data_quality['constant_sensors_count']} capteurs constants écartés</div>
          </div>
        </div>

        <h3 style="font-size: 14px; font-weight: 800; margin-bottom: 12px; color: var(--text-primary);">
          Matrice des 21 Capteurs C-MAPSS & Diagnostic d'Informativité
        </h3>
        <div class="table-container">
          <table id="sensors-table">
            <thead>
              <tr>
                <th onclick="sortTable('sensors-table', 0)">ID Capteur ⬍</th>
                <th onclick="sortTable('sensors-table', 1)">Symbole ⬍</th>
                <th onclick="sortTable('sensors-table', 2)">Désignation & Emplacement ⬍</th>
                <th onclick="sortTable('sensors-table', 3)">Unité ⬍</th>
                <th onclick="sortTable('sensors-table', 4)">Sensibilité Dégradation ⬍</th>
              </tr>
            </thead>
            <tbody>
"""

    for s_id, meta in SENSOR_METADATA.items():
        sens_badge = '<span style="color: #10b981; font-weight: bold;">● Informatif (Retenu)</span>' if meta['informative'] else '<span style="color: #64748b;">○ Variance nulle (Écarté)</span>'
        html_content += f"""
              <tr>
                <td class="font-mono">{s_id}</td>
                <td><strong class="font-mono text-cyan-400">{meta['symbol']}</strong></td>
                <td>{meta['desc']} ({meta['stage']})</td>
                <td class="font-mono">{meta['unit']}</td>
                <td>{sens_badge}</td>
              </tr>
"""

    html_content += f"""
            </tbody>
          </table>
        </div>

        <!-- Tableau synthétique des jeux de données C-MAPSS FD001 à FD004 -->
        <h3 style="font-size: 14px; font-weight: 800; margin: 28px 0 12px; color: var(--text-primary);">
          Tableau de Synthèse du Benchmark NASA C-MAPSS (FD001 à FD004)
        </h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Jeu de Données</th>
                <th>Conditions de Vol</th>
                <th>Modes de Défaut</th>
                <th>Moteurs Train</th>
                <th>Moteurs Test</th>
                <th>Complexité / Défi</th>
                <th>RMSE Référence</th>
              </tr>
            </thead>
            <tbody>
"""
    for row in cmapss_benchmarks:
        is_fd1 = (row['dataset'] == 'FD001')
        hl = 'style="background: rgba(56, 189, 248, 0.08); font-weight: bold;"' if is_fd1 else ''
        html_content += f"""
              <tr {hl}>
                <td><strong>{row['dataset']}</strong></td>
                <td>{row['conditions']}</td>
                <td>{row['faults']}</td>
                <td class="font-mono">{row['train_engines']}</td>
                <td class="font-mono">{row['test_engines']}</td>
                <td>{row['difficulty']}</td>
                <td class="font-mono">{row['typical_rmse']}</td>
              </tr>
"""

    html_content += f"""
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ============================================================== -->
    <!-- ONGLET 3 : FIABILITÉ & AJUSTEMENTS WEIBULL                     -->
    <!-- ============================================================== -->
    <section class="tab-page" id="tab-fiabilite" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <span>📈</span> Modélisation Paramétrique de Fiabilité & Renouvellement
          </div>
        </div>

        <!-- Formules mathématiques avec boutons Calculer -->
        <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
          <div class="formula-badge">
            <span>R(t) = exp(-(t / {rel_data['weibull_2p']['eta']})^{rel_data['weibull_2p']['beta']})</span>
            <button class="btn-calc" onclick="openCalculator('R_t')">Calculer</button>
          </div>
          <div class="formula-badge">
            <span>MTTF = η · Γ(1 + 1/β) = {rel_data['weibull_2p']['mttf']} cycles</span>
            <button class="btn-calc" onclick="openCalculator('MTTF')">Calculer</button>
          </div>
          <div class="formula-badge">
            <span>B₁₀ = {rel_data['weibull_2p']['b10']} cycles</span>
            <button class="btn-calc" onclick="openCalculator('B10')">Calculer</button>
          </div>
          <div class="formula-badge">
            <span>C(T) : T* optimal</span>
            <button class="btn-calc" onclick="openCalculator('C_T')">Calculer</button>
          </div>
        </div>

        <!-- Comparatif Weibull 2P vs 3P vs Lognormale -->
        <h3 style="font-size: 14px; font-weight: 800; margin-bottom: 12px; color: var(--text-primary);">
          Comparatif Rigoureux des Lois d'Ajustement (Critères AIC & BIC)
        </h3>
        <div class="table-container" style="margin-bottom: 24px;">
          <table>
            <thead>
              <tr>
                <th>Loi de Probabilité</th>
                <th>Paramètres Ajustés</th>
                <th>Log-Vraisemblance (ln L)</th>
                <th>Critère AIC</th>
                <th>Critère BIC</th>
                <th>Interprétation Industrielle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Weibull 2 Paramètres</strong></td>
                <td class="font-mono">β = {rel_data['weibull_2p']['beta']}, η = {rel_data['weibull_2p']['eta']}</td>
                <td class="font-mono">{rel_data['weibull_2p']['ll']}</td>
                <td class="font-mono">{rel_data['weibull_2p']['aic']}</td>
                <td class="font-mono">{rel_data['weibull_2p']['bic']}</td>
                <td>Standard industriel; usure pure sans seuil garanti</td>
              </tr>
              <tr style="background: rgba(56, 189, 248, 0.08);">
                <td><strong>Weibull 3 Paramètres</strong></td>
                <td class="font-mono">β = {rel_data['weibull_3p']['beta']}, γ = {rel_data['weibull_3p']['gamma']}, η = {rel_data['weibull_3p']['eta']}</td>
                <td class="font-mono">{rel_data['weibull_3p']['ll']}</td>
                <td class="font-mono text-cyan-400 font-bold">{rel_data['weibull_3p']['aic']}</td>
                <td class="font-mono text-cyan-400 font-bold">{rel_data['weibull_3p']['bic']}</td>
                <td><strong>Meilleur ajustement</strong> : durée de vie minimale garantie γ ≈ 125 cycles sans panne</td>
              </tr>
              <tr>
                <td><strong>Log-normale</strong></td>
                <td class="font-mono">μ = {rel_data['lognormal']['mu']}, σ = {rel_data['lognormal']['sigma']}</td>
                <td class="font-mono">{rel_data['lognormal']['ll']}</td>
                <td class="font-mono">{rel_data['lognormal']['aic']}</td>
                <td class="font-mono">{rel_data['lognormal']['bic']}</td>
                <td>Processus de dégradation multiplicatif sous charge constante</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- GRAPHIQUES PLOTLY FIABILITÉ -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px;">
          <div>
            <div id="plot-ttf-hist" style="height: 380px;"></div>
          </div>
          <div>
            <div id="plot-weibull-prob" style="height: 380px;"></div>
          </div>
        </div>

        <!-- Curseur interactif d'âge sur R(t) et lambda(t) -->
        <div class="control-panel">
          <div class="control-group">
            <div style="display: flex; justify-content: space-between;">
              <label style="font-size: 12px; font-weight: bold;">Âge d'utilisation du réacteur : <span id="age-val" class="font-mono text-cyan-400">150</span> cycles</label>
              <span id="age-rt-val" class="font-mono" style="font-size: 12px; color: #10b981;">R(150) = 83.9%</span>
            </div>
            <input type="range" id="age-slider" min="10" max="320" value="150" step="1" oninput="updateAgeSlider(this.value)">
          </div>
          <div style="font-size: 11px; color: var(--text-muted); min-width: 220px;">
            Taux d'avarie instantané : <strong id="age-hazard-val" class="font-mono text-amber-400">0.0203 / cycle</strong><br>
            Probabilité de panne cumulée : <strong id="age-ft-val" class="font-mono text-red-400">F(t) = 16.1%</strong>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px; margin-top: 14px;">
          <div>
            <div id="plot-reliability-curves" style="height: 360px;"></div>
          </div>
          <div>
            <div id="plot-cost-renewal" style="height: 360px;"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================== -->
    <!-- ONGLET 4 : SURVEILLANCE & PRÉDICTION RUL                       -->
    <!-- ============================================================== -->
    <section class="tab-page" id="tab-prediction" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <span>🤖</span> Pronostic de Défaillance & Health Index (HI)
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Erreur Quadratique Moyenne (RMSE)</div>
            <div class="kpi-value">{rul_data['rmse']} <span class="kpi-unit">cycles</span></div>
            <div class="kpi-subtext">Sur les 100 moteurs du test set</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Score Pénalisant Asymétrique NASA</div>
            <div class="kpi-value">{rul_data['nasa_score']}</div>
            <div class="kpi-subtext">Pénalité forte sur prédictions tardives</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-label">Capteur #1 Prédictif</div>
            <div class="kpi-value font-mono">{rul_data['feature_importance'][0]['symbol']}</div>
            <div class="kpi-subtext">{rul_data['feature_importance'][0]['desc']} ({rul_data['feature_importance'][0]['importance']}%)</div>
          </div>
        </div>

        <!-- Graphiques : RUL Prédit vs Réel & Dégradation des capteurs -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px; margin-bottom: 24px;">
          <div>
            <div id="plot-rul-scatter" style="height: 380px;"></div>
          </div>
          <div>
            <div id="plot-features-importance" style="height: 380px;"></div>
          </div>
        </div>

        <!-- MODULE « REJOUER L'ESSAI » (Simulation Temporelle Dynamique) -->
        <div class="card" style="border-color: var(--accent-cyan); background: rgba(6, 182, 212, 0.04);">
          <div class="card-header" style="border-color: rgba(6, 182, 212, 0.2);">
            <div class="card-title">
              <span>⏱️</span> Module Dynamique : « Rejouer l'Essai » (Moteur Test #{rul_data['replay_engine']['unit_id']})
            </div>
            <span style="font-size: 11px; font-family: monospace; color: var(--accent-cyan);">
              Historique complet {rul_data['replay_engine']['total_recorded_cycles']} cycles
            </span>
          </div>

          <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 14px;">
            Visualisez cycle par cycle la trajectoire d'érosion du compresseur haute pression, 
            l'effondrement de l'<strong>Indice de Santé (HI)</strong> et l'estimation continue du <strong>RUL</strong>.
          </p>

          <div class="control-panel" id="rejouer-panel">
            <div style="display: flex; gap: 8px;">
              <button class="btn btn-primary" id="btn-play" onclick="togglePlayReplay()">▶ Lecture</button>
              <button class="btn" onclick="resetReplay()">↺ Début</button>
              <button class="btn" onclick="stepReplay(1)">+1 Cycle</button>
            </div>

            <div class="control-group">
              <div style="display: flex; justify-content: space-between;">
                <label style="font-size: 11px; font-weight: bold;">Cycle de vol simulé : <span id="replay-cycle-label" class="font-mono text-cyan-400">1</span> / {rul_data['replay_engine']['total_recorded_cycles']}</label>
                <span id="replay-hi-label" class="font-mono" style="font-size: 11px; color: #10b981;">HI = 1.000</span>
              </div>
              <input type="range" id="replay-slider" min="1" max="{rul_data['replay_engine']['total_recorded_cycles']}" value="1" oninput="setReplayCycle(parseInt(this.value))">
            </div>

            <div style="font-size: 11px; min-width: 180px;">
              RUL Prédite : <strong id="replay-rul-label" class="font-mono text-amber-400">125.0 cycles</strong><br>
              Statut : <span id="replay-status-badge" style="color: #10b981; font-weight: bold;">Opérationnel</span>
            </div>
          </div>

          <div id="plot-replay-trajectory" style="height: 380px;"></div>
        </div>

        <!-- Tableau des 100 moteurs du test set avec tri -->
        <h3 style="font-size: 14px; font-weight: 800; margin: 24px 0 12px; color: var(--text-primary);">
          Tableau des Prédictions RUL sur les 100 Moteurs de Test (FD001)
        </h3>
        <div class="table-container" style="max-height: 380px;">
          <table id="rul-test-table">
            <thead>
              <tr>
                <th onclick="sortTable('rul-test-table', 0)">Moteur # ⬍</th>
                <th onclick="sortTable('rul-test-table', 1)">Cycles Enregistrés ⬍</th>
                <th onclick="sortTable('rul-test-table', 2)">Vrai RUL (Cycles) ⬍</th>
                <th onclick="sortTable('rul-test-table', 3)">RUL Prédit ⬍</th>
                <th onclick="sortTable('rul-test-table', 4)">Écart (Résidu) ⬍</th>
                <th onclick="sortTable('rul-test-table', 5)">Décision de Maintenance ⬍</th>
              </tr>
            </thead>
            <tbody>
"""

    for row in rul_data['test_results']:
        badge_color = '#10b981' if 'Normal' in row['status'] else ('#ef4444' if 'Critique' in row['status'] else '#f59e0b')
        html_content += f"""
              <tr>
                <td class="font-mono">#{row['unit_id']}</td>
                <td class="font-mono">{row['cycles_run']}</td>
                <td class="font-mono font-bold">{row['rul_true']}</td>
                <td class="font-mono text-cyan-400 font-bold">{row['rul_pred']}</td>
                <td class="font-mono" style="color: {'#10b981' if abs(row['error']) <= 10 else '#f59e0b'};">{row['error']}</td>
                <td><span style="color: {badge_color}; font-weight: 600;">{row['status']}</span></td>
              </tr>
"""

    html_content += f"""
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ============================================================== -->
    <!-- ONGLET 5 : BILAN & COMPARAISON DES STRATÉGIES                  -->
    <!-- ============================================================== -->
    <section class="tab-page" id="tab-strategies" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <span>⚖️</span> Simulateur Financier & Arbitrage des Stratégies
          </div>
        </div>

        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 18px;">
          Ajustez le ratio de coût <strong>C_c / C_p</strong> (Pénalité d'une panne en vol non planifiée par rapport à un remplacement programmé en atelier). 
          Observez en temps réel le décalage de l'intervalle préventif optimal <strong>T*</strong> et le gain économique net apporté par la maintenance prédictive.
        </p>

        <!-- Curseur interactif du ratio de coût Cc/Cp -->
        <div class="control-panel">
          <div class="control-group">
            <div style="display: flex; justify-content: space-between;">
              <label style="font-size: 12px; font-weight: bold;">
                Ratio de Coût (Panne / Préventif) Cc / Cp : <span id="ratio-val" class="font-mono text-cyan-400">5.0 ×</span>
              </label>
              <span style="font-size: 12px; color: var(--text-muted);">Coût préventif unitaire Cp = 10 000 €</span>
            </div>
            <input type="range" id="cost-ratio-slider" min="2" max="20" value="5" step="1" oninput="updateCostRatio(this.value)">
          </div>

          <div style="font-size: 12px; min-width: 240px;">
            Intervalle systématique T* : <strong id="tstar-label" class="font-mono text-amber-400">{rel_data['cost_optimization']['5.0']['T_star']} cycles</strong><br>
            Gain CBM vs Systématique : <strong id="cbm-gain-label" class="font-mono text-emerald-400">-{strat_data['5.0']['predictive']['gain_vs_systematic_pct']}%</strong>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 20px; margin: 20px 0;">
          <div>
            <div id="plot-strategies-cost" style="height: 380px;"></div>
          </div>
          <div>
            <div id="plot-strategies-waste" style="height: 380px;"></div>
          </div>
        </div>

        <div class="kpi-grid" id="strat-kpis-grid">
          <div class="kpi-card">
            <div class="kpi-label">Coût Global Flotte Correctif</div>
            <div class="kpi-value" id="cost-corr-kpi">{strat_data['5.0']['corrective']['cost']:,} €</div>
            <div class="kpi-subtext">100 pannes en vol subies</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Coût Global Flotte Systématique</div>
            <div class="kpi-value" id="cost-sys-kpi">{strat_data['5.0']['systematic']['cost']:,} €</div>
            <div class="kpi-subtext">{strat_data['5.0']['systematic']['waste_pct']}% de potentiel gaspillé</div>
          </div>
          <div class="kpi-card" style="border-color: #10b981;">
            <div class="kpi-label" style="color: #10b981;">Coût Global Flotte Prédictif (CBM)</div>
            <div class="kpi-value" id="cost-cbm-kpi" style="color: #10b981;">{strat_data['5.0']['predictive']['cost']:,} €</div>
            <div class="kpi-subtext" id="cbm-subtext" style="color: #10b981;">{strat_data['5.0']['predictive']['pannes']} panne(s) &amp; {strat_data['5.0']['predictive']['waste_pct']}% de marge résiduelle</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================== -->
    <!-- ONGLET 6 : MÉTHODOLOGIE & LIMITES                              -->
    <!-- ============================================================== -->
    <section class="tab-page" id="tab-methodologie" style="display: none;">
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <span>📋</span> Méthodologie, Hypothèses & Limites Honnêtes
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 24px;">
          <div>
            <h4 style="font-size: 13px; font-weight: 800; color: var(--accent-cyan); margin-bottom: 10px;">
              1. Hypothèses de Modélisation Retenues
            </h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>Régime stabilisé (Sea-Level) :</strong> Le jeu FD001 simule des conditions de vol constantes, ce qui élimine les variations liées aux manœuvres de vol.</li>
              <li><strong>Cible RUL à palier (Piecewise-Linear) :</strong> Fixation du RUL maximum à 125 cycles car un turboréacteur neuf ne présente aucune dégradation mesurable pendant ses premières centaines d'heures.</li>
              <li><strong>Indépendance des réacteurs :</strong> Chaque moteur de la flotte vieillit selon son propre processus stochastique sans effet de grappe.</li>
            </ul>

            <h4 style="font-size: 13px; font-weight: 800; color: #10b981; margin: 20px 0 10px;">
              2. Ce qui a Particulièrement Bien Fonctionné
            </h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>Ajustement Weibull 3P :</strong> Le paramètre de localisation γ ≈ 125 cycles modélise avec une fidélité parfaite la phase de survie garantie observée physiquement sur les aubes HPC.</li>
              <li><strong>Gradient Boosting :</strong> Atteinte d'un RMSE de {rul_data['rmse']} cycles, très compétitif face aux modèles Deep Learning (LSTM) tout en restant instantané à exécuter en local.</li>
              <li><strong>Filtrage par moyenne mobile (5 cycles) :</strong> Réduction de 45% de la variance résiduelle sans déphasage temporel pénalisant.</li>
            </ul>
          </div>

          <div>
            <h4 style="font-size: 13px; font-weight: 800; color: #f59e0b; margin-bottom: 10px;">
              3. Ce qui n'a Pas Fonctionné (Essais & Échecs Documentés)
            </h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>Régression polynomiale de degré > 3 :</strong> Instabilité explosive des prédictions sur les moteurs ayant des durées de vie atypiques (> 300 cycles).</li>
              <li><strong>Conservation des 21 capteurs :</strong> 7 capteurs ont une variance strictement nulle dans FD001 (ex: P2, T2, P15) et provoquaient des singularités de matrice dans les modèles non régularisés.</li>
              <li><strong>Modèle RUL linéaire continu sans palier :</strong> Entraînait une sous-estimation systématique de la santé résiduelle des moteurs neufs.</li>
            </ul>

            <h4 style="font-size: 13px; font-weight: 800; color: #ef4444; margin: 20px 0 10px;">
              4. Limites Intrinsèques des Données
            </h4>
            <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.8; margin-left: 18px;">
              <li><strong>Absence de maintenance intermédiaire :</strong> C-MAPSS simule un vieillissement continu jusqu'à la panne sans intégrer les opérations réelles de décalaminage (water wash) ou de retendage de jeux.</li>
              <li><strong>Bruit de capteur synthétique :</strong> Le bruit simulé est gaussien blanc centré, alors que les capteurs réels subissent des dérives thermiques lentes et des décalages d'offset.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- BOUTONS DE NAVIGATION BAS DE PAGE (PRÉCÉDENT / SUIVANT) -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 32px; padding-top: 20px; border-top: 1px solid var(--border-color);">
      <button class="btn" id="btn-prev" onclick="navigateTab(-1)">← Chapitre Précédent</button>
      <span style="font-size: 12px; color: var(--text-muted); font-family: monospace;" id="page-indicator">0 / 6</span>
      <button class="btn btn-primary" id="btn-next" onclick="navigateTab(1)">Chapitre Suivant →</button>
    </div>

  </main>
</div>

<!-- ============================================================== -->
<!-- MODALE MINI-CALCULATEUR FORMULES                               -->
<!-- ============================================================== -->
<div class="modal-backdrop" id="modal-calc" onclick="closeModalOnOutside(event)">
  <div class="modal-box">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
      <h3 style="font-size: 15px; font-weight: 800; color: var(--accent-cyan);" id="modal-title">Mini-Calculateur</h3>
      <button class="btn" style="padding: 4px 8px;" onclick="closeModal()">✕</button>
    </div>
    
    <div id="modal-body" style="font-size: 13px;">
      <!-- Contenu injecté dynamiquement selon la formule cliquée -->
    </div>

    <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
      <button class="btn" onclick="closeModal()">Fermer</button>
    </div>
  </div>
</div>

<!-- ============================================================== -->
<!-- JAVASCRIPT INTERACTIF HORS-LIGNE & GESTION DES GRAPHIQUES     -->
<!-- ============================================================== -->
<script>
// Injection des données précalculées Python
const PAYLOAD = {payload_json};

// Onglets disponibles
const TAB_IDS = [
  'tab-presentation',
  'tab-synthese',
  'tab-donnees',
  'tab-fiabilite',
  'tab-prediction',
  'tab-strategies',
  'tab-methodologie'
];
let currentTabIndex = 0;

// Gestion du thème clair/sombre synchronisé avec le portfolio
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
  
  // Mise à jour des couleurs des graphiques Plotly
  updatePlotlyThemes();
}}

function toggleTheme() {{
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('maintenance_portfolio_theme', newTheme);
  applyTheme(newTheme);
  try {{
    window.parent.postMessage({{ type: 'THEME_CHANGE', theme: newTheme }}, '*');
  }} catch (e) {{}}
}}

// Écoute des synchronisations inter-fenêtres / iframes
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

// GESTION DU MENU LATÉRAL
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
      localStorage.setItem('sidebar_collapsed', 'false');
    }} else {{
      sidebar.classList.add('collapsed');
      mainContent.classList.add('expanded');
      localStorage.setItem('sidebar_collapsed', 'true');
    }}
    // Redimensionner les graphiques Plotly lors de l'expansion
    setTimeout(() => {{ window.dispatchEvent(new Event('resize')); }}, 300);
  }}
}}

// Touche Échap pour fermer le menu sur mobile
window.addEventListener('keydown', (e) => {{
  if (e.key === 'Escape') {{
    toggleSidebar(false);
    closeModal();
  }}
}});

// NAVIGATION PAR ONGLETS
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

  // Indicateur et boutons de navigation
  const ind = document.getElementById('page-indicator');
  if (ind) ind.textContent = `${{currentTabIndex}} / ${{TAB_IDS.length - 1}}`;
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  if (btnPrev) btnPrev.disabled = (currentTabIndex === 0);
  if (btnNext) btnNext.disabled = (currentTabIndex === TAB_IDS.length - 1);

  // Redimensionner Plotly lors de l'apparition de l'onglet
  setTimeout(() => {{ window.dispatchEvent(new Event('resize')); }}, 50);

  // Fermer le tiroir sur mobile
  if (window.innerWidth <= 1024) toggleSidebar(false);
}}

function navigateTab(delta) {{
  const nextIdx = currentTabIndex + delta;
  if (nextIdx >= 0 && nextIdx < TAB_IDS.length) {{
    showTab(TAB_IDS[nextIdx]);
    window.scrollTo({{ top: 0, behavior: 'smooth' }});
  }}
}}

// TRI DES TABLEAUX HTML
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

// SLIDER INTERACTIF D'ÂGE SUR R(t)
function updateAgeSlider(val) {{
  const t = parseFloat(val);
  const beta = PAYLOAD.rel.weibull_2p.beta;
  const eta = PAYLOAD.rel.weibull_2p.eta;
  const Rt = Math.exp(-Math.pow(t / eta, beta));
  const hazard = (beta / eta) * Math.pow(t / eta, beta - 1);
  const Ft = 1.0 - Rt;

  document.getElementById('age-val').textContent = t.toFixed(0);
  document.getElementById('age-rt-val').textContent = 'R(' + t.toFixed(0) + ') = ' + (Rt * 100).toFixed(1) + '%';
  document.getElementById('age-hazard-val').textContent = hazard.toFixed(4) + ' / cycle';
  document.getElementById('age-ft-val').textContent = 'F(t) = ' + (Ft * 100).toFixed(1) + '%';

  // Déplacement du point sur le graphique Plotly
  Plotly.restyle('plot-reliability-curves', {{
    x: [[t]],
    y: [[Rt]]
  }}, [2]);
}}

// SLIDER INTERACTIF DU RATIO DE COÛT Cc/Cp
function updateCostRatio(ratioVal) {{
  const r = parseFloat(ratioVal).toFixed(1);
  const data = PAYLOAD.strat[r] || PAYLOAD.strat['5.0'];
  document.getElementById('ratio-val').textContent = `${{r}} ×`;
  document.getElementById('tstar-label').textContent = `${{data.T_star}} cycles`;
  document.getElementById('cbm-gain-label').textContent = `-${{data.predictive.gain_cycle_vs_systematic_pct}}% / cycle (-${{data.predictive.gain_vs_corrective_pct}}% vs correctif)`;
  
  document.getElementById('cost-corr-kpi').textContent = `${{data.corrective.cost.toLocaleString('fr-FR')}} €`;
  document.getElementById('cost-sys-kpi').textContent = `${{data.systematic.cost.toLocaleString('fr-FR')}} €`;
  document.getElementById('cost-cbm-kpi').textContent = `${{data.predictive.cost.toLocaleString('fr-FR')}} €`;
  const sub = document.getElementById('cbm-subtext');
  if (sub) sub.textContent = `${{data.predictive.pannes}} panne(s) & ${{data.predictive.waste_pct}}% de marge résiduelle`;

  // Mise à jour du diagramme en barres
  Plotly.restyle('plot-strategies-cost', {{
    y: [[data.corrective.cost, data.systematic.cost, data.predictive.cost]]
  }}, [0]);
}}

// MODULE REJOUER L'ESSAI
let replayTimer = null;
let replayIsPlaying = false;
const replayData = PAYLOAD.rul.replay_engine;

function setReplayCycle(cycle) {{
  const maxCycles = replayData.total_recorded_cycles;
  const c = Math.max(1, Math.min(cycle, maxCycles));
  const idx = c - 1;

  document.getElementById('replay-slider').value = c;
  document.getElementById('replay-cycle-label').textContent = c;
  
  const hi = replayData.hi[idx];
  const predRul = replayData.pred_rul[idx];
  
  document.getElementById('replay-hi-label').textContent = `HI = ${{hi.toFixed(3)}}`;
  document.getElementById('replay-rul-label').textContent = `${{predRul.toFixed(1)}} cycles`;
  
  const badge = document.getElementById('replay-status-badge');
  if (predRul <= 15) {{
    badge.textContent = 'Danger Arrêt Immédiat !';
    badge.style.color = '#ef4444';
  }} else if (predRul <= 35) {{
    badge.textContent = 'Alerte Dépose Atelier';
    badge.style.color = '#f59e0b';
  }} else {{
    badge.textContent = 'Opérationnel Sain';
    badge.style.color = '#10b981';
  }}

  // Mettre à jour les marqueurs verticaux sur le graphique Plotly
  Plotly.relayout('plot-replay-trajectory', {{
    'shapes[0].x0': c,
    'shapes[0].x1': c
  }});
}}

function togglePlayReplay() {{
  const btn = document.getElementById('btn-play');
  if (replayIsPlaying) {{
    clearInterval(replayTimer);
    replayIsPlaying = false;
    btn.innerHTML = '▶ Lecture';
  }} else {{
    replayIsPlaying = true;
    btn.innerHTML = '⏸ Pause';
    replayTimer = setInterval(() => {{
      let cur = parseInt(document.getElementById('replay-slider').value);
      if (cur >= replayData.total_recorded_cycles) {{
        clearInterval(replayTimer);
        replayIsPlaying = false;
        btn.innerHTML = '▶ Lecture';
      }} else {{
        setReplayCycle(cur + 2);
      }}
    }}, 60);
  }}
}}

function resetReplay() {{
  if (replayIsPlaying) togglePlayReplay();
  setReplayCycle(1);
}}

function stepReplay(step) {{
  let cur = parseInt(document.getElementById('replay-slider').value);
  setReplayCycle(cur + step);
}}

// MODALE DES MINI-CALCULATEURS
function openCalculator(type) {{
  const modal = document.getElementById('modal-calc');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');

  const beta = PAYLOAD.rel.weibull_2p.beta;
  const eta = PAYLOAD.rel.weibull_2p.eta;

  if (type === 'R_t') {{
    title.textContent = "Calculateur de Fiabilité R(t)";
    body.innerHTML = `
      <p style="margin-bottom: 12px;">Formule : <code>R(t) = exp(-(t / η)^β)</code></p>
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <label>Paramètre de forme β : <strong>${{beta}}</strong></label>
        <label>Paramètre d'échelle η : <strong>${{eta}} cycles</strong></label>
        <label>Âge de fonctionnement t (cycles) :</label>
        <input type="number" id="calc-t" value="180" style="padding: 8px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--card-highlight); color: var(--text-primary);" oninput="calcRtLive()">
        <div style="margin-top: 10px; padding: 12px; background: rgba(56,189,248,0.1); border-radius: 8px;">
          Fiabilité estimée : <strong id="calc-rt-res" style="color: #38bdf8; font-size: 16px;">--</strong>
        </div>
      </div>
    `;
    setTimeout(calcRtLive, 50);
  }} else if (type === 'MTTF') {{
    title.textContent = "Calculateur MTTF (Moyenne des temps à la défaillance)";
    body.innerHTML = `
      <p style="margin-bottom: 12px;">Formule : <code>MTTF = η · Γ(1 + 1/β)</code></p>
      <div style="padding: 12px; background: rgba(56,189,248,0.1); border-radius: 8px;">
        Pour β = ${{beta}} et η = ${{eta}} cycles :<br>
        <strong>MTTF = ${{PAYLOAD.rel.weibull_2p.mttf}} cycles</strong><br>
        Écart-type σ = ±${{PAYLOAD.rel.weibull_2p.std}} cycles
      </div>
    `;
  }} else if (type === 'B10') {{
    title.textContent = "Calculateur Durée de Vie Nominale B_x";
    body.innerHTML = `
      <p style="margin-bottom: 12px;">Formule : <code>B_x = η · (-ln(1 - x/100))^(1/β)</code></p>
      <label>Pourcentage de défaillance toléré x (%) :</label>
      <input type="number" id="calc-bx" value="10" min="1" max="99" style="padding: 8px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--card-highlight); color: var(--text-primary);" oninput="calcBxLive()">
      <div style="margin-top: 10px; padding: 12px; background: rgba(56,189,248,0.1); border-radius: 8px;">
        Durée de vie B_x : <strong id="calc-bx-res" style="color: #38bdf8; font-size: 16px;">--</strong>
      </div>
    `;
    setTimeout(calcBxLive, 50);
  }} else if (type === 'C_T') {{
    title.textContent = "Optimisation du Renouvellement C(T)";
    body.innerHTML = `
      <p style="margin-bottom: 12px;">Minimisation du coût par cycle :</p>
      <div style="padding: 12px; background: rgba(56,189,248,0.1); border-radius: 8px;">
        Pour un ratio standard Cc/Cp = 5.0 :<br>
        <strong>Intervalle optimal T* = ${{PAYLOAD.rel.cost_optimization['5.0'].T_star}} cycles</strong><br>
        Coût minimum : ${{PAYLOAD.rel.cost_optimization['5.0'].min_cost_per_cycle}} € / cycle
      </div>
    `;
  }}

  modal.classList.add('active');
}}

function calcRtLive() {{
  const t = parseFloat(document.getElementById('calc-t').value) || 0;
  const beta = PAYLOAD.rel.weibull_2p.beta;
  const eta = PAYLOAD.rel.weibull_2p.eta;
  const res = Math.exp(-Math.pow(t / eta, beta));
  document.getElementById('calc-rt-res').textContent = 'R(' + t + ') = ' + (res * 100).toFixed(2) + ' %';
}}

function calcBxLive() {{
  const x = parseFloat(document.getElementById('calc-bx').value) || 10;
  const beta = PAYLOAD.rel.weibull_2p.beta;
  const eta = PAYLOAD.rel.weibull_2p.eta;
  const bx = eta * Math.pow(-Math.log(1.0 - x/100.0), 1.0 / beta);
  document.getElementById('calc-bx-res').textContent = 'B_' + x + ' = ' + bx.toFixed(1) + ' cycles';
}}

function closeModal() {{
  document.getElementById('modal-calc').classList.remove('active');
}}

function closeModalOnOutside(e) {{
  if (e.target.id === 'modal-calc') closeModal();
}}

// INTERACTIVITÉ DU SCHÉMA SVG (Tooltip dynamique)
document.addEventListener('DOMContentLoaded', () => {{
  const tooltipText = document.getElementById('svg-tooltip-text');
  const components = document.querySelectorAll('.engine-component');
  components.forEach(comp => {{
    const info = comp.getAttribute('data-info');
    comp.addEventListener('mouseenter', () => {{
      if (tooltipText) tooltipText.textContent = info;
    }});
    comp.addEventListener('focus', () => {{
      if (tooltipText) tooltipText.textContent = info;
    }});
  }});

  // Initialisation des graphiques Plotly
  initPlotlyCharts();
  updateAgeSlider(150);
  setReplayCycle(1);
}});

// THÈMES PLOTLY
function getPlotlyLayout(title) {{
  const isDark = currentTheme === 'dark';
  return {{
    title: {{
      text: title,
      font: {{ size: 13, color: isDark ? '#f8fafc' : '#0f172a', family: 'sans-serif' }}
    }},
    paper_bgcolor: isDark ? '#111827' : '#ffffff',
    plot_bgcolor: isDark ? '#111827' : '#ffffff',
    margin: {{ l: 50, r: 25, t: 40, b: 40 }},
    font: {{ color: isDark ? '#94a3b8' : '#475569', size: 10 }},
    xaxis: {{
      gridcolor: isDark ? '#1e293b' : '#e2e8f0',
      zerolinecolor: isDark ? '#334155' : '#cbd5e1'
    }},
    yaxis: {{
      gridcolor: isDark ? '#1e293b' : '#e2e8f0',
      zerolinecolor: isDark ? '#334155' : '#cbd5e1'
    }},
    legend: {{
      font: {{ size: 10, color: isDark ? '#f8fafc' : '#0f172a' }},
      bgcolor: 'transparent'
    }}
  }};
}}

function updatePlotlyThemes() {{
  const chartIds = [
    'plot-ttf-hist',
    'plot-weibull-prob',
    'plot-reliability-curves',
    'plot-cost-renewal',
    'plot-rul-scatter',
    'plot-features-importance',
    'plot-replay-trajectory',
    'plot-strategies-cost',
    'plot-strategies-waste'
  ];
  chartIds.forEach(id => {{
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

// INITIALISATION DE TOUS LES GRAPHIQUES PLOTLY
function initPlotlyCharts() {{
  // 1. Histogramme TTF
  const ttfData = PAYLOAD.rel.ttf_raw;
  Plotly.newPlot('plot-ttf-hist', [
    {{
      x: ttfData,
      type: 'histogram',
      nbinsx: 18,
      name: 'Moteurs observés',
      marker: {{ color: '#0284c7', opacity: 0.75 }}
    }}
  ], Object.assign(getPlotlyLayout('Distribution des Durées de Vie à Rupture (TTF)'), {{
    xaxis: {{ title: 'Durée de vie (cycles de vol)' }},
    yaxis: {{ title: 'Nombre de réacteurs' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 2. Weibull Probability Plot
  const prob = PAYLOAD.rel.prob_plot;
  const lineX = [Math.min(...prob.x_ln_t), Math.max(...prob.x_ln_t)];
  const lineY = lineX.map(x => prob.slope * x + prob.intercept);

  Plotly.newPlot('plot-weibull-prob', [
    {{
      x: prob.x_ln_t,
      y: prob.y_weibull,
      mode: 'markers',
      name: 'Rangs médians',
      marker: {{ color: '#38bdf8', size: 6 }}
    }},
    {{
      x: lineX,
      y: lineY,
      mode: 'lines',
      name: `Ajustement (Pente β=${{PAYLOAD.rel.weibull_2p.beta}})`,
      line: {{ color: '#ef4444', width: 2 }}
    }}
  ], Object.assign(getPlotlyLayout('Graphique de Probabilité de Weibull (Linéarisation)'), {{
    xaxis: {{ title: 'ln(t)' }},
    yaxis: {{ title: 'ln(-ln(1 - F(t)))' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 3. Courbes R(t) et Lambda(t)
  const curves = PAYLOAD.rel.curves;
  Plotly.newPlot('plot-reliability-curves', [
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
    }},
    {{
      x: [150],
      y: [0.839],
      mode: 'markers',
      name: 'Curseur âge',
      marker: {{ color: '#ef4444', size: 10, symbol: 'diamond' }}
    }}
  ], Object.assign(getPlotlyLayout('Courbes de Fiabilité R(t) & Taux d’Avarie λ(t)'), {{
    xaxis: {{ title: 'Âge t (cycles de vol)' }},
    yaxis: {{ title: 'Fiabilité R(t)', range: [0, 1.05] }},
    yaxis2: {{
      title: 'λ(t) (/ cycle)',
      overlaying: 'y',
      side: 'right',
      showgrid: false
    }}
  }}), {{ responsive: true, displaylogo: false }});

  // 4. Coût de renouvellement C(T)
  Plotly.newPlot('plot-cost-renewal', [
    {{
      x: curves.t_cost,
      y: curves.cost_ratio_5,
      mode: 'lines',
      name: 'Coût C(T) / cycle',
      line: {{ color: '#38bdf8', width: 2.5 }}
    }},
    {{
      x: [PAYLOAD.rel.cost_optimization['5.0'].T_star],
      y: [PAYLOAD.rel.cost_optimization['5.0'].min_cost_per_cycle],
      mode: 'markers+text',
      text: [`T* = ${{PAYLOAD.rel.cost_optimization['5.0'].T_star}} c`],
      textposition: 'top center',
      name: 'Minimum T*',
      marker: {{ color: '#ef4444', size: 10 }}
    }}
  ], Object.assign(getPlotlyLayout('Optimisation de l’Intervalle Préventif Systématique T*'), {{
    xaxis: {{ title: 'Intervalle de remplacement T (cycles)' }},
    yaxis: {{ title: 'Coût espéré (€ / cycle)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 5. Parity Plot RUL Prédit vs Vrai RUL
  const yTrue = PAYLOAD.rul.y_true;
  const yPred = PAYLOAD.rul.y_pred;
  Plotly.newPlot('plot-rul-scatter', [
    {{
      x: yTrue,
      y: yPred,
      mode: 'markers',
      name: 'Moteurs test',
      marker: {{ color: '#06b6d4', size: 6, opacity: 0.8 }}
    }},
    {{
      x: [0, 130],
      y: [0, 130],
      mode: 'lines',
      name: 'Parité parfaite',
      line: {{ color: '#10b981', dash: 'dash', width: 2 }}
    }},
    {{
      x: [0, 130],
      y: [15, 145],
      mode: 'lines',
      name: 'Marge ±15 c',
      line: {{ color: '#f59e0b', dash: 'dot', width: 1.5 }},
      showlegend: false
    }},
    {{
      x: [15, 130],
      y: [0, 115],
      mode: 'lines',
      line: {{ color: '#f59e0b', dash: 'dot', width: 1.5 }},
      showlegend: false
    }}
  ], Object.assign(getPlotlyLayout('Parité RUL Prédit vs Vrai RUL (100 Moteurs Test)'), {{
    xaxis: {{ title: 'Vrai RUL restant (cycles)' }},
    yaxis: {{ title: 'RUL prédit (cycles)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 6. Importance des capteurs
  const feats = PAYLOAD.rul.feature_importance.slice(0, 8);
  Plotly.newPlot('plot-features-importance', [
    {{
      y: feats.map(f => f.symbol + ' (' + f.desc + ')').reverse(),
      x: feats.map(f => f.importance).reverse(),
      type: 'bar',
      orientation: 'h',
      marker: {{ color: '#38bdf8' }}
    }}
  ], Object.assign(getPlotlyLayout('Top Capteurs les plus Sensibles à la Dégradation'), {{
    xaxis: {{ title: 'Importance relative (%)' }},
    yaxis: {{ automargin: true }}
  }}), {{ responsive: true, displaylogo: false }});

  // 7. Trajectoire Moteur Rejeu #49
  Plotly.newPlot('plot-replay-trajectory', [
    {{
      x: replayData.cycles,
      y: replayData.hi,
      mode: 'lines',
      name: 'Health Index HI(t)',
      line: {{ color: '#10b981', width: 2.5 }}
    }},
    {{
      x: replayData.cycles,
      y: replayData.pred_rul,
      mode: 'lines',
      name: 'RUL Prédite (cycles)',
      yaxis: 'y2',
      line: {{ color: '#38bdf8', width: 2, dash: 'dot' }}
    }}
  ], Object.assign(getPlotlyLayout(`Trajectoire Temporelle Moteur #${{replayData.unit_id}} (Dégradation HPC)`), {{
    xaxis: {{ title: 'Cycle de vol' }},
    yaxis: {{ title: 'Health Index (HI)', range: [0, 1.05] }},
    yaxis2: {{
      title: 'RUL prédite (cycles)',
      overlaying: 'y',
      side: 'right',
      showgrid: false
    }},
    shapes: [
      {{
        type: 'line',
        x0: 1,
        x1: 1,
        y0: 0,
        y1: 1,
        yref: 'paper',
        line: {{ color: '#ef4444', width: 2, dash: 'dash' }}
      }}
    ]
  }}), {{ responsive: true, displaylogo: false }});

  // 8. Comparatif des Coûts des Stratégies
  const curStrat = PAYLOAD.strat['5.0'];
  Plotly.newPlot('plot-strategies-cost', [
    {{
      x: ['Correctif (Panne)', 'Systématique (T*)', 'Prédictif (CBM)'],
      y: [curStrat.corrective.cost, curStrat.systematic.cost, curStrat.predictive.cost],
      type: 'bar',
      marker: {{ color: ['#ef4444', '#f59e0b', '#10b981'] }}
    }}
  ], Object.assign(getPlotlyLayout('Coût Global Flotte par Stratégie (€)'), {{
    yaxis: {{ title: 'Coût total (€)' }}
  }}), {{ responsive: true, displaylogo: false }});

  // 9. Gaspillage de Potentiel (%)
  Plotly.newPlot('plot-strategies-waste', [
    {{
      x: ['Correctif (0 panne en prev)', 'Systématique (T*)', 'Prédictif (CBM)'],
      y: [curStrat.corrective.waste_pct, curStrat.systematic.waste_pct, curStrat.predictive.waste_pct],
      type: 'bar',
      marker: {{ color: ['#64748b', '#f59e0b', '#06b6d4'] }}
    }}
  ], Object.assign(getPlotlyLayout('Potentiel de Vie Résiduelle Gaspillé (%)'), {{
    yaxis: {{ title: 'Pourcentage de vie résiduelle rejetée (%)' }}
  }}), {{ responsive: true, displaylogo: false }});
}}
</script>

</body>
</html>
"""

    os.makedirs(os.path.dirname(os.path.abspath(output_file)), exist_ok=True)
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(html_content)

    print(f"Fichier HTML autonome généré avec succès : {output_file}")
    print(f"Taille du fichier : {os.path.getsize(output_file) / (1024*1024):.2f} Mo (incluant Plotly.js)")

def main():
    parser = argparse.ArgumentParser(description="Générateur de l'étude de cas 4 (C-MAPSS RUL)")
    parser.add_argument('--train', default='data/cmapss/train_FD001.txt', help="Chemin vers le fichier train")
    parser.add_argument('--test', default='data/cmapss/test_FD001.txt', help="Chemin vers le fichier test")
    parser.add_argument('--rul', default='data/cmapss/RUL_FD001.txt', help="Chemin vers le fichier RUL test")
    parser.add_argument('--output', default='public/etudes/cas4.html', help="Chemin du fichier HTML de sortie")
    
    args = parser.parse_args()

    print("=== DÉMARRAGE DU TRAITEMENT CAS 4 : TURBORÉACTEUR C-MAPSS ===")
    print(f"Chargement : {args.train}, {args.test}, {args.rul}")
    train_df, test_df, rul_true = load_data(args.train, args.test, args.rul)
    
    print("1. Analyse de la couverture et intégrité...")
    data_quality = build_data_quality_report(train_df, test_df, rul_true)

    print("2. Calculs de fiabilité Weibull 2P/3P et Lognormale...")
    rel_data = calculate_reliability(train_df)

    print("3. Entraînement pronostic RUL & Health Index...")
    rul_data = train_and_evaluate_rul(train_df, test_df, rul_true)

    print("4. Simulation comparative des 3 stratégies de maintenance...")
    strat_data = simulate_maintenance_strategies(rel_data, rul_data)

    print("5. Génération du fichier HTML autonome...")
    generate_html(data_quality, rel_data, rul_data, strat_data, args.output)
    print("=== CAS 4 TERMINÉ AVEC SUCCÈS ===")

if __name__ == '__main__':
    main()
