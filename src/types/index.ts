export type ThemeMode = 'dark' | 'light';

export interface ScientificReference {
  id: string;
  authors: string;
  year: number | string;
  title: string;
  publisherOrJournal: string;
  doiOrUrl?: string;
  type: 'Norme internationale' | 'Publication à comité de lecture' | 'Rapport institutionnel / NIST' | 'Guide technique';
  modules: string[];
  keyTakeaways: string;
  verified: boolean;
  citationShort: string;
}

export interface GlossaryTerm {
  id: string;
  acronym?: string;
  termFr: string;
  termEn: string;
  category: 'Fiabilité' | 'Industrie 4.0' | 'Lean Maintenance' | 'Prédictif & Signal' | 'PHM' | 'Énergie ISO 50001';
  definition: string;
  standardReference?: string;
  formula?: string;
}

export interface CaseStudyData {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  equipment: string;
  industrialContext: string;
  problemStatement: string;
  datasetSource: {
    name: string;
    organization: string;
    type: string;
    repositoryOrBenchmark: string;
    url?: string;
    doi?: string;
    samplingDetails: string;
  };
  inputParameters: Record<string, string | number>;
  analysisMethodology: string[];
  keyCalculations: {
    label: string;
    formula: string;
    result: string;
    explanation: string;
  }[];
  chartType: string;
  interpretations: string[];
  recommendations: string[];
  limitations: string;
  applicableStandards: string[];
}

export interface WorkOrderDemo {
  id: string;
  code: string;
  equipment: string;
  equipmentId: string;
  description: string;
  triggerType: 'Seuil vibration prédictif' | 'Systématique' | 'Correctif d’urgence' | 'Contrôle ISO 50001';
  severity: 'Critique' | 'Élevée' | 'Moyenne' | 'Faible';
  status: 'Nouveau' | 'Planifié' | 'En cours' | 'Clôturé';
  createdAt: string;
  assignedTechnician: string;
  estimatedHours: number;
}
