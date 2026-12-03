import React, { useState, useMemo } from 'react';
import { Calculator, RotateCcw, HelpCircle, Layers } from 'lucide-react';

interface BearingPreset {
  name: string;
  n: number; // number of balls
  d: number; // ball diameter mm
  D: number; // pitch diameter mm
  alpha: number; // contact angle deg
}

const PRESETS: BearingPreset[] = [
  { name: 'SKF 6312 (Cas 1 - Moteur 55kW)', n: 8, d: 22.0, D: 95.0, alpha: 0 },
  { name: 'SKF 6205 (Moteur standard 4kW)', n: 9, d: 7.94, D: 38.5, alpha: 0 },
  { name: 'SKF 7310-BEP (Contact oblique)', n: 12, d: 17.46, D: 80.0, alpha: 40 },
  { name: 'FAG 22216 (Rouleaux sphériques)', n: 16, d: 20.0, D: 105.0, alpha: 12 }
];

export const BearingFrequencyCalculator: React.FC = () => {
  const [rpm, setRpm] = useState<number>(1480);
  const [n, setN] = useState<number>(8);
  const [d, setD] = useState<number>(22.0);
  const [D, setPitchD] = useState<number>(95.0);
  const [alphaDeg, setAlphaDeg] = useState<number>(0);

  const applyPreset = (p: BearingPreset) => {
    setN(p.n);
    setD(p.d);
    setPitchD(p.D);
    setAlphaDeg(p.alpha);
  };

  // Calculations
  const results = useMemo(() => {
    const fr = rpm / 60; // Hz
    const alphaRad = (alphaDeg * Math.PI) / 180;
    const cosAlpha = Math.cos(alphaRad);
    const ratio = d / D;

    // BPFO: Ball Pass Frequency Outer Race
    const bpfo = (n / 2) * fr * (1 - ratio * cosAlpha);
    // BPFI: Ball Pass Frequency Inner Race
    const bpfi = (n / 2) * fr * (1 + ratio * cosAlpha);
    // BSF: Ball Spin Frequency (défaut sur élément roulant)
    const bsf = (D / (2 * d)) * fr * (1 - Math.pow(ratio * cosAlpha, 2));
    // FTF: Fundamental Train Frequency (cage)
    const ftf = 0.5 * fr * (1 - ratio * cosAlpha);

    return {
      fr: +fr.toFixed(2),
      bpfo: +bpfo.toFixed(2),
      bpfi: +bpfi.toFixed(2),
      bsf: +bsf.toFixed(2),
      ftf: +ftf.toFixed(2),
      ratioBpfo: +(bpfo / fr).toFixed(2),
      ratioBpfi: +(bpfi / fr).toFixed(2),
    };
  }, [rpm, n, d, D, alphaDeg]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Cinématique des Paliers de Roulement — Norme ISO 13373-2
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Calculateur des Fréquences Caractéristiques de Défaut (BPFO, BPFI, BSF, FTF)
          </h4>
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-xs font-mono text-slate-400">Préréglages industriels :</span>
        {PRESETS.map((p, i) => (
          <button
            key={i}
            onClick={() => applyPreset(p)}
            className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/50 text-xs font-mono transition"
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Inputs Form */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
            Vitesse N (tr/min)
          </label>
          <input
            type="number"
            value={rpm}
            onChange={(e) => setRpm(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-white font-mono font-bold text-sm focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
            Nb d’éléments (n)
          </label>
          <input
            type="number"
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-white font-mono font-bold text-sm focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
            Diamètre billes d (mm)
          </label>
          <input
            type="number"
            step="0.1"
            value={d}
            onChange={(e) => setD(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-white font-mono font-bold text-sm focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
            Diamètre primitif D (mm)
          </label>
          <input
            type="number"
            step="0.5"
            value={D}
            onChange={(e) => setPitchD(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-white font-mono font-bold text-sm focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
            Angle contact α (degrés)
          </label>
          <input
            type="number"
            value={alphaDeg}
            onChange={(e) => setAlphaDeg(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-white font-mono font-bold text-sm focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Calculated Output Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-mono uppercase text-cyan-400 font-bold">BPFO (Bague Extérieure)</span>
            <span className="text-[10px] font-mono text-slate-400">{results.ratioBpfo} × fr</span>
          </div>
          <span className="text-3xl font-extrabold font-mono text-white block mt-1">
            {results.bpfo} <span className="text-sm font-normal text-slate-400">Hz</span>
          </span>
          <p className="text-[11px] text-slate-400 mt-1">
            Défaut sur la piste extérieure fixe (chocs réguliers sans modulation).
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 shadow-lg shadow-amber-950/20">
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-mono uppercase text-amber-400 font-bold">BPFI (Bague Intérieure)</span>
            <span className="text-[10px] font-mono text-slate-400">{results.ratioBpfi} × fr</span>
          </div>
          <span className="text-3xl font-extrabold font-mono text-amber-300 block mt-1">
            {results.bpfi} <span className="text-sm font-normal text-slate-400">Hz</span>
          </span>
          <p className="text-[11px] text-slate-400 mt-1">
            Défaut sur la piste tournante : modulé en amplitude à la fréquence fr ({results.fr} Hz).
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-mono uppercase text-indigo-400 font-bold">BSF (Élément Roulant)</span>
            <span className="text-[10px] font-mono text-slate-400">Rotation bille</span>
          </div>
          <span className="text-3xl font-extrabold font-mono text-white block mt-1">
            {results.bsf} <span className="text-sm font-normal text-slate-400">Hz</span>
          </span>
          <p className="text-[11px] text-slate-400 mt-1">
            Écaillage sur une bille : impacte alternativement bague interne et externe (2 × BSF).
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-mono uppercase text-purple-400 font-bold">FTF (Cage)</span>
            <span className="text-[10px] font-mono text-slate-400">&lt; 0.5 × fr</span>
          </div>
          <span className="text-3xl font-extrabold font-mono text-white block mt-1">
            {results.ftf} <span className="text-sm font-normal text-slate-400">Hz</span>
          </span>
          <p className="text-[11px] text-slate-400 mt-1">
            Fréquence de rotation de la cage portant les billes (fissure de cage, rupture de pont).
          </p>
        </div>
      </div>

      {/* Mathematical formula display */}
      <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs font-mono text-slate-300 grid grid-cols-1 md:grid-cols-2 gap-2">
        <div>
          <span className="text-cyan-400 font-bold">Formule BPFO :</span> f_BPFO = (n/2) · fr · (1 - (d/D)·cos α)
        </div>
        <div>
          <span className="text-amber-400 font-bold">Formule BPFI :</span> f_BPFI = (n/2) · fr · (1 + (d/D)·cos α)
        </div>
      </div>
    </div>
  );
};
