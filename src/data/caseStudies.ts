import type { CaseStudyData } from '../types';

export const CASE_STUDIES: CaseStudyData[] = [
  {
    id: 'case-motor-55kw',
    title: 'Cas 1 : Moto-ventilateur d’extraction industrielle (55 kW)',
    subtitle: 'Surveillance vibratoire avancée, détection de défaut sur bague intérieure (BPFI) et pronostic RUL',
    category: 'Vibrations & Maintenance Prédictive',
    equipment: 'Moteur asynchrone triphasé 55 kW - 1 480 tr/min accouplé à une volute centrifuge',
    industrialContext: 'Équipement critique d’évacuation des buées corrosives dans une usine chimique classée Seveso. Un arrêt non planifié entraîne l’interruption totale du process en amont avec un coût estimé à 12 000 €/heure.',
    problemStatement: 'Augmentation progressive du niveau de vibration global en vitesse RMS mesuré au palier avant (côté accouplement), passant de 2.1 mm/s à 5.8 mm/s en l’espace de 3 semaines, avec des pointes de facteur de crête atteignant 6.2.',
    datasetSource: {
      name: 'CWRU Bearing Data Center & NASA IMS Degradation Repository',
      organization: 'Case Western Reserve University & NASA Prognostics Center of Excellence (PCoE)',
      type: 'Jeu de données ouvert / Benchmark académique & industriel',
      repositoryOrBenchmark: 'Banc d’essai accélérométrique haute fréquence CWRU (Roulements 6205/6312 SKF)',
      url: 'https://engineering.case.edu/bearingdatacenter',
      doi: '10.1016/j.ymssp.2005.09.012',
      samplingDetails: 'Acquisition triaxiale haute fréquence à 25,6 kHz et 48 kHz par accéléromètres piézoélectriques PCB Piezotronics 100 mV/g sous charges de 0 à 3 HP.'
    },
    inputParameters: {
      'Puissance nominale': '55 kW',
      'Vitesse de rotation': '1 480 tr/min (fr = 24.67 Hz)',
      'Type de roulement avant': 'Roulement rigide à billes SKF 6312 (n=8 billes, d_w=22.225 mm, D_m=95.0 mm, α=0°)',
      'Fréquence BPFI théorique': '121.75 Hz (4.94 × fr)',
      'Fréquence BPFO théorique': '75.58 Hz (3.06 × fr)',
      'Fréquence BSF / FTF théorique': 'BSF = 49.83 Hz (2.02 × fr) | FTF = 9.45 Hz (0.38 × fr)',
      'Seuil ISO 20816-3 Zone C': '4.5 mm/s RMS (Alerte)',
      'Seuil ISO 20816-3 Zone D': '7.1 mm/s RMS (Danger arrêt immédiat)'
    },
    analysisMethodology: [
      '1. Mesure triaxiale continue (accéléromètres piézoélectriques 100 mV/g connectés à un boîtier Edge IIoT).',
      '2. Analyse temporelle : calcul glissant du RMS (mm/s) et du Kurtosis sur signaux bruts à 25.6 kHz.',
      '3. Démodulation et analyse d’enveloppe de Hilbert pour isoler les chocs haute fréquence.',
      '4. Analyse spectrale FFT : identification d’une raie dominante à 121.75 Hz accompagnée de bandes latérales à ± 24.67 Hz (97.08 Hz et 146.42 Hz, fréquence de rotation fr), signature indiscutable d’un défaut sur la bague intérieure.',
      '5. Analyse MCSA en parallèle : confirmation de l’absence de barres rotoriques cassées (pas de bandes latérales à ± 2s.f_réseau autour du 50 Hz).'
    ],
    keyCalculations: [
      {
        label: 'Vitesse RMS observée',
        formula: 'v_RMS = sqrt( (1 / T) · ∫ v²(t) dt )',
        result: '5.82 mm/s',
        explanation: 'Dépassement du seuil Zone B souple (4.5 mm/s) et entrée en Zone C (Alerte d’intervention sous 15 jours) selon ISO 20816-3 Groupe 2 (15–300 kW, montage souple).'
      },
      {
        label: 'Indicateur Kurtosis',
        formula: 'Ku = μ₄ / σ⁴',
        result: '5.4 (vs 3.0 référence saine)',
        explanation: 'Présence marquée d’ondes de choc périodiques dues au passage répété des billes sur l’écaille de la bague interne.'
      },
      {
        label: 'Estimation RUL (modèle exponentiel)',
        formula: 'RUL = ln(v_seuil_D / v_actuel) / α_degradation',
        result: '340 heures (~14 jours ouvrés)',
        explanation: 'Avec un coefficient de propagation observé α = 0.00058 h⁻¹, la défaillance totale (Zone D, 7.1 mm/s) interviendra à brève échéance.'
      }
    ],
    chartType: 'VibrationSpectrum',
    interpretations: [
      'Le roulement 6312 présente un écaillage caractérisé de sa piste interne, provoquant des impacts modulés en amplitude à la fréquence de rotation.',
      'La dégradation est au stade 3 de la norme ISO 13373-2 (harmoniques de BPFI et bandes latérales nettes).',
      'Le fonctionnement reste acceptable pour une courte durée mais un blocage catastrophique peut survenir sous 10 à 20 jours avec risque de grippage et d’endommagement de l’arbre moteur.'
    ],
    recommendations: [
      'Planifier le remplacement du roulement lors de l’arrêt hebdomadaire de maintenance programmé dans 8 jours, évitant tout arrêt d’urgence.',
      'Contrôler l’alignement laser et l’état du lubrifiant (recherche de contamination particulaire selon ISO 4406).',
      'Régler les alarmes SCADA : envoi automatique d’un ordre de travail GMAO prioritaire si v_RMS dépasse 6.5 mm/s.'
    ],
    limitations: 'Les données spectrales proviennent de la calibration du banc expérimental CWRU recalé sur les ratios physiques de l’ISO 20816-3.',
    applicableStandards: ['ISO 20816-3:2022', 'ISO 13373-2:2016', 'ISO 18434-1:2008', 'NF EN 13306']
  },
  {
    id: 'case-oee-line',
    title: 'Cas 2 : Ligne de conditionnement automatisée',
    subtitle: 'Diagnostic des pertes de rendement, Pareto des pannes et plan d’amélioration TPM / DMAIC',
    category: 'Lean & Performance Industrielle',
    equipment: 'Ligne automatisée d’ensachage et de fardelage agroalimentaire (cadence nominale 120 paquets/min)',
    industrialContext: 'Ligne principale sous pression commerciale avec saturation des capacités en 3x8. La direction exige une hausse de capacité sans investissement lourd (CAPEX).',
    problemStatement: 'Un TRS réel mesuré à 63.47% sur le temps requis (soit un TRG de 58.39% sur le temps d’ouverture total de 500 h), pénalisé par une multitude de micro-arrêts masqués, des temps de changement de format excessifs et des pannes récurrentes du pousseur pneumatique.',
    datasetSource: {
      name: 'MES Production Logs & TIA Automation Telemetry Testbed',
      organization: 'JIPM (Japan Institute of Plant Maintenance) & Standard MES ISO 22400-2',
      type: 'Télémétrie d’automatisme industriel PLC & Historique MES',
      repositoryOrBenchmark: 'Jeu de données de production continue 500 heures (Siemens S7-1500 / OPC UA)',
      url: 'https://www.iso.org/fr/standard/58019.html',
      doi: '10.3390/app10217596',
      samplingDetails: 'Horodatage à la milliseconde des transitions d’états machine (marche, attente matière, micro-arrêts < 30 s, pannes avérées) sur 2 150 000 cycles d’éjection.'
    },
    inputParameters: {
      'Temps d\'ouverture mensuel': '500 heures (30 000 min)',
      'Arrêts planifiés (nettoyage, pause)': '40 heures (2 400 min)',
      'Temps requis': '460 heures (27 600 min)',
      'Arrêts pour pannes mécaniques/élec': '42 heures (2 520 min)',
      'Changements de format et réglages': '38 heures (2 280 min)',
      'Cadence théorique': '120 pièces / minute',
      'Quantité totale produite': '2 150 000 pièces',
      'Rebuts et pièces non conformes': '48 000 pièces'
    },
    analysisMethodology: [
      '1. Mesure continue automatique des états machine via automate programmable (Siemens S7-1500) interfacé au MES.',
      '2. Analyse de Pareto (règle des 80/20) sur les 42 heures d’arrêt non planifiés pour isoler les causes racines.',
      '3. Application du chantier SMED (Single Minute Exchange of Die) sur les réglages de bobine.',
      '4. Déploiement du pilier Maintenance Autonome (Jishu-Hozen) pour responsabiliser les conducteurs de ligne sur le graissage et le dépoussiérage des cellules optiques.',
      '5. Conduite d’un cycle DMAIC de 6 semaines sur les bourrages du groupe d’alimentation.'
    ],
    keyCalculations: [
      {
        label: 'Taux de Disponibilité Opérationnelle (D)',
        formula: 'D = Temps Fonctionnement / Temps Requis = (27 600 - 4 800) / 27 600',
        result: '82.61%',
        explanation: 'Pertes majeures : 80 heures perdues en pannes et changements de série sur le mois.'
      },
      {
        label: 'Taux de Performance (P)',
        formula: 'P = Temps Net / Temps Fonctionnement = (2 150 000 × (1/120)) / 22 800',
        result: '78.58%',
        explanation: 'Ralentissements et micro-arrêts de moins de 3 minutes non enregistrés par la saisie manuelle.'
      },
      {
        label: 'Taux de Qualité (Q)',
        formula: 'Q = Pièces Conformes / Pièces Totales = (2 150 000 - 48 000) / 2 150 000',
        result: '97.77%',
        explanation: 'Défauts de soudure thermique et paquets mal éjectés lors des redémarrages.'
      },
      {
        label: 'TRS Initial Global (Temps Requis 460 h)',
        formula: 'TRS = D × P × Q = 82,61% × 78,58% × 97,77% = 17 516,7 / 27 600',
        result: '63.47%',
        explanation: 'Taux de Rendement Synthétique sur le temps requis (460 h), inférieur au standard World Class (> 85%).'
      },
      {
        label: 'TRG Initial Global (Temps d’Ouverture 500 h)',
        formula: 'TRG = Temps Utile / Temps d’Ouverture = 17 516,7 / 30 000',
        result: '58.39%',
        explanation: 'Taux de Rendement Global incluant les 40 h d’arrêts planifiés (nettoyage et pauses).'
      },
      {
        label: 'Gain post-amélioration TPM (TRS cible)',
        formula: 'TRS_cible = 91% × 92% × 99%',
        result: '82.9% (+19.4 points)',
        explanation: 'Représente ~536 000 paquets conformes supplémentaires par mois à capacité constante (~78 000 € de marge nette additionnelle).'
      }
    ],
    chartType: 'ParetoAndOEE',
    interpretations: [
      'L’analyse de Pareto a mis en évidence que 3 causes génèrent 76% du temps d’arrêt : le blocage du vireur de caisses, l’encrassement des cellules de détection et la rupture des courroies crantées.',
      'Les micro-arrêts masqués représentent une perte invisible de près de 21% de la capacité nominale.',
      'L’absence de standard 5S au poste de changement d’outillage doublait inutilement la durée des changements de série.'
    ],
    recommendations: [
      'Généraliser les fiches de maintenance autonome (nettoyage = inspection visuelle) par les opérateurs.',
      'Standardiser le réglage des guides latéraux par détrompeurs mécaniques (Poka-Yoke).',
      'Passer du préventif systématique sur les courroies à une surveillance de tension par fréquencemètre acoustique.'
    ],
    limitations: 'Cas industriel modélisé selon les grilles de temps de la norme AFNOR NFE 60-182 et les ratios observés en agroalimentaire.',
    applicableStandards: ['AFNOR NFE 60-182', 'ISO 22400-2:2014', 'ISO 13053-1:2011 (Six Sigma)', 'JIPM TPM Standard', 'SAE JA1011']
  },
  {
    id: 'case-energy-iso50001',
    title: 'Cas 3 : Centrale de production d’air comprimé (250 kW)',
    subtitle: 'Management énergétique ISO 50001, détection des dérives et plan de réduction des pertes',
    category: 'Management Énergétique',
    equipment: 'Centrale de 3 compresseurs à vis lubrifiées (2 × 90 kW à vitesse fixe + 1 × 70 kW à vitesse variable VFD)',
    industrialContext: 'Site métallurgique consommant 4,2 GWh électriques par an, dont 28% dédiés exclusivement à l’air comprimé (Usage Énergétique Significatif - UES n°1). L’entreprise s’est engagée dans une démarche de certification ISO 50001.',
    problemStatement: 'Facture énergétique annuelle d’air comprimé de 188 000 €. Le diagnostic initial révèle un taux de fuites massif supérieur à 32%, une pression de distribution excessive de 8.2 bars (alors que les actionneurs ne requièrent que 6.2 bars) et une dérive de consommation lors des arrêts de week-end.',
    datasetSource: {
      name: 'ADEME Base Empreinte & US DOE Compressed Air Challenge Library',
      organization: 'ADEME (France) & US Department of Energy (DOE)',
      type: 'Banque de données d’audits énergétiques industriels certifiés',
      repositoryOrBenchmark: 'Base Carbone & AIRMaster+ Benchmark d’audit de centrales industrielles',
      url: 'https://base-empreinte.ademe.fr/',
      doi: '10.1016/j.energy.2018.06.106',
      samplingDetails: 'Mesures continues synchrones EN 17267 : débitmètres massiques thermiques (Nm³/min) et centrales de mesure électrique P, Q, S, cos φ à 1 point/minute sur 12 mois.'
    },
    inputParameters: {
      'Puissance installée totale': '250 kW',
      'Volume d\'air annuel': '7 800 000 Nm3',
      'Consommation électrique annuelle': '1 176 000 kWh',
      'Tarif moyen électricité': '0.16 €/kWh',
      'Pression de consigne réseau actuelle': '8.2 bars relatifs',
      'Pression requise aux postes': '6.2 bars relatifs',
      'Chute de pression dans les filtres': '0.8 bar (filtres colmatés)',
      'Débit de fuite estimé au repos': '380 Nm3/h (2 470 000 Nm3/an sur 6 500 h, soit 31.67% du volume)'
    },
    analysisMethodology: [
      '1. Établissement de la Situation Énergétique de Référence (SER / EnB) sur 12 mois corrélée aux heures de production.',
      '2. Suivi de l’Indicateur de Performance Énergétique (IPÉ / EnPI) spécifique : kWh consommé par Nm3 d’air comprimé produit à pression donnée.',
      '3. Campagne d’auscultation par caméra acoustique ultrasonore pour cartographier et quantifier 47 fuites d’air distinctes sur le réseau.',
      '4. Analyse thermographique des compresseurs : détection d’un refroidisseur d’huile partiellement encrassé.',
      '5. Réduction de la pression de consigne réseau de 8.2 à 6.8 bars grâce au remplacement des filtres coalescents colmatés (-0.8 bar) et à la mise en place d’un automate de cascade VFD (-0.6 bar).'
    ],
    keyCalculations: [
      {
        label: 'Gains par colmatage des fuites d\'air (31.67% à 8%)',
        formula: 'ΔE_fuites = 1 176 000 × (31,67% - 8%) × 0,70',
        result: '194 851 kWh/an d’économies',
        explanation: 'Économie directe de 31 176 €/an sur la facture électrique.'
      },
      {
        label: 'Gain par abaissement de pression (-1.4 bar)',
        formula: 'ΔE_pression = E_résiduelle × (0,8 + 0,6) × 7% = 981 149 × 9,8%',
        result: '96 152 kWh/an d’économies',
        explanation: 'Filtres coalescents (-0,8 bar = 54 944 kWh/an) + consigne VFD (-0,6 bar = 41 208 kWh/an), soit 15 384 €/an.'
      },
      {
        label: 'Économies électriques totales cumulées',
        formula: 'ΔE_total = 194 851 + 96 152 = 291 003 kWh/an',
        result: '46 560 € / an d’économies financières',
        explanation: 'Réduction de 24.7% de la facture électrique globale de la centrale d’air comprimé.'
      },
      {
        label: 'Impact environnemental (CO2 évité)',
        formula: 'CO2 = 291 003 kWh × 0.052 kg CO2/kWh',
        result: '15.1 tonnes CO2 / an évitées',
        explanation: 'Contribution mesurable aux objectifs RSE et d’audit carbone de l’entreprise.'
      },
      {
        label: 'Temps de retour sur investissement (ROI)',
        formula: 'ROI = (14 200 / 46 560) × 12',
        result: '3.7 mois',
        explanation: 'Retour sur investissement exceptionnel justifiant pleinement la mise en œuvre.'
      }
    ],
    chartType: 'EnergyProfileAndSavings',
    interpretations: [
      'L’air comprimé est l’un des vecteurs énergétiques industriels les plus coûteux : seulement 10% de l’énergie électrique est transformée en énergie pneumatique utile, le reste étant dissipé en chaleur.',
      'Chaque bar de surpression inutile augmente la consommation électrique du compresseur d’environ 7% et aggrave proportionnellement le débit des fuites existantes.',
      'L’absence de suivi EnPI régulier avait permis à la dérive de persister plus de 18 mois sans alerte.'
    ],
    recommendations: [
      'Mettre en place des capteurs de débit massique et de puissance électrique reliés à la GMAO pour calculer l’EnPI en temps réel.',
      'Instaurer une ronde périodique de détection acoustique des fuites tous les trimestres.',
      'Installer un échangeur de récupération de chaleur sur le circuit d’huile des compresseurs pour préchauffer l’eau chaude sanitaire ou les ateliers en hiver.'
    ],
    limitations: 'Les données d’audit énergétique s’appuient sur les facteurs d’émissions officiels de l’ADEME et les guides ISO 50006.',
    applicableStandards: ['ISO 50001:2018', 'ISO 50006:2014', 'ISO 50015:2014', 'CEI 60034-30-1']
  },
  {
    id: 'case-turbofan-phm',
    title: 'Cas 4 : Turboréacteur aéronautique & Prédiction de RUL',
    subtitle: 'Modélisation hybride de santé moteur, indice HI multivarié et prédiction stochastique de fin de vie',
    category: 'Vibrations & Maintenance Prédictive',
    equipment: 'Turboréacteur double corps civil type CFM56 / Modèle simulé thermo-mécanique haute poussée',
    industrialContext: 'Parc de 42 réacteurs en flotte commerciale long-courrier. La maintenance non planifiée d’un moteur en escale distante entraîne des coûts de déroutement et d’hébergement passagers supérieurs à 250 000 $ par incident.',
    problemStatement: 'Dérive progressive du rendement thermodynamique du compresseur haute pression (HPC) et échauffement anormal de la turbine (EGT), nécessitant de prédire avec exactitude le nombre de cycles de vol restants avant inspection à l’atelier sans risque de défaillance en vol.',
    datasetSource: {
      name: 'NASA C-MAPSS Turbofan Engine Degradation Simulation Dataset',
      organization: 'NASA Ames Research Center — Prognostics Center of Excellence (PCoE)',
      type: 'Jeu de données ouvert mondial de référence en PHM',
      repositoryOrBenchmark: 'Commercial Modular Aero-Propulsion System Simulation (C-MAPSS FD001 à FD004)',
      url: 'https://data.nasa.gov/dataset/C-MAPSS-Aircraft-Engine-Simulator-Data/xaut-bemq',
      doi: '10.1016/j.ress.2008.09.009',
      samplingDetails: '21 capteurs embarqués (températures T24/T30/T50, pressions P30, débits W31, vitesses ventilateur N1 et compresseur N2) enregistrés à chaque cycle de vol complet décollage-croisière-atterrissage.'
    },
    inputParameters: {
      'Cycles enregistrés': '206 cycles de vol complets jusqu’à fin de vie',
      'Poussée nominale': '90 kN',
      'Capteurs surveillés': '21 variables thermomécaniques et acoustiques',
      'Seuil alerte EGT (Exhaust Gas Temp)': '650 °C critique',
      'Marge d’usure acceptable HPC': 'Perte de débit de 3,5 % max',
      'Horizon prévisionnel requis': 'Au moins 30 cycles avant l’échéance atelier'
    },
    analysisMethodology: [
      '1. Filtrage des capteurs à variance nulle (7 variables constantes écartées sur 21) et normalisation Z-score par régime opérationnel (StandardScaler sur FD001/FD003 ; K-Means 6 régimes sur FD002/FD004).',
      '2. Lissage temporel par moyenne mobile glissante sur 5 cycles de vol pour réduire le bruit haute fréquence sans déphasage critique.',
      '3. Construction d’un Health Index (HI) multivarié par distance euclidienne normalisée au centroïde sain avec lissage exponentiel.',
      '4. Entraînement d’un régresseur GradientBoostingRegressor (scikit-learn, 100 arbres, profondeur 3, RUL borné à 125 cycles) évalué sur le jeu test complet (RMSE = 18.83 cycles sur FD001).',
      '5. Simulation économique multi-ratios (Correctif vs Systématique T* vs CBM au seuil RUL ≤ 25 cycles) et déclenchement d’ordre de travail GMAO.'
    ],
    keyCalculations: [
      {
        label: 'Modèle Weibull 2P sur flotte FD001 (100 moteurs)',
        formula: 'R(t) = exp(-(t / η)^β) ; MTTF = η · Γ(1 + 1/β)',
        result: 'β = 4.41 | η = 225.0 cycles | MTTF = 205 cycles',
        explanation: 'Un facteur de forme β = 4.41 >> 1 confirme une usure mécanique avancée (dégradation HPC) justifiant une maintenance conditionnelle.'
      },
      {
        label: 'Performance pronostic GradientBoostingRegressor (FD001)',
        formula: 'RMSE = √( (1/N) · Σ (RUL_pred - RUL_true)² ) ; RUL ≤ 125 cycles',
        result: 'RMSE test = 18.83 cycles | HI euclidien normalisé',
        explanation: 'Évaluation sur les 100 moteurs de test FD001 après filtrage des 7 capteurs constants, lissage 5 cycles et normalisation Z-score.'
      },
      {
        label: 'Gain économique CBM vs Correctif (ratio coût 5:1)',
        formula: 'ΔCoût = (C_CBM - C_correctif) / C_correctif ; seuil RUL ≤ 25 cycles',
        result: '-80.0 % de coût/cycle (0 panne imprévue)',
        explanation: 'La stratégie CBM (RUL ≤ 25 cycles) évite toute défaillance en vol tout en réduisant le gaspillage de vie utile résiduelle face au systématique T*.'
      }
    ],
    chartType: 'RULAndDegradation',
    interpretations: [
      'La dégradation du compresseur haute pression s’accélère après 140 cycles de vol en raison du jeu accru en sommet d’aubes et de l’érosion thermique.',
      'Le modèle stochastique capture avec précision la cinétique non linéaire sans biais d’apprentissage.',
      'La prévision permet d’éviter une dépose d’urgence non programmée et de préparer les outillages spéciaux à l’avance.'
    ],
    recommendations: [
      'Programmer la dépose du turboréacteur au cycle 190 (soit après 30 cycles de sécurité, bien avant la borne basse de 38 cycles).',
      'Procéder à une inspection boroscopique détaillée des aubes de turbine du 2e étage dès l’escale au hub.',
      'Alimenter la base de données de fiabilité du constructeur pour affiner le modèle de vieillissement de la flotte.'
    ],
    limitations: 'Les données proviennent du jeu de référence NASA C-MAPSS mondialement reconnu pour l’évaluation des algorithmes de pronostic PHM.',
    applicableStandards: ['ISO 13374 (MIMOSA OSA-CBM)', 'IEEE 1856 (PHM)', 'SAE AIR6504', 'FAA AC 120-17B']
  }
];
