import React, { useState, useMemo } from 'react';
import { AreaChart, Area, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { Hourglass, Sliders, AlertTriangle, ShieldCheck } from 'lucide-react';

export const RULDegradationSimulator: React.FC = () => {
  const [currentOperatingHours, setCurrentOperatingHours] = useState<number>(450); // current time t0
  const [degradationRate, setDegradationRate] = useState<number>(0.0016); // alpha in exp(-alpha * t)
  const [criticalThreshold, setCriticalThreshold] = useState<number>(20); // 20% HI is failure
  const [uncertaintySpread, setUncertaintySpread] = useState<number>(15); // +/- percentage cone

  // Calculations
  const { chartData, estimatedRul, currentHi } = useMemo(() => {
    const points = [];
    const maxTime = 1000;
    const step = 20;

    let rulHours = 0;
    let foundRul = false;

    // Current health at t0
    const currentHealth = Math.max(100 * Math.exp(-degradationRate * currentOperatingHours), 0);

    for (let t = 0; t <= maxTime; t += step) {
      // Exponential degradation model: HI(t) = 100 * exp(-alpha * t)
      const nominalHi = Math.max(100 * Math.exp(-degradationRate * t), 0);

      // Uncertainty expands over time beyond t0
      let upperHi = nominalHi;
      let lowerHi = nominalHi;

      if (t >= currentOperatingHours) {
        const timeDelta = t - currentOperatingHours;
        const spread = (timeDelta / 400) * uncertaintySpread;
        upperHi = Math.min(nominalHi + spread, 100);
        lowerHi = Math.max(nominalHi - spread, 0);

        if (!foundRul && nominalHi <= criticalThreshold) {
          rulHours = t - currentOperatingHours;
          foundRul = true;
        }
      }

      points.push({
        time: t,
        hiNominal: +nominalHi.toFixed(1),
        hiUpper: +upperHi.toFixed(1),
        hiLower: +lowerHi.toFixed(1),
        // For rendering confidence area between lower and upper
        coneRange: [ +lowerHi.toFixed(1), +upperHi.toFixed(1) ],
        isHistorical: t <= currentOperatingHours,
      });
    }

    if (!foundRul) {
      rulHours = Math.max(Math.round(Math.log(criticalThreshold / 100) / -degradationRate) - currentOperatingHours, 0);
    }

    return {
      chartData: points,
      estimatedRul: rulHours,
      currentHi: +currentHealth.toFixed(1)
    };
  }, [currentOperatingHours, degradationRate, criticalThreshold, uncertaintySpread]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Pronostic Stochastique — Estimation RUL & Cône d'Incertitude
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Simulateur Dynamique de Dégradation du Health Index HI(t) & Durée Résiduelle
          </h4>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-amber-400 border border-amber-900 font-bold">
          Distribution Probabiliste à 90%
        </span>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Instant Actuel (t₀)</span>
            <span className="text-cyan-400 font-mono font-bold">{currentOperatingHours} h</span>
          </div>
          <input
            type="range"
            min="100"
            max="800"
            step="50"
            value={currentOperatingHours}
            onChange={(e) => setCurrentOperatingHours(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Cinétique d'Usure (α)</span>
            <span className="text-amber-400 font-mono font-bold">{(degradationRate * 1e4).toFixed(1)} × 10⁻⁴</span>
          </div>
          <input
            type="range"
            min="0.0008"
            max="0.0035"
            step="0.0001"
            value={degradationRate}
            onChange={(e) => setDegradationRate(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Seuil Critique Panne (HI_crit)</span>
            <span className="text-rose-400 font-mono font-bold">{criticalThreshold} %</span>
          </div>
          <input
            type="range"
            min="10"
            max="40"
            step="2"
            value={criticalThreshold}
            onChange={(e) => setCriticalThreshold(Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
        </div>
      </div>

      {/* KPI outputs summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Health Index Actuel HI(t₀)</span>
          <span className={`text-2xl font-bold font-mono mt-0.5 block ${
            currentHi > 70 ? 'text-emerald-400' : currentHi > 40 ? 'text-amber-400' : 'text-rose-400'
          }`}>
            {currentHi} %
          </span>
          <span className="text-[10px] text-slate-400">Normalisé ∈ [0, 100]</span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-cyan-500/40 shadow-lg shadow-cyan-950/20">
          <span className="text-[10px] font-mono uppercase text-cyan-300 font-bold">RUL Médiane Estimée</span>
          <span className="text-2xl font-extrabold font-mono text-cyan-400 mt-0.5 block">
            {estimatedRul} <span className="text-xs font-normal text-slate-400">heures</span>
          </span>
          <span className="text-[10px] text-cyan-300 font-mono">
            ~{(estimatedRul / 24).toFixed(1)} jours 24/7
          </span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Fourchette de RUL (90% Conf.)</span>
          <span className="text-xl font-bold font-mono text-indigo-400 mt-0.5 block">
            [{Math.max(estimatedRul - 60, 10)}h, {estimatedRul + 75}h]
          </span>
          <span className="text-[10px] text-slate-400">Intervalle de confiance</span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Date Recommandée Arrêt</span>
          <span className="text-xl font-bold font-mono text-emerald-400 mt-0.5 block">
            J + {Math.max(Math.round(estimatedRul / 24) - 3, 1)}
          </span>
          <span className="text-[10px] text-slate-400">Marge de sécurité incluse</span>
        </div>
      </div>

      {/* Degradation Curve Chart with Uncertainty Cone */}
      <div className="h-72 w-full bg-slate-950 rounded-xl p-3 border border-slate-800 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 15, right: 25, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="coneColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="time"
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(v) => `${v}h`}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              domain={[0, 105]}
              tickFormatter={(v) => `${v}%`}
              label={{ value: 'Health Index HI(t)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              labelFormatter={(label) => `Temps de fonctionnement : ${label} heures`}
              formatter={(val: any, name: any) => [
                `${val}%`,
                name === 'hiNominal' ? 'HI Nominal' : name === 'hiUpper' ? 'Limite Haute (90%)' : 'Limite Basse (90%)'
              ]}
            />
            {/* Reference Line for Current Operating Time t0 */}
            <ReferenceLine x={currentOperatingHours} stroke="#06b6d4" strokeWidth={2} label={{ value: `t0 actuel (${currentOperatingHours}h)`, fill: '#06b6d4', fontSize: 10, position: 'top' }} />
            {/* Reference Line for Critical Threshold HI_crit */}
            <ReferenceLine y={criticalThreshold} stroke="#f43f5e" strokeDasharray="4 4" label={{ value: `Seuil critique (${criticalThreshold}%)`, fill: '#f43f5e', fontSize: 10, position: 'right' }} />
            {/* Upper limit line */}
            <Line type="monotone" dataKey="hiUpper" stroke="#38bdf8" strokeDasharray="3 3" strokeWidth={1} dot={false} name="hiUpper" />
            {/* Lower limit line */}
            <Line type="monotone" dataKey="hiLower" stroke="#38bdf8" strokeDasharray="3 3" strokeWidth={1} dot={false} name="hiLower" />
            {/* Nominal Mean Trajectory */}
            <Line type="monotone" dataKey="hiNominal" stroke="#f59e0b" strokeWidth={2.5} dot={false} name="hiNominal" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Uncertainty and Scientific Limitation Callout */}
      <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-white">Note méthodologique sur l’incertitude des modèles de pronostic :</strong> Toute estimation de durée de vie restante (RUL) s’exprime sous la forme d’une fonction de densité de probabilité (PDF). L’élargissement du cône bleu reflète l’accumulation d’incertitude liée aux variations de charge future, au bruit des capteurs et aux micro-chocs non prévisibles.
        </div>
      </div>
    </div>
  );
};
