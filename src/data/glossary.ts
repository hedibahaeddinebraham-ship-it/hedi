import type { GlossaryTerm } from '../types';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'mtbf',
    acronym: 'MTBF',
    termFr: 'Moyenne des Temps de Bon Fonctionnement',
    termEn: 'Mean Time Between Failures',
    category: 'Fiabilité',
    definition: 'Espérance mathématique de la durée de fonctionnement entre deux défaillances consécutives d’un équipement réparable.',
    standardReference: 'NF EN 13306:2018',
    formula: 'MTBF = \\sum TBF_i / N'
  },
  {
    id: 'mttr',
    acronym: 'MTTR',
    termFr: 'Moyenne des Temps Techniques de Réparation',
    termEn: 'Mean Time To Repair (ou Restoration)',
    category: 'Fiabilité',
    definition: 'Durée moyenne nécessaire pour remettre un équipement défaillant en état d’accomplir sa fonction requise.',
    standardReference: 'NF EN 13306:2018',
    formula: 'MTTR = \\sum TTR_i / N'
  },
  {
    id: 'disp-intrinseque',
    acronym: 'Ai',
    termFr: 'Disponibilité Intrinsèque',
    termEn: 'Inherent Availability',
    category: 'Fiabilité',
    definition: 'Probabilité qu’un équipement fonctionne de manière satisfaisante à un instant t donné, ne considérant que les temps de fonctionnement et de réparation active (hors temps logistiques administratifs).',
    standardReference: 'NF EN 13306 / MIL-HDBK-472',
    formula: 'A_i = \\frac{MTBF}{MTBF + MTTR}'
  },
  {
    id: 'disp-operationnelle',
    acronym: 'Ao',
    termFr: 'Disponibilité Opérationnelle',
    termEn: 'Operational Availability',
    category: 'Fiabilité',
    definition: 'Disponibilité réelle mesurée en conditions d’exploitation, intégrant les retards logistiques (attente pièces, attente outillage) et administratifs.',
    standardReference: 'NF EN 13306:2018',
    formula: 'A_o = \\frac{MUT}{MUT + MDT}'
  },
  {
    id: 'taux-defaillance',
    acronym: 'λ (Lambda)',
    termFr: 'Taux de Défaillance Instantané',
    termEn: 'Failure Rate / Hazard Rate',
    category: 'Fiabilité',
    definition: 'Fréquence à laquelle un système ou composant tombe en panne à un instant t sachant qu’il a survécu jusqu’à cet instant. Pour un modèle exponentiel en période de maturité, il est constant.',
    standardReference: 'CEI 60050-192',
    formula: '\\lambda = \\frac{1}{MTBF} \\quad (si \\; \\lambda = cte)'
  },
  {
    id: 'amdec',
    acronym: 'AMDEC / FMEA',
    termFr: 'Analyse des Modes de Défaillance, de leurs Effets et de leur Criticité',
    termEn: 'Failure Mode, Effects and Criticality Analysis',
    category: 'Fiabilité',
    definition: 'Méthode inductive systématique d’analyse de la fiabilité permettant d’identifier les modes de défaillance potentiels, leurs causes, leurs effets et de hiérarchiser les actions correctives via l’Indice de Priorité du Risque (IPR).',
    standardReference: 'IEC 60812:2018',
    formula: 'IPR = F \\times G \\times D'
  },
  {
    id: 'trs',
    acronym: 'TRS / OEE',
    termFr: 'Taux de Rendement Synthétique',
    termEn: 'Overall Equipment Effectiveness',
    category: 'Lean Maintenance',
    definition: 'Indicateur standardisé mesurant l’efficacité globale d’un moyen de production en comparant le temps utile réel de production conforme au temps d’ouverture planifié.',
    standardReference: 'Norme AFNOR NF B05-411 / JIPM',
    formula: 'TRS = D \\times P \\times Q = \\frac{\\text{Temps Utile}}{\\text{Temps Requis}}'
  },
  {
    id: 'tpm',
    acronym: 'TPM',
    termFr: 'Maintenance Productive Totale',
    termEn: 'Total Productive Maintenance',
    category: 'Lean Maintenance',
    definition: 'Démarche d’organisation industrielle née au Japon visant l’objectif "zéro panne, zéro défaut, zéro accident" en impliquant tous les services (opérateurs de production et techniciens de maintenance).',
    standardReference: 'JIPM (Seiichi Nakajima, 1988)'
  },
  {
    id: 'rcm',
    acronym: 'RCM / MBF',
    termFr: 'Maintenance Basée sur la Fiabilité',
    termEn: 'Reliability-Centered Maintenance',
    category: 'Lean Maintenance',
    definition: 'Processus méthodique utilisé pour déterminer les tâches de maintenance requises afin de garantir que tout actif physique continue de remplir ses fonctions voulues dans son contexte opérationnel.',
    standardReference: 'SAE JA1011 / Nowlan & Heap'
  },
  {
    id: 'dmaic',
    acronym: 'DMAIC',
    termFr: 'Définir, Mesurer, Analyser, Innover/Améliorer, Contrôler',
    termEn: 'Define, Measure, Analyze, Improve, Control',
    category: 'Lean Maintenance',
    definition: 'Cycle méthodologique structuré de résolution de problèmes et d’amélioration continue au cœur de la méthodologie Lean Six Sigma.',
    standardReference: 'ISO 13053-1:2011'
  },
  {
    id: 'cinq-s',
    acronym: '5S',
    termFr: 'Méthode 5S (Seiri, Seiton, Seiso, Seiketsu, Shitsuke)',
    termEn: '5S Methodology (Sort, Set in order, Shine, Standardize, Sustain)',
    category: 'Lean Maintenance',
    definition: 'Méthode d’optimisation continue de l’environnement de travail et des postes d’intervention visant l’élimination du désordre, la standardisation et la sécurité.',
    standardReference: 'Toyota Production System / Kaizen Institute'
  },
  {
    id: 'cbm',
    acronym: 'CBM',
    termFr: 'Maintenance Conditionnelle',
    termEn: 'Condition-Based Maintenance',
    category: 'Prédictif & Signal',
    definition: 'Maintenance préventive subordonnée au franchissement d’un seuil prédéterminé significatif de l’état de dégradation d’un bien.',
    standardReference: 'NF EN 13306:2018'
  },
  {
    id: 'pdm',
    acronym: 'PdM',
    termFr: 'Maintenance Prédictive',
    termEn: 'Predictive Maintenance',
    category: 'Prédictif & Signal',
    definition: 'Maintenance conditionnelle exécutée en suivant les prévisions extrapolées de l’évolution des paramètres significatifs de la dégradation du bien.',
    standardReference: 'NF EN 13306:2018 / ISO 13374'
  },
  {
    id: 'rms',
    acronym: 'RMS',
    termFr: 'Valeur Efficace (Root Mean Square)',
    termEn: 'Root Mean Square',
    category: 'Prédictif & Signal',
    definition: 'Moyenne quadratique de l’amplitude du signal vibratoire ou de courant. Mesure directement l’énergie destructrice globale transmise aux paliers.',
    standardReference: 'ISO 20816-1:2016',
    formula: 'x_{RMS} = \\sqrt{\\frac{1}{T} \\int_0^T x^2(t) dt}'
  },
  {
    id: 'kurtosis',
    acronym: 'Kurtosis',
    termFr: 'Facteur d’Aplatissement (Moment d’ordre 4)',
    termEn: 'Kurtosis',
    category: 'Prédictif & Signal',
    definition: 'Indicateur statistique sans dimension très sensible aux chocs impulsionnels précoces générés par les défauts de roulements (écaillage débutant). Un signal gaussien sain a un Kurtosis normalisé proche de 3.',
    standardReference: 'ISO 13373-2',
    formula: 'Ku = \\frac{\\frac{1}{N} \\sum (x_i - \\bar{x})^4}{\\sigma^4}'
  },
  {
    id: 'fft',
    acronym: 'FFT',
    termFr: 'Transformée de Fourier Rapide',
    termEn: 'Fast Fourier Transform',
    category: 'Prédictif & Signal',
    definition: 'Algorithme mathématique permettant de transformer un signal temporel discrétisé en son spectre fréquentiel, isolant ainsi chaque composante périodique (harmoniques, fréquences de défauts).',
    standardReference: 'Traitement numérique du signal (IEEE standard)'
  },
  {
    id: 'bpfo',
    acronym: 'BPFO',
    termFr: 'Fréquence de passage des billes sur la bague externe',
    termEn: 'Ball Pass Frequency Outer Race',
    category: 'Prédictif & Signal',
    definition: 'Fréquence cinématique caractéristique générée lorsqu’un élément roulant heurte un défaut localisé sur le chemin de roulement extérieur.',
    standardReference: 'ISO 13373-2',
    formula: 'f_{BPFO} = \\frac{n}{2} f_r \\left(1 - \\frac{d}{D} \\cos \\alpha\\right)'
  },
  {
    id: 'bpfi',
    acronym: 'BPFI',
    termFr: 'Fréquence de passage des billes sur la bague interne',
    termEn: 'Ball Pass Frequency Inner Race',
    category: 'Prédictif & Signal',
    definition: 'Fréquence cinématique produite par le choc des éléments roulants sur une anomalie de la bague intérieure en rotation.',
    standardReference: 'ISO 13373-2',
    formula: 'f_{BPFI} = \\frac{n}{2} f_r \\left(1 + \\frac{d}{D} \\cos \\alpha\\right)'
  },
  {
    id: 'mcsa',
    acronym: 'MCSA',
    termFr: 'Analyse de la Signature du Courant Moteur',
    termEn: 'Motor Current Signature Analysis',
    category: 'Prédictif & Signal',
    definition: 'Technique non intrusive de surveillance des moteurs asynchrones via la mesure des harmoniques induits dans le courant statorique (détection de barres rotoriques cassées et excentricités).',
    standardReference: 'IEEE Std 1415'
  },
  {
    id: 'phm',
    acronym: 'PHM',
    termFr: 'Pronostic et Gestion de la Santé des Équipements',
    termEn: 'Prognostics and Health Management',
    category: 'PHM',
    definition: 'Discipline d’ingénierie holistique visant à évaluer l’état de santé actuel d’un système (diagnostic), à prédire son comportement futur (pronostic) et à recommander des actions d’exploitation et de maintenance optimales.',
    standardReference: 'ISO 13374 / IEEE PHM Society'
  },
  {
    id: 'rul',
    acronym: 'RUL',
    termFr: 'Durée de Vie Résiduelle Utile',
    termEn: 'Remaining Useful Life',
    category: 'PHM',
    definition: 'Temps restant pendant lequel un équipement ou composant peut continuer à fonctionner conformément à ses spécifications avant qu’une défaillance fonctionnelle ne survienne.',
    standardReference: 'ISO 13374-2',
    formula: 'RUL(t) = \\inf \\{ \\Delta t > 0 : HI(t + \\Delta t) \\le HI_{crit} \\}'
  },
  {
    id: 'health-index',
    acronym: 'HI',
    termFr: 'Indicateur de Santé Global',
    termEn: 'Health Index',
    category: 'PHM',
    definition: 'Grandeur synthétique sans dimension (souvent normalisée entre 100% ou 1.0 pour un équipement sain, et 0% au seuil de défaillance fonctionnelle) fusionnant plusieurs descripteurs physiques.',
    standardReference: 'IEEE PHM'
  },
  {
    id: 'iso-50001-term',
    acronym: 'SMÉ',
    termFr: 'Système de Management de l’Énergie',
    termEn: 'Energy Management System (EnMS)',
    category: 'Énergie ISO 50001',
    definition: 'Ensemble d’éléments corrélés ou interactifs utilisés pour définir une politique énergétique, des objectifs et des plans d’actions visant une efficacité énergétique pérenne.',
    standardReference: 'ISO 50001:2018'
  },
  {
    id: 'enpi',
    acronym: 'EnPI / IPÉ',
    termFr: 'Indicateur de Performance Énergétique',
    termEn: 'Energy Performance Indicator',
    category: 'Énergie ISO 50001',
    definition: 'Valeur ou mesure quantitative de la performance énergétique, telle que définie par l’organisme (ex: kWh/tonne produite, kWh/m3 d’air comprimé à 7 bars).',
    standardReference: 'ISO 50001:2018 / ISO 50006'
  },
  {
    id: 'enb',
    acronym: 'EnB / SER',
    termFr: 'Situation Énergétique de Référence',
    termEn: 'Energy Baseline',
    category: 'Énergie ISO 50001',
    definition: 'Base quantitative servant d’élément de comparaison de la performance énergétique sur une période temporelle spécifiée, ajustée en fonction des facteurs pertinents.',
    standardReference: 'ISO 50001:2018 / ISO 50006'
  },
  {
    id: 'seu',
    acronym: 'SEU / UES',
    termFr: 'Usage Énergétique Significatif',
    termEn: 'Significant Energy Use',
    category: 'Énergie ISO 50001',
    definition: 'Usage de l’énergie représentant une part substantielle de la consommation totale ou offrant un potentiel considérable d’amélioration de la performance énergétique.',
    standardReference: 'ISO 50001:2018'
  },
  {
    id: 'opc-ua',
    acronym: 'OPC UA',
    termFr: 'Architecture Unifiée OPC',
    termEn: 'Open Platform Communications Unified Architecture',
    category: 'Industrie 4.0',
    definition: 'Protocole de communication machine-to-machine industriel indépendant de la plateforme, sécurisé et orienté services (SOA) pour l’interopérabilité des données OT/IT.',
    standardReference: 'IEC 62541'
  },
  {
    id: 'mqtt',
    acronym: 'MQTT',
    termFr: 'Transport Télémétrique de File de Messages',
    termEn: 'Message Queuing Telemetry Transport',
    category: 'Industrie 4.0',
    definition: 'Protocole de messagerie léger de type publication/abonnement (Publish/Subscribe), optimisé pour les réseaux à faible bande passante et les capteurs IIoT.',
    standardReference: 'OASIS Standard / ISO/IEC 20922'
  },
  {
    id: 'jumeau-numerique',
    acronym: 'DT',
    termFr: 'Jumeau Numérique Industriel',
    termEn: 'Digital Twin',
    category: 'Industrie 4.0',
    definition: 'Représentation virtuelle dynamique et synchronisée en temps réel d’un actif physique, intégrant données de capteurs, modèles multiphysiques et historiques d’intervention.',
    standardReference: 'ISO 23247'
  }
];
