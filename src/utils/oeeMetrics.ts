/**
 * Calculs normalisés TRS / OEE et TRG selon AFNOR NF E60-182 & JIPM.
 * - TRS (Taux de Rendement Synthétique) = Temps Utile / Temps Requis = D × P × Q
 * - TRG (Taux de Rendement Global)     = Temps Utile / Temps d'Ouverture
 */

export interface OEEInput {
  openingHours: number;
  plannedStops: number;
  breakdownHours: number;
  changeoverHours: number;
  nominalCadencePerMin: number;
  totalProduced: number;
  scrapPieces: number;
  hourlyCost: number;
}

export interface OEEResults {
  requiredHours: number;
  operatingHours: number;
  netOperatingHours: number;
  usefulHours: number;
  availabilityRate: number;
  performanceRate: number;
  qualityRate: number;
  trs: number;
  trg: number;
  breakdownCost: number;
  changeoverCost: number;
  slowSpeedHours: number;
  slowSpeedCost: number;
  scrapCost: number;
  totalLostEuros: number;
}

export const CAS2_OEE_DEFAULTS: OEEInput = {
  openingHours: 500,
  plannedStops: 40,
  breakdownHours: 42,
  changeoverHours: 38,
  nominalCadencePerMin: 120,
  totalProduced: 2150000,
  scrapPieces: 48000,
  hourlyCost: 450,
};

export function computeOEEMetrics(input: OEEInput): OEEResults {
  const requiredHours = Math.max(input.openingHours - input.plannedStops, 1);
  const operatingHours = Math.max(requiredHours - (input.breakdownHours + input.changeoverHours), 0);
  const availabilityRate = (operatingHours / requiredHours) * 100;

  const nominalPerHour = Math.max(input.nominalCadencePerMin * 60, 1);
  const netOperatingHours = input.totalProduced / nominalPerHour;
  const performanceRate = operatingHours > 0 ? Math.min((netOperatingHours / operatingHours) * 100, 100) : 0;

  const goodPieces = Math.max(input.totalProduced - input.scrapPieces, 0);
  const qualityRate = input.totalProduced > 0 ? (goodPieces / input.totalProduced) * 100 : 0;
  const usefulHours = goodPieces / nominalPerHour;

  const trs = (availabilityRate / 100) * (performanceRate / 100) * (qualityRate / 100) * 100;
  const trg = input.openingHours > 0 ? (usefulHours / input.openingHours) * 100 : 0;

  const breakdownCost = input.breakdownHours * input.hourlyCost;
  const changeoverCost = input.changeoverHours * input.hourlyCost;
  const slowSpeedHours = Math.max(operatingHours - netOperatingHours, 0);
  const slowSpeedCost = slowSpeedHours * input.hourlyCost;
  const scrapHours = input.scrapPieces / nominalPerHour;
  const scrapCost = scrapHours * input.hourlyCost;
  const totalLostEuros = breakdownCost + changeoverCost + slowSpeedCost + scrapCost;

  const round2 = (v: number) => Math.round(v * 100) / 100;

  return {
    requiredHours,
    operatingHours,
    netOperatingHours: round2(netOperatingHours),
    usefulHours: round2(usefulHours),
    availabilityRate: round2(availabilityRate),
    performanceRate: round2(performanceRate),
    qualityRate: round2(qualityRate),
    trs: round2(trs),
    trg: round2(trg),
    breakdownCost,
    changeoverCost,
    slowSpeedHours: round2(slowSpeedHours),
    slowSpeedCost,
    scrapCost,
    totalLostEuros: Math.round(totalLostEuros),
  };
}
