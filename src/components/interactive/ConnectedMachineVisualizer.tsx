import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, Cpu, Database, Play, Pause, RefreshCw, Zap, ShieldCheck } from 'lucide-react';

export const ConnectedMachineVisualizer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [hasAnomaly, setHasAnomaly] = useState(false);
  const [activeSensor, setActiveSensor] = useState<'vib' | 'temp' | 'curr' | 'edge' | null>(null);

  // Simulated live telemetry
  const [telemetry, setTelemetry] = useState({
    vibrationRms: 2.35,
    temperature: 68.2,
    current: 78.4,
    rpm: 1485,
    healthIndex: 96,
    packetCount: 1420
  });

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setTelemetry(prev => {
        const noise = (Math.random() - 0.5) * 0.08;
        const targetVib = hasAnomaly ? 5.82 : 2.35;
        const targetTemp = hasAnomaly ? 84.5 : 68.2;
        const targetCurr = hasAnomaly ? 86.1 : 78.4;
        const targetHI = hasAnomaly ? 48 : 96;

        return {
          vibrationRms: +(prev.vibrationRms * 0.9 + (targetVib + noise) * 0.1).toFixed(2),
          temperature: +(prev.temperature * 0.9 + (targetTemp + noise * 2) * 0.1).toFixed(1),
          current: +(prev.current * 0.9 + (targetCurr + noise * 1.5) * 0.1).toFixed(1),
          rpm: Math.round(1485 + (Math.random() - 0.5) * 6),
          healthIndex: Math.round(prev.healthIndex * 0.9 + targetHI * 0.1),
          packetCount: prev.packetCount + 1
        };
      });
    }, 800);

    return () => clearInterval(interval);
  }, [isPlaying, hasAnomaly]);

  const toggleAnomaly = () => {
    setHasAnomaly(prev => !prev);
  };

  const resetSimulation = () => {
    setHasAnomaly(false);
    setTelemetry({
      vibrationRms: 2.35,
      temperature: 68.2,
      current: 78.4,
      rpm: 1485,
      healthIndex: 96,
      packetCount: 1500
    });
  };

  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-950 to-slate-900 border border-cyan-500/30 p-5 md:p-7 shadow-2xl overflow-hidden backdrop-blur-md">
      {/* Background industrial grid glow */}
      <div className="absolute inset-0 bg-grid-pattern opacity-25 pointer-events-none" />
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-cyan-500/20 pb-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${hasAnomaly ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${hasAnomaly ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
            </span>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-semibold">
              IIoT Supervisory Bus — ISO 13374 / OPC UA
            </span>
          </div>
          <h3 className="text-lg md:text-xl font-bold text-white tracking-wide mt-1">
            Centrale Moto-Pompe Connectée & Télémétrie Edge
          </h3>
        </div>

        {/* Simulation control buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 transition"
            title={isPlaying ? 'Mettre en pause' : 'Reprendre'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-cyan-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{isPlaying ? 'Pause' : 'Lecture'}</span>
          </button>

          <button
            onClick={toggleAnomaly}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              hasAnomaly 
                ? 'bg-amber-950/70 border-amber-500/60 text-amber-200 hover:bg-amber-900/60' 
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-cyan-500/40'
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${hasAnomaly ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
            <span>{hasAnomaly ? 'Défaut Actif (BPFI)' : 'Injecter Anomalie'}</span>
          </button>

          <button
            onClick={resetSimulation}
            className="p-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition"
            title="Réinitialiser"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main visual architecture area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10 items-center">
        {/* Machine Schematic Interactive Graphic */}
        <div className="lg:col-span-8 bg-slate-950/70 rounded-xl border border-slate-800 p-4 relative overflow-hidden">
          <div className="text-[11px] font-mono text-slate-400 mb-2 flex justify-between">
            <span>SCHÉMA CINÉMATIQUE & DISPOSITION DES CAPTEURS</span>
            <span className="text-cyan-400">Cliquez sur un capteur pour inspecter</span>
          </div>

          <svg
            viewBox="0 0 680 260"
            className="w-full h-auto drop-shadow-md select-none"
          >
            <defs>
              <linearGradient id="motorGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="50%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="pumpGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0369a1" />
                <stop offset="50%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#075985" />
              </linearGradient>
              <linearGradient id="edgeGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1e1b4b" />
                <stop offset="100%" stopColor="#312e81" />
              </linearGradient>
              <pattern id="hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#334155" strokeWidth="1.5" />
              </pattern>
            </defs>

            {/* Baseplate / Socle de fixation */}
            <rect x="40" y="200" width="580" height="20" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="2" />
            <line x1="40" y1="210" x2="620" y2="210" stroke="#334155" strokeDasharray="4 4" />
            {/* Pieds machine avec goujons d'ancrage */}
            <rect x="70" y="180" width="30" height="20" fill="#334155" />
            <rect x="230" y="180" width="30" height="20" fill="#334155" />
            <rect x="420" y="180" width="30" height="20" fill="#334155" />
            <rect x="530" y="180" width="30" height="20" fill="#334155" />

            {/* MOTEUR ÉLECTRIQUE 55 kW */}
            <rect x="60" y="70" width="210" height="110" rx="8" fill="url(#motorGrad)" stroke="#38bdf8" strokeWidth="2" />
            {/* Ailettes de refroidissement du stator */}
            {[...Array(9)].map((_, i) => (
              <line key={i} x1={75 + i * 20} y1="70" x2={75 + i * 20} y2="180" stroke="#475569" strokeWidth="2" />
            ))}
            {/* Capot ventilateur arrière */}
            <path d="M 60,85 C 45,85 45,165 60,165 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Boîte à bornes électrique */}
            <rect x="130" y="48" width="60" height="22" rx="3" fill="#1e293b" stroke="#0ea5e9" strokeWidth="1.5" />
            <text x="160" y="63" fill="#38bdf8" fontSize="10" textAnchor="middle" fontFamily="monospace" fontWeight="bold">55 kW</text>
            <text x="165" y="130" fill="#f8fafc" fontSize="13" textAnchor="middle" fontWeight="bold" letterSpacing="1">MOTEUR ASYNCHRONE</text>
            <text x="165" y="148" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="monospace">1480 tr/min — IE3</text>

            {/* ARBRE & MANCHON D'ACCOUPLEMENT FLEXIBLE */}
            <rect x="270" y="115" width="40" height="20" fill="#64748b" />
            {/* Accouplement élastique */}
            <rect x="310" y="105" width="30" height="40" rx="4" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
            <rect x="340" y="115" width="40" height="20" fill="#64748b" />

            {/* Rotation Arrow Indicator on shaft */}
            {isPlaying && (
              <g transform="translate(325, 85)">
                <path d="M -12,0 A 12,12 0 1,1 10,6" fill="none" stroke="#06b6d4" strokeWidth="2" strokeDasharray="3 2" />
                <polygon points="10,2 14,8 8,9" fill="#06b6d4" />
              </g>
            )}

            {/* CORPS DE POMPE CENTRIFUGE */}
            <path d="M 380,95 L 430,70 L 430,40 L 480,40 L 480,70 L 530,95 L 560,150 L 540,180 L 400,180 Z" fill="url(#pumpGrad)" stroke="#38bdf8" strokeWidth="2" />
            {/* Bride d'aspiration axiale */}
            <rect x="560" y="115" width="35" height="40" rx="3" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Bride de refoulement verticale */}
            <rect x="420" y="28" width="70" height="14" rx="2" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="465" y="130" fill="#ffffff" fontSize="12" textAnchor="middle" fontWeight="bold">POMPE CENTRIFUGE</text>
            <text x="465" y="145" fill="#bae6fd" fontSize="9" textAnchor="middle" fontFamily="monospace">DN 125 — 16 bar</text>

            {/* CAPTEUR 1 : ACCÉLÉROMÈTRE PIÉZOÉLECTRIQUE (PALIER AVANT) */}
            <g
              className="cursor-pointer group"
              onClick={() => setActiveSensor(activeSensor === 'vib' ? null : 'vib')}
            >
              <circle cx="260" cy="100" r="14" fill={activeSensor === 'vib' ? '#06b6d4' : '#0f172a'} stroke={hasAnomaly ? '#f59e0b' : '#06b6d4'} strokeWidth="2" className={hasAnomaly ? 'animate-pulse' : ''} />
              <Activity x="252" y="92" className={`w-4 h-4 ${hasAnomaly ? 'text-amber-400' : 'text-cyan-300'}`} />
              <text x="260" y="80" fill={hasAnomaly ? '#f59e0b' : '#38bdf8'} fontSize="10" textAnchor="middle" fontWeight="bold" fontFamily="monospace">S1: VIB</text>
              {/* Câble capteur vers Edge */}
              <path d="M 260,114 Q 280,160 330,165" fill="none" stroke={hasAnomaly ? '#f59e0b' : '#06b6d4'} strokeWidth="1.5" strokeDasharray="3 3" />
            </g>

            {/* CAPTEUR 2 : SONDE THERMIQUE PT100 (STATOR) */}
            <g
              className="cursor-pointer group"
              onClick={() => setActiveSensor(activeSensor === 'temp' ? null : 'temp')}
            >
              <circle cx="160" cy="95" r="14" fill={activeSensor === 'temp' ? '#0ea5e9' : '#0f172a'} stroke="#0ea5e9" strokeWidth="2" />
              <Zap x="152" y="87" className="w-4 h-4 text-sky-400" />
              <text x="160" y="82" fill="#38bdf8" fontSize="10" textAnchor="middle" fontWeight="bold" fontFamily="monospace">S2: PT100</text>
              <path d="M 160,109 Q 180,170 330,168" fill="none" stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="3 3" />
            </g>

            {/* PASSERELLE EDGE IIoT (CONVERGENCE DES SIGNAUX) */}
            <g
              className="cursor-pointer group"
              onClick={() => setActiveSensor(activeSensor === 'edge' ? null : 'edge')}
            >
              <rect x="330" y="155" width="70" height="35" rx="5" fill="url(#edgeGrad)" stroke="#818cf8" strokeWidth="2" />
              <text x="365" y="172" fill="#e0e7ff" fontSize="10" textAnchor="middle" fontWeight="bold" fontFamily="monospace">EDGE GATEWAY</text>
              <text x="365" y="184" fill="#a5b4fc" fontSize="8" textAnchor="middle" fontFamily="monospace">OPC UA / MQTT</text>
              {/* Blinking TX LED */}
              <circle cx="390" cy="162" r="3" fill={isPlaying ? '#34d399' : '#64748b'} className={isPlaying ? 'animate-ping' : ''} />
            </g>

            {/* CÂBLE ETHERNET INDUSTRIEL DU GATEWAY VERS LE CLOUD */}
            <path d="M 400,170 L 610,170 L 610,70 L 630,70" fill="none" stroke="#818cf8" strokeWidth="2" strokeDasharray={isPlaying ? '6 4' : 'none'} />
            <circle cx="630" cy="70" r="14" fill="#1e1b4b" stroke="#a855f7" strokeWidth="2" />
            <Database x="622" y="62" className="w-4 h-4 text-purple-400" />
            <text x="630" y="52" fill="#c084fc" fontSize="9" textAnchor="middle" fontWeight="bold" fontFamily="monospace">GMAO / CLOUD</text>

            {/* Simulated moving data packet along the bus */}
            {isPlaying && (
              <circle r="4" fill="#38bdf8" className="animate-pulse">
                <animateMotion
                  path="M 260,114 Q 280,160 330,165 L 400,170 L 610,170 L 610,70 L 630,70"
                  dur="2.5s"
                  repeatCount="indefinite"
                />
              </circle>
            )}
          </svg>

          {/* Interactive sensor detail popover */}
          {activeSensor && (
            <div className="mt-3 p-3 bg-slate-900/90 rounded-lg border border-cyan-500/40 text-xs flex items-start justify-between gap-3 animate-fadeIn">
              <div>
                <span className="font-bold text-cyan-300 font-mono">
                  {activeSensor === 'vib' && 'Capteur Piézoélectrique ICP — Palier Avant'}
                  {activeSensor === 'temp' && 'Sonde RTD PT100 Classe A — Enroulement Stator'}
                  {activeSensor === 'edge' && 'Calculateur Edge Industriel — Protocole OPC UA & MQTT'}
                </span>
                <p className="text-slate-300 mt-1">
                  {activeSensor === 'vib' && 'Échantillonnage continu à 25.6 kHz. Permet le calcul du RMS global selon ISO 20816 et la FFT avec extraction de BPFI (121.75 Hz pour SKF 6312 à 1 480 tr/min).'}
                  {activeSensor === 'temp' && 'Surveillance thermique pour détection des pertes Joules statoriques et surcharge mécanique. Seuil d’alarme classe F : 90°C.'}
                  {activeSensor === 'edge' && 'Filtrage temporel local, extraction des indicateurs statistiques (RMS, Kurtosis, Facteur de crête) et synchronisation vers la GMAO 4.0.'}
                </p>
              </div>
              <button
                onClick={() => setActiveSensor(null)}
                className="text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-800"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* Live Telemetry Display & KPIs */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {/* Health Index Card */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono uppercase text-slate-400">Indice de Santé (Health Index)</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className={`text-3xl font-extrabold tracking-tight font-mono ${
                  telemetry.healthIndex > 80 ? 'text-emerald-400' : telemetry.healthIndex > 50 ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  {telemetry.healthIndex}%
                </span>
                <span className="text-xs text-slate-400">
                  {telemetry.healthIndex > 80 ? 'État Optimal' : 'Alerte Dégradation'}
                </span>
              </div>
            </div>
            <div className={`p-3 rounded-xl ${telemetry.healthIndex > 80 ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30' : 'bg-amber-950/60 text-amber-400 border border-amber-500/30'}`}>
              {telemetry.healthIndex > 80 ? <ShieldCheck className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6 animate-bounce" />}
            </div>
          </div>

          {/* Vibration RMS Card */}
          <div className={`p-3.5 rounded-xl border transition ${
            telemetry.vibrationRms > 4.5 
              ? 'bg-amber-950/40 border-amber-500/50 shadow-lg shadow-amber-950/30' 
              : 'bg-slate-950/80 border-slate-800'
          }`}>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-mono">Vibration v_RMS (ISO 20816)</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                telemetry.vibrationRms > 4.5 ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
              }`}>
                {telemetry.vibrationRms > 4.5 ? 'ZONE C : ALERTE' : 'ZONE B : BON'}
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-white">{telemetry.vibrationRms}</span>
              <span className="text-xs text-slate-400">mm/s</span>
            </div>
            {/* Threshold progress bar */}
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden flex">
              <div className="bg-emerald-500 h-full" style={{ width: '40%' }} title="Zone A/B" />
              <div className="bg-amber-500 h-full" style={{ width: '35%' }} title="Zone C" />
              <div className="bg-rose-500 h-full" style={{ width: '25%' }} title="Zone D" />
            </div>
          </div>

          {/* Temperature & Current mini grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 block">Temp. Stator</span>
              <span className="text-xl font-bold font-mono text-cyan-400 mt-1 block">
                {telemetry.temperature} <span className="text-xs font-normal text-slate-400">°C</span>
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 block">Courant Phase</span>
              <span className="text-xl font-bold font-mono text-cyan-400 mt-1 block">
                {telemetry.current} <span className="text-xs font-normal text-slate-400">A</span>
              </span>
            </div>
          </div>

          {/* MQTT telemetry stream ticker */}
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
            <div className="flex items-center gap-1.5 truncate">
              <Cpu className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="truncate">mqtt://factory-iot/spBv1.0/pump55</span>
            </div>
            <span className="text-indigo-400 font-bold shrink-0">#{telemetry.packetCount}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>Protocole conforme : ISO 13374 (MIMOSA CBM) & IEC 62541 (OPC UA)</span>
        <span className="text-cyan-400/80 font-mono">Modélisation mathématique en direct (Données de simulation représentatives)</span>
      </div>
    </div>
  );
};
