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
  springLight: ['#ffe8c7', '#ffd5bd', '#f6a6a4', '#fff4d8', '#98c99d'],
  springBright: ['#ffba32', '#ff6f61', '#ff4f8b', '#34b67a', '#fff7cf'],
  summerLight: ['#e6efff', '#f5dcea', '#c9d7f0', '#d8c7e8', '#ffffff'],
  summerMute: ['#c9b8c0', '#a9b4bd', '#d8cfc8', '#8d8f9a', '#6f7988'],
  autumnMute: ['#c7a27a', '#9f7558', '#b58b65', '#7f8a63', '#e1d2b2'],
  autumnDeep: ['#5a2f24', '#743f2b', '#2f261f', '#6f1f28', '#b0783f'],
  winterBright: ['#f60049', '#0047ff', '#00a5b8', '#ffffff', '#101114'],
  winterDeep: ['#17151c', '#34214a', '#7d1034', '#0a3f57', '#f2f0f4'],
  winterPale: ['#f5f6ff', '#dbe8ff', '#f1dff2', '#c9d2e9', '#ffffff'],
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

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getPixelMetrics(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const brightness = (r + g + b) / 3;
  const saturation = max === 0 ? 0 : (max - min) / max;
  const temperature = r + g * 0.35 - b * 1.15;

  return { brightness, saturation, temperature };
}

function isFaceRegion(x, y) {
  const centerX = 0.5;
  const centerY = 0.38;
  const radiusX = 0.27;
  const radiusY = 0.34;

  return (
    Math.pow((x - centerX) / radiusX, 2) + Math.pow((y - centerY) / radiusY, 2) <= 1
  );
}

function isCheekRegion(x, y) {
  const leftCheek =
    Math.pow((x - 0.38) / 0.13, 2) + Math.pow((y - 0.48) / 0.12, 2) <= 1;
  const rightCheek =
    Math.pow((x - 0.62) / 0.13, 2) + Math.pow((y - 0.48) / 0.12, 2) <= 1;
  return leftCheek || rightCheek;
}

function isSkinLikePixel(r, g, b) {
  const { brightness, saturation } = getPixelMetrics(r, g, b);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const makeupLikeRed = r > g * 1.32 && r > b * 1.45 && saturation > 0.34;

  return (
    brightness > 0.18 &&
    brightness < 0.92 &&
    saturation > 0.1 &&
    saturation < 0.46 &&
    max - min > 0.04 &&
    !makeupLikeRed &&
    r > b * 1.04 &&
    r >= g * 0.86 &&
    g > b * 0.72
  );
}

function createStats() {
  return {
    totalBrightness: 0,
    totalSaturation: 0,
    totalTemperature: 0,
    brightnessValues: [],
    count: 0,
  };
}

function addPixel(stats, r, g, b) {
  const { brightness, saturation, temperature } = getPixelMetrics(r, g, b);
  stats.totalBrightness += brightness;
  stats.totalSaturation += saturation;
  stats.totalTemperature += temperature;
  stats.brightnessValues.push(brightness);
  stats.count += 1;
}

function getWhiteBalance(data) {
  let fullR = 0;
  let fullG = 0;
  let fullB = 0;
  let brightR = 0;
  let brightG = 0;
  let brightB = 0;
  let fullCount = 0;
  let brightCount = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;
    const { brightness, saturation } = getPixelMetrics(r, g, b);

    if (brightness > 0.12 && brightness < 0.96) {
      fullR += r;
      fullG += g;
      fullB += b;
      fullCount += 1;
    }

    if (brightness > 0.58 && brightness < 0.96 && saturation < 0.38) {
      brightR += r;
      brightG += g;
      brightB += b;
      brightCount += 1;
    }
  }

  const useBright = brightCount > 80;
  const count = useBright ? brightCount : Math.max(fullCount, 1);
  const avgR = (useBright ? brightR : fullR) / count;
  const avgG = (useBright ? brightG : fullG) / count;
  const avgB = (useBright ? brightB : fullB) / count;
  const target = (avgR + avgG + avgB) / 3 || 0.5;

  return {
    r: clamp(target / Math.max(avgR, 0.05), 0.74, 1.34),
    g: clamp(target / Math.max(avgG, 0.05), 0.74, 1.34),
    b: clamp(target / Math.max(avgB, 0.05), 0.74, 1.34),
    source: useBright ? '밝은 중립 영역' : '전체 사진 평균',
  };
}

