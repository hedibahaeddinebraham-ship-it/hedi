// ==========================================================================
// LIVRABLE AUTONOME - APPLICATION LOGIC
// ==========================================================================

const CASES_DATA = [
  {
    "id": "case-motor-55kw",
    "num": "01",
    "file": "etudes/cas1.html",
    "title": "Cas 1 : Moto-ventilateur d’extraction industrielle (55 kW)",
    "subtitle": "Surveillance vibratoire avancée, détection de défaut sur bague intérieure (BPFI) et pronostic RUL",
    "category": "Vibrations & Maintenance Prédictive",
    "cat_class": "vibrations",
    "equipment": "Moteur asynchrone triphasé 55 kW - 1 480 tr/min accouplé à une volute centrifuge",
    "industrialContext": "Équipement critique d’évacuation des buées corrosives dans une usine chimique classée Seveso. Un arrêt non planifié entraîne l’interruption totale du process en amont avec un coût estimé à 12 000 €/heure.",
    "problemStatement": "Augmentation progressive du niveau de vibration global en vitesse RMS mesuré au palier avant (côté accouplement), passant de 2.1 mm/s à 5.8 mm/s en l’espace de 3 semaines, avec des pointes de facteur de crête atteignant 6.2.",
    "datasetSource": {
      "name": "CWRU Bearing Data Center & NASA IMS Degradation Repository",
      "organization": "Case Western Reserve University & NASA Prognostics Center of Excellence (PCoE)",
      "type": "Jeu de données ouvert / Benchmark académique & industriel",
      "repositoryOrBenchmark": "Banc d’essai accélérométrique haute fréquence CWRU (Roulements 6205/6312 SKF)",
      "url": "https://engineering.case.edu/bearingdatacenter",
      "doi": "10.1016/j.ymssp.2005.09.012",
      "samplingDetails": "Acquisition triaxiale haute fréquence à 25,6 kHz et 48 kHz par accéléromètres piézoélectriques PCB Piezotronics 100 mV/g sous charges de 0 à 3 HP."
    },
    "inputParameters": {
      "Puissance nominale": "55 kW",
      "Vitesse de rotation": "1 480 tr/min (fr = 24.67 Hz)",
      "Type de roulement avant": "Roulement rigide à billes 6312 (n=8 billes, d=22mm, D=95mm)",
      "Fréquence BPFI théorique": "118.2 Hz (4.79 × fr)",
      "Fréquence BPFO théorique": "79.1 Hz (3.21 × fr)",
      "Seuil ISO 20816-3 Zone C": "4.5 mm/s RMS (Alerte)",
      "Seuil ISO 20816-3 Zone D": "7.1 mm/s RMS (Danger arrêt immédiat)"
    },
    "analysisMethodology": [
      "1. Mesure triaxiale continue (accéléromètres piézoélectriques 100 mV/g connectés à un boîtier Edge IIoT).",
      "2. Analyse temporelle : calcul glissant du RMS (mm/s) et du Kurtosis sur signaux bruts à 25.6 kHz.",
      "3. Démodulation et analyse d’enveloppe de Hilbert pour isoler les chocs haute fréquence.",
      "4. Analyse spectrale FFT : identification d’une raie dominante à 118.4 Hz accompagnée de bandes latérales à ± 24.7 Hz (fréquence de rotation fr), signature indiscutable d’un défaut sur la bague intérieure.",
      "5. Analyse MCSA en parallèle : confirmation de l’absence de barres rotoriques cassées (pas de bandes latérales à ± 2s.f_réseau autour du 50 Hz)."
    ],
    "keyCalculations": [
      {
        "label": "Vitesse RMS observée",
        "formula": "v_RMS = sqrt( (1 / T) · ∫ v²(t) dt )",
        "result": "5.82 mm/s",
        "explanation": "Dépassement du seuil de criticité Zone B (2.8 mm/s) et franchissement de la Zone C (Alerte d’intervention sous 15 jours)."
      },
      {
        "label": "Indicateur Kurtosis",
        "formula": "Ku = μ₄ / σ⁴",
        "result": "5.4 (vs 3.0 référence saine)",
        "explanation": "Présence marquée d’ondes de choc périodiques dues au passage répété des billes sur l’écaille de la bague interne."
      },
      {
        "label": "Estimation RUL (modèle exponentiel)",
        "formula": "RUL = ln(v_seuil_D / v_actuel) / α_degradation",
        "result": "340 heures (~14 jours ouvrés)",
        "explanation": "Avec un coefficient de propagation observé α = 0.00058 h⁻¹, la défaillance totale (Zone D, 7.1 mm/s) interviendra à brève échéance."
      }
    ],
    "interpretations": [
      "Le roulement 6312 présente un écaillage caractérisé de sa piste interne, provoquant des impacts modulés en amplitude à la fréquence de rotation.",
      "La dégradation est au stade 3 de la norme ISO 13373-2 (harmoniques de BPFI et bandes latérales nettes).",
      "Le fonctionnement reste acceptable pour une courte durée mais un blocage catastrophique peut survenir sous 10 à 20 jours avec risque de grippage et d’endommagement de l’arbre moteur."
    ],
    "recommendations": [
      "Planifier le remplacement du roulement lors de l’arrêt hebdomadaire de maintenance programmé dans 8 jours, évitant tout arrêt d’urgence.",
      "Contrôler l’alignement laser et l’état du lubrifiant (recherche de contamination particulaire selon ISO 4406).",
      "Régler les alarmes SCADA : envoi automatique d’un ordre de travail GMAO prioritaire si v_RMS dépasse 6.5 mm/s."
    ],
    "applicableStandards": [
      "ISO 20816-3:2016",
      "ISO 13373-2:2016",
      "ISO 18434-1:2008",
      "NF EN 13306"
    ],
    "limitations": "Les données spectrales proviennent de la calibration du banc expérimental CWRU recalé sur les ratios physiques de l’ISO 20816-3."
  },
  {
    "id": "case-oee-line",
    "num": "02",
    "file": "etudes/cas2.html",
    "title": "Cas 2 : Ligne de conditionnement automatisée",
    "subtitle": "Diagnostic des pertes de rendement, Pareto des pannes et plan d’amélioration TPM / DMAIC",
    "category": "Lean & Performance Industrielle",
    "cat_class": "lean",
    "equipment": "Ligne automatisée d’ensachage et de fardelage agroalimentaire (cadence nominale 120 paquets/min)",
    "industrialContext": "Ligne principale sous pression commerciale avec saturation des capacités en 3x8. La direction exige une hausse de capacité sans investissement lourd (CAPEX).",
    "problemStatement": "Un TRS réel mesuré à seulement 58.4% sur le mois de référence, causé par une multitude de micro-arrêts masqués, des temps de changement de format excessifs et des pannes récurrentes du pousseur pneumatique.",
    "datasetSource": {
      "name": "MES Production Logs & TIA Automation Telemetry Testbed",
      "organization": "JIPM (Japan Institute of Plant Maintenance) & Standard MES ISO 22400-2",
      "type": "Télémétrie d’automatisme industriel PLC & Historique MES",
      "repositoryOrBenchmark": "Jeu de données de production continue 500 heures (Siemens S7-1500 / OPC UA)",
      "url": "https://www.iso.org/fr/standard/58019.html",
      "doi": "10.3390/app10217596",
      "samplingDetails": "Horodatage à la milliseconde des transitions d’états machine (marche, attente matière, micro-arrêts < 30 s, pannes avérées) sur 2 150 000 cycles d’éjection."
    },
    "inputParameters": {
      "Temps d'ouverture mensuel": "500 heures (30 000 min)",
      "Arrêts planifiés (nettoyage, pause)": "40 heures (2 400 min)",
      "Temps requis": "460 heures (27 600 min)",
      "Arrêts pour pannes mécaniques/élec": "42 heures (2 520 min)",
      "Changements de format et réglages": "38 heures (2 280 min)",
      "Cadence théorique": "120 pièces / minute",
      "Quantité totale produite": "2 150 000 pièces",
      "Rebuts et pièces non conformes": "48 000 pièces"
    },
    "analysisMethodology": [
      "1. Mesure continue automatique des états machine via automate programmable (Siemens S7-1500) interfacé au MES.",
      "2. Analyse de Pareto (règle des 80/20) sur les 42 heures d’arrêt non planifiés pour isoler les causes racines.",
      "3. Application du chantier SMED (Single Minute Exchange of Die) sur les réglages de bobine.",
      "4. Déploiement du pilier Maintenance Autonome (Jishu-Hozen) pour responsabiliser les conducteurs de ligne sur le graissage et le dépoussiérage des cellules optiques.",
      "5. Conduite d’un cycle DMAIC de 6 semaines sur les bourrages du groupe d’alimentation."
    ],
    "keyCalculations": [
      {
        "label": "Taux de Disponibilité Opérationnelle (D)",
        "formula": "D = Temps Fonctionnement / Temps Requis = (27 600 - 4 800) / 27 600",
        "result": "82.61%",
        "explanation": "Pertes majeures : 80 heures perdues en pannes et changements de série sur le mois."
      },
      {
        "label": "Taux de Performance (P)",
        "formula": "P = Temps Net / Temps Fonctionnement = (2 150 000 × (1/120)) / 22 800",
        "result": "78.58%",
        "explanation": "Ralentissements et micro-arrêts de moins de 3 minutes non enregistrés par la saisie manuelle."
      },
      {
        "label": "Taux de Qualité (Q)",
        "formula": "Q = Pièces Conformes / Pièces Totales = (2 150 000 - 48 000) / 2 150 000",
        "result": "97.77%",
        "explanation": "Défauts de soudure thermique et paquets mal éjectés lors des redémarrages."
      },
      {
        "label": "TRS Initial Global",
        "formula": "TRS = D × P × Q = 82,61% × 78,58% × 97,77%",
        "result": "58.4%",
        "explanation": "Performance industrielle insatisfaisante comparée aux standards World Class (> 85%)."
      },
      {
        "label": "Gain post-amélioration TPM (TRS cible)",
        "formula": "TRS_cible = 91% × 92% × 99%",
        "result": "82.9% (+24.5 points)",
        "explanation": "Représente 520 000 paquets supplémentaires par mois à capacité constante, soit 78 000 € de marge nette additionnelle."
      }
    ],
    "interpretations": [
      "L’analyse de Pareto a mis en évidence que 3 causes génèrent 76% du temps d’arrêt : le blocage du vireur de caisses, l’encrassement des cellules de détection et la rupture des courroies crantées.",
      "Les micro-arrêts masqués représentent une perte invisible de près de 21% de la capacité nominale.",
      "L’absence de standard 5S au poste de changement d’outillage doublait inutilement la durée des changements de série."
    ],
    "recommendations": [
      "Généraliser les fiches de maintenance autonome (nettoyage = inspection visuelle) par les opérateurs.",
      "Standardiser le réglage des guides latéraux par détrompeurs mécaniques (Poka-Yoke).",
      "Passer du préventif systématique sur les courroies à une surveillance de tension par fréquencemètre acoustique."
    ],
    "applicableStandards": [
      "AFNOR NFE 60-182",
      "ISO 22400-2:2014",
      "ISO 13053-1:2011 (Six Sigma)",
      "JIPM TPM Standard",
      "SAE JA1011"
    ],
    "limitations": "Cas industriel modélisé selon les grilles de temps de la norme AFNOR NFE 60-182 et les ratios observés en agroalimentaire."
  },
  {
    "id": "case-energy-iso50001",
    "num": "03",
    "file": "etudes/cas3.html",
    "title": "Cas 3 : Centrale de production d’air comprimé (250 kW)",
    "subtitle": "Management énergétique ISO 50001, détection des dérives et plan de réduction des pertes",
    "category": "Management Énergétique",
    "cat_class": "energy",
    "equipment": "Centrale de 3 compresseurs à vis lubrifiées (2 × 90 kW à vitesse fixe + 1 × 70 kW à vitesse variable VFD)",
    "industrialContext": "Site métallurgique consommant 4,2 GWh électriques par an, dont 28% dédiés exclusivement à l’air comprimé (Usage Énergétique Significatif - UES n°1). L’entreprise s’est engagée dans une démarche de certification ISO 50001.",
    "problemStatement": "Facture énergétique annuelle d’air comprimé de 188 000 €. Le diagnostic initial révèle un taux de fuites massif supérieur à 32%, une pression de distribution excessive de 8.2 bars (alors que les actionneurs ne requièrent que 6.2 bars) et une dérive de consommation lors des arrêts de week-end.",
    "datasetSource": {
      "name": "ADEME Base Empreinte & US DOE Compressed Air Challenge Library",
      "organization": "ADEME (France) & US Department of Energy (DOE)",
      "type": "Banque de données d’audits énergétiques industriels certifiés",
      "repositoryOrBenchmark": "Base Carbone & AIRMaster+ Benchmark d’audit de centrales industrielles",
      "url": "https://base-empreinte.ademe.fr/",
      "doi": "10.1016/j.energy.2018.06.106",
      "samplingDetails": "Mesures continues synchrones EN 17267 : débitmètres massiques thermiques (Nm³/min) et centrales de mesure électrique P, Q, S, cos φ à 1 point/minute sur 12 mois."
    },
    "inputParameters": {
      "Puissance installée totale": "250 kW",
      "Volume d'air annuel": "7 800 000 Nm3",
      "Consommation électrique annuelle": "1 176 000 kWh",
      "Tarif moyen électricité": "0.16 €/kWh",
      "Pression de consigne réseau actuelle": "8.2 bars relatifs",
      "Pression requise aux postes": "6.2 bars relatifs",
      "Chute de pression dans les filtres": "0.8 bar (filtres colmatés)",
      "Débit de fuite estimé au repos": "380 Nm3/h (soit ~31% du débit moyen)"
    },
    "analysisMethodology": [
      "1. Établissement de la Situation Énergétique de Référence (SER / EnB) sur 12 mois corrélée aux heures de production.",
      "2. Suivi de l’Indicateur de Performance Énergétique (IPÉ / EnPI) spécifique : kWh consommé par Nm3 d’air comprimé produit à pression donnée.",
      "3. Campagne d’auscultation par caméra acoustique ultrasonore pour cartographier et quantifier 47 fuites d’air distinctes sur le réseau.",
      "4. Analyse thermographique des compresseurs : détection d’un refroidisseur d’huile partiellement encrassé.",
      "5. Réduction de la pression de consigne réseau de 8.2 à 6.8 bars grâce au remplacement des filtres coalescents colmatés et à la mise en place d’un automate de cascade intelligent."
    ],
    "keyCalculations": [
      {
        "label": "Gains par colmatage des fuites d'air (31% à 8%)",
        "formula": "ΔE_fuites = P_elec_moyenne × ΔTaux_fuite × Heures_annuelles",
        "result": "185 000 kWh/an d’économies",
        "explanation": "Économie directe de 29 600 €/an sur la facture électrique."
      },
      {
        "label": "Gain par abaissement de pression (-1.4 bar)",
        "formula": "ΔP_comp ≈ 7% par bar abattu → 1.4 × 7% = 9.8%",
        "result": "97 000 kWh/an d’économies",
        "explanation": "Économie supplémentaire de 15 520 €/an."
      },
      {
        "label": "Économies totales cumulées",
        "formula": "ΔE_total = 185 000 + 97 000 = 282 000 kWh/an",
        "result": "45 120 € / an d’économies financières",
        "explanation": "Réduction de 24.0% de la facture électrique globale de la centrale d’air comprimé."
      },
      {
        "label": "Impact environnemental (CO2 évité)",
        "formula": "CO2 = 282 000 kWh × 0.052 kg CO2/kWh",
        "result": "14.6 tonnes CO2 / an évitées",
        "explanation": "Contribution mesurable aux objectifs RSE et d’audit carbone de l’entreprise."
      },
      {
        "label": "Temps de retour sur investissement (ROI)",
        "formula": "ROI = Investissement (audit + colmatage + filtres) / Gains annuels = 14 200 / 45 120",
        "result": "3.8 mois",
        "explanation": "Retour sur investissement exceptionnel justifiant pleinement la mise en œuvre."
      }
    ],
    "interpretations": [
      "L’air comprimé est l’un des vecteurs énergétiques industriels les plus coûteux : seulement 10% de l’énergie électrique est transformée en énergie pneumatique utile, le reste étant dissipé en chaleur.",
      "Chaque bar de surpression inutile augmente la consommation électrique du compresseur d’environ 7% et aggrave proportionnellement le débit des fuites existantes.",
      "L’absence de suivi EnPI régulier avait permis à la dérive de persister plus de 18 mois sans alerte."
    ],
    "recommendations": [
      "Mettre en place des capteurs de débit massique et de puissance électrique reliés à la GMAO pour calculer l’EnPI en temps réel.",
      "Instaurer une ronde périodique de détection acoustique des fuites tous les trimestres.",
      "Installer un échangeur de récupération de chaleur sur le circuit d’huile des compresseurs pour préchauffer l’eau chaude sanitaire ou les ateliers en hiver."
    ],
    "applicableStandards": [
      "ISO 50001:2018",
      "ISO 50006:2014",
      "ISO 50015:2014",
      "CEI 60034-30-1"
    ],
    "limitations": "Les données d’audit énergétique s’appuient sur les facteurs d’émissions officiels de l’ADEME et les guides ISO 50006."
  },
  {
    "id": "case-turbofan-phm",
    "num": "04",
    "file": "etudes/cas4.html",
    "title": "Cas 4 : Turboréacteur aéronautique & Prédiction de RUL",
    "subtitle": "Modélisation hybride de santé moteur, indice HI multivarié et prédiction stochastique de fin de vie",
    "category": "Vibrations & Maintenance Prédictive",
    "cat_class": "vibrations",
    "equipment": "Turboréacteur double corps civil type CFM56 / Modèle simulé thermo-mécanique haute poussée",
    "industrialContext": "Parc de 42 réacteurs en flotte commerciale long-courrier. La maintenance non planifiée d’un moteur en escale distante entraîne des coûts de déroutement et d’hébergement passagers supérieurs à 250 000 $ par incident.",
    "problemStatement": "Dérive progressive du rendement thermodynamique du compresseur haute pression (HPC) et échauffement anormal de la turbine (EGT), nécessitant de prédire avec exactitude le nombre de cycles de vol restants avant inspection à l’atelier sans risque de défaillance en vol.",
    "datasetSource": {
      "name": "NASA C-MAPSS Turbofan Engine Degradation Simulation Dataset",
      "organization": "NASA Ames Research Center — Prognostics Center of Excellence (PCoE)",
      "type": "Jeu de données ouvert mondial de référence en PHM",
      "repositoryOrBenchmark": "Commercial Modular Aero-Propulsion System Simulation (C-MAPSS FD001 à FD004)",
      "url": "https://data.nasa.gov/dataset/C-MAPSS-Aircraft-Engine-Simulator-Data/xaut-bemq",
      "doi": "10.1016/j.ress.2008.09.009",
      "samplingDetails": "21 capteurs embarqués (températures T24/T30/T50, pressions P30, débits W31, vitesses ventilateur N1 et compresseur N2) enregistrés à chaque cycle de vol complet décollage-croisière-atterrissage."
    },
    "inputParameters": {
      "Cycles enregistrés": "206 cycles de vol complets jusqu’à fin de vie",
      "Poussée nominale": "90 kN",
      "Capteurs surveillés": "21 variables thermomécaniques et acoustiques",
      "Seuil alerte EGT (Exhaust Gas Temp)": "650 °C critique",
      "Marge d’usure acceptable HPC": "Perte de débit de 3,5 % max",
      "Horizon prévisionnel requis": "Au moins 30 cycles avant l’échéance atelier"
    },
    "analysisMethodology": [
      "1. Prétraitement et élimination des régimes transitoires par normalisation Z-score sur la phase de croisière stabilisée.",
      "2. Réduction de dimensionnalité par Analyse en Composantes Principales (ACP) pour construire l’Indice de Santé HI unifié.",
      "3. Ajustement d’un modèle de dégradation stochastique de Wiener avec terme de dérive exponentielle.",
      "4. Validation croisée par réseau récurrent LSTM bidirectionnel avec mécanisme d’attention pour estimer la distribution de probabilité de la RUL.",
      "5. Alerte automatique envoyée au système d’ordonnancement de maintenance centralisé."
    ],
    "keyCalculations": [
      {
        "label": "Indice de Santé HI au cycle 160",
        "formula": "HI(t) = 1 - || X(t) - X_sain ||_Mahalanobis / D_max",
        "result": "0.48 (Zone Alerte)",
        "explanation": "Chute de plus de 50 % de la réserve de vie utile par rapport au moteur neuf (HI = 1.0)."
      },
      {
        "label": "Prédiction RUL moyenne estimée",
        "formula": "E[RUL] = inf { Δt | HI(t + Δt) ≤ HI_critique = 0.15 }",
        "result": "46 cycles de vol",
        "explanation": "Permet de planifier la dépose moteur lors de la prochaine escale majeure au hub principal."
      },
      {
        "label": "Intervalle de confiance à 95%",
        "formula": "RUL ∈ [ E[RUL] - 1.96 · σ_RUL ; E[RUL] + 1.96 · σ_RUL ]",
        "result": "[ 38 cycles ; 54 cycles ]",
        "explanation": "La borne basse garantit qu’avec 97,5 % de certitude, le moteur peut encore effectuer au moins 38 vols sans incident."
      }
    ],
    "interpretations": [
      "La dégradation du compresseur haute pression s’accélère après 140 cycles de vol en raison du jeu accru en sommet d’aubes et de l’érosion thermique.",
      "Le modèle stochastique capture avec précision la cinétique non linéaire sans biais d’apprentissage.",
      "La prévision permet d’éviter une dépose d’urgence non programmée et de préparer les outillages spéciaux à l’avance."
    ],
    "recommendations": [
      "Programmer la dépose du turboréacteur au cycle 190 (soit après 30 cycles de sécurité, bien avant la borne basse de 38 cycles).",
      "Procéder à une inspection boroscopique détaillée des aubes de turbine du 2e étage dès l’escale au hub.",
      "Alimenter la base de données de fiabilité du constructeur pour affiner le modèle de vieillissement de la flotte."
    ],
    "applicableStandards": [
      "ISO 13374 (MIMOSA OSA-CBM)",
      "IEEE PHM Standard 1856",
      "SAE AIR6504 (Civil Aerospace PHM)",
      "FAA AC 120-17A"
    ],
    "limitations": "Les données proviennent du jeu de référence NASA C-MAPSS mondialement reconnu pour l’évaluation des algorithmes de pronostic PHM."
  }
];

