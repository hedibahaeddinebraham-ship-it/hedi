import React, { useState, useMemo } from 'react';
import { DollarSign, RotateCcw } from 'lucide-react';
import { CAS2_OEE_DEFAULTS, computeOEEMetrics } from '../../utils/oeeMetrics';

export const OEECalculator: React.FC = () => {
  // Inputs in hours
  const [openingHours, setOpeningHours] = useState<number>(CAS2_OEE_DEFAULTS.openingHours);
  const [plannedStops, setPlannedStops] = useState<number>(CAS2_OEE_DEFAULTS.plannedStops);
  const [breakdownHours, setBreakdownHours] = useState<number>(CAS2_OEE_DEFAULTS.breakdownHours);
  const [changeoverHours, setChangeoverHours] = useState<number>(CAS2_OEE_DEFAULTS.changeoverHours);
  // Production inputs
  const [nominalCadence, setNominalCadence] = useState<number>(CAS2_OEE_DEFAULTS.nominalCadencePerMin);
  const [totalProduced, setTotalProduced] = useState<number>(CAS2_OEE_DEFAULTS.totalProduced);
  const [scrapPieces, setScrapPieces] = useState<number>(CAS2_OEE_DEFAULTS.scrapPieces);
  const [hourlyCost, setHourlyCost] = useState<number>(CAS2_OEE_DEFAULTS.hourlyCost);

  // Calculations
  const calculations = useMemo(
    () =>
      computeOEEMetrics({
        openingHours,
        plannedStops,
        breakdownHours,
        changeoverHours,
        nominalCadencePerMin: nominalCadence,
        totalProduced,
        scrapPieces,
        hourlyCost,
      }),
    [openingHours, plannedStops, breakdownHours, changeoverHours, nominalCadence, totalProduced, scrapPieces, hourlyCost]
  );

  const resetToCaseStudy = () => {
    setOpeningHours(CAS2_OEE_DEFAULTS.openingHours);
    setPlannedStops(CAS2_OEE_DEFAULTS.plannedStops);
    setBreakdownHours(CAS2_OEE_DEFAULTS.breakdownHours);
    setChangeoverHours(CAS2_OEE_DEFAULTS.changeoverHours);
    setNominalCadence(CAS2_OEE_DEFAULTS.nominalCadencePerMin);
    setTotalProduced(CAS2_OEE_DEFAULTS.totalProduced);
    setScrapPieces(CAS2_OEE_DEFAULTS.scrapPieces);
    setHourlyCost(CAS2_OEE_DEFAULTS.hourlyCost);
  };

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Norme AFNOR NF E60-182 & JIPM
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Calculateur Interactif du TRS / OEE (Disponibilité × Performance × Qualité)
          </h4>
        </div>
        <button
          onClick={resetToCaseStudy}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Valeurs par défaut (Cas 2)</span>
        </button>
      </div>

      {/* Main Big Gauges Result Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center relative overflow-hidden">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Taux de Disponibilité (D)</span>
          <span className={`text-3xl font-extrabold font-mono mt-1 block ${
            calculations.availabilityRate >= 90 ? 'text-emerald-400' : calculations.availabilityRate >= 80 ? 'text-cyan-400' : 'text-amber-400'
          }`}>
            {calculations.availabilityRate} %
          </span>
          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
            {calculations.operatingHours}h / {calculations.requiredHours}h requis
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center relative overflow-hidden">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Taux de Performance (P)</span>
          <span className={`text-3xl font-extrabold font-mono mt-1 block ${
            calculations.performanceRate >= 95 ? 'text-emerald-400' : calculations.performanceRate >= 85 ? 'text-cyan-400' : 'text-amber-400'
          }`}>
            {calculations.performanceRate} %
          </span>
          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
            Cadence réelle vs nominale
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center relative overflow-hidden">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Taux de Qualité (Q)</span>
          <span className={`text-3xl font-extrabold font-mono mt-1 block ${
            calculations.qualityRate >= 99 ? 'text-emerald-400' : 'text-cyan-400'
          }`}>
            {calculations.qualityRate} %
          </span>
          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
            Pièces conformes
          </span>
        </div>

        {/* Global TRS Card */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-950 via-slate-950 to-indigo-950 border border-cyan-400/50 text-center shadow-lg relative">
          <span className="text-[10px] font-mono uppercase text-cyan-300 block font-bold">TRS / OEE (Temps Requis)</span>
          <span className={`text-3xl font-extrabold font-mono mt-1 block ${
            calculations.trs >= 85 ? 'text-emerald-400' : calculations.trs >= 70 ? 'text-cyan-300' : 'text-amber-400'
          }`}>
            {calculations.trs} %
          </span>
          <span className="text-[10px] text-cyan-200/80 font-mono mt-0.5 block">
            TRG ({openingHours}h) : {calculations.trg} %
          </span>
        </div>
      </div>

      {/* Input Sliders & Parameters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Pannes imprévues</span>
            <span className="text-rose-400 font-mono font-bold">{breakdownHours} h</span>
          </div>
          <input
            type="range"
            min="0"
            max="120"
            step="1"
            value={breakdownHours}
            onChange={(e) => setBreakdownHours(Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Changements série (SMED)</span>
            <span className="text-amber-400 font-mono font-bold">{changeoverHours} h</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={changeoverHours}
            onChange={(e) => setChangeoverHours(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Cadence théorique</span>
            <span className="text-cyan-400 font-mono font-bold">{nominalCadence} pcs/min</span>
          </div>
          <input
            type="range"
            min="50"
            max="250"
            step="5"
            value={nominalCadence}
            onChange={(e) => setNominalCadence(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Coût horaire arrêt</span>
            <span className="text-indigo-400 font-mono font-bold">{hourlyCost} €/h</span>
          </div>
          <input
            type="range"
            min="100"
            max="1500"
            step="50"
            value={hourlyCost}
            onChange={(e) => setHourlyCost(Number(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>
      </div>

      {/* Financial Impact Breakdown Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-rose-950/40 via-slate-950 to-amber-950/30 border border-rose-500/30 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-rose-400" />
            <span className="font-bold text-white uppercase font-mono">
              Coût Financier Mensuel des 6 Grandes Pertes :
            </span>
          </div>
          <span className="text-xl font-extrabold font-mono text-rose-300">
            {calculations.totalLostEuros.toLocaleString('fr-FR')} € / mois
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-[11px] font-mono">
          <div className="text-slate-400">
            Pannes : <span className="text-rose-400 font-bold">{calculations.breakdownCost.toLocaleString('fr-FR')} €</span>
          </div>
          <div className="text-slate-400">
            Changements série : <span className="text-amber-400 font-bold">{calculations.changeoverCost.toLocaleString('fr-FR')} €</span>
          </div>
          <div className="text-slate-400">
            Ralentissements : <span className="text-cyan-400 font-bold">{Math.round(calculations.slowSpeedCost).toLocaleString('fr-FR')} €</span>
          </div>
          <div className="text-slate-400">
            Rebuts qualité : <span className="text-purple-400 font-bold">{Math.round(calculations.scrapCost).toLocaleString('fr-FR')} €</span>
          </div>
        </div>
      </div>
    </div>
  );
};
