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

const moodLabels = {
  springLight: '봄 라이트',
  springBright: '봄 브라이트',
  summerLight: '여름 라이트',
  summerMute: '여름 뮤트',
  autumnMute: '가을 뮤트',
  autumnDeep: '가을 딥',
  winterBright: '겨울 브라이트',
  winterDeep: '겨울 딥',
  winterPale: '겨울 페일',
};

const swatches = {
  springLight: [
    '#fff7dc',
    '#ffe8c7',
    '#ffd8b8',
    '#ffc7ad',
    '#f9aaa1',
    '#f6c6c8',
    '#f7d78b',
    '#ffe16f',
    '#bfe6ae',
    '#98c99d',
    '#a7ddd3',
    '#8fc7e8',
    '#fff1b8',
    '#ffd1da',
    '#ffb7c5',
    '#ffc98b',
    '#dff0a7',
    '#c8e8be',
    '#b8e0f2',
    '#f7f0e4',
  ],
  springBright: [
    '#fff7cf',
    '#ffd447',
    '#ffba32',
    '#ff8a3d',
    '#ff6f61',
    '#ff4f8b',
    '#f22f5c',
    '#34b67a',
    '#00a884',
    '#20b9c9',
    '#3b82f6',
    '#ffffff',
    '#ffef5c',
    '#ff9f1c',
    '#ff477e',
    '#ff3366',
    '#7bdc3a',
    '#00c76f',
    '#11d3d3',
    '#2f5cff',
  ],
  summerLight: [
    '#ffffff',
    '#f5f6ff',
    '#e6efff',
    '#dbe8ff',
    '#c9d7f0',
    '#f5dcea',
    '#efcfe0',
    '#d8c7e8',
    '#c8d9e8',
    '#dceeea',
    '#d7d8e6',
    '#b8c5dc',
    '#f9edf6',
    '#f2d8e8',
    '#e3d7f2',
    '#cfe4ff',
    '#c7e6f1',
    '#d7efe7',
    '#e8e7f2',
    '#ccd6ea',
  ],
  summerMute: [
    '#efe8e4',
    '#d8cfc8',
    '#c9b8c0',
    '#b999a6',
    '#a98999',
    '#a9b4bd',
    '#93a2ad',
    '#8d8f9a',
    '#879c9a',
    '#a9afa2',
    '#7a8596',
    '#6f7988',
    '#e5d8d5',
    '#d2bfc7',
    '#bd9ead',
    '#9f8fa3',
    '#8fa0ac',
    '#7d9396',
    '#9aa08f',
    '#5f6978',
  ],
  autumnMute: [
    '#eadcc0',
    '#e1d2b2',
    '#c7a27a',
    '#b58b65',
    '#9f7558',
    '#b77b4e',
    '#9b5f3f',
    '#8d5939',
    '#7f8a63',
    '#6f7750',
    '#a88b3f',
    '#7b6b55',
    '#d8bd8a',
    '#c9915f',
    '#a96c45',
    '#91583a',
    '#b07a35',
    '#8d7d3f',
    '#69784a',
    '#6a5b49',
  ],
  autumnDeep: [
    '#f1dcc0',
    '#b0783f',
    '#9b5a2e',
    '#743f2b',
    '#5a2f24',
    '#6f1f28',
    '#862d32',
    '#4f2b2d',
    '#4d4a2b',
    '#39422d',
    '#2f261f',
    '#1f1b17',
    '#c18a4a',
    '#8f4728',
    '#6b3625',
    '#4a241d',
    '#7c1f2d',
    '#5e2f40',
    '#313b27',
    '#191614',
  ],
  winterBright: [
    '#ffffff',
    '#f2f0f4',
    '#101114',
    '#f60049',
    '#ff174f',
    '#ff2aa1',
    '#7c3cff',
    '#0047ff',
    '#006eff',
    '#00a5b8',
    '#00c2a8',
    '#ffe500',
    '#ff005d',
    '#d600ff',
    '#5f00ff',
    '#001eff',
    '#00e0ff',
    '#00ff8a',
    '#b7ff00',
    '#ff2d2d',
  ],
  winterDeep: [
    '#f2f0f4',
    '#d9e2f3',
    '#17151c',
    '#24212b',
    '#34214a',
    '#4e245c',
    '#7d1034',
    '#5b0f2d',
    '#0a3f57',
    '#0d5361',
    '#17372e',
    '#111827',
    '#efeaf6',
    '#4b174f',
    '#66153d',
    '#8a1438',
    '#1f2a44',
    '#123a4f',
    '#0f2e38',
    '#090a0f',
  ],
  winterPale: [
    '#ffffff',
    '#f8fbff',
    '#f5f6ff',
    '#edf4ff',
    '#dbe8ff',
    '#dce9f5',
    '#f1dff2',
    '#ead9ef',
    '#e5eef4',
    '#d8e6f0',
    '#c9d2e9',
    '#cfd5e6',
    '#fbf7ff',
    '#f4e9fb',
    '#efdff8',
    '#e6f2ff',
    '#d6ecff',
    '#e8f7f7',
    '#edf0fa',
    '#dfe3f1',
  ],
};

