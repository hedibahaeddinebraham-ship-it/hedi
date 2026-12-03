import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { HelpCircle, Calculator } from 'lucide-react';

export const ReliabilityCurveSimulator: React.FC = () => {
  const [mtbf, setMtbf] = useState<number>(5000); // hours
  const [mttr, setMttr] = useState<number>(8); // hours
  const [operatingTime, setOperatingTime] = useState<number>(2500); // hours

  // Calculations
  const lambda = useMemo(() => 1 / mtbf, [mtbf]);
  const reliability = useMemo(() => Math.exp(-lambda * operatingTime), [lambda, operatingTime]);
  const unreliability = useMemo(() => 1 - reliability, [reliability]);
  const availabilityIntrinsic = useMemo(() => (mtbf / (mtbf + mttr)) * 100, [mtbf, mttr]);

  // Chart data generation
  const chartData = useMemo(() => {
    const points = [];
    const maxTime = Math.max(mtbf * 2.5, 1000);
    const step = maxTime / 50;

    for (let t = 0; t <= maxTime; t += step) {
      const r = Math.exp(-lambda * t);
      const f = 1 - r;
      points.push({
        time: Math.round(t),
        fiabilite: +(r * 100).toFixed(2),
        defaillance: +(f * 100).toFixed(2),
      });
    }
    return points;
  }, [lambda, mtbf]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Loi Exponentielle de Fiabilité R(t) = e^(-λt)
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Simulateur Dynamique de Fiabilité & Taux de Défaillance
          </h4>
        </div>
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono">
          Norme NF EN 13306
        </span>
      </div>

      {/* Sliders and Input Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">MTBF (Moyenne bon fonct.)</span>
            <span className="text-cyan-400 font-mono font-bold">{mtbf} h</span>
          </div>
          <input
            type="range"
            min="500"
            max="20000"
            step="500"
            value={mtbf}
            onChange={(e) => setMtbf(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>500 h</span>
            <span>20 000 h</span>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">MTTR (Temps de réparation)</span>
            <span className="text-cyan-400 font-mono font-bold">{mttr} h</span>
          </div>
          <input
            type="range"
            min="1"
            max="48"
            step="1"
            value={mttr}
            onChange={(e) => setMttr(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>1 h</span>
            <span>48 h</span>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Temps de fonctionnement (t)</span>
            <span className="text-cyan-400 font-mono font-bold">{operatingTime} h</span>
          </div>
          <input
            type="range"
            min="0"
            max={mtbf * 2}
            step="100"
            value={operatingTime}
            onChange={(e) => setOperatingTime(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>0 h</span>
            <span>{mtbf * 2} h</span>
          </div>
        </div>
      </div>

      {/* KPI outputs summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-center">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Fiabilité R({operatingTime}h)</span>
          <span className="text-2xl font-bold font-mono text-cyan-400 mt-1 block">
            {(reliability * 100).toFixed(1)}%
          </span>
          <span className="text-[10px] text-slate-400">Probabilité de survie</span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-center">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Défaillance F({operatingTime}h)</span>
          <span className="text-2xl font-bold font-mono text-amber-400 mt-1 block">
            {(unreliability * 100).toFixed(1)}%
          </span>
          <span className="text-[10px] text-slate-400">Probabilité cumulée</span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-center">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Taux d'aléa λ</span>
          <span className="text-xl font-bold font-mono text-indigo-400 mt-1 block">
            {(lambda * 1e5).toFixed(2)} × 10⁻⁵
          </span>
          <span className="text-[10px] text-slate-400">déf./heure</span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-center">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Disponibilité Intrinsèque Ai</span>
          <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">
            {availabilityIntrinsic.toFixed(3)}%
          </span>
          <span className="text-[10px] text-slate-400">MTBF / (MTBF + MTTR)</span>
        </div>
      </div>

      {/* Recharts Curve */}
      <div className="h-64 w-full bg-slate-950 rounded-lg p-2 border border-slate-800/80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 25, left: 0, bottom: 5 }}>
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
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              labelFormatter={(label) => `Temps t: ${label} heures`}
            />
            <ReferenceLine x={operatingTime} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 't actuel', fill: '#f59e0b', fontSize: 10 }} />
            <ReferenceLine x={mtbf} stroke="#38bdf8" strokeDasharray="3 3" label={{ value: 'MTBF (R=36.8%)', fill: '#38bdf8', fontSize: 10 }} />
            <Line
              type="monotone"
              dataKey="fiabilite"
              name="Fiabilité R(t)"
              stroke="#06b6d4"
              strokeWidth={2.5}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="defaillance"
              name="Défaillance F(t)"
              stroke="#f43f5e"
              strokeWidth={1.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Mathematical Hypotheses Alert */}
      <div className="mt-4 p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-white">Hypothèses du modèle exponentiel :</strong> Ce modèle suppose un taux de défaillance constant λ (période de maturité / vie utile de la courbe en baignoire, paramètre de forme de Weibull β = 1). Pour des composants soumis à un vieillissement mécanique prédominant (roulements, engrenages, β &gt; 1), la loi de Weibull ou log-normale est requise.
        </div>
      </div>
    </div>
  );
};
