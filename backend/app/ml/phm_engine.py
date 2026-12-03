# -*- coding: utf-8 -*-
"""Moteur analytique PHM : détection d'anomalies Z-score, RUL et règles GMAO (Lot 9.2)."""

import statistics
from typing import Dict, List


def detect_anomaly_zscore(values: List[float], threshold: float = 2.5) -> Dict:
    if len(values) < 3:
        return {"anomaly": False, "z_score": 0.0, "latest": values[-1] if values else 0.0}
    baseline = values[:-1]
    mean = statistics.mean(baseline)
    stdev = statistics.pstdev(baseline) or 1e-6
    latest = values[-1]
    z = (latest - mean) / stdev
    return {
        "anomaly": abs(z) >= threshold,
        "z_score": round(z, 3),
        "latest": latest,
        "baseline_mean": round(mean, 3),
    }


def evaluate_iso20816_zone(v_rms: float) -> str:
    """Seuils ISO 20816-3 Groupe 2 support souple (machines 15-300 kW)."""
    if v_rms <= 2.3:
        return "A"
    if v_rms <= 4.5:
        return "B"
    if v_rms <= 7.1:
        return "C"
    return "D"


def evaluate_maintenance_rules(equipment_id: str, metric_name: str, metric_value: float) -> Dict:
    if metric_name == "v_rms" and metric_value > 4.5:
        zone = evaluate_iso20816_zone(metric_value)
        return {
            "trigger_alarm": True,
            "severity": "CRITICAL" if zone == "D" else "WARNING",
            "message": f"Vibration {metric_value} mm/s en Zone {zone} ISO 20816-3 sur {equipment_id}.",
            "auto_wo_title": f"Inspection vibratoire {equipment_id} (Zone {zone}, {metric_value} mm/s)",
            "priority": "Urgente" if zone == "D" else "Haute",
        }
    if metric_name == "rul_pred" and metric_value <= 25.0:
        return {
            "trigger_alarm": True,
            "severity": "WARNING",
            "message": f"RUL critique ({metric_value} cycles <= 25) détectée sur {equipment_id}.",
            "auto_wo_title": f"Dépose prédictive CBM {equipment_id} (RUL={metric_value} cycles)",
            "priority": "Haute",
        }
    return {"trigger_alarm": False}
