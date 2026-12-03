# -*- coding: utf-8 -*-
"""Connecteurs OT/IIoT (MQTT Sparkplug B, OPC UA) et Simulateur explicite (Lot 8.1)."""

import math
import random
from datetime import datetime, timezone
from typing import Dict, List


class IIoTSimulator:
    """Simulateur logiciel explicite : toutes les mesures portent is_simulated=True."""

    def generate_batch(self, equipment_id: str = "EQ-MOTEUR-55KW", step: int = 0) -> List[Dict]:
        now = datetime.now(timezone.utc).isoformat()
        v_rms = round(2.2 + 0.15 * step + abs(math.sin(step * 0.7)) * 2.1 + random.uniform(-0.1, 0.1), 2)
        temp_c = round(48.0 + 0.4 * step + random.uniform(-0.5, 0.5), 1)
        return [
            {
                "ts": now,
                "equipment_id": equipment_id,
                "metric_name": "v_rms",
                "metric_value": v_rms,
                "unit": "mm/s",
                "source_protocol": "SIMULATOR",
                "is_simulated": True,
            },
            {
                "ts": now,
                "equipment_id": equipment_id,
                "metric_name": "bearing_temp",
                "metric_value": temp_c,
                "unit": "°C",
                "source_protocol": "SIMULATOR",
                "is_simulated": True,
            },
        ]


class MQTTSparkplugConnector:
    """Interface structurée pour broker MQTT Sparkplug B (nécessite paho-mqtt + broker actif)."""

    def __init__(self, host: str = "localhost", port: int = 1883) -> None:
        self.host = host
        self.port = port

    def status(self) -> Dict:
        return {
            "protocol": "MQTT_SPARKPLUG_B",
            "endpoint": f"mqtt://{self.host}:{self.port}",
            "connected": False,
            "note": "Connecteur prêt ; aucun broker physique actif dans cet environnement.",
        }


class OPCUAConnector:
    """Interface structurée pour serveur OPC UA (nécessite asyncua + automate/serveur actif)."""

    def __init__(self, endpoint: str = "opc.tcp://localhost:4840/freeopcua/server/") -> None:
        self.endpoint = endpoint

    def status(self) -> Dict:
        return {
            "protocol": "OPC_UA",
            "endpoint": self.endpoint,
            "connected": False,
            "note": "Connecteur prêt ; aucun serveur OPC UA physique connecté dans cet environnement.",
        }