const recommendationMap = {
  springLight: {
    lip: '맑은 피치 핑크, 살구 코랄, 투명한 코랄 밤',
    blush: '페일 피치나 라이트 코랄을 넓고 옅게',
    eyes: '밝은 베이지, 샴페인, 부드러운 브라운 라인',
    hair: '라이트 브라운, 밀크 브라운, 밝은 웜 브라운',
    outfit: '크림, 라이트 옐로, 피치, 민트, 밝은 베이지',
  },
  springBright: {
    lip: '브라이트 코랄, 비비드 피치, 맑은 레드 오렌지',
    blush: '생기 있는 코랄이나 피치 핑크를 또렷하게',
    eyes: '골드 쉬머, 맑은 브라운, 또렷한 컬링',
    hair: '골든 브라운, 캐러멜 브라운, 밝은 코퍼 브라운',
    outfit: '선명한 코랄, 옐로, 그린, 아이보리, 클리어 오렌지',
  },
  summerLight: {
    lip: '라이트 핑크, 페일 로즈, 투명한 쿨 핑크',
    blush: '연한 라벤더 핑크나 베이비 핑크',
    eyes: '라이트 토프, 로즈 베이지, 은은한 실버 쉬머',
    hair: '애쉬 브라운, 쿨 베이지 브라운, 소프트 블랙',
    outfit: '화이트, 라이트 블루, 라벤더, 쿨 핑크, 연그레이',
  },
  summerMute: {
    lip: '뮤트 로즈, 말린 장미, 소프트 모브',
    blush: '그레이시한 로즈나 차분한 핑크 베이지',
    eyes: '토프, 그레이 브라운, 번진 듯한 소프트 라인',
    hair: '애쉬 브라운, 매트 브라운, 그레이시 브라운',
    outfit: '더스티 핑크, 라이트 그레이시 블루, 모브, 소프트 네이비',
  },
  autumnMute: {
    lip: '칠리 로즈, 브릭 베이지, 차분한 테라코타',
    blush: '진저, 누드 피치, 톤다운 코랄',
    eyes: '카멜 브라운, 올리브 브라운, 매트 음영',
    hair: '초콜릿 브라운, 카키 브라운, 딥 베이지 브라운',
    outfit: '카멜, 올리브, 브릭, 머스터드, 웜 그레이',
  },
  autumnDeep: {
    lip: '딥 브릭, 레드 브라운, 칠리 와인',
    blush: '딥 피치 브라운이나 톤다운 로즈',
    eyes: '에스프레소 브라운, 카키, 깊은 골드 포인트',
    hair: '다크 초콜릿, 에스프레소, 딥 코퍼 브라운',
    outfit: '다크 브라운, 딥 카키, 버건디, 러스트, 크림',
  },
  winterBright: {
    lip: '비비드 레드, 푸시아 핑크, 클리어 체리',
    blush: '맑고 선명한 쿨 핑크를 깨끗하게',
    eyes: '블랙 라인, 실버 포인트, 선명한 대비',
    hair: '블루 블랙, 제트 블랙, 고대비 다크 브라운',
    outfit: '블랙, 옵틱 화이트, 로열 블루, 푸시아, 선명한 레드',
  },
  winterDeep: {
    lip: '딥 플럼, 와인, 버건디 레드',
    blush: '차분한 베리나 깊은 로즈를 절제해서',
    eyes: '스모키 그레이, 블랙 브라운, 또렷한 음영',
    hair: '블루 블랙, 딥 애쉬 브라운, 쿨 다크 브라운',
    outfit: '블랙, 차콜, 딥 네이비, 와인, 아이시 화이트',
  },
  winterPale: {
    lip: '페일 핑크, 아이시 로즈, 투명한 쿨 핑크 글로스',
    blush: '아주 옅은 라벤더 핑크를 얇게',
    eyes: '아이시 베이지, 라이트 그레이, 깨끗한 속눈썹',
    hair: '소프트 블랙, 쿨 다크 브라운, 애쉬 브라운',
    outfit: '아이시 핑크, 화이트, 페일 블루, 라이트 실버 그레이',
  },
};