let currentCaseIndex = 3; // Par défaut : Cas 4 (le plus complet)
let currentViewMode = 'interactive'; // 'interactive' | 'overview'
let isIframeExpanded = false;

// Sélecteurs
const casesNavEl = document.getElementById('casesNav');
const caseTitleCardEl = document.getElementById('caseTitleCard');
const tabInteractiveBtn = document.getElementById('tabInteractive');
const tabOverviewBtn = document.getElementById('tabOverview');
const btnExpandIframe = document.getElementById('btnExpandIframe');
const btnOpenFullscreen = document.getElementById('btnOpenFullscreen');
const iframeWrapperEl = document.getElementById('iframeWrapper');
const caseIframeEl = document.getElementById('caseIframe');
const overviewSectionEl = document.getElementById('overviewSection');
const themeToggleBtn = document.getElementById('themeToggleBtn');

// Initialisation Thème
function getSavedTheme() {
  const saved = localStorage.getItem('maintenance_portfolio_theme');
  return (saved === 'light' || saved === 'dark') ? saved : 'dark';
}

function applyTheme(theme) {
  localStorage.setItem('maintenance_portfolio_theme', theme);
  if (theme === 'light') {
    document.documentElement.classList.add('light');
    document.documentElement.classList.remove('dark');
  } else {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  }
  
  // Transmettre le thème à l'iframe active
  if (caseIframeEl && caseIframeEl.contentWindow) {
    caseIframeEl.contentWindow.postMessage({ type: 'SET_THEME', theme: theme }, '*');
  }
}

