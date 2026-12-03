import React, { useState } from 'react';
import {
  Sliders,
  Activity,
  Zap,
  Search,
  AlertTriangle,
  BookOpen,
  Printer,
  Bookmark,
  ChevronRight,
  Radio,
  BarChart2
} from 'lucide-react';
import { FFTSimulator } from '../components/interactive/FFTSimulator';
import { BearingFrequencyCalculator } from '../components/interactive/BearingFrequencyCalculator';
import { BearingDegradationTimeline } from '../components/interactive/BearingDegradationTimeline';
import { ScientificSectionPanel } from '../components/common/ScientificSectionPanel';
import { useFavorites } from '../context/FavoritesContext';

export const Module4Predictive: React.FC = () => {
  const { addFavorite, isFavorite, removeFavorite } = useFavorites();
  const pageId = 'module-4';
  const favoriteActive = isFavorite(pageId);
  const [activeTab, setActiveTab] = useState<'vibration' | 'mcsa' | 'bearing' | 'tribology'>('vibration');

  const toggleBookmark = () => {
    if (favoriteActive) {
      removeFavorite(pageId);
    } else {
      addFavorite({
        id: pageId,
        title: 'Module 4 : Maintenance Prédictive',
        category: 'Module de Recherche',
        path: '/module-4'
      });
    }
  };

  const VIBRATION_STANDARDS = [
    { id: 'ISO 10816 / 20816', scope: 'Machines tournantes — Mesure vibratoire sur parties non-tournantes', key: 'Vitesse vibratoire eficace RMS (mm/s)' },
    { id: 'ISO 13373', scope: 'Surveillance des vibrations — Procédures d\'acquisition et de traitement', key: 'FFT, démodulation d\'enveloppe, CWT' },
    { id: 'ISO 13379', scope: 'Interprétation et diagnostic des données de surveillance de l\'état', key: 'Analyse spectrale, tendances, seuils d\'alarme' },
    { id: 'ISO 13381', scope: 'Pronostic — Estimation de la RUL', key: 'Modèles de dégradation, intervalles de confiance' },
    { id: 'ISO 17359', scope: 'Surveillance des conditions des machines — Lignes directrices générales', key: 'Stratégie CbM, sélection capteurs, points de mesure' },
  ];

  const VIBRATION_PARAMS = [
    { param: 'Déplacement', unit: 'µm (pk-pk)', app: 'Machines lentes (< 600 rpm), équilibrage', sensor: 'Capteur à courant de Foucault (proximity probe)' },
    { param: 'Vitesse', unit: 'mm/s (RMS)', app: 'Machines industrielles générales (600–12000 rpm)', sensor: 'Vélocimètre (géophone), Accéléromètre + intégration' },
    { param: 'Accélération', unit: 'm/s² ou g (peak)', app: 'Hautes fréquences, roulements (> 1 kHz)', sensor: 'Accéléromètre piézoélectrique (ICP/IEPE)' },
    { param: 'Enveloppe (kurtosis)', unit: 'Sans unité', app: 'Détection précoce défauts roulements, réducteurs', sensor: 'Accéléromètre + démodulation HF (2–20 kHz)' },
  ];

  const MCSA_FAULTS = [
    { fault: 'Défaut de Roulement (BPFO/BPFI)', freq: 'f_d = (n_b/2)(1 ± d_b/D cos α) × f_r', signature: 'Bandes latérales autour harmoniques de glissement statorique', color: 'text-cyan-400' },
    { fault: 'Excentricité Rotor (statique/dynamique)', freq: 'f_exc = f_1 ± k × f_r', signature: 'Raies à f₁ ± fr dans le spectre courant, indicateur FRI', color: 'text-blue-400' },
    { fault: 'Barres Rotoriques Cassées', freq: 'f_brc = f_1 ± 2k × s × f_1', signature: 'Bandes latérales symétriques autour de f₁, glissement s', color: 'text-amber-400' },
    { fault: 'Court-circuit Statorique', freq: 'f_cc = f_1 × (n ± k/p)', signature: 'Augmentation harmoniques d\'ordre 5 et 7, déséquilibre courant', color: 'text-red-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-amber-950/50 to-slate-900/80 rounded-2xl border border-amber-500/25 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 rounded-2xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-amber-950/80 border border-amber-500/40">
                <Sliders className="w-6 h-6 text-amber-400" />
              </div>
              <span className="text-xs font-bold text-amber-400 tracking-[0.2em] uppercase">Module 04 / 06</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
              Maintenance Prédictive : <span className="text-amber-400">Vibrations, FFT & MCSA</span>
            </h1>
            <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
              Technologies de surveillance de l'état (CbM) pour la détection précoce des défaillances. Analyse spectrale vibratoire (FFT, enveloppe), 
              Motor Current Signature Analysis (MCSA), tribologie et thermographie infrarouge selon les normes ISO 13373, ISO 20816 et ISO 17359.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['ISO 20816 (Vibrations)', 'ISO 13373 (FFT)', 'MCSA / MCA', 'IEC 60034-14', 'Enveloppe & Kurtosis'].map(b => (
                <span key={b} className="px-2.5 py-1 text-xs font-semibold bg-amber-900/40 text-amber-300 rounded-full border border-amber-500/30">{b}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <button onClick={() => window.print()} className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/50 hover:border-slate-500 text-slate-400 hover:text-white transition" title="Imprimer">
              <Printer className="w-4 h-4" />
            </button>
            <button onClick={toggleBookmark} className={`p-2.5 rounded-lg border transition ${favoriteActive ? 'bg-amber-950/80 border-amber-500/60 text-amber-400' : 'bg-slate-800/80 border-slate-700/50 text-slate-400 hover:text-amber-400'}`} title="Favoris">
              <Bookmark className={`w-4 h-4 ${favoriteActive ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800">
        {[
          { key: 'vibration', label: 'Analyse Vibratoire & FFT', icon: <Activity className="w-4 h-4" /> },
          { key: 'mcsa', label: 'MCSA — Signature Courant', icon: <Zap className="w-4 h-4" /> },
          { key: 'bearing', label: 'Défauts Roulements', icon: <Search className="w-4 h-4" /> },
          { key: 'tribology', label: 'Tribologie & Ultrasons', icon: <Radio className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-all -mb-px ${
              activeTab === tab.key
                ? 'border-amber-400 text-amber-400 bg-amber-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Vibration */}
      {activeTab === 'vibration' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Activity className="w-6 h-6 text-amber-400" />
              Analyse Spectrale FFT — Détection par Signatures Fréquentielles
            </h2>
            <p className="text-slate-400 text-sm mb-4 max-w-3xl">
              La Transformée de Fourier Rapide (FFT) décompose un signal vibratoire temporel en ses composantes fréquentielles. 
              Chaque défaut mécanique génère des fréquences caractéristiques identifiables dans le spectre.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-amber-500/20 font-mono text-xs">
                <div className="text-amber-400 font-bold mb-2">Fréquences Caractéristiques Machines Tournantes</div>
                <div className="space-y-1 text-slate-300">
                  <div><span className="text-amber-300">1× f_r</span> : Balourd, désalignement axial</div>
                  <div><span className="text-amber-300">2× f_r</span> : Désalignement angulaire, fissure d'arbre</div>
                  <div><span className="text-amber-300">n× f_r</span> : Harmoniques arbre (n = 1,2,3…)</div>
                  <div><span className="text-amber-300">f_z × f_r</span> : Engrenages (f_z = nb dents × vitesse)</div>
                  <div><span className="text-amber-300">BPFO/BPFI</span> : Défauts pistes roulements</div>
                  <div><span className="text-amber-300">BSF</span> : Défaut élément roulant (bille)</div>
                  <div><span className="text-amber-300">FTF</span> : Défaut cage roulement</div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                <div className="text-amber-400 font-bold mb-2 text-xs">Paramètres d'Alarme (ISO 20816-3)</div>
                <div className="space-y-2">
                  {[
                    { cat: 'Machines ≤ 15 kW (Cl. III)', z1: '< 2.3', z2: '2.3–4.5', z3: '4.5–7.1', z4: '> 7.1' },
                    { cat: 'Machines 15–300 kW (Cl. II)', z1: '< 4.5', z2: '4.5–9.3', z3: '9.3–14.7', z4: '> 14.7' },
                  ].map(row => (
                    <div key={row.cat} className="text-xs">
                      <div className="text-slate-300 font-semibold mb-1">{row.cat}</div>
                      <div className="flex gap-1">
                        {[
                          { label: `✅ ${row.z1}`, bg: 'bg-emerald-900/40 text-emerald-400' },
                          { label: `⚠️ ${row.z2}`, bg: 'bg-amber-900/40 text-amber-400' },
                          { label: `🚨 ${row.z3}`, bg: 'bg-orange-900/40 text-orange-400' },
                          { label: `💥 > ${row.z4}`, bg: 'bg-red-900/40 text-red-400' },
                        ].map(z => (
                          <span key={z.label} className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${z.bg}`}>{z.label} mm/s</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <FFTSimulator />
          </section>

          <section className="border border-slate-700/50 rounded-xl overflow-hidden">
            <div className="bg-slate-900/80 px-5 py-3 border-b border-slate-700/50">
              <h3 className="font-bold text-amber-300 text-sm">Normes Vibratoires Applicables</h3>
            </div>
            <div className="divide-y divide-slate-800/60">
              {VIBRATION_STANDARDS.map(s => (
                <div key={s.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-2 text-xs hover:bg-slate-900/40 transition">
                  <span className="font-bold text-amber-400 w-36 flex-shrink-0">{s.id}</span>
                  <span className="text-slate-300 flex-1">{s.scope}</span>
                  <span className="text-slate-500 text-[11px] sm:text-right sm:w-52">{s.key}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab: MCSA */}
      {activeTab === 'mcsa' && (
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Zap className="w-6 h-6 text-amber-400" />
              MCSA — Motor Current Signature Analysis
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              L'Analyse de la Signature du Courant Moteur (MCSA) est une technique non invasive de surveillance de l'état des moteurs asynchrones. 
              Elle exploite le fait que tout défaut mécanique ou électrique crée des modulations de courant détectables dans le spectre de fréquences du courant statorique.
              Développée par W.T. Thomson & M. Fenger (IEEE, 2001).
            </p>

            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              {VIBRATION_PARAMS.map(p => (
                <div key={p.param} className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                  <div className="text-sm font-bold text-amber-300">{p.param}</div>
                  <div className="text-xs text-amber-400 font-mono mt-0.5">{p.unit}</div>
                  <div className="text-xs text-slate-400 mt-2">{p.app}</div>
                  <div className="text-xs text-slate-500 mt-1">↪ {p.sensor}</div>
                </div>
              ))}
            </div>

            <h3 className="text-lg font-bold text-white mb-4">Signatures de Défauts en MCSA</h3>
            <div className="space-y-3">
              {MCSA_FAULTS.map(f => (
                <div key={f.fault} className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                  <div className="flex flex-wrap items-start gap-3">
                    <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${f.color}`} />
                    <div className="flex-1">
                      <div className={`font-bold text-sm ${f.color}`}>{f.fault}</div>
                      <div className="font-mono text-xs text-cyan-300 mt-1 bg-slate-950/60 px-2 py-1 rounded">{f.freq}</div>
                      <div className="text-xs text-slate-400 mt-1">{f.signature}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-5 rounded-xl bg-amber-950/20 border border-amber-500/20">
              <h4 className="font-bold text-amber-400 text-sm mb-2 flex items-center gap-2"><BarChart2 className="w-4 h-4" />Paramètres Clés MCSA</h4>
              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                {[
                  { label: 'Glissement (s)', formula: 's = (n_s - n) / n_s × 100%', desc: 'Glissement nominal : 1–5%. Augmentation → surcharge ou défaut rotorique' },
                  { label: 'FRI (Fault Relative Intensity)', formula: 'FRI = 20 log(I_latérale / I_f1) [dB]', desc: 'Sévérité du défaut. < -35 dB : état OK ; > -20 dB : défaut sévère' },
                  { label: 'Facteur de Charge (LF)', formula: 'LF = P_active / P_nominale × 100%', desc: 'MCSA fiable entre 50–100% de charge nominale' },
                ].map(kp => (
                  <div key={kp.label} className="p-3 rounded-lg bg-slate-900/60 border border-amber-500/15">
                    <div className="font-semibold text-amber-300">{kp.label}</div>
                    <div className="font-mono text-amber-400 text-[10px] mt-1">{kp.formula}</div>
                    <div className="text-slate-400 text-[10px] mt-1">{kp.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Tab: Bearing */}
      {activeTab === 'bearing' && (
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Search className="w-6 h-6 text-amber-400" />
              Calcul des Fréquences Caractéristiques de Roulements
            </h2>
            <p className="text-slate-400 text-sm mb-4 max-w-3xl">
              Les défauts de roulements génèrent des impulsions périodiques aux fréquences BPFO, BPFI, BSF et FTF, 
              calculables à partir de la géométrie du roulement et de la vitesse de rotation selon les formules de Harris (1991) / SKF.
            </p>
            <BearingFrequencyCalculator />
          </section>
          <section>
            <h3 className="text-lg font-bold text-white mb-4">Chronologie de Dégradation des Roulements</h3>
            <p className="text-slate-400 text-sm mb-4">
              La dégradation des roulements suit 4 stades détectables par des techniques progressivement plus sensibles : 
              ultrasons haute fréquence → analyse d'enveloppe → analyse spectrale FFT → surveillance visuelle.
            </p>
            <BearingDegradationTimeline />
          </section>
        </div>
      )}

      {/* Tab: Tribology */}
      {activeTab === 'tribology' && (
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Radio className="w-6 h-6 text-amber-400" />
              Tribologie, Ultrasons & Thermographie IR
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-3xl">
              Les techniques complémentaires à l'analyse vibratoire permettent une surveillance multi-physique pour une détection plus robuste et précoce.
            </p>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[
                {
                  tech: 'Analyse des Huiles & Tribologie',
                  icon: '🔬',
                  color: 'border-amber-500/30',
                  desc: 'Identification et quantification des particules d\'usure dans l\'huile lubrifiante par ferrographie, comptage de particules et analyse spectroscopique (FTIR). Indicateurs : ISO 4406, indice d\'acidité (TAN/TBN), viscosité cinématique.',
                  standards: ['ISO 4406 (Propreté huile)', 'ASTM D445 (Viscosité)', 'ASTM D664 (TAN)'],
                },
                {
                  tech: 'Ultrasons & Émission Acoustique',
                  icon: '📡',
                  color: 'border-cyan-500/30',
                  desc: 'Détection ultra-précoce des défauts de roulements (stade 1-2) par ultrasons airborne (40 kHz) et structurels. L\'émission acoustique (100 kHz–1 MHz) détecte les micro-fissures en croissance. Lubrification assistée par ultrasons.',
                  standards: ['ISO 18436-8 (Ultrasons)', 'ISO 18436-6 (Émission acoustique)', 'ASTM E1316 (Terminologie CND)'],
                },
                {
                  tech: 'Thermographie Infrarouge',
                  icon: '🌡️',
                  color: 'border-red-500/30',
                  desc: 'Surveillance de la température en champ (caméra IR) pour la détection : connexions électriques lâches, roulements en surcharge, paliers mal lubrifiés, surcharges moteurs, problèmes d\'alignement par thermographie de contact.',
                  standards: ['ISO 18434-1 (Thermographie)', 'ISO 18436-7 (Qualification IR)', 'NFPA 70B'],
                },
                {
                  tech: 'Analyse de Débit & Pression',
                  icon: '⚙️',
                  color: 'border-teal-500/30',
                  desc: 'Surveillance des paramètres hydrauliques (pompes, compresseurs, turbines). Détection : cavitation, usure des palettes, colmatage filtres par analyse des signatures de pression et de débit avec FFT des signaux de pression.',
                  standards: ['ISO 3744 (Acoustique)', 'ISO 9906 (Essais pompes)', 'ISO 5167 (Débit)'],
                },
                {
                  tech: 'Décharge Partielle (PD)',
                  icon: '⚡',
                  color: 'border-purple-500/30',
                  desc: 'Diagnostic de l\'isolation des machines haute tension (> 1 kV) par mesure des décharges partielles selon IEC 60034-27-1. Indicateurs : PDIV, PDEV, NQS. Techniques : capacitif, inductif, antenne UHF.',
                  standards: ['IEC 60034-27-1', 'IEC 60270', 'IEEE 400 (Câbles)'],
                },
                {
                  tech: 'Surveillance de Corrosion',
                  icon: '🛡️',
                  color: 'border-orange-500/30',
                  desc: 'Contrôle non destructif (CND) par ultrasons (UT), courants de Foucault (ET) et radiographie pour la surveillance de l\'intégrité structurelle : tuyauteries, cuves sous pression, structures métalliques.',
                  standards: ['ISO 9712 (CND)', 'EN ISO 17638 (MT)', 'ASME B31.3'],
                },
              ].map(tech => (
                <div key={tech.tech} className={`p-5 rounded-xl bg-slate-900/60 border ${tech.color} hover:bg-slate-800/60 transition`}>
                  <div className="text-2xl mb-2">{tech.icon}</div>
                  <h4 className="font-bold text-white text-sm mb-2">{tech.tech}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">{tech.desc}</p>
                  <div className="flex flex-wrap gap-1">
                    {tech.standards.map(s => (
                      <span key={s} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">{s}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SECTION : ÉTUDE DE CAS INDUSTRIELLE DÉTAILLÉE */}
      <section className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-amber-400 font-semibold tracking-wider">
            Cas Industriel d'Application
          </span>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Diagnostic Prédictif & Analyse Spectrale : Ventilateur de Tirage Induit 55 kW
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-amber-300">
              1. Contexte & Dérive Constatée
            </h4>
            <p>
              Moto-ventilateur 55 kW - 1 480 tr/min (fr = 24,67 Hz) équipé de roulements rigides SKF 6312.
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-400">
              <li>• Vitesse RMS globale : passée de 2,1 mm/s à <strong>5,82 mm/s</strong> en 3 semaines (franchissement Seuil C Alerte ISO 20816-3).</li>
              <li>• Facteur de crête accélérométrique : pic anormal à <strong>6,2</strong>.</li>
              <li>• Absence d’élévation de température carter (thermographie normale à 48 °C).</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-amber-300">
              2. Traitement FFT & Démodulation d'Enveloppe
            </h4>
            <p>
              Analyse du signal accélérométrique haute fréquence (F_s = 25,6 kHz) :
            </p>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>• <strong>Spectre d'enveloppe de Hilbert :</strong> Raie dominante autour de <strong>121,8 Hz</strong> avec harmoniques 2× et 3×.</li>
              <li>• Calcul cinématique théorique SKF 6312 (n=8, d_w=22,225 mm, D_m=95 mm) : BPFI = 4,936 × 24,67 Hz = <strong>121,75 Hz</strong> (concordance à 0,04 % près).</li>
              <li>• Présence de bandes latérales à ± 24,67 Hz (97,08 Hz et 146,42 Hz — modulation par la fréquence de rotation de l'arbre).</li>
              <li>• Diagnostic indiscutable : écaillage au Stade 3 sur la piste de la bague intérieure.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-amber-300">
              3. Intervention & Résultats
            </h4>
            <p>
              Planification de l'intervention sans arrêt intempestif :
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-emerald-400">
              <li>• Remplacement programmé du roulement 6312 lors de l'arrêt de fin de semaine (8 jours de délai maîtrisé).</li>
              <li>• Démontage confirmant un écaillage de 4 mm² sur la gorge de roulement.</li>
              <li>• Économie de perte d'exploitation évitée : <strong>36 000 €</strong> (3 heures d'arrêt usine épargnées).</li>
              <li>• Niveau vibratoire après intervention : rétabli à <strong>1,4 mm/s RMS</strong> (Zone A - Neuf).</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SCIENTIFIC EXTENSION PANEL (Requirements 2, 3, 4, 8, 9, 10) */}
      <ScientificSectionPanel moduleId="module-4" />
    </div>
  );
};