function applyWhiteBalance(r, g, b, balance) {
  return {
    r: clamp(r * balance.r, 0, 1),
    g: clamp(g * balance.g, 0, 1),
    b: clamp(b * balance.b, 0, 1),
  };
}

function finalizeStats(stats) {
  if (!stats.count) {
    return {
      brightness: 0.52,
      saturation: 0.22,
      contrast: 0.12,
      temperature: 0,
      count: 0,
    };
  }

  const brightness = stats.totalBrightness / stats.count;
  const saturation = stats.totalSaturation / stats.count;
  const temperature = stats.totalTemperature / stats.count;
  const variance =
    stats.brightnessValues.reduce((sum, item) => sum + Math.pow(item - brightness, 2), 0) /
    stats.count;

  return {
    brightness,
    saturation,
    contrast: Math.sqrt(variance),
    temperature,
    count: stats.count,
  };
}

function analyzePixels(image) {
  const canvas = document.createElement('canvas');
  const size = 160;
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, size, size);
  const { data } = context.getImageData(0, 0, size, size);
  const whiteBalance = getWhiteBalance(data);

  const fullStats = createStats();
  const faceStats = createStats();
  const skinStats = createStats();
  const cheekSkinStats = createStats();
  const backgroundStats = createStats();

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
    const inFaceRegion = isFaceRegion(x, y);

    addPixel(fullStats, r, g, b);

    if (inFaceRegion) {
      addPixel(faceStats, r, g, b);
      if (isSkinLikePixel(r, g, b)) {
        addPixel(skinStats, r, g, b);
        if (isCheekRegion(x, y)) addPixel(cheekSkinStats, r, g, b);
      }
    } else {
      addPixel(backgroundStats, r, g, b);
    }
  }

  const full = finalizeStats(fullStats);
  const face = finalizeStats(faceStats);
  const skin = finalizeStats(skinStats);
  const cheekSkin = finalizeStats(cheekSkinStats);
  const background = finalizeStats(backgroundStats);
  const source = cheekSkin.count > 40 ? cheekSkin : skin.count > 140 ? skin : face.count ? face : full;
  const lightingOffset = background.brightness - 0.52;
  const backgroundTemperatureOffset = clamp(background.temperature, -0.18, 0.18);

  return {
    brightness: clamp(source.brightness - lightingOffset * 0.5, 0, 1),
    saturation: clamp(source.saturation - background.saturation * 0.18, 0, 1),
    contrast: source.contrast,
    temperature: source.temperature - backgroundTemperatureOffset * 0.55,
    background,
    whiteBalance,
    confidence: cheekSkin.count > 40 ? 'cheek' : skin.count > 140 ? 'skin' : 'face',
    skinCoverage: skin.count / Math.max(face.count, 1),
  };
}

function getMood(analysis) {
  if (!analysis) return 'summerMute';

  const brightness = analysis.brightness;
  const saturation = analysis.saturation;
  const contrast = clamp(analysis.contrast * 3, 0, 1);
  const warmth = clamp((analysis.temperature - 0.22) / 0.26, 0, 1);
  const typeProfiles = {
    springLight: { brightness: 0.68, saturation: 0.23, contrast: 0.22, warmth: 0.78 },
    springBright: { brightness: 0.62, saturation: 0.42, contrast: 0.45, warmth: 0.82 },
    summerLight: { brightness: 0.68, saturation: 0.2, contrast: 0.2, warmth: 0.24 },
    summerMute: { brightness: 0.52, saturation: 0.16, contrast: 0.22, warmth: 0.28 },
    autumnMute: { brightness: 0.48, saturation: 0.2, contrast: 0.28, warmth: 0.7 },
    autumnDeep: { brightness: 0.34, saturation: 0.28, contrast: 0.48, warmth: 0.76 },
    winterBright: { brightness: 0.5, saturation: 0.43, contrast: 0.58, warmth: 0.18 },
    winterDeep: { brightness: 0.32, saturation: 0.3, contrast: 0.55, warmth: 0.2 },
    winterPale: { brightness: 0.72, saturation: 0.16, contrast: 0.2, warmth: 0.18 },
  };

  const scoreProfile = (profile) => {
    const brightnessDistance = Math.abs(brightness - profile.brightness) * 1.15;
    const saturationDistance = Math.abs(saturation - profile.saturation) * 1.35;
    const contrastDistance = Math.abs(contrast - profile.contrast) * 0.9;
    const warmthDistance = Math.abs(warmth - profile.warmth) * 1.05;
    return brightnessDistance + saturationDistance + contrastDistance + warmthDistance;
  };

  return Object.entries(typeProfiles).sort(
    (first, second) => scoreProfile(first[1]) - scoreProfile(second[1]),
  )[0][0];
}

