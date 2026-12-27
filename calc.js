'use strict';

// Philippines Domestic Parcel Volumetric Weight & Pouch Tier Engine.
// Covers PHLPost, LBC Express, and J&T Express Philippines domestic rules.
// Uses integer 0.1 mm (mm10) and integer grams (g) to eliminate floating-point drift.

const LAW_META = Object.freeze({
  region: 'PH',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'PHLPost / LBC Express / J&T Express Philippines',
  officialUrl: 'https://phlpost.gov.ph/'
});

const MAX_CM = 300;
const MAX_IN = 120;
const MAX_KG = 200;

const COURIERS = Object.freeze({
  jnt: Object.freeze({
    id: 'jnt',
    name: 'J&T Express PH',
    shortName: 'J&T',
    defaultDivisor: 3500,
    maxSideCm: 150,
    maxSumCm: 300,
    maxWeightGrams: 50000,
    girthMode: 'sum',
    girthLimitCm: 300,
    tiers: Object.freeze([
      Object.freeze({ id: 'jnt-s', name: 'Pouch Small (A1)', kind: 'pouch', lengthCm: 36.5, widthCm: 16.5, maxBulgeCm: 4.0, maxGrams: 3000, note: 'Flat mailer · XS/S up to 3 kg' }),
      Object.freeze({ id: 'jnt-m', name: 'Pouch Medium (A4)', kind: 'pouch', lengthCm: 36.0, widthCm: 27.0, maxBulgeCm: 5.0, maxGrams: 5000, note: 'A4 mailer · S tier up to 5 kg' }),
      Object.freeze({ id: 'jnt-l', name: 'Pouch Large (A3)', kind: 'pouch', lengthCm: 40.0, widthCm: 37.0, maxBulgeCm: 6.0, maxGrams: 10000, note: 'A3 mailer · M tier up to 10 kg' }),
      Object.freeze({ id: 'jnt-box-l', name: 'Own Box (Express L)', kind: 'box', lengthCm: 60.0, widthCm: 50.0, heightCm: 40.0, maxGrams: 20000, note: 'Custom box · up to 20 kg' }),
      Object.freeze({ id: 'jnt-box-xl', name: 'Own Box (Express XL / Bulky)', kind: 'box', lengthCm: 150.0, widthCm: 100.0, heightCm: 100.0, maxSumCm: 300, maxGrams: 50000, note: 'Max side 150 cm · L+W+H ≤ 300 cm · up to 50 kg' })
    ])
  }),
  lbc: Object.freeze({
    id: 'lbc',
    name: 'LBC Express',
    shortName: 'LBC',
    defaultDivisor: 3500,
    maxSideCm: 150,
    maxSumCm: 300,
    maxWeightGrams: 50000,
    girthMode: 'sum',
    girthLimitCm: 300,
    tiers: Object.freeze([
      Object.freeze({ id: 'lbc-sakto', name: 'N-Pack Sakto', kind: 'pouch', lengthCm: 22.9, widthCm: 19.1, maxBulgeCm: 2.5, maxGrams: 500, note: '9 × 7.5 in · up to 0.5 kg' }),
      Object.freeze({ id: 'lbc-s', name: 'N-Pack Small', kind: 'pouch', lengthCm: 30.5, widthCm: 22.9, maxBulgeCm: 3.5, maxGrams: 1000, note: '12 × 9 in · up to 1 kg' }),
      Object.freeze({ id: 'lbc-m', name: 'N-Pack Medium', kind: 'pouch', lengthCm: 35.6, widthCm: 24.1, maxBulgeCm: 4.5, maxGrams: 2000, note: '14 × 9.5 in · up to 2 kg' }),
      Object.freeze({ id: 'lbc-l', name: 'N-Pack Large', kind: 'pouch', lengthCm: 45.7, widthCm: 30.5, maxBulgeCm: 5.0, maxGrams: 3000, note: '18 × 12 in · up to 3 kg' }),
      Object.freeze({ id: 'lbc-kb-mini', name: 'Kilobox Mini', kind: 'box', lengthCm: 22.9, widthCm: 12.7, heightCm: 7.6, maxGrams: 1000, note: '9 × 5 × 3 in · up to 1 kg' }),
      Object.freeze({ id: 'lbc-kb-slim', name: 'Kilobox Slim', kind: 'box', lengthCm: 40.6, widthCm: 25.4, heightCm: 7.6, maxGrams: 3000, note: '16 × 10 × 3 in · up to 3 kg' }),
      Object.freeze({ id: 'lbc-kb-s', name: 'Kilobox Small', kind: 'box', lengthCm: 30.5, widthCm: 25.4, heightCm: 12.7, maxGrams: 3000, note: '12 × 10 × 5 in · up to 3 kg' }),
      Object.freeze({ id: 'lbc-kb-m', name: 'Kilobox Medium', kind: 'box', lengthCm: 35.6, widthCm: 26.7, heightCm: 17.8, maxGrams: 5000, note: '14 × 10.5 × 7 in · up to 5 kg' }),
      Object.freeze({ id: 'lbc-kb-l', name: 'Kilobox Large', kind: 'box', lengthCm: 43.2, widthCm: 30.5, heightCm: 22.9, maxGrams: 10000, note: '17 × 12 × 9 in · up to 10 kg' }),
      Object.freeze({ id: 'lbc-kb-xl', name: 'Kilobox XL', kind: 'box', lengthCm: 61.0, widthCm: 30.5, heightCm: 20.3, maxGrams: 20000, note: '24 × 12 × 8 in · up to 20 kg' })
    ])
  }),
  phlpost: Object.freeze({
    id: 'phlpost',
    name: 'PHLPost',
    shortName: 'PHLPost',
    defaultDivisor: 5000,
    maxSideCm: 150,
    maxSumCm: 300,
    maxWeightGrams: 20000,
    girthMode: 'girth',
    girthLimitCm: 300,
    tiers: Object.freeze([
      Object.freeze({ id: 'phl-letter', name: 'Printed Matter / Flat Mailer', kind: 'pouch', lengthCm: 35.3, widthCm: 25.0, maxBulgeCm: 2.5, maxGrams: 2000, note: 'B4 flat · up to 2 kg' }),
      Object.freeze({ id: 'phl-small', name: 'Domestic Small Parcel / ePacket', kind: 'box', lengthCm: 60.0, widthCm: 30.0, heightCm: 30.0, maxGrams: 2000, maxSumCm: 90, note: 'L+W+H ≤ 90 cm · max side 60 cm · up to 2 kg' }),
      Object.freeze({ id: 'phl-ems', name: 'Domestic Parcel / EMS Box', kind: 'box', lengthCm: 150.0, widthCm: 75.0, heightCm: 75.0, maxGirthCm: 300, maxGrams: 20000, note: 'L ≤ 150 cm · L + Girth ≤ 300 cm · up to 20 kg' })
    ])
  })
});

