import React, { useState } from 'react';
import { Database, Filter, AlertTriangle, HeartPulse, Hourglass, CheckSquare, ArrowRight } from 'lucide-react';

interface PHMBlock {
  code: string;
  nameFr: string;
  nameEn: string;
  icon: React.ReactNode;
  level: number;
  input: string;
  output: string;
  methods: string[];
  description: string;
}

const PHM_BLOCKS: PHMBlock[] = [
  {
    code: 'DA',
    nameFr: 'Acquisition des Données',
    nameEn: 'Data Acquisition',
    icon: <Database className="w-5 h-5 text-cyan-400" />,
    level: 1,
    input: 'Phénomènes physiques (vibrations, température, courant, pression)',
    output: 'Signaux numériques bruts horodatés',
    methods: ['Échantillonnage Shannon-Nyquist', 'Conversion A/N 24 bits', 'Synchronisation PTP IEEE 1588'],
    description: 'Collecte et numérisation à haute cadence des signaux issus des capteurs installés sur les machines.'
  },
  {
    code: 'DM',
    nameFr: 'Traitement des Données',
    nameEn: 'Data Manipulation',
    icon: <Filter className="w-5 h-5 text-blue-400" />,
    level: 2,
    input: 'Signaux bruts',
    output: 'Descripteurs statistiques et fréquentiels (Features)',
    methods: ['Filtrage passe-bande', 'FFT (Fast Fourier Transform)', 'Analyse d’enveloppe de Hilbert', 'Calcul RMS, Kurtosis, Facteur de crête'],
    description: 'Extraction des caractéristiques pertinentes (features) réduisant le volume de données tout en maximisant la signature du défaut.'
  },
  {
    code: 'SD',
    nameFr: 'Détection d’État',
    nameEn: 'State Detection',
    icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
    level: 3,
    input: 'Features extraits',
    output: 'État binaire ou catégoriel (Normal, Alerte, Danger)',
    methods: ['Seuils normatifs ISO 20816', 'Autoencodeurs pour détection d’anomalie', 'Algorithmes One-Class SVM'],
    description: 'Comparaison des indicateurs actuels aux limites admissibles pour détecter tout écart statistiquement significatif par rapport à l’état nominal.'
  },
  {
    code: 'HA',
    nameFr: 'Évaluation de la Santé',
    nameEn: 'Health Assessment',
    icon: <HeartPulse className="w-5 h-5 text-teal-400" />,
    level: 4,
    input: 'Historique des anomalies et indicateurs',
    output: 'Indicateur de Santé Global (Health Index HI ∈ [0, 1])',
    methods: ['Fusion multisource (Pondération bayésienne)', 'Modèles de dégradation normalisés', 'Diagnostic du composant fautif (BPFO/BPFI)'],
    description: 'Évalue le niveau d’intégrité global de l’actif sur une échelle continue et identifie précisément le sous-ensemble défaillant.'
  },
  {
    code: 'PA',
    nameFr: 'Évaluation Pronostique (RUL)',
    nameEn: 'Prognostic Assessment',
    icon: <Hourglass className="w-5 h-5 text-indigo-400" />,
    level: 5,
    input: 'Trajectoire du Health Index HI(t)',
    output: 'RUL (Remaining Useful Life) avec distribution de probabilité PDF',
    methods: ['Modèles de Wiener / Gamma', 'Réseaux de neurones récurrents LSTM', 'Loi de fissuration de Paris-Erdogan'],
    description: 'Projette l’évolution de la dégradation dans le futur pour prédire l’instant où le seuil critique de panne fonctionnelle sera franchi.'
  },
  {
    code: 'DS',
    nameFr: 'Aide à la Décision',
    nameEn: 'Decision Support',
    icon: <CheckSquare className="w-5 h-5 text-purple-400" />,
    level: 6,
    input: 'RUL estimée + contraintes de production',
    output: 'Prescription d’intervention ordonnancée dans la GMAO',
    methods: ['Optimisation coût-risque LCC', 'Ordonnancement sous contraintes', 'Génération automatique d’Ordre de Travail'],
    description: 'Transforme la prédiction technique en recommandation d’exploitation optimale (date idéale d’arrêt, commande de pièces, replanification).'
  }
];

export const PHMWorkflowDiagram: React.FC = () => {
  const [selectedBlock, setSelectedBlock] = useState<PHMBlock>(PHM_BLOCKS[4]); // default to Prognostics (PA)

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Architecture Fonctionnelle — Norme ISO 13374 / MIMOSA OSA-CBM
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Architecture en 6 Blocs du Pronostic & Health Management (PHM)
          </h4>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-cyan-300 border border-slate-800">
          De l'acquisition physique à l'ordonnancement
        </span>
      </div>

      {/* 6 Step Pipeline Visual Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-6">
        {PHM_BLOCKS.map((block) => {
          const isSelected = selectedBlock.code === block.code;
          return (
            <button
              key={block.code}
              onClick={() => setSelectedBlock(block)}
              className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                isSelected
                  ? 'bg-cyan-950/80 border-cyan-400 shadow-md shadow-cyan-950/40 ring-1 ring-cyan-400'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-mono font-bold ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`}>
                  Niveau {block.level}
                </span>
                <span className="shrink-0">{block.icon}</span>
              </div>
              <span className="text-sm font-extrabold font-mono text-cyan-400 block">
                {block.code}
              </span>
              <span className={`text-xs font-bold leading-tight block mt-0.5 ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                {block.nameFr}
              </span>
              <span className="text-[9px] font-mono text-slate-400 block mt-1 truncate">
                {block.nameEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Deep-dive details card */}
      <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700">
              {selectedBlock.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                  Bloc {selectedBlock.code} — Niveau {selectedBlock.level} / 6
                </span>
              </div>
              <h5 className="text-lg font-bold text-white mt-0.5">
                {selectedBlock.nameFr} ({selectedBlock.nameEn})
              </h5>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          {selectedBlock.description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-800/80">
          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1 font-semibold">
              Entrée (Input)
            </span>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
              {selectedBlock.input}
            </div>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1 font-semibold">
              Sortie (Output)
            </span>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-cyan-300 font-mono font-medium">
              {selectedBlock.output}
            </div>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1 font-semibold">
              Méthodes & Algorithmes Clés
            </span>
            <ul className="space-y-1 text-xs text-slate-300">
              {selectedBlock.methods.map((m, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
