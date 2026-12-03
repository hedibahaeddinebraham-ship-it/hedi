import React, { useState, useMemo } from 'react';
import { Gauge, Calculator, AlertTriangle, TrendingUp, DollarSign, RotateCcw } from 'lucide-react';

export const OEECalculator: React.FC = () => {
  // Inputs in hours
  const [openingHours, setOpeningHours] = useState<number>(500); // 500h
  const [plannedStops, setPlannedStops] = useState<number>(40); // 40h
  const [breakdownHours, setBreakdownHours] = useState<number>(42); // 42h
  const [changeoverHours, setChangeoverHours] = useState<number>(38); // 38h
  // Production inputs
  const [nominalCadence, setNominalCadence] = useState<number>(120); // 120 pcs/min -> 7200 pcs/h
  const [totalProduced, setTotalProduced] = useState<number>(2150000); // pieces
  const [scrapPieces, setScrapPieces] = useState<number>(48000); // pieces
  const [hourlyCost, setHourlyCost] = useState<number>(450); // 450 €/h

  // Calculations
  const calculations = useMemo(() => {
    const requiredHours = Math.max(openingHours - plannedStops, 1);
    const operatingHours = Math.max(requiredHours - (breakdownHours + changeoverHours), 0);
    const availabilityRate = (operatingHours / requiredHours) * 100;

    // Performance
    const nominalPerHour = nominalCadence * 60;
    const netOperatingHours = totalProduced / nominalPerHour;
    const performanceRate = operatingHours > 0 ? Math.min((netOperatingHours / operatingHours) * 100, 100) : 0;

    // Quality
    const goodPieces = Math.max(totalProduced - scrapPieces, 0);
    const qualityRate = totalProduced > 0 ? (goodPieces / totalProduced) * 100 : 0;

    // OEE / TRS
    const oee = (availabilityRate / 100) * (performanceRate / 100) * (qualityRate / 100) * 100;

    // Financial losses
    const breakdownCost = breakdownHours * hourlyCost;
    const changeoverCost = changeoverHours * hourlyCost;
    const slowSpeedHours = Math.max(operatingHours - netOperatingHours, 0);
    const slowSpeedCost = slowSpeedHours * hourlyCost;
    const scrapHours = scrapPieces / nominalPerHour;
    const scrapCost = scrapHours * hourlyCost;
    const totalLostEuros = breakdownCost + changeoverCost + slowSpeedCost + scrapCost;

    return {
      requiredHours,
      operatingHours,
      availabilityRate: +availabilityRate.toFixed(1),
      performanceRate: +performanceRate.toFixed(1),
      qualityRate: +qualityRate.toFixed(1),
      oee: +oee.toFixed(1),
      breakdownCost,
      changeoverCost,
      slowSpeedHours: +slowSpeedHours.toFixed(1),
      slowSpeedCost,
      scrapCost,
      totalLostEuros: Math.round(totalLostEuros)
    };
  }, [openingHours, plannedStops, breakdownHours, changeoverHours, nominalCadence, totalProduced, scrapPieces, hourlyCost]);

  const resetToCaseStudy = () => {
    setOpeningHours(500);
    setPlannedStops(40);
    setBreakdownHours(42);
    setChangeoverHours(38);
    setNominalCadence(120);
    setTotalProduced(2150000);
    setScrapPieces(48000);
    setHourlyCost(450);
  };

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Norme AFNOR NF B05-411 & JIPM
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
          <span className="text-[10px] font-mono uppercase text-cyan-300 block font-bold">TRS / OEE GLOBAL</span>
          <span className={`text-3xl font-extrabold font-mono mt-1 block ${
            calculations.oee >= 85 ? 'text-emerald-400' : calculations.oee >= 70 ? 'text-cyan-300' : 'text-amber-400'
          }`}>
            {calculations.oee} %
          </span>
          <span className="text-[10px] text-cyan-200/80 font-mono mt-0.5 block">
            {calculations.oee >= 85 ? 'Classe Mondiale (World Class)' : calculations.oee >= 65 ? 'Performance Moyenne' : 'Zone Critique'}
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