const SAMPLE_PRESETS = Object.freeze({
  pouch: Object.freeze({ id: 'pouch', label: 'Apparel Pouch', length: 28, width: 20, height: 3.5, weightKg: 0.65, unit: 'cm', rigidBox: false }),
  shoebox: Object.freeze({ id: 'shoebox', label: 'Shoe Box', length: 33, width: 22, height: 12, weightKg: 1.2, unit: 'cm', rigidBox: true }),
  gadget: Object.freeze({ id: 'gadget', label: 'Phone Box', length: 18, width: 10, height: 5.5, weightKg: 0.45, unit: 'cm', rigidBox: true }),
  bulky: Object.freeze({ id: 'bulky', label: 'Bulky Pillow', length: 48, width: 38, height: 18, weightKg: 0.9, unit: 'cm', rigidBox: true })
});

function parseIsoUtcDate(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isLawReviewDue(nowDate = new Date()) {
  const dueUtc = parseIsoUtcDate(LAW_META.reviewDue);
  if (dueUtc === null) return false;
  const d = nowDate instanceof Date ? nowDate : new Date(nowDate);
  if (Number.isNaN(d.getTime())) return false;
  const todayUtc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return todayUtc > dueUtc;
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function toMm10(value, unit) {
  const maxVal = unit === 'in' ? MAX_IN : MAX_CM;
  const v = clampNumber(value, 0, maxVal, 0);
  // 1 cm = 100 tenth-mm; 1 in = 254 tenth-mm (exact integer conversion).
  return Math.round(v * (unit === 'in' ? 254 : 100));
}

function normalizeConfig(input = {}) {
  const courier = Object.hasOwn(COURIERS, input.courier) ? input.courier : 'jnt';
  const unit = input.unit === 'in' ? 'in' : 'cm';
  const maxDim = unit === 'in' ? MAX_IN : MAX_CM;
  const length = +clampNumber(input.length, 0, maxDim, 33).toFixed(2);
  const width = +clampNumber(input.width, 0, maxDim, 22).toFixed(2);
  const height = +clampNumber(input.height, 0, maxDim, 12).toFixed(2);
  const weightKg = +clampNumber(input.weightKg, 0, MAX_KG, 1.2).toFixed(3);
  const divisor = Number(input.divisor) === 5000 ? 5000 : Number(input.divisor) === 3500 ? 3500 : COURIERS[courier].defaultDivisor;
  const rigidBox = Boolean(input.rigidBox);
  return { courier, unit, length, width, height, weightKg, divisor, rigidBox };
}

function computeVolumetricGrams(lMm10, wMm10, hMm10, divisor) {
  if (lMm10 <= 0 || wMm10 <= 0 || hMm10 <= 0) return 0;
  // mm10^3 / (1000 * divisor) = grams (since 1 cm = 100 mm10 => 1 cm^3 = 1,000,000 mm10^3; 1 kg = 1000 g).
  const num = lMm10 * wMm10 * hMm10;
  return Math.round(num / (1000 * divisor));
}

function checkTierFit(tier, sortedCm, actualGrams, rigidBox) {
  const [d1, d2, d3] = sortedCm;
  const reasons = [];
  let failCode = null;

  if (d1 <= 0 || d2 <= 0 || d3 <= 0) {
    return { ...tier, fits: false, failCode: 'size', reasons: ['Enter non-zero dimensions'] };
  }

  let rigidSkipped = false;
  let weightFailed = false;
  let sizeFailed = false;
  let limitFailed = false;

  if (actualGrams > tier.maxGrams) {
    weightFailed = true;
    reasons.push(`Weight > ${(tier.maxGrams / 1000).toFixed(1)} kg`);
  }

  if (tier.kind === 'pouch') {
    if (rigidBox) {
      rigidSkipped = true;
      reasons.push('Rigid box mode');
    }
    if (d3 > tier.maxBulgeCm) {
      sizeFailed = true;
      reasons.push(`Height ${d3.toFixed(1)} > ${tier.maxBulgeCm.toFixed(1)} cm bulge`);
    }
    // Flat mailer pouch wrap geometry: length needs d1 + d3, width needs d2 + d3.
    const neededL = d1 + d3;
    const neededW = d2 + d3;
    const maxL = Math.max(tier.lengthCm, tier.widthCm);
    const maxW = Math.min(tier.lengthCm, tier.widthCm);
    if (neededL > maxL || neededW > maxW) {
      sizeFailed = true;
      reasons.push(`Wrap ${neededL.toFixed(1)}×${neededW.toFixed(1)} > ${maxL.toFixed(1)}×${maxW.toFixed(1)} cm`);
    }
  } else {
    const boxDims = [tier.lengthCm, tier.widthCm, tier.heightCm].sort((a, b) => b - a);
    if (d1 > boxDims[0] || d2 > boxDims[1] || d3 > boxDims[2]) {
      sizeFailed = true;
      reasons.push(`Exceeds ${boxDims[0].toFixed(1)}×${boxDims[1].toFixed(1)}×${boxDims[2].toFixed(1)} cm`);
    }
    if (tier.maxSumCm && (d1 + d2 + d3) > tier.maxSumCm) {
      limitFailed = true;
      reasons.push(`L+W+H > ${tier.maxSumCm} cm`);
    }
    if (tier.maxGirthCm && (d1 + 2 * (d2 + d3)) > tier.maxGirthCm) {
      limitFailed = true;
      reasons.push(`L+Girth > ${tier.maxGirthCm} cm`);
    }
  }

  if (rigidSkipped) failCode = 'rigid';
  else if (limitFailed) failCode = 'limit';
  else if (sizeFailed) failCode = 'size';
  else if (weightFailed) failCode = 'weight';

  return {
    ...tier,
    fits: reasons.length === 0,
    failCode,
    reasons
  };
}

function evaluateParcel(input) {
  const cfg = normalizeConfig(input);
  const spec = COURIERS[cfg.courier];

  const lMm10 = toMm10(cfg.length, cfg.unit);
  const wMm10 = toMm10(cfg.width, cfg.unit);
  const hMm10 = toMm10(cfg.height, cfg.unit);

  const lCm = lMm10 / 100;
  const wCm = wMm10 / 100;
  const hCm = hMm10 / 100;
  const sortedCm = [lCm, wCm, hCm].sort((a, b) => b - a);

  const actualGrams = Math.round(cfg.weightKg * 1000);
  const vol3500Grams = computeVolumetricGrams(lMm10, wMm10, hMm10, 3500);
  const vol5000Grams = computeVolumetricGrams(lMm10, wMm10, hMm10, 5000);
  const selectedVolGrams = cfg.divisor === 5000 ? vol5000Grams : vol3500Grams;

  const billableGrams = Math.max(actualGrams, selectedVolGrams);
  const billableBy3500Grams = Math.max(actualGrams, vol3500Grams);
  const billableBy5000Grams = Math.max(actualGrams, vol5000Grams);

  const billedBy = selectedVolGrams > actualGrams ? 'volumetric' : 'actual';
  const deltaDivisorGrams = Math.abs(vol3500Grams - vol5000Grams);

  // Dimension limits check (integer mm10 -> cm)
  const maxSideCm = sortedCm[0];
  const sumCm = +(lCm + wCm + hCm).toFixed(2);
  const girthMetricCm = spec.girthMode === 'girth'
    ? +(sortedCm[0] + 2 * (sortedCm[1] + sortedCm[2])).toFixed(2)
    : sumCm;

  const overMaxSide = maxSideCm > spec.maxSideCm;
  const overGirth = girthMetricCm > spec.girthLimitCm;
  const overMaxWeight = actualGrams > spec.maxWeightGrams;
  const withinCourierLimits = !overMaxSide && !overGirth && !overMaxWeight;

  const tierResults = spec.tiers.map(t => checkTierFit(t, sortedCm, actualGrams, cfg.rigidBox));
  const recommendedTier = withinCourierLimits ? (tierResults.find(t => t.fits) || null) : null;
  const useOwnBox = !recommendedTier || recommendedTier.kind === 'box';

  return {
    config: cfg,
    courier: spec,
    dimensionsCm: { length: +lCm.toFixed(2), width: +wCm.toFixed(2), height: +hCm.toFixed(2), sorted: sortedCm.map(v => +v.toFixed(2)) },
    actualGrams,
    vol3500Grams,
    vol5000Grams,
    selectedVolGrams,
    billableGrams,
    billableBy3500Grams,
    billableBy5000Grams,
    deltaDivisorGrams,
    billedBy,
    maxSideCm: +maxSideCm.toFixed(2),
    sumCm,
    girthMetricCm,
    overMaxSide,
    overGirth,
    overMaxWeight,
    withinCourierLimits,
    tierResults,
    recommendedTier,
    useOwnBox
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    COURIERS,
    SAMPLE_PRESETS,
    MAX_CM,
    MAX_IN,
    MAX_KG,
    parseIsoUtcDate,
    isLawReviewDue,
    clampNumber,
    toMm10,
    normalizeConfig,
    computeVolumetricGrams,
    checkTierFit,
    evaluateParcel
  };
}
