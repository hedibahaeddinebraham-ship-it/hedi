import React, { useState } from 'react';
import { Target, Zap, CheckCircle2, RotateCw, ArrowRight, ShieldCheck, FileText } from 'lucide-react';

interface PDCAPhase {
  phase: 'Plan' | 'Do' | 'Check' | 'Act';
  frenchName: string;
  isoClause: string;
  icon: React.ReactNode;
  color: string;
  keyRequirements: string[];
  maintenanceActions: string[];
  deliverables: string;
}

const PDCA_PHASES: PDCAPhase[] = [
  {
    phase: 'Plan',
    frenchName: 'Planifier (Revue & Objectifs)',
    isoClause: 'Clause 6 : Planification',
    icon: <Target className="w-5 h-5 text-cyan-400" />,
    color: 'border-cyan-500/60 bg-cyan-950/40 text-cyan-300',
    keyRequirements: [
      'Réalisation de la revue énergétique initiale',
      'Identification des Usages Énergétiques Significatifs (UES / SEU)',
      'Définition de la Situation Énergétique de Référence (SER / EnB)',
      'Établissement des Indicateurs de Performance Énergétique (IPÉ / EnPI)'
    ],
    maintenanceActions: [
      'Cartographie des équipements les plus énergivores (compresseurs, fours, pompes)',
      'Installation de sous-compteurs divisionnaires communicants (Modbus / IoT)',
      'Fixation de cibles de réduction chiffrées (-5% à -15%)'
    ],
    deliverables: 'Rapport de revue énergétique, matrice des UES, baseline EnB formalisée.'
  },
  {
    phase: 'Do',
    frenchName: 'Déployer (Mise en Œuvre & Maintenance)',
    isoClause: 'Clause 7 & 8 : Support et Réalisation des activités opérationnelles',
    icon: <Zap className="w-5 h-5 text-amber-400" />,
    color: 'border-amber-500/60 bg-amber-950/40 text-amber-300',
    keyRequirements: [
      'Sensibilisation et formation du personnel d’exploitation',
      'Critères d’achats éco-énergétiques (moteurs IE4, compresseurs VFD)',
      'Contrôle opérationnel de la maintenance des installations'
    ],
    maintenanceActions: [
      'Campagne systématique de colmatage des fuites d’air comprimé par ultrasons',
      'Contrôle de l’alignement laser et du graissage pour minimiser les frottements Joules',
      'Optimisation des consignes de pression (abaissement de 8 à 6.8 bars)'
    ],
    deliverables: 'Plans d’actions mis en œuvre, fiches de maintenance énergétique exécutées.'
  },
  {
    phase: 'Check',
    frenchName: 'Contrôler (Mesure, Vérification & Dérives)',
    isoClause: 'Clause 9 : Évaluation de la performance',
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
    color: 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300',
    keyRequirements: [
      'Surveillance continue et mesurage des consommations réelles',
      'Comparaison périodique aux EnPI et aux modèles de référence',
      'Détection des non-conformités et dérives énergétiques'
    ],
    maintenanceActions: [
      'Analyse automatique des écarts entre consommation réelle et modèle EnB',
      'Alerte GMAO en cas de surconsommation anormale d’un moteur (frottement roulement)',
      'Audits internes de conformité ISO 50001'
    ],
    deliverables: 'Tableaux de bord d’EnPI actualisés, rapports d’écarts et d’audits.'
  },
  {
    phase: 'Act',
    frenchName: 'Améliorer (Ajustement & Pérennisation)',
    isoClause: 'Clause 10 : Amélioration continue',
    icon: <RotateCw className="w-5 h-5 text-purple-400" />,
    color: 'border-purple-500/60 bg-purple-950/40 text-purple-300',
    keyRequirements: [
      'Revue de direction sur l’efficacité du système de management (SMÉ)',
      'Traitement des causes racines des dérives énergétiques',
      'Ajustement de la politique énergétique et nouvelles cibles'
    ],
    maintenanceActions: [
      'Mise à jour des modèles mathématiques de référence (ajustement météo/production)',
      'Pérennisation des gains via des standards de réglage verrouillés',
      'Intégration du retour d’expérience (REX) dans les futurs cahiers des charges'
    ],
    deliverables: 'Procès-verbal de revue de direction, nouveaux plans de progrès pluriannuels.'
  }
];

export const ISO50001PDCADiagram: React.FC = () => {
  const [selectedPhase, setSelectedPhase] = useState<PDCAPhase>(PDCA_PHASES[0]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Système de Management de l'Énergie — Norme ISO 50001:2018
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Roue d’Amélioration Continue PDCA & Rôle Clé de la Maintenance
          </h4>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-cyan-300 border border-slate-800">
          Plan • Do • Check • Act
        </span>
      </div>

      {/* 4 Quadrants Interactive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {PDCA_PHASES.map((p) => {
          const isSelected = selectedPhase.phase === p.phase;
          return (
            <button
              key={p.phase}
              onClick={() => setSelectedPhase(p)}
              className={`p-4 rounded-xl border text-left transition flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-800 border-cyan-400 ring-1 ring-cyan-400 shadow-lg shadow-cyan-950/40'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-3">
                <span className="text-2xl font-extrabold font-mono text-cyan-400">
                  {p.phase}
                </span>
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                  {p.icon}
                </div>
              </div>
              <div>
                <span className={`text-xs font-bold leading-tight block ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                  {p.frenchName.split('(')[0]}
                </span>
                <span className="text-[10px] font-mono text-slate-400 block mt-1">
                  {p.isoClause.split(':')[0]}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Detailed Phase Inspection Card */}
      <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700">
              {selectedPhase.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                  Phase {selectedPhase.phase} — {selectedPhase.isoClause}
                </span>
              </div>
              <h5 className="text-lg font-bold text-white mt-0.5">
                {selectedPhase.frenchName}
              </h5>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-2 font-semibold">
              Exigences Normatives ISO 50001
            </span>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {selectedPhase.keyRequirements.map((req, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0 mt-1" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-2 font-semibold text-amber-300">
              Actions Concrètes de la Maintenance
            </span>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {selectedPhase.maintenanceActions.map((act, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0 mt-1" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-2 font-semibold">
              Livrables Documentaires & Preuves d'Audit
            </span>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-cyan-300 leading-relaxed font-mono">
              {selectedPhase.deliverables}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