const recommendationDetails = {
  springLight: {
    lip: { color: '#ffc7ad', shade: 'Peach Coral', products: ['Rom&nd Glasting Color Gloss 01', 'Peripera Ink Mood Glowy Tint 03', 'BBIA Glow Lip Tint 01'] },
    blush: { color: '#ffd1da', shade: 'Clear Baby Peach', products: ['Dasique Blending Mood Cheek 01', 'Rom&nd Better Than Cheek Peach Chip'] },
    eyes: { colors: ['#fff1b8', '#ffe8c7', '#8f6b54'], shade: 'Champagne beige + soft brown line' },
    hair: { color: '#b9805a', shade: 'Milk Brown' },
    outfit: { colors: ['#fff7dc', '#ffd8b8', '#bfe6ae', '#8fc7e8'], shade: 'Cream, peach, mint, light sky blue' },
  },
  springBright: {
    lip: { color: '#ff6f61', shade: 'Bright Coral Red', products: ['BBIA Last Velvet Tint 12', 'Rom&nd Juicy Lasting Tint 22', 'Peripera Ink Mood Glowy Tint 05'] },
    blush: { color: '#ff9f8c', shade: 'Clear Coral Pink', products: ['Dasique Blending Mood Cheek 02', 'CLIO Air Blur Whip Blush Coral'] },
    eyes: { colors: ['#fff7cf', '#ffd447', '#6b3f24'], shade: 'Gold shimmer + clear brown' },
    hair: { color: '#b56b35', shade: 'Caramel Brown' },
    outfit: { colors: ['#fff7cf', '#ffba32', '#ff6f61', '#34b67a'], shade: 'Ivory, vivid yellow, coral, clear green' },
  },
  summerLight: {
    lip: { color: '#efcfe0', shade: 'Light Cool Pink', products: ['Rom&nd Dewyful Water Tint 13', 'Peripera Water Bare Tint 07', 'Laka Fruity Glam Tint 103'] },
    blush: { color: '#f5dcea', shade: 'Baby Lavender Pink', products: ['Dasique Blending Mood Cheek Cool Pink', 'Rom&nd Better Than Cheek Blueberry Chip'] },
    eyes: { colors: ['#f5f6ff', '#d8c7e8', '#7b7183'], shade: 'Rose beige + light taupe' },
    hair: { color: '#6f645f', shade: 'Ash Beige Brown' },
    outfit: { colors: ['#ffffff', '#dbe8ff', '#f5dcea', '#d8c7e8'], shade: 'White, light blue, lavender, cool pink' },
  },
  summerMute: {
    lip: { color: '#b999a6', shade: 'Muted Rose', products: ['Rom&nd Zero Velvet Tint 19', 'BBIA Last Velvet Tint 25', 'Peripera Ink Velvet 17'] },
    blush: { color: '#c9b8c0', shade: 'Dusty Rose Beige', products: ['Dasique Blending Mood Cheek 04', 'Rom&nd Better Than Cheek Pear Chip'] },
    eyes: { colors: ['#efe8e4', '#a9b4bd', '#5f6978'], shade: 'Taupe + soft gray brown' },
    hair: { color: '#5f5751', shade: 'Matte Ash Brown' },
    outfit: { colors: ['#d2bfc7', '#8fa0ac', '#9f8fa3', '#5f6978'], shade: 'Dusty pink, gray blue, mauve, soft navy' },
  },
  autumnMute: {
    lip: { color: '#a96c45', shade: 'Brick Beige', products: ['Rom&nd Zero Velvet Tint 23', 'BBIA Last Velvet Tint 23', 'Peripera Ink Mood Matte 13'] },
    blush: { color: '#c9915f', shade: 'Ginger Nude Peach', products: ['3CE Mood Recipe Face Blush Nude Peach', 'Rom&nd Better Than Cheek Ginger Night'] },
    eyes: { colors: ['#eadcc0', '#b58b65', '#6a5b49'], shade: 'Camel brown + olive shadow' },
    hair: { color: '#4b3328', shade: 'Chocolate Brown' },
    outfit: { colors: ['#c7a27a', '#7f8a63', '#9b5f3f', '#a88b3f'], shade: 'Camel, olive, brick, mustard' },
  },
  autumnDeep: {
    lip: { color: '#7c1f2d', shade: 'Deep Brick Wine', products: ['Rom&nd Zero Velvet Tint 24', 'BBIA Last Velvet Tint 20', '3CE Blur Water Tint Sepia'] },
    blush: { color: '#9b5a2e', shade: 'Deep Peach Brown', products: ['3CE Mood Recipe Face Blush Rose Beige', 'Rom&nd Better Than Cheek Fig Chip'] },
    eyes: { colors: ['#f1dcc0', '#8f4728', '#191614'], shade: 'Espresso brown + deep gold point' },
    hair: { color: '#241713', shade: 'Dark Chocolate' },
    outfit: { colors: ['#5a2f24', '#39422d', '#6f1f28', '#f1dcc0'], shade: 'Dark brown, deep khaki, burgundy, cream' },
  },
  winterBright: {
    lip: { color: '#f60049', shade: 'Clear Cherry Red', products: ['Rom&nd Juicy Lasting Tint 12', 'Peripera Ink Mood Glowy Tint 12', 'Laka Fruity Glam Tint 115'] },
    blush: { color: '#ff4fa3', shade: 'Clear Cool Pink', products: ['CLIO Air Blur Whip Blush Pink', 'Dasique Blending Mood Cheek Cool Blending'] },
    eyes: { colors: ['#ffffff', '#101114', '#00e0ff'], shade: 'Black liner + icy shimmer' },
    hair: { color: '#0a0b10', shade: 'Blue Black' },
    outfit: { colors: ['#ffffff', '#101114', '#0047ff', '#f60049'], shade: 'Optic white, black, royal blue, fuchsia' },
  },
  winterDeep: {
    lip: { color: '#7d1034', shade: 'Deep Plum Wine', products: ['Rom&nd Blur Fudge Tint 06', 'BBIA Last Velvet Tint 36', '3CE Velvet Lip Tint Daffodil'] },
    blush: { color: '#8a1438', shade: 'Deep Berry Rose', products: ['Dasique Blending Mood Cheek Berry Smoothie', 'Rom&nd Better Than Cheek Vine Nude'] },
    eyes: { colors: ['#f2f0f4', '#34214a', '#090a0f'], shade: 'Smoky gray + black brown' },
    hair: { color: '#08090c', shade: 'Jet Black' },
    outfit: { colors: ['#17151c', '#111827', '#7d1034', '#d9e2f3'], shade: 'Black, deep navy, wine, icy white' },
  },
  winterPale: {
    lip: { color: '#efdff8', shade: 'Icy Pink Gloss', products: ['Rom&nd Glasting Water Gloss 00', 'Peripera Water Bare Tint 06', 'Laka Fruity Glam Tint 101'] },
    blush: { color: '#ead9ef', shade: 'Pale Lavender Pink', products: ['Dasique Pastel Blusher Lavender', 'Rom&nd Better Than Cheek Blueberry Chip'] },
    eyes: { colors: ['#ffffff', '#dbe8ff', '#cfd5e6'], shade: 'Icy beige + clean lashes' },
    hair: { color: '#2d3038', shade: 'Soft Black' },
    outfit: { colors: ['#ffffff', '#edf4ff', '#f1dff2', '#dfe3f1'], shade: 'White, pale blue, icy pink, silver gray' },
  },
};

