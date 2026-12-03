/**
 * Calculs normalisés de performance énergétique ISO 50001 / ISO 50006.
 * Partagé entre le calculateur React et le Cas 3 (Centrale air comprimé 250 kW).
 */

export interface CompressedAirSavingsInput {
  baselineKwhYear: number;
  initialLeakRatePercent: number;
  targetLeakRatePercent: number;
  filterDeltaPBar: number;
  setpointDeltaPBar: number;
  capexEur: number;
  electricityCostPerKwh: number;
  co2FactorGPerKwh: number;
}

export interface CompressedAirSavingsResult {
  leakKwhSaved: number;
  filterKwhSaved: number;
  setpointKwhSaved: number;
  pressureKwhSaved: number;
  totalKwhSaved: number;
  savingsPctOfBaseline: number;
  leakEurosSaved: number;
  pressureEurosSaved: number;
  totalEurosSaved: number;
  co2TonnesAvoidedYear: number;
  paybackMonths: number;
}

export interface MotorSavingsInput {
  motorPowerKw: number;
  motorHoursYear: number;
  motorLoadPercent: number;
  currentMotorEtaPercent: number;
  newMotorEtaPercent: number;
  motorReplacementCapex: number;
  electricityCostPerKwh: number;
  co2FactorGPerKwh: number;
}

export interface MotorSavingsResult {
  kwhSavedYear: number;
  eurosSavedYear: number;
  co2TonnesAvoidedYear: number;
  paybackMonths: number;
}

export const CAS3_AIR_DEFAULTS: CompressedAirSavingsInput = {
  baselineKwhYear: 1176000,
  initialLeakRatePercent: 31.67,
  targetLeakRatePercent: 8.0,
  filterDeltaPBar: 0.8,
  setpointDeltaPBar: 0.6,
  capexEur: 14200,
  electricityCostPerKwh: 0.16,
  co2FactorGPerKwh: 52,
};

/**
 * Calcule les économies d'une centrale d'air comprimé :
 * 1. Colmatage des fuites (élasticité énergétique charge/vide = 0.70)
 * 2. Réduction de pression (7% d'économie électrique par bar abattu sur la base résiduelle)
 */
export function computeCompressedAirSavings(
  input: CompressedAirSavingsInput
): CompressedAirSavingsResult {
  const baseline = Math.max(input.baselineKwhYear, 0);
  const deltaLeakRate = Math.max(input.initialLeakRatePercent - input.targetLeakRatePercent, 0) / 100;
  const leakKwhSaved = Math.round(baseline * deltaLeakRate * 0.7);

  const residualKwh = Math.max(baseline - leakKwhSaved, 0);
  const filterKwhSaved = Math.round(residualKwh * (Math.max(input.filterDeltaPBar, 0) * 0.07));
  const setpointKwhSaved = Math.round(residualKwh * (Math.max(input.setpointDeltaPBar, 0) * 0.07));
  const pressureKwhSaved = filterKwhSaved + setpointKwhSaved;

  const totalKwhSaved = leakKwhSaved + pressureKwhSaved;
  const savingsPctOfBaseline = baseline > 0 ? (totalKwhSaved / baseline) * 100 : 0;

  const leakEurosSaved = Math.round(leakKwhSaved * input.electricityCostPerKwh);
  const pressureEurosSaved = Math.round(pressureKwhSaved * input.electricityCostPerKwh);
  const totalEurosSaved = Math.round(totalKwhSaved * input.electricityCostPerKwh);
  const co2TonnesAvoidedYear = (totalKwhSaved * (input.co2FactorGPerKwh / 1000)) / 1000;
  const paybackMonths = totalEurosSaved > 0 ? (input.capexEur / totalEurosSaved) * 12 : 0;

  return {
    leakKwhSaved,
    filterKwhSaved,
    setpointKwhSaved,
    pressureKwhSaved,
    totalKwhSaved,
    savingsPctOfBaseline: Math.round(savingsPctOfBaseline * 10) / 10,
    leakEurosSaved,
    pressureEurosSaved,
    totalEurosSaved,
    co2TonnesAvoidedYear: Math.round(co2TonnesAvoidedYear * 100) / 100,
    paybackMonths: Math.round(paybackMonths * 10) / 10,
  };
}

export function computeMotorReplacementSavings(input: MotorSavingsInput): MotorSavingsResult {
  const pShaft = input.motorPowerKw * (input.motorLoadPercent / 100);
  const pElecInitial = pShaft / (input.currentMotorEtaPercent / 100);
  const pElecNew = pShaft / (input.newMotorEtaPercent / 100);
  const deltaKw = Math.max(pElecInitial - pElecNew, 0);

  const kwhSavedYear = deltaKw * input.motorHoursYear;
  const eurosSavedYear = kwhSavedYear * input.electricityCostPerKwh;
  const co2TonnesAvoidedYear = (kwhSavedYear * (input.co2FactorGPerKwh / 1000)) / 1000;
  const paybackMonths = eurosSavedYear > 0 ? (input.motorReplacementCapex / eurosSavedYear) * 12 : 0;

  return {
    kwhSavedYear: Math.round(kwhSavedYear),
    eurosSavedYear: Math.round(eurosSavedYear),
    co2TonnesAvoidedYear: Math.round(co2TonnesAvoidedYear * 100) / 100,
    paybackMonths: Math.round(paybackMonths * 10) / 10,
  };
}
