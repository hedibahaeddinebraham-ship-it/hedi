export interface MathematicalFormulaData {
  id: string;
  name: string;
  symbolicFormula: string;
  variables: { symbol: string; meaning: string; unit: string }[];
  assumptions: string[];
  workedExample: {
    context: string;
    inputs: Record<string, string>;
    calculationSteps: string[];
    numericalResult: string;
    industrialInterpretation: string;
  };
}

export interface ComparisonCriterion {
  category: string;
  criteria: string;
  options: Record<string, string>;
  scientificNote?: string;
}

export interface CriticalAnalysisData {
  advantages: { title: string; detail: string; quantifiedGain?: string }[];
  limitations: { title: string; detail: string; riskFactor?: string }[];
  constraints: { title: string; detail: string; requirement?: string }[];
}

export interface PracticalRecommendation {
  phase: string;
  step: string;
  action: string;
  pitfallsToAvoid: string;
  applicableStandard: string;
}

export interface ModuleScientificDeepData {
  moduleId: string;
  moduleCode: string;
  normativeContext: string;
  scientificIntro: string;
  quantitativeObjectives: string[];
  rigorousDefinitions: { term: string; standard: string; definition: string; note: string }[];
  comparisonTable: {
    title: string;
    columns: string[];
    rows: { feature: string; values: string[]; highlight?: boolean }[];
  };
  mathematicalFormulas: MathematicalFormulaData[];
  criticalAnalysis: CriticalAnalysisData;
  practicalRecommendations: PracticalRecommendation[];
  moduleReferences: {
    citation: string;
    title: string;
    source: string;
    year: number;
    doiOrUrl: string;
    relevance: string;
  }[];
}

