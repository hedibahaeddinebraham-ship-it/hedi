import React, { useState } from 'react';
import { HelpCircle, CheckCircle, Info } from 'lucide-react';

interface IshikawaBranch {
  id: string;
  category: string;
  title: string;
  causes: { text: string; isRootCause?: boolean; action: string }[];
}

const ISHIKAWA_DATA: IshikawaBranch[] = [
  {
    id: 'materiel',
    category: 'Matériel (Machine)',
    title: 'Équipements, composants & outillages',
    causes: [
      { text: 'Jeu interne de roulement inadapté (C3 non respecté)', isRootCause: true, action: 'Standardiser référence 6312-C3 dans le magasin' },
      { text: 'Faux-rond d’arbre supérieur à 0.03 mm', action: 'Contrôle au comparateur au marbre' },
      { text: 'Accouplement élastique présentant un jeu angulaire', action: 'Remplacement de l’étoile élastomère' }
    ]
  },
  {
    id: 'matiere',
    category: 'Matière (Material)',
    title: 'Fluides, consommables & pièces',
    causes: [
      { text: 'Graisse inadaptée aux températures élevées (> 80°C)', isRootCause: true, action: 'Passage à une graisse polyurée haute température' },
      { text: 'Contamination de la graisse par l’eau de lavage', action: 'Remplacement des joints à lèvre par des chicanes' }
    ]
  },
  {
    id: 'methode',
    category: 'Méthode (Process)',
    title: 'Gammes opératoires & protocoles',
    causes: [
      { text: 'Montage roulement au marteau (sans appareil à induction)', isRootCause: true, action: 'Achat d’un appareil de chauffage par induction' },
      { text: 'Défaut de lignage d’arbres réalisé à la règle', action: 'Protocole obligatoire d’alignement au laser' },
      { text: 'Quantité de graisse non mesurée (sur-graissage)', action: 'Utilisation d’une pompe à graisse avec compteur volumétrique' }
    ]
  },
  {
    id: 'main-doeuvre',
    category: 'Main d’œuvre (Personnel)',
    title: 'Compétences, formation & communication',
    causes: [
      { text: 'Technicien intérimaire non formé au montage mécanique', isRootCause: true, action: 'Module de formation interne certifiant' },
      { text: 'Pression de reprise de production précipitant l’intervention', action: 'Consensus maintenance/production sur le temps d’essai' }
    ]
  },
  {
    id: 'milieu',
    category: 'Milieu (Environnement)',
    title: 'Conditions ambiantes & atelier',
    causes: [
      { text: 'Température du local d’extraction > 40°C en continu', action: 'Installation d’un extracteur d’air auxiliaire' },
      { text: 'Vibrations parasites transmises par le broyeur adjacent', action: 'Désolidarisation par plots antivibratoires' }
    ]
  },
  {
    id: 'mesure',
    category: 'Mesure (Métrologie)',
    title: 'Capteurs, étalonnage & indicateurs',
    causes: [
      { text: 'Seuil d’alerte SCADA configuré trop haut (7.5 mm/s)', isRootCause: true, action: 'Abaisser le seuil ISO 20816 Zone C à 4.5 mm/s' },
      { text: 'Pyromètre infrarouge avec émissivité mal calibrée', action: 'Étalonnage annuel et étiquette d’émissivité ε=0.95' }
    ]
  }
];

export const IshikawaDiagramViewer: React.FC = () => {
  const [selectedBranch, setSelectedBranch] = useState<IshikawaBranch>(ISHIKAWA_DATA[0]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Analyse des Causes Racines — Méthode des 6M (Kaoru Ishikawa)
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Diagramme d’Ishikawa : Échauffement Anormal & Rupture Palier Moto-Pompe
          </h4>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-cyan-300 border border-slate-800">
          Problème d’Ingénierie Résolu
        </span>
      </div>

      {/* 6M Ribbon / Grid Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-6">
        {ISHIKAWA_DATA.map((branch) => {
          const isSelected = selectedBranch.id === branch.id;
          const rootCount = branch.causes.filter(c => c.isRootCause).length;
          return (
            <button
              key={branch.id}
              onClick={() => setSelectedBranch(branch)}
              className={`p-3 rounded-lg border text-left transition flex flex-col justify-between ${
                isSelected
                  ? 'bg-cyan-950/80 border-cyan-400 shadow-md shadow-cyan-950/40 ring-1 ring-cyan-400'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div>
                <span className={`text-[10px] font-mono font-bold block ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`}>
                  M : {branch.category.split(' ')[0]}
                </span>
                <span className={`text-xs font-bold leading-tight block mt-0.5 ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                  {branch.category.split('(')[1]?.replace(')', '') || branch.category}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] font-mono">
                <span className="text-slate-400">{branch.causes.length} causes</span>
                {rootCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-800 font-bold">
                    {rootCount} racine
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Visual Fishbone Spine Layout */}
      <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 mb-5 relative overflow-hidden">
        <div className="text-[11px] font-mono text-slate-400 mb-3 flex items-center justify-between">
          <span>ARÊTE CENTRALE D’ISHIKAWA & CAUSES IDENTIFIÉES</span>
          <span className="text-cyan-400">Cliquez sur un "M" pour voir les actions correctives</span>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-4 px-2">
          {/* Left Branch Group */}
          <div className="grid grid-cols-3 gap-2 w-full md:w-3/4">
            {ISHIKAWA_DATA.map((b) => (
              <div
                key={b.id}
                onClick={() => setSelectedBranch(b)}
                className={`p-2 rounded cursor-pointer border text-center transition ${
                  selectedBranch.id === b.id
                    ? 'bg-cyan-950 border-cyan-400 text-cyan-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-xs font-bold block">{b.category.split(' ')[0]}</span>
                <span className="text-[10px] text-slate-400 truncate block">{b.title}</span>
              </div>
            ))}
          </div>

          {/* Central Arrow Spine */}
          <div className="hidden md:flex items-center text-cyan-400 shrink-0">
            <div className="w-16 h-1 bg-cyan-500" />
            <div className="w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-l-12 border-l-cyan-500" />
          </div>

          {/* Fish Head: Effect / Problem Statement */}
          <div className="p-3 rounded-lg bg-rose-950/80 border border-rose-500/50 text-rose-200 text-center w-full md:w-1/4 shadow-lg">
            <span className="text-[10px] font-mono uppercase font-bold block text-rose-300">EFFET CONSTATÉ</span>
            <span className="text-xs font-bold block mt-1">Échauffement et Casse Répétitive Palier 6312</span>
          </div>
        </div>
      </div>

      {/* Detail for Selected Branch */}
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
          <h5 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            <span>Branche : {selectedBranch.category}</span>
          </h5>
          <span className="text-xs font-mono text-slate-400">{selectedBranch.title}</span>
        </div>

        <div className="space-y-2.5">
          {selectedBranch.causes.map((cause, i) => (
            <div
              key={i}
              className={`p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                cause.isRootCause
                  ? 'bg-amber-950/30 border-amber-500/50 text-amber-200'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-start gap-2">
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                  cause.isRootCause ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-slate-800 text-slate-400'
                }`}>
                  {cause.isRootCause ? 'CAUSE RACINE' : 'Symptôme'}
                </span>
                <span className="font-medium text-white">{cause.text}</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-cyan-300 sm:text-right shrink-0">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Action : {cause.action}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
