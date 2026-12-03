import React, { useState } from 'react';
import {
  Zap,
  TrendingDown,
  BarChart2,
  Gauge,
  Leaf,
  BookOpen,
  Printer,
  Bookmark,
  ChevronRight,
  Calculator,
  Activity,
  Settings
} from 'lucide-react';
import { ISO50001PDCADiagram } from '../components/interactive/ISO50001PDCADiagram';
import { EnergySavingsCalculator } from '../components/interactive/EnergySavingsCalculator';
import { MotorEfficiencyCurve } from '../components/interactive/MotorEfficiencyCurve';
import { ScientificSectionPanel } from '../components/common/ScientificSectionPanel';
import { useFavorites } from '../context/FavoritesContext';

export const Module6Energy: React.FC = () => {
  const { addFavorite, isFavorite, removeFavorite } = useFavorites();
  const pageId = 'module-6';
  const favoriteActive = isFavorite(pageId);
  const [activeTab, setActiveTab] = useState<'iso50001' | 'motors' | 'calculator' | 'audit'>('iso50001');

  const toggleBookmark = () => {
    if (favoriteActive) {
      removeFavorite(pageId);
    } else {
      addFavorite({
        id: pageId,
        title: 'Module 6 : Management Énergétique ISO 50001',
        category: 'Module de Recherche',
        path: '/module-6'
      });
    }
  };

  const SEU_EXAMPLES = [
    { equip: 'Moteurs électriques (> 11 kW)', conso: '65%', action: 'Audit moteurs, remplacement IE3→IE4, variateurs de fréquence (VFD)', savings: '25–40%' },
    { equip: 'Systèmes d\'air comprimé', conso: '15%', action: 'Détection fuites ultrasoniques, réduction pression de réseau, récupération chaleur', savings: '20–35%' },
    { equip: 'Éclairage industriel', conso: '8%', action: 'Retrofit LED + capteurs présence/luminosité, DALI 2.0', savings: '50–70%' },
    { equip: 'CVC & Réfrigération', conso: '7%', action: 'Régulation PID, free-cooling, compresseurs à vitesse variable', savings: '15–25%' },
    { equip: 'Fours et étuves', conso: '5%', action: 'Isolation thermique, récupération chaleur fatale, optimisation cycles', savings: '10–20%' },
  ];

  const ENPI_INDICATORS = [
    { name: 'Intensité Énergétique (IE)', formula: 'IE = E_totale (kWh) / Production (t ou m²)', unit: 'kWh/t', desc: 'Référence de base. Suivi mensuel obligatoire selon ISO 50001.' },
    { name: 'Consommation Spécifique (CSP)', formula: 'CSP = E_équipement / Unité_produite', unit: 'kWh/pièce', desc: 'Par ligne ou équipement. Permet la comparaison inter-sites.' },
    { name: 'Facteur de Puissance (FP)', formula: 'FP = P_active / P_apparente = cos φ', unit: 'sans unité [0–1]', desc: 'Objectif FP > 0,9. Pénalité tarifaire si FP < 0,93 (EDF).' },
    { name: 'Taux de Récupération de Chaleur', formula: 'TRC = Q_récupérée / Q_fatale_disponible × 100', unit: '%', desc: 'Efficacité du système de récupération d\'énergie fatale.' },
    { name: 'Deviation Énergétique', formula: 'ΔE = E_réelle - E_baseline_ajustée', unit: 'kWh', desc: 'Écart par rapport à la ligne de base ajustée (ISO 50001:2018, §6.5).' },
  ];

  const MOTOR_CLASSES = [
    { ie: 'IE1', name: 'Standard Efficiency', eta: '81–90%', status: 'Interdit ≥ 0,75 kW (UE, 2021)', color: 'text-red-400 bg-red-900/20 border-red-500/30' },
    { ie: 'IE2', name: 'High Efficiency', eta: '84–92%', status: 'Autorisation limitée (avec VFD)', color: 'text-amber-400 bg-amber-900/20 border-amber-500/30' },
    { ie: 'IE3', name: 'Premium Efficiency', eta: '87–95%', status: '✅ Standard minimal UE ≥ 0,75 kW (2021)', color: 'text-cyan-400 bg-cyan-900/20 border-cyan-500/30' },
    { ie: 'IE4', name: 'Super Premium Efficiency', eta: '89–96%', status: '✅ Recommandé — Économies maximales', color: 'text-teal-400 bg-teal-900/20 border-teal-500/30' },
    { ie: 'IE5', name: 'Ultra Premium Efficiency', eta: '91–97%', status: '🔬 Standard émergent (IEC 60034-30-1 Amd 1)', color: 'text-emerald-400 bg-emerald-900/20 border-emerald-500/30' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-emerald-950/50 to-slate-900/80 rounded-2xl border border-emerald-500/25 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 rounded-2xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40">
                <Zap className="w-6 h-6 text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-emerald-400 tracking-[0.2em] uppercase">Module 06 / 06</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
              Management Énergétique : <span className="text-emerald-400">ISO 50001 & Moteurs IE</span>
            </h1>
            <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
              Système de Management de l'Énergie (SME) selon ISO 50001:2018 — Cycle PDCA, revue énergétique, 
              Usages Énergétiques Significatifs (UES), indicateurs EnPI, classes d'efficacité moteurs IE1–IE5 
              et calcul du potentiel d'économies par audit énergétique.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['ISO 50001:2018 (SME)', 'IEC 60034-30-1 (IE)', 'EN ISO 50006 (EnPI)', 'Règlement UE 2019/1781', 'CEI 61010'].map(b => (
                <span key={b} className="px-2.5 py-1 text-xs font-semibold bg-emerald-900/40 text-emerald-300 rounded-full border border-emerald-500/30">{b}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <button onClick={() => window.print()} className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/50 hover:border-slate-500 text-slate-400 hover:text-white transition" title="Imprimer">
              <Printer className="w-4 h-4" />
            </button>
            <button onClick={toggleBookmark} className={`p-2.5 rounded-lg border transition ${favoriteActive ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-400' : 'bg-slate-800/80 border-slate-700/50 text-slate-400 hover:text-emerald-400'}`} title="Favoris">
              <Bookmark className={`w-4 h-4 ${favoriteActive ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800">
        {[
          { key: 'iso50001', label: 'ISO 50001 & PDCA', icon: <Leaf className="w-4 h-4" /> },
          { key: 'motors', label: 'Efficacité Moteurs IE', icon: <Settings className="w-4 h-4" /> },
          { key: 'calculator', label: 'Calculateur d\'Économies', icon: <Calculator className="w-4 h-4" /> },
          { key: 'audit', label: 'EnPI & Audit', icon: <BarChart2 className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-all -mb-px ${
              activeTab === tab.key
                ? 'border-emerald-400 text-emerald-400 bg-emerald-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: ISO 50001 */}
      {activeTab === 'iso50001' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Leaf className="w-6 h-6 text-emerald-400" />
              Système de Management de l'Énergie — ISO 50001:2018
            </h2>
            <p className="text-slate-400 text-sm mb-4 max-w-3xl">
              L'ISO 50001:2018 adopte la structure de niveau élevé (HLS) Annex SL compatible avec l'ISO 9001 et l'ISO 14001. 
              Il offre un cadre systématique pour établir une politique énergétique, définir des objectifs et des cibles, 
              et utiliser les données pour prendre des décisions d'amélioration continue des performances énergétiques.
            </p>
            <ISO50001PDCADiagram />
          </section>

          <section className="grid sm:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-slate-900/60 border border-emerald-500/20">
              <h3 className="font-bold text-emerald-400 text-sm mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Usages Énergétiques Significatifs (UES/SEU)
              </h3>
              <p className="text-xs text-slate-400 mb-3">
                Les UES (§6.3) représentent les consommations qui impactent significativement la performance énergétique globale 
                et offrent le plus grand potentiel d'amélioration. Identification par analyse de Pareto énergétique.
              </p>
              <div className="space-y-2">
                {SEU_EXAMPLES.map(s => (
                  <div key={s.equip} className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/40">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-white">{s.equip}</span>
                      <span className="text-xs font-bold text-emerald-400">{s.conso} de E</span>
                    </div>
                    <p className="text-[10px] text-slate-400">{s.action}</p>
                    <div className="text-[10px] text-teal-400 font-semibold mt-0.5">Économies potentielles : {s.savings}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700/50">
              <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-2">
                <Gauge className="w-4 h-4 text-emerald-400" /> Structure ISO 50001:2018 (HLS)
              </h3>
              <div className="space-y-2">
                {[
                  { clause: '§4', title: 'Contexte de l\'organisme', items: ['4.1 Enjeux internes/externes', '4.2 Parties intéressées', '4.3 Domaine d\'application SME', '4.4 SME'] },
                  { clause: '§5', title: 'Leadership & Revue Énergétique', items: ['5.1 Leadership et engagement', '5.2 Politique énergétique', '5.3 Rôles et responsabilités'] },
                  { clause: '§6', title: 'Planification (Plan)', items: ['6.3 Revue énergétique (UES, baseline)', '6.4 Indicateurs EnPI', '6.5 Ligne de base énergétique (EnBL)', '6.6 Objectifs et plans d\'action'] },
                  { clause: '§9', title: 'Évaluation des performances (Check)', items: ['9.1 Surveillance, mesure et analyse', '9.2 Audit interne', '9.3 Revue de direction'] },
                  { clause: '§10', title: 'Amélioration (Act)', items: ['10.1 Non-conformité et actions correctives', '10.2 Amélioration continue'] },
                ].map(cl => (
                  <div key={cl.clause} className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-700/40">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded">{cl.clause}</span>
                      <span className="text-xs font-semibold text-white">{cl.title}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {cl.items.map(item => (
                        <span key={item} className="text-[10px] text-slate-400">{item}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Tab: Motors */}
      {activeTab === 'motors' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Settings className="w-6 h-6 text-emerald-400" />
              Classes d'Efficacité Moteurs IE (IEC 60034-30-1)
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              Le règlement européen 2019/1781 (en vigueur juillet 2021 pour ≥ 0,75 kW) impose la classe IE3 minimum 
              pour les moteurs asynchrones industriels. L'IEC 60034-30-1 définit les classes IE1 à IE5. 
              Un moteur IE3 55 kW remplaçant un IE1 génère une économie annuelle d'environ 3 000–4 000 € (20 h/j, 220 j/an).
            </p>
            <div className="grid sm:grid-cols-5 gap-3 mb-8">
              {MOTOR_CLASSES.map(mc => (
                <div key={mc.ie} className={`p-4 rounded-xl border ${mc.color}`}>
                  <div className={`text-2xl font-black ${mc.color.split(' ')[0]}`}>{mc.ie}</div>
                  <div className="text-xs font-bold text-white mt-1">{mc.name}</div>
                  <div className={`text-sm font-black ${mc.color.split(' ')[0]} mt-1`}>η: {mc.eta}</div>
                  <div className="text-[10px] text-slate-400 mt-2">{mc.status}</div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-emerald-500/20 font-mono text-sm mb-6">
              <div className="text-emerald-400 font-bold mb-2">Formules Clés — Moteurs Asynchrones</div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                {[
                  { name: 'Puissance absorbée', f: 'P₁ = √3 × U × I × cos φ [W]', desc: 'Puissance électrique consommée' },
                  { name: 'Puissance utile (arbre)', f: 'P₂ = P₁ × η [W]', desc: 'Puissance mécanique disponible' },
                  { name: 'Glissement', f: 's = (n_s - n) / n_s', desc: 'n_s = vitesse synchrone = 60f/p' },
                  { name: 'Pertes totales', f: 'ΔP = P₁ - P₂ = P₁(1 - η)', desc: 'Pertes Joule + fer + mécaniques' },
                  { name: 'Couple', f: 'T = P₂ / ω = 9550 × P₂(kW) / n', desc: 'T en N·m, P₂ en kW, n en rpm' },
                  { name: 'Économie annuelle (IE1→IE3)', f: 'ΔE = P_nom × (1/η_IE1 - 1/η_IE3) × h_an', desc: 'h_an = heures de fonctionnement annuel' },
                ].map(f => (
                  <div key={f.name} className="p-2 rounded bg-slate-950/60 border border-slate-800">
                    <div className="text-emerald-300 font-semibold">{f.name}</div>
                    <div className="text-cyan-400">{f.f}</div>
                    <div className="text-slate-500 text-[10px] mt-0.5">{f.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <h3 className="text-lg font-bold text-white mb-4">Courbes d'Efficacité et de Performances</h3>
            <MotorEfficiencyCurve />
          </section>
        </div>
      )}

      {/* Tab: Calculator */}
      {activeTab === 'calculator' && (
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Calculator className="w-6 h-6 text-emerald-400" />
              Calculateur Interactif d'Économies Énergétiques
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              Estimez les économies d'énergie, financières et d'émissions CO₂ obtenues par remplacement de moteur (IE1→IE3/IE4), 
              installation de variateurs de fréquence (VFD) ou réduction des pertes en ligne.
            </p>
            <EnergySavingsCalculator />
          </section>

          <section className="p-6 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
            <h3 className="font-bold text-emerald-400 text-sm mb-4 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" /> Leviers d'Économies Énergétiques (TEP/an)
            </h3>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
              {[
                { lever: 'Variateur de fréquence (VFD)', saving: '20–50%', payback: '1–3 ans', roi: 'Excellent', icon: '⚡' },
                { lever: 'Remplacement IE1→IE3', saving: '4–8%', payback: '2–5 ans', roi: 'Bon', icon: '🔄' },
                { lever: 'Réduction fuites air comprimé', saving: '15–25%', payback: '< 1 an', roi: 'Très bon', icon: '💨' },
                { lever: 'Optimisation facteur puissance', saving: '5–12%', payback: '2–4 ans', roi: 'Bon', icon: '📊' },
              ].map(l => (
                <div key={l.lever} className="p-3 rounded-lg bg-slate-900/60 border border-emerald-500/20">
                  <div className="text-xl mb-1">{l.icon}</div>
                  <div className="font-semibold text-white">{l.lever}</div>
                  <div className="text-emerald-400 font-bold">{l.saving}</div>
                  <div className="text-slate-400">Retour : {l.payback}</div>
                  <div className={`text-xs font-semibold ${l.roi === 'Excellent' ? 'text-teal-400' : l.roi.includes('Très') ? 'text-cyan-400' : 'text-blue-400'}`}>ROI : {l.roi}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab: Audit */}
      {activeTab === 'audit' && (
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <BarChart2 className="w-6 h-6 text-emerald-400" />
              Indicateurs de Performance Énergétique (EnPI) — ISO 50006
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              Les EnPI (Energy Performance Indicators) sont des valeurs quantitatives ou mesures permettant d'évaluer et de comparer 
              les performances énergétiques selon ISO 50001 §6.4 et la norme ISO 50006 dédiée aux EnPI et aux lignes de base énergétiques (EnBL).
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-700/50">
              <table className="w-full text-xs">
                <thead className="bg-slate-900/80">
                  <tr>
                    <th className="px-4 py-3 text-left text-emerald-400 font-bold">EnPI</th>
                    <th className="px-4 py-3 text-left text-slate-400 font-medium">Formule de calcul</th>
                    <th className="px-4 py-3 text-left text-slate-400 font-medium">Unité</th>
                    <th className="px-4 py-3 text-left text-slate-400 font-medium">Usage & Interprétation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {ENPI_INDICATORS.map(enpi => (
                    <tr key={enpi.name} className="hover:bg-slate-900/40 transition">
                      <td className="px-4 py-3 font-semibold text-emerald-300 whitespace-nowrap">{enpi.name}</td>
                      <td className="px-4 py-3 font-mono text-cyan-400">{enpi.formula}</td>
                      <td className="px-4 py-3 text-amber-400 font-mono">{enpi.unit}</td>
                      <td className="px-4 py-3 text-slate-300">{enpi.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid sm:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700/50">
              <h3 className="font-bold text-emerald-400 text-sm mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Méthodologie d'Audit Énergétique ISO 50002
              </h3>
              <ol className="space-y-2">
                {[
                  'Collecte des données de consommation (12–36 mois). Ségrégation par UES.',
                  'Analyse des profils de charge et corrélation avec les variables opérationnelles.',
                  'Établissement de la ligne de base (EnBL) et des indicateurs EnPI de référence.',
                  'Identification des Usages Énergétiques Significatifs (UES > 10% de l\'énergie totale).',
                  'Campagnes de mesures sur site (power logger, caméra IR, ultrasons, analyseur de gaz).',
                  'Modélisation des consommations et simulation des scénarios d\'amélioration.',
                  'Calcul du ROI, de la VAN et du TIR pour chaque opportunité d\'amélioration.',
                  'Plan d\'actions priorisé (gains rapides, investissements moyen terme, projets structurels).',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-900/60 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700/50">
              <h3 className="font-bold text-emerald-400 text-sm mb-3 flex items-center gap-2">
                <TrendingDown className="w-4 h-4" /> Objectifs de Réduction (Réglementation)
              </h3>
              <div className="space-y-3 text-xs">
                {[
                  { target: '-55% d\'émissions GES vs 1990', deadline: '2030 (Fit for 55, UE)', color: 'text-amber-400' },
                  { target: 'Neutralité carbone net zéro', deadline: '2050 (Green Deal UE)', color: 'text-emerald-400' },
                  { target: 'IEE : Directive 2012/27/UE révisée', deadline: 'Économies -11,7% vs 2020', color: 'text-teal-400' },
                  { target: 'RE2020 (Bâtiment neuf)', deadline: '< 28 kWhep/m²/an bioclimatique', color: 'text-cyan-400' },
                  { target: 'Classe E → D moteurs (Règl. 2019/1781)', deadline: 'Juillet 2023 (≥ 75 kW)', color: 'text-blue-400' },
                  { target: 'ISO 50001 : Amélioration EnPI continue', deadline: '≥ 1%/an (objectif PDCA)', color: 'text-purple-400' },
                ].map(t => (
                  <div key={t.target} className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-700/40">
                    <div className={`font-semibold ${t.color}`}>{t.target}</div>
                    <div className="text-slate-500 mt-0.5">{t.deadline}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* SECTION : ÉTUDE DE CAS INDUSTRIELLE DÉTAILLÉE */}
      <section className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-emerald-400 font-semibold tracking-wider">
            Cas Industriel d'Application
          </span>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Audit ISO 50001, Chasse aux Fuites & Électrification IE4 : Centrale d'Air Comprimé 110 kW
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-emerald-300">
              1. Contexte & Audit Énergétique Initial
            </h4>
            <p>
              Centrale alimentant une usine de plasturgie (3 compresseurs à vis lubrifiées 110 kW, 7 bar, 8 200 h/an).
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-400">
              <li>• Consommation électrique annuelle : 2 480 MWh/an (facture de 372 000 € à 0,15 €/kWh).</li>
              <li>• Mesure du débit de fuites hors production le dimanche : <strong>29 % du débit nominal</strong> gaspillé.</li>
              <li>• Moteur principal en classe IE1 ancien (rendement sous charge mesuré : 92,1 %).</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-emerald-300">
              2. Plan d'Actions ISO 50001 Déployé
            </h4>
            <p>
              Mise en œuvre du cycle PDCA avec 3 actions prioritaires :
            </p>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>• <strong>Chasse aux fuites ultrasonore :</strong> Détection par caméra acoustique de 42 orifices, colmatage immédiat (gain direct de 410 000 kWh/an).</li>
              <li>• <strong>Remplacement Moteur :</strong> Installation d'un moteur asynchrone synchrone-réluctance <strong>IE4 Super Premium</strong> (rendement 96,3 %).</li>
              <li>• <strong>Régulation de pression :</strong> Abaissement de la consigne réseau de 7,8 bar à 6,5 bar (-9 % de charge compresseur).</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-emerald-300">
              3. Résultats Certifiés & Décarbonation
            </h4>
            <p>
              Bilan audité après 12 mois selon l'ISO 50006 :
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-emerald-400">
              <li>• Économie d'énergie annuelle nette : <strong>524 000 kWh/an</strong> (-21,1 % sur la centrale).</li>
              <li>• Gain financier direct : <strong>78 600 € / an</strong> économisés de manière pérenne.</li>
              <li>• Réduction des émissions de CO2 : <strong>28,8 tonnes CO2eq/an</strong> évitées.</li>
              <li>• Investissement total de 34 k€ amorti en <strong>5,2 mois</strong>.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SCIENTIFIC EXTENSION PANEL (Requirements 2, 3, 4, 8, 9, 10) */}
      <ScientificSectionPanel moduleId="module-6" />
    </div>
  );
};
