import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Wrench, Award, Compass, GraduationCap, HeartPulse, Building2, CheckCircle2 } from 'lucide-react';

interface Pillar {
  id: number;
  name: string;
  japaneseName: string;
  icon: React.ReactNode;
  objective: string;
  tools: string[];
  kpis: string[];
  deliverables: string;
}

const PILLARS: Pillar[] = [
  {
    id: 1,
    name: 'Maintenance Autonome',
    japaneseName: 'Jishu-Hozen',
    icon: <UserCheck className="w-5 h-5 text-cyan-400" />,
    objective: 'Responsabiliser les opérateurs de production sur le nettoyage, le graissage, le resserrage et l’inspection élémentaire de leur propre machine.',
    tools: ['Fiches d’auto-contrôle 5S', 'Marquage visuel (Poka-Yoke)', 'Badges rouges d’anomalie'],
    kpis: ['Nombre d’anomalies détectées par les opérateurs', 'Taux de conformité aux rondes'],
    deliverables: 'Machines propres, anomalies mineures traitées avant qu’elles n’engendrent une panne lourde.'
  },
  {
    id: 2,
    name: 'Amélioration Ciblée',
    japaneseName: 'Kobetsu-Kaizen',
    icon: <Compass className="w-5 h-5 text-blue-400" />,
    objective: 'Éliminer méthodiquement les 6 grandes pertes de productivité (pannes, réglages, ralentissements, micro-arrêts, rebuts, démarrage).',
    tools: ['DMAIC', 'Chantiers SMED (changement rapide)', 'Diagrammes d’Ishikawa 6M', '5 Pourquoi'],
    kpis: ['Augmentation du TRS (+5 à 15%)', 'Réduction des temps de réglage'],
    deliverables: 'Groupes de résolution de problèmes pluridisciplinaires (maintenance + production).'
  },
  {
    id: 3,
    name: 'Maintenance Planifiée',
    japaneseName: 'Keikaku-Hozen',
    icon: <Wrench className="w-5 h-5 text-indigo-400" />,
    objective: 'Structurer une maintenance préventive et prédictive efficace afin de supprimer les pannes imprévues et optimiser les coûts d’intervention.',
    tools: ['GMAO 4.0', 'Surveillance vibratoire ISO 20816', 'RCM (SAE JA1011)', 'Analyse de Weibull'],
    kpis: ['Ratio Préventif/Correctif (> 80/20)', 'MTBF', 'MTTR'],
    deliverables: 'Gammes d’interventions standardisées et planning lissé d’arrêt technique.'
  },
  {
    id: 4,
    name: 'Maintenance de la Qualité',
    japaneseName: 'Hinshitsu-Hozen',
    icon: <Award className="w-5 h-5 text-teal-400" />,
    objective: 'Garantir que la précision et les tolérances géométriques de la machine ne génèrent aucun défaut de conformité sur le produit.',
    tools: ['Maîtrise Statistique des Procédés (MSP/SPC)', 'Capabilité machine (Cmk, Cpk)', 'AMDEC Process'],
    kpis: ['Taux de rebuts et retouches (Ppm)', 'Taux de qualité Q du TRS'],
    deliverables: 'Matrice Qualité-Machine liant chaque caractéristique produit aux tolérances mécaniques.'
  },
  {
    id: 5,
    name: 'Maîtrise de la Conception',
    japaneseName: 'Shoki-Kanri',
    icon: <ShieldCheck className="w-5 h-5 text-purple-400" />,
    objective: 'Intégrer la maintenabilité, l’accessibilité et la fiabilité dès la phase d’ingénierie et d’achat des nouveaux équipements.',
    tools: ['AMDEC Conception (DFMEA)', 'Analyse du Coût du Cycle de Vie (LCC ISO 15663)', 'Cahier des charges de maintenabilité'],
    kpis: ['Temps de montée en cadence (Ramp-up time)', 'MTBF initial des nouveaux actifs'],
    deliverables: 'Équipements neufs fiables dès le jour 1 avec accès ergonomique pour la maintenance.'
  },
  {
    id: 6,
    name: 'Formation & Éducation',
    japaneseName: 'Kyoiku-Kunren',
    icon: <GraduationCap className="w-5 h-5 text-amber-400" />,
    objective: 'Développer les compétences techniques polyvalentes des techniciens et opérateurs vers la maintenance prédictive et le diagnostic avancé.',
    tools: ['Matrices de compétences (Skill Matrix)', 'Leçons Ponctuelles (One Point Lessons - OPL)', 'Bancs d’essais didactiques'],
    kpis: ['Nombre d’heures de formation par an', 'Taux de polyvalence d’équipe'],
    deliverables: 'Opérateurs autonomes et techniciens experts en analyse de données 4.0.'
  },
  {
    id: 7,
    name: 'Sécurité, Santé & Environnement',
    japaneseName: 'Anzen-Eisei',
    icon: <HeartPulse className="w-5 h-5 text-rose-400" />,
    objective: 'Viser le zéro accident du travail, zéro pollution et conformité réglementaire stricte lors de chaque intervention.',
    tools: ['Consignation LOTO (Lockout/Tagout)', 'Analyses de risques au poste (APR/JSA)', 'Norme ISO 45001 / ISO 14001'],
    kpis: ['Taux de fréquence des accidents (TF1)', 'Taux de gravité (TG)'],
    deliverables: 'Environnement de travail sûr, équipements sécurisés et ergonomie optimale.'
  },
  {
    id: 8,
    name: 'TPM dans les Services Supports',
    japaneseName: 'Jimu-TPM',
    icon: <Building2 className="w-5 h-5 text-slate-300" />,
    objective: 'Accélérer les flux d’information administratifs (commandes de pièces, approbations devis, gestion documentaire) pour éliminer les retards logistiques.',
    tools: ['Value Stream Mapping administratif (Makigami)', 'Digitalisation des flux GMAO/ERP', 'Standardisation 5S bureautique'],
    kpis: ['Délai de traitement des commandes d’achat pièces', 'Délai moyen d’approvisionnement MDT'],
    deliverables: 'Processus supports fluides au service de la disponibilité des ateliers.'
  }
];

