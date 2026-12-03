import React, { useState } from 'react';
import { GitFork, CheckCircle, ArrowRight, ShieldAlert, Cpu, Wrench, RefreshCw } from 'lucide-react';

export const DecisionMatrixDiagram: React.FC = () => {
  const [safetyImpact, setSafetyImpact] = useState<boolean | null>(null);
  const [highCost, setHighCost] = useState<boolean | null>(null);
  const [hasMeasurablePrecursor, setHasMeasurablePrecursor] = useState<boolean | null>(null);
  const [hasPredictableWear, setHasPredictableWear] = useState<boolean | null>(null);

  const resetTree = () => {
    setSafetyImpact(null);
    setHighCost(null);
    setHasMeasurablePrecursor(null);
    setHasPredictableWear(null);
  };

  // Determine final strategy
  let recommendedStrategy = null;
  let rationale = '';
  let standardRef = '';

  if (safetyImpact === true) {
    if (hasMeasurablePrecursor === true) {
      recommendedStrategy = 'MAINTENANCE PRÉDICTIVE / CONDITIONNELLE RENFORCÉE (CBM)';
      rationale = 'Pour un équipement impactant la sécurité humaine ou l’environnement (ATEX, Seveso), la surveillance continue des précurseurs physiques avec redondance des capteurs est obligatoire.';
      standardRef = 'Normes IEC 61508 / SAE JA1011 (RCM)';
    } else if (hasMeasurablePrecursor === false) {
      recommendedStrategy = 'RE-CONCEPTION OU MAINTENANCE PRÉVENTIVE SYSTÉMATIQUE AVEC REDONDANCE';
      rationale = 'Sans précurseur physique mesurable, l’analyse RCM impose soit le remplacement systématique avant la limite sécuritaire certifiée, soit une re-conception (redondance matérielle SIL).';
      standardRef = 'SAE JA1012 / IEC 60812';
    }
  } else if (safetyImpact === false) {
    if (highCost === false) {
      recommendedStrategy = 'MAINTENANCE CORRECTIVE TOLÉRÉE (RUN-TO-FAILURE)';
      rationale = 'Pour des composants de faible criticité, à faible coût de remplacement et sans impact sécurité ni rupture de chaîne, laisser tourner jusqu’à la panne est la stratégie économiquement optimale.';
      standardRef = 'NF EN 13306 / Moubray RCM';
    } else if (highCost === true) {
      if (hasMeasurablePrecursor === true) {
        recommendedStrategy = 'MAINTENANCE PRÉDICTIVE 4.0 (PdM)';
        rationale = 'Équipement critique économiquement avec signaux précurseurs mesurables. La maintenance prédictive basée sur le traitement du signal et l’estimation RUL maximise la durée d’utilisation sans risque d’arrêt fortuit.';
        standardRef = 'ISO 13374 / ISO 20816';
      } else if (hasMeasurablePrecursor === false) {
        if (hasPredictableWear === true) {
          recommendedStrategy = 'MAINTENANCE PRÉVENTIVE SYSTÉMATIQUE';
          rationale = 'L’usure dépend de l’âge ou des cycles (loi de Weibull avec β > 1). Un remplacement calendaire ou à nombre d’heures fixe est justifié.';
          standardRef = 'NF EN 13306';
        } else if (hasPredictableWear === false) {
          recommendedStrategy = 'MAINTENANCE PROACTIVE / AMÉLIORATIVE (TPM & DMAIC)';
          rationale = 'Défaillances aléatoires sans usure prévisible ni précurseur. Il est impératif d’analyser les causes racines (Ishikawa, 5 Pourquoi) et d’améliorer la robustesse de l’équipement.';
          standardRef = 'JIPM TPM / ISO 13053 Six Sigma';
        }
      }
    }
  }

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Arbre de Décision RCM / SAE JA1011
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Diagramme Décisionnel de Choix de Stratégie de Maintenance
          </h4>
        </div>
        <button
          onClick={resetTree}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Réinitialiser l'arbre</span>
        </button>
      </div>

      {/* Interactive Step-by-Step Question Nodes */}
      <div className="space-y-4">
        {/* Question 1 */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 transition">
          <div className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-950 text-cyan-400 font-mono text-xs font-bold border border-cyan-700">
              1
            </span>
            <div className="grow">
              <span className="text-sm font-semibold text-white block">
                La défaillance a-t-elle des conséquences directes sur la Sécurité humaine ou l’Environnement ?
              </span>
              <p className="text-xs text-slate-400 mt-1">
                Critère fondamental RCM : non-négociable, prioritaire sur toute considération de coût financier.
              </p>
              <div className="flex gap-3 mt-3">
                <button
                  onClick={() => { setSafetyImpact(true); setHighCost(null); }}
                  className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition ${
                    safetyImpact === true
                      ? 'bg-rose-950/70 border-rose-500 text-rose-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Oui (Impact Sécurité / Environnement)
                </button>
                <button
                  onClick={() => setSafetyImpact(false)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition ${
                    safetyImpact === false
                      ? 'bg-cyan-950/70 border-cyan-500 text-cyan-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Non (Uniquement économique / opérationnel)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Question 2 : if safety == false */}
        {safetyImpact === false && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 animate-fadeIn">
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-950 text-cyan-400 font-mono text-xs font-bold border border-cyan-700">
                2
              </span>
              <div className="grow">
                <span className="text-sm font-semibold text-white block">
                  Le coût de l’arrêt (perte de production, réparation lourde, pénalités) est-il élevé ?
                </span>
                <p className="text-xs text-slate-400 mt-1">
                  Évaluation de la criticité financière et du ratio Coût arrêt non planifié / Coût de maintenance.
                </p>
                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() => setHighCost(true)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition ${
                      highCost === true
                        ? 'bg-amber-950/70 border-amber-500 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Oui (Équipement goulot / arrêt très coûteux)
                  </button>
                  <button
                    onClick={() => { setHighCost(false); setHasMeasurablePrecursor(null); }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition ${
                      highCost === false
                        ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Non (Composant accessoire / faible coût)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Question 3 : Precursor */}
        {(safetyImpact === true || highCost === true) && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 animate-fadeIn">
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-950 text-cyan-400 font-mono text-xs font-bold border border-cyan-700">
                3
              </span>
              <div className="grow">
                <span className="text-sm font-semibold text-white block">
                  Existe-t-il un précurseur physique mesurable de la dégradation (vibration, thermique, courant, ultrasons) ?
                </span>
                <p className="text-xs text-slate-400 mt-1">
                  Condition essentielle d’applicabilité de la maintenance conditionnelle selon ISO 13374.
                </p>
                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() => { setHasMeasurablePrecursor(true); setHasPredictableWear(null); }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition ${
                      hasMeasurablePrecursor === true
                        ? 'bg-cyan-950/70 border-cyan-500 text-cyan-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Oui (Signal d’alerte mesurable par capteur)
                  </button>
                  <button
                    onClick={() => setHasMeasurablePrecursor(false)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition ${
                      hasMeasurablePrecursor === false
                        ? 'bg-amber-950/70 border-amber-500 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Non (Défaillance abrupte ou sans signal accessible)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Question 4 : Wear predictable (Weibull) */}
        {highCost === true && hasMeasurablePrecursor === false && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 animate-fadeIn">
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-950 text-cyan-400 font-mono text-xs font-bold border border-cyan-700">
                4
              </span>
              <div className="grow">
                <span className="text-sm font-semibold text-white block">
                  La dégradation est-elle étroitement corrélée à l’âge calendaire ou au nombre d’heures (Weibull β &gt; 1) ?
                </span>
                <p className="text-xs text-slate-400 mt-1">
                  Exemples : filtres d'huile, pièces d'usure de frottement direct.
                </p>
                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() => setHasPredictableWear(true)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition ${
                      hasPredictableWear === true
                        ? 'bg-cyan-950/70 border-cyan-500 text-cyan-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Oui (Vieillissement franc)
                  </button>
                  <button
                    onClick={() => setHasPredictableWear(false)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition ${
                      hasPredictableWear === false
                        ? 'bg-purple-950/70 border-purple-500 text-purple-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Non (Aléa pur / défauts d’assemblage / β ≈ 1)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recommendation Banner */}
      {recommendedStrategy && (
        <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/60 border border-cyan-500/50 shadow-lg animate-fadeIn">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Stratégie Optimale Recommandée</span>
          </div>
          <h5 className="text-lg font-extrabold text-white mt-1">
            {recommendedStrategy}
          </h5>
          <p className="text-xs text-slate-300 mt-2 leading-relaxed">
            {rationale}
          </p>
          <div className="mt-3 pt-2.5 border-t border-cyan-500/20 text-[11px] text-cyan-300 font-mono">
            Référence méthodologique : {standardRef}
          </div>
        </div>
      )}
    </div>
  );
};
