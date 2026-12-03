import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CAS2_OEE_DEFAULTS, computeOEEMetrics } from '../../src/utils/oeeMetrics.ts';

describe('Métriques TRS / TRG — Lot 1.2 (Cas 2)', () => {
  it('calcule TRS = 63.47% et TRG = 58.39% selon la décision D1', () => {
    const res = computeOEEMetrics(CAS2_OEE_DEFAULTS);
    assert.equal(res.requiredHours, 460);
    assert.equal(res.operatingHours, 380);
    assert.equal(res.availabilityRate, 82.61);
    assert.equal(res.performanceRate, 78.58);
    assert.equal(res.qualityRate, 97.77);
    assert.equal(res.trs, 63.47);
    assert.equal(res.trg, 58.39);
  });

  it('vérifie la cohérence entre D×P×Q et TRS sur un scénario cible TPM', () => {
    const res = computeOEEMetrics({
      openingHours: 500,
      plannedStops: 40,
      breakdownHours: 20,
      changeoverHours: 21.4,
      nominalCadencePerMin: 120,
      totalProduced: 2766000,
      scrapPieces: 27660,
      hourlyCost: 450,
    });
    const product = (res.availabilityRate / 100) * (res.performanceRate / 100) * (res.qualityRate / 100) * 100;
    assert.ok(Math.abs(product - res.trs) <= 0.05);
    assert.ok(res.trs > res.trg);
  });
});