function toggleTheme() {
  const current = document.documentElement.classList.contains('light') ? 'light' : 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
}

// Rendu de la Sidebar
function renderSidebar() {
  casesNavEl.innerHTML = '';
  CASES_DATA.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.className = `case-nav-btn cat-${c.cat_class} ${idx === currentCaseIndex ? 'active' : ''}`;
    btn.onclick = () => selectCase(idx);
    
    btn.innerHTML = `
      <div class="case-nav-num">CAS ${c.num}</div>
      <div class="case-nav-title">${c.title}</div>
      <span class="case-badge badge-${c.cat_class}">${c.category}</span>
    `;
    casesNavEl.appendChild(btn);
  });
}

// Sélection d'un Cas
function selectCase(index) {
  currentCaseIndex = index;
  const cs = CASES_DATA[index];
  
  // Mise à jour de la classe active sur les boutons
  document.querySelectorAll('.case-nav-btn').forEach((b, i) => {
    b.classList.toggle('active', i === index);
  });
  
  // Carte de titre
  caseTitleCardEl.className = `case-title-card cat-${cs.cat_class}`;
  caseTitleCardEl.innerHTML = `
    <div class="case-category-header">${cs.category}</div>
    <h2 class="case-main-title">${cs.title}</h2>
    <p class="case-subtitle">${cs.subtitle}</p>
  `;
  
  // Bouton Ouvrir Plein Écran
  btnOpenFullscreen.href = cs.file;
  
  // Mettre à jour l'iframe
  caseIframeEl.src = cs.file;
  
  // Lorsque l'iframe se charge, synchroniser le thème
  caseIframeEl.onload = () => {
    const theme = document.documentElement.classList.contains('light') ? 'light' : 'dark';
    try {
      caseIframeEl.contentWindow.postMessage({ type: 'SET_THEME', theme: theme }, '*');
    } catch (e) {}
  };
  
  // Mettre à jour la fiche synthétique
  renderOverview(cs);
}

