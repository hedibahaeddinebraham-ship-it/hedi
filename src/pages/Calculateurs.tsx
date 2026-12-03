import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator,
  Activity,
  Zap,
  BarChart2,
  TrendingUp,
  Search,
  HeartPulse,
  Compass,
  Sliders,
  Layers,
  Cpu,
  ArrowRight,
  ChevronRight
} from 'lucide-react';

// Interactive components
import { OEECalculator } from '../components/interactive/OEECalculator';
import { LCCCalculator } from '../components/interactive/LCCCalculator';
import { BearingFrequencyCalculator } from '../components/interactive/BearingFrequencyCalculator';
import { EnergySavingsCalculator } from '../components/interactive/EnergySavingsCalculator';
import { FFTSimulator } from '../components/interactive/FFTSimulator';
import { RULDegradationSimulator } from '../components/interactive/RULDegradationSimulator';
import { ReliabilityCurveSimulator } from '../components/interactive/ReliabilityCurveSimulator';
import { MotorEfficiencyCurve } from '../components/interactive/MotorEfficiencyCurve';

type SimKey = 'oee' | 'lcc' | 'bearing' | 'energy' | 'fft' | 'rul' | 'reliability' | 'motor';

const SIMULATORS: {
  key: SimKey;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  borderColor: string;
  bgColor: string;
  module: string;
  modulePath: string;
  description: string;
  standards: string[];
}[] = [
  {
    key: 'oee',
    title: 'Calculateur TRS / OEE',
    subtitle: 'Taux de Rendement Synthétique',
    icon: <BarChart2 className="w-6 h-6" />,
    color: 'text-indigo-400',
    borderColor: 'border-indigo-500/40',
    bgColor: 'bg-indigo-950/40',
    module: 'Module 3 — Lean Maintenance',
    modulePath: '/module-3',
    description: 'Calculez le TRS (OEE) interactif selon la formule Nakajima : Disponibilité × Performance × Qualité. Identifiez les 6 Grandes Pertes.',
    standards: ['Nakajima 1988', 'JIPM'],
  },
  {
    key: 'lcc',
    title: 'Calculateur LCC',
    subtitle: 'Life Cycle Cost — Coût du Cycle de Vie',
    icon: <Calculator className="w-6 h-6" />,
    color: 'text-cyan-400',
    borderColor: 'border-cyan-500/40',
    bgColor: 'bg-cyan-950/40',
    module: 'Module 1 — Fondamentaux',
    modulePath: '/module-1',
    description: 'Estimez le coût total de possession (TCO) sur la durée de vie d\'un équipement : CAPEX, OPEX, coûts de maintenance et de défaillance.',
    standards: ['IEC 60300-3-3', 'NF EN 13306'],
  },
  {
    key: 'bearing',
    title: 'Calculateur Fréquences Roulements',
    subtitle: 'BPFO, BPFI, BSF, FTF — Défauts roulements',
    icon: <Search className="w-6 h-6" />,
    color: 'text-amber-400',
    borderColor: 'border-amber-500/40',
    bgColor: 'bg-amber-950/40',
    module: 'Module 4 — Maintenance Prédictive',
    modulePath: '/module-4',
    description: 'Calculez les fréquences caractéristiques de défauts de roulements (BPFO, BPFI, BSF, FTF) à partir de la géométrie et de la vitesse de rotation.',
    standards: ['ISO 13373-2', 'Harris 1991'],
  },
  {
    key: 'energy',
    title: 'Calculateur Économies Énergétiques',
    subtitle: 'Remplacement moteur IE1→IE3/IE4, VFD',
    icon: <Zap className="w-6 h-6" />,
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500/40',
    bgColor: 'bg-emerald-950/40',
    module: 'Module 6 — Management Énergétique',
    modulePath: '/module-6',
    description: 'Estimez les économies d\'énergie (kWh/an), financières (€/an) et les émissions CO₂ évitées par remplacement de moteur ou installation de variateur.',
    standards: ['ISO 50001:2018', 'IEC 60034-30-1'],
  },
  {
    key: 'fft',
    title: 'Simulateur FFT Vibratoire',
    subtitle: 'Analyse spectrale — Détection de défauts',
    icon: <Activity className="w-6 h-6" />,
    color: 'text-blue-400',
    borderColor: 'border-blue-500/40',
    bgColor: 'bg-blue-950/40',
    module: 'Module 4 — Maintenance Prédictive',
    modulePath: '/module-4',
    description: 'Visualisez l\'analyse spectrale FFT d\'un signal vibratoire et identifiez les fréquences caractéristiques de défauts (balourd, désalignement, roulements).',
    standards: ['ISO 20816', 'ISO 13373'],
  },
  {
    key: 'rul',
    title: 'Simulateur RUL / Pronostic',
    subtitle: 'Remaining Useful Life — Dégradation',
    icon: <TrendingUp className="w-6 h-6" />,
    color: 'text-teal-400',
    borderColor: 'border-teal-500/40',
    bgColor: 'bg-teal-950/40',
    module: 'Module 5 — PHM & Santé',
    modulePath: '/module-5',
    description: 'Simulez la trajectoire de dégradation d\'un équipement et estimez sa Durée de Vie Résiduelle (RUL) avec intervalles de confiance probabilistes.',
    standards: ['ISO 13381-1', 'SAE JA6268'],
  },
  {
    key: 'reliability',
    title: 'Simulateur Courbe de Fiabilité',
    subtitle: 'Loi de Weibull — Courbe en baignoire',
    icon: <Cpu className="w-6 h-6" />,
    color: 'text-purple-400',
    borderColor: 'border-purple-500/40',
    bgColor: 'bg-purple-950/40',
    module: 'Module 1 — Fondamentaux',
    modulePath: '/module-1',
    description: 'Modélisez la fiabilité R(t), la fonction de défaillance F(t) et le taux d\'aléa h(t) selon la loi de Weibull à deux paramètres (β, η).',
    standards: ['IEC 61649', 'NF EN 13306'],
  },
  {
    key: 'motor',
    title: 'Courbes Performances Moteur',
    subtitle: 'η, cos φ, Couple — Moteurs IE1–IE5',
    icon: <Sliders className="w-6 h-6" />,
    color: 'text-orange-400',
    borderColor: 'border-orange-500/40',
    bgColor: 'bg-orange-950/40',
    module: 'Module 6 — Management Énergétique',
    modulePath: '/module-6',
    description: 'Visualisez et comparez les courbes d\'efficacité (η), facteur de puissance (cos φ) et couple en fonction de la charge pour les classes IE1 à IE4.',
    standards: ['IEC 60034-30-1', 'Règlement UE 2019/1781'],
  },
];

