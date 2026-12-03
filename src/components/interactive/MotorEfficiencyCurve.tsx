import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Legend } from 'recharts';
import { Zap, HelpCircle } from 'lucide-react';

export const MotorEfficiencyCurve: React.FC = () => {
  const [ratedPowerKw, setRatedPowerKw] = useState<number>(55); // 55 kW
  const [currentLoadPercent, setCurrentLoadPercent] = useState<number>(75); // 75% load

  // Efficiency generation according to typical IEC 60034-30-1 profiles
  const chartData = useMemo(() => {
    const points = [];
    for (let load = 10; load <= 120; load += 5) {
      const loadRatio = load / 100;
      // Formula approximating motor efficiency curve:
      // Losses = constant iron/mech losses + variable copper losses (proportional to load^2)
      // eta = (P_out) / (P_out + P_iron + P_copper * loadRatio^2)

      const calcEta = (nominalEta: number) => {
        const pLossNominal = (1 - nominalEta) / nominalEta;
        const pIron = 0.35 * pLossNominal;
        const pCopperNominal = 0.65 * pLossNominal;
        const currentLoss = pIron + pCopperNominal * Math.pow(loadRatio, 2);
        const eta = loadRatio / (loadRatio + currentLoss);
        return +(eta * 100).toFixed(2);
      };

      points.push({
        load,
        IE1: calcEta(0.925),
        IE2: calcEta(0.940),
        IE3: calcEta(0.951),
        IE4: calcEta(0.960),
      });
    }
    return points;
  }, []);

  // Compute metrics at current load
  const currentMetrics = useMemo(() => {
    const loadRatio = currentLoadPercent / 100;
    const pShaft = ratedPowerKw * loadRatio;

    const calcLoss = (nominalEta: number) => {
      const pLossNominal = (1 - nominalEta) / nominalEta;
      const pIron = 0.35 * pLossNominal;
      const pCopperNominal = 0.65 * pLossNominal;
      const currentLossRatio = pIron + pCopperNominal * Math.pow(loadRatio, 2);
      const eta = loadRatio / (loadRatio + currentLossRatio);
      const pElec = pShaft / eta;
      const pLoss = pElec - pShaft;
      return { eta: +(eta * 100).toFixed(2), pLoss: +pLoss.toFixed(2), pElec: +pElec.toFixed(2) };
    };

    return {
      ie1: calcLoss(0.925),
      ie2: calcLoss(0.940),
      ie3: calcLoss(0.951),
      ie4: calcLoss(0.960),
      pShaft: +pShaft.toFixed(1)
    };
  }, [ratedPowerKw, currentLoadPercent]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Norme CEI 60034-30-1 & Électrotechnique Industrielle
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Courbes de Rendement Moteur (IE1 à IE4) en Fonction de la Charge
          </h4>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-emerald-400 border border-emerald-900 font-bold">
          Moteur {ratedPowerKw} kW — 4 Pôles
        </span>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Taux de charge mécanique</span>
            <span className="text-cyan-400 font-mono font-bold">{currentLoadPercent} %</span>
          </div>
          <input
            type="range"
            min="20"
            max="115"
            step="5"
            value={currentLoadPercent}
            onChange={(e) => setCurrentLoadPercent(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>20% (Sous-charge)</span>
            <span>75-100% (Zone optimale)</span>
            <span>115%</span>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Puissance nominale moteur</span>
            <span className="text-cyan-400 font-mono font-bold">{ratedPowerKw} kW</span>
          </div>
          <div className="flex gap-2 mt-1">
            {[15, 37, 55, 90, 160].map(kw => (
              <button
                key={kw}
                onClick={() => setRatedPowerKw(kw)}
                className={`px-3 py-1 text-xs rounded font-mono font-bold transition ${
                  ratedPowerKw === kw
                    ? 'bg-cyan-500 text-slate-950 shadow'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {kw} kW
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Grid at Active Load */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-center">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Classe IE1 (Standard)</span>
          <span className="text-xl font-bold font-mono text-slate-400 mt-0.5 block">{currentMetrics.ie1.eta}%</span>
          <span className="text-[10px] font-mono text-rose-400">Pertes : {currentMetrics.ie1.pLoss} kW</span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-center">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Classe IE2 (Haut Rend.)</span>
          <span className="text-xl font-bold font-mono text-blue-400 mt-0.5 block">{currentMetrics.ie2.eta}%</span>
          <span className="text-[10px] font-mono text-amber-400">Pertes : {currentMetrics.ie2.pLoss} kW</span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-center">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Classe IE3 (Premium)</span>
          <span className="text-xl font-bold font-mono text-cyan-400 mt-0.5 block">{currentMetrics.ie3.eta}%</span>
          <span className="text-[10px] font-mono text-emerald-400">Pertes : {currentMetrics.ie3.pLoss} kW</span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-cyan-500/40 text-center shadow-lg shadow-cyan-950/20">
          <span className="text-[10px] font-mono uppercase text-emerald-400 block font-bold">Classe IE4 (Super Premium)</span>
          <span className="text-xl font-extrabold font-mono text-emerald-300 mt-0.5 block">{currentMetrics.ie4.eta}%</span>
          <span className="text-[10px] font-mono text-emerald-300 font-bold">Pertes : {currentMetrics.ie4.pLoss} kW</span>
        </div>
      </div>

      {/* Recharts Curves */}
      <div className="h-68 w-full bg-slate-950 rounded-xl p-3 border border-slate-800 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 15, right: 25, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="load"
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(v) => `${v}%`}
              label={{ value: 'Charge mécanique (%)', position: 'insideBottomRight', offset: -5, fill: '#64748b', fontSize: 10 }}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              domain={[80, 98]}
              tickFormatter={(v) => `${v}%`}
              label={{ value: 'Rendement η (%)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              labelFormatter={(l) => `Charge : ${l} %`}
              formatter={(val: any) => [`${val} %`, 'Rendement']}
            />
            <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
            <ReferenceLine x={currentLoadPercent} stroke="#06b6d4" strokeDasharray="4 4" label={{ value: `${currentLoadPercent}%`, fill: '#06b6d4', fontSize: 10 }} />
            <Line type="monotone" dataKey="IE1" stroke="#64748b" strokeWidth={1.5} dot={false} />
            <Line type="monotone" dataKey="IE2" stroke="#3b82f6" strokeWidth={1.5} dot={false} />
            <Line type="monotone" dataKey="IE3" stroke="#06b6d4" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="IE4" stroke="#10b981" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Explanatory note */}
      <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-white">Constat d'efficacité énergétique :</strong> Le rendement optimal d’un moteur électrique asynchrone se situe entre <strong>70% et 100%</strong> de charge. En dessous de 40% de charge (moteur surdimensionné), le rendement s'effondre et le facteur de puissance ($\cos \varphi$) chute drastiquement, entraînant une surconsommation d'énergie réactive pénalisée sur la facture.
        </div>
      </div>
    </div>
  );
};
