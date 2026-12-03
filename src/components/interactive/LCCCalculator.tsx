import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { Coins, HelpCircle, FileSpreadsheet, RotateCcw } from 'lucide-react';

export const LCCCalculator: React.FC = () => {
  const [lifespanYears, setLifespanYears] = useState<number>(10); // 10 years
  const [equipmentCost, setEquipmentCost] = useState<number>(35000); // Acquisition CAPEX

  // Annual energy OPEX
  const [annualEnergyCost, setAnnualEnergyCost] = useState<number>(18000); // 18 000 €/an

  // Strategy comparison factors
  const lccData = useMemo(() => {
    // 1. Corrective (Run-to-failure)
    const corrMaintenanceYear = 4200; // Frequent expensive emergency repairs
    const corrDowntimeYear = 14500; // Unplanned outages cost heavily
    const corrIotCapex = 0;
    const corrTotal = equipmentCost + corrIotCapex + (annualEnergyCost + corrMaintenanceYear + corrDowntimeYear) * lifespanYears;

    // 2. Systematic Preventive
    const prevMaintenanceYear = 5800; // Regular part swaps even if not worn
    const prevDowntimeYear = 4500; // Planned outages
    const prevIotCapex = 0;
    const prevTotal = equipmentCost + prevIotCapex + (annualEnergyCost * 0.98 + prevMaintenanceYear + prevDowntimeYear) * lifespanYears;

    // 3. Predictive 4.0 (PdM + CBM)
    const pdmIotCapex = 6500; // Sensors, Edge gateway, IIoT platform
    const pdmMaintenanceYear = 2600; // Parts replaced only when degraded
    const pdmDowntimeYear = 900; // Minimal downtime, scheduled during pauses
    const pdmEnergyYear = annualEnergyCost * 0.93; // 7% energy saved by optimal alignment & early friction detection
    const pdmTotal = equipmentCost + pdmIotCapex + (pdmEnergyYear + pdmMaintenanceYear + pdmDowntimeYear) * lifespanYears;

    const chartPoints = [
      {
        strategy: 'Corrective (Run-to-Failure)',
        Acquisition: equipmentCost,
        Énergie: Math.round(annualEnergyCost * lifespanYears),
        Maintenance: Math.round(corrMaintenanceYear * lifespanYears),
        Indisponibilité: Math.round(corrDowntimeYear * lifespanYears),
        Total: Math.round(corrTotal)
      },
      {
        strategy: 'Préventive Systématique',
        Acquisition: equipmentCost,
        Énergie: Math.round(annualEnergyCost * 0.98 * lifespanYears),
        Maintenance: Math.round(prevMaintenanceYear * lifespanYears),
        Indisponibilité: Math.round(prevDowntimeYear * lifespanYears),
        Total: Math.round(prevTotal)
      },
      {
        strategy: 'Prédictive 4.0 (PdM)',
        Acquisition: equipmentCost + pdmIotCapex,
        Énergie: Math.round(pdmEnergyYear * lifespanYears),
        Maintenance: Math.round(pdmMaintenanceYear * lifespanYears),
        Indisponibilité: Math.round(pdmDowntimeYear * lifespanYears),
        Total: Math.round(pdmTotal)
      }
    ];

    const netSavingsPdmVsCorr = Math.round(corrTotal - pdmTotal);
    const netSavingsPdmVsPrev = Math.round(prevTotal - pdmTotal);

    return { chartPoints, netSavingsPdmVsCorr, netSavingsPdmVsPrev };
  }, [lifespanYears, equipmentCost, annualEnergyCost]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Norme ISO 15663 / IEC 60300-3-3 — Coût Global de Possession
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Simulateur de Coût du Cycle de Vie (LCC) : Correctif vs Systématique vs Prédictif 4.0
          </h4>
        </div>
      </div>

      {/* Input Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Durée de vie analysée</span>
            <span className="text-cyan-400 font-mono font-bold">{lifespanYears} ans</span>
          </div>
          <input
            type="range"
            min="3"
            max="20"
            step="1"
            value={lifespanYears}
            onChange={(e) => setLifespanYears(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Coût d’achat machine (CAPEX)</span>
            <span className="text-cyan-400 font-mono font-bold">{equipmentCost.toLocaleString('fr-FR')} €</span>
          </div>
          <input
            type="range"
            min="10000"
            max="150000"
            step="5000"
            value={equipmentCost}
            onChange={(e) => setEquipmentCost(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Facture électrique annuelle</span>
            <span className="text-cyan-400 font-mono font-bold">{annualEnergyCost.toLocaleString('fr-FR')} €/an</span>
          </div>
          <input
            type="range"
            min="5000"
            max="60000"
            step="2000"
            value={annualEnergyCost}
            onChange={(e) => setAnnualEnergyCost(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>
      </div>

      {/* Result Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {lccData.chartPoints.map((item, i) => (
          <div
            key={i}
            className={`p-4 rounded-xl border text-center ${
              i === 2
                ? 'bg-slate-950 border-cyan-500/50 shadow-lg shadow-cyan-950/30 ring-1 ring-cyan-500'
                : 'bg-slate-950/80 border-slate-800'
            }`}
          >
            <span className="text-xs font-mono uppercase text-slate-400 block font-semibold">
              {item.strategy}
            </span>
            <span className={`text-2xl font-extrabold font-mono mt-1 block ${
              i === 2 ? 'text-cyan-300' : 'text-white'
            }`}>
              {item.Total.toLocaleString('fr-FR')} €
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Coût global sur {lifespanYears} ans
            </span>
          </div>
        ))}
      </div>

      {/* Stacked Bar Chart */}
      <div className="h-68 w-full bg-slate-950 rounded-xl p-3 border border-slate-800 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={lccData.chartPoints} margin={{ top: 15, right: 25, left: 15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="strategy" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${Math.round(v / 1000)}k€`} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              formatter={(val: any) => [`${Number(val).toLocaleString('fr-FR')} €`, '']}
            />
            <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
            <Bar dataKey="Acquisition" stackId="a" fill="#3b82f6" />
            <Bar dataKey="Énergie" stackId="a" fill="#06b6d4" />
            <Bar dataKey="Maintenance" stackId="a" fill="#f59e0b" />
            <Bar dataKey="Indisponibilité" stackId="a" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Rationale Banner */}
      <div className="p-3.5 bg-gradient-to-r from-cyan-950/40 via-slate-950 to-indigo-950/40 rounded-xl border border-cyan-500/30 text-xs flex items-center justify-between flex-wrap gap-2">
        <span className="text-white font-medium">
          Gains cumulés de la Maintenance Prédictive 4.0 sur {lifespanYears} ans :
        </span>
        <span className="text-emerald-400 font-mono font-extrabold text-sm">
          + {lccData.netSavingsPdmVsCorr.toLocaleString('fr-FR')} € vs Correctif &nbsp;|&nbsp; + {lccData.netSavingsPdmVsPrev.toLocaleString('fr-FR')} € vs Préventif classique
        </span>
      </div>
    </div>
  );
};