const COMPONENT_MAP: Record<SimKey, React.ReactNode> = {
  oee: <OEECalculator />,
  lcc: <LCCCalculator />,
  bearing: <BearingFrequencyCalculator />,
  energy: <EnergySavingsCalculator />,
  fft: <FFTSimulator />,
  rul: <RULDegradationSimulator />,
  reliability: <ReliabilityCurveSimulator />,
  motor: <MotorEfficiencyCurve />,
};

export const Calculateurs: React.FC = () => {
  const [activeSimulator, setActiveSimulator] = useState<SimKey | null>(null);

  const activeSim = activeSimulator ? SIMULATORS.find(s => s.key === activeSimulator) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-slate-900/90 via-blue-950/30 to-slate-900/90 rounded-2xl border border-blue-500/20 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 rounded-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-blue-950/80 border border-blue-500/40">
              <Calculator className="w-6 h-6 text-blue-400" />
            </div>
            <span className="text-xs font-bold text-blue-400 tracking-[0.2em] uppercase">Outils Interactifs</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Simulateurs & <span className="text-blue-400">Calculateurs</span>
          </h1>
          <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
            Huit outils de calcul et de simulation interactifs couvrant les domaines clés de la maintenance industrielle : 
            fiabilité, prédictif, lean, PHM et management énergétique. Sélectionnez un simulateur pour l'activer.
          </p>
          <div className="flex items-center gap-2 mt-4 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>8 simulateurs disponibles — Calculs en temps réel dans le navigateur</span>
          </div>
        </div>
      </div>

      {/* Simulator Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {SIMULATORS.map(sim => (
          <button
            key={sim.key}
            onClick={() => setActiveSimulator(sim.key === activeSimulator ? null : sim.key)}
            className={`text-left p-5 rounded-xl border transition-all group ${
              activeSimulator === sim.key
                ? `${sim.bgColor} ${sim.borderColor} shadow-lg`
                : 'bg-slate-900/60 border-slate-700/50 hover:border-slate-600 hover:bg-slate-800/60'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition ${
              activeSimulator === sim.key ? `${sim.bgColor} ${sim.color}` : 'bg-slate-800 text-slate-400 group-hover:text-slate-200'
            }`}>
              {sim.icon}
            </div>
            <div className={`font-bold text-sm mb-0.5 transition ${activeSimulator === sim.key ? 'text-white' : 'text-slate-200'}`}>
              {sim.title}
            </div>
            <div className={`text-xs mb-2 transition ${activeSimulator === sim.key ? sim.color : 'text-slate-500'}`}>
              {sim.subtitle}
            </div>
            <div className="text-[11px] text-slate-400 leading-relaxed hidden sm:block">
              {sim.description.slice(0, 80)}…
            </div>
            <div className="flex items-center gap-1 mt-2">
              {sim.standards.map(s => (
                <span key={s} className={`text-[10px] px-1.5 py-0.5 rounded border ${
                  activeSimulator === sim.key ? `${sim.bgColor} ${sim.borderColor} ${sim.color}` : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}>{s}</span>
              ))}
            </div>
            {activeSimulator === sim.key && (
              <div className={`mt-3 flex items-center gap-1 text-xs font-semibold ${sim.color}`}>
                <span>Simulateur actif</span>
                <ChevronRight className="w-3 h-3" />
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Active Simulator Panel */}
      {activeSimulator && activeSim && (
        <div className="space-y-4">
          <div className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl ${activeSim.bgColor} border ${activeSim.borderColor}`}>
            <div>
              <div className="flex items-center gap-2">
                <span className={activeSim.color}>{activeSim.icon}</span>
                <h2 className="text-lg font-black text-white">{activeSim.title}</h2>
              </div>
              <p className="text-xs text-slate-300 mt-0.5 max-w-2xl">{activeSim.description}</p>
            </div>
            <Link
              to={activeSim.modulePath}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border ${activeSim.borderColor} ${activeSim.color} hover:bg-slate-800/40 transition`}
            >
              Voir le module complet <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="rounded-xl border border-slate-700/50 bg-slate-900/40 p-4 sm:p-6">
            {COMPONENT_MAP[activeSimulator]}
          </div>
        </div>
      )}

      {/* Quick Navigation */}
      {!activeSimulator && (
        <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-700/50">
          <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            Accéder aux modules pour plus de détails contextuels
          </h3>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { label: 'Module 1 : Fiabilité & FMDS', path: '/module-1', color: 'text-cyan-400 border-cyan-500/30', icon: <Cpu className="w-4 h-4" /> },
              { label: 'Module 3 : Lean & TPM', path: '/module-3', color: 'text-indigo-400 border-indigo-500/30', icon: <Compass className="w-4 h-4" /> },
              { label: 'Module 4 : Maintenance Prédictive', path: '/module-4', color: 'text-amber-400 border-amber-500/30', icon: <Sliders className="w-4 h-4" /> },
              { label: 'Module 5 : PHM & Santé', path: '/module-5', color: 'text-teal-400 border-teal-500/30', icon: <HeartPulse className="w-4 h-4" /> },
              { label: 'Module 6 : Management Énergétique', path: '/module-6', color: 'text-emerald-400 border-emerald-500/30', icon: <Zap className="w-4 h-4" /> },
              { label: 'Module 2 : Maintenance 4.0 & GMAO', path: '/module-2', color: 'text-blue-400 border-blue-500/30', icon: <Layers className="w-4 h-4" /> },
            ].map(l => (
              <Link key={l.path} to={l.path} className={`flex items-center gap-2 p-3 rounded-lg bg-slate-800/60 border ${l.color} text-sm hover:bg-slate-700/60 transition`}>
                <span className={l.color.split(' ')[0]}>{l.icon}</span>
                <span className="text-slate-200 text-xs font-medium">{l.label}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-auto text-slate-500" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
