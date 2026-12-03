import React, { useState } from 'react';
import { Target, BarChart2, Search, Lightbulb, CheckCircle2, ChevronRight } from 'lucide-react';

interface DMAICPhase {
  letter: string;
  nameFr: string;
  nameEn: string;
  icon: React.ReactNode;
  goal: string;
  tools: string[];
  deliverables: string;
  exampleApplication: string;
}

const DMAIC_PHASES: DMAICPhase[] = [
  {
    letter: 'D',
    nameFr: 'Définir',
    nameEn: 'Define',
    icon: <Target className="w-5 h-5 text-cyan-400" />,
    goal: 'Clarifier le problème, le périmètre du projet, les objectifs chiffrés et les attentes des clients (VOC / VOB).',
    tools: ['Charte projet (Project Charter)', 'SIPOC (Supplier, Input, Process, Output, Customer)', 'Voix du Client (VOC)'],
    deliverables: 'Cadrage validé par la direction : "Augmenter le TRS de la ligne d’ensachage de 58% à 80% sous 3 mois".',
    exampleApplication: 'Identification des 42 heures d’arrêt mensuelles inacceptables pour le planning de production.'
  },
  {
    letter: 'M',
    nameFr: 'Mesurer',
    nameEn: 'Measure',
    icon: <BarChart2 className="w-5 h-5 text-blue-400" />,
    goal: 'Recueillir des données fiables sur les performances actuelles et vérifier la capabilité du système de mesure.',
    tools: ['Cartographie des flux (VSM)', 'Audit du système de mesure (Gage R&R)', 'Plan de collecte de données automatiques PLC'],
    deliverables: 'Base de données horodatée et validée de tous les micro-arrêts et pannes.',
    exampleApplication: 'Enregistrement via automate Siemens S7 des durées exactes d’indisponibilité (TRS baseline = 58.4%).'
  },
  {
    letter: 'A',
    nameFr: 'Analyser',
    nameEn: 'Analyze',
    icon: <Search className="w-5 h-5 text-amber-400" />,
    goal: 'Isoler les causes racines des pertes et des variations à l’aide d’outils statistiques et qualitatifs.',
    tools: ['Diagramme de Pareto (80/20)', 'Diagramme d’Ishikawa (6M)', 'Méthode des 5 Pourquoi', 'Tests d’hypothèses statistiques'],
    deliverables: 'Causes racines confirmées : bourrage vireur de caisses et encrassement des cellules optiques.',
    exampleApplication: 'La règle des 80/20 révèle que 3 causes génèrent 76% du temps d’indisponibilité total.'
  },
  {
    letter: 'I',
    nameFr: 'Innover / Améliorer',
    nameEn: 'Improve',
    icon: <Lightbulb className="w-5 h-5 text-emerald-400" />,
    goal: 'Concevoir, tester et mettre en œuvre des solutions pérennes pour éliminer les causes racines.',
    tools: ['Brainstorming Kaizen', 'Chantier SMED (changement rapide d’outillage)', 'Poka-Yoke (détrompeurs)', 'Fiches de maintenance autonome 5S'],
    deliverables: 'Dispositif anti-bourrage installé, procédure de nettoyage optique intégrée dans la fiche de poste.',
    exampleApplication: 'Standardisation du guidage latéral mécanique réduisant les blocages de 85%.'
  },
  {
    letter: 'C',
    nameFr: 'Contrôler',
    nameEn: 'Control',
    icon: <CheckCircle2 className="w-5 h-5 text-purple-400" />,
    goal: 'Standardiser les nouvelles pratiques et mettre en place une surveillance continue pour éviter tout retour en arrière.',
    tools: ['Cartes de contrôle MSP / SPC', 'Tableau de bord de suivi du TRS en direct', 'Standard Operating Procedures (SOP)', 'Plan de contrôle'],
    deliverables: 'TRS stabilisé à 82.9% sur 6 mois consécutifs, audité chaque quinzaine.',
    exampleApplication: 'Affichage du TRS heure par heure sur grand écran atelier avec alerte SMS si cadence < 110 pcs/min.'
  }
];

export const DMAICStepper: React.FC = () => {
  const [selectedPhase, setSelectedPhase] = useState<DMAICPhase>(DMAIC_PHASES[0]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Lean Six Sigma — Norme ISO 13053-1:2011
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Démarche DMAIC d’Amélioration Continue de la Performance
          </h4>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-cyan-300 border border-slate-800">
          Résolution Méthodique de Problèmes
        </span>
      </div>

      {/* DMAIC 5-Step Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-6">
        {DMAIC_PHASES.map((p) => {
          const isSelected = selectedPhase.letter === p.letter;
          return (
            <button
              key={p.letter}
              onClick={() => setSelectedPhase(p)}
              className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-800 border-cyan-400 ring-1 ring-cyan-400 shadow-md'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl font-black font-mono text-cyan-400">{p.letter}</span>
                <span className="shrink-0">{p.icon}</span>
              </div>
              <span className={`text-xs font-bold leading-tight block ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                {p.nameFr}
              </span>
              <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                {p.nameEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Step Deep Dive */}
      <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700">
              {selectedPhase.icon}
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                Étape : {selectedPhase.letter} — {selectedPhase.nameEn}
              </span>
              <h5 className="text-lg font-bold text-white mt-0.5">
                {selectedPhase.nameFr} : {selectedPhase.goal}
              </h5>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-2 font-semibold">
              Outils & Techniques Clés
            </span>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {selectedPhase.tools.map((t, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-2 font-semibold">
              Livrable Opérationnel Attendu
            </span>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-cyan-300 font-mono leading-relaxed">
              {selectedPhase.deliverables}
            </div>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-2 font-semibold text-emerald-400">
              Application Pratique au Cas 2
            </span>
            <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-800/50 text-xs text-emerald-200 leading-relaxed">
              {selectedPhase.exampleApplication}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
