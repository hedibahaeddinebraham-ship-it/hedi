import React, { useState } from 'react';
import { Bell, Search, FileText, Calendar, Lock, Wrench, CheckCircle2, Archive, ArrowRight } from 'lucide-react';

interface StepDetail {
  id: number;
  title: string;
  icon: React.ReactNode;
  durationLabel: string;
  phase: 'Pré-intervention' | 'Exécution' | 'Post-intervention';
  description: string;
  keyActions: string[];
  documents: string[];
  kpi: string;
}

const LIFECYCLE_STEPS: StepDetail[] = [
  {
    id: 1,
    title: 'Détection & Déclenchement',
    icon: <Bell className="w-5 h-5 text-amber-400" />,
    durationLabel: 'Instantané ou < 5 min',
    phase: 'Pré-intervention',
    description: 'Identification de l’anomalie soit par alerte automatique IIoT (dépassement seuil ISO 20816), soit par l’opérateur de production (visuel, sonore).',
    keyActions: ['Capture de télémétrie', 'Validation du non-faux-positif', 'Enregistrement de l’horodatage initial'],
    documents: ['Trame MQTT / OPC UA', 'Rapport d’alarme SCADA'],
    kpi: 'Temps de détection (T_det)'
  },
  {
    id: 2,
    title: 'Diagnostic & Qualification',
    icon: <Search className="w-5 h-5 text-cyan-400" />,
    durationLabel: '15 min à 2 h',
    phase: 'Pré-intervention',
    description: 'Analyse technique des causes probables, analyse spectrale ou contrôle visuel pour dimensionner la criticité et les ressources.',
    keyActions: ['Analyse FFT / thermographie', 'Identification du composant défaillant', 'Attribution de la criticité IPR'],
    documents: ['Rapport de diagnostic prédictif', 'Historique GMAO équipement'],
    kpi: 'Taux de justesse diagnostic'
  },
  {
    id: 3,
    title: 'Demande d’Intervention (DI)',
    icon: <FileText className="w-5 h-5 text-blue-400" />,
    durationLabel: '10 min',
    phase: 'Pré-intervention',
    description: 'Création formelle de la DI dans le logiciel de GMAO, décrivant le symptôme et le degré d’urgence.',
    keyActions: ['Saisie du code panne normalisé', 'Affectation de l’équipement parent', 'Sélection du type (Correctif / Prédictif)'],
    documents: ['DI numérique GMAO', 'Fiche équipement'],
    kpi: 'Délai d’émission DI'
  },
  {
    id: 4,
    title: 'Ordonnancement & Pièces',
    icon: <Calendar className="w-5 h-5 text-purple-400" />,
    durationLabel: '30 min à 24 h (selon urgence)',
    phase: 'Pré-intervention',
    description: 'Planification dans le planning d’équipe, réservation des pièces de rechange au magasin et préparation des outillages spéciaux.',
    keyActions: ['Réservation stock (magasin pièces)', 'Affectation compétences techniciens', 'Création de l’Ordre de Travail (OT)'],
    documents: ['Bon de sortie magasin', 'OT planifié', 'Permis de travail'],
    kpi: 'Taux de respect du planning (Scheduling compliance)'
  },
  {
    id: 5,
    title: 'Consignation & Sécurité (LOTO)',
    icon: <Lock className="w-5 h-5 text-rose-400" />,
    durationLabel: '15 à 45 min',
    phase: 'Exécution',
    description: 'Mise à l’arrêt sécuritaire, consignation électrique (cadenassage), purge hydraulique et pneumatique, vérification d’absence de tension (VAT).',
    keyActions: ['Séparation des énergies', 'Condamnation par cadenas personnel', 'Purge des énergies résiduelles', 'VAT'],
    documents: ['Attestation de consignation', 'Fiche LOTO'],
    kpi: 'Zéro accident sécurité'
  },
  {
    id: 6,
    title: 'Réparation Active & Remplacement',
    icon: <Wrench className="w-5 h-5 text-emerald-400" />,
    durationLabel: 'Variable (MTTR cœur)',
    phase: 'Exécution',
    description: 'Démontage du sous-ensemble défectueux, métrologie, montage de la pièce neuve selon les couples de serrage prescrits.',
    keyActions: ['Démontage guidé (ou réalité augmentée)', 'Contrôle métrologique', 'Montage pièce certifiée', 'Graissage étalonné'],
    documents: ['Gamme opératoire constructeur', 'Plan mécanique'],
    kpi: 'Temps Technique de Réparation (TTR)'
  },
  {
    id: 7,
    title: 'Déconsignation & Essais Fonctionnels',
    icon: <CheckCircle2 className="w-5 h-5 text-teal-400" />,
    durationLabel: '20 à 60 min',
    phase: 'Post-intervention',
    description: 'Dépose des cadenas LOTO, redémarrage à vide puis en charge, vérification du spectre vibratoire pour valider la disparition du défaut.',
    keyActions: ['Déconsignation formelle', 'Essai à vide et contrôle sens de rotation', 'Validation vibratoire post-remplacement'],
    documents: ['Procès-verbal de remise en service', 'Spectre vibratoire de réception'],
    kpi: 'Taux de reprise de panne sous 48h'
  },
  {
    id: 8,
    title: 'Clôture GMAO & REX (Retour d’Expérience)',
    icon: <Archive className="w-5 h-5 text-indigo-400" />,
    durationLabel: '15 min',
    phase: 'Post-intervention',
    description: 'Renseignement des temps passés réels, imputation des coûts pièces, enregistrement des causes racines dans l’historique.',
    keyActions: ['Saisie du compte-rendu technique', 'Enregistrement des heures techniciens', 'Mise à jour du MTBF et MTTR calculés'],
    documents: ['OT clôturé GMAO', 'Fiche REX'],
    kpi: 'Complétude des comptes-rendus GMAO'
  }
];