function getRecommendations(mood) {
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

  const sourceText =
    analysis.confidence === 'cheek'
      ? '립과 아이메이크업 영향을 줄이기 위해 볼 쪽 피부 후보 픽셀을 중심으로 분석했어요.'
      : analysis.confidence === 'skin'
      ? '얼굴 후보 영역 안에서 피부색처럼 보이는 픽셀을 중심으로 분석했어요.'
      : '피부색 픽셀이 충분하지 않아 얼굴 후보 영역 전체를 기준으로 분석했어요.';
  const lightingText = `${analysis.whiteBalance?.source || '사진 평균'}을 기준으로 조명 색감을 먼저 보정했어요.`;
  const brightnessText =
    analysis.brightness > 0.6 ? '밝기가 높고' : analysis.brightness < 0.42 ? '밝기가 낮고' : '밝기가 균형 있고';
  const contrastText = analysis.contrast > 0.2 ? '대비가 또렷하며' : '대비가 부드러우며';
  const chromaText = analysis.saturation > 0.32 ? '채도가 선명하게' : '채도가 차분하게';
  const tempText =
    analysis.temperature > 0.08
      ? '따뜻한 색감으로'
      : analysis.temperature < -0.02
        ? '차가운 색감으로'
        : '중립적인 색감으로';

  return `${lightingText} ${sourceText} ${brightnessText}, ${contrastText}, ${chromaText} 보이고 ${tempText} 읽혔어요. 이 조합이 ${moodLabels[mood]}에 가장 가까워서 이 결과를 냈습니다.`;
}

function metricLabel(value, labels) {
  if (value < 0.34) return labels[0];
  if (value < 0.67) return labels[1];
  return labels[2];
}

function App() {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState('');
  const [previewAspect, setPreviewAspect] = useState('');
  const [fileName, setFileName] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const finalMood = useMemo(() => getMood(analysis), [analysis]);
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
      image.onload = () => {
        setPreviewAspect(`${image.naturalWidth} / ${image.naturalHeight}`);
        setAnalysis(analyzePixels(image));
        setIsAnalyzing(false);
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

  return (
    <main className="app-shell">
      <section className="top-bar" aria-label="MoodMirror header">
        <div className="brand-mark">
          <Sparkles size={18} aria-hidden="true" />
          <span>MoodMirror</span>
        </div>
        <button className="icon-button" type="button" aria-label="Open camera mode">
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
              {isAnalyzing ? '분석 중...' : analysis ? moodLabels[finalMood] : '사진 대기'}
            </div>
            <div className="swatches" aria-label={`${finalMood} color palette`}>
              {swatches[finalMood].map((color) => (
                <span key={color} style={{ backgroundColor: color }} />
              ))}
            </div>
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
                value={analysis ? clamp((analysis.temperature + 0.08) / 0.28, 0, 1) : 0.5}
                text={
                  analysis
                    ? metricLabel(clamp((analysis.temperature + 0.08) / 0.28, 0, 1), [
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
            <Recommendation title="립 컬러" value={recommendations.lip} />
            <Recommendation title="블러셔" value={recommendations.blush} />
            <Recommendation title="아이 메이크업" value={recommendations.eyes} />
            <Recommendation title="헤어 컬러" value={recommendations.hair} />
            <Recommendation title="옷 팔레트" value={recommendations.outfit} />
          </article>
        </section>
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

createRoot(document.getElementById('root')).render(<App />);
