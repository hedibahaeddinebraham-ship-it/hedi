import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FlaskConical,
  ChevronRight,
  ArrowRight,
  TrendingUp,
  Activity,
  BarChart2,
  Zap,
  AlertCircle,
  CheckCircle2,
  FileText,
  Cpu,
  Database,
  ExternalLink,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { CASE_STUDIES } from '../data/caseStudies';
import { useTheme } from '../context/ThemeContext';

const CASE_HTML_PATHS: Record<string, string> = {
  'case-motor-55kw': `${import.meta.env.BASE_URL}etudes/cas1.html`,
  'case-oee-line': `${import.meta.env.BASE_URL}etudes/cas2.html`,
  'case-energy-iso50001': `${import.meta.env.BASE_URL}etudes/cas3.html`,
  'case-turbofan-phm': `${import.meta.env.BASE_URL}etudes/cas4.html`,
};

const CATEGORY_COLORS: Record<string, string> = {
  'Vibrations & Maintenance Prédictive': 'text-amber-400 bg-amber-950/40 border-amber-500/30',
  'Lean & Performance Industrielle': 'text-indigo-400 bg-indigo-950/40 border-indigo-500/30',
  'Management Énergétique': 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30',
};
const getCatColor = (cat: string) => CATEGORY_COLORS[cat] || 'text-cyan-400 bg-cyan-950/40 border-cyan-500/30';

