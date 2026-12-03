# -*- coding: utf-8 -*-
"""API Industrielle 4H2M : Équipements, Mesures, Alarmes, GMAO, RBAC et IIoT (Lots 7-9)."""

from datetime import datetime, timezone
from typing import List, Literal, Optional
import uuid

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, Field

from ..db.database import get_conn
from ..ingestion.connectors import IIoTSimulator, MQTTSparkplugConnector, OPCUAConnector
from ..ml.phm_engine import detect_anomaly_zscore, evaluate_maintenance_rules

router = APIRouter(prefix="/api", tags=["Industrial & CMMS"])
_SIM = IIoTSimulator()


def _require_role(x_role: Optional[str], allowed: List[str]) -> str:
    role = (x_role or "engineer").lower()
    if role not in allowed:
        raise HTTPException(status_code=403, detail=f"Rôle '{role}' non autorisé pour cette action.")
    return role


class WorkOrderCreate(BaseModel):
    equipment_id: str
    title: str = Field(..., min_length=3, max_length=200)
    priority: Literal["Basse", "Moyenne", "Haute", "Urgente"] = "Moyenne"
    maintenance_type: Literal["Corrective", "Préventive", "Prédictive"] = "Préventive"
    assigned_to: str = "Équipe Maintenance"


class WorkOrderStatusPatch(BaseModel):
    status: Literal["Ouvert", "Planifié", "En cours", "Clôturé"]


class SimulateRequest(BaseModel):
    equipment_id: str = "EQ-MOTEUR-55KW"
    step: int = 10


@router.get("/equipment")
def list_equipment():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM equipment ORDER BY id").fetchall()
        return [dict(r) for r in rows]


@router.get("/measurements")
def list_measurements(equipment_id: Optional[str] = None, limit: int = 50):
    with get_conn() as conn:
        if equipment_id:
            rows = conn.execute(
                "SELECT * FROM sensor_measurements WHERE equipment_id = ? ORDER BY id DESC LIMIT ?",
                (equipment_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM sensor_measurements ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]


@router.get("/alarms")
def list_alarms():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM alarms ORDER BY id DESC").fetchall()
        return [dict(r) for r in rows]


@router.get("/cmms/work-orders")
def list_work_orders():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM work_orders ORDER BY created_at DESC").fetchall()
        return [dict(r) for r in rows]


@router.post("/cmms/work-orders", status_code=201)
def create_work_order(payload: WorkOrderCreate, x_role: Optional[str] = Header(default="engineer")):
    _require_role(x_role, ["technician", "engineer", "admin"])
    wo_id = f"OT-{uuid.uuid4().hex[:8].upper()}"
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO work_orders (id, equipment_id, title, priority, maintenance_type, status, assigned_to, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (wo_id, payload.equipment_id, payload.title, payload.priority, payload.maintenance_type, "Ouvert", payload.assigned_to, now),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM work_orders WHERE id = ?", (wo_id,)).fetchone()
        return dict(row)


@router.patch("/cmms/work-orders/{wo_id}")
def update_work_order_status(wo_id: str, payload: WorkOrderStatusPatch, x_role: Optional[str] = Header(default="technician")):
    _require_role(x_role, ["technician", "engineer", "admin"])
    with get_conn() as conn:
        cur = conn.execute("UPDATE work_orders SET status = ? WHERE id = ?", (payload.status, wo_id))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Ordre de travail introuvable.")
        conn.commit()
        row = conn.execute("SELECT * FROM work_orders WHERE id = ?", (wo_id,)).fetchone()
        return dict(row)


@router.get("/spare-parts")
def list_spare_parts():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM spare_parts ORDER BY sku").fetchall()
        return [dict(r) for r in rows]


@router.get("/ingestion/status")
def ingestion_connectors_status():
    return {
        "simulator": {"active": True, "is_simulated": True},
        "mqtt": MQTTSparkplugConnector().status(),
        "opcua": OPCUAConnector().status(),
    }


@router.post("/ingestion/simulate")
def run_simulated_ingestion(payload: SimulateRequest, x_role: Optional[str] = Header(default="engineer")):
    _require_role(x_role, ["engineer", "admin"])
    batch = _SIM.generate_batch(payload.equipment_id, payload.step)
    triggered = []
    with get_conn() as conn:
        for item in batch:
            conn.execute(
                "INSERT INTO sensor_measurements (ts, equipment_id, metric_name, metric_value, unit, source_protocol, is_simulated) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (
                    item["ts"],
                    item["equipment_id"],
                    item["metric_name"],
                    item["metric_value"],
                    item["unit"],
                    item["source_protocol"],
                    1 if item["is_simulated"] else 0,
                ),
            )
            rule = evaluate_maintenance_rules(item["equipment_id"], item["metric_name"], item["metric_value"])
            if rule.get("trigger_alarm"):
                conn.execute(
                    "INSERT INTO alarms (equipment_id, severity, message, acknowledged, created_at) VALUES (?, ?, ?, 0, ?)",
                    (item["equipment_id"], rule["severity"], rule["message"], item["ts"]),
                )
                wo_id = f"OT-AUTO-{uuid.uuid4().hex[:6].upper()}"
                conn.execute(
                    "INSERT INTO work_orders (id, equipment_id, title, priority, maintenance_type, status, assigned_to, created_at) VALUES (?, ?, ?, ?, 'Prédictive', 'Ouvert', 'Équipe Prédictive', ?)",
                    (wo_id, item["equipment_id"], rule["auto_wo_title"], rule["priority"], item["ts"]),
                )
                triggered.append({"alarm": rule["message"], "work_order_id": wo_id})
        conn.commit()
    return {"inserted": batch, "triggered_rules": triggered}


@router.post("/ml/anomaly-check")
def check_anomaly(values: List[float]):
    return detect_anomaly_zscore(values)
