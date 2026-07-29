import React, { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Camera,
  ChevronRight,
  ImagePlus,
  Palette,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import './styles.css';
import { celebrityMatches, moodLabels, personalColorRecommendations } from './data/personalColorRecommendations.js';

const swatches = Object.fromEntries(
  Object.entries(personalColorRecommendations).map(([season, data]) => [
    season,
    data.recommendedColors.map((color) => color.hex),
  ]),
);

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getPixelMetrics(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const brightness = (r + g + b) / 3;
  const saturation = max === 0 ? 0 : (max - min) / max;
  const temperature = r + g * 0.35 - b * 1.15;
  const hue =
    max === min
      ? 0
      : max === r
        ? ((g - b) / (max - min) + (g < b ? 6 : 0)) * 60
        : max === g
          ? ((b - r) / (max - min) + 2) * 60
          : ((r - g) / (max - min) + 4) * 60;

  return { brightness, saturation, temperature, hue };
}

function linearizeColor(value) {
  return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
}

function labPivot(value) {
  return value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116;
}

function rgbToLab(r, g, b) {
  const red = linearizeColor(r);
  const green = linearizeColor(g);
  const blue = linearizeColor(b);
  const x = (red * 0.4124 + green * 0.3576 + blue * 0.1805) / 0.95047;
  const y = (red * 0.2126 + green * 0.7152 + blue * 0.0722) / 1;
  const z = (red * 0.0193 + green * 0.1192 + blue * 0.9505) / 1.08883;
  const fx = labPivot(x);
  const fy = labPivot(y);
  const fz = labPivot(z);

  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

const fallbackFaceBox = {
  x: 0.23,
  y: 0.08,
  width: 0.54,
  height: 0.68,
  source: 'fallback',
};

async function detectFaceBox(image) {
  if ('FaceDetector' in window) {
    try {
      const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      const faces = await detector.detect(image);
      const face = faces
        .map((item) => item.boundingBox)
        .sort((first, second) => second.width * second.height - first.width * first.height)[0];

      if (face) {
        return {
          x: clamp(face.x / image.naturalWidth, 0, 1),
          y: clamp(face.y / image.naturalHeight, 0, 1),
          width: clamp(face.width / image.naturalWidth, 0.12, 1),
          height: clamp(face.height / image.naturalHeight, 0.12, 1),
          source: 'face-detector',
        };
      }
    } catch {
      return fallbackFaceBox;
    }
  }

  return fallbackFaceBox;
}

function getRelativeFacePoint(x, y, faceBox) {
  return {
    x: (x - faceBox.x) / faceBox.width,
    y: (y - faceBox.y) / faceBox.height,
  };
}

function isFaceRegion(x, y, faceBox) {
  const point = getRelativeFacePoint(x, y, faceBox);
  const centerX = 0.5;
  const centerY = 0.52;
  const radiusX = 0.42;
  const radiusY = 0.47;

  return (
    point.x >= 0 &&
    point.x <= 1 &&
    point.y >= 0 &&
    point.y <= 1 &&
    Math.pow((point.x - centerX) / radiusX, 2) + Math.pow((point.y - centerY) / radiusY, 2) <= 1
  );
}

function isSkinSampleRegion(x, y, faceBox) {
  const point = getRelativeFacePoint(x, y, faceBox);

  if (!isFaceRegion(x, y, faceBox)) return false;
  if (point.y < 0.18 || point.y > 0.86) return false;
  if (point.x < 0.16 || point.x > 0.84) return false;

  const leftEye = point.y > 0.28 && point.y < 0.45 && point.x > 0.12 && point.x < 0.43;
  const rightEye = point.y > 0.28 && point.y < 0.45 && point.x > 0.57 && point.x < 0.88;
  const brows = point.y > 0.2 && point.y < 0.3 && point.x > 0.16 && point.x < 0.84;
  const noseShadow = point.y > 0.44 && point.y < 0.62 && point.x > 0.44 && point.x < 0.56;
  const mouth = point.y > 0.62 && point.y < 0.82 && point.x > 0.28 && point.x < 0.72;

  return !leftEye && !rightEye && !brows && !noseShadow && !mouth;
}

function getSkinSampleWeight(x, y, faceBox) {
  const point = getRelativeFacePoint(x, y, faceBox);
  const forehead =
    point.y > 0.2 && point.y < 0.34 && point.x > 0.36 && point.x < 0.64;
  const jaw =
    point.y > 0.72 && point.y < 0.84 && point.x > 0.28 && point.x < 0.72;
  const centerCheek =
    point.y > 0.48 &&
    point.y < 0.62 &&
    point.x > 0.28 &&
    point.x < 0.72 &&
    !(point.x > 0.43 && point.x < 0.57);
  const faceEdge = point.x < 0.24 || point.x > 0.76 || point.y > 0.78;

  if (forehead) return 1.45;
  if (jaw) return 1.25;
  if (centerCheek) return 1.1;
  if (faceEdge) return 0.45;
  return 1;
}

function isSkinLikePixel(r, g, b) {
  const { brightness, saturation } = getPixelMetrics(r, g, b);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const rbRatio = r / Math.max(b, 0.01);
  const rgRatio = r / Math.max(g, 0.01);
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = (b - y) * 0.564 + 0.5;
  const cr = (r - y) * 0.713 + 0.5;
  const makeupLikeRed = rgRatio > 1.24 && rbRatio > 1.38 && saturation > 0.28;

  return (
    brightness > 0.24 &&
    brightness < 0.86 &&
    saturation > 0.055 &&
    saturation < 0.42 &&
    max - min > 0.025 &&
    !makeupLikeRed &&
    rbRatio > 0.94 &&
    rbRatio < 1.34 &&
    rgRatio > 0.9 &&
    rgRatio < 1.2 &&
    cb > 0.34 &&
    cb < 0.56 &&
    cr > 0.48 &&
    cr < 0.68
  );
}

function createStats() {
  return {
    totalBrightness: 0,
    totalSaturation: 0,
    totalTemperature: 0,
    brightnessValues: [],
    brightnessWeights: [],
    count: 0,
    weightTotal: 0,
    warmSignal: 0,
    totalLabA: 0,
    totalLabB: 0,
    totalLabChroma: 0,
    totalHue: 0,
    hueWeight: 0,
  };
}

function addPixel(stats, r, g, b, weight = 1) {
  const { brightness, saturation, temperature, hue } = getPixelMetrics(r, g, b);
  const lab = rgbToLab(r, g, b);
  stats.totalBrightness += brightness * weight;
  stats.totalSaturation += saturation * weight;
  stats.totalTemperature += temperature * weight;
  stats.totalLabA += lab.a * weight;
  stats.totalLabB += lab.b * weight;
  stats.totalLabChroma += Math.hypot(lab.a, lab.b) * weight;
  stats.brightnessValues.push(brightness);
  stats.brightnessWeights.push(weight);
  stats.count += 1;
  stats.weightTotal += weight;
  if (saturation > 0.055) {
    stats.totalHue += hue * weight;
    stats.hueWeight += weight;
  }
  if (brightness > 0.24 && saturation > 0.055 && lab.b > 13 && lab.a < 18) {
    stats.warmSignal += weight;
  }
}

function getFaceWhiteBalance(data, size, faceBox) {
  let faceR = 0;
  let faceG = 0;
  let faceB = 0;
  let faceCount = 0;

  for (let i = 0; i < data.length; i += 4) {
    const pixelIndex = i / 4;
    const x = (pixelIndex % size) / size;
    const y = Math.floor(pixelIndex / size) / size;

    if (!isSkinSampleRegion(x, y, faceBox)) continue;

    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;
    if (isSkinLikePixel(r, g, b)) {
      faceR += r;
      faceG += g;
      faceB += b;
      faceCount += 1;
    }
  }

  if (faceCount < 80) {
    return {
      r: 1,
      g: 1,
      b: 1,
      source: 'raw face area',
    };
  }

  const avgR = faceR / faceCount;
  const avgG = faceG / faceCount;
  const avgB = faceB / faceCount;
  const target = (avgR + avgG + avgB) / 3 || 0.5;

  return {
    r: clamp(target / Math.max(avgR, 0.05), 0.97, 1.04),
    g: clamp(target / Math.max(avgG, 0.05), 0.97, 1.04),
    b: clamp(target / Math.max(avgB, 0.05), 0.97, 1.04),
    source: 'average face area',
  };
}

function applyWhiteBalance(r, g, b, balance) {
  const strength = 0.08;

  return {
    r: clamp(r + (r * balance.r - r) * strength, 0, 1),
    g: clamp(g + (g * balance.g - g) * strength, 0, 1),
    b: clamp(b + (b * balance.b - b) * strength, 0, 1),
  };
}

function finalizeStats(stats) {
  if (!stats.count || !stats.weightTotal) {
    return {
      brightness: 0.52,
      saturation: 0.22,
      contrast: 0.12,
      temperature: 0,
      count: 0,
      warmSignalRatio: 0,
      labA: 0,
      labB: 0,
      labChroma: 0,
      hue: 0,
    };
  }

  const brightness = stats.totalBrightness / stats.weightTotal;
  const saturation = stats.totalSaturation / stats.weightTotal;
  const temperature = stats.totalTemperature / stats.weightTotal;
  const labA = stats.totalLabA / stats.weightTotal;
  const labB = stats.totalLabB / stats.weightTotal;
  const labChroma = stats.totalLabChroma / stats.weightTotal;
  const hue = stats.hueWeight ? stats.totalHue / stats.hueWeight : 0;
  const variance =
    stats.brightnessValues.reduce(
      (sum, item, index) => sum + Math.pow(item - brightness, 2) * stats.brightnessWeights[index],
      0,
    ) / stats.weightTotal;

  return {
    brightness,
    saturation,
    contrast: Math.sqrt(variance),
    temperature,
    count: stats.count,
    warmSignalRatio: stats.warmSignal / stats.weightTotal,
    labA,
    labB,
    labChroma,
    hue,
  };
}

const labWarmBaseline = 9;
const labWarmRange = 18;

const typeProfiles = {
  springLight: { brightness: 0.66, saturation: 0.2, contrast: 0.2, warmth: 0.38, labB: 9 },
  springBright: { brightness: 0.58, saturation: 0.32, contrast: 0.38, warmth: 0.46, labB: 11 },
  summerLight: { brightness: 0.68, saturation: 0.17, contrast: 0.2, warmth: 0.26, labB: 6 },
  summerMuted: { brightness: 0.52, saturation: 0.14, contrast: 0.22, warmth: 0.3, labB: 7 },
  autumnMuted: { brightness: 0.48, saturation: 0.19, contrast: 0.28, warmth: 0.66, labB: 17 },
  autumnDeep: { brightness: 0.34, saturation: 0.27, contrast: 0.48, warmth: 0.7, labB: 19 },
  winterBright: { brightness: 0.5, saturation: 0.42, contrast: 0.58, warmth: 0.22, labB: 5 },
  winterDeep: { brightness: 0.32, saturation: 0.3, contrast: 0.55, warmth: 0.22, labB: 5 },
  winterPale: { brightness: 0.72, saturation: 0.14, contrast: 0.2, warmth: 0.2, labB: 4 },
};

async function analyzePixels(image) {
  const canvas = document.createElement('canvas');
  const size = 160;
  const faceBox = await detectFaceBox(image);
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, size, size);
  const { data } = context.getImageData(0, 0, size, size);
  const whiteBalance = getFaceWhiteBalance(data, size, faceBox);

  const skinStats = createStats();
  let facePixelCount = 0;
  let hairBrightnessTotal = 0;
  let hairPixelCount = 0;

  for (let i = 0; i < data.length; i += 4) {
    const balanced = applyWhiteBalance(
      data[i] / 255,
      data[i + 1] / 255,
      data[i + 2] / 255,
      whiteBalance,
    );
    const { r, g, b } = balanced;
    const pixelIndex = i / 4;
    const x = (pixelIndex % size) / size;
    const y = Math.floor(pixelIndex / size) / size;
    const inFaceRegion = isFaceRegion(x, y, faceBox);
    const inSkinRegion = isSkinSampleRegion(x, y, faceBox);

  if (inFaceRegion) {
  facePixelCount += 1;

    if (inSkinRegion && isSkinLikePixel(r, g, b)) {
    addPixel(skinStats, r, g, b, getSkinSampleWeight(x, y, faceBox));
    }

    const point = getRelativeFacePoint(x, y, faceBox);
    const isHairLike =
     point.y < 0.42 &&
     point.x > 0.08 &&
     point.x < 0.92 &&
     Math.max(r, g, b) < 0.28 &&
     getPixelMetrics(r, g, b).saturation < 0.45;

    if (isHairLike) {
      hairBrightnessTotal += (r + g + b) / 3;
      hairPixelCount += 1;
     }
    }
  }

  const skin = finalizeStats(skinStats);
  const skinCoverage = skin.count / Math.max(facePixelCount, 1);
  const sampleScore = clamp(skin.count / 260, 0, 1);
  const coverageScore = clamp((skinCoverage - 0.08) / 0.22, 0, 1);
  const lightingScore = clamp(1 - Math.abs(whiteBalance.r - whiteBalance.b) * 8, 0, 1);
  const exposureScore = skin.brightness > 0.3 && skin.brightness < 0.78 ? 1 : 0.35;
  const confidenceScore = clamp(
    sampleScore * 0.35 + coverageScore * 0.3 + lightingScore * 0.2 + exposureScore * 0.15,
    0,
    1,
  );
  const qualityWarning =
    confidenceScore < 0.45
      ? 'The lighting makes this result less reliable. Try uploading a front-facing photo in soft natural light.'
      : '';

  const hairBrightness = hairPixelCount
  ? hairBrightnessTotal / hairPixelCount
  : 0.25;

  return {
    brightness: clamp(skin.brightness, 0, 1),
    saturation: clamp(skin.saturation, 0, 1),
    contrast: skin.contrast,
    temperature: skin.temperature,
    warmSignalRatio: skin.warmSignalRatio,
    labA: skin.labA,
    labB: skin.labB,
    labChroma: skin.labChroma,
    hue: skin.hue,
    whiteBalance,
    confidence: whiteBalance.source,
    confidenceScore,
    faceSource: faceBox.source,
    qualityWarning,
    skinCoverage,
    hairBrightness,
    hairContrast: clamp(Math.min(skin.brightness - hairBrightness, 0.45), 0, 1),
  };
}

function getMoodDiagnostics(analysis) {
  const brightness = analysis.brightness;
  const saturation = analysis.saturation;
  const contrast = clamp(analysis.contrast * 3, 0, 1);
  const labWarmth = clamp((analysis.labB - labWarmBaseline) / labWarmRange, 0, 1);
  const hueWarmth =
    analysis.hue >= 32 && analysis.hue <= 58
      ? clamp((analysis.hue - 32) / 26, 0, 1) * 0.55
      : 0;
  const signalWarmth = clamp((analysis.warmSignalRatio - 0.24) / 0.36, 0, 1);
  const peachSignal = clamp((analysis.labA * 0.55 + analysis.labB - 8) / 16, 0, 1);
  const coolPinkSignal = clamp((analysis.labA - analysis.labB * 0.55 - 4) / 14, 0, 1);
  const skinClarity =
    clamp((analysis.labChroma - 7.5) / 13, 0, 1);

  const clarity = clamp(skinClarity * 0.6 + analysis.hairContrast * 0.4, 0, 1);  
  const grayness = clamp((10.5 - analysis.labChroma) / 8, 0, 1);
  const warmth = clamp(
  labWarmth * 0.42 +
  hueWarmth * 0.08 +
  signalWarmth * 0.30 +
  peachSignal * 0.38 -
  coolPinkSignal * 0.05,
  0,
  1,
);
  const undertone =
    warmth >= 0.62
      ? 'warm'
      : warmth >= 0.52
        ? 'neutral-warm'
        : warmth >= 0.42
          ? 'neutral'
          : warmth >= 0.32
            ? 'neutral-cool'
            : 'cool';

  const classifyTraits = {
  warmth,
  lightness: brightness,
  clarity,
  mutedness: grayness,
  contrast,
  chroma: analysis.labChroma,
  peach: peachSignal,
  coolPink: coolPinkSignal,
  labB: analysis.labB,
  hairContrast: analysis.hairContrast || 0,
};

const seasonTraits = {
  springLight: {
    warmth: 0.52,
    lightness: 0.68,
    clarity: 0.55,
    mutedness: 0.25,
    contrast: 0.25,
    peach: 0.5,
  },
  springBright: {
    warmth: 0.56,
    lightness: 0.6,
    clarity: 0.75,
    mutedness: 0.15,
    contrast: 0.45,
    peach: 0.55,
  },
  summerLight: {
    warmth: 0.34,
    lightness: 0.68,
    clarity: 0.45,
    mutedness: 0.35,
    contrast: 0.25,
    peach: 0.25,
  },
  summerMuted: {
    warmth: 0.34,
    lightness: 0.55,
    clarity: 0.25,
    mutedness: 0.65,
    contrast: 0.25,
    peach: 0.22,
  },
  autumnMuted: {
    warmth: 0.42,
    lightness: 0.62,
    clarity: 0.42,
    mutedness: 0.35,
    contrast: 0.22,
    peach: 0.6,
  },
  autumnDeep: {
    warmth: 0.66,
    lightness: 0.35,
    clarity: 0.35,
    mutedness: 0.45,
    contrast: 0.55,
    peach: 0.5,
  },
  winterPale: {
    warmth: 0.16,
    lightness: 0.76,
    clarity: 0.68,
    mutedness: 0.12,
    contrast: 0.18,
    peach: 0.03,
  },
  winterBright: {
    warmth: 0.22,
    lightness: 0.55,
    clarity: 0.8,
    mutedness: 0.1,
    contrast: 0.65,
    peach: 0.08,
  },
  winterDeep: {
    warmth: 0.18,
    lightness: 0.22,
    clarity: 0.82,
    mutedness: 0.08,
    contrast: 0.88,
    peach: 0.02,
  },
};

const weights = {
  warmth: 2.1,
  lightness: 0.9,
  clarity: 1.1,
  mutedness: 1.0,
  contrast: 0.75,
  peach: 1.5,
};

const scoreType = ([type, target]) => {
  let distance = 0;

  distance += Math.abs(classifyTraits.warmth - target.warmth) * weights.warmth;
  distance += Math.abs(classifyTraits.lightness - target.lightness) * weights.lightness;
  distance += Math.abs(classifyTraits.clarity - target.clarity) * weights.clarity;
  distance += Math.abs(classifyTraits.mutedness - target.mutedness) * weights.mutedness;
  distance += Math.abs(classifyTraits.contrast - target.contrast) * weights.contrast;
  distance += Math.abs(classifyTraits.peach - target.peach) * weights.peach;

  const isSpring = type.startsWith('spring');
  const isSummer = type.startsWith('summer');
  const isAutumn = type.startsWith('autumn');
  const isWinter = type.startsWith('winter');

  // Warm/cool guard: undertone should matter most, but not hard override.
  if (isSpring && warmth < 0.3 && peachSignal < 0.25) distance += 0.35;
  if (isSummer && warmth > 0.55) distance += 0.3;
  if (isWinter && warmth > 0.42) distance += 0.35;
  if (isAutumn && warmth < 0.36) distance += 0.25;

  // Peach/warm evidence should help spring, but not force it.
  if (isSpring && peachSignal > 0.32 && analysis.labB > 9) distance -= 0.12;
  if ((isSummer || isWinter) && peachSignal > 0.38 && analysis.labB > 10) distance += 0.16;

  // Prevent winter from winning only because of black hair / contrast.
  if (isWinter && coolPinkSignal < 0.35 && warmth > 0.32) distance += 0.15;

  // Prevent summer mute from winning only because photo looks low saturation.
  if (type === 'summerMuted' && clarity > 0.45) distance += 0.18;

  // Deep seasons need genuinely low brightness.
  if (
  type === 'winterDeep' &&
  (clarity < 0.58 || mutedness > 0.32)) {distance += 0.45;}
  if (
  type === 'winterDeep' &&
  brightness > 0.42) {distance += 0.35;}
  if ((type === 'winterDeep' || type === 'autumnDeep') && brightness > 0.5) distance += 0.35;
  
  // Winter should require clear cool evidence, not just black hair or pale skin.
if (isWinter && clarity < 0.62) {
  distance += 0.18;
}

if (isWinter && grayness > 0.36) {
  distance += 0.12;
}

// Peachy, warm, soft-looking skin should support autumn mute.
if (
  type === 'autumnMuted' &&
  peachSignal > 0.48 &&
  signalWarmth > 0.28 &&
  saturation < 0.28
) {
  distance -= 0.45;
}

// Very peachy skin should not be classified as cool light too easily.
if (
  (type === 'summerLight' || type === 'winterPale') &&
  peachSignal > 0.48 &&
  signalWarmth > 0.25
) {
  distance += 0.35;
}

// Spring light should not win just because the image is overexposed.
if (
  type === 'springLight' &&
  brightness > 0.75 &&
  classifyTraits.hairContrast > 0.35
) {
  distance += 0.25;
}

// Bright contrast should support winter bright.
if (
  type === 'winterBright' &&
  brightness > 0.55 &&
  contrast > 0.35 &&
  clarity > 0.45
) {
  distance -= 0.35;
}

// High hair-to-skin contrast should support clear winter types.
if (
  type === 'winterBright' &&
  classifyTraits.hairContrast > 0.34
) {
  distance -= 0.20;
}

if (
  type === 'winterDeep' &&
  classifyTraits.hairContrast > 0.38 &&
  brightness < 0.52
) {
  distance -= 0.25;
}

// Low contrast should support light seasons.
if (
  (type === 'summerLight' || type === 'springLight') &&
  classifyTraits.hairContrast < 0.35
) {
  distance -= 0.20;
}

if (
  isWinter &&
  classifyTraits.hairContrast < 0.22
) {
  distance += 0.18;
}

// If contrast is high, light seasons should not win too easily.
if (
  (type === 'springLight' || type === 'summerLight') &&
  contrast > 0.38
) {
  distance += 0.25;
}

if (type === 'winterPale' && contrast > 0.38) {
  distance += 0.22;
}

if (type === 'winterBright' && contrast < 0.55) {
  distance += 0.25;
}

// Soft, airy, slightly muted faces should lean summer, not winter.
if (isSummer && grayness > 0.25 && clarity < 0.62) {
  distance -= 0.12;
}
  return Math.max(distance, 0.01);
};

const distances = Object.entries(seasonTraits).map(([type, profile]) => ({
  type,
  distance: scoreType([type, profile]),
  profile,
}));

const rawTotal = distances.reduce((sum, item) => sum + Math.exp(-item.distance * 2.8), 0);
const scores = distances
  .map((item) => ({
    type: item.type,
    score: Math.exp(-item.distance * 2.8) / rawTotal,
    profile: item.profile,
  }))
  .sort((first, second) => second.score - first.score);

  return {
    metrics: {
      brightness,
      saturation,
      contrast,
      temperature: analysis.temperature,
      labA: analysis.labA,
      labB: analysis.labB,
      labChroma: analysis.labChroma,
      hue: analysis.hue,

      hairContrast: analysis.hairContrast || 0,
      hairBrightness: analysis.hairBrightness || 0,

      labWarmth,
      hueWarmth,
      warmSignalRatio: analysis.warmSignalRatio,
      peachSignal,
      coolPinkSignal,
      clarity,
      grayness,
      warmth,
      undertone,
      confidenceScore: analysis.confidenceScore,
      skinCoverage: analysis.skinCoverage,
      source: analysis.confidence,
      faceSource: analysis.faceSource,
    },
    scores,
    winner: scores[0].type,
  };
}

function getMood(analysis) {
  if (!analysis) return 'summerMuted';
  if (analysis.confidenceScore < 0.45) return null;
  return getMoodDiagnostics(analysis).winner;
}

function getRecommendations(mood) {
  if (!mood) {
    return {
      lip: 'Recommendations are paused because confidence is low.',
      blush: 'Try a front-facing photo in natural light.',
      eyes: 'Make sure visible skin is not covered by strong makeup, hair, or shadows.',
      hair: 'Avoid filters, colored lighting, and backlight.',
      outfit: 'Upload another photo to get a more stable palette.',
    };
  }

  return {
    lip: 'Lip products and color chips are ready.',
    blush: 'Blush products and color chips are ready.',
    eyes: 'Eyeshadow products and color chips are ready.',
    hair: 'Use the recommended palette as a styling reference.',
    outfit: 'Clothing colors, jewelry, and colors to avoid are listed below.',
  };
}

function getMoodExplanation(mood, analysis) {
  if (!analysis) return 'Upload a photo to analyze likely face and skin-tone pixels first.';
  if (analysis.qualityWarning) return analysis.qualityWarning;

  const sourceText =
    analysis.faceSource === 'face-detector'
      ? 'Browser face detection located the face, then the app sampled likely skin pixels while avoiding eyes, lips, hair, clothing, and background.'
      : 'Face detection was unavailable, so the app sampled likely skin pixels from a centered face area.';
  const lightingText = `Lighting was lightly balanced using the ${analysis.whiteBalance?.source || 'skin area'}.`;
  const brightnessText =
    analysis.brightness > 0.6 ? 'high brightness' : analysis.brightness < 0.42 ? 'low brightness' : 'balanced brightness';
  const contrastText = analysis.contrast > 0.2 ? 'defined contrast' : 'soft contrast';
  const chromaText = analysis.saturation > 0.32 ? 'clear saturation' : 'muted saturation';
  const diagnostics = getMoodDiagnostics(analysis);
  const warmth = diagnostics.metrics.warmth;
  const tempText =
    warmth > 0.58
      ? 'warm undertone'
      : warmth < 0.34
        ? 'cool undertone'
        : 'neutral undertone';

  return `${lightingText} ${sourceText} The image reads as ${brightnessText}, ${contrastText}, ${chromaText}, and a ${tempText}. That combination is closest to ${moodLabels[mood]}.`;
}

function metricLabel(value, labels) {
  if (value < 0.34) return labels[0];
  if (value < 0.67) return labels[1];
  return labels[2];
}

function formatNumber(value) {
  return Number.isFinite(value) ? value.toFixed(3) : '0.000';
}

function formatPercent(value) {
  return Number.isFinite(value) ? `${Math.round(value * 100)}%` : '0%';
}

function App() {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState('');
  const [previewAspect, setPreviewAspect] = useState('');
  const [fileName, setFileName] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const finalMood = useMemo(() => getMood(analysis), [analysis]);
  const diagnostics = useMemo(
    () => (analysis ? getMoodDiagnostics(analysis) : null),
    [analysis],
  );
  const moodExplanation = useMemo(
    () => getMoodExplanation(finalMood, analysis),
    [finalMood, analysis],
  );
  const recommendations = useMemo(
    () => getRecommendations(finalMood),
    [finalMood],
  );
  const seasonRecommendation = finalMood ? personalColorRecommendations[finalMood] : null;

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setIsAnalyzing(true);
    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = () => {
      const photo = reader.result;
      setPreview(photo);

      const image = new Image();
      image.onload = async () => {
        setPreviewAspect(`${image.naturalWidth} / ${image.naturalHeight}`);
        try {
          setAnalysis(await analyzePixels(image));
        } finally {
          setIsAnalyzing(false);
        }
      };
      image.onerror = () => {
        setAnalysis(null);
        setIsAnalyzing(false);
      };
      image.src = photo;
    };

    reader.onerror = () => {
      setAnalysis(null);
      setIsAnalyzing(false);
    };

    reader.readAsDataURL(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  const resetPhoto = () => {
    setPreview('');
    setPreviewAspect('');
    setFileName('');
    setAnalysis(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openCamera = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
      },
    });

    streamRef.current = stream;
    setCameraOpen(true);

    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    }, 100);
  } catch (err) {
    console.error(err);
    alert("Camera access is not available.");
  }
};

