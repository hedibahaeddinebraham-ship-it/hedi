# -*- coding: utf-8 -*-
"""Couche d'accès SQLite locale (compatible avec le schéma PostgreSQL/TimescaleDB)."""

import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Iterator

from ..config import settings


def _resolve_sqlite_path() -> str:
    url = settings.database_url
    if url.startswith("sqlite:///"):
        path = url.replace("sqlite:///", "", 1)
    else:
        path = "./artifacts/4h2m_local.db"
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    return path


def init_db() -> None:
    db_path = _resolve_sqlite_path()
    with sqlite3.connect(db_path) as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS equipment (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              asset_type TEXT NOT NULL,
              criticality TEXT NOT NULL,
              status TEXT NOT NULL,
              iso_zone TEXT NOT NULL,
              is_simulated INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS sensor_measurements (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              ts TEXT NOT NULL,
              equipment_id TEXT NOT NULL,
              metric_name TEXT NOT NULL,
              metric_value REAL NOT NULL,
              unit TEXT NOT NULL,
              source_protocol TEXT NOT NULL DEFAULT 'SIMULATOR',
              is_simulated INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS alarms (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              equipment_id TEXT NOT NULL,
              severity TEXT NOT NULL,
              message TEXT NOT NULL,
              acknowledged INTEGER NOT NULL DEFAULT 0,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS work_orders (
              id TEXT PRIMARY KEY,
              equipment_id TEXT NOT NULL,
              title TEXT NOT NULL,
              priority TEXT NOT NULL,
              maintenance_type TEXT NOT NULL,
              status TEXT NOT NULL,
              assigned_to TEXT NOT NULL,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS spare_parts (
              sku TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              stock_qty INTEGER NOT NULL,
              min_qty INTEGER NOT NULL,
              unit_cost_eur REAL NOT NULL
            );
            """
        )
        cur = conn.execute("SELECT COUNT(*) FROM equipment")
        if cur.fetchone()[0] == 0:
            now = datetime.now(timezone.utc).isoformat()
            conn.executemany(
                "INSERT INTO equipment (id, name, asset_type, criticality, status, iso_zone, is_simulated) VALUES (?, ?, ?, ?, ?, ?, ?)",
                [
                    ("EQ-MOTEUR-55KW", "Moto-ventilateur 55 kW (SKF 6312)", "Tournante / Ventilation", "A", "Alerte Vibration", "C", 1),
                    ("EQ-LIGNE-COND", "Ligne Conditionnement 120 paq/min", "Conditionnement", "A", "Optimisation TRS", "B", 1),
                    ("EQ-CENTRALE-AIR", "Centrale Air Comprimé 250 kW", "Utilités / Énergie", "B", "Audit Fuites", "A", 1),
                    ("EQ-TURBO-CMAPSS", "Turboréacteur NASA C-MAPSS FD001", "Propulsion / PHM", "A", "Surveillance RUL", "B", 1),
                ],
            )
            conn.executemany(
                "INSERT INTO sensor_measurements (ts, equipment_id, metric_name, metric_value, unit, source_protocol, is_simulated) VALUES (?, ?, ?, ?, ?, ?, ?)",
                [
                    (now, "EQ-MOTEUR-55KW", "v_rms", 5.82, "mm/s", "SIMULATOR", 1),
                    (now, "EQ-MOTEUR-55KW", "bpfi_amp", 3.45, "mm/s", "SIMULATOR", 1),
                    (now, "EQ-LIGNE-COND", "trs", 63.47, "%", "SIMULATOR", 1),
                    (now, "EQ-CENTRALE-AIR", "leak_flow", 380.0, "Nm3/h", "SIMULATOR", 1),
                    (now, "EQ-TURBO-CMAPSS", "rul_pred", 24.0, "cycles", "SIMULATOR", 1),
                ],
            )
            conn.executemany(
                "INSERT INTO work_orders (id, equipment_id, title, priority, maintenance_type, status, assigned_to, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    ("OT-2026-001", "EQ-MOTEUR-55KW", "Remplacement roulement SKF 6312 (pic BPFI 121.75 Hz)", "Haute", "Prédictive", "Planifié", "Équipe Vibration", now),
                    ("OT-2026-002", "EQ-CENTRALE-AIR", "Campagne colmatage 47 fuites réseau 8.2 bars", "Moyenne", "Préventive", "En cours", "Équipe Utilités", now),
                ],
            )
            conn.executemany(
                "INSERT INTO spare_parts (sku, name, stock_qty, min_qty, unit_cost_eur) VALUES (?, ?, ?, ?, ?)",
                [
                    ("SKF-6312-2Z", "Roulement rigide à billes SKF 6312", 4, 2, 145.0),
                    ("KIT-JOINTS-AIR", "Kit raccords & joints étanchéité pneumatique", 18, 5, 38.5),
                    ("CAPTEUR-IEPE-100", "Accéléromètre piézoélectrique 100 mV/g", 3, 1, 320.0),
                ],
            )
        conn.commit()


@contextmanager
def get_conn() -> Iterator[sqlite3.Connection]:
    init_db()
    conn = sqlite3.connect(_resolve_sqlite_path())
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()
