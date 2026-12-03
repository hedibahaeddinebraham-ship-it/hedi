/**
 * Cinématique normalisée des paliers à roulement (ISO 13373-2 / Harris).
 * Hypothèse : bague extérieure fixe, bague intérieure tournante à la fréquence fr = N / 60,
 * contact ponctuel sans glissement macroscopique.
 */

export interface BearingGeometryInput {
  rpm: number;
  nbBalls: number;
  ballDiameterMm: number;
  pitchDiameterMm: number;
  contactAngleDeg: number;
}

export interface BearingPresetSpec extends BearingGeometryInput {
  name: string;
}

export interface BearingKinematicResults {
  rpm: number;
  fr: number;
  bpfo: number;
  bpfi: number;
  bsf: number;
  ftf: number;
  orderBpfo: number;
  orderBpfi: number;
  orderBsf: number;
  orderFtf: number;
  bpfiMinusFr: number;
  bpfiPlusFr: number;
}

/**
 * Caractéristiques catalogue réelles du roulement rigide à billes SKF 6312 :
 * Alésage 60 mm, diamètre extérieur 130 mm, largeur 31 mm,
 * Z = 8 billes de 22.225 mm (7/8"), diamètre primitif Dm = 95.0 mm, angle α = 0°.
 */
export const SKF_6312_SPEC: BearingPresetSpec = {
  name: 'SKF 6312 (Cas 1 - Moteur 55kW)',
  rpm: 1480,
  nbBalls: 8,
  ballDiameterMm: 22.225,
  pitchDiameterMm: 95.0,
  contactAngleDeg: 0,
};

export const BEARING_PRESETS: BearingPresetSpec[] = [
  SKF_6312_SPEC,
  { name: 'SKF 6205 (Moteur standard 4kW)', rpm: 1480, nbBalls: 9, ballDiameterMm: 7.94, pitchDiameterMm: 38.5, contactAngleDeg: 0 },
  { name: 'SKF 7310-BEP (Contact oblique)', rpm: 1480, nbBalls: 12, ballDiameterMm: 17.46, pitchDiameterMm: 80.0, contactAngleDeg: 40 },
  { name: 'FAG 22216 (Rouleaux sphériques)', rpm: 1480, nbBalls: 16, ballDiameterMm: 20.0, pitchDiameterMm: 105.0, contactAngleDeg: 12 },
];

/**
 * Calcule les ordres et fréquences caractéristiques de défaut (BPFO, BPFI, BSF, FTF).
 */
export function computeBearingFrequencies(input: BearingGeometryInput): BearingKinematicResults {
  const { rpm, nbBalls, ballDiameterMm, pitchDiameterMm, contactAngleDeg } = input;
  if (rpm < 0) {
    throw new RangeError('La vitesse de rotation rpm doit être positive ou nulle.');
  }
  if (nbBalls < 1) {
    throw new RangeError('Le nombre d’éléments roulants nbBalls doit être >= 1.');
  }
  if (ballDiameterMm <= 0 || pitchDiameterMm <= ballDiameterMm) {
    throw new RangeError('Géométrie invalide : pitchDiameterMm doit être > ballDiameterMm > 0.');
  }

  const frExact = rpm / 60;
  const alphaRad = (contactAngleDeg * Math.PI) / 180;
  const geomRatio = (ballDiameterMm / pitchDiameterMm) * Math.cos(alphaRad);

  const orderBpfo = (nbBalls / 2) * (1 - geomRatio);
  const orderBpfi = (nbBalls / 2) * (1 + geomRatio);
  const orderBsf = (pitchDiameterMm / (2 * ballDiameterMm)) * (1 - Math.pow(geomRatio, 2));
  const orderFtf = 0.5 * (1 - geomRatio);

  const bpfoExact = orderBpfo * frExact;
  const bpfiExact = orderBpfi * frExact;
  const bsfExact = orderBsf * frExact;
  const ftfExact = orderFtf * frExact;

  const round2 = (v: number) => Math.round(v * 100) / 100;
  const round3 = (v: number) => Math.round(v * 1000) / 1000;

  return {
    rpm,
    fr: round2(frExact),
    bpfo: round2(bpfoExact),
    bpfi: round2(bpfiExact),
    bsf: round2(bsfExact),
    ftf: round2(ftfExact),
    orderBpfo: round3(orderBpfo),
    orderBpfi: round3(orderBpfi),
    orderBsf: round3(orderBsf),
    orderFtf: round3(orderFtf),
    bpfiMinusFr: round2(bpfiExact - frExact),
    bpfiPlusFr: round2(bpfiExact + frExact),
  };
}
