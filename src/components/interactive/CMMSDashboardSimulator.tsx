import React, { useState } from 'react';
import { DEMO_WORK_ORDERS } from '../../data/workOrders';
import type { WorkOrderDemo } from '../../types';
import { ClipboardList, Filter, CheckCircle2, Clock, AlertOctagon, Wrench, ChevronRight, User, Plus, RefreshCw } from 'lucide-react';

export const CMMSDashboardSimulator: React.FC = () => {
  const [orders, setOrders] = useState<WorkOrderDemo[]>(DEMO_WORK_ORDERS);
  const [selectedStatus, setSelectedStatus] = useState<string>('Tous');
  const [selectedTrigger, setSelectedTrigger] = useState<string>('Tous');
  const [activeOrder, setActiveOrder] = useState<WorkOrderDemo | null>(DEMO_WORK_ORDERS[0]);

  // Filtering
  const filteredOrders = orders.filter(o => {
    const matchStatus = selectedStatus === 'Tous' || o.status === selectedStatus;
    const matchTrigger = selectedTrigger === 'Tous' || o.triggerType === selectedTrigger;
    return matchStatus && matchTrigger;
  });

  // Action to change order status
  const updateStatus = (id: string, newStatus: WorkOrderDemo['status']) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
    if (activeOrder && activeOrder.id === id) {
      setActiveOrder(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const resetOrders = () => {
    setOrders(DEMO_WORK_ORDERS);
    setActiveOrder(DEMO_WORK_ORDERS[0]);
  };

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              Simulateur GMAO 4.0 (Computerized Maintenance Management System)
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/60 font-semibold">
              Données de démonstration pédagogique
            </span>
          </div>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Supervision Opérationnelle des Ordres de Travail (OT)
          </h4>
        </div>

        <button
          onClick={resetOrders}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Réinitialiser les OT</span>
        </button>
      </div>

      {/* KPI Ticker Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Total Ordres de Travail</span>
          <span className="text-xl font-bold font-mono text-white mt-0.5 block">{orders.length} OT</span>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Taux Prédictif / CBM</span>
          <span className="text-xl font-bold font-mono text-cyan-400 mt-0.5 block">60 %</span>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">OT Clôturés REX</span>
          <span className="text-xl font-bold font-mono text-emerald-400 mt-0.5 block">
            {orders.filter(o => o.status === 'Clôturé').length} / {orders.length}
          </span>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Charge Totale Estimée</span>
          <span className="text-xl font-bold font-mono text-indigo-400 mt-0.5 block">
            {orders.reduce((acc, curr) => acc + curr.estimatedHours, 0).toFixed(1)} h
          </span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
        <div className="flex items-center gap-1.5 text-slate-400 font-mono">
          <Filter className="w-3.5 h-3.5 text-cyan-400" />
          <span>État :</span>
        </div>
        {['Tous', 'Nouveau', 'Planifié', 'En cours', 'Clôturé'].map(status => (
          <button
            key={status}
            onClick={() => setSelectedStatus(status)}
            className={`px-2.5 py-1 rounded-md transition font-medium ${
              selectedStatus === status
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-700'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {status}
          </button>
        ))}

        <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block" />

        <div className="flex items-center gap-1.5 text-slate-400 font-mono">
          <span>Déclencheur :</span>
        </div>
        <select
          value={selectedTrigger}
          onChange={(e) => setSelectedTrigger(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1 text-slate-300 focus:outline-none focus:border-cyan-500 font-mono"
        >
          <option value="Tous">Tous types</option>
          <option value="Seuil vibration prédictif">Seuil vibration prédictif</option>
          <option value="Contrôle ISO 50001">Contrôle ISO 50001</option>
          <option value="Systématique">Systématique</option>
          <option value="Correctif d’urgence">Correctif d’urgence</option>
        </select>
      </div>

      {/* Main Grid: Orders List & Detailed Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Orders Table */}
        <div className="lg:col-span-7 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/90 text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Code OT</th>
                  <th className="py-2.5 px-3">Équipement</th>
                  <th className="py-2.5 px-3">Déclencheur</th>
                  <th className="py-2.5 px-3">Statut</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400 font-mono">
                      Aucun ordre de travail ne correspond aux filtres.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map(order => {
                    const isSelected = activeOrder?.id === order.id;
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setActiveOrder(order)}
                        className={`cursor-pointer transition ${
                          isSelected ? 'bg-cyan-950/40 text-white' : 'hover:bg-slate-900/50 text-slate-300'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-cyan-400">
                          {order.code}
                        </td>
                        <td className="py-2.5 px-3 font-medium">
                          {order.equipment}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium ${
                            order.triggerType.includes('prédictif')
                              ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                              : order.triggerType.includes('ISO')
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : order.triggerType.includes('Correctif')
                              ? 'bg-rose-950 text-rose-300 border border-rose-800'
                              : 'bg-slate-800 text-slate-300'
                          }`}>
                            {order.triggerType.split(' ')[0]}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                            order.status === 'Nouveau' ? 'bg-blue-900/50 text-blue-300' :
                            order.status === 'Planifié' ? 'bg-purple-900/50 text-purple-300' :
                            order.status === 'En cours' ? 'bg-amber-900/50 text-amber-300' :
                            'bg-emerald-900/50 text-emerald-300'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <ChevronRight className={`w-4 h-4 inline-block transition ${isSelected ? 'text-cyan-400 translate-x-0.5' : 'text-slate-400'}`} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Order Detailed Drawer */}
        <div className="lg:col-span-5 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col justify-between">
          {activeOrder ? (
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-400">
                    {activeOrder.code}
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                    activeOrder.severity === 'Critique' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                    activeOrder.severity === 'Élevée' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                    'bg-slate-800 text-slate-300'
                  }`}>
                    Criticité : {activeOrder.severity}
                  </span>
                </div>
                <h5 className="text-base font-bold text-white mt-1">
                  {activeOrder.equipment}
                </h5>
                <span className="text-[11px] font-mono text-slate-400">
                  ID Équipement : {activeOrder.equipmentId}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1 font-semibold">
                  Description de l'Anomalie
                </span>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-900 p-3 rounded-lg border border-slate-800">
                  {activeOrder.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-400 block">Technicien Affecté</span>
                  <div className="flex items-center gap-1.5 mt-1 text-slate-200 font-medium">
                    <User className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{activeOrder.assignedTechnician}</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-400 block">Temps Estimé</span>
                  <div className="flex items-center gap-1.5 mt-1 text-cyan-300 font-mono font-bold">
                    <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{activeOrder.estimatedHours} heures</span>
                  </div>
                </div>
              </div>

              {/* Status progression changer */}
              <div className="pt-2">
                <span className="text-[11px] font-mono uppercase text-slate-400 block mb-2 font-semibold">
                  Changer le Statut de l'Ordre
                </span>
                <div className="grid grid-cols-4 gap-1.5 text-[11px] font-mono">
                  {(['Nouveau', 'Planifié', 'En cours', 'Clôturé'] as const).map(st => (
                    <button
                      key={st}
                      onClick={() => updateStatus(activeOrder.id, st)}
                      className={`py-1.5 px-1 rounded transition text-center font-bold ${
                        activeOrder.status === st
                          ? 'bg-cyan-500 text-slate-950 shadow'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 font-mono text-xs">
              Sélectionnez un ordre de travail pour afficher les détails.
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-400 font-mono flex justify-between">
            <span>Synchronisation bidirectionnelle ERP / SCADA</span>
            <span className="text-emerald-400">● Connecté</span>
          </div>
        </div>
      </div>
    </div>
  );
};
