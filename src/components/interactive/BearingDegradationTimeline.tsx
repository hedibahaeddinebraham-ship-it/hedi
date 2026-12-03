import React, { useState } from 'react';
import { AlertCircle, Clock, Zap, Activity, Thermometer, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface Stage {
  stageNumber: number;
  name: string;
  physicalPhenomenon: string;
  detectability: string;
  dominantIndicators: string[];
  vibrationRms: string;
  kurtosis: string;
  rulEstimate: string;
  recommendedAction: string;
  isoZone: 'Zone A (Neuf)' | 'Zone B (Acceptable)' | 'Zone C (Alerte)' | 'Zone D (Danger critique)';
}

const STAGES: Stage[] = [
  {
    stageNumber: 1,
    name: 'Stade 1 : Micro-fatigue sous-cutanée',
    physicalPhenomenon: 'Initiation de micro-fissures sous la surface de roulement (profondeur hertzienne ~0.1-0.3 mm) dues au cyclage mécanique des contraintes de cisaillement.',
    detectability: 'Indétectable en vitesse globale RMS basse fréquence (< 1 kHz). Détectable uniquement par ultrasons (20 à 40 kHz) et émissions acoustiques (Stress Wave).',
    dominantIndicators: ['Ultrasons PeakVue / Shock Pulse (dBM > 15 dB)', 'Spectre FFT standard plat'],
    vibrationRms: '1.2 - 2.0 mm/s (Zone A/B)',
    kurtosis: '2.8 - 3.1 (distribution normale)',
    rulEstimate: '> 12 à 24 mois (selon charge)',
    recommendedAction: 'Surveillance périodique standard. Contrôler la viscosité et la propreté du lubrifiant (code ISO 4406).',
    isoZone: 'Zone A (Neuf)'
  },
  {
    stageNumber: 2,
    name: 'Stade 2 : Micro-fissures débouchantes & Chocs',
    physicalPhenomenon: 'Les fissures percent le chemin de roulement. Chaque passage d’une bille génère un impact impulsionnel très court qui excite les fréquences propres (résonances structurelles à 3-10 kHz).',
    detectability: 'L’analyse d’enveloppe (démodulation de Hilbert) isole les chocs périodiques. Le Kurtosis s’envole au-dessus de 3.5.',
    dominantIndicators: ['Kurtosis > 3.5', 'Spectre d’enveloppe de choc', 'Accélération crête en hausse'],
    vibrationRms: '2.2 - 3.5 mm/s (Zone B)',
    kurtosis: '3.8 - 5.5 (fortes impulsions)',
    rulEstimate: '3 à 6 mois',
    recommendedAction: 'Augmenter la fréquence de contrôle. Commander le roulement de rechange au magasin pour approvisionnement anticipé.',
    isoZone: 'Zone B (Acceptable)'
  },
  {
    stageNumber: 3,
    name: 'Stade 3 : Écaillage franc & Raies BPFO/BPFI',
    physicalPhenomenon: 'Perte de matière visible à l’œil nu sur la bague. Les chocs se répètent à basse fréquence cinématique et font apparaître les harmoniques 1X, 2X de BPFO/BPFI entourées de bandes latérales de modulation.',
    detectability: 'Très clairement visible sur le spectre FFT conventionnel (0 - 1 000 Hz). Franchissement des seuils d’alerte ISO 20816.',
    dominantIndicators: ['Pics cinématiques BPFO/BPFI nets', 'Bandes latérales ± fr', 'Vibration RMS en progression exponentielle'],
    vibrationRms: '4.5 - 6.8 mm/s (Zone C : Alerte)',
    kurtosis: '4.5 - 7.0 (chocs sévères)',
    rulEstimate: '2 à 4 semaines',
    recommendedAction: 'Planifier impérativement le remplacement lors du prochain arrêt programmé (sous 10 jours ouvrés). Éviter tout à-coup de charge.',
    isoZone: 'Zone C (Alerte)'
  },
  {
    stageNumber: 4,
    name: 'Stade 4 : Destruction & Risque de Grippage',
    physicalPhenomenon: 'Dégradation généralisée des pistes, billes usées en facettes, cage brisée. Chauffage intense par frottement direct métal-métal.',
    detectability: 'Bruit de fond montant dans tout le spectre (herbe haute), disparition des raies pures au profit d’un chaos vibratoire, élévation brutale de la température de palier (> 90°C).',
    dominantIndicators: ['Plancher de bruit très élevé', 'Température > 90°C', 'Fumées ou bruits métalliques audibles'],
    vibrationRms: '> 7.1 mm/s (Zone D : Danger)',
    kurtosis: 'Peut redescendre vers 3.0 (bruit continu masquant les chocs)',
    rulEstimate: '< 24 à 48 heures (défaillance catastrophique imminente)',
    recommendedAction: 'ARRÊT D’URGENCE IMMÉDIAT du groupe pour préserver l’arbre moteur, le stator et la sécurité des personnes.',
    isoZone: 'Zone D (Danger critique)'
  }
];

export const BearingDegradationTimeline: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<Stage>(STAGES[2]); // Default to Stage 3 (Case 1)

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Modélisation de Dégradation — Norme ISO 13373-2
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Chronologie de Dégradation d’un Roulement en 4 Stades
          </h4>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-cyan-300 border border-slate-800">
          De l'ultrason à l'arrêt d'urgence
        </span>
      </div>

      {/* Progress Timeline Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {STAGES.map((s) => {
          const isSelected = selectedStage.stageNumber === s.stageNumber;
          return (
            <button
              key={s.stageNumber}
              onClick={() => setSelectedStage(s)}
              className={`p-3 rounded-xl border text-left transition relative ${
                isSelected
                  ? 'bg-slate-800/95 border-cyan-400 shadow-lg shadow-cyan-950/40 ring-1 ring-cyan-400'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-mono font-bold ${
                  s.stageNumber === 1 ? 'text-emerald-400' :
                  s.stageNumber === 2 ? 'text-cyan-400' :
                  s.stageNumber === 3 ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  STADE {s.stageNumber}
                </span>
                <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                  s.stageNumber === 1 ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                  s.stageNumber === 2 ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' :
                  s.stageNumber === 3 ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
                }`}>
                  {s.isoZone.split(' ')[0]} {s.isoZone.split(' ')[1]}
                </span>
              </div>
              <span className={`text-xs font-bold leading-tight block ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                {s.name.split(':')[1]?.trim() || s.name}
              </span>
              <span className="text-[10px] font-mono text-slate-400 mt-2 block">
                RUL : {s.rulEstimate.split('(')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Stage In-Depth Inspection Card */}
      <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-mono font-bold uppercase ${
                selectedStage.stageNumber >= 3 ? 'text-amber-400' : 'text-cyan-400'
              }`}>
                {selectedStage.name}
              </span>
            </div>
            <h5 className="text-base font-bold text-white mt-0.5">
              Zone Sévérité Vibratoire : {selectedStage.isoZone} (ISO 20816-3)
            </h5>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-300">Durée Résiduelle Estimée (RUL) :</span>
            <span className="text-cyan-300 font-bold bg-slate-900 px-2.5 py-1 rounded border border-slate-700">
              {selectedStage.rulEstimate}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          {selectedStage.physicalPhenomenon}
        </p>

        {/* Technical parameters comparison grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Vibration v_RMS (ISO 20816)</span>
            <span className="text-base font-bold font-mono text-white mt-1 block">
              {selectedStage.vibrationRms}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Facteur Kurtosis (Ku)</span>
            <span className="text-base font-bold font-mono text-amber-300 mt-1 block">
              {selectedStage.kurtosis}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Capteur de Détection Optimal</span>
            <span className="text-xs font-bold text-cyan-300 mt-1 block">
              {selectedStage.stageNumber === 1 ? 'Capteur ultrasonore (20-40 kHz)' : 'Accéléromètre ICP & FFT'}
            </span>
          </div>
        </div>

        {/* Action Recommendation */}
        <div className={`p-3.5 rounded-lg border text-xs flex items-start gap-3 ${
          selectedStage.stageNumber === 4
            ? 'bg-rose-950/40 border-rose-500/60 text-rose-200'
            : selectedStage.stageNumber === 3
            ? 'bg-amber-950/40 border-amber-500/60 text-amber-200'
            : 'bg-cyan-950/40 border-cyan-500/60 text-cyan-200'
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong className="block mb-0.5">Prescription d’Intervention Opérationnelle :</strong>
            <span>{selectedStage.recommendedAction}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
