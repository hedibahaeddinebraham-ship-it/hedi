import React, { useState } from 'react';
import {
  HeartPulse,
  Activity,
  Brain,
  TrendingUp,
  Database,
  AlertTriangle,
  BookOpen,
  Printer,
  Bookmark,
  ChevronRight,
  BarChart2,
  Cpu
} from 'lucide-react';
import { PHMWorkflowDiagram } from '../components/interactive/PHMWorkflowDiagram';
import { RULDegradationSimulator } from '../components/interactive/RULDegradationSimulator';
import { PHMFleetDashboard } from '../components/interactive/PHMFleetDashboard';
import { ScientificSectionPanel } from '../components/common/ScientificSectionPanel';
import { useFavorites } from '../context/FavoritesContext';

export const Module5PHM: React.FC = () => {
  const { addFavorite, isFavorite, removeFavorite } = useFavorites();
  const pageId = 'module-5';
  const favoriteActive = isFavorite(pageId);
  const [activeTab, setActiveTab] = useState<'phm' | 'rul' | 'ai' | 'fleet'>('phm');

  const toggleBookmark = () => {
    if (favoriteActive) {
      removeFavorite(pageId);
    } else {
      addFavorite({
        id: pageId,
        title: 'Module 5 : PHM & Santé des Équipements',
        category: 'Module de Recherche',
        path: '/module-5'
      });
    }
  };

  const PHM_LEVELS = [
    { level: 'Détection', desc: 'Reconnaissance de l\'occurrence d\'un défaut.', confidence: '> 90%', icon: '🔍', color: 'text-cyan-400' },
    { level: 'Isolation', desc: 'Identification du composant ou sous-système défaillant.', confidence: '> 80%', icon: '📍', color: 'text-blue-400' },
    { level: 'Identification', desc: 'Détermination du mode de défaillance spécifique (nature physique).', confidence: '> 70%', icon: '🏷️', color: 'text-indigo-400' },
    { level: 'Pronostic', desc: 'Prédiction de la RUL et de la trajectoire de dégradation.', confidence: 'IC 90%', icon: '📈', color: 'text-purple-400' },
    { level: 'Advisor', desc: 'Recommandation de la décision de maintenance optimale.', confidence: 'Optimisée', icon: '💡', color: 'text-amber-400' },
  ];

  const AI_METHODS = [
    {
      cat: 'Machine Learning Classique',
      methods: [
        { name: 'Random Forest / XGBoost', use: 'Classification multi-classes des modes de défaillance, importance des features', acc: '88–94%' },
        { name: 'SVM (Support Vector Machine)', use: 'Classification binaire (sain/défaillant), détection d\'anomalies one-class', acc: '85–92%' },
        { name: 'k-NN & Isolation Forest', use: 'Détection d\'anomalies non supervisée, profils de dégradation', acc: '80–88%' },
      ],
      color: 'border-cyan-500/30 text-cyan-400'
    },
    {
      cat: 'Deep Learning',
      methods: [
        { name: 'CNN-1D / CNN-2D (spectrogramme)', use: 'Extraction automatique de features vibratoires, classification de défauts', acc: '95–99%' },
        { name: 'LSTM / GRU (séries temporelles)', use: 'Prédiction RUL, modélisation de la dynamique de dégradation', acc: '90–96%' },
        { name: 'Autoencoder / VAE', use: 'Détection d\'anomalies non supervisée, reconstruction de signal sain', acc: '85–93%' },
        { name: 'Transformer / Attention', use: 'Analyse multi-capteurs, long terme, corrélations inter-équipements', acc: '93–98%' },
      ],
      color: 'border-purple-500/30 text-purple-400'
    },
    {
      cat: 'Modèles Physico-Statistiques',
      methods: [
        { name: 'Filtre de Kalman / Particules', use: 'Fusion de données multi-capteurs, mise à jour bayésienne d\'état', acc: 'Adaptatif' },
        { name: 'Processus Gamma / Wiener', use: 'Modélisation stochastique de la dégradation monotone (usure, fatigue)', acc: 'Analytique' },
        { name: 'Modèle de Cox proportionnel', use: 'Analyse de survie, influence des covariables opérationnelles sur la RUL', acc: 'Probabiliste' },
      ],
      color: 'border-teal-500/30 text-teal-400'
    },
  ];

  const HI_INDICATORS = [
    { name: 'RMS (Root Mean Square)', desc: 'Énergie vibratoire globale. Augmentation progressive avec la dégradation.', sensitivity: 'Basse–Moyenne (stades 3-4)' },
    { name: 'Kurtosis', desc: 'Mesure de l\'impulsivité. Kurtosis > 4 : apparition de chocs (défauts roulements stade 2).', sensitivity: 'Haute (stades 1-2), décroît en stade 4' },
    { name: 'Crest Factor', desc: 'Rapport crête/RMS. Sensible aux chocs périodiques précis.', sensitivity: 'Moyenne (stade 2-3)' },
    { name: 'BPFO/BPFI Amplitude', desc: 'Amplitude aux fréquences caractéristiques de défauts. Croissance exponentielle.', sensitivity: 'Haute (stades 2-4)' },
    { name: 'Entropie Spectrale', desc: 'Complexité du spectre. Un spectre plus riche en fréquences = dégradation avancée.', sensitivity: 'Haute (tous stades)' },
    { name: 'Health Index (HI)', desc: 'Indicateur composite normalisé [0, 1]. HI = 1 : état neuf ; HI → 0 : défaillance.', sensitivity: 'Haute (fusion multi-features)' },
  ];

  const PROGNOSTIC_MODELS = [
    {
      model: 'Modèle de Paris (Fatigue)',
      formula: 'da/dN = C × (ΔK)^m',
      desc: 'Propagation de fissures sous chargement cyclique. Paramètres C et m matériau-dépendants.',
      domain: 'Structures, arbres, engrenages'
    },
    {
      model: 'Loi d\'Arrhénius (Thermique)',
      formula: 'λ(T) = A × exp(-Ea / kT)',
      desc: 'Influence de la température sur le taux de défaillance des composants électroniques et isolants.',
      domain: 'Moteurs électriques, convertisseurs'
    },
    {
      model: 'Processus Gamma Stochastique',
      formula: 'X(t) ~ Gamma(α(t), β)',
      desc: 'Modélisation de la dégradation monotone non-décroissante. Estimation bayésienne des paramètres.',
      domain: 'Roulements, pignons, piles combustible'
    },
    {
      model: 'Réseau LSTM (Deep Learning)',
      formula: 'h_t = LSTM(x_t, h_{t-1}, C_{t-1})',
      desc: 'Apprentissage de la dynamique temporelle de dégradation depuis les données historiques. État de l\'art actuel.',
      domain: 'Universel (multi-capteurs)'
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-teal-950/50 to-slate-900/80 rounded-2xl border border-teal-500/25 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 rounded-2xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-teal-950/80 border border-teal-500/40">
                <HeartPulse className="w-6 h-6 text-teal-400" />
              </div>
              <span className="text-xs font-bold text-teal-400 tracking-[0.2em] uppercase">Module 05 / 06</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
              PHM : <span className="text-teal-400">Pronostic, Santé & Intelligence Artificielle</span>
            </h1>
            <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
              Prognostics and Health Management (PHM) — Du diagnostic à la prédiction de la Durée de Vie Résiduelle (RUL). 
              Health Index, modèles de dégradation stochastiques, Deep Learning (CNN, LSTM) et tableaux de bord de flotte prédictifs.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['ISO 13381 (Pronostic)', 'SAE JA6268 (PHM)', 'NASA CMAPSS Dataset', 'IEEE PHM Society', 'NIST IR 8208'].map(b => (
                <span key={b} className="px-2.5 py-1 text-xs font-semibold bg-teal-900/40 text-teal-300 rounded-full border border-teal-500/30">{b}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <button onClick={() => window.print()} className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/50 hover:border-slate-500 text-slate-400 hover:text-white transition" title="Imprimer">
              <Printer className="w-4 h-4" />
            </button>
            <button onClick={toggleBookmark} className={`p-2.5 rounded-lg border transition ${favoriteActive ? 'bg-teal-950/80 border-teal-500/60 text-teal-400' : 'bg-slate-800/80 border-slate-700/50 text-slate-400 hover:text-teal-400'}`} title="Favoris">
              <Bookmark className={`w-4 h-4 ${favoriteActive ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800">
        {[
          { key: 'phm', label: 'Workflow PHM', icon: <HeartPulse className="w-4 h-4" /> },
          { key: 'rul', label: 'Pronostic & RUL', icon: <TrendingUp className="w-4 h-4" /> },
          { key: 'ai', label: 'IA & Modèles ML', icon: <Brain className="w-4 h-4" /> },
          { key: 'fleet', label: 'Dashboard Flotte', icon: <BarChart2 className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-all -mb-px ${
              activeTab === tab.key
                ? 'border-teal-400 text-teal-400 bg-teal-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: PHM */}
      {activeTab === 'phm' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <HeartPulse className="w-6 h-6 text-teal-400" />
              Cadre PHM — Architecture et Flux de Données
            </h2>
            <p className="text-slate-400 text-sm mb-4 max-w-3xl">
              Le PHM (Prognostics and Health Management) est un cadre systémique (ISO 13381, SAE JA6268) qui intègre la surveillance continue, 
              le traitement des données, le diagnostic, le pronostic et la prise de décision de maintenance pour maximiser la disponibilité opérationnelle.
            </p>
            <PHMWorkflowDiagram />
          </section>

          <section>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-400" /> Niveaux de Maturité PHM (NASA GSFC)
            </h3>
            <div className="grid sm:grid-cols-5 gap-3">
              {PHM_LEVELS.map((l, i) => (
                <div key={l.level} className="relative p-4 rounded-xl bg-slate-900/60 border border-slate-700/50 hover:border-teal-500/30 transition group">
                  {i < PHM_LEVELS.length - 1 && (
                    <div className="hidden sm:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-slate-600 text-lg">›</div>
                  )}
                  <div className="text-2xl mb-2">{l.icon}</div>
                  <div className={`font-black text-sm ${l.color}`}>{l.level}</div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{l.desc}</p>
                  <div className={`text-xs font-bold mt-2 ${l.color}`}>Confiance : {l.confidence}</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-teal-400" /> Indicateurs de Santé (Health Indicators)
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-700/50">
              <table className="w-full text-xs">
                <thead className="bg-slate-900/80">
                  <tr>
                    <th className="px-4 py-3 text-left text-teal-400 font-bold">Indicateur</th>
                    <th className="px-4 py-3 text-left text-slate-400 font-medium">Description & Interprétation</th>
                    <th className="px-4 py-3 text-left text-slate-400 font-medium">Sensibilité</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {HI_INDICATORS.map(hi => (
                    <tr key={hi.name} className="hover:bg-slate-900/40 transition">
                      <td className="px-4 py-3 font-semibold text-teal-300 whitespace-nowrap">{hi.name}</td>
                      <td className="px-4 py-3 text-slate-300">{hi.desc}</td>
                      <td className="px-4 py-3 text-slate-400">{hi.sensitivity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Tab: RUL */}
      {activeTab === 'rul' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-teal-400" />
              Simulateur de Pronostic & Durée de Vie Résiduelle (RUL)
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              La RUL (Remaining Useful Life) représente la durée de fonctionnement estimée avant que la performance d'un équipement 
              ne chute sous un seuil de défaillance fonctionnelle. Son estimation intègre l'état actuel, la trajectoire de dégradation 
              et les incertitudes (Jardine et al., 2006 ; Pecht & Gu, 2009).
            </p>
            <div className="p-4 rounded-xl bg-teal-950/20 border border-teal-500/20 mb-6 font-mono text-sm text-center">
              <span className="text-teal-400 font-bold">RUL = EOL - t_actuel</span>
              <div className="text-slate-400 text-xs mt-1">EOL = End Of Life (seuil de défaillance fonctionnelle) | t = temps actuel</div>
            </div>
            <RULDegradationSimulator />
          </section>

          <section>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-teal-400" /> Modèles de Pronostic
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {PROGNOSTIC_MODELS.map(m => (
                <div key={m.model} className="p-5 rounded-xl bg-slate-900/60 border border-slate-700/50 hover:border-teal-500/30 transition">
                  <div className="font-bold text-teal-300 text-sm mb-1">{m.model}</div>
                  <div className="font-mono text-xs text-cyan-400 bg-slate-950/60 px-2 py-1 rounded mb-2">{m.formula}</div>
                  <p className="text-xs text-slate-400 mb-2">{m.desc}</p>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-teal-950/60 border border-teal-500/30 text-teal-400">{m.domain}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab: AI */}
      {activeTab === 'ai' && (
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Brain className="w-6 h-6 text-teal-400" />
              Intelligence Artificielle & Machine Learning pour le PHM
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              Les algorithmes de ML et de Deep Learning permettent d'extraire des patterns complexes des données de condition pour 
              la classification des modes de défaillance et la prédiction de la RUL. Benchmark selon les datasets NASA CMAPSS, PRONOSTIA (IEEE PHM 2012), C-MAPSS.
            </p>
            <div className="space-y-6">
              {AI_METHODS.map(cat => (
                <div key={cat.cat} className={`rounded-xl border ${cat.color.split(' ')[0]} overflow-hidden`}>
                  <div className="bg-slate-900/80 px-5 py-3 border-b border-slate-800">
                    <h3 className={`font-bold text-sm ${cat.color.split(' ')[1]}`}>{cat.cat}</h3>
                  </div>
                  <div className="divide-y divide-slate-800/60">
                    {cat.methods.map(m => (
                      <div key={m.name} className="px-5 py-3 flex flex-wrap items-center gap-3 text-xs hover:bg-slate-900/40 transition">
                        <span className={`font-bold w-52 flex-shrink-0 ${cat.color.split(' ')[1]}`}>{m.name}</span>
                        <span className="text-slate-300 flex-1">{m.use}</span>
                        <span className="text-emerald-400 font-mono font-semibold">Acc: {m.acc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-5 rounded-xl bg-slate-900/60 border border-slate-700/50">
              <h4 className="font-bold text-teal-400 text-sm mb-3 flex items-center gap-2"><Cpu className="w-4 h-4" />Datasets de Référence PHM</h4>
              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                {[
                  { name: 'NASA CMAPSS', desc: 'C-MAPSS : 4 sous-ensembles de données de turbines à gaz simulées. Référence pour la RUL.', url: 'https://www.nasa.gov/content/prognostics-center-of-excellence-data-set-repository' },
                  { name: 'PRONOSTIA (IEEE PHM 2012)', desc: 'Données de roulements accélérés à rupture. 17 runs. Fréquence 25,6 kHz.', url: 'https://www.femto-st.fr/en/Research-departments/AS2M/Research-groups/PHM/IEEE-PHM-2012-Data-challenge' },
                  { name: 'Case Western Reserve (CWRU)', desc: 'Défauts EDM sur roulements 6205-2RS. Conditions de charge variables. Standard de référence.', url: 'https://csegroups.case.edu/bearingdatacenter/home' },
                ].map(ds => (
                  <div key={ds.name} className="p-3 rounded-lg bg-slate-800/60 border border-slate-700/40">
                    <div className="font-semibold text-teal-300">{ds.name}</div>
                    <div className="text-slate-400 mt-1">{ds.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Tab: Fleet */}
      {activeTab === 'fleet' && (
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <BarChart2 className="w-6 h-6 text-teal-400" />
              Tableau de Bord PHM de Flotte
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              Vue consolidée de l'état de santé (Health Index), de la RUL estimée et des alertes prédictives pour une flotte multi-équipements. 
              Permet la priorisation des interventions de maintenance et l'optimisation des ressources de maintenance.
            </p>
            <PHMFleetDashboard />
          </section>
        </div>
      )}

      {/* SECTION : ÉTUDE DE CAS INDUSTRIELLE DÉTAILLÉE */}
      <section className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-teal-400 font-semibold tracking-wider">
            Cas Industriel d'Application
          </span>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Pronostic Stochastique de RUL : Paliers de Broche Haute Vitesse CNC (24 000 tr/min)
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-teal-300">
              1. Contexte & Fusion de Données (HI)
            </h4>
            <p>
              Broche d'usinage grande vitesse sur centre 5 axes usinant des carters aéronautiques en Inconel 718.
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-400">
              <li>• Instrumentation : 2 accéléromètres haute fréquence (100 kHz) + 2 sondes Pt100 palier.</li>
              <li>• Extraction continue : RMS, Kurtosis, énergie spectrale HF (bande 5-15 kHz).</li>
              <li>• Calcul de l'Indice de Santé HI fusionné par distance de Mahalanobis normalisée : chute de HI de 0,92 à <strong>0,54</strong> en 120 heures.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-teal-300">
              2. Modélisation PHM (Wiener & RUL Probabiliste)
            </h4>
            <p>
              Projection stochastique de la cinétique d'endommagement :
            </p>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>• Ajustement d'un <strong>processus de Wiener avec dérive</strong> : vitesse d'usure μ = 0,0038 h⁻¹ et diffusion σ = 0,0012 h⁻¹/².</li>
              <li>• Seuil critique de fin de vie fonctionnelle fixé à HI_critique = 0,20.</li>
              <li>• Espérance de RUL calculée : <strong>285 heures</strong> (~12 jours ouvrés de production continue).</li>
              <li>• Intervalle de confiance probabiliste à 95 % : RUL ∈ [228 h ; 342 h].</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-teal-300">
              3. Décision & Impact Industriel
            </h4>
            <p>
              Pilotage logistique en boucle fermée via la GMAO :
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-emerald-400">
              <li>• Remplacement de la broche ordonnancé à t = 220 h, en amont de la borne basse à 95 %.</li>
              <li>• Zéro rupture en cours d'usinage, évitant le rebut d'une pièce Inconel brute valorisée à <strong>45 000 €</strong>.</li>
              <li>• Exploitation de <strong>220 heures de vie utile supplémentaires</strong> par rapport au remplacement préventif forfaitaire aveugle.</li>
              <li>• Baisse de 22 % du budget annuel de remplacement de broches d'atelier.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SCIENTIFIC EXTENSION PANEL (Requirements 2, 3, 4, 8, 9, 10) */}
      <ScientificSectionPanel moduleId="module-5" />
    </div>
  );
};