export const TPM8PillarsDiagram: React.FC = () => {
  const [selectedPillar, setSelectedPillar] = useState<Pillar>(PILLARS[0]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Total Productive Maintenance (JIPM — Seiichi Nakajima)
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Architecture des 8 Piliers de la TPM & Socle 5S
          </h4>
        </div>
        <div className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-emerald-400 border border-emerald-900 font-bold">
          Objectif : Zéro Panne • Zéro Défaut • Zéro Accident
        </div>
      </div>

      {/* Temple Roof */}
      <div className="w-full bg-gradient-to-r from-cyan-950 via-slate-800 to-indigo-950 border border-cyan-500/40 rounded-t-xl p-3 text-center mb-2 shadow-lg">
        <span className="text-sm font-extrabold uppercase tracking-widest text-cyan-300 font-mono">
          Objectif Ultime : Excellence Opérationnelle & TRS Maximal (&gt; 85%)
        </span>
      </div>

      {/* 8 Pillars Columns Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-2">
        {PILLARS.map((pillar) => {
          const isSelected = selectedPillar.id === pillar.id;
          return (
            <button
              key={pillar.id}
              onClick={() => setSelectedPillar(pillar)}
              className={`p-3 rounded-lg border text-center transition flex flex-col items-center justify-between min-h-[140px] ${
                isSelected
                  ? 'bg-cyan-950/80 border-cyan-400 shadow-lg shadow-cyan-950/50 ring-1 ring-cyan-400 scale-[1.02]'
                  : 'bg-slate-950/90 border-slate-800 hover:border-slate-700 text-slate-400'
              }`}
            >
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 mb-2">
                {pillar.icon}
              </div>
              <div className="w-full">
                <span className={`text-[10px] font-mono font-bold block ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`}>
                  Pilier {pillar.id}
                </span>
                <span className={`text-xs font-bold leading-tight block mt-0.5 ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                  {pillar.name}
                </span>
                <span className="text-[9px] font-mono text-slate-400 italic block mt-1">
                  {pillar.japaneseName}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 5S Base / Socle Fondateur */}
      <div className="w-full bg-slate-950 border border-slate-800 rounded-b-xl p-3 text-center mb-6">
        <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
          Socle Fondateur : Démarche 5S (Seiri • Seiton • Seiso • Seiketsu • Shitsuke) — Organisation & Standardisation
        </span>
      </div>

      {/* Detailed Inspection Card for Active Pillar */}
      <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700">
              {selectedPillar.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                  Pilier {selectedPillar.id} / 8 — {selectedPillar.japaneseName}
                </span>
              </div>
              <h5 className="text-lg font-bold text-white mt-0.5">
                {selectedPillar.name}
              </h5>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-4">
          {selectedPillar.objective}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-800/80">
          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-semibold">
              Outils Méthodologiques Associés
            </span>
            <ul className="space-y-1 text-xs text-slate-300">
              {selectedPillar.tools.map((tool, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  <span>{tool}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-semibold">
              Indicateurs de Pilotage (KPIs)
            </span>
            <ul className="space-y-1 text-xs text-slate-300">
              {selectedPillar.kpis.map((kpi, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  <span>{kpi}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-semibold">
              Livrable Opérationnel Attendu
            </span>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-cyan-300 leading-relaxed">
              {selectedPillar.deliverables}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
