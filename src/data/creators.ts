export interface CreatorMember {
  id: string;
  name: string;
  initials: string;
  pairId: 1 | 2 | 3;
  portfolioUrl?: string;
  linkedin?: string;
}

export interface CreatorPair {
  id: 1 | 2 | 3;
  accent: 'cyan' | 'indigo' | 'emerald';
  labelFr: string;
  labelEn: string;
}

export const CREATOR_PAIRS: CreatorPair[] = [
  {
    id: 1,
    accent: 'cyan',
    labelFr: 'Binôme 01',
    labelEn: 'Pair 01',
  },
  {
    id: 2,
    accent: 'indigo',
    labelFr: 'Binôme 02',
    labelEn: 'Pair 02',
  },
  {
    id: 3,
    accent: 'emerald',
    labelFr: 'Binôme 03',
    labelEn: 'Pair 03',
  },
];

export const CREATORS: CreatorMember[] = [
  {
    id: 'hanin-harbeoui',
    name: 'Hanin Harbeoui',
    initials: 'HH',
    pairId: 1,
    portfolioUrl: 'https://hanin-harbaoui.github.io/hanin-editorial-portfolio/',
    linkedin: '',
  },
  {
    id: 'hedi-baha-eddine-brahem',
    name: 'Hedi Baha Eddine Brahem',
    initials: 'HB',
    pairId: 1,
    portfolioUrl: 'https://hedibahaeddinebraham-ship-it.github.io/hedi-portfolio/',
    linkedin: '',
  },
  {
    id: 'haroun-benbli',
    name: 'Haroun Benbli',
    initials: 'HB',
    pairId: 2,
    portfolioUrl: '',
    linkedin: '',
  },
  {
    id: 'hsan-mokni',
    name: 'Hsan Mokni',
    initials: 'HM',
    pairId: 2,
    portfolioUrl: 'https://hsanmokni-rgb.github.io/',
    linkedin: '',
  },
  {
    id: 'mohamed-aziz-ammari',
    name: 'Mohamed Aziz Ammari',
    initials: 'MA',
    pairId: 3,
    portfolioUrl: 'https://ammariaziz26-rgb.github.io/',
    linkedin: '',
  },
  {
    id: 'mohamed-bouriga',
    name: 'Mohamed Bouriga',
    initials: 'MB',
    pairId: 3,
    portfolioUrl: 'https://warm-kitten-730f1d.netlify.app/',
    linkedin: '',
  },
];

export const SUPERVISOR_NAME = 'Faycal Benhmida';
export const ACADEMIC_YEAR = '2026/2027';

export const CREATORS_COPY = {
  fr: {
    badge: 'Équipe 4H2M — École Polytechnique de Sousse',
    title: 'Les créateurs du projet',
    intro:
      "Ce portfolio scientifique et industriel dédié à la Maintenance 4.0 (fiabilité, GMAO, TPM, maintenance prédictive/PHM et management énergétique ISO 50001) a été conçu et réalisé par six étudiants en 5ème année Génie Électrique et Automatisme (EA) à l'École Polytechnique de Sousse dans le cadre de leur formation.",
    role: '5ème année EA — École Polytechnique de Sousse',
    supervisorLabel: 'Encadrant',
    academicYearLabel: 'Année universitaire',
    portfolioLabel: 'Portfolio personnel',
    linkedinLabel: 'Profil LinkedIn',
    backHome: "Retour à l'accueil",
  },
  en: {
    badge: '4H2M Team — École Polytechnique de Sousse',
    title: 'Meet the team',
    intro:
      'This scientific and industrial portfolio dedicated to Maintenance 4.0 (reliability, CMMS, TPM, predictive maintenance/PHM, and ISO 50001 energy management) was designed and built by six 5th-year Electrical Engineering and Automation (EA) students at École Polytechnique de Sousse as part of their engineering degree.',
    role: '5th-year EA — École Polytechnique de Sousse',
    supervisorLabel: 'Supervisor',
    academicYearLabel: 'Academic year',
    portfolioLabel: 'Personal portfolio',
    linkedinLabel: 'LinkedIn profile',
    backHome: 'Back to home',
  },
} as const;
