import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CAS3_AIR_DEFAULTS,
  computeCompressedAirSavings,
  computeMotorReplacementSavings,
} from '../../src/utils/energyMetrics.ts';

describe('Performance énergétique ISO 50001 — Lot 1.3 (Cas 3)', () => {
  it('synchronise les économies air comprimé avec cas3_generer.py', () => {
    const res = computeCompressedAirSavings(CAS3_AIR_DEFAULTS);
    assert.equal(res.leakKwhSaved, 194851);
    assert.equal(res.filterKwhSaved, 54944);
    assert.equal(res.setpointKwhSaved, 41208);
    assert.equal(res.totalKwhSaved, 291003);
    assert.equal(res.totalEurosSaved, 46560);
    assert.equal(res.paybackMonths, 3.7);
    assert.equal(res.co2TonnesAvoidedYear, 15.13);
  });

  it('calcule correctement le gain de remplacement moteur IE1 -> IE4', () => {
    const res = computeMotorReplacementSavings({
      motorPowerKw: 55,
      motorHoursYear: 6000,
      motorLoadPercent: 80,
      currentMotorEtaPercent: 91.5,
      newMotorEtaPercent: 96.0,
      motorReplacementCapex: 5200,
      electricityCostPerKwh: 0.16,
      co2FactorGPerKwh: 52,
    });
    assert.ok(res.kwhSavedYear > 13000 && res.kwhSavedYear < 14000);
    assert.ok(res.paybackMonths > 20 && res.paybackMonths < 35);
  });
});
