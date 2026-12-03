import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { Activity, Sliders, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { SKF_6312_SPEC, computeBearingFrequencies } from '../../utils/bearingKinematics';

export const FFTSimulator: React.FC = () => {
  const [rpm, setRpm] = useState<number>(SKF_6312_SPEC.rpm); // tr/min
  const [faultType, setFaultType] = useState<'healthy' | 'unbalance' | 'misalignment' | 'bearing_bpfi'>('bearing_bpfi');

  // Fréquences cinématiques exactes du roulement SKF 6312 (Z=8, dw=22.225 mm, Dm=95 mm, α=0°)
  const bearing = useMemo(
    () => computeBearingFrequencies({ ...SKF_6312_SPEC, rpm }),
    [rpm]
  );
  const fr = bearing.fr;
  const bpfi = bearing.bpfi;

  // Generate simulated spectral data points (0 to 250 Hz)
  const spectrumData = useMemo(() => {
    const points = [];
    const maxFreq = 220;
    const step = 1;

    for (let f = 0; f <= maxFreq; f += step) {
      // Noise floor (0.1 to 0.3 mm/s)
      let amplitude = 0.15 + (Math.sin(f * 0.4) * 0.05 + Math.cos(f * 0.7) * 0.05);

      // Fundamental 1X (Rotational speed)
      const diff1X = Math.abs(f - fr);
      if (diff1X < 2) {
        amplitude += (faultType === 'unbalance' ? 4.8 : 1.2) * Math.exp(-Math.pow(diff1X / 0.8, 2));
      }

      // Harmonic 2X (2 * fr)
      const diff2X = Math.abs(f - 2 * fr);
      if (diff2X < 2) {
        amplitude += (faultType === 'misalignment' ? 4.2 : 0.6) * Math.exp(-Math.pow(diff2X / 0.8, 2));
      }

      // Harmonic 3X (3 * fr)
      const diff3X = Math.abs(f - 3 * fr);
      if (diff3X < 2) {
        amplitude += 0.3 * Math.exp(-Math.pow(diff3X / 0.8, 2));
      }

      // Bearing fault BPFI and its sidebands at +/- fr
      if (faultType === 'bearing_bpfi') {
        // Main BPFI peak
        const diffBpfi = Math.abs(f - bpfi);
        if (diffBpfi < 2.5) {
          amplitude += 3.6 * Math.exp(-Math.pow(diffBpfi / 0.9, 2));
        }
        // Left sideband BPFI - fr
        const diffSideL = Math.abs(f - (bpfi - fr));
        if (diffSideL < 2) {
          amplitude += 1.4 * Math.exp(-Math.pow(diffSideL / 0.8, 2));
        }
        // Right sideband BPFI + fr
        const diffSideR = Math.abs(f - (bpfi + fr));
        if (diffSideR < 2) {
          amplitude += 1.3 * Math.exp(-Math.pow(diffSideR / 0.8, 2));
        }
      }

      points.push({
        frequency: f,
        amplitude: +Math.max(amplitude, 0.05).toFixed(2),
      });
    }

    return points;
  }, [fr, bpfi, faultType]);

  // Overall calculated RMS and Kurtosis
  const { vRms, kurtosis } = useMemo(() => {
    let sumSq = 0;
    spectrumData.forEach(p => { sumSq += Math.pow(p.amplitude, 2); });
    const rms = Math.sqrt(sumSq / spectrumData.length) * 2.8;

    let k = 3.0;
    if (faultType === 'bearing_bpfi') k = 5.4;
    else if (faultType === 'unbalance') k = 2.8;
    else if (faultType === 'misalignment') k = 3.2;

    return { vRms: +rms.toFixed(2), kurtosis: k };
  }, [spectrumData, faultType]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Traitement Numérique du Signal Vibratoire — FFT & Spectre
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Simulateur FFT Interactif : Détection de Raies Fréquentielles & Harmoniques
          </h4>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-cyan-300 border border-slate-800">
          Fenêtrage de Hanning • Échantillonnage Shannon
        </span>
      </div>

      {/* Control bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-5 items-center">
        {/* RPM Slider */}
        <div className="md:col-span-5 p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300 font-medium">Vitesse de rotation (N)</span>
            <span className="text-cyan-400 font-mono font-bold">
              {rpm} tr/min ({fr.toFixed(2)} Hz)
            </span>
          </div>
          <input
            type="range"
            min="900"
            max="3000"
            step="10"
            value={rpm}
            onChange={(e) => setRpm(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>

        {/* Fault Selector Buttons */}
        <div className="md:col-span-7 flex flex-wrap gap-2">
          <button
            onClick={() => setFaultType('healthy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              faultType === 'healthy'
                ? 'bg-emerald-950 border-emerald-500 text-emerald-200'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            Machine Saine (Normal)
          </button>
          <button
            onClick={() => setFaultType('unbalance')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              faultType === 'unbalance'
                ? 'bg-blue-950 border-blue-500 text-blue-200'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            Balourd (Pic 1X)
          </button>
          <button
            onClick={() => setFaultType('misalignment')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              faultType === 'misalignment'
                ? 'bg-purple-950 border-purple-500 text-purple-200'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            Désalignement (Pic 2X)
          </button>
          <button
            onClick={() => setFaultType('bearing_bpfi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              faultType === 'bearing_bpfi'
                ? 'bg-amber-950 border-amber-500 text-amber-200 font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            Défaut Bague Interne (BPFI)
          </button>
        </div>
      </div>

      {/* KPI stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Fréquence Rotation (1X)</span>
          <span className="text-xl font-bold font-mono text-cyan-400 mt-0.5 block">{fr.toFixed(2)} Hz</span>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Fréquence BPFI Théorique</span>
          <span className="text-xl font-bold font-mono text-amber-400 mt-0.5 block">{bpfi} Hz</span>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Vitesse Efficace RMS</span>
          <span className={`text-xl font-bold font-mono mt-0.5 block ${vRms > 4.5 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {vRms} mm/s
          </span>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400">Kurtosis (Facteur Choc)</span>
          <span className={`text-xl font-bold font-mono mt-0.5 block ${kurtosis > 3.5 ? 'text-amber-400' : 'text-slate-300'}`}>
            {kurtosis}
          </span>
        </div>
      </div>

      {/* Spectrum Chart */}
      <div className="h-68 w-full bg-slate-950 rounded-xl p-3 border border-slate-800 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={spectrumData} margin={{ top: 15, right: 20, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="spectrumColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.7} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="frequency"
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(v) => `${v} Hz`}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              domain={[0, 5.5]}
              label={{ value: 'Amplitude (mm/s)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              labelFormatter={(label) => `Fréquence : ${label} Hz`}
              formatter={(val: any) => [`${val} mm/s`, 'Amplitude']}
            />
            {/* Reference Line for 1X */}
            <ReferenceLine x={Math.round(fr)} stroke="#38bdf8" strokeDasharray="3 3" label={{ value: `1X (${Math.round(fr)}Hz)`, fill: '#38bdf8', fontSize: 10, position: 'top' }} />
            {/* Reference Line for 2X */}
            <ReferenceLine x={Math.round(2 * fr)} stroke="#a855f7" strokeDasharray="3 3" label={{ value: `2X (${Math.round(2 * fr)}Hz)`, fill: '#a855f7', fontSize: 10, position: 'top' }} />
            {/* Reference Line for BPFI if active */}
            {faultType === 'bearing_bpfi' && (
              <ReferenceLine x={Math.round(bpfi)} stroke="#f59e0b" strokeWidth={2} label={{ value: `BPFI (${Math.round(bpfi)}Hz)`, fill: '#f59e0b', fontSize: 10, position: 'top' }} />
            )}
            <Area
              type="monotone"
              dataKey="amplitude"
              stroke="#06b6d4"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#spectrumColor)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Diagnostic explanation text */}
      <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs text-slate-300">
        <span className="font-bold text-white block mb-1">Interprétation spectrale :</span>
        {faultType === 'healthy' && 'Spectre équilibré avec un niveau de bruit de fond sous 0.3 mm/s et une raie 1X minime. Conforme Zone A/B ISO 20816.'}
        {faultType === 'unbalance' && 'Dominance absolue de la raie 1X à la fréquence de rotation (24.7 Hz). Signature typique d’un balourd rotorique.'}
        {faultType === 'misalignment' && 'Élévation marquée de la raie 2X (2 fois la vitesse de rotation) avec présence possible de 3X. Signature classique d’un défaut d’alignement angulaire ou parallèle.'}
        {faultType === 'bearing_bpfi' && `Présence d'un pic non synchrone à ${bpfi} Hz correspondant à la fréquence cinématique BPFI de la bague intérieure du roulement 6312, modulé par des bandes latérales à ± ${fr.toFixed(1)} Hz (fréquence de rotation). Indique un écaillage sur piste interne.`}
      </div>
    </div>
  );
};
