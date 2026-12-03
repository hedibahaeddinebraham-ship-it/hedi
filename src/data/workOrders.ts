import type { WorkOrderDemo } from '../types';

export const DEMO_WORK_ORDERS: WorkOrderDemo[] = [
  {
    id: 'wo-01',
    code: 'OT-2026-0482',
    equipment: 'Moteur Broche CNC 5-Axes',
    equipmentId: 'CNC-MTR-01',
    description: 'Seuil vibratoire RMS dépassé (5.8 mm/s vs 4.5 mm/s seuil alerte ISO 20816). Analyse spectrale indiquant anomalie BPFI roulement avant.',
    triggerType: 'Seuil vibration prédictif',
    severity: 'Critique',
    status: 'Nouveau',
    createdAt: '2026-10-18 14:22',
    assignedTechnician: 'L. Mercier (Expert Vibratoire)',
    estimatedHours: 4.5
  },
  {
    id: 'wo-02',
    code: 'OT-2026-0479',
    equipment: 'Compresseur à vis n°2 (Air comprimé)',
    equipmentId: 'COMP-AIR-02',
    description: 'Dérive de l’indicateur EnPI (+18% kWh/Nm3). Détection de surchauffe huile à 94°C par sonde PT100.',
    triggerType: 'Contrôle ISO 50001',
    severity: 'Élevée',
    status: 'Planifié',
    createdAt: '2026-10-19 08:45',
    assignedTechnician: 'Y. Benali (Technicien Énergie/Fluides)',
    estimatedHours: 3.0
  },
  {
    id: 'wo-03',
    code: 'OT-2026-0475',
    equipment: 'Convoyeur à bande ligne emballage',
    equipmentId: 'CONV-EMB-04',
    description: 'Maintenance préventive systématique : contrôle tension courroies, alignement galets et graissage paliers (échéance 1 000 h).',
    triggerType: 'Systématique',
    severity: 'Moyenne',
    status: 'En cours',
    createdAt: '2026-10-19 11:10',
    assignedTechnician: 'A. Dupont (Mécanicien)',
    estimatedHours: 2.0
  },
  {
    id: 'wo-04',
    code: 'OT-2026-0471',
    equipment: 'Pompe centrifuge de recirculation acide',
    equipmentId: 'PMP-CHIM-03',
    description: 'Rupture garniture mécanique détectée par capteur de fuite capacitif. Risque environnemental et arrêt d’urgence atelier décapage.',
    triggerType: 'Correctif d’urgence',
    severity: 'Critique',
    status: 'Clôturé',
    createdAt: '2026-10-17 06:15',
    assignedTechnician: 'M. Lefevre (Maintenance d’urgence)',
    estimatedHours: 6.0
  },
  {
    id: 'wo-05',
    code: 'OT-2026-0468',
    equipment: 'Ventilateur d’extraction four thermique',
    equipmentId: 'VENT-EXT-01',
    description: 'Analyse d’huile trimestrielle : taux de silice et particules d’usure anormales (Code ISO 4406: 21/18/15). Vidange et rinçage recommandés.',
    triggerType: 'Seuil vibration prédictif',
    severity: 'Moyenne',
    status: 'Planifié',
    createdAt: '2026-10-16 16:30',
    assignedTechnician: 'C. Moreau (Tribologiste)',
    estimatedHours: 2.5
  }
];
