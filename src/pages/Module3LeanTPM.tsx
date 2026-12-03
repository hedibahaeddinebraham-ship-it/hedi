import React, { useState } from 'react';
import {
  Compass,
  BarChart2,
  Layers,
  Repeat,
  CheckSquare,
  ClipboardList,
  ArrowRight,
  Bookmark,
  Printer,
  Target,
  TrendingUp,
  Users,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { TPM8PillarsDiagram } from '../components/interactive/TPM8PillarsDiagram';
import { OEECalculator } from '../components/interactive/OEECalculator';
import { ParetoChartViewer } from '../components/interactive/ParetoChartViewer';
import { IshikawaDiagramViewer } from '../components/interactive/IshikawaDiagramViewer';
import { DMAICStepper } from '../components/interactive/DMAICStepper';
import { ScientificSectionPanel } from '../components/common/ScientificSectionPanel';
import { useFavorites } from '../context/FavoritesContext';

export const Module3LeanTPM: React.FC = () => {
  const { addFavorite, isFavorite, removeFavorite } = useFavorites();
  const pageId = 'module-3';
  const favoriteActive = isFavorite(pageId);
  const [activeTab, setActiveTab] = useState<'tpm' | 'rcm' | 'oee' | 'dmaic'>('tpm');

  const toggleBookmark = () => {
    if (favoriteActive) {
      removeFavorite(pageId);
    } else {
      addFavorite({
        id: pageId,
        title: 'Module 3 : Lean Maintenance & TPM',
        category: 'Module de Recherche',
        path: '/module-3'
      });
    }
  };

  const TPM_PILLARS = [
    { num: 1, name: 'Maintenance Autonome', abbr: 'Jishu-Hozen', color: 'text-cyan-400', desc: 'L\'opérateur devient gardien de sa machine : nettoyage, inspection, lubrification, serrage et petits réglages selon des standards définis.' },
    { num: 2, name: 'Maintenance Planifiée', abbr: 'Keikaku-Hozen', color: 'text-blue-400', desc: 'Élimination des pannes par une maintenance préventive rigoureuse basée sur MTBF, MTTR et les données historiques des défaillances.' },
    { num: 3, name: 'Amélioration Focalisée', abbr: 'Kobetsu-Kaizen', color: 'text-indigo-400', desc: 'Groupes de travail pluridisciplinaires pour l\'élimination systématique des « Grandes Pertes » identifiées par l\'analyse OEE.' },
    { num: 4, name: 'Maintenance de la Qualité', abbr: 'Hinshitsu-Hozen', color: 'text-purple-400', desc: 'Zéro défaut par le contrôle des conditions d\'équipement qui génèrent des non-conformités : corrélation outil-qualité-machine.' },
    { num: 5, name: 'Formation & Compétences', abbr: 'Kyouiku & Kunren', color: 'text-amber-400', desc: 'Développement des compétences pluridisciplinaires (mainteneurs et opérateurs) pour une culture de l\'excellence opérationnelle.' },
    { num: 6, name: 'Maîtrise Initiale', abbr: 'Shoki Kanri', color: 'text-orange-400', desc: 'Intégration de la maintenabilité dès la conception : LCC, FMEA préventive, préséries et validation avant production de masse.' },
    { num: 7, name: 'TPM dans les Bureaux', abbr: 'Jimusho TPM', color: 'text-teal-400', desc: 'Extension de la démarche 5S et amélioration continue aux fonctions support : achats, méthodes, planification et ordonnancement.' },
    { num: 8, name: 'Sécurité & Environnement', abbr: 'Kankyou', color: 'text-emerald-400', desc: 'Élimination des accidents (zéro accident) et des incidents environnementaux. Conditions de travail saines et ergonomiques.' },
  ];

  const RCM_STEPS = [
    { step: '1', title: 'Sélection du système', desc: 'Définition des frontières du système et recueil des données opérationnelles et de maintenance existantes.' },
    { step: '2', title: 'Fonctions & Performances', desc: 'Identification des fonctions primaires et secondaires et de leurs standards de performance quantifiés.' },
    { step: '3', title: 'Défaillances Fonctionnelles', desc: 'Recension des états dans lesquels le système ne remplit plus ses fonctions (selon les critères SAE JA1011).' },
    { step: '4', title: 'Modes de Défaillance', desc: 'Identification des événements physiques ou chimiques susceptibles de causer chaque défaillance fonctionnelle.' },
    { step: '5', title: 'Effets & Conséquences', desc: 'Analyse des effets de chaque mode de défaillance et classement selon: sécurité, environnement, opérationnel, économique.' },
    { step: '6', title: 'Sélection des Tâches', desc: 'Arbre de décision RCM pour choisir la stratégie optimale : prédictif, préventif, correction différée, reconception ou acceptation.' },
  ];

  const SIX_BIG_LOSSES = [
    { cat: 'Disponibilité', losses: ['Pannes et arrêts (> 10 min)', 'Changements de production et réglages'], color: 'bg-red-500/20 border-red-500/40 text-red-400' },
    { cat: 'Performance', losses: ['Marches à vide et micro-arrêts (< 10 min)', 'Vitesse réduite / sous-allure'], color: 'bg-amber-500/20 border-amber-500/40 text-amber-400' },
    { cat: 'Qualité', losses: ['Rebuts et retouches en régime établi', 'Chutes et pertes au démarrage'], color: 'bg-blue-500/20 border-blue-500/40 text-blue-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-indigo-950/60 to-slate-900/80 rounded-2xl border border-indigo-500/25 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 rounded-2xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-indigo-950/80 border border-indigo-500/40">
                <Compass className="w-6 h-6 text-indigo-400" />
              </div>
              <span className="text-xs font-bold text-indigo-400 tracking-[0.2em] uppercase">Module 03 / 06</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
              Lean Maintenance : <span className="text-indigo-400">TPM, RCM & 5S</span>
            </h1>
            <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
              Excellence Opérationnelle — Suppression des gaspillages et des pertes cachées. Maîtrise du Taux de Rendement Synthétique (TRS/OEE), 
              déploiement des 8 piliers TPM (Nakajima 1988), analyse fonctionnelle RCM selon SAE JA1011 et cycle DMAIC Six Sigma.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['SAE JA1011 (RCM)', 'Nakajima 1988 (TPM)', 'IEC 60300-3-11', 'Six Sigma / DMAIC', 'TRS / OEE'].map(b => (
                <span key={b} className="px-2.5 py-1 text-xs font-semibold bg-indigo-900/40 text-indigo-300 rounded-full border border-indigo-500/30">{b}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <button onClick={() => window.print()} className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/50 hover:border-slate-500 text-slate-400 hover:text-white transition" title="Imprimer">
              <Printer className="w-4 h-4" />
            </button>
            <button onClick={toggleBookmark} className={`p-2.5 rounded-lg border transition ${favoriteActive ? 'bg-indigo-950/80 border-indigo-500/60 text-indigo-400' : 'bg-slate-800/80 border-slate-700/50 text-slate-400 hover:text-indigo-400'}`} title="Favoris">
              <Bookmark className={`w-4 h-4 ${favoriteActive ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-0">
        {[
          { key: 'tpm', label: 'TPM & 8 Piliers', icon: <Layers className="w-4 h-4" /> },
          { key: 'rcm', label: 'RCM & Arbre de Décision', icon: <ClipboardList className="w-4 h-4" /> },
          { key: 'oee', label: 'TRS / OEE & Grandes Pertes', icon: <BarChart2 className="w-4 h-4" /> },
          { key: 'dmaic', label: 'Pareto & DMAIC', icon: <Target className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-all -mb-px ${
              activeTab === tab.key
                ? 'border-indigo-400 text-indigo-400 bg-indigo-950/30'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: TPM */}
      {activeTab === 'tpm' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Layers className="w-6 h-6 text-indigo-400" />
              Total Productive Maintenance — Les 8 Piliers de Nakajima
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              La TPM (Seiichi Nakajima, 1988) est un système de management qui vise <strong className="text-white">Zéro Panne, Zéro Défaut, Zéro Accident</strong> en impliquant 
              l'ensemble du personnel. Son déploiement repose sur 8 piliers complémentaires, tous orientés vers la maximisation du TRS.
            </p>
            <TPM8PillarsDiagram />
          </section>

          <section>
            <h3 className="text-lg font-bold text-indigo-300 mb-4 flex items-center gap-2">
              <CheckSquare className="w-5 h-5" /> Détail des 8 Piliers TPM
            </h3>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {TPM_PILLARS.map(p => (
                <div key={p.num} className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50 hover:border-indigo-500/30 transition group">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-3xl font-black ${p.color} opacity-30 group-hover:opacity-60 transition`}>{p.num < 10 ? `0${p.num}` : p.num}</span>
                    <div>
                      <div className={`text-xs font-bold ${p.color}`}>{p.abbr}</div>
                      <div className="text-sm font-semibold text-white leading-tight">{p.name}</div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 5S Section */}
          <section className="bg-slate-900/50 rounded-xl border border-slate-700/50 p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Repeat className="w-5 h-5 text-teal-400" /> La Démarche 5S — Fondation du Lean
            </h3>
            <div className="grid sm:grid-cols-5 gap-3">
              {[
                { s: '1S', jp: 'Seiri', fr: 'Trier', desc: 'Éliminer tout ce qui est inutile sur le poste de travail. Critère : usage ≥ 1 fois par mois.', color: 'border-red-500/40 text-red-400' },
                { s: '2S', jp: 'Seiton', fr: 'Ranger', desc: 'Définir une place pour chaque objet. Rangement visuel, étiquetage, ombres portées.', color: 'border-amber-500/40 text-amber-400' },
                { s: '3S', jp: 'Seiso', fr: 'Nettoyer', desc: 'Nettoyage = inspection. Détecter les fuites, l\'usure, les anomalies lors du nettoyage quotidien.', color: 'border-yellow-500/40 text-yellow-400' },
                { s: '4S', jp: 'Seiketsu', fr: 'Standardiser', desc: 'Formaliser les standards des 3 premiers S (check-lists visuelles, photos avant/après, fiches de poste).', color: 'border-teal-500/40 text-teal-400' },
                { s: '5S', jp: 'Shitsuke', fr: 'Maintenir', desc: 'Discipline et amélioration continue. Audits 5S réguliers, indicateurs et culture de l\'excellence.', color: 'border-emerald-500/40 text-emerald-400' },
              ].map(s => (
                <div key={s.s} className={`p-4 rounded-lg bg-slate-800/60 border ${s.color}`}>
                  <div className={`text-xl font-black ${s.color.replace('border-', 'text-').replace('/40', '')}`}>{s.s}</div>
                  <div className="text-sm font-bold text-white">{s.jp} — {s.fr}</div>
                  <p className="text-xs text-slate-400 mt-1">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab: RCM */}
      {activeTab === 'rcm' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-indigo-400" />
              RCM — Reliability-Centered Maintenance (SAE JA1011)
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              La RCM est une méthodologie structurée (initialement développée par Nowlan & Heap pour la FAA en 1978, formalisée par SAE JA1011 en 1999) 
              qui détermine la politique de maintenance optimale pour chaque équipement selon ses fonctions, ses modes de défaillance et leurs conséquences.
            </p>

            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-700/50">
                <h4 className="font-bold text-indigo-300 mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4" />7 Questions Fondamentales RCM</h4>
                <ol className="space-y-2">
                  {[
                    'Quelles sont les fonctions et les standards de performance ?',
                    'De quelle façon peut-il ne plus assurer ces fonctions (défaillances fonctionnelles) ?',
                    'Quel est la cause de chaque défaillance fonctionnelle (mode de défaillance) ?',
                    'Que se passe-t-il lorsqu\'un mode de défaillance se produit (effets) ?',
                    'En quoi cela importe-t-il (conséquences sur S, E, O, Éco) ?',
                    'Que peut-on faire pour prévenir chaque défaillance (tâches proactives) ?',
                    'Que faire si aucune tâche de prévention n\'est applicable ou applicable ?'
                  ].map((q, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-900/60 border border-indigo-500/40 text-indigo-400 text-[10px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                      {q}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-700/50">
                <h4 className="font-bold text-indigo-300 mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4" />Courbes de Défaillance RCM</h4>
                <p className="text-xs text-slate-400 mb-4">L'analyse RCM a révélé (Nowlan & Heap, 1978) que seulement 11% des équipements complexes suivent la courbe en baignoire classique. 89% ne montrent pas de corrélation fiable entre âge et probabilité de défaillance.</p>
                <div className="space-y-2">
                  {[
                    { letter: 'A', desc: 'Courbe en Baignoire (usure classique)', pct: '4%', color: 'text-cyan-400' },
                    { letter: 'B', desc: 'Usure graduelle sans défaillances jeunesse', pct: '2%', color: 'text-blue-400' },
                    { letter: 'C', desc: 'Défaillance en escalier (fatigue)', pct: '5%', color: 'text-indigo-400' },
                    { letter: 'D', desc: 'Taux aléatoire constant avec mortalité infantile', pct: '7%', color: 'text-purple-400' },
                    { letter: 'E', desc: 'Taux aléatoire constant', pct: '14%', color: 'text-amber-400' },
                    { letter: 'F', desc: 'Mortalité infantile puis taux aléatoire faible', pct: '68%', color: 'text-teal-400' },
                  ].map(curve => (
                    <div key={curve.letter} className="flex items-center gap-3 text-xs">
                      <span className={`font-black text-lg w-5 text-center ${curve.color}`}>{curve.letter}</span>
                      <span className="text-slate-300 flex-1">{curve.desc}</span>
                      <span className={`font-bold ${curve.color}`}>{curve.pct}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-3 italic">Source : Nowlan & Heap (1978), MSG-3, United Airlines — FAA Report</p>
              </div>
            </div>

            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <ArrowRight className="w-5 h-5 text-indigo-400" /> Processus RCM en 6 Étapes
            </h3>
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500/60 to-transparent hidden sm:block" />
              <div className="space-y-4">
                {RCM_STEPS.map((s, _i) => (
                  <div key={s.step} className="sm:pl-16 relative">
                    <div className="absolute left-0 top-4 w-12 h-12 rounded-full bg-indigo-950/80 border-2 border-indigo-500/50 text-indigo-400 font-black text-lg flex items-center justify-center hidden sm:flex">
                      {s.step}
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50 hover:border-indigo-500/30 transition">
                      <h4 className="font-bold text-white text-sm">{s.title}</h4>
                      <p className="text-xs text-slate-400 mt-1">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Tab: OEE */}
      {activeTab === 'oee' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <BarChart2 className="w-6 h-6 text-indigo-400" />
              TRS / OEE — Taux de Rendement Synthétique
            </h2>
            <p className="text-slate-400 text-sm mb-4 max-w-3xl">
              Le TRS (ou OEE - Overall Equipment Effectiveness) est l'indicateur clé de la TPM. Il mesure l'efficacité globale d'un équipement en combinant 
              trois facteurs : <strong className="text-white">Disponibilité × Performance × Qualité</strong>.
            </p>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-cyan-500/20 font-mono text-sm text-center mb-6">
              <span className="text-cyan-400 font-bold text-lg">TRS = Disponibilité (A) × Performance (P) × Qualité (Q)</span>
              <div className="text-slate-400 text-xs mt-1">
                TRS monde = 60 % | TRS classe mondiale = 85 %+ (Nakajima, JIPM)
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-8">
              {SIX_BIG_LOSSES.map(cat => (
                <div key={cat.cat} className={`p-4 rounded-xl bg-slate-900/60 border ${cat.color.split(' ')[1]}`}>
                  <h4 className={`font-bold text-sm mb-2 ${cat.color.split(' ')[2]}`}>Pertes de {cat.cat}</h4>
                  <ul className="space-y-1">
                    {cat.losses.map(l => (
                      <li key={l} className="flex items-center gap-2 text-xs text-slate-300">
                        <ChevronRight className="w-3 h-3 text-slate-500 flex-shrink-0" />
                        {l}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <h3 className="text-lg font-bold text-white mb-4">Calculateur TRS Interactif</h3>
            <OEECalculator />
          </section>

          <section>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-indigo-400" />
              Analyse de Pareto des Défaillances
            </h3>
            <p className="text-slate-400 text-sm mb-4">
              La loi de Pareto (80/20) appliquée à la maintenance : 80% des pertes de production sont causées par 20% des modes de défaillance. 
              L'analyse ABC des équipements critique permet de prioriser les actions Kaizen.
            </p>
            <ParetoChartViewer />
          </section>
        </div>
      )}

      {/* Tab: DMAIC */}
      {activeTab === 'dmaic' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Target className="w-6 h-6 text-indigo-400" />
              Cycle DMAIC Six Sigma en Maintenance
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              Le DMAIC (Define - Measure - Analyze - Improve - Control) est le cycle d'amélioration du Six Sigma 
              appliqué à l'élimination des défauts et pertes chroniques. Son objectif : atteindre un niveau de qualité de 
              <strong className="text-white"> 3,4 DPMO</strong> (Défauts Par Million d'Opportunités), soit 6σ.
            </p>
            <DMAICStepper />
          </section>

          <section>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              Diagramme Ishikawa (5M / 6M)
            </h3>
            <p className="text-slate-400 text-sm mb-4">
              Le diagramme cause-effet d'Ishikawa (arête de poisson) permet l'analyse structurée des causes racines selon les 5M ou 6M. 
              Outil central dans les phases Analyse et Améliorer du DMAIC.
            </p>
            <IshikawaDiagramViewer />
          </section>
        </div>
      )}

      {/* SECTION : ÉTUDE DE CAS INDUSTRIELLE DÉTAILLÉE */}
      <section className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-indigo-400 font-semibold tracking-wider">
            Cas Industriel d'Application
          </span>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Démarche TPM & Chantier SMED : Ligne d'Encartonnage & Fardelage Grande Cadence
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-indigo-300">
              1. Contexte & Diagnostic Initial (Pareto)
            </h4>
            <p>
              Ligne d’emballage opérant en 3×8 (120 min/changement de format, 4 changements par semaine).
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-400">
              <li>• TRS initial mesuré : <strong>58,4 %</strong> (Disponibilité 68%, Cadence 89%, Qualité 96,5%).</li>
              <li>• Analyse Pareto : 72 % des temps d'arrêt imputables aux changements de bobines et réglages mécaniques.</li>
              <li>• Micro-arrêts cumulés non déclarés : 48 min par quart de travail.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-indigo-300">
              2. Plan d'Action TPM & SMED
            </h4>
            <p>
              Déploiement en 3 étapes :
            </p>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>• <strong>Chantier SMED :</strong> Conversion des opérations internes en opérations externes (pré-chauffage des barres de soudure, chariot d’outillage pré-réglé).</li>
              <li>• <strong>Piliers TPM :</strong> Instauration de la Maintenance Autonome (5S, gammes de nettoyage et lubrification par les conducteurs).</li>
              <li>• <strong>Poka-Yoke :</strong> Détrompeurs mécaniques et repères visuels couleur sur les cales d’écartement.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-indigo-300">
              3. Résultats Quantifiés & Bilan Économique
            </h4>
            <p>
              Gains constatés après 6 mois :
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-emerald-400">
              <li>• Temps de changement de série : de 120 min à <strong>18 minutes</strong> (-85 %).</li>
              <li>• TRS final d’atelier : porté de 58,4 % à <strong>79,2 %</strong> (+20,8 points).</li>
              <li>• Capacité de production nette additionnelle : <strong>+180 000 packs/mois</strong> sans investissement machine.</li>
              <li>• Économie valorisée : 210 k€/an pour un investissement de 24 k€.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SCIENTIFIC EXTENSION PANEL (Requirements 2, 3, 4, 8, 9, 10) */}
      <ScientificSectionPanel moduleId="module-3" />
    </div>
  );
};