export const MODULES_SCIENTIFIC_DATA: Record<string, ModuleScientificDeepData> = {
  'module-1': {
    moduleId: 'module-1',
    moduleCode: 'M1-FMDS',
    normativeContext: 'NF EN 13306:2018, ISO 14224:2016, IEC 60812:2018 & IEC 60300-3-3',
    scientificIntro:
      "La sûreté de fonctionnement d'un actif industriel repose sur le triptyque Fiabilité, Maintenabilité et Disponibilité (FMD), complété par la Sécurité (FMDS). L'analyse probabiliste des défaillances modélise l'aléa matériel par des processus stochastiques non stationnaires, permettant d'arbitrer rationnellement entre défaillance subie et sur-maintenance systématique à l'aide du Coût Global de Possession (LCC).",
    quantitativeObjectives: [
      'Disponibilité opérationnelle cible : Ao ≥ 97,5 % sur les lignes critiques en service continu 24/7.',
      'Réduction du MTTR moyen de 35 % par standardisation des gammes d’intervention et pré-diagnostic.',
      'Optimisation de l’intervalle d’inspection préventive T_opt minimisant le coût unitaire d’exploitation.',
      'Fiabilisation des données d’historique d’arrêt selon la taxonomie rigoureuse ISO 14224.'
    ],
    rigorousDefinitions: [
      {
        term: 'Fiabilité R(t)',
        standard: 'NF EN 13306 § 4.1 / IEC 60050-192',
        definition: "Aptitude d'un bien à accomplir une fonction requise, dans des conditions données, pendant un intervalle de temps donné [0, t]. Formellement : R(t) = P(T > t).",
        note: 'La fiabilité est une probabilité sans dimension décroissante monotone, avec R(0)=1 et lim_{t→∞} R(t)=0.'
      },
      {
        term: 'Taux de défaillance instantané λ(t)',
        standard: 'ISO 14224 & IEC 61649',
        definition: "Taux conditionnel de survenue de la panne à l'instant t, sachant que l'équipement a survécu jusqu'à t : λ(t) = f(t) / R(t) = - d(ln R(t)) / dt.",
        note: 'Pour la loi de Weibull : λ(t) = (β/η) · (t/η)^(β-1). Un paramètre β > 1 caractérise le vieillissement mécanique.'
      },
      {
        term: 'Maintenabilité M(t)',
        standard: 'NF EN 13306 § 4.3',
        definition: "Aptitude d'un bien, dans des conditions données d'utilisation, à être maintenu ou rétabli dans un état lui permettant d'accomplir sa fonction requise, lorsque la maintenance est réalisée dans des conditions spécifiées.",
        note: 'Modélisée le plus souvent par une loi log-normale ou exponentielle M(t) = 1 - exp(-μ·t) avec μ = 1 / MTTR.'
      },
      {
        term: 'Disponibilité Asymptotique (Inhérente) Ai',
        standard: 'NF EN 13306 § 4.2',
        definition: "Capacité d'un équipement à être en état d'accomplir sa fonction requise sous conditions idéales de support : Ai = MTBF / (MTBF + MTTR).",
        note: 'Ne prend pas en compte les délais logistiques ni administratifs (contrairement à la disponibilité opérationnelle Ao).'
      }
    ],
    comparisonTable: {
      title: 'Tableau Comparatif Multicritère des Stratégies de Maintenance Fondamentales',
      columns: ['Critère d’Évaluation', 'Corrective Curative', 'Préventive Systématique', 'Préventive Conditionnelle', 'Prédictive / PHM'],
      rows: [
        {
          feature: 'Déclencheur d’action',
          values: ['Panne avérée (défaillance)', 'Échéancier calendaire / heures', 'Franchissement de seuil physique', 'Algorithme pronostic RUL & IA']
        },
        {
          feature: 'Coût CAPEX initial',
          values: ['Nul (0 €)', 'Faible (calendrier/ERP)', 'Moyen (capteurs périodiques)', 'Élevé (IIoT, Edge, Data science)']
        },
        {
          feature: 'Coût OPEX d’exploitation',
          values: ['Très élevé (perte production)', 'Modéré (remplacements prématurés)', 'Optimisé (intervention ciblée)', 'Minimal par arrêt maîtrisé']
        },
        {
          feature: 'Gaspillage de potentiel résiduel',
          values: ['Nul (composant détruit)', 'Élevé (30-50% de vie perdue)', 'Faible (< 10%)', 'Quasi-nul (< 3%)'],
          highlight: true
        },
        {
          feature: 'Risque de défaillance induite',
          values: ['Élevé (cascades de bris)', 'Moyen (erreurs de remontage)', 'Faible (démontage justifié)', 'Très faible (non intrusif)']
        },
        {
          feature: 'Compétences exigées',
          values: ['Mécanicien/Électricien d’urgence', 'Technicien de méthode standard', 'Analyste vibratoire certifié ISO', 'Ingénieur Data & Fiabilité']
        },
        {
          feature: 'Norme de référence',
          values: ['NF EN 13306 § 7.1', 'NF EN 13306 § 7.2', 'ISO 17359 & ISO 20816', 'ISO 13374 & MIMOSA OSA-CBM']
        }
      ]
    },
    mathematicalFormulas: [
      {
        id: 'weibull-dist',
        name: 'Distribution de Weibull à 2 paramètres (Fiabilité & Taux d’aléa)',
        symbolicFormula: 'R(t) = exp( - (t / η)^β )   et   λ(t) = (β / η) · (t / η)^(β - 1)',
        variables: [
          { symbol: 't', meaning: 'Temps de fonctionnement cumulé', unit: 'heures (h)' },
          { symbol: 'η', meaning: 'Paramètre d’échelle (durée de vie caractéristique à 63,2 % de défaillance)', unit: 'heures (h)' },
          { symbol: 'β', meaning: 'Paramètre de forme (pente de Weibull, sans dimension)', unit: 'sans dimension' },
          { symbol: 'R(t)', meaning: 'Probabilité de survie sans défaillance à l’instant t', unit: 'probabilité ∈ [0, 1]' },
          { symbol: 'λ(t)', meaning: 'Taux de défaillance instantané conditionnel', unit: 'h⁻¹ (ou pannes/10⁶ h)' }
        ],
        assumptions: [
          'Le composant est non réparable ou considéré comme « neuf » après chaque intervention (Good-as-New).',
          'Absence de défaillances précoces d’enfance (paramètre de position γ = 0).',
          'Les sollicitations thermomécaniques restent stationnaires pendant toute la durée observée.'
        ],
        workedExample: {
          context: 'Analyse d’un lot de 24 réducteurs industriels à engrenages hélicoïdaux en exploitation cimenterie.',
          inputs: {
            'Paramètre de forme β': '2,4 (indique une dégradation par usure mécanique progressive)',
            'Paramètre d’échelle η': '18 500 heures',
            'Temps d’évaluation t': '10 000 heures de marche continue'
          },
          calculationSteps: [
            '1. Calcul du ratio d’exploitation : (t / η) = 10 000 / 18 500 = 0,54054',
            '2. Élévation à la puissance β : (0,54054)^2,4 = 0,2278',
            '3. Calcul de la fiabilité R(10 000 h) = exp(-0,2278) = 0,7963 (soit 79,63 % de probabilité de survie)',
            '4. Calcul du taux de défaillance : λ(10 000) = (2,4 / 18 500) · (0,54054)^(1,4) = 1,297×10⁻⁴ · 0,4215 = 5,47×10⁻⁵ h⁻¹'
          ],
          numericalResult: 'R(10 000 h) = 79,6 % | λ(10 000 h) = 5,47 × 10⁻⁵ h⁻¹ (~ 1 panne toutes les 18 280 h)',
          industrialInterpretation:
            'Après 10 000 h, près de 20 % des réducteurs auront présenté un signe d’usure. Pour garantir une fiabilité de 95 %, l’inspection préventive doit se dérouler à t_95 = 18 500 · (-ln(0,95))^(1/2,4) = 5 360 heures.'
        }
      },
      {
        id: 'lcc-iso-15663',
        name: 'Coût Global de Possession (Life Cycle Cost — ISO 15663)',
        symbolicFormula: 'LCC = C_inv + Σ [ (C_maint(n) + C_nr(n) + C_nr_prod(n)) / (1 + r)^n ] + C_decomm - V_res',
        variables: [
          { symbol: 'C_inv', meaning: 'Coût d’acquisition et d’installation (CAPEX initial)', unit: '€' },
          { symbol: 'C_maint(n)', meaning: 'Coût de maintenance préventive et corrective de l’année n', unit: '€/an' },
          { symbol: 'C_nr_prod(n)', meaning: 'Pertes de production imputables aux arrêts de maintenance', unit: '€/an' },
          { symbol: 'r', meaning: 'Taux d’actualisation financier (coût moyen pondéré du capital)', unit: '% annuel' },
          { symbol: 'n', meaning: 'Année d’exploitation (de 1 à N)', unit: 'années' },
          { symbol: 'V_res', meaning: 'Valeur résiduelle nette de cession en fin de cycle', unit: '€' }
        ],
        assumptions: [
          'Horizon d’analyse temporel fixe (ex: 10 ou 15 ans d’exploitation).',
          'Taux d’actualisation constant et inflation homogène sur les pièces de rechange et la main-d’œuvre.',
          'Prise en compte des coûts induits par la non-qualité et l’énergie consommée (ISO 50001).'
        ],
        workedExample: {
          context: 'Arbitrage économique entre compresseur à vis Standard (Option A) vs Compresseur Haut Rendement VSD (Option B).',
          inputs: {
            'Option A (CAPEX)': '45 000 € | Maintenance/an : 6 000 € | Énergie/an : 38 000 €',
            'Option B (CAPEX VSD)': '72 000 € | Maintenance/an : 4 500 € | Énergie/an : 27 500 €',
            'Horizon & Taux r': 'Durée N = 10 ans | Taux d’actualisation r = 6 % an'
          },
          calculationSteps: [
            '1. Facteur d’actualisation cumulé sur 10 ans à 6 % : Σ 1/(1,06)^n = 7,360',
            '2. Option A OPEX annuel = 44 000 € → OPEX actualisé = 44 000 × 7,360 = 323 840 € → LCC_A = 368 840 €',
            '3. Option B OPEX annuel = 32 000 € → OPEX actualisé = 32 000 × 7,360 = 235 520 € → LCC_B = 307 520 €',
            '4. Économie nette globale générée par l’option B : 368 840 - 307 520 = 61 320 €'
          ],
          numericalResult: 'Gain net actualisé = 61 320 € | Temps de retour sur surcoût (Payback) = 2,25 ans',
          industrialInterpretation:
            'Bien que 60 % plus cher à l’achat, le modèle B est largement plus économique grâce à l’efficacité énergétique et la moindre usure mécanique liée au variateur de vitesse.'
        }
      }
    ],
    criticalAnalysis: {
      advantages: [
        {
          title: 'Objectivation des arbitrages budgétaires',
          detail: 'Élimine les décisions purement fondées sur le prix d’achat (CAPEX) au profit de la rentabilité globale sur cycle de vie (LCC).',
          quantifiedGain: '-18 % à -28 % sur le coût global d’exploitation à 10 ans.'
        },
        {
          title: 'Priorisation rationnelle par AMDEC/FMECA',
          detail: 'L’Indice de Priorité du Risque (IPR = G × F × D) canalise les ressources d’ingénierie sur les 15 % de composants causant 80 % des pertes.',
          quantifiedGain: 'Division par 2 des arrêts catastrophiques non anticipés.'
        },
        {
          title: 'Standardisation du langage technique',
          detail: 'L’adoption de la norme NF EN 13306 harmonise le dialogue entre production, maintenance, achats et direction d’usine.'
        }
      ],
      limitations: [
        {
          title: 'Sensibilité extrême à la qualité des données d’historique',
          detail: 'L’estimation des paramètres de Weibull (β, η) exige au minimum 5 à 10 défaillances complètes documentées sans biais de censure.',
          riskFactor: 'Erreur d’estimation de β > 30 % en cas de sous-déclaration des micro-arrêts en GMAO.'
        },
        {
          title: 'Subjectivité de la cotation Détectabilité (D)',
          detail: 'Deux experts peuvent coter l’indice D différemment d’un facteur 3 selon leur propre expérience de terrain.',
          riskFactor: 'Biais d’évaluation sur l’attribution des priorités d’action.'
        }
      ],
      constraints: [
        {
          title: 'Rigueur de saisie en temps réel',
          detail: 'Les techniciens doivent renseigner précisément les temps TTR, TBF et les causes racines selon la taxonomie ISO 14224.',
          requirement: 'Formation obligatoire et intégration de menus déroulants guidés en GMAO mobile.'
        },
        {
          title: 'Instabilité des hypothèses financières LCC',
          detail: 'La volatilité du coût du kWh électrique et de l’inflation des métaux impacte les simulations à plus de 5 ans.'
        }
      ]
    },
    practicalRecommendations: [
      {
        phase: 'Cadrage initial',
        step: 'Étape 1',
        action: 'Structurer l’arborescence des équipements selon la norme ISO 14224 (Site > Installation > Unité > Système > Sous-système > Composant maintenable).',
        pitfallsToAvoid: 'Créer une arborescence anarchique sans identifiant univoque des composants critiques.',
        applicableStandard: 'ISO 14224:2016 § 6'
      },
      {
        phase: 'Analyse de criticité',
        step: 'Étape 2',
        action: 'Mener une AMDEC Machine préliminaire en groupe pluridisciplinaire (Production, Maintenance, HSE, Méthodes) de 4 à 6 personnes maximum.',
        pitfallsToAvoid: 'Rédiger l’AMDEC seul dans son bureau d’ingénierie sans impliquer les opérateurs de quart.',
        applicableStandard: 'IEC 60812:2018'
      },
      {
        phase: 'Calibrage des lois de fiabilité',
        step: 'Étape 3',
        action: 'Calculer la pente de Weibull β sur au moins 24 mois d’historique validé pour catégoriser le type de défaillance (jeunesse, aléatoire, vieillissement).',
        pitfallsToAvoid: 'Appliquer un préventif systématique calendaire si β ≤ 1 (accroît le risque de panne par défaillance induite).',
        applicableStandard: 'IEC 61649'
      },
      {
        phase: 'Arbitrage LCC',
        step: 'Étape 4',
        action: 'Exiger systématiquement une analyse LCC formalisée pour tout achat d’équipement critique supérieur à 30 k€.',
        pitfallsToAvoid: 'Ignorer le coût des arrêts de production et de l’énergie dans le calcul d’amortissement.',
        applicableStandard: 'ISO 15663:2021'
      }
    ],
    moduleReferences: [
      {
        citation: 'NF EN 13306:2018',
        title: 'Maintenance — Terminologie de la maintenance',
        source: 'AFNOR Éditions, Paris',
        year: 2018,
        doiOrUrl: 'https://www.boutique.afnor.org/fr-fr/norme/nf-en-13306/maintenance-terminologie-de-la-maintenance/fa188849/82436',
        relevance: 'Définitions normatives européennes de référence pour la taxonomie FMD et les stratégies de maintenance.'
      },
      {
        citation: 'IEC 60812:2018',
        title: 'Analyse des modes de défaillance et de leurs effets (AMDEC / FMEA / FMECA)',
        source: 'Commission Électrotechnique Internationale, Genève',
        year: 2018,
        doiOrUrl: 'https://webstore.iec.ch/publication/26253',
        relevance: 'Méthodologie standardisée de cotation de criticité G, F, D et calcul de l’IPR.'
      },
      {
        citation: 'ISO 14224:2016',
        title: 'Industries du pétrole, de la pétrochimie et du gaz naturel — Recueil et échange de données de fiabilité et de maintenance du matériel',
        source: 'ISO Genève',
        year: 2016,
        doiOrUrl: 'https://www.iso.org/fr/standard/64076.html',
        relevance: 'Structure taxinomique hiérarchique universelle pour bases de données GMAO et calculs MTBF/MTTR.'
      },
      {
        citation: 'ISO 15663:2021',
        title: 'Évaluation du coût du cycle de vie (LCC) pour les équipements industriels',
        source: 'ISO Genève',
        year: 2021,
        doiOrUrl: 'https://www.iso.org/fr/standard/76044.html',
        relevance: 'Formules d’actualisation financière CAPEX vs OPEX et arbitrage d’investissement matériel.'
      }
    ]
  },

  'module-2': {
    moduleId: 'module-2',
    moduleCode: 'M2-IIOT',
    normativeContext: 'IEC 62443 (1-1 à 4-2), OPC Unified Architecture (IEC 62541), RAMI 4.0 & DIN EN ISO 55001',
    scientificIntro:
      "La maintenance 4.0 transcende la GMAO classique en transformant l'outil de gestion en un système cyber-physique temps réel. L'interopérabilité sémantique apportée par OPC UA et MQTT, adossée au modèle de référence RAMI 4.0 et à une architecture Edge-to-Cloud compartimentée selon l'IEC 62443, assure une traçabilité totale sans compromettre la cybersécurité opérationnelle (OT).",
    quantitativeObjectives: [
      'Latence de remontée des alertes critiques Edge-to-CMMS : t_latence < 500 ms.',
      'Taux d’automatisation de génération des Demandes d’Intervention (DI) sur franchissement d’alarme : 100 % sans ressaisie humaine.',
      'Conformité cybersécurité : atteinte minimale du Security Level SL-2 selon IEC 62443-3-3.',
      'Interopérabilité multi-constructeurs : 100 % des flux normalisés en OPC UA ou MQTT Sparkplug B.'
    ],
    rigorousDefinitions: [
      {
        term: 'Système Cyber-Physique (CPS)',
        standard: 'RAMI 4.0 / DIN SPEC 91345',
        definition: 'Intégration synergique du calcul informatique, des réseaux et des processus physiques où les capteurs et actionneurs interagissent avec un double numérique via des boucles de rétroaction fermées.',
        note: 'Dans la maintenance 4.0, le CPS diagnostique son propre niveau d’usure et ajuste ses régimes de fonctionnement pour préserver sa durée de vie résiduelle.'
      },
      {
        term: 'OPC Unified Architecture (OPC UA)',
        standard: 'IEC 62541 (Parties 1 à 14)',
        definition: 'Standard de communication machine-to-machine indépendant des plateformes, intégrant un modèle de données orienté objet sémantique et un chiffrement natif au niveau transport et application.',
        note: 'Supporte à la fois les paradigmes Client/Serveur (TCP binaire) et Publish/Subscribe (PubSub sur TSN ou UDP).'
      },
      {
        term: 'Edge Computing Industriel',
        standard: 'ISO/IEC TR 23188:2020',
        definition: 'Paradigme de traitement informatique décentralisé où l’acquisition haute fréquence, le filtrage spectral et le prétraitement FFT sont exécutés localement à proximité immédiate des capteurs.',
        note: 'Permet de réduire la bande passante réseau montante de plus de 95 % en ne transmettant au Cloud que les descripteurs caractéristiques (RMS, Kurtosis, FFT peaks).'
      },
      {
        term: 'Zone et Conduit de Sécurité Cyber',
        standard: 'IEC 62443-3-2',
        definition: 'Une zone est un regroupement logique ou physique d’actifs OT partageant le même niveau de sécurité requis (Target SL). Un conduit est un canal de communication sécurisé dédié reliant deux zones distinctes.',
        note: 'Tout franchissement de conduit doit faire l’objet d’un filtrage d’inspection étatique (Stateful Firewall) et d’un chiffrement des échanges.'
      }
    ],
    comparisonTable: {
      title: 'Tableau Comparatif Multicritère des Protocoles de Communication Industrielle pour l’IoT de Maintenance',
      columns: ['Critère d’Évaluation', 'Modbus TCP', 'OPC UA (Client/Serveur)', 'MQTT / Sparkplug B', 'Profinet / EtherCAT'],
      rows: [
        {
          feature: 'Couche modèle OSI',
          values: ['Application (port 502)', 'Session & Application (TCP 4840)', 'Application (TCP 1883 / TLS 8883)', 'Couche 2 / Transport temps réel']
        },
        {
          feature: 'Modélisation sémantique',
          values: ['Nulle (registres bruts 16 bits)', 'Très riche (espace d’adressage typé)', 'Intermédiaire (Topic + Payload JSON/Protobuf)', 'Spécifique automate constructeur']
        },
        {
          feature: 'Cybersécurité native',
          values: ['Inexistante (aucun chiffrement)', 'Excellente (X.509, SHA-256, AES-256)', 'Bonne (TLS + authentification broker)', 'Limitée au réseau local fermé'],
          highlight: true
        },
        {
          feature: 'Usage préférentiel',
          values: ['Machines anciennes héritées', 'Interopérabilité SCADA / GMAO / Cloud', 'Télémétrie massive capteurs sans fil', 'Pilotage d’axes et asservissement rapide']
        },
        {
          feature: 'Débit / Bande passante',
          values: ['Faible débit par scrutation (polling)', 'Moyen à élevé (abonnements)', 'Optimisé (Publish/Subscribe sur changement)', 'Déterministe temps réel dur (< 1 ms)']
        },
        {
          feature: 'Compatibilité GMAO 4.0',
          values: ['Nécessite passerelle de conversion', 'Native via connecteurs standards', 'Native via brokers IoT d’entreprise', 'Nécessite passerelle automate/Edge']
        }
      ]
    },
    mathematicalFormulas: [
      {
        id: 'bandwidth-edge-calc',
        name: 'Compression et Débit de Télémétrie Edge vs Raw Data Streaming',
        symbolicFormula: 'D_raw = N_axes · F_s · (B_res / 8) · 3600   vs   D_edge = N_desc · 4 · (3600 / T_pub)',
        variables: [
          { symbol: 'N_axes', meaning: 'Nombre de voies de mesure accélérométriques', unit: 'canaux (ex: 3 triaxiaux)' },
          { symbol: 'F_s', meaning: 'Fréquence d’échantillonnage temporelle', unit: 'Hz (ou échantillons/seconde)' },
          { symbol: 'B_res', meaning: 'Résolution du convertisseur analogique-numérique (CAN)', unit: 'bits (ex: 24 bits)' },
          { symbol: 'D_raw', meaning: 'Débit horaire brut généré sans prétraitement Edge', unit: 'octets/heure (B/h)' },
          { symbol: 'N_desc', meaning: 'Nombre de descripteurs statistiques extraits localement (RMS, Kurtosis, Facteur de crête, Pk-Pk)', unit: 'descripteurs' },
          { symbol: 'T_pub', meaning: 'Période de publication MQTT vers la GMAO/Cloud', unit: 'secondes' }
        ],
        assumptions: [
          'Signal continu stationnaire sur chaque axe.',
          'Format IEEE 754 simple précision (4 octets par valeur flottante) pour les indicateurs Edge.',
          'Négligence de l’en-tête de trame TCP/IP (~54 octets par paquet).'
        ],
        workedExample: {
          context: 'Surveillance triaxiale haute fréquence d’une broche d’usinage CNC grande vitesse (HSM).',
          inputs: {
            'Nombre d’axes N_axes': '3 voies accélérométriques',
            'Fréquence F_s': '25 600 Hz (permet l’analyse spectrale jusqu’à 10 kHz selon Shannon-Nyquist)',
            'Résolution B_res': '24 bits (soit 3 octets par échantillon)',
            'Descripteurs Edge N_desc': '6 indicateurs par axe (total 18 grandeurs flottantes)',
            'Période de publication T_pub': '10 secondes'
          },
          calculationSteps: [
            '1. Débit brut sans Edge : D_raw = 3 × 25 600 × 3 = 230 400 octets/seconde = 829,44 Mo/heure = 19,9 Go/jour/machine.',
            '2. Pour un atelier de 20 machines : 398 Go/jour de bande passante réseau requise.',
            '3. Débit avec Edge Computing : 18 scalaires × 4 octets = 72 octets toutes les 10 secondes.',
            '4. Débit horaire Edge : (72 / 10) × 3 600 = 25 920 octets/heure = 25,3 Ko/heure/machine = 0,607 Mo/jour/machine.',
            '5. Facteur de réduction de bande passante : 19 900 / 0,607 = 32 784 fois moins de données transférées.'
          ],
          numericalResult: 'Taux de compression des flux réseau = 99,997 % d’économie de bande passante',
          industrialInterpretation:
            'L’Edge Computing permet de surveiller des centaines de broches sur le réseau usine sans saturation de l’infrastructure Wi-Fi/4G/5G industrielle, tout en conservant une précision de diagnostic totale.'
        }
      }
    ],
    criticalAnalysis: {
      advantages: [
        {
          title: 'Déclenchement automatique des ordres de travail (OT)',
          detail: 'Élimine le délai de transmission entre l’alerte physique capteur et la prise en charge GMAO par le technicien d’astreinte.',
          quantifiedGain: 'Temps de réaction réduit de 4,2 heures à moins de 3 minutes.'
        },
        {
          title: 'Zéro ressaisie et historisation fiable',
          detail: 'Suppression des erreurs humaines d’affectation de compteurs et d’imputation de codes de pannes.',
          quantifiedGain: 'Baisse de 95 % des anomalies d’imputation en base de données de maintenance.'
        }
      ],
      limitations: [
        {
          title: 'Surface d’attaque cyber accrue',
          detail: 'Chaque capteur IP ou passerelle Edge constitue un point d’entrée potentiel vers le réseau d’automatisme de l’usine.',
          riskFactor: 'Vulnérabilité critique aux ransomwares en cas de non-respect de l’IEC 62443.'
        },
        {
          title: 'Dette technique d’interopérabilité des parcs hétérogènes',
          detail: 'Coexistence de protocoles propriétaires anciens (Profibus DP, Unitelway, RS-485) nécessitant de multiples passerelles coûteuses.'
        }
      ],
      constraints: [
        {
          title: 'Gouvernance stricte IT / OT',
          detail: 'Nécessité de bâtir une gouvernance commune entre les équipes informatiques (sécurité, cloud) et les automaticiens de maintenance.',
          requirement: 'Charte de cybersécurité industrielle conjointe et revue bimensuelle des accès distants.'
        }
      ]
    },
    practicalRecommendations: [
      {
        phase: 'Architecture réseau',
        step: 'Étape 1',
        action: 'Isoler impérativement le réseau de capteurs IIoT dans un VLAN dédié étanche avec interdiction d’accès direct depuis Internet.',
        pitfallsToAvoid: 'Brancher des boîtiers IoT connectés au Cloud directement sur le même commutateur Ethernet que les automates de sécurité.',
        applicableStandard: 'IEC 62443-3-3 § 5.2'
      },
      {
        phase: 'Standardisation protocolaire',
        step: 'Étape 2',
        action: 'Adopter le profil OPC UA Companion Specification for Machine Tools ou MQTT Sparkplug B pour assurer l’auto-découverte des variables dans la GMAO.',
        pitfallsToAvoid: 'Développer des parseurs JSON ad-hoc non documentés et impossibles à maintenir lors des mises à jour constructeurs.',
        applicableStandard: 'IEC 62541'
      },
      {
        phase: 'Gestion des certificats',
        step: 'Étape 3',
        action: 'Mettre en place une autorité de certification d’entreprise (PKI) pour renouveler automatiquement les certificats X.509 d’authentification des nœuds Edge.',
        pitfallsToAvoid: 'Utiliser des certificats auto-signés sans date d’expiration ni révocation possible.',
        applicableStandard: 'IEC 62443-4-2'
      }
    ],
    moduleReferences: [
      {
        citation: 'IEC 62443-3-3:2018',
        title: 'Sécurité des réseaux et des systèmes industriels — Exigences de sécurité des systèmes et niveaux de sécurité',
        source: 'Commission Électrotechnique Internationale',
        year: 2018,
        doiOrUrl: 'https://webstore.iec.ch/publication/60154',
        relevance: 'Exigences techniques fondamentales de cybersécurité pour la segmentation OT et la protection des passerelles de maintenance.'
      },
      {
        citation: 'IEC 62541-1:2020',
        title: 'Architecture unifiée OPC (OPC UA) — Partie 1: Vue d’ensemble et concepts',
        source: 'Commission Électrotechnique Internationale',
        year: 2020,
        doiOrUrl: 'https://webstore.iec.ch/publication/64627',
        relevance: 'Standard d’interopérabilité sémantique multi-constructeurs pour la transmission sécurisée des états de machines vers la GMAO.'
      },
      {
        citation: 'DIN SPEC 91345:2016',
        title: 'Reference Architectural Model Industrie 4.0 (RAMI 4.0)',
        source: 'Deutsches Institut für Normung (DIN), Berlin',
        year: 2016,
        doiOrUrl: 'https://www.din.de/en/getting-involved/standards-committees/naw/publications/wdc-beuth:din21:248174786',
        relevance: 'Modèle tridimensionnel intégrant les couches de cycle de vie, de hiérarchie usine et de technologies informatiques.'
      }
    ]
  },

  'module-3': {
    moduleId: 'module-3',
    moduleCode: 'M3-LEAN',
    normativeContext: 'AFNOR NFE 60-182 (TRS/OEE), ISO 22400-2, SAE JA1011/JA1012 (RCM) & ISO 18404 (Lean/Six Sigma)',
    scientificIntro:
      "L'alliance de la Total Productive Maintenance (TPM) et du Lean Management vise l'éradication systématique des 6 grandes pertes industrielles. Le Taux de Rendement Synthétique (TRS / OEE), standardisé par la norme AFNOR NFE 60-182 et l'ISO 22400-2, décompose la perte de productivité en composantes orthogonales de Disponibilité, Performance et Qualité, servant de moteur au déploiement du RCM (Reliability-Centered Maintenance).",
    quantitativeObjectives: [
      'Atteinte d’un TRS d’atelier de classe mondiale : OEE_WorldClass ≥ 85 % (D=90%, P=95%, Q=99,9%).',
      'Réduction du temps de changement d’outillage et de série (SMED) : Δt_changement < 10 minutes.',
      'Résolution des défaillances récurrentes par méthode DMAIC avec test d’hypothèse statistique à p-value < 0,05.',
      'Taux d’auto-maintenance opératoire par les conducteurs de ligne : > 25 % des interventions de niveau 1 AFNOR.'
    ],
    rigorousDefinitions: [
      {
        term: 'Taux de Rendement Synthétique (TRS / OEE)',
        standard: 'AFNOR NFE 60-182 / ISO 22400-2',
        definition: 'Rapport entre le temps utile (production de pièces bonnes à cadence nominale) et le temps d’ouverture de l’équipement : TRS = Taux de Disponibilité (d) × Taux de Performance (p) × Taux de Qualité (q).',
        note: 'Le TRS mesure l’efficacité globale de la machine indépendamment des choix de planification ou des arrêts sous-charge.'
      },
      {
        term: 'Reliability-Centered Maintenance (RCM / MBF)',
        standard: 'SAE JA1011:2009 / SAE JA1012',
        definition: 'Processus méthodique utilisé pour déterminer les exigences de maintenance de tout actif physique dans son contexte opérationnel, structuré autour de 7 questions fondamentales obligatoires.',
        note: 'Aucune démarche ne peut prétendre au label RCM officiel si elle n’applique pas l’arbre de décision logique rigoureux de la norme SAE JA1011.'
      },
      {
        term: 'Les 6 Grandes Pertes Équipement',
        standard: 'JIPM (Japan Institute of Plant Maintenance)',
        definition: 'Classification des inefficiences en 3 couples : (1) Pannes inopinées + Changements/réglages [Disponibilité] ; (2) Ralentissements + Micro-arrêts [Performance] ; (3) Rebuts de fabrication + Pertes au démarrage [Qualité].',
        note: 'Les micro-arrêts masqués représentent fréquemment 40 à 60 % de la perte de cadence dans les lignes automatisées.'
      },
      {
        term: 'Démarche DMAIC',
        standard: 'ISO 13053-1:2011 / ISO 18404:2015',
        definition: 'Cycle rigoureux d’amélioration continue en 5 phases séquentielles jalonnées : Définir (D), Mesurer (M), Analyser (A), Innover/Améliorer (I), et Contrôler (C).',
        note: 'Chaque phase requiert la validation formelle d’un jalon (Tollgate) avant le passage à la phase suivante.'
      }
    ],
    comparisonTable: {
      title: 'Tableau Comparatif Multicritère : TPM Nakajima vs Lean Manufacturing vs Démarche RCM (SAE JA1011)',
      columns: ['Critère d’Évaluation', 'TPM (Total Productive Maint.)', 'Lean Manufacturing (TPS)', 'RCM (Maintenance Basée sur la Fiabilité)'],
      rows: [
        {
          feature: 'Origine et créateur',
          values: ['Seiichi Nakajima (JIPM, Japon, 1971)', 'Taiichi Ohno (Toyota Motor Corp, 1950)', 'Stanley Nowlan & Howard Heap (United Airlines / US DoD, 1978)']
        },
        {
          feature: 'Objectif fondamental',
          values: ['Zéro panne, Zéro défaut, Zéro accident', 'Élimination des 7 gaspillages (Muda)', 'Garantie de la fonction requise et sécurité des systèmes']
        },
        {
          feature: 'Périmètre d’action',
          values: ['8 piliers globaux usine et opérateurs', 'Flux de valeur global de bout en bout (VSM)', 'Composants critiques et modes de défaillance ciblés'],
          highlight: true
        },
        {
          feature: 'Indicateur clé',
          values: ['TRS / OEE (NFE 60-182)', 'Lead Time & Takt Time', 'MTBF, MTTR & Indice IPR / criticité RCM']
        },
        {
          feature: 'Rôle de l’opérateur',
          values: ['Maintenance autonome (nettoyer, inspecter, lubrifier)', 'Standardisation du poste et flexibilité polyvalente', 'Informateur sur les symptômes et conditions opératoires']
        },
        {
          feature: 'Temps de déploiement typique',
          values: ['2 à 3 ans pour l’ensemble des 8 piliers', '6 à 18 mois par atelier pilote', '3 à 6 mois par système machine critique']
        }
      ]
    },
    mathematicalFormulas: [
      {
        id: 'oee-nfe-60182',
        name: 'Décomposition Formelle du TRS selon la Norme AFNOR NFE 60-182',
        symbolicFormula: 'TRS = (T_utile / T_ouverture) = d_op × p_cadence × q_qualite',
        variables: [
          { symbol: 'T_ouverture', meaning: 'Temps d’ouverture contractuel de l’atelier', unit: 'heures ou minutes' },
          { symbol: 'T_fonctionnement', meaning: 'Temps réel durant lequel la machine tourne (hors arrêts et pannes)', unit: 'heures ou minutes' },
          { symbol: 'd_op', meaning: 'Taux de disponibilité opérationnelle = T_fonctionnement / T_ouverture', unit: 'ratio ∈ [0, 1]' },
          { symbol: 'p_cadence', meaning: 'Taux de performance de cadence = (Quantité totale produite × Temps de cycle théorique) / T_fonctionnement', unit: 'ratio ∈ [0, 1]' },
          { symbol: 'q_qualite', meaning: 'Taux de qualité = Quantité de pièces conformes / Quantité totale produite', unit: 'ratio ∈ [0, 1]' },
          { symbol: 'T_utile', meaning: 'Temps strictement nécessaire pour produire les pièces conformes à la cadence théorique maximale', unit: 'heures ou minutes' }
        ],
        assumptions: [
          'Le temps de cycle théorique de référence est issu des gammes de bureau d’études (cadence nominale constructeur).',
          'Toutes les pièces rebutées ou retouchées sont comptabilisées comme non conformes.',
          'Les arrêts pour manque de commandes ou fermeture d’usine sont exclus du temps d’ouverture.'
        ],
        workedExample: {
          context: 'Ligne automatisée d’embouteillage agroalimentaire sur un poste de 8 heures (480 minutes).',
          inputs: {
            'Temps d’ouverture': '480 minutes',
            'Arrêts enregistrés': 'Panne mécanique (35 min) + Changement de format (25 min) = 60 min d’arrêt total',
            'Cadence théorique': '120 bouteilles / minute (temps de cycle t_c = 0,5 seconde)',
            'Production réelle constatée': '42 000 bouteilles produites sur le poste',
            'Rebuts détectés en contrôle qualité': '840 bouteilles non conformes (défaut de sertissage ou volume)'
          },
          calculationSteps: [
            '1. Temps de fonctionnement : 480 - 60 = 420 minutes.',
            '2. Taux de disponibilité d_op = 420 / 480 = 0,875 (soit 87,50 %).',
            '3. Production théorique attendue en 420 min : 420 × 120 = 50 400 bouteilles.',
            '4. Taux de performance p_cadence = 42 000 / 50 400 = 0,8333 (soit 83,33 % de cadence).',
            '5. Taux de qualité q_qualite = (42 000 - 840) / 42 000 = 41 160 / 42 000 = 0,9800 (soit 98,00 %).',
            '6. Calcul du TRS : 0,875 × 0,8333 × 0,980 = 0,7145 (soit 71,45 %).'
          ],
          numericalResult: 'TRS = 71,45 % | Disponibilité = 87,5 % | Performance = 83,3 % | Qualité = 98,0 %',
          industrialInterpretation:
            'Le principal gisement de productivité réside dans la cadence dégradée et les micro-arrêts (perte de 16,7 % de performance). Une analyse vidéo SMED et un contrôle du convoyeur permettront de récupérer 10 points de TRS.'
        }
      }
    ],
    criticalAnalysis: {
      advantages: [
        {
          title: 'Visibilité factuelle et partagée des inefficiences',
          detail: 'Met fin aux débats stériles entre la production accusant la maintenance et la maintenance incriminant les cadences d’exploitation.',
          quantifiedGain: '+8 à +15 points de TRS en 12 mois sur les lignes pilotes bien accompagnées.'
        },
        {
          title: 'Implication forte des opérateurs terrain',
          detail: 'L’auto-maintenance valorise le personnel de conduite et libère du temps d’expertise pour les techniciens spécialisés.'
        }
      ],
      limitations: [
        {
          title: 'Risque de manipulation des déclaratifs de temps',
          detail: 'Tentative d’imputer des arrêts techniques en "manque matière" ou "pause" pour masquer les pannes ou les retards de changement de série.',
          riskFactor: 'Biais dans l’identification des causes racines Pareto.'
        },
        {
          title: 'Complexité du suivi des micro-arrêts < 30 secondes',
          detail: 'Impossibles à consigner manuellement sans télécollecte automatisée via automate programmable PLC.'
        }
      ],
      constraints: [
        {
          title: 'Nécessité d’une cadence nominale validée',
          detail: 'Exige une référence de temps de cycle irréprochable et non sous-évaluée artificiellement pour afficher un bon TRS.',
          requirement: 'Audit annuel des cadences nominales BE/Méthodes.'
        }
      ]
    },
    practicalRecommendations: [
      {
        phase: 'Mise en place des standards',
        step: 'Étape 1',
        action: 'Définir une charte stricte d’imputation des arrêts validée conjointement par le Responsable Production et le Responsable Maintenance.',
        pitfallsToAvoid: 'Laisser chaque équipe de quart utiliser ses propres définitions d’arrêts.',
        applicableStandard: 'AFNOR NFE 60-182'
      },
      {
        phase: 'Rituels d’atelier',
        step: 'Étape 2',
        action: 'Instaurer un rituel quotidien de 15 minutes d’animation à intervalle court (AIC / Stand-up meeting) devant le tableau TRS de ligne.',
        pitfallsToAvoid: 'Attendre la réunion mensuelle de direction pour traiter les dérives de pannes de la veille.',
        applicableStandard: 'ISO 18404:2015'
      },
      {
        phase: 'Chantier SMED',
        step: 'Étape 3',
        action: 'Filmer intégralement une opération de changement de série et séparer rigoureusement les opérations internes des opérations externes.',
        pitfallsToAvoid: 'Modifier la machine avant d’avoir optimisé l’organisation et la préparation amont des outillages.',
        applicableStandard: 'Lean Institute Guidelines'
      }
    ],
    moduleReferences: [
      {
        citation: 'AFNOR NFE 60-182:2002',
        title: 'Indicateurs de gestion de maintenance — Taux de rendement synthétique (TRS)',
        source: 'AFNOR Éditions, Paris',
        year: 2002,
        doiOrUrl: 'https://www.boutique.afnor.org/fr-fr/norme/nf-e60-182/indicateurs-de-gestion-de-maintenance-taux-de-rendement-synthetique-trs-taux-de-rendement-global-trg-taux-d-efficacite-globale-teg/fa042566/1230',
        relevance: 'Norme française de référence pour la définition rigoureuse des états machine et le calcul des taux d, p, q.'
      },
      {
        citation: 'ISO 22400-2:2014',
        title: 'Systèmes d’automatisation industrielle et intégration — Indicateurs clés de performance (KPI) pour le management des opérations de fabrication (MES)',
        source: 'ISO Genève',
        year: 2014,
        doiOrUrl: 'https://www.iso.org/fr/standard/58019.html',
        relevance: 'Standardisation internationale de la formule de l’OEE (Overall Equipment Effectiveness) pour les systèmes MES.'
      },
      {
        citation: 'SAE JA1011:2009',
        title: 'Evaluation Criteria for Reliability-Centered Maintenance (RCM) Processes',
        source: 'SAE International',
        year: 2009,
        doiOrUrl: 'https://www.sae.org/standards/content/ja1011_200908/',
        relevance: 'Exigences normatives incontournables définissant la conformité formelle d’une démarche RCM.'
      }
    ]
  },

  'module-4': {
    moduleId: 'module-4',
    moduleCode: 'M4-PRED',
    normativeContext: 'ISO 20816-1/3:2016, ISO 13373 (1 à 3), ISO 18434-1 (Thermographie) & ISO 4406 (Contamination huiles)',
    scientificIntro:
      "La maintenance prédictive (CBM) repose sur la transduction et l'analyse de signaux physiques précurseurs de défaillance. L'analyse vibratoire par transformée de Fourier rapide (FFT) et démodulation d'enveloppe de Hilbert, combinée à l'analyse de signature de courant statorique (MCSA) et à la thermographie infrarouge étalonnée, permet de détecter les cinétiques de dégradation bien avant l'apparition de dommages irréversibles selon la courbe P-F de Nowlan & Heap.",
    quantitativeObjectives: [
      'Horizon de détection anticipée P-F : préavis minimum de 45 jours avant perte de fonction critique.',
      'Exactitude de discrimination des signatures fréquentielles de roulements (BPFO, BPFI, BSF, FTF) : erreur relative < 0,5 % sur f_r.',
      'Surveillance continue de la sévérité vibratoire globale selon les seuils ISO 20816-3 en vitesse efficace RMS (mm/s).',
      'Détection précoce des défauts électriques moteur par MCSA : sensibilité de détection dès 1 barre rotorique rompue sur 48.'
    ],
    rigorousDefinitions: [
      {
        term: 'Courbe P-F (Intervalle P-F)',
        standard: 'SAE JA1012 / ISO 17359',
        definition: 'Représentation temporelle de la dégradation où P désigne la défaillance potentielle (premier symptôme physique mesurable) et F désigne la défaillance fonctionnelle (incapacité de remplir la fonction).',
        note: 'La période d’inspection préventive Δt doit obligatoirement être inférieure à l’intervalle P-F divisé par deux pour garantir la détection.'
      },
      {
        term: 'Transformée de Fourier Rapide (FFT)',
        standard: 'ISO 13373-2:2016',
        definition: 'Algorithme d’évaluation discrète de l’intégrale de Fourier décomposant un signal accélérométrique temporel discret en une somme pondérée d’ondes sinusoïdales orthogonales représentées en amplitude et phase selon les fréquences.',
        note: 'La résolution fréquentielle Δf est dictée par la relation Δf = 1 / T_obs = F_s / N_points.'
      },
      {
        term: 'Démodulation d’Enveloppe (Transformée de Hilbert)',
        standard: 'ISO 13373-2 § 6.4',
        definition: 'Technique non linéaire isolant les impulsions répétitives haute fréquence excitées par les chocs d’un défaut de roulement sur sa fréquence de résonance mécanique structurale, en extrayant l’enveloppe basse fréquence du signal modulé.',
        note: 'Indispensable pour détecter un écaillage dès le Stade 1 ou 2, où le spectre FFT direct ne montre encore aucune raie émergente.'
      },
      {
        term: 'Motor Current Signature Analysis (MCSA)',
        standard: 'IEEE 112 / EPRI Guidelines',
        definition: 'Diagnostic non intrusif de l’état d’un moteur à induction basé sur l’analyse spectrale haute résolution du courant d’alimentation statorique monophasé capté par pince ampèremétrique de précision.',
        note: 'Une cassure de barre rotorique engendre des bandes latérales caractéristiques à f_def = f_s · (1 ± 2·s) où s est le glissement.'
      }
    ],
    comparisonTable: {
      title: 'Tableau Comparatif Multicritère des Techniques de Surveillance Non Destructive Conditionnelle (CBM)',
      columns: ['Critère d’Évaluation', 'Analyse Vibratoire (FFT/Accélérométrie)', 'Analyse MCSA (Courant Moteur)', 'Thermographie Infrarouge', 'Analyse Tribologique des Huiles'],
      rows: [
        {
          feature: 'Phénomène physique mesuré',
          values: ['Ondes mécaniques accélération/vitesse', 'Modulation du flux magnétique statorique', 'Rayonnement thermique émis (loi de Planck)', 'Contamination particulaire et dégradation chimique']
        },
        {
          feature: 'Types de défauts prioritaires',
          values: ['Balourd, lignage, roulements, engrenages', 'Barres rotoriques rompues, excentricité, déséquilibre stator', 'Échauffements électriques, frottements anormaux, mauvaise isolation', 'Usure interne des composants frottants, viscosité dégradée']
        },
        {
          feature: 'Précocité de détection (P-F)',
          values: ['Très précoce (1 à 6 mois à l’avance)', 'Moyenne (2 à 8 semaines)', 'Tardive à moyenne (quelques jours à semaines)', 'Extrêmement précoce (2 à 9 mois à l’avance)'],
          highlight: true
        },
        {
          feature: 'Intrusivité de l’installation',
          values: ['Faible (capteur vissé ou collé en surface)', 'Nulle (mesure sur câble au tableau électrique TGBT)', 'Nulle (inspection optique sans contact à distance)', 'Moyenne (nécessite prélèvement fluide en marche)']
        },
        {
          feature: 'Norme d’évaluation clé',
          values: ['ISO 20816-1/3 & ISO 13373-1/2', 'IEEE Std 1415 & IEC 60034-2-1', 'ISO 18434-1', 'ISO 4406 & ASTM D445']
        },
        {
          feature: 'Coût d’instrumentation',
          values: ['Moyen à élevé (capteurs + câblage blindé)', 'Faible (une pince de courant par moteur)', 'Modéré (caméra thermique portable ou fixe)', 'Faible en matériel mais coût récurrent de laboratoire']
        }
      ]
    },
    mathematicalFormulas: [
      {
        id: 'bearing-frequencies',
        name: 'Fréquences Cinématiques Caractéristiques des Défauts de Roulements',
        symbolicFormula: 'BPFO = (n/2)·f_r·(1 - (d/D)·cos α)   |   BPFI = (n/2)·f_r·(1 + (d/D)·cos α)',
        variables: [
          { symbol: 'f_r', meaning: 'Fréquence de rotation mécanique de l’arbre = N (tr/min) / 60', unit: 'Hz' },
          { symbol: 'n', meaning: 'Nombre d’éléments roulants (billes ou rouleaux)', unit: 'adimensionnel' },
          { symbol: 'd', meaning: 'Diamètre des éléments roulants', unit: 'mm' },
          { symbol: 'D', meaning: 'Diamètre primitif moyen du roulement (Pitch diameter)', unit: 'mm' },
          { symbol: 'α', meaning: 'Angle de contact géométrique des billes sous charge', unit: 'degrés (°)' },
          { symbol: 'BPFO', meaning: 'Ball Pass Frequency Outer (fréquence de passage sur bague extérieure)', unit: 'Hz' },
          { symbol: 'BPFI', meaning: 'Ball Pass Frequency Inner (fréquence de passage sur bague intérieure)', unit: 'Hz' }
        ],
        assumptions: [
          'Roulement opérant en roulement pur sans glissement cinématique (micro-slip négligé).',
          'Vitesse de rotation rigoureusement constante pendant la fenêtre temporelle de mesure FFT.',
          'Bague extérieure fixe et bague intérieure solidaire de l’arbre tournant.'
        ],
        workedExample: {
          context: 'Diagnostic d’un roulement rigide à une rangée de billes type SKF 6210 monté sur une pompe de gavage.',
          inputs: {
            'Vitesse de rotation N': '2 970 tr/min (fr = 49,50 Hz)',
            'Nombre de billes n': '10',
            'Diamètre des billes d': '12,7 mm',
            'Diamètre primitif D': '70,0 mm',
            'Angle de contact α': '0° (cos 0° = 1,000)'
          },
          calculationSteps: [
            '1. Rapport géométrique d/D : 12,7 / 70,0 = 0,18143.',
            '2. Calcul BPFO : (10 / 2) × 49,50 × (1 - 0,18143) = 5 × 49,50 × 0,81857 = 202,60 Hz.',
            '3. Calcul BPFI : (10 / 2) × 49,50 × (1 + 0,18143) = 5 × 49,50 × 1,18143 = 292,40 Hz.',
            '4. Fréquence des éléments roulants (BSF) : (70,0 / 25,4) × 49,50 × (1 - 0,18143^2) = 131,88 Hz.',
            '5. Fréquence de rotation de cage (FTF) : (49,50 / 2) × (1 - 0,18143) = 20,26 Hz.'
          ],
          numericalResult: 'BPFO = 202,6 Hz | BPFI = 292,4 Hz | BSF = 131,9 Hz | FTF = 20,26 Hz',
          industrialInterpretation:
            'L’apparition d’un pic net à 202,6 Hz avec ses harmoniques (2×, 3×) confirme formellement un défaut sur la bague externe. Si des bandes latérales à ± 49,5 Hz entourent le pic, le défaut est sur la bague interne mobile.'
        }
      },
      {
        id: 'mcsa-broken-bars',
        name: 'Signature MCSA de Cassure de Barres Rotoriques Moteur Asynchrone',
        symbolicFormula: 'f_sidebands = f_reseau · (1 ± 2 · s)   avec   s = (N_synchro - N_reel) / N_synchro',
        variables: [
          { symbol: 'f_reseau', meaning: 'Fréquence du réseau électrique d’alimentation', unit: 'Hz (50 Hz en Europe)' },
          { symbol: 's', meaning: 'Glissement relatif du rotor sous charge', unit: 'sans dimension ∈ [0, 1]' },
          { symbol: 'N_synchro', meaning: 'Vitesse de synchronisme = 60 · f_reseau / p', unit: 'tr/min (ex: 1 500 pour 2 paires de pôles)' },
          { symbol: 'N_reel', meaning: 'Vitesse de rotation réelle sous charge', unit: 'tr/min' },
          { symbol: 'ΔdB', meaning: 'Écart d’amplitude entre la fondamentale 50 Hz et la bande latérale inférieure f_s(1 - 2s)', unit: 'décibels (dB)' }
        ],
        assumptions: [
          'Moteur fonctionnant à un taux de charge supérieur à 60 % de sa puissance nominale pour assurer un glissement suffisant.',
          'Tension d’alimentation triphasée équilibrée sans distorsion harmonique sévère.',
          'Résolution FFT fine (Δf ≤ 0,05 Hz) pour séparer les raies très proches du 50 Hz.'
        ],
        workedExample: {
          context: 'Audit d’un moteur de broyeur 132 kW, 4 pôles (N_synchro = 1 500 tr/min), tournant à pleine charge à 1 455 tr/min.',
          inputs: {
            'Fréquence réseau': '50,00 Hz',
            'Vitesse mesurée': '1 455 tr/min',
            'Spectre de courant': 'Pic fondamental 50 Hz à 0 dB ; raie latérale observée à 47,00 Hz avec amplitude -36 dB'
          },
          calculationSteps: [
            '1. Glissement s = (1 500 - 1 455) / 1 500 = 45 / 1 500 = 0,030 (soit 3,0 %).',
            '2. Bande latérale théorique inférieure : f_inf = 50 × (1 - 2 × 0,030) = 50 × (1 - 0,060) = 47,00 Hz.',
            '3. Bande latérale supérieure : f_sup = 50 × (1 + 2 × 0,030) = 53,00 Hz.',
            '4. Évaluation du niveau de sévérité selon l’échelle EPRI / Thomson :',
            '   - ΔdB > 54 dB : Rotor en excellent état.',
            '   - 45 < ΔdB ≤ 54 dB : Fissuration débutante ou résistance de barre anormale.',
            '   - 35 < ΔdB ≤ 45 dB : Une barre rotorique rompue ou rupture d’anneau de court-circuit.',
            '   - ΔdB < 35 dB : Multiples barres cassées (risque d’avarie moteur majeure).'
          ],
          numericalResult: 'Écart mesuré ΔdB = 36 dB → Diagnostic : 1 barre rotorique rompue avérée',
          industrialInterpretation:
            'Le moteur peut continuer de tourner sous surveillance renforcée pendant 2 semaines, mais le remplacement du rotor ou du moteur complet doit être planifié au prochain arrêt technique sous peine de destruction du stator par frottement centrifuge.'
        }
      }
    ],
    criticalAnalysis: {
      advantages: [
        {
          title: 'Éradication des démontages aveugles destructifs',
          detail: 'Évite d’ouvrir des machines saines qui risquent d’être endommagées lors des opérations de remontage et de calage.',
          quantifiedGain: '-70 % d’interventions mécaniques invasives non justifiées.'
        },
        {
          title: 'Planification sereine des approvisionnements',
          detail: 'L’anticipation de plusieurs semaines permet de commander les roulements spécifiques et de mobiliser l’équipe d’astreinte sans surcoût d’urgence.',
          quantifiedGain: 'Division par 3 du coût d’intervention par rapport à une casse subie.'
        }
      ],
      limitations: [
        {
          title: 'Difficulté à vitesse variable non stationnaire',
          detail: 'Les accélérations ou décélérations transitoires étalent les raies FFT spectrales (effet de Doppler mécanique), rendant le diagnostic délicat.',
          riskFactor: 'Exige un échantillonnage synchrone angulaire (Order Tracking / analyse d’ordres).'
        },
        {
          title: 'Coût des capteurs pour les équipements non critiques',
          detail: 'L’instrumentation permanente d’un équipement secondaire n’est pas toujours rentable économiquement (arbitrage LCC).'
        }
      ],
      constraints: [
        {
          title: 'Certification obligatoire des analystes',
          detail: 'L’interprétation des spectres complexes nécessite des spécialistes qualifiés selon la norme ISO 18436-2 (Catégorie II ou III).',
          requirement: 'Formation certifiante de 40 heures et 18 mois d’expérience pratique minimale.'
        }
      ]
    },
    practicalRecommendations: [
      {
        phase: 'Pose des capteurs',
        step: 'Étape 1',
        action: 'Fixer les accéléromètres par goujon vissé directement sur le carter rigide du palier, au plus près de la zone de charge mécanique.',
        pitfallsToAvoid: 'Utiliser des embouts magnétiques ou des touches manuelles sur des surfaces peintes pour les fréquences > 1 000 Hz.',
        applicableStandard: 'ISO 13373-1 § 5'
      },
      {
        phase: 'Configuration des alarmes',
        step: 'Étape 2',
        action: 'Paramétrer une alarme à double niveau : un seuil global large bande ISO 20816-3 (ex: 4,5 mm/s) + des masques spectraux étroits centrés sur BPFI/BPFO.',
        pitfallsToAvoid: 'Se fier uniquement à la valeur RMS globale qui ne détecte les défauts de roulements qu’au stade terminal de destruction.',
        applicableStandard: 'ISO 20816-3:2016'
      },
      {
        phase: 'Validation croisée',
        step: 'Étape 3',
        action: 'Toujours confirmer un diagnostic vibratoire critique par une contre-mesure thermographique infrarouge et un contrôle de lubrification avant arrêt de production.',
        pitfallsToAvoid: 'Changer un moteur sur un simple doute sans avoir vérifié le serrage des fixations au bâti.',
        applicableStandard: 'ISO 17359'
      }
    ],
    moduleReferences: [
      {
        citation: 'ISO 20816-3:2016',
        title: 'Vibrations mécaniques — Mesurage et évaluation des vibrations de machines — Partie 3: Machines industrielles avec puissance nominale supérieure à 15 kW',
        source: 'ISO Genève',
        year: 2016,
        doiOrUrl: 'https://www.iso.org/fr/standard/63068.html',
        relevance: 'Grille officielle des zones de sévérité A, B, C, D en vitesse efficace RMS (mm/s) selon le type de fondation.'
      },
      {
        citation: 'ISO 13373-2:2016',
        title: 'Surveillance et diagnostic de l’état des machines — Analyse vibratoire — Partie 2: Traitement, analyse et présentation des données vibratoires',
        source: 'ISO Genève',
        year: 2016,
        doiOrUrl: 'https://www.iso.org/fr/standard/62744.html',
        relevance: 'Méthodes normalisées de fenêtrage FFT (Hanning, Flat-top), démodulation d’enveloppe de Hilbert et analyse d’ordres.'
      },
      {
        citation: 'ISO 18434-1:2008',
        title: 'Surveillance et diagnostic d’état des machines — Thermographie — Partie 1: Procédures générales',
        source: 'ISO Genève',
        year: 2008,
        doiOrUrl: 'https://www.iso.org/fr/standard/38072.html',
        relevance: 'Protocoles de mesure thermique par caméra IR, étalonnage de l’émissivité et critères de gradient ΔT.'
      }
    ]
  },

  'module-5': {
    moduleId: 'module-5',
    moduleCode: 'M5-PHM',
    normativeContext: 'ISO 13374 (1 à 4) / MIMOSA OSA-CBM, IEEE PHM Standards & NIST AMS 100-2',
    scientificIntro:
      "Le Pronostic et Management de la Santé des équipements (Prognostics and Health Management — PHM) représente l'aboutissement prédictif de l'Industrie 4.0. Structuré selon l'architecture en 6 blocs de la norme ISO 13374, il agrège les données hétérogènes de capteurs dans un Indice de Santé unifié (Health Index ∈ [0, 1]) et projette la trajectoire de dégradation via des modèles physiques, stochastiques ou d'apprentissage profond pour prédire la Durée de Vie Résiduelle (Remaining Useful Life — RUL) avec son intervalle de confiance probabiliste.",
    quantitativeObjectives: [
      'Horizon de confiance pronostic : estimation de la RUL avec une marge d’erreur relative < 10 % à 80 % de la durée de vie.',
      'Calcul en continu du Health Index normalisé HI(t) avec alerte de bascule dès franchissement du seuil HI < 0,65.',
      'Standardisation des flux de données de diagnostic/pronostic selon l’ontologie MIMOSA OSA-CBM.',
      'Réduction à zéro des arrêts d’urgence non anticipés sur les composants critiques suivis par PHM.'
    ],
    rigorousDefinitions: [
      {
        term: 'Durée de Vie Résiduelle (Remaining Useful Life — RUL)',
        standard: 'ISO 13374-1 / IEEE PHM Standards',
        definition: 'Intervalle de temps aléatoire Δt_RUL s’écoulant entre l’instant présent t_actuel et l’instant futur t_panne où l’état de santé de l’actif atteint le seuil d’inaptitude fonctionnelle prédéfini : RUL(t) = inf { Δt ≥ 0 | HI(t + Δt) ≤ HI_critique }.',
        note: 'La RUL n’est jamais une valeur scalaire certaine mais une variable aléatoire munie d’une fonction de densité de probabilité (PDF).'
      },
      {
        term: 'Indice de Santé (Health Index — HI)',
        standard: 'ISO 13374-2 (Data Manipulation & State Detection)',
        definition: 'Grandeur synthétique scalaire continue, généralement normalisée entre 1 (état neuf irréprochable) et 0 (défaillance fonctionnelle avérée), résultant de la fusion de multiples descripteurs physiques.',
        note: 'Construit souvent par Analyse en Composantes Principales (ACP), distance de Mahalanobis ou réseaux auto-encodeurs profonds.'
      },
      {
        term: 'Architecture ISO 13374 (MIMOSA OSA-CBM)',
        standard: 'ISO 13374-1:2003 / ISO 13374-3',
        definition: 'Pipeline fonctionnel universel en 6 couches séquentielles : 1. Data Acquisition (DA), 2. Data Manipulation (DM), 3. State Detection (SD), 4. Health Assessment (HA), 5. Prognostics Assessment (PA), 6. Decision Support (DS).',
        note: 'Garantit l’interchangeabilité complète des modules logiciels algorithmiques au sein d’une plateforme industrielle.'
      },
      {
        term: 'Modèles de Dégradation Stochastique de Wiener / Gamma',
        standard: 'Littérature scientifique PHM / IEEE Transactions on Reliability',
        definition: 'Processus stochastique à accroissements indépendants modélisant la cinétique d’usure avec bruit brownien : dX(t) = μ · dt + σ · dW(t), où μ est la vitesse de dégradation déterministe et σ le niveau d’aléa ambiant.',
        note: 'Permet d’obtenir une solution analytique exacte pour la densité de probabilité de la RUL sous forme d’une loi Gaussienne Inverse (loi de Wald).'
      }
    ],
    comparisonTable: {
      title: 'Tableau Comparatif Multicritère des 3 Grandes Approches de Pronostic RUL',
      columns: ['Critère d’Évaluation', 'Approche Fondée sur la Physique (Model-Based)', 'Approche Fondée sur les Données (Data-Driven)', 'Approche Hybride (Physics-Informed ML)'],
      rows: [
        {
          feature: 'Principe fondamental',
          values: ['Lois de la mécanique des milieux continus (Paris-Erdogan, équation de fatigue de Coffin-Manson)', 'Apprentissage automatique / Réseaux récurrents LSTM, Transformers, GBDT', 'Couplage d’un modèle physique avec un réseau neuronal résiduel (PINN)']
        },
        {
          feature: 'Exigence en données historiques de pannes',
          values: ['Très faible (repose sur les propriétés du matériau et la géométrie)', 'Très élevée (nécessite des dizaines de runs run-to-failure complets)', 'Modérée (la physique compense le manque de données extrêmes)'],
          highlight: true
        },
        {
          feature: 'Généralisation à des conditions de charge inédites',
          values: ['Excellente (lois physiques invariantes)', 'Médiocre (dérive d’inférence hors du domaine d’entraînement)', 'Très bonne (contraintes physiques respectées)']
        },
        {
          feature: 'Temps et puissance de calcul en inférence Edge',
          values: ['Faible à modéré (résolution analytique ou éléments finis réduits)', 'Très faible après entraînement GPU', 'Faible à moyen']
        },
        {
          feature: 'Explicabilité pour l’ingénieur de maintenance',
          values: ['Totale (paramètres physiques concrets : contrainte en MPa, taille de fissure en mm)', 'Faible (« boîte noire » nécessitant des approches SHAP/LIME)', 'Élevée (résidus et lois physiques visualisables)']
        },
        {
          feature: 'Maturité industrielle TRL',
          values: ['TRL 8-9 en aéronautique et nucléaire', 'TRL 6-7 en industrie manufacturière', 'TRL 5-6 (recherche appliquée active et déploiement pilote)']
        }
      ]
    },
    mathematicalFormulas: [
      {
        id: 'wiener-rul-model',
        name: 'Modélisation Stochastique du Pronostic RUL par Processus de Wiener avec Dérive',
        symbolicFormula: 'X(t) = X_0 + μ·t + σ·W(t)   =>   f_RUL(τ) = (w / (sqrt(2π σ² τ³))) · exp( - (w - μ τ)² / (2 σ² τ) )',
        variables: [
          { symbol: 'X(t)', meaning: 'Niveau de dégradation cumulé à l’instant t (ex: taille de fissure ou indicateur vibratoire)', unit: 'unité physique (ex: mm ou mm/s)' },
          { symbol: 'w', meaning: 'Seuil critique de défaillance fonctionnelle = X_critique - X_actuel', unit: 'marge restante' },
          { symbol: 'μ', meaning: 'Vitesse moyenne de dégradation temporelle (dérive déterministe)', unit: 'unité/heure' },
          { symbol: 'σ', meaning: 'Coefficient de diffusion du bruit stochastique brownien', unit: 'unité/sqrt(heure)' },
          { symbol: 'W(t)', meaning: 'Mouvement brownien standard (processus de Wiener unidimensionnel)', unit: 'adimensionnel' },
          { symbol: 'τ (RUL)', meaning: 'Durée de vie résiduelle aléatoire future', unit: 'heures' },
          { symbol: 'f_RUL(τ)', meaning: 'Fonction de densité de probabilité de la RUL (loi Gaussienne Inverse / Wald)', unit: 'h⁻¹' }
        ],
        assumptions: [
          'La dégradation est continue et monotone croissante en tendance moyenne (μ > 0).',
          'Les sollicitations d’environnement introduisent un bruit gaussien non corrélé.',
          'Le seuil de rupture w est déterministe et fixe.'
        ],
        workedExample: {
          context: 'Pronostic de fin de vie d’un palier de laminoir surveillé par énergie vibratoire haute fréquence.',
          inputs: {
            'Niveau actuel X_actuel': '4,2 mm/s RMS',
            'Seuil critique X_critique': '7,1 mm/s RMS (soit une marge restante w = 7,1 - 4,2 = 2,9 mm/s)',
            'Vitesse de dérive estimée μ': '0,0045 mm/s par heure de marche continue',
            'Variance de diffusion σ²': '0,00018 (mm/s)² / h'
          },
          calculationSteps: [
            '1. Espérance mathématique de la RUL : E[RUL] = w / μ = 2,9 / 0,0045 = 644,4 heures (~26,8 jours de marche).',
            '2. Variance de la RUL : Var(RUL) = w · σ² / μ³ = (2,9 × 0,00018) / (0,0045)³ = 0,000522 / 9,1125×10⁻⁸ = 5 728,4 h².',
            '3. Écart-type : σ_RUL = sqrt(5 728,4) = 75,7 heures.',
            '4. Intervalle de confiance à 95 % (± 1,96 σ) : RUL ∈ [644,4 - 148,4 ; 644,4 + 148,4] = [496 h ; 793 h].'
          ],
          numericalResult: 'RUL estimée = 644 h (~27 jours) avec intervalle de confiance à 95 % [496 h, 793 h]',
          industrialInterpretation:
            'Le remplacement du palier doit être ordonnancé au plus tard avant 496 heures de marche (borne basse à 95 %), garantissant un risque de rupture inopinée en service inférieur à 2,5 %.'
        }
      }
    ],
    criticalAnalysis: {
      advantages: [
        {
          title: 'Exploitation maximale du potentiel utile des composants',
          detail: 'Élimine le gaspillage des pièces encore en excellent état remplacées aveuglément sur seuils calendaires.',
          quantifiedGain: '+25 % à +40 % de durée de vie opérationnelle récupérée en toute sécurité.'
        },
        {
          title: 'Planification logistique sous contrainte de confiance',
          detail: 'L’intervalle de confiance probabiliste permet d’aligner l’arrêt machine avec les plannings de production et la disponibilité des équipes.',
          quantifiedGain: 'Suppression totale des arrêts d’urgence nocturnes sur les actifs sous PHM.'
        }
      ],
      limitations: [
        {
          title: 'Phénomène de dérive des modèles face aux variations de charge',
          detail: 'Si les conditions de fonctionnement s’écartent de la base d’apprentissage, le modèle IA peut halluciner des RUL totalement aberrantes.',
          riskFactor: 'Sous-estimation de l’usure entraînant une casse avant la date prédite.'
        },
        {
          title: 'Pénurie de données réelles d’usure jusqu’à la rupture',
          detail: 'En usine, les exploitants n’attendent jamais la casse complète pour intervenir, créant un biais de censure à droite systématique.'
        }
      ],
      constraints: [
        {
          title: 'Architecture logicielle lourde',
          detail: 'Exige une chaîne complète d’ingestion temps réel, de recalcul stochastique et d’interfaçage bidirectionnel avec la GMAO.',
          requirement: 'Respect strict des interfaces de la norme ISO 13374 / MIMOSA OSA-CBM.'
        }
      ]
    },
    practicalRecommendations: [
      {
        phase: 'Construction de l’Indice de Santé',
        step: 'Étape 1',
        action: 'Normaliser tous les indicateurs physiques de capteurs par rapport à leur état sain initial (baseline) avant toute tentative de fusion multivariée.',
        pitfallsToAvoid: 'Alimenter un modèle de pronostic avec des données brutes non recalées en température et en vitesse.',
        applicableStandard: 'ISO 13374-2'
      },
      {
        phase: 'Choix de l’algorithme de pronostic',
        step: 'Étape 2',
        action: 'Débuter impérativement par un modèle stochastique robuste (Processus de Wiener ou filtre de Kalman étendu) avant d’envisager des réseaux profonds complexes.',
        pitfallsToAvoid: 'Déployer un réseau LSTM ou Transformer opaque sans intervalle de confiance probabiliste associé.',
        applicableStandard: 'NIST AMS 100-2'
      },
      {
        phase: 'Intégration d’aide à la décision',
        step: 'Étape 3',
        action: 'Lier la borne basse à 95 % de la RUL directement à la planification automatique de l’ordre de travail dans la GMAO.',
        pitfallsToAvoid: 'Considérer le pronostic comme un simple écran de visualisation sans déclenchement d’action logistique opérationnelle.',
        applicableStandard: 'ISO 13374-4'
      }
    ],
    moduleReferences: [
      {
        citation: 'ISO 13374-1:2003',
        title: 'Surveillance et diagnostic d’état des machines — Traitement, communication et présentation des données — Partie 1: Lignes directrices générales',
        source: 'ISO Genève',
        year: 2003,
        doiOrUrl: 'https://www.iso.org/fr/standard/32959.html',
        relevance: 'Standardisation de l’architecture fonctionnelle en 6 blocs (DA, DM, SD, HA, PA, DS) adoptée par MIMOSA OSA-CBM.'
      },
      {
        citation: 'NIST AMS 100-2 (2016)',
        title: 'A review of diagnostic and prognostic capabilities and best practices for manufacturing operations',
        source: 'National Institute of Standards and Technology, US Department of Commerce',
        year: 2016,
        doiOrUrl: 'https://doi.org/10.6028/NIST.AMS.100-2',
        relevance: 'Rapport officiel d’analyse des défis d’incertitude de pronostic et métriques de validation PHM.'
      },
      {
        citation: 'Lee et al. (2015)',
        title: 'A Cyber-Physical Systems architecture for Industry 4.0-based manufacturing systems',
        source: 'Manufacturing Letters, Vol. 3, pp. 18-23',
        year: 2015,
        doiOrUrl: 'https://doi.org/10.1016/j.mfglet.2014.12.001',
        relevance: 'Architecture 5C pour l’Industrie 4.0 et les systèmes cyber-physiques de santé d’équipements.'
      }
    ]
  },

  'module-6': {
    moduleId: 'module-6',
    moduleCode: 'M6-ENERGIE',
    normativeContext: 'ISO 50001:2018, ISO 50006:2014 (IPÉ / SER), IEC 60034-30-1 (Classes IE1 à IE4) & EN 16247',
    scientificIntro:
      "Le management de l'énergie en maintenance industrielle s'inscrit au cœur de la norme ISO 50001:2018. Les moteurs électriques asynchrones représentent plus de 70 % de la consommation électrique de l'industrie manufacturière. La chasse méthodique aux pertes thermodynamiques (fuites d'air comprimé, dérives thermiques, désalignements mécaniques et sous-rendements moteurs selon la classe IEC 60034-30-1) associe étroitement maintenance fiabiliste et décarbonation.",
    quantitativeObjectives: [
      'Réduction pérenne de l’intensité énergétique globale de l’usine : -15 % en 3 ans selon le cycle PDCA ISO 50001.',
      'Remplacement systématique des moteurs défaillants de classe IE1/IE2 par des moteurs super-premium IE4.',
      'Contrôle des réseaux d’air comprimé : maintien du taux de fuite sous la barre des 10 % du débit nominal compresseur.',
      'Suivi en continu des Indicateurs de Performance Énergétique (IPÉ / EnPI) recalés par régression multivariée.'
    ],
    rigorousDefinitions: [
      {
        term: 'Indicateur de Performance Énergétique (IPÉ / EnPI)',
        standard: 'ISO 50006:2014 / ISO 50001:2018 § 3.4.6',
        definition: 'Valeur ou mesure quantitative de la performance énergétique, telle que définie par l’organisme, reliant la consommation d’énergie aux variables d’ajustement pertinentes (volume produit, DJU météo, cadences).',
        note: 'Un IPÉ brut en kWh sans corrélation avec les tonnes produites est invalide selon l’ISO 50006 car il ne reflète pas l’efficacité intrinsèque.'
      },
      {
        term: 'Situation Énergétique de Référence (SER / EnB)',
        standard: 'ISO 50006:2014 / ISO 50001:2018 § 3.4.7',
        definition: 'Référence quantitative servant de base pour la comparaison de la performance énergétique sur une période temporelle spécifiée représentative (ex: année N-1).',
        note: 'Sert de référence de base pour quantifier les économies réelles réalisées après mise en œuvre des plans d’actions de maintenance.'
      },
      {
        term: 'Classes de Rendement Moteur IEC 60034-30-1',
        standard: 'IEC 60034-30-1:2014',
        definition: 'Classification internationale standardisée des rendements des moteurs électriques triphasés basse tension : IE1 (Rendement Standard), IE2 (Rendement Élevé), IE3 (Rendement Premium), IE4 (Rendement Super Premium).',
        note: 'Le surcoût à l’achat d’un moteur IE4 par rapport à un IE2 est amorti en moins de 12 à 18 mois d’exploitation continue.'
      },
      {
        term: 'Usage Énergétique Significatif (UES / SEU)',
        standard: 'ISO 50001:2018 § 3.5.6',
        definition: 'Usage de l’énergie représentant une part substantielle de la consommation totale ou offrant un potentiel considérable d’amélioration de la performance énergétique.',
        note: 'La maintenance conditionnelle doit prioritairement être concentrée sur les UES désignés par l’analyse énergétique.'
      }
    ],
    comparisonTable: {
      title: 'Tableau Comparatif Multicritère des Classes de Rendement Moteur Électrique selon l’IEC 60034-30-1 (Puissance 37 kW, 4 pôles)',
      columns: ['Critère d’Évaluation', 'Classe IE1 (Standard)', 'Classe IE2 (Haut Rendement)', 'Classe IE3 (Premium)', 'Classe IE4 (Super Premium)'],
      rows: [
        {
          feature: 'Rendement nominal à pleine charge (37 kW, 50 Hz)',
          values: ['91,2 %', '92,7 %', '93,9 %', '95,2 %'],
          highlight: true
        },
        {
          feature: 'Pertes joules et fer dissipées en chaleur',
          values: ['3,57 kW dissipés', '2,92 kW dissipés', '2,40 kW dissipés', '1,86 kW dissipés']
        },
        {
          feature: 'Conformité aux directives européennes Ecodesign',
          values: ['Interdit à la vente en UE', 'Interdit à la vente en UE (> 0,75 kW)', 'Obligatoire (standard minimal UE 2021)', 'Obligatoire pour les puissances 75-200 kW (depuis 2023)']
        },
        {
          feature: 'Consommation annuelle (6 000 h/an à 0,16 €/kWh)',
          values: ['38 947 €/an', '38 317 €/an', '37 827 €/an', '37 311 €/an']
        },
        {
          feature: 'Économie annuelle cumulée par rapport à IE1',
          values: ['0 € (référence)', '630 €/an', '1 120 €/an', '1 636 €/an']
        },
        {
          feature: 'Durée de vie des roulements et bobinages',
          values: ['Standard (échauffement classe F)', 'Bonne (+10 °C de marge)', 'Excellente (échauffement limité classe B)', 'Maximale (échauffement très faible, graisse préservée)']
        }
      ]
    },
    mathematicalFormulas: [
      {
        id: 'motor-energy-savings',
        name: 'Calcul Rigoureux du Gain Financier et Carbone lors du Remplacement d’un Moteur par la Classe IE4',
        symbolicFormula: 'Gain_an = P_nom · Ch · H · ( (1 / η_ancien) - (1 / η_nouveau) ) · C_kWh   |   CO2_evite = Gain_kWh · Facteur_emission',
        variables: [
          { symbol: 'P_nom', meaning: 'Puissance mécanique nominale sur l’arbre moteur', unit: 'kilowatts (kW)' },
          { symbol: 'Ch', meaning: 'Taux de charge moyen du moteur sous régime établi (P_reelle / P_nom)', unit: 'ratio ∈ [0, 1]' },
          { symbol: 'H', meaning: 'Nombre d’heures annuelles de fonctionnement effectif', unit: 'heures/an (ex: 6 000 h pour 3×8)' },
          { symbol: 'η_ancien', meaning: 'Rendement du moteur en place (ex: ancien moteur IE1)', unit: 'ratio ∈ [0, 1]' },
          { symbol: 'η_nouveau', meaning: 'Rendement du nouveau moteur à haut rendement IE4', unit: 'ratio ∈ [0, 1]' },
          { symbol: 'C_kWh', meaning: 'Coût global du kilowattheure électrique industriel', unit: '€/kWh' },
          { symbol: 'Facteur_emission', meaning: 'Facteur d’émission de CO2 du mix électrique du réseau', unit: 'kg CO2eq / kWh (ex: 0,055 en France, 0,38 en moyenne UE)' }
        ],
        assumptions: [
          'Le moteur fonctionne à un régime de charge quasi constant et représentatif.',
          'Le réseau d’alimentation présente un déséquilibre de tension inférieur à 1 % (selon IEC 60034-1).',
          'La vitesse de synchronisme et le glissement sont équivalents (pour ne pas modifier le débit de la pompe entraînée).'
        ],
        workedExample: {
          context: 'Remplacement d’un moteur de pompe de recirculation continue 45 kW tournant 7 200 h/an dans une usine chimique.',
          inputs: {
            'Puissance P_nom': '45 kW',
            'Taux de charge moyen Ch': '0,80 (soit une puissance absorbée de 36 kW sur l’arbre)',
            'Heures annuelles H': '7 200 heures/an',
            'Rendement ancien moteur IE1': 'η_1 = 91,7 % (0,917)',
            'Rendement nouveau moteur IE4': 'η_4 = 95,7 % (0,957)',
            'Coût de l’énergie C_kWh': '0,15 €/kWh',
            'Facteur d’émission CO2': '0,055 kg CO2eq / kWh (mix électrique nucléaire/renouvelable)'
          },
          calculationSteps: [
            '1. Énergie électrique absorbée par l’ancien moteur IE1 : E_1 = (45 × 0,80 × 7 200) / 0,917 = 259 200 / 0,917 = 282 660 kWh/an.',
            '2. Énergie électrique absorbée par le moteur IE4 : E_4 = 259 200 / 0,957 = 270 846 kWh/an.',
            '3. Économie d’énergie brute annuelle : ΔE = 282 660 - 270 846 = 11 814 kWh/an.',
            '4. Gain financier annuel net : 11 814 kWh × 0,15 € = 1 772,10 €/an.',
            '5. Émissions de gaz à effet de serre évitées : 11 814 × 0,055 = 650 kg CO2eq/an (soit 6,5 tonnes sur 10 ans).'
          ],
          numericalResult: 'Économie annuelle = 1 772 €/an | 11 814 kWh économisés | Temps de retour sur surcoût = 1,1 an',
          industrialInterpretation:
            'Sur un cycle de vie de 15 ans, le moteur IE4 générera plus de 26 500 € d’économies directes, représentant plus de 6 fois son prix d’achat initial complet.'
        }
      },
      {
        id: 'compressed-air-leak-cost',
        name: 'Coût Énergétique des Fuites d’Air Comprimé par Orifice selon l’ISO 50001',
        symbolicFormula: 'Q_fuite = C_decharge · A_orifice · P_amont · sqrt( (2 γ) / ((γ - 1) R T) · [ (P_aval / P_amont)^(2/γ) - (P_aval / P_amont)^((γ+1)/γ) ] )',
        variables: [
          { symbol: 'Q_fuite', meaning: 'Débit volumique massique de fuite d’air comprimé', unit: 'm³/min ou Nm³/h' },
          { symbol: 'A_orifice', meaning: 'Section géométrique équivalente de l’orifice de fuite (π · d² / 4)', unit: 'mm²' },
          { symbol: 'P_amont', meaning: 'Pression absolue dans le réseau de distribution', unit: 'bar absolus (ex: 7 bar relatif = 8 bar abs)' },
          { symbol: 'P_specifique_compresseur', meaning: 'Puissance spécifique du compresseur industriel (énergie pour comprimer 1 m³)', unit: 'kW / (m³/min) (typiquement ~6,5 kW/(m³/min))' },
          { symbol: 'C_annuel', meaning: 'Coût financier annuel de la fuite non colmatée', unit: '€/an' }
        ],
        assumptions: [
          'Écoulement sonique critique étouffé (rapport de pression P_aval / P_amont < 0,528 pour l’air).',
          'Température d’air comprimé stabilisée à 20 °C.',
          'Fonctionnement du réseau en continu 8 000 h/an sous pression maintenue.'
        ],
        workedExample: {
          context: 'Chasse aux fuites par détecteur ultrasonore sur une ligne d’assemblage pneumatique.',
          inputs: {
            'Diamètre équivalent de fuite': '3 mm (trou ou raccord déboîté courant)',
            'Pression réseau': '7 bar relatifs (8 bar absolus)',
            'Débit de fuite mesuré': '0,62 m³/min (soit 37,2 Nm³/h)',
            'Puissance spécifique compresseur': '6,5 kW par m³/min',
            'Heures annuelles': '8 000 heures/an',
            'Prix de l’électricité': '0,15 €/kWh'
          },
          calculationSteps: [
            '1. Puissance électrique absorbée par le compresseur pour alimenter cette seule fuite : 0,62 m³/min × 6,5 kW/(m³/min) = 4,03 kW continus.',
            '2. Consommation électrique annuelle perdue : 4,03 kW × 8 000 h = 32 240 kWh/an.',
            '3. Coût financier annuel direct : 32 240 kWh × 0,15 €/kWh = 4 836 €/an.',
            '4. Pour un atelier comptant une vingtaine de fuites équivalentes : la facture annuelle s’élève à près de 96 000 € jetés en pure perte.'
          ],
          numericalResult: 'Coût d’une seule fuite de 3 mm = 4 836 €/an (32,2 MWh/an gaspillés)',
          industrialInterpretation:
            'Le coût d’une campagne de détection ultrasonore avec réparation immédiate (changement de raccord instantané ~15 €) présente un temps de retour sur investissement inférieur à 48 heures.'
        }
      }
    ],
    criticalAnalysis: {
      advantages: [
        {
          title: 'Impact direct et mesurable sur le compte d’exploitation',
          detail: 'Les économies de kWh générées par la maintenance énergétique sont directement visibles sur la facture mensuelle d’électricité.',
          quantifiedGain: '-10 % à -20 % sur la facture électrique globale d’un site de production industrielle.'
        },
        {
          title: 'Prolongation significative de la durée de vie mécanique',
          detail: 'Un moteur plus efficace chauffe moins (pertes réduites), préservant la graisse des roulements et l’isolant diélectrique du bobinage.',
          quantifiedGain: 'Doublement de la durée de vie thermique des vernis isolants (règle des 10 °C de Montsinger).'
        }
      ],
      limitations: [
        {
          title: 'Phénomène de retour des fuites pneumatiques (effet rebond)',
          detail: 'Sans campagne périodique programmée tous les 6 mois, de nouvelles fuites apparaissent spontanément avec les vibrations machine.',
          riskFactor: 'Remontée du taux de fuite à plus de 25 % en moins d’un an.'
        },
        {
          title: 'Investissement initial des variateurs de vitesse (VFD)',
          detail: 'L’adjonction d’un variateur de vitesse engendre des harmoniques de tension et des courants de palier (effet EDM) s’il n’est pas équipé de bague de mise à la terre.'
        }
      ],
      constraints: [
        {
          title: 'Rigueur de normalisation des IPÉ selon l’ISO 50006',
          detail: 'Nécessite d’installer des sous-compteurs divisionnaires communicants au plus près des usages énergétiques significatifs (UES).',
          requirement: 'Plan de mesurage conforme à l’EN 17267 avec horodatage synchrone.'
        }
      ]
    },
    practicalRecommendations: [
      {
        phase: 'Analyse énergétique initiale',
        step: 'Étape 1',
        action: 'Dresser le bilan énergétique du site selon l’ISO 50001 et cartographier les Usages Énergétiques Significatifs (UES représentant > 80 % de la facture).',
        pitfallsToAvoid: 'Tenter de sous-compter les dizaines de petits consommateurs avant d’avoir instrumenté les gros compresseurs et chaudières.',
        applicableStandard: 'ISO 50001:2018 § 6.3'
      },
      {
        phase: 'Politique d’achat moteurs',
        step: 'Étape 2',
        action: 'Interdire formellement le rebobinage systématique des vieux moteurs brûlés de plus de 15 ans au profit d’un remplacement immédiat par du matériel neuf IE4.',
        pitfallsToAvoid: 'Rebobiner un vieux moteur IE1 qui perd 1 à 2 points de rendement supplémentaires lors du rebobinage artisanal.',
        applicableStandard: 'IEC 60034-30-1'
      },
      {
        phase: 'Plan de chasse aux fuites d’air',
        step: 'Étape 3',
        action: 'Équiper l’équipe de maintenance d’une caméra acoustique ultrasonore portable et organiser une campagne de colmatage semestrielle systématique.',
        pitfallsToAvoid: 'Compenser la chute de pression causée par les fuites en augmentant la consigne de pression du compresseur (1 bar de plus = +7 % de consommation).',
        applicableStandard: 'ISO 11011 (Air Comprimé)'
      }
    ],
    moduleReferences: [
      {
        citation: 'ISO 50001:2018',
        title: 'Systèmes de management de l’énergie — Exigences et recommandations de mise en œuvre',
        source: 'ISO Genève',
        year: 2018,
        doiOrUrl: 'https://www.iso.org/fr/standard/66269.html',
        relevance: 'Cadre normatif international certifiable pour la performance énergétique continue et la décarbonation industrielle.'
      },
      {
        citation: 'ISO 50006:2014',
        title: 'Systèmes de management de l’énergie — Mesurage de la performance énergétique à l’aide des situations énergétiques de référence (SER) et des indicateurs de performance énergétique (IPÉ)',
        source: 'ISO Genève',
        year: 2014,
        doiOrUrl: 'https://www.iso.org/fr/standard/57531.html',
        relevance: 'Méthodes statistiques de modélisation des IPÉ et ajustement aux variables d’influence météo et production.'
      },
      {
        citation: 'IEC 60034-30-1:2014',
        title: 'Machines électriques tournantes — Partie 30-1: Classes de rendement pour les moteurs à induction triphasés à cage (Code IE)',
        source: 'Commission Électrotechnique Internationale',
        year: 2014,
        doiOrUrl: 'https://webstore.iec.ch/publication/136',
        relevance: 'Standard mondial des rendements minimaux pour moteurs électriques industriels (IE1 à IE4).'
      }
    ]
  }
};
