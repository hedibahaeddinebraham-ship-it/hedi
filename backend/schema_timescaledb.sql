-- Schéma relationnel + séries temporelles PostgreSQL / TimescaleDB pour 4H2M (Lot 7.1)
CREATE EXTENSION IF NOT EXISTS timescaledb;

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('viewer', 'technician', 'engineer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS equipment (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  asset_type TEXT NOT NULL,
  criticality TEXT NOT NULL CHECK (criticality IN ('A', 'B', 'C')),
  status TEXT NOT NULL DEFAULT 'Opérationnel',
  iso_zone TEXT NOT NULL DEFAULT 'A',
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS sensor_measurements (
  ts TIMESTAMPTZ NOT NULL,
  equipment_id TEXT NOT NULL REFERENCES equipment(id),
  metric_name TEXT NOT NULL,
  metric_value DOUBLE PRECISION NOT NULL,
  unit TEXT NOT NULL,
  source_protocol TEXT NOT NULL DEFAULT 'SIMULATOR',
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE
);

SELECT create_hypertable('sensor_measurements', 'ts', if_not_exists => TRUE);

CREATE TABLE IF NOT EXISTS alarms (
  id SERIAL PRIMARY KEY,
  equipment_id TEXT NOT NULL REFERENCES equipment(id),
  severity TEXT NOT NULL CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
  message TEXT NOT NULL,
  acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS work_orders (
  id TEXT PRIMARY KEY,
  equipment_id TEXT NOT NULL REFERENCES equipment(id),
  title TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('Basse', 'Moyenne', 'Haute', 'Urgente')),
  maintenance_type TEXT NOT NULL CHECK (maintenance_type IN ('Corrective', 'Préventive', 'Prédictive')),
  status TEXT NOT NULL CHECK (status IN ('Ouvert', 'Planifié', 'En cours', 'Clôturé')),
  assigned_to TEXT NOT NULL DEFAULT 'Équipe Maintenance',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS spare_parts (
  sku TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  stock_qty INTEGER NOT NULL DEFAULT 0,
  min_qty INTEGER NOT NULL DEFAULT 1,
  unit_cost_eur DOUBLE PRECISION NOT NULL DEFAULT 0.0
);