const closeCamera = () => {
  streamRef.current?.getTracks().forEach((track) => track.stop());
  setCameraOpen(false);
};

const capturePhoto = () => {
  const canvas = document.createElement("canvas");

  canvas.width = videoRef.current.videoWidth;
  canvas.height = videoRef.current.videoHeight;

  const ctx = canvas.getContext("2d");

  ctx.drawImage(
    videoRef.current,
    0,
    0,
    canvas.width,
    canvas.height
  );

  canvas.toBlob((blob) => {
    const file = new File(
      [blob],
      "camera-photo.jpg",
      { type: "image/jpeg" }
    );

    handleFile(file);
  });

  closeCamera();
};

  return (
    <main className="app-shell">
      <section className="top-bar" aria-label="MoodMirror header">
        <div className="brand-mark">
          <Sparkles size={18} aria-hidden="true" />
          <span>MoodMirror</span>
        </div>
        <button
          className="icon-button"
          type="button"
          aria-label="Open camera mode"
          onClick={openCamera}
        >
          <Camera size={19} aria-hidden="true" />
        </button>
      </section>

      <section className="workspace">
        <div className="upload-panel">
          <div className="intro">
            <p className="eyebrow">Mood analyzer</p>
            <h1>Upload a selfie to find your color season</h1>
          </div>

          <button
            className={`dropzone ${preview ? 'has-preview' : ''} ${isDragging ? 'is-dragging' : ''}`}
            style={previewAspect ? { '--preview-aspect': previewAspect } : undefined}
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragEnter={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setIsDragging(false);
            }}
            onDrop={handleDrop}
          >
            {preview ? (
              <>
                <img src={preview} alt="Uploaded selfie preview" />
                <span className="change-photo">Change photo</span>
              </>
            ) : (
              <span className="dropzone-empty">
                <ImagePlus size={34} aria-hidden="true" />
                <span>{isDragging ? 'Drop it here' : 'Upload photo'}</span>
                <small>For best accuracy, avoid yellow indoor light, filters, and backlight.</small>
              </span>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="user"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />

          <div className="file-row">
            <span>{fileName || 'JPG, PNG, or HEIC image'}</span>
            {preview && (
              <button type="button" onClick={resetPhoto} aria-label="Remove photo">
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

      </section>

      {(preview || isAnalyzing) && (
        <section className="results-grid">
          <article className="result-card mood-card">
            <div className="card-heading">
              <Wand2 size={20} aria-hidden="true" />
              <span>Your Color Season</span>
            </div>
            <div className="mood-name">
              {isAnalyzing
                ? 'Analyzing...'
                : analysis
                  ? finalMood
                    ? moodLabels[finalMood]
                    : 'Result paused'
                  : 'Waiting for photo'}
            </div>
            {finalMood && (
              <div className="swatches" aria-label={`${finalMood} color palette`}>
                {swatches[finalMood].map((color) => (
                  <span key={color} style={{ backgroundColor: color }} />
                ))}
              </div>
            )}
            <p className="mood-explanation">{moodExplanation}</p>
            <div className="analysis-strip">
              <Metric
                label="Brightness"
                value={analysis ? analysis.brightness : 0.55}
                text={
                  analysis
                    ? metricLabel(analysis.brightness, ['Low', 'Balanced', 'Bright'])
                    : 'Waiting'
                }
              />
              <Metric
                label="Contrast"
                value={analysis ? clamp(analysis.contrast * 3, 0, 1) : 0.48}
                text={
                  analysis
                    ? metricLabel(clamp(analysis.contrast * 3, 0, 1), [
                        'Soft',
                        'Defined',
                        'Strong',
                      ])
                    : 'Waiting'
                }
              />
              <Metric
                label="Saturation"
                value={analysis ? clamp(analysis.saturation * 2, 0, 1) : 0.42}
                text={
                  analysis
                    ? metricLabel(clamp(analysis.saturation * 2, 0, 1), [
                        'Muted',
                        'Fresh',
                        'Clear',
                      ])
                    : 'Waiting'
                }
              />
              <Metric
                label="Temperature"
                value={diagnostics ? diagnostics.metrics.warmth : 0.5}
                text={
                  diagnostics
                    ? metricLabel(diagnostics.metrics.warmth, [
                        'Cool',
                        'Neutral',
                        'Warm',
                      ])
                    : 'Waiting'
                }
              />
            </div>
          </article>

          <article className="result-card recommendations">
            <div className="card-heading">
              <Palette size={20} aria-hidden="true" />
              <span>Recommendations</span>
            </div>
            {finalMood ? (
              <>
                <CelebrityMatch mood={finalMood} />
                <div className="recommendation-cards">
                  <ColorCard
                    type="recommended"
                    title="Recommended Colors"
                    colors={seasonRecommendation.recommendedColors}
                  />
                  <ProductCard
                    type="lip"
                    title="Lips"
                    products={seasonRecommendation.lips}
                    colors={seasonRecommendation.recommendedColors.slice(2, 6)}
                  />
                  <ProductCard
                    type="blush"
                    title="Blushes"
                    products={seasonRecommendation.blushes}
                    colors={seasonRecommendation.recommendedColors.slice(3, 7)}
                  />
                  <ProductCard
                    type="eyes"
                    title="Eyeshadows"
                    products={seasonRecommendation.eyeshadows}
                    colors={seasonRecommendation.recommendedColors.slice(0, 4)}
                  />
                  <ColorCard
                    type="clothing"
                    title="Clothing Colors"
                    colors={seasonRecommendation.clothingColors}
                  />
                  <TextCard
                    type="jewelry"
                    title="Jewelry"
                    items={seasonRecommendation.jewelry}
                  />
                  <ColorCard
                    type="avoid"
                    title="Avoid Colors"
                    colors={seasonRecommendation.avoidColors}
                  />
                </div>
              </>
            ) : (
              <>
                <Recommendation title="Lip color" value={recommendations.lip} />
                <Recommendation title="Blush" value={recommendations.blush} />
                <Recommendation title="Eye makeup" value={recommendations.eyes} />
                <Recommendation title="Hair color" value={recommendations.hair} />
                <Recommendation title="Outfit palette" value={recommendations.outfit} />
              </>
            )}
          </article>

          {diagnostics && (
            <article className="result-card debug-card">
              <div className="card-heading">
                <Sparkles size={20} aria-hidden="true" />
                <span>Analysis Debug</span>
              </div>
              <div className="debug-metrics">
                <DebugMetric label="brightness" value={diagnostics.metrics.brightness} />
                <DebugMetric label="saturation" value={diagnostics.metrics.saturation} />
                <DebugMetric label="contrast" value={diagnostics.metrics.contrast} />
                <DebugMetric label="hair contrast" value={diagnostics.metrics.hairContrast}/>
                <DebugMetric label="hair brightness" value={diagnostics.metrics.hairBrightness}/>
                <DebugMetric label="Lab a" value={diagnostics.metrics.labA} />
                <DebugMetric label="Lab b" value={diagnostics.metrics.labB} />
                <DebugMetric label="Lab chroma" value={diagnostics.metrics.labChroma} />
                <DebugMetric label="hue" value={diagnostics.metrics.hue} />
                <DebugMetric label="Lab warmth" value={diagnostics.metrics.labWarmth} />
                <DebugMetric label="warm signal" value={diagnostics.metrics.warmSignalRatio} />
                <DebugMetric label="peach" value={diagnostics.metrics.peachSignal} />
                <DebugMetric label="cool pink" value={diagnostics.metrics.coolPinkSignal} />
                <DebugMetric label="clarity" value={diagnostics.metrics.clarity} />
                <DebugMetric label="grayness" value={diagnostics.metrics.grayness} />
                <DebugMetric label="warmth" value={diagnostics.metrics.warmth} />
                <DebugMetric label="confidence" value={diagnostics.metrics.confidenceScore} />
                <DebugMetric label="skin coverage" value={diagnostics.metrics.skinCoverage} />
              </div>
              <div className="debug-meta">
                <span>source: {diagnostics.metrics.source}</span>
                <span>face: {diagnostics.metrics.faceSource}</span>
                <span>undertone: {diagnostics.metrics.undertone}</span>
                <span>Lab warmth baseline: {labWarmBaseline}</span>
                <span>type score: confidence share</span>
              </div>
              <div className="score-list">
                {diagnostics.scores.map(({ type, score }, index) => (
                  <div className="score-row" key={type}>
                    <span>
                      {index + 1}. {moodLabels[type]}
                    </span>
                    <strong>{formatPercent(score)}</strong>
                  </div>
                ))}
              </div>
            </article>
          )}
        </section>
      )}
      {cameraOpen && (
        <div className="camera-modal">
          <div className="camera-box">

            <video
              ref={videoRef}
              autoPlay
              playsInline
            />

            <div className="camera-actions">
              <button
                className="capture-button"
                onClick={capturePhoto}
              >
                Take photo
              </button>

              <button
                className="close-button"
                onClick={closeCamera}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}


    </main>
  );
}

function Metric({ label, value, text }) {
  return (
    <div className="metric">
      <div className="metric-top">
        <span>{label}</span>
        <strong>{text}</strong>
      </div>
      <div className="meter" aria-hidden="true">
        <span style={{ width: `${clamp(value, 0.08, 1) * 100}%` }} />
      </div>
    </div>
  );
}

function DebugMetric({ label, value }) {
  return (
    <div className="debug-metric">
      <span>{label}</span>
      <strong>{formatNumber(value)}</strong>
    </div>
  );
}

function Recommendation({ title, value }) {
  return (
    <div className="recommendation-row">
      <div>
        <span>{title}</span>
        <p>{value}</p>
      </div>
      <ChevronRight size={17} aria-hidden="true" />
    </div>
  );
}

function CelebrityMatch({ mood }) {
  return (
    <div className="celebrity-match">
      <span className="mini-label">Celebrity Match</span>
      <h2>Style references for {moodLabels[mood]}</h2>
      <div className="celebrity-list">
        {celebrityMatches[mood].map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
    </div>
  );
}

function ProductCard({ type, title, products, colors }) {
  return (
    <div className={`recommendation-card ${type}`}>
      <div className="recommendation-card-top">
        <span className="mini-label">{title}</span>
        <div className="mini-swatches" aria-hidden="true">
          {colors.map((color) => (
            <span key={color.hex} style={{ backgroundColor: color.hex }} />
          ))}
        </div>
      </div>
      <ul className="product-list">
        {products.map((product) => (
          <li key={`${product.brand}-${product.productName}-${product.shadeName}`}>
            <strong>{product.brand}</strong>
            <span>{product.productName}</span>
            <em>{product.shadeName}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ColorCard({ type, title, colors }) {
  return (
    <div className={`recommendation-card ${type}`}>
      <div className="recommendation-card-top">
        <span className="mini-label">{title}</span>
      </div>
      <div className="named-swatches">
        {colors.map((color) => (
          <div className="named-swatch" key={`${color.name}-${color.hex}`}>
            <span style={{ backgroundColor: color.hex }} aria-hidden="true" />
            <div>
              <strong>{color.name}</strong>
              <small>{color.hex}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TextCard({ type, title, items }) {
  return (
    <div className={`recommendation-card ${type}`}>
      <div className="recommendation-card-top">
        <span className="mini-label">{title}</span>
      </div>
      <div className="tag-list">
        {items.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