const celebrityMatches = {
  springLight: [ 'Winter(aespa)', 'Song Hyekyo', 'Sulli'],
  springBright: ['IU', 'Suzy', 'Joy(Red Velvet)', 'Chuu'],
  summerLight: ['Taeyeon(SNSD)', 'Nayeon(TWICE)','Jang Wonyoung'],
  summerMute: ['Kim Taeri', 'Kim Jiwon', 'Kim Go-eun'],
  autumnMute: ['Jennie(Blackpink)', 'Rosé(Blackpink)', 'Shin Se-kyung'],
  autumnDeep: ['Lee Hyori', 'Kim Yoojung', 'Han Ye-seul'],
  winterBright: ['Karina(aespa)', 'Chungha', 'Cheayoung(TWICE)'],
  winterDeep: ['Jisoo(Blackpink)', 'Seo Yeji', 'Kim Hyesoo'],
  winterPale: ['Kim Minjoo', "Yuna(ITZY)"],
};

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
      source: '얼굴 영역 원본',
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
    source: '얼굴 영역 평균',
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
  summerMute: { brightness: 0.52, saturation: 0.14, contrast: 0.22, warmth: 0.3, labB: 7 },
  autumnMute: { brightness: 0.48, saturation: 0.19, contrast: 0.28, warmth: 0.66, labB: 17 },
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
      ? '조명 때문에 정확도가 낮을 수 있습니다. 자연광 정면 사진을 다시 업로드해주세요.'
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
  labWarmth * 0.62 +
  hueWarmth * 0.12 +
  signalWarmth * 0.22 +
  peachSignal * 0.24 -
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
  summerMute: {
    warmth: 0.34,
    lightness: 0.55,
    clarity: 0.25,
    mutedness: 0.65,
    contrast: 0.25,
    peach: 0.22,
  },
  autumnMute: {
    warmth: 0.62,
    lightness: 0.48,
    clarity: 0.25,
    mutedness: 0.6,
    contrast: 0.35,
    peach: 0.45,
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
  warmth: 2.8,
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
  if (isAutumn && warmth < 0.45) distance += 0.35;

  // Peach/warm evidence should help spring, but not force it.
  if (isSpring && peachSignal > 0.32 && analysis.labB > 9) distance -= 0.12;
  if ((isSummer || isWinter) && peachSignal > 0.38 && analysis.labB > 10) distance += 0.16;

  // Prevent winter from winning only because of black hair / contrast.
  if (isWinter && coolPinkSignal < 0.35 && warmth > 0.32) distance += 0.15;

  // Prevent summer mute from winning only because photo looks low saturation.
  if (type === 'summerMute' && clarity > 0.45) distance += 0.18;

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
  if (!analysis) return 'summerMute';
  if (analysis.confidenceScore < 0.45) return null;
  return getMoodDiagnostics(analysis).winner;
}