export const EtudesDeCas: React.FC = () => {
  const { theme } = useTheme();
  const { hash } = useLocation();
  const [selectedCaseOverride, setSelectedCaseOverride] = useState<string | null>(null);
  const [lastHash, setLastHash] = useState<string>(hash);
  if (hash !== lastHash) {
    setLastHash(hash);
    setSelectedCaseOverride(null);
  }
  const hashCaseId = hash.replace(/^#/, '');
  const activeCase =
    selectedCaseOverride ??
    (CASE_STUDIES.some(c => c.id === hashCaseId) ? hashCaseId : (CASE_STUDIES[3]?.id || CASE_STUDIES[0]?.id || ''));
  const setActiveCase = (id: string) => setSelectedCaseOverride(id);
  const [viewMode, setViewMode] = useState<'interactive' | 'overview'>('interactive');
  const [isIframeExpanded, setIsIframeExpanded] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const cs = CASE_STUDIES.find(c => c.id === activeCase);
  const htmlPath = cs ? CASE_HTML_PATHS[cs.id] : undefined;

  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'SET_THEME', theme }, '*');
    }
  }, [theme]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-slate-900/90 via-orange-950/20 to-slate-900/90 rounded-2xl border border-orange-500/20 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 rounded-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-orange-950/80 border border-orange-500/40">
              <FlaskConical className="w-6 h-6 text-orange-400" />
            </div>
            <span className="text-xs font-bold text-orange-400 tracking-[0.2em] uppercase">Études de Cas Industrielles</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Cas Pratiques <span className="text-orange-400">Documentés</span>
          </h1>
          <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
            {CASE_STUDIES.length} études de cas industrielles détaillées avec méthodologie complète, calculs normés, 
            interprétations techniques et recommandations d'intervention. Données pédagogiques représentatives de cas réels.
          </p>
          <div className="flex items-center gap-2 mt-4">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span className="text-xs text-slate-400">
              Les données numériques sont générées par simulation physique représentative à visée pédagogique.
            </span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <FileText className="w-3.5 h-3.5" /> Cas disponibles
          </div>
          {CASE_STUDIES.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setActiveCase(c.id)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                activeCase === c.id
                  ? `${getCatColor(c.category)} border-opacity-60`
                  : 'bg-slate-900/60 border-slate-700/40 hover:border-slate-600 hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-black ${activeCase === c.id ? getCatColor(c.category).split(' ')[0] : 'text-slate-500'}`}>
                  CAS {i + 1 < 10 ? `0${i + 1}` : i + 1}
                </span>
              </div>
              <div className={`text-xs font-semibold leading-tight ${activeCase === c.id ? 'text-white' : 'text-slate-300'}`}>
                {c.title}
              </div>
              <div className={`mt-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border inline-block ${getCatColor(c.category)}`}>
                {c.category}
              </div>
            </button>
          ))}
        </div>

        {/* Main Content */}
        {cs && (
          <div className="lg:col-span-3 space-y-6">
            {/* Title Card */}
            <div className={`p-6 rounded-xl border ${getCatColor(cs.category)}`}>
              <div className={`text-xs font-bold uppercase tracking-wider mb-2 ${getCatColor(cs.category).split(' ')[0]}`}>
                {cs.category}
              </div>
              <h2 className="text-xl font-black text-white mb-1">{cs.title}</h2>
              <p className="text-sm text-slate-300">{cs.subtitle}</p>
            </div>

            {/* Mode Selector & Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 shadow-lg">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('interactive')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    viewMode === 'interactive'
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  Rapport Interactif Autonome
                </button>
                <button
                  onClick={() => setViewMode('overview')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    viewMode === 'overview'
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Fiche Synthétique
                </button>
              </div>

              {htmlPath && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsIframeExpanded(prev => !prev)}
                    className="px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition flex items-center gap-1"
                    title={isIframeExpanded ? "Réduire l'affichage" : "Agrandir la fenêtre"}
                  >
                    {isIframeExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                    <span>{isIframeExpanded ? 'Réduire' : 'Agrandir'}</span>
                  </button>

                  <a
                    href={htmlPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-cyan-300 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 transition flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Ouvrir Plein Écran</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            {/* Embedded Interactive Report */}
            {viewMode === 'interactive' && htmlPath && (
              <div className={`relative rounded-2xl overflow-hidden border border-cyan-500/30 shadow-2xl transition-all duration-300 ${isIframeExpanded ? 'h-[92vh]' : 'h-[750px]'}`}>
                <iframe
                  ref={iframeRef}
                  src={htmlPath}
                  title={cs.title}
                  className="w-full h-full border-none"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-downloads allow-modals"
                />
              </div>
            )}

            {/* Context & Equipment */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" /> Équipement
                </h3>
                <p className="text-sm text-slate-200">{cs.equipment}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-red-400" /> Problématique
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">{cs.problemStatement}</p>
              </div>
            </div>

            {/* Industrial Context */}
            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/20">
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">Contexte Industriel</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{cs.industrialContext}</p>
            </div>

            {/* Dataset Source & Traçabilité */}
            {cs.datasetSource && (
              <div className="p-5 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-3 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
                      <Database className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-cyan-400 font-semibold tracking-wider block">
                        Source du Dataset & Traçabilité Référente
                      </span>
                      <h4 className="text-sm font-bold text-white">
                        {cs.datasetSource.name}
                      </h4>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800">
                    {cs.datasetSource.type}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 text-[11px] block">Organisme / Institution :</span>
                    <span className="text-slate-200 font-medium">{cs.datasetSource.organization}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[11px] block">Banc d'essai / Benchmark :</span>
                    <span className="text-cyan-300 font-mono text-[11px]">{cs.datasetSource.repositoryOrBenchmark}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/80 text-[11px] text-slate-300 leading-relaxed">
                  <strong className="text-cyan-300 font-mono">Protocole d'échantillonnage & Capteurs : </strong>
                  {cs.datasetSource.samplingDetails}
                </div>

                {cs.datasetSource.url && (
                  <div className="pt-2 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400 text-[11px] font-mono">
                      {cs.datasetSource.doi ? `DOI Référencé : ${cs.datasetSource.doi}` : 'Accès jeu de données officiel'}
                    </span>
                    <a
                      href={cs.datasetSource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 text-[11px] font-mono font-medium transition"
                    >
                      <span>Consulter la Source du Dataset</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Input Parameters */}
            <div>
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" /> Paramètres d'Entrée
              </h3>
              <div className="overflow-x-auto rounded-xl border border-slate-700/50">
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-800/60">
                    {Object.entries(cs.inputParameters).map(([k, v]) => (
                      <tr key={k} className="hover:bg-slate-900/40 transition">
                        <td className="px-4 py-2.5 font-semibold text-slate-400 w-56">{k}</td>
                        <td className="px-4 py-2.5 font-mono font-bold text-cyan-300">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Methodology */}
            <div>
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-blue-400" /> Méthodologie d'Analyse
              </h3>
              <div className="space-y-2">
                {cs.analysisMethodology.map((step, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-950/60 border border-blue-500/40 text-blue-400 text-[10px] font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">{step.replace(/^\d+\.\s*/, '')}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Calculations */}
            <div>
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-400" /> Calculs Clés & Résultats
              </h3>
              <div className="grid sm:grid-cols-3 gap-4">
                {cs.keyCalculations.map((calc, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-900/70 border border-teal-500/20">
                    <div className="text-xs font-bold text-teal-300 mb-2">{calc.label}</div>
                    <div className="font-mono text-xs text-cyan-400 bg-slate-950/60 px-2 py-1.5 rounded mb-2 break-all">
                      {calc.formula}
                    </div>
                    <div className="text-lg font-black text-white">{calc.result}</div>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{calc.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interpretations */}
            <div>
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> Interprétations
              </h3>
              <div className="space-y-2">
                {cs.interpretations.map((interp, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-amber-950/20 border border-amber-500/20">
                    <ChevronRight className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-300 leading-relaxed">{interp}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div>
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Recommandations d'Action
              </h3>
              <div className="space-y-2">
                {cs.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-300 leading-relaxed">{rec}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Standards */}
            <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-slate-900/50 border border-slate-700/40">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Normes applicables :</span>
              {cs.applicableStandards.map(s => (
                <span key={s} className="text-xs px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-mono">{s}</span>
              ))}
            </div>

            {/* Disclaimer */}
            {cs.limitations && (
              <div className="flex items-start gap-2 text-[11px] text-slate-500 italic">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>{cs.limitations}</span>
              </div>
            )}

            {/* Navigation to next case */}
            <div className="flex justify-between pt-2">
              <Link to="/calculateurs" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition">
                ← Simulateurs & Calculateurs
              </Link>
              <Link to="/bibliographie" className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 transition">
                Sources & Normes <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
