import React, { useState } from 'react';
import { 
  BookOpen, 
  Table, 
  HelpCircle, 
  Sigma, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  ExternalLink, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Layers, 
  Sparkles,
  ArrowRight,
  Calculator,
  Compass
} from 'lucide-react';
import { MODULES_SCIENTIFIC_DATA } from '../../data/scientificModulesData';
import type { ModuleScientificDeepData, MathematicalFormulaData } from '../../data/scientificModulesData';

interface ScientificSectionPanelProps {
  moduleId: string;
}

export const ScientificSectionPanel: React.FC<ScientificSectionPanelProps> = ({ moduleId }) => {
  const data: ModuleScientificDeepData | undefined = MODULES_SCIENTIFIC_DATA[moduleId];
  const [selectedFormulaId, setSelectedFormulaId] = useState<string>(
    data?.mathematicalFormulas[0]?.id || ''
  );
  const [copiedFormula, setCopiedFormula] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<{
    definitions: boolean;
    comparison: boolean;
    formulas: boolean;
    critique: boolean;
    recommendations: boolean;
    references: boolean;
  }>({
    definitions: true,
    comparison: true,
    formulas: true,
    critique: true,
    recommendations: true,
    references: true
  });

  if (!data) {
    return null;
  }

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleCopyFormula = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFormula(id);
    setTimeout(() => setCopiedFormula(null), 2000);
  };

  const selectedFormula: MathematicalFormulaData | undefined = 
    data.mathematicalFormulas.find(f => f.id === selectedFormulaId) || data.mathematicalFormulas[0];

  return (
    <div className="space-y-10 my-10 pt-4 border-t border-slate-800/80">
      {/* 1. SECTION INTRODUCTION SCIENTIFIQUE & OBJECTIFS QUANTITATIFS */}
      <div className="p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-cyan-500/30 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono text-xs font-bold">
              CADRE SCIENTIFIQUE & NORMATIF DE L'AXE
            </span>
            <span className="text-xs font-mono text-slate-400">
              {data.normativeContext}
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Code Référentiel : <strong className="text-cyan-300">{data.moduleCode}</strong>
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
          {data.scientificIntro}
        </p>

        {/* Quantitative Objectives */}
        <div className="mt-4 pt-4 border-t border-slate-800/80">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider block mb-2.5">
            Objectifs Quantitatifs & Exigences de Performance :
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {data.quantitativeObjectives.map((obj, i) => (
              <div 
                key={i} 
                className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-slate-300"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{obj}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. SECTION DÉFINITIONS RIGOUREUSES & TERMINOLOGIE OFFICIELLE */}
      <section className="space-y-4">
        <div 
          onClick={() => toggleSection('definitions')}
          className="flex items-center justify-between border-b border-slate-800 pb-2 cursor-pointer select-none group"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
                Exigence 2 — Terminologie Normalisée
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-cyan-300 transition">
                Définitions Rigoureuses & Explications Systémiques
              </h3>
            </div>
          </div>
          <button className="text-slate-400 group-hover:text-white transition">
            {expandedSections.definitions ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {expandedSections.definitions && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.rigorousDefinitions.map((def, idx) => (
              <div 
                key={idx}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 transition space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                  <h4 className="font-bold text-white text-xs sm:text-sm font-mono text-cyan-300">
                    {def.term}
                  </h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                    {def.standard}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {def.definition}
                </p>
                <div className="p-2 rounded bg-slate-900/80 border-l-2 border-cyan-400 text-[11px] text-slate-400">
                  <strong className="text-cyan-200">Précision d'ingénierie : </strong>
                  {def.note}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. SECTION TABLEAU COMPARATIF MULTICRITÈRE */}
      <section className="space-y-4">
        <div 
          onClick={() => toggleSection('comparison')}
          className="flex items-center justify-between border-b border-slate-800 pb-2 cursor-pointer select-none group"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-950/60 border border-blue-500/30 text-blue-400">
              <Table className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-blue-400 font-semibold tracking-wider">
                Exigence 3 — Analyse Comparative
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-blue-300 transition">
                {data.comparisonTable.title}
              </h3>
            </div>
          </div>
          <button className="text-slate-400 group-hover:text-white transition">
            {expandedSections.comparison ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {expandedSections.comparison && (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/90 shadow-xl">
            <table className="w-full text-left text-xs text-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-900/90 border-b border-slate-800 font-mono text-[11px] text-cyan-300">
                  {data.comparisonTable.columns.map((col, idx) => (
                    <th key={idx} className="p-3 font-semibold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {data.comparisonTable.rows.map((row, rIdx) => (
                  <tr 
                    key={rIdx} 
                    className={`hover:bg-slate-900/40 transition ${
                      row.highlight ? 'bg-cyan-950/20 font-medium' : ''
                    }`}
                  >
                    <td className="p-3 font-mono text-[11px] text-white font-semibold whitespace-nowrap">
                      {row.feature}
                      {row.highlight && (
                        <span className="ml-2 inline-block px-1.5 py-0.2 rounded text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                          Pivot
                        </span>
                      )}
                    </td>
                    {row.values.map((val, vIdx) => (
                      <td key={vIdx} className="p-3 leading-relaxed">
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4. SECTION FORMULES MATHÉMATIQUES, HYPOTHÈSES & CALCUL NUMÉRIQUE ÉTAPE PAR ÉTAPE */}
      {data.mathematicalFormulas.length > 0 && (
        <section className="space-y-4">
          <div 
            onClick={() => toggleSection('formulas')}
            className="flex items-center justify-between border-b border-slate-800 pb-2 cursor-pointer select-none group"
          >
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-950/60 border border-indigo-500/30 text-indigo-400">
                <Sigma className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-mono uppercase text-indigo-400 font-semibold tracking-wider">
                  Exigence 4 — Modélisation Mathématique
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-indigo-300 transition">
                  Formulations Rigoureuses, Hypothèses de Validité & Calculs Appliqués
                </h3>
              </div>
            </div>
            <button className="text-slate-400 group-hover:text-white transition">
              {expandedSections.formulas ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>

          {expandedSections.formulas && (
            <div className="space-y-4">
              {/* Formula selector tabs */}
              <div className="flex flex-wrap gap-2">
                {data.mathematicalFormulas.map((formula) => (
                  <button
                    key={formula.id}
                    onClick={() => setSelectedFormulaId(formula.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-mono transition border ${
                      selectedFormula?.id === formula.id
                        ? 'bg-indigo-950 border-indigo-400 text-indigo-200 font-bold shadow-md shadow-indigo-950'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    {formula.name}
                  </button>
                ))}
              </div>

              {selectedFormula && (
                <div className="p-5 sm:p-6 rounded-2xl bg-slate-950 border border-indigo-500/30 space-y-6">
                  {/* Symbolic Equation Box */}
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-indigo-400 font-semibold tracking-wider block">
                        Équation Formelle
                      </span>
                      <div className="mt-1 font-mono text-sm sm:text-base text-cyan-300 font-bold tracking-wide">
                        {selectedFormula.symbolicFormula}
                      </div>
                    </div>
                    <button
                      onClick={() => handleCopyFormula(selectedFormula.symbolicFormula, selectedFormula.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 border border-slate-800 text-slate-300 hover:text-white transition"
                    >
                      {copiedFormula === selectedFormula.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Copier Formule</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Variables and SI Units Table */}
                  <div className="space-y-2">
                    <span className="text-xs font-mono uppercase text-slate-400 font-semibold tracking-wider block">
                      Variables & Unités SI Associées :
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                      {selectedFormula.variables.map((v, i) => (
                        <div key={i} className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center gap-2">
                          <div>
                            <span className="font-mono font-bold text-cyan-300 mr-2">{v.symbol}</span>
                            <span className="text-slate-300 text-[11px]">{v.meaning}</span>
                          </div>
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-indigo-300 shrink-0">
                            {v.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hypotheses */}
                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1.5">
                    <span className="text-xs font-mono uppercase text-amber-400 font-semibold tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Hypothèses Fondamentales de Validité Physique & Mathématique :</span>
                    </span>
                    <ul className="text-xs text-slate-300 space-y-1 pl-4 list-disc marker:text-amber-400">
                      {selectedFormula.assumptions.map((hyp, i) => (
                        <li key={i}>{hyp}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Worked Example */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-500/20 space-y-3">
                    <div className="flex items-center gap-2 text-indigo-300 border-b border-indigo-900/60 pb-2">
                      <Calculator className="w-4 h-4 text-indigo-400" />
                      <span className="font-mono text-xs font-bold uppercase tracking-wider">
                        Exemple Numérique Pas-à-Pas d'Application Industrielle
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 font-medium italic">
                      Contexte : {selectedFormula.workedExample.context}
                    </p>

                    {/* Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                      {Object.entries(selectedFormula.workedExample.inputs).map(([k, v], i) => (
                        <div key={i} className="p-2 rounded bg-slate-950/80 border border-slate-800 flex justify-between">
                          <span className="text-slate-400">{k} :</span>
                          <span className="text-indigo-200 font-bold">{v}</span>
                        </div>
                      ))}
                    </div>

                    {/* Calculation Steps */}
                    <div className="space-y-1.5 pt-2">
                      <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold">
                        Déroulement du Calcul :
                      </span>
                      {selectedFormula.workedExample.calculationSteps.map((step, i) => (
                        <div key={i} className="p-2 rounded bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300">
                          {step}
                        </div>
                      ))}
                    </div>

                    {/* Result and Interpretation */}
                    <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="text-xs font-mono">
                        <span className="text-emerald-400 font-bold block">RÉSULTAT NUMÉRIQUE :</span>
                        <span className="text-white font-black">{selectedFormula.workedExample.numericalResult}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <strong className="text-cyan-300 font-mono">Interprétation Méthodes : </strong>
                      {selectedFormula.workedExample.industrialInterpretation}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 5. SECTION ANALYSE CRITIQUE (AVANTAGES, LIMITES, CONTRAINTES) */}
      <section className="space-y-4">
        <div 
          onClick={() => toggleSection('critique')}
          className="flex items-center justify-between border-b border-slate-800 pb-2 cursor-pointer select-none group"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-emerald-400 font-semibold tracking-wider">
                Exigence 8 — Analyse Critique
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-emerald-300 transition">
                Avantages Quantifiés, Limites Méthodologiques & Contraintes Opérationnelles
              </h3>
            </div>
          </div>
          <button className="text-slate-400 group-hover:text-white transition">
            {expandedSections.critique ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {expandedSections.critique && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Avantages */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 border-b border-emerald-900/40 pb-2">
                <CheckCircle2 className="w-4 h-4" />
                <h4 className="font-bold text-xs sm:text-sm font-mono uppercase">
                  Avantages Tangibles
                </h4>
              </div>
              <div className="space-y-3">
                {data.criticalAnalysis.advantages.map((adv, i) => (
                  <div key={i} className="text-xs space-y-1">
                    <span className="font-bold text-slate-200 block">• {adv.title}</span>
                    <p className="text-slate-400 leading-relaxed text-[11px]">{adv.detail}</p>
                    {adv.quantifiedGain && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] border border-emerald-800">
                        Gain : {adv.quantifiedGain}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Limites */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 border-b border-amber-900/40 pb-2">
                <AlertTriangle className="w-4 h-4" />
                <h4 className="font-bold text-xs sm:text-sm font-mono uppercase">
                  Limites Scientifiques
                </h4>
              </div>
              <div className="space-y-3">
                {data.criticalAnalysis.limitations.map((lim, i) => (
                  <div key={i} className="text-xs space-y-1">
                    <span className="font-bold text-slate-200 block">• {lim.title}</span>
                    <p className="text-slate-400 leading-relaxed text-[11px]">{lim.detail}</p>
                    {lim.riskFactor && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] border border-amber-800">
                        Facteur de Risque : {lim.riskFactor}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Contraintes */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-rose-500/30 space-y-3">
              <div className="flex items-center gap-2 text-rose-400 border-b border-rose-900/40 pb-2">
                <ShieldAlert className="w-4 h-4" />
                <h4 className="font-bold text-xs sm:text-sm font-mono uppercase">
                  Contraintes Industrielles
                </h4>
              </div>
              <div className="space-y-3">
                {data.criticalAnalysis.constraints.map((con, i) => (
                  <div key={i} className="text-xs space-y-1">
                    <span className="font-bold text-slate-200 block">• {con.title}</span>
                    <p className="text-slate-400 leading-relaxed text-[11px]">{con.detail}</p>
                    {con.requirement && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-mono text-[10px] border border-rose-800">
                        Prérequis : {con.requirement}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 6. SECTION RECOMMANDATIONS PRATIQUES D'INGÉNIERIE */}
      <section className="space-y-4">
        <div 
          onClick={() => toggleSection('recommendations')}
          className="flex items-center justify-between border-b border-slate-800 pb-2 cursor-pointer select-none group"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-teal-950/60 border border-teal-500/30 text-teal-400">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-teal-400 font-semibold tracking-wider">
                Exigence 9 — Guide Pratique d'Ingénierie
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-teal-300 transition">
                Checklist Opérationnelle, Règles de l'Art & Pièges à Éviter
              </h3>
            </div>
          </div>
          <button className="text-slate-400 group-hover:text-white transition">
            {expandedSections.recommendations ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {expandedSections.recommendations && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.practicalRecommendations.map((rec, i) => (
              <div 
                key={i}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5 hover:border-teal-500/40 transition"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800 font-mono text-[10px] font-bold">
                      {rec.step}
                    </span>
                    <span className="text-xs font-bold text-white font-mono">
                      {rec.phase}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    {rec.applicableStandard}
                  </span>
                </div>

                <div className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-teal-300 block mb-0.5">Action Recommandée :</strong>
                  {rec.action}
                </div>

                <div className="p-2 rounded bg-rose-950/30 border border-rose-900/40 text-[11px] text-rose-200">
                  <strong className="text-rose-400">Piège critique à éviter : </strong>
                  {rec.pitfallsToAvoid}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 7. SECTION RÉFÉRENCES BIBLIOGRAPHIQUES VÉRIFIABLES (AVEC DOI/LIEN) */}
      <section className="space-y-4">
        <div 
          onClick={() => toggleSection('references')}
          className="flex items-center justify-between border-b border-slate-800 pb-2 cursor-pointer select-none group"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
                Exigence 10 — Références Bibliographiques Vérifiables
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-cyan-300 transition">
                Normes Officielles & Publications Scientifiques à Comité de Lecture
              </h3>
            </div>
          </div>
          <button className="text-slate-400 group-hover:text-white transition">
            {expandedSections.references ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {expandedSections.references && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.moduleReferences.map((ref, i) => (
              <div 
                key={i}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 hover:border-cyan-500/40 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      {ref.citation}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                      {ref.year}
                    </span>
                  </div>
                  <h5 className="font-semibold text-white text-xs leading-snug">
                    {ref.title}
                  </h5>
                  <div className="text-[11px] font-mono text-slate-400 mt-1">
                    {ref.source}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-2 leading-relaxed bg-slate-900/60 p-2 rounded border border-slate-800/60">
                    <strong className="text-cyan-400">Portée méthodologique : </strong>
                    {ref.relevance}
                  </p>
                </div>

                <div className="pt-2 mt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Source Vérifiée
                  </span>
                  <a
                    href={ref.doiOrUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-cyan-950 text-cyan-300 border border-slate-800 hover:border-cyan-500 text-[11px] font-mono transition"
                  >
                    <span>Consulter Document</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