function getRecommendations(mood) {
  if (!mood) {
    return {
      lip: '신뢰도가 낮아 추천을 보류했어요.',
      blush: '자연광에서 얼굴이 정면으로 보이는 사진을 다시 업로드해 주세요.',
      eyes: '눈/입술/머리카락보다 피부 영역이 잘 보이는 사진이 좋아요.',
      hair: '필터, 강한 색조명, 역광은 피해주세요.',
      outfit: '재업로드 후 더 안정적인 팔레트를 보여줄게요.',
    };
  }

  const base = recommendationMap[mood];

  return {
    lip: base.lip,
    blush: base.blush,
    eyes: base.eyes,
    hair: base.hair,
    outfit: base.outfit,
  };
}

function getMoodExplanation(mood, analysis) {
  if (!analysis) return '사진을 업로드하면 얼굴 후보 영역과 피부색 픽셀을 우선 분석해 결과를 보여줘요.';
  if (analysis.qualityWarning) return analysis.qualityWarning;

  const sourceText =
    analysis.faceSource === 'face-detector'
      ? '브라우저 얼굴 감지로 얼굴 위치를 잡고, 눈/입술/머리카락/옷/배경을 제외한 피부 후보 픽셀만 분석했어요.'
      : '얼굴 감지 기능을 사용할 수 없어 중앙 얼굴 후보 영역에서 피부 후보 픽셀만 분석했어요.';
  const lightingText = `${analysis.whiteBalance?.source || '피부 영역'}을 기준으로 조명 색감을 약하게 보정했어요.`;
  const brightnessText =
    analysis.brightness > 0.6 ? '밝기가 높고' : analysis.brightness < 0.42 ? '밝기가 낮고' : '밝기가 균형 있고';
  const contrastText = analysis.contrast > 0.2 ? '대비가 또렷하며' : '대비가 부드러우며';
  const chromaText = analysis.saturation > 0.32 ? '채도가 선명하게' : '채도가 차분하게';
  const diagnostics = getMoodDiagnostics(analysis);
  const warmth = diagnostics.metrics.warmth;
  const tempText =
    warmth > 0.58
      ? '따뜻한 색감으로'
      : warmth < 0.34
        ? '차가운 색감으로'
        : '중립적인 색감으로';

  return `${lightingText} ${sourceText} ${brightnessText}, ${contrastText}, ${chromaText} 보이고 ${tempText} 읽혔어요. 이 조합이 ${moodLabels[mood]}에 가장 가까워서 이 결과를 냈습니다.`;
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
    alert("카메라를 사용할 수 없습니다.");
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
            <h1>🫧 오늘의 컬러 무드 사진을 업로드하고 찾아보세요 🫧</h1>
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
                <span className="change-photo">사진 변경</span>
              </>
            ) : (
              <span className="dropzone-empty">
                <ImagePlus size={34} aria-hidden="true" />
                <span>{isDragging ? '여기에 놓기' : '사진 업로드'}</span>
                <small>정확한 정보를 위해 노란 조명이나, 역광은 피해주세요!</small>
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
            <span>{fileName || 'JPG, PNG, HEIC 이미지'}</span>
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
              <span>분석된 퍼스널컬러</span>
            </div>
            <div className="mood-name">
              {isAnalyzing
                ? '분석 중...'
                : analysis
                  ? finalMood
                    ? moodLabels[finalMood]
                    : '분석 보류'
                  : '사진 대기'}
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
                label="밝기"
                value={analysis ? analysis.brightness : 0.55}
                text={
                  analysis
                    ? metricLabel(analysis.brightness, ['낮음', '균형', '밝음'])
                    : '대기'
                }
              />
              <Metric
                label="대비"
                value={analysis ? clamp(analysis.contrast * 3, 0, 1) : 0.48}
                text={
                  analysis
                    ? metricLabel(clamp(analysis.contrast * 3, 0, 1), [
                        '부드러움',
                        '선명함',
                        '강함',
                      ])
                    : '대기'
                }
              />
              <Metric
                label="채도"
                value={analysis ? clamp(analysis.saturation * 2, 0, 1) : 0.42}
                text={
                  analysis
                    ? metricLabel(clamp(analysis.saturation * 2, 0, 1), [
                        '차분함',
                        '생기',
                        '선명함',
                      ])
                    : '대기'
                }
              />
              <Metric
                label="온도"
                value={diagnostics ? diagnostics.metrics.warmth : 0.5}
                text={
                  diagnostics
                    ? metricLabel(diagnostics.metrics.warmth, [
                        '쿨',
                        '중립',
                        '웜',
                      ])
                    : '대기'
                }
              />
            </div>
          </article>

          <article className="result-card recommendations">
            <div className="card-heading">
              <Palette size={20} aria-hidden="true" />
              <span>추천 결과</span>
            </div>
            {finalMood ? (
              <>
                <CelebrityMatch mood={finalMood} />
                <div className="recommendation-cards">
                  <RecommendationCard type="lip" title="Lip" data={recommendationDetails[finalMood].lip} />
                  <RecommendationCard type="blush" title="Blush" data={recommendationDetails[finalMood].blush} />
                  <RecommendationCard type="eyes" title="Eye Makeup" data={recommendationDetails[finalMood].eyes} />
                  <RecommendationCard type="hair" title="Hair Color" data={recommendationDetails[finalMood].hair} />
                  <RecommendationCard type="outfit" title="Outfit Palette" data={recommendationDetails[finalMood].outfit} />
                </div>
              </>
            ) : (
              <>
                <Recommendation title="립 컬러" value={recommendations.lip} />
                <Recommendation title="블러셔" value={recommendations.blush} />
                <Recommendation title="아이 메이크업" value={recommendations.eyes} />
                <Recommendation title="헤어 컬러" value={recommendations.hair} />
                <Recommendation title="옷 팔레트" value={recommendations.outfit} />
              </>
            )}
          </article>

          {diagnostics && (
            <article className="result-card debug-card">
              <div className="card-heading">
                <Sparkles size={20} aria-hidden="true" />
                <span>분석 디버그</span>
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
                📸 사진 찍기
              </button>

              <button
                className="close-button"
                onClick={closeCamera}
              >
                닫기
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
      <h2>{moodLabels[mood]} 무드와 비슷한 이미지</h2>
      <div className="celebrity-list">
        {celebrityMatches[mood].map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
    </div>
  );
}

function RecommendationCard({ type, title, data }) {
  const colors = data.colors || [data.color];

  return (
    <div className={`recommendation-card ${type}`}>
      <div className="recommendation-card-top">
        <span className="mini-label">{title}</span>
        <div className="mini-swatches" aria-hidden="true">
          {colors.map((color) => (
            <span key={color} style={{ backgroundColor: color }} />
          ))}
        </div>
      </div>
      <h3>{data.shade}</h3>
      {data.products && (
        <ul>
          {data.products.map((product) => (
            <li key={product}>{product}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
