import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Cpu, 
  Layers, 
  Compass, 
  Sliders, 
  HeartPulse, 
  Zap, 
  ShieldCheck, 
  Activity, 
  BookOpen, 
  ChevronRight,
  Calculator
} from 'lucide-react';
import { ConnectedMachineVisualizer } from '../components/interactive/ConnectedMachineVisualizer';
import { DownloadReportButton } from '../components/common/DownloadReportButton';

export const Home: React.FC = () => {
  const RESEARCH_AXES = [
    {
      num: '01',
      title: 'Concepts Fondamentaux & Fiabilité',
      subtitle: 'Stratégies de maintenance, FMDS, AMDEC & LCC',
      description: 'Analyse méthodique des défaillances, formalisation mathématique de la disponibilité intrinsèque (Ai = MTBF / (MTBF + MTTR)), taux d’aléa λ et optimisation du cycle de vie des équipements.',
      path: '/module-1',
      icon: <Cpu className="w-6 h-6 text-cyan-400" />,
      badges: ['NF EN 13306', 'IEC 60812 (AMDEC)', 'Fiabilité Exponentielle']
    },
    {
      num: '02',
      title: 'Maintenance 4.0 & GMAO 4.0',
      subtitle: 'IIoT, Jumeaux Numériques & Cybersécurité OT',
      description: 'Numérisation de la chaîne de valeur : capteurs intelligents, architecture Edge/Cloud, protocoles OPC UA et MQTT, intégration GMAO/ERP et sécurisation selon l’IEC 62443.',
      path: '/module-2',
      icon: <Layers className="w-6 h-6 text-blue-400" />,
      badges: ['OPC UA / MQTT', 'Purdue Model', 'GMAO Connectée']
    },
    {
      num: '03',
      title: 'Lean Maintenance : TPM, RCM, 5S',
      subtitle: 'Excellence Opérationnelle & TRS / OEE',
      description: 'Suppression des gaspillages et des arrêts masqués : 8 piliers de la TPM (Nakajima), analyse fonctionnelle RCM (SAE JA1011), cycle DMAIC Six Sigma et démarche 5S.',
      path: '/module-3',
      icon: <Compass className="w-6 h-6 text-indigo-400" />,
      badges: ['TRS / OEE', 'Pareto 80/20', 'Ishikawa 6M']
    },
    {
      num: '04',
      title: 'Concepts de la Maintenance Prédictive',
      subtitle: 'Traitement du Signal, FFT & Diagnostic',
      description: 'Surveillance avancée non destructive : analyse vibratoire selon ISO 20816, spectre FFT, calcul de Kurtosis, cinématique des roulements (BPFO/BPFI) et signature de courant statorique (MCSA).',
      path: '/module-4',
      icon: <Sliders className="w-6 h-6 text-amber-400" />,
      badges: ['ISO 20816', 'FFT & Spectre', 'Kurtosis & Chocs']
    },
    {
      num: '05',
      title: 'PHM : Prognostics & Health Management',
      subtitle: 'Health Index & Pronostic RUL Stochastique',
      description: 'Approche intégrée selon la norme ISO 13374 : extraction d’indicateurs de santé (Health Index), estimation de la durée de vie résiduelle (RUL) avec cône d’incertitude et matrice de criticité 5×5.',
      path: '/module-5',
      icon: <HeartPulse className="w-6 h-6 text-teal-400" />,
      badges: ['ISO 13374 (MIMOSA)', 'Health Index HI(t)', 'RUL 90% Conf.']
    },
    {
      num: '06',
      title: 'Management Énergétique & ISO 50001',
      subtitle: 'Efficacité Énergétique & Décarbonation',
      description: 'Synergie maintenance et transition énergétique : démarche PDCA ISO 50001, indicateurs EnPI, baseline EnB, rendement des moteurs électriques IE1 à IE4 (CEI 60034-30-1) et réduction des fuites d’air.',
      path: '/module-6',
      icon: <Zap className="w-6 h-6 text-emerald-400" />,
      badges: ['ISO 50001:2018', 'Moteurs IE4', 'Chasse aux Fuites']
    }
  ];

  const RESEARCH_JOURNEY = [
    { step: '1', title: 'Maintenance Classique', desc: 'Correctif d’urgence & préventif calendaire aveugle (Niveaux 1-5 AFNOR)' },
    { step: '2', title: 'Maintenance Optimisée', desc: 'Démarches Lean TPM, RCM Nowlan & Heap, 5S et analyse des causes racines' },
    { step: '3', title: 'Maintenance Connectée', desc: 'Déploiement des capteurs IIoT, passerelles Edge et GMAO 4.0 temps réel' },
    { step: '4', title: 'Maintenance Prédictive', desc: 'Surveillance vibratoire FFT, thermographie et détection précoce des seuils' },
    { step: '5', title: 'Pronostic PHM', desc: 'Health Index fusionné, modèles hybrides IA et estimation probabiliste de la RUL' },
    { step: '6', title: 'Performance Énergétique', desc: 'Management ISO 50001, audit des dérives et réduction de l’empreinte carbone' }
  ];

  return (
    <div className="space-y-16 py-6 sm:py-10">
      {/* 1. HERO SECTION */}
      <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-4xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-medium mb-5 shadow-sm">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span>4H2M — PORTFOLIO NUMÉRIQUE SCIENTIFIQUE & INDUSTRIEL</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
            Maintenance Industrielle 4.0 : <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">
              de la Fiabilité à l'Intelligence Prédictive
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl mx-auto">
            Recherche technique, analyse approfondie des stratégies de maintenance, surveillance continue des équipements critiques, pronostic stochastique (PHM) et optimisation de la performance énergétique industrielle.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#axes"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 transition"
            >
              <span>Découvrir les six axes</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <Link
              to="/calculateurs"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 text-xs font-bold uppercase tracking-wider transition"
            >
              <Calculator className="w-4 h-4 text-cyan-400" />
              <span>Consulter les indicateurs</span>
            </Link>

            <Link
              to="/etudes-de-cas"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 text-xs font-bold uppercase tracking-wider transition"
            >
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Études de Cas Réelles</span>
            </Link>

            <Link
              to="/bibliographie"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 text-xs font-bold uppercase tracking-wider transition"
            >
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>Sources Scientifiques</span>
            </Link>

            <DownloadReportButton variant="primary" />
          </div>
        </div>

        {/* 2. INTERACTIVE MACHINE SIMULATOR HERO */}
        <div className="max-w-6xl mx-auto">
          <ConnectedMachineVisualizer />
        </div>
      </section>

      {/* 3. KEY KPI REAL-TIME SNAPSHOT */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800/80 shadow-xl backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-5">
            <div>
              <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
                Indicateurs Clés de l'Ingénierie Industrielle
              </span>
              <h3 className="text-base font-bold text-white mt-0.5">
                Métriques de Fiabilité, Productivité & Énergie
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              Formules rigoureuses selon AFNOR NF EN 13306 & ISO 50001
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Disponibilité Intrinsèque</span>
              <span className="text-2xl font-black font-mono text-cyan-400 mt-1 block">99.84%</span>
              <span className="text-[10px] font-mono text-slate-400">A = MTBF / (MTBF+MTTR)</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Fiabilité MTBF</span>
              <span className="text-2xl font-black font-mono text-white mt-1 block">5 000 h</span>
              <span className="text-[10px] font-mono text-slate-400">λ = 2.0 × 10⁻⁴ h⁻¹</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Maintenabilité MTTR</span>
              <span className="text-2xl font-black font-mono text-amber-400 mt-1 block">8.0 h</span>
              <span className="text-[10px] font-mono text-slate-400">Temps actif réparation</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Rendement TRS / OEE</span>
              <span className="text-2xl font-black font-mono text-emerald-400 mt-1 block">82.9%</span>
              <span className="text-[10px] font-mono text-slate-400">D × P × Q (Cible TPM)</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Health Index (PHM)</span>
              <span className="text-2xl font-black font-mono text-teal-400 mt-1 block">96%</span>
              <span className="text-[10px] font-mono text-slate-400">RUL = 1 850 h</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Gains Énergie ISO 50001</span>
              <span className="text-2xl font-black font-mono text-indigo-400 mt-1 block">45.1 k€</span>
              <span className="text-[10px] font-mono text-slate-400">-282 MWh/an (Air+IE4)</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THE SIX RESEARCH MODULE CARDS */}
      <section id="axes" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Architecture des Six Modules
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-1">
            Les Six Grands Piliers de la Recherche
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Chaque module propose une analyse scientifique exhaustive, des formules mathématiques commentées, des visualisations interactives et des études de cas dédiées.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {RESEARCH_AXES.map((axis) => (
            <Link
              key={axis.num}
              to={axis.path}
              className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 transition flex flex-col justify-between group shadow-xl backdrop-blur-md relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-bl-full pointer-events-none group-hover:bg-cyan-500/10 transition" />

              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 group-hover:border-cyan-500/40 transition">
                    {axis.icon}
                  </div>
                  <span className="text-2xl font-black font-mono text-slate-700 group-hover:text-cyan-400/50 transition">
                    M{axis.num}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition">
                  {axis.title}
                </h3>
                <span className="text-xs font-mono text-slate-400 block mt-0.5">
                  {axis.subtitle}
                </span>

                <p className="text-xs text-slate-300 leading-relaxed mt-3 mb-4">
                  {axis.description}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {axis.badges.map((b, i) => (
                    <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                      {b}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono font-bold text-cyan-400 group-hover:translate-x-0.5 transition">
                  <span>Explorer le module M{axis.num}</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. RESEARCH JOURNEY / HISTORICAL EVOLUTION */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 shadow-2xl">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              Parcours de Recherche
            </span>
            <h3 className="text-xl sm:text-3xl font-extrabold text-white mt-1">
              L'Évolution des Stratégies Industrielles
            </h3>
            <p className="text-xs text-slate-400 mt-2">
              De la réaction après défaillance à la supervision probabiliste et à la sobriété énergétique continue.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {RESEARCH_JOURNEY.map((step, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-950 text-cyan-400 font-mono text-xs font-bold border border-cyan-700/60 mb-2">
                    {step.step}
                  </span>
                  <h4 className="text-xs font-bold text-white mb-1">
                    {step.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SCIENTIFIC OBJECTIVES & METHODOLOGY */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
            <div className="p-2.5 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800 w-fit mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-white mb-2">
              Rigueur & Conformité Normative
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Toutes les formulations mathématiques (MTBF, MTTR, Ai, TRS, FFT, Kurtosis, EnPI, RUL) sont rigoureusement indexées sur les normes officielles : ISO 50001, ISO 20816, ISO 13374, NF EN 13306, CEI 60812 et SAE JA1011.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
            <div className="p-2.5 rounded-xl bg-blue-950 text-blue-400 border border-blue-800 w-fit mb-3">
              <Activity className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-white mb-2">
              Interactivité & Calculs Opérationnels
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Aucun calcul n’est purement passif : les curseurs permettent de simuler les variations de vitesse (RPM), les taux de charge mécanique, les seuils d’alerte et de mesurer immédiatement leur impact financier et sécuritaire.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
            <div className="p-2.5 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800 w-fit mb-3">
              <Zap className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-white mb-2">
              Études de Cas & Transparence
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Les trois études de cas (moto-ventilateur 55 kW, ligne automatisée agroalimentaire, centrale d'air comprimé 250 kW) s'appuient sur des retours d'expérience authentiques d'ingénierie, avec identification claire des données pédagogiques.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
