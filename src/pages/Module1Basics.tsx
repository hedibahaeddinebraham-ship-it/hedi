import React, { useState } from 'react';
import { 
  Cpu, 
  HelpCircle, 
  Table, 
  GitFork, 
  Activity, 
  Calendar, 
  CheckCircle2, 
  ShieldAlert, 
  FileSpreadsheet, 
  Coins, 
  Copy, 
  Check, 
  Bookmark, 
  Printer 
} from 'lucide-react';
import { ReliabilityCurveSimulator } from '../components/interactive/ReliabilityCurveSimulator';
import { DecisionMatrixDiagram } from '../components/interactive/DecisionMatrixDiagram';
import { MaintenanceLifecycleDiagram } from '../components/interactive/MaintenanceLifecycleDiagram';
import { LCCCalculator } from '../components/interactive/LCCCalculator';
import { ScientificSectionPanel } from '../components/common/ScientificSectionPanel';
import { useFavorites } from '../context/FavoritesContext';

export const Module1Basics: React.FC = () => {
  const [copiedFormula, setCopiedFormula] = useState<string | null>(null);
  const { addFavorite, isFavorite, removeFavorite } = useFavorites();
  const pageId = 'module-1';
  const favoriteActive = isFavorite(pageId);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFormula(id);
    setTimeout(() => setCopiedFormula(null), 2000);
  };

  const toggleBookmark = () => {
    if (favoriteActive) {
      removeFavorite(pageId);
    } else {
      addFavorite({
        id: pageId,
        title: 'Module 1 : Concepts Fondamentaux & Fiabilité',
        category: 'Module de Recherche',
        path: '/module-1'
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-cyan-500/30 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono text-xs font-bold">
              MODULE SCIENTIFIQUE 01
            </span>
            <span className="text-xs font-mono text-slate-400">
              Norme AFNOR NF EN 13306 & IEC 60812
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleBookmark}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition border ${
                favoriteActive
                  ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{favoriteActive ? 'Favori Enregistré' : 'Ajouter aux Favoris'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition"
            >
              <Printer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Imprimer Fiche</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          Concepts de Base sur la Maintenance & Théorie de la Fiabilité
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-4xl">
          Étude approfondie de la taxonomie normative européenne, de l'évolution des stratégies (corrective, systématique, conditionnelle, prédictive), des indicateurs FMDS, de la modélisation mathématique du taux d'aléa et du calcul du coût global de possession (LCC).
        </p>
      </div>

      {/* SECTION 1 : DÉFINITIONS & TAXONOMIE OFFICIELLE (NF EN 13306) */}
      <section className="space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Section 1.1 — Cadre Normatif
          </span>
          <h2 className="text-xl font-bold text-white mt-0.5">
            Définitions, Objectifs et Taxonomie Européenne (NF EN 13306)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              <span>Définition Normative de la Maintenance</span>
            </h4>
            <p>
              Selon la norme <strong>NF EN 13306:2018</strong>, la maintenance est la :
              <em className="text-cyan-200 block my-2 p-2 bg-slate-900 rounded border-l-2 border-cyan-400">
                « Combinaison de toutes les actions techniques, administratives et de gestion durant le cycle de vie d'un bien, destinées à le maintenir ou à le rétablir dans un état dans lequel il peut accomplir la fonction requise. »
              </em>
              Elle ne se réduit donc pas à la seule réparation mécanique active, mais intègre l'approvisionnement des pièces, l'ordonnancement, la sécurité des opérateurs et l'optimisation financière.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              <span>Les 5 Piliers de la FMDS (RAMS)</span>
            </h4>
            <p>
              L’ingénierie de maintenance s'appuie sur quatre composantes probabilistes indissociables :
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px]">
              <li>• <strong className="text-cyan-300">Fiabilité (Reliability) :</strong> probabilité de bon fonctionnement continu jusqu'à l'instant t.</li>
              <li>• <strong className="text-blue-300">Maintenabilité (Maintainability) :</strong> aptitude à être réparé rapidement dans les conditions prescrites.</li>
              <li>• <strong className="text-emerald-300">Disponibilité (Availability) :</strong> aptitude à être en état d'accomplir sa mission à un instant t.</li>
              <li>• <strong className="text-rose-300">Sécurité (Safety) :</strong> absence d'événements catastrophiques pour le personnel et l'environnement.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 2 : TABLEAU COMPARATIF DES STRATÉGIES DE MAINTENANCE */}
      <section className="space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Section 1.2 — Comparatif Technique
          </span>
          <h2 className="text-xl font-bold text-white mt-0.5">
            Tableau Comparatif Approfondi des Stratégies de Maintenance
          </h2>
        </div>

        <div className="overflow-x-auto bg-slate-950 rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Stratégie</th>
                <th className="py-3 px-4">Principe Déclencheur</th>
                <th className="py-3 px-4">Avantages Majeurs</th>
                <th className="py-3 px-4">Inconvénients & Limites</th>
                <th className="py-3 px-4">Cas d'Application Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-slate-300">
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-rose-400 font-mono">
                  Corrective (Curative / Palliative)
                </td>
                <td className="py-3 px-4">
                  Apparition d'une panne avérée (défaillance totale ou partielle).
                </td>
                <td className="py-3 px-4 text-emerald-400 font-medium">
                  Aucun coût d'anticipation, usure exploitée à 100%.
                </td>
                <td className="py-3 px-4 text-rose-300">
                  Arrêts fortuits coûteux, dégâts secondaires collatéraux, risques sécurité élevés.
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                  Équipements non critiques sans goulot d'étranglement (ampoules, courroies secondaires).
                </td>
              </tr>
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-blue-400 font-mono">
                  Préventive Systématique
                </td>
                <td className="py-3 px-4">
                  Échéancier calendaire ou compteur d'heures / cycles prédéterminé.
                </td>
                <td className="py-3 px-4 text-emerald-400 font-medium">
                  Planification simple, réduction des arrêts inopinés.
                </td>
                <td className="py-3 px-4 text-amber-300">
                  Remplacement de pièces encore saines (sur-maintenance), risque d'erreur humaine au remontage.
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                  Composants à usure prévisible (Weibull β &gt; 1) : filtres à huile, garnitures soumises à abrasion.
                </td>
              </tr>
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-cyan-400 font-mono">
                  Préventive Conditionnelle (CBM)
                </td>
                <td className="py-3 px-4">
                  Dépassement d'un seuil prédéterminé significatif d'un paramètre physique.
                </td>
                <td className="py-3 px-4 text-emerald-400 font-medium">
                  Intervention uniquement quand le composant est réellement dégradé.
                </td>
                <td className="py-3 px-4 text-slate-400">
                  Nécessite des capteurs fiables et un étalonnage rigoureux des seuils normatifs.
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                  Paliers de machines tournantes (ISO 20816), analyse d'huile trimestrielle (ISO 4406).
                </td>
              </tr>
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-teal-400 font-mono">
                  Maintenance Prédictive (PdM)
                </td>
                <td className="py-3 px-4">
                  Extrapolation continue de la tendance de dégradation (projection RUL).
                </td>
                <td className="py-3 px-4 text-emerald-400 font-medium">
                  Optimisation absolue de la fenêtre d'arrêt et zéro panne fortuite.
                </td>
                <td className="py-3 px-4 text-slate-400">
                  Coût initial d'instrumentation IIoT et complexité des modèles IA.
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                  Actifs hautement critiques (turbocompresseurs, broches CNC, éoliennes offshore).
                </td>
              </tr>
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-indigo-400 font-mono">
                  Maintenance Proactive & Améliorative
                </td>
                <td className="py-3 px-4">
                  Analyse des causes racines (RCA) et élimination définitive des points faibles.
                </td>
                <td className="py-3 px-4 text-emerald-400 font-medium">
                  Allongement structurel du MTBF, conception fiabilisée.
                </td>
                <td className="py-3 px-4 text-slate-400">
                  Nécessite des compétences d'ingénierie et des modifications mécaniques/électriques.
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                  Machines à pannes récurrentes, modifications de guidage, adaptation aux surcharges.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 3 : DIAGRAMME DÉCISIONNEL INTERACTIF */}
      <section className="space-y-4">
        <DecisionMatrixDiagram />
      </section>

      {/* SECTION 4 : CYCLE DE VIE D'UNE INTERVENTION */}
      <section className="space-y-4">
        <MaintenanceLifecycleDiagram />
      </section>

      {/* SECTION 5 : SIMULATEUR DE FIABILITÉ R(t) & WEIBULL */}
      <section className="space-y-4">
        <ReliabilityCurveSimulator />
      </section>

      {/* SECTION 6 : FORMULES & INDICATEURS AVEC LIMITES SCIENTIFIQUES */}
      <section className="space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Section 1.6 — Formulation Mathématique & Hypothèses
          </span>
          <h2 className="text-xl font-bold text-white mt-0.5">
            Formules des Indicateurs de Fiabilité & Limites Scientifiques
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Formula 1 : Disponibilité Intrinsèque */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                Disponibilité Intrinsèque (Ai)
              </span>
              <button
                onClick={() => copyToClipboard('Ai = MTBF / (MTBF + MTTR)', 'f1')}
                className="text-slate-400 hover:text-white p-1 rounded bg-slate-900 border border-slate-800"
                title="Copier la formule"
              >
                {copiedFormula === 'f1' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="p-3 bg-slate-900 rounded font-mono text-cyan-300 text-sm font-bold text-center mb-2">
              {'A_i = MTBF / (MTBF + MTTR)'}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong>Hypothèses & Définition :</strong> Ne comptabilise que les temps actifs de fonctionnement (TBF) et de réparation pure (TTR). Exclut explicitement les délais administratifs, temps d’attente de pièces ou temps de déplacement du technicien.
            </p>
            <div className="mt-2 text-[11px] font-mono text-slate-400 bg-slate-900/60 p-2 rounded">
              Exemple : MTBF = 5 000 h, MTTR = 8 h → Ai = 5000 / 5008 = <strong>99.84%</strong>
            </div>
          </div>

          {/* Formula 2 : Disponibilité Opérationnelle */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                Disponibilité Opérationnelle (Ao)
              </span>
              <button
                onClick={() => copyToClipboard('Ao = MUT / (MUT + MDT)', 'f2')}
                className="text-slate-400 hover:text-white p-1 rounded bg-slate-900 border border-slate-800"
                title="Copier la formule"
              >
                {copiedFormula === 'f2' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="p-3 bg-slate-900 rounded font-mono text-cyan-300 text-sm font-bold text-center mb-2">
              {'A_o = MUT / (MUT + MDT)'}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong>Hypothèses & Définition :</strong> Reflète la disponibilité réelle perçue par la production. Le MDT (Mean Down Time) intègre le MTTR + les temps logistiques (attente pièces détachées magasin, consignation électrique, essais).
            </p>
            <div className="mt-2 text-[11px] font-mono text-slate-400 bg-slate-900/60 p-2 rounded">
              Exemple : MUT = 5 000 h, MDT = 24 h (dont 16h d'attente pièce) → Ao = 5000 / 5024 = <strong>99.52%</strong>
            </div>
          </div>

          {/* Formula 3 : Taux de défaillance */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                Taux de Défaillance Constant (λ)
              </span>
              <button
                onClick={() => copyToClipboard('lambda = 1 / MTBF', 'f3')}
                className="text-slate-400 hover:text-white p-1 rounded bg-slate-900 border border-slate-800"
                title="Copier la formule"
              >
                {copiedFormula === 'f3' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="p-3 bg-slate-900 rounded font-mono text-cyan-300 text-sm font-bold text-center mb-2">
              λ = 1 / MTBF &nbsp;&nbsp;(si λ = constante)
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong>Limites impératives :</strong> Valable <em>exclusivement</em> pour la période de maturité (taux d’aléa constant, β = 1 dans la loi de Weibull). Totalement faux en période de jeunesse (β &lt; 1) ou en période d’usure et fatigue mécanique (β &gt; 1).
            </p>
          </div>

          {/* Formula 4 : AMDEC / FMEA */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                Indice de Priorité du Risque AMDEC (IPR / RPN)
              </span>
              <button
                onClick={() => copyToClipboard('IPR = F * G * D', 'f4')}
                className="text-slate-400 hover:text-white p-1 rounded bg-slate-900 border border-slate-800"
                title="Copier la formule"
              >
                {copiedFormula === 'f4' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="p-3 bg-slate-900 rounded font-mono text-cyan-300 text-sm font-bold text-center mb-2">
              IPR = F \times G \times D
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong>Norme IEC 60812 :</strong> F = Fréquence d’occurrence (1 à 5 ou 10), G = Gravité des conséquences (1 à 5/10), D = Non-détectabilité (1 = détectable immédiatement, 5/10 = indétectable avant la panne). Seuil critique standard IPR &gt; 12 ou 40 selon l'échelle.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 7 : SIMULATEUR DE COÛT DE CYCLE DE VIE (LCC) */}
      <section className="space-y-4">
        <LCCCalculator />
      </section>

      {/* SECTION 8 : EXEMPLE INDUSTRIEL DÉTAILLÉ - GROUPE MOTO-POMPE 37 kW */}
      <section className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Cas Industriel d'Application
          </span>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Étude de Fiabilité & AMDEC : Groupe Moto-Pompe Centrifuge d'Alimentation 37 kW
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-cyan-300">
              1. Contexte & Historique
            </h4>
            <p>
              Pompe centrifuge multicellulaire alimentant un circuit de refroidissement continu. Sur 3 années d’exploitation (26 280 heures totales) :
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-400">
              <li>• Nombre de pannes enregistrées : 6</li>
              <li>• Durée cumulée de fonctionnement : 26 184 h</li>
              <li>• Temps cumulé d'intervention TTR : 96 h</li>
              <li>• MTBF mesuré : 26 184 / 6 = <strong>4 364 h</strong></li>
              <li>• MTTR moyen : 96 / 6 = <strong>16 h</strong></li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-cyan-300">
              2. Grille AMDEC (Modes de Panne)
            </h4>
            <p>
              L’analyse AMDEC a mis en lumière 3 modes de défaillance prédominants :
            </p>
            <div className="mt-2 space-y-1.5 font-mono text-[11px]">
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span>Rupture garniture mécanique</span>
                <span className="text-rose-400 font-bold">IPR = 48 (Critique)</span>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span>Écaillage roulement avant 6310</span>
                <span className="text-amber-400 font-bold">IPR = 36 (Élevé)</span>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span>Cavitating de la roue / aspiration</span>
                <span className="text-cyan-400 font-bold">IPR = 18 (Moyen)</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-cyan-300">
              3. Décision & Stratégie Retenue
            </h4>
            <p>
              Passage du préventif systématique à une <strong>maintenance préventive conditionnelle</strong> instrumentée :
            </p>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>• Accéléromètre piézoélectrique sur le palier avant (surveillance FFT du BPFO et RMS global selon ISO 20816).</li>
              <li>• Capteur de pression différentielle pour détecter le début de cavitation.</li>
              <li>• Résultat : MTBF porté de 4 364 h à <strong>11 200 h</strong> en 18 mois (+156%).</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SCIENTIFIC EXTENSION PANEL (Requirements 2, 3, 4, 8, 9, 10) */}
      <ScientificSectionPanel moduleId="module-1" />
    </div>
  );
};