export const MaintenanceLifecycleDiagram: React.FC = () => {
  const [selectedStep, setSelectedStep] = useState<StepDetail>(LIFECYCLE_STEPS[0]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Processus Opérationnel NF EN 13306 & AFNOR
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Cycle de Vie Complet d’une Intervention de Maintenance
          </h4>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          Cliquez sur une étape pour inspecter les flux
        </span>
      </div>

      {/* Horizontal Stepper Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-6">
        {LIFECYCLE_STEPS.map((step) => {
          const isSelected = selectedStep.id === step.id;
          return (
            <button
              key={step.id}
              onClick={() => setSelectedStep(step)}
              className={`p-2.5 rounded-lg border text-left transition flex flex-col justify-between ${
                isSelected
                  ? 'bg-cyan-950/80 border-cyan-400 shadow-md shadow-cyan-950/40 ring-1 ring-cyan-400'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className={`text-[10px] font-mono font-bold ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`}>
                  Étape {step.id}
                </span>
                <span className="shrink-0">{step.icon}</span>
              </div>
              <span className={`text-xs font-bold leading-tight truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                {step.title.split('&')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Detailed Inspection Card for Active Step */}
      <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700">
              {selectedStep.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                  Étape {selectedStep.id} / 8 — Phase {selectedStep.phase}
                </span>
              </div>
              <h5 className="text-lg font-bold text-white mt-0.5">
                {selectedStep.title}
              </h5>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400">Durée moyenne :</span>
            <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-slate-900 text-cyan-300 border border-slate-700">
              {selectedStep.durationLabel}
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-4">
          {selectedStep.description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-800/80">
          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-semibold">
              Actions Opérationnelles Clés
            </span>
            <ul className="space-y-1 text-xs text-slate-300">
              {selectedStep.keyActions.map((action, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-semibold">
              Documents & Flux d’Information
            </span>
            <ul className="space-y-1 text-xs text-slate-300">
              {selectedStep.documents.map((doc, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-semibold">
              Indicateur de Performance Lié
            </span>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-cyan-300 font-mono font-medium">
              {selectedStep.kpi}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
