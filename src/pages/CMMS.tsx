import React, { useState, useEffect } from 'react';
import { Wrench, Radio, AlertTriangle, Plus, RefreshCw, Database } from 'lucide-react';
import { DEMO_WORK_ORDERS } from '../data/workOrders';

interface EquipmentItem {
  id: string;
  name: string;
  asset_type: string;
  criticality: string;
  status: string;
  iso_zone: string;
  is_simulated: number;
}

interface WorkOrderItem {
  id: string;
  equipment_id?: string;
  equipment?: string;
  title: string;
  priority: string;
  maintenance_type?: string;
  type?: string;
  status: string;
  assigned_to?: string;
  assignedTo?: string;
}

export const CMMS: React.FC = () => {
  const [equipment, setEquipment] = useState<EquipmentItem[]>([
    { id: 'EQ-MOTEUR-55KW', name: 'Moto-ventilateur 55 kW (SKF 6312)', asset_type: 'Tournante', criticality: 'A', status: 'Alerte Vibration', iso_zone: 'C', is_simulated: 1 },
    { id: 'EQ-LIGNE-COND', name: 'Ligne Conditionnement 120 paq/min', asset_type: 'Conditionnement', criticality: 'A', status: 'Optimisation TRS', iso_zone: 'B', is_simulated: 1 },
    { id: 'EQ-CENTRALE-AIR', name: 'Centrale Air Comprimé 250 kW', asset_type: 'Utilités', criticality: 'B', status: 'Audit Fuites', iso_zone: 'A', is_simulated: 1 },
    { id: 'EQ-TURBO-CMAPSS', name: 'Turboréacteur NASA C-MAPSS FD001', asset_type: 'PHM', criticality: 'A', status: 'Surveillance RUL', iso_zone: 'B', is_simulated: 1 },
  ]);
  const [workOrders, setWorkOrders] = useState<WorkOrderItem[]>(() =>
    DEMO_WORK_ORDERS.map(w => ({
      id: w.code || w.id,
      equipment_id: w.equipmentId,
      equipment: w.equipment,
      title: w.description,
      priority: w.severity,
      maintenance_type: w.triggerType,
      status: w.status,
      assigned_to: w.assignedTechnician,
    }))
  );
  const [backendOnline, setBackendOnline] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [simMessage, setSimMessage] = useState<string | null>(null);

  const apiBase = import.meta.env.VITE_API_BASE_URL || '';

  const refreshData = async () => {
    try {
      const [eqR, woR] = await Promise.all([
        fetch(`${apiBase}/api/equipment`),
        fetch(`${apiBase}/api/cmms/work-orders`),
      ]);
      if (eqR.ok && woR.ok) {
        setEquipment(await eqR.json());
        setWorkOrders(await woR.json());
        setBackendOnline(true);
      }
    } catch {
      setBackendOnline(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleCreateWO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (backendOnline) {
      const res = await fetch(`${apiBase}/api/cmms/work-orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Role': 'engineer' },
        body: JSON.stringify({
          equipment_id: 'EQ-MOTEUR-55KW',
          title: newTitle.trim(),
          priority: 'Haute',
          maintenance_type: 'Prédictive',
        }),
      });
      if (res.ok) {
        setNewTitle('');
        refreshData();
        return;
      }
    }
    setWorkOrders(prev => [
      { id: `OT-LOC-${Date.now()}`, equipment: 'EQ-MOTEUR-55KW', title: newTitle.trim(), priority: 'Haute', type: 'Prédictive', status: 'Ouvert' },
      ...prev,
    ]);
    setNewTitle('');
  };

  const triggerSim = async () => {
    if (!backendOnline) {
      setSimMessage('Mode statique (backend FastAPI non démarré) : lancez uvicorn backend.app.main:app --port 8000.');
      return;
    }
    const res = await fetch(`${apiBase}/api/ingestion/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Role': 'engineer' },
      body: JSON.stringify({ equipment_id: 'EQ-MOTEUR-55KW', step: 22 }),
    });
    if (res.ok) {
      const data = await res.json();
      setSimMessage(`Lot simulé injecté (is_simulated=true) — ${data.triggered_rules.length} règle(s) GMAO déclenchée(s).`);
      refreshData();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-500/40">
            <Wrench className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">GMAO 4.0 & Supervision IIoT</h1>
            <p className="text-xs text-slate-400">
              Statut API :{' '}
              <span className={backendOnline ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                {backendOnline ? 'Connecté (FastAPI + SQLite/TimescaleDB)' : 'Mode démonstration local (données simulées)'}
              </span>
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={triggerSim} className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5" /> Injecter télémétrie simulée
          </button>
          <button onClick={refreshData} className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Actualiser
          </button>
        </div>
      </div>

      {simMessage && (
        <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{simMessage}</span>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Database className="w-4 h-4 text-cyan-400" /> Parc Équipements (flag is_simulated explicite)
          </div>
          <div className="space-y-2">
            {equipment.map(eq => (
              <div key={eq.id} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{eq.name}</div>
                  <div className="text-slate-400 font-mono">{eq.id} • Zone ISO {eq.iso_zone}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30 font-mono text-[10px]">
                  {eq.is_simulated ? 'SIMULÉ' : 'CAPTEUR OT'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="text-sm font-bold text-white">Ordres de Travail GMAO</div>
          <form onSubmit={handleCreateWO} className="flex gap-2">
            <input
              type="text"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              placeholder="Nouvel ordre de travail..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
            />
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Créer OT
            </button>
          </form>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {workOrders.map(wo => (
              <div key={wo.id} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{wo.title}</div>
                  <div className="text-slate-400 font-mono">{wo.id} • {wo.priority}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-mono text-[10px]">
                  {wo.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