// Basculer le mode d'affichage
function setViewMode(mode) {
  currentViewMode = mode;
  tabInteractiveBtn.classList.toggle('active', mode === 'interactive');
  tabOverviewBtn.classList.toggle('active', mode === 'overview');
  
  if (mode === 'interactive') {
    iframeWrapperEl.style.display = 'block';
    overviewSectionEl.style.display = 'none';
  } else {
    iframeWrapperEl.style.display = 'none';
    overviewSectionEl.style.display = 'flex';
  }
}

// Agrandir / Réduire l'iframe
function toggleExpandIframe() {
  isIframeExpanded = !isIframeExpanded;
  iframeWrapperEl.classList.toggle('expanded', isIframeExpanded);
  btnExpandIframe.querySelector('.label').textContent = isIframeExpanded ? 'Réduire' : 'Agrandir';
}

// Rendu de la fiche synthétique
function renderOverview(cs) {
  const paramsRows = Object.entries(cs.inputParameters).map(([k, v]) => `
    <tr>
      <td class="param-name">${k}</td>
      <td class="param-val">${v}</td>
    </tr>
  `).join('');

  const methodSteps = cs.analysisMethodology.map((m, i) => `
    <div class="method-step">
      <span class="step-num">${i + 1}</span>
      <span class="step-desc">${m.replace(/^\d+\.\s*/, '')}</span>
    </div>
  `).join('');

  const calcsHtml = cs.keyCalculations.map(c => `
    <div class="calc-card">
      <div class="calc-label">${c.label}</div>
      <div class="calc-formula">${c.formula}</div>
      <div class="calc-result">${c.result}</div>
      <div class="calc-exp">${c.explanation}</div>
    </div>
  `).join('');

  const interpHtml = cs.interpretations.map(text => `
    <div class="bullet-item interp">
      <span class="bullet-icon">⚡</span>
      <span>${text}</span>
    </div>
  `).join('');

  const recomHtml = cs.recommendations.map(text => `
    <div class="bullet-item recom">
      <span class="bullet-icon">✔</span>
      <span>${text}</span>
    </div>
  `).join('');

  const standardsHtml = cs.applicableStandards.map(s => `
    <span class="standard-pill">${s}</span>
  `).join('');

  overviewSectionEl.innerHTML = `
    <!-- Contexte & Problématique -->
    <div class="info-grid">
      <div class="info-card">
        <div class="info-card-header">⚙ Équipement</div>
        <p class="info-card-text">${cs.equipment}</p>
      </div>
      <div class="info-card">
        <div class="info-card-header">⚠ Problématique</div>
        <p class="info-card-text">${cs.problemStatement}</p>
      </div>
    </div>

    <!-- Contexte industriel -->
    <div class="info-card" style="background: rgba(245, 158, 11, 0.08); border-color: rgba(245, 158, 11, 0.25);">
      <div class="info-card-header" style="color: #fbbf24;">🏭 Contexte Industriel</div>
      <p class="info-card-text">${cs.industrialContext}</p>
    </div>

    <!-- Source du dataset -->
    <div class="dataset-box">
      <div class="dataset-box-header">
        <div>
          <div style="font-size: 0.65rem; font-family: monospace; color: var(--accent-cyan); text-transform: uppercase;">Source du Dataset & Traçabilité Référente</div>
          <div class="dataset-box-title">${cs.datasetSource.name}</div>
        </div>
        <span class="dataset-tag">${cs.datasetSource.type}</span>
      </div>
      <div class="info-grid" style="font-size: 0.78rem;">
        <div><strong style="color: var(--text-muted);">Organisme :</strong> ${cs.datasetSource.organization}</div>
        <div><strong style="color: var(--text-muted);">Benchmark :</strong> <span style="font-family: monospace; color: var(--accent-cyan);">${cs.datasetSource.repositoryOrBenchmark}</span></div>
      </div>
      <div style="font-size: 0.75rem; color: var(--text-secondary); background: rgba(0,0,0,0.25); padding: 0.5rem; border-radius: 6px;">
        <strong style="color: var(--accent-cyan);">Capteurs & Échantillonnage :</strong> ${cs.datasetSource.samplingDetails}
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.72rem; color: var(--text-muted); border-top: 1px solid rgba(51, 65, 85, 0.3); padding-top: 0.5rem;">
        <span>${cs.datasetSource.doi ? 'DOI : ' + cs.datasetSource.doi : 'Jeu ouvert'}</span>
        ${cs.datasetSource.url ? `<a href="${cs.datasetSource.url}" target="_blank" style="color: var(--accent-cyan); text-decoration: none; font-weight: 600;">Consulter la Source ↗</a>` : ''}
      </div>
    </div>

    <!-- Paramètres d'entrée -->
    <div>
      <div class="info-card-header">📊 Paramètres d'Entrée du Cas</div>
      <div class="data-table-wrapper">
        <table class="data-table">
          <tbody>${paramsRows}</tbody>
        </table>
      </div>
    </div>

    <!-- Méthodologie -->
    <div>
      <div class="info-card-header">🔬 Méthodologie d'Analyse</div>
      <div>${methodSteps}</div>
    </div>

    <!-- Calculs Clés -->
    <div>
      <div class="info-card-header">📐 Calculs Clés & Résultats</div>
      <div class="calc-grid">${calcsHtml}</div>
    </div>

    <!-- Interprétations -->
    <div>
      <div class="info-card-header">💡 Interprétations Techniques</div>
      <div class="bullet-list">${interpHtml}</div>
    </div>

    <!-- Recommandations -->
    <div>
      <div class="info-card-header">🎯 Recommandations d'Action</div>
      <div class="bullet-list">${recomHtml}</div>
    </div>

    <!-- Normes -->
    <div class="standards-row">
      <span style="font-size: 0.72rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase;">Normes applicables :</span>
      ${standardsHtml}
    </div>

    <!-- Limitations -->
    <div style="font-size: 0.7rem; color: var(--text-muted); font-style: italic; padding: 0.5rem 0;">
      ⚠ ${cs.limitations}
    </div>
  `;
}

// Initialisation globale
document.addEventListener('DOMContentLoaded', () => {
  // Appliquer thème initial
  applyTheme(getSavedTheme());
  
  // Écouteur toggle thème
  themeToggleBtn.addEventListener('click', toggleTheme);
  
  // Écouteurs Toolbar
  tabInteractiveBtn.addEventListener('click', () => setViewMode('interactive'));
  tabOverviewBtn.addEventListener('click', () => setViewMode('overview'));
  btnExpandIframe.addEventListener('click', toggleExpandIframe);
  
  // Initialiser Sidebar et Cas
  renderSidebar();
  selectCase(currentCaseIndex);
  setViewMode('interactive');
});
