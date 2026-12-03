import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SKF_6312_SPEC,
  BEARING_PRESETS,
  computeBearingFrequencies,
} from '../../src/utils/bearingKinematics.ts';

describe('Cinématique des roulements — Lot 1.1 (SKF 6312)', () => {
  it('calcule les fréquences exactes du SKF 6312 à 1 480 tr/min (ISO 13373-2)', () => {
    const res = computeBearingFrequencies(SKF_6312_SPEC);

    assert.equal(res.rpm, 1480);
    assert.equal(res.fr, 24.67);
    assert.equal(res.orderBpfi, 4.936);
    assert.equal(res.orderBpfo, 3.064);
    assert.equal(res.orderBsf, 2.02);
    assert.equal(res.orderFtf, 0.383);

    assert.equal(res.bpfi, 121.75);
    assert.equal(res.bpfo, 75.58);
    assert.equal(res.bsf, 49.83);
    assert.equal(res.ftf, 9.45);
    assert.equal(res.bpfiMinusFr, 97.08);
    assert.equal(res.bpfiPlusFr, 146.42);
  });

  it('respecte les identités cinématiques fondamentales BPFI+BPFO=Z*fr et BPFO=Z*FTF', () => {
    for (const preset of BEARING_PRESETS) {
      const res = computeBearingFrequencies(preset);
      const frExact = preset.rpm / 60;
      assert.ok(Math.abs((res.bpfi + res.bpfo) - preset.nbBalls * frExact) <= 0.03);
      assert.ok(Math.abs(res.bpfo - preset.nbBalls * res.ftf) <= preset.nbBalls * 0.01);
    }
  });

  it('rejette une géométrie ou une vitesse invalide', () => {
    assert.throws(() =>
      computeBearingFrequencies({ ...SKF_6312_SPEC, rpm: -10 })
    );
    assert.throws(() =>
      computeBearingFrequencies({ ...SKF_6312_SPEC, nbBalls: 0 })
    );
    assert.throws(() =>
      computeBearingFrequencies({ ...SKF_6312_SPEC, ballDiameterMm: 100, pitchDiameterMm: 95 })
    );
  });
});
