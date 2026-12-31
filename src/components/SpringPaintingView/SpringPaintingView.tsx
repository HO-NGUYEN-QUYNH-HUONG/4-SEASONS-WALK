import { useMemo } from 'react';
import type { TimeOfDay } from '../../types/park';
import styles from './SpringPaintingView.module.css';

export type PaintingTint = 'sakura' | 'peach' | 'lavender';

interface SpringPaintingViewProps {
  timeOfDay: TimeOfDay;
  paintingStage: number; // 0: blank sketch, 1: sky & lake, 2: sakura grove, 3: flying petals
  paintingTint: PaintingTint;
  onPaintNext: (tint?: PaintingTint) => void;
  onReset: () => void;
}

const TINT_PALETTES: Record<
  PaintingTint,
  {
    label: string;
    skyTop: string;
    skyBot: string;
    lakeTop: string;
    lakeBot: string;
    blossomA: string;
    blossomB: string;
    blossomC: string;
    petal: string;
    swatch: string;
  }
> = {
  sakura: {
    label: 'Hồng phấn',
    skyTop: '#cfe4f8',
    skyBot: '#fce6ee',
    lakeTop: '#a9d3ec',
    lakeBot: '#d9ecf8',
    blossomA: '#f29ab5',
    blossomB: '#f9c2d3',
    blossomC: '#e37799',
    petal: '#f8b4c8',
    swatch: '#f29ab5',
  },
  peach: {
    label: 'Nắng đào',
    skyTop: '#b7d4ee',
    skyBot: '#ffdfd0',
    lakeTop: '#9fc8df',
    lakeBot: '#fce3cc',
    blossomA: '#f5a58d',
    blossomB: '#fbd0be',
    blossomC: '#e27f68',
    petal: '#f9b9a6',
    swatch: '#f5a58d',
  },
  lavender: {
    label: 'Tím dịu',
    skyTop: '#c4c7ee',
    skyBot: '#f0dff7',
    lakeTop: '#9eb6df',
    lakeBot: '#dfd9f5',
    blossomA: '#c69ce0',
    blossomB: '#e3c9f2',
    blossomC: '#a274c4',
    petal: '#d6b6eb',
    swatch: '#b88ad6',
  },
};

const STAGE_TITLES = [
  'Nét chì khởi thảo — Nhấn [F] hoặc chọn màu để bắt đầu',
  'Nét cọ 1/3 · Đã phủ bầu trời và mặt hồ mùa xuân',
  'Nét cọ 2/3 · Đã điểm rặng hoa đào soi bóng',
  'Hoàn thành · Đã lưu vào Nhật ký 4 Mùa!',
];

const FALLING_PETALS = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 17 + 5) % 98,
  delay: (i * 0.42) % 6,
  dur: 6.5 + (i % 5) * 1.1,
  size: 7 + (i % 4) * 3,
}));

export function SpringPaintingView({
  timeOfDay,
  paintingStage,
  paintingTint,
  onPaintNext,
  onReset,
}: SpringPaintingViewProps) {
  const pal = TINT_PALETTES[paintingTint];
  const isSunset = timeOfDay === 'sunset';
  const isNight = timeOfDay === 'night';

  const bgTop = isNight ? '#162442' : isSunset ? '#b46f86' : '#cfe2f6';
  const bgBot = isNight ? '#2b3f66' : isSunset ? '#f8c39b' : '#fdece4';
  const waterTop = isNight ? '#26395c' : isSunset ? '#d69ba6' : '#96c9e5';
  const waterBot = isNight ? '#1d2d4a' : isSunset ? '#ecc1aa' : '#cfe5f3';

  const stepLabels = useMemo(
    () => [
      { id: 1, title: 'Bầu trời & mặt hồ', done: paintingStage >= 1 },
      { id: 2, title: 'Rặng hoa đào', done: paintingStage >= 2 },
      { id: 3, title: 'Cánh hoa bay', done: paintingStage >= 3 },
    ],
    [paintingStage],
  );

  return (
    <div
      className={styles.overlay}
      role="region"
      aria-label="Góc vẽ tranh màu nước mùa xuân"
    >
      {/* Live scenic spring lakeside backdrop */}
      <div
        className={styles.backdropSky}
        style={{ background: `linear-gradient(180deg, ${bgTop} 0%, ${bgBot} 100%)` }}
      >
        {isNight && <div className={styles.moon} aria-hidden="true" />}
        {!isNight && <div className={styles.sun} aria-hidden="true" />}

        <svg
          className={styles.farHills}
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 120 L0 64 Q190 12 390 58 Q610 8 830 56 Q1020 20 1200 62 L1200 120 Z"
            fill={isNight ? '#243554' : isSunset ? '#8e6d88' : '#b7c7db'}
          />
          <path
            d="M0 120 L0 84 Q240 42 480 80 Q740 36 980 78 Q1120 56 1200 84 L1200 120 Z"
            fill={isNight ? '#2e415e' : isSunset ? '#806478' : '#c6d6c9'}
          />
        </svg>

        {/* Cherry blossom silhouettes framing left & right */}
        <svg className={styles.treeLeft} viewBox="0 0 220 260" aria-hidden="true">
          <path d="M22 260 Q48 160 88 92 Q122 50 176 34" stroke="#6c4d44" strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M62 152 Q112 128 160 124" stroke="#6c4d44" strokeWidth="7" fill="none" strokeLinecap="round" />
          <circle cx="80" cy="76" r="46" fill={pal.blossomA} opacity="0.92" />
          <circle cx="136" cy="54" r="38" fill={pal.blossomB} opacity="0.9" />
          <circle cx="152" cy="112" r="34" fill={pal.blossomA} opacity="0.88" />
          <circle cx="42" cy="108" r="34" fill={pal.blossomC} opacity="0.84" />
        </svg>
        <svg className={styles.treeRight} viewBox="0 0 220 260" aria-hidden="true">
          <path d="M198 260 Q174 166 130 96 Q98 54 44 38" stroke="#6c4d44" strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M158 148 Q106 126 62 120" stroke="#6c4d44" strokeWidth="7" fill="none" strokeLinecap="round" />
          <circle cx="142" cy="78" r="46" fill={pal.blossomA} opacity="0.92" />
          <circle cx="84" cy="58" r="38" fill={pal.blossomB} opacity="0.9" />
          <circle cx="68" cy="114" r="34" fill={pal.blossomA} opacity="0.88" />
          <circle cx="178" cy="110" r="34" fill={pal.blossomC} opacity="0.84" />
        </svg>
      </div>

      <div
        className={styles.backdropLake}
        style={{ background: `linear-gradient(180deg, ${waterTop} 0%, ${waterBot} 100%)` }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={styles.waterShimmer}
            style={{
              top: `${16 + i * 16}%`,
              left: `${12 + ((i * 19) % 68)}%`,
              width: `${54 + (i % 3) * 28}px`,
              animationDelay: `${i * 0.45}s`,
            }}
          />
        ))}
        <div className={styles.grassFloor} />
      </div>

      {/* Live drifting petals in the background */}
      <div className={styles.petalsLayer} aria-hidden="true">
        {FALLING_PETALS.map((p, idx) => (
          <span
            key={idx}
            className={styles.petal}
            style={{
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size * 0.65}px`,
              background: pal.petal,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
            }}
          />
        ))}
      </div>

      {/* Top subtle status caption */}
      <div className={styles.captionBar}>
        <div className={styles.captionTitle}>{STAGE_TITLES[paintingStage]}</div>
        <div className={styles.stepsRow}>
          {stepLabels.map((s) => (
            <span
              key={s.id}
              className={`${styles.stepDot} ${s.done ? styles.stepDotDone : ''}`}
            >
              {s.id}. {s.title}
            </span>
          ))}
        </div>
      </div>

      {/* Center Wooden Easel + Interactive Watercolor Canvas */}
      <div className={styles.easelStage}>
        <div className={styles.easelLegs} aria-hidden="true">
          <div className={styles.legLeft} />
          <div className={styles.legRight} />
          <div className={styles.legCenter} />
        </div>

        <div className={styles.easelTopCap} aria-hidden="true" />

        <button
          type="button"
          className={styles.canvasFrame}
          onClick={() => onPaintNext()}
          aria-label="Tô thêm nét cọ màu nước lên bức tranh"
        >
          <svg className={styles.canvasSvg} viewBox="0 0 360 240">
            <defs>
              <linearGradient id="wcSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={pal.skyTop} />
                <stop offset="100%" stopColor={pal.skyBot} />
              </linearGradient>
              <linearGradient id="wcLake" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={pal.lakeTop} />
                <stop offset="100%" stopColor={pal.lakeBot} />
              </linearGradient>
            </defs>

            {/* Textured cream watercolor paper */}
            <rect width="360" height="240" fill="#fbf6ed" />

            {/* Subtle pencil sketch visible from stage 0 */}
            <g opacity={paintingStage === 0 ? 0.55 : 0.14} stroke="#9d8d7d" strokeWidth="1.2" fill="none" strokeDasharray="4 4">
              <path d="M18 136 Q100 100 180 128 Q268 94 342 134" />
              <line x1="18" y1="142" x2="342" y2="142" />
              <circle cx="84" cy="112" r="28" />
              <circle cx="282" cy="108" r="32" />
            </g>

            {/* Brushstroke 1: Soft Watercolor Sky & Sparkling Lake */}
            <g className={`${styles.paintLayer} ${paintingStage >= 1 ? styles.paintVisible : ''}`}>
              <rect x="8" y="8" width="344" height="134" rx="6" fill="url(#wcSky)" opacity="0.92" />
              <circle cx="244" cy="64" r="22" fill="#fff8e0" opacity="0.88" />
              <path d="M40 52 Q66 36 96 48 Q112 36 132 52 Z" fill="#fffaf5" opacity="0.72" />
              <rect x="8" y="142" width="344" height="90" rx="6" fill="url(#wcLake)" opacity="0.9" />
              <ellipse cx="244" cy="176" rx="34" ry="6" fill="#fff4d4" opacity="0.58" />
              <line x1="78" y1="168" x2="148" y2="168" stroke="#ffffff" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
              <line x1="164" y1="196" x2="226" y2="196" stroke="#ffffff" strokeWidth="1.8" opacity="0.45" strokeLinecap="round" />
              <line x1="88" y1="212" x2="140" y2="212" stroke="#ffffff" strokeWidth="1.6" opacity="0.38" strokeLinecap="round" />
            </g>

            {/* Brushstroke 2: Far hills, arching park bridge & blooming sakura grove */}
            <g className={`${styles.paintLayer} ${paintingStage >= 2 ? styles.paintVisible : ''}`}>
              <path d="M8 142 Q88 94 176 130 Q260 88 352 138 L352 142 Z" fill="#9fb9a6" opacity="0.72" />
              {/* Distant tiny arched bridge */}
              <path d="M148 142 Q180 120 212 142" stroke="#c89e82" strokeWidth="4.2" fill="none" />
              <path d="M150 142 Q180 125 210 142" stroke="#8c6954" strokeWidth="1.6" fill="none" />
              {/* Left sakura tree */}
              <path d="M46 176 Q58 134 72 108" stroke="#6c4d44" strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="52" cy="108" r="28" fill={pal.blossomC} opacity="0.88" />
              <circle cx="80" cy="96" r="26" fill={pal.blossomA} opacity="0.92" />
              <circle cx="102" cy="116" r="20" fill={pal.blossomB} opacity="0.9" />
              {/* Right sakura tree */}
              <path d="M312 178 Q298 130 282 102" stroke="#6c4d44" strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="304" cy="104" r="30" fill={pal.blossomA} opacity="0.92" />
              <circle cx="274" cy="92" r="26" fill={pal.blossomB} opacity="0.9" />
              <circle cx="256" cy="114" r="20" fill={pal.blossomC} opacity="0.82" />
              {/* Soft reflection blobs under trees */}
              <ellipse cx="76" cy="164" rx="28" ry="8" fill={pal.blossomB} opacity="0.34" />
              <ellipse cx="282" cy="166" rx="30" ry="8" fill={pal.blossomB} opacity="0.34" />
            </g>

            {/* Brushstroke 3: Drifting petals, sunlit sparkles & artist stamp */}
            <g className={`${styles.paintLayer} ${paintingStage >= 3 ? styles.paintVisible : ''}`}>
              {[
                [128, 72, -20],
                [154, 96, 15],
                [186, 62, 32],
                [214, 108, -12],
                [142, 134, 24],
                [202, 154, -26],
                [118, 178, 12],
                [238, 188, -14],
                [172, 198, 28],
                [132, 46, -10],
              ].map(([px, py, rot], idx) => (
                <ellipse
                  key={idx}
                  cx={px}
                  cy={py}
                  rx="5.2"
                  ry="2.8"
                  fill={pal.petal}
                  transform={`rotate(${rot} ${px} ${py})`}
                  opacity="0.92"
                />
              ))}
              {/* Gentle sunlit highlights */}
              <circle cx="244" cy="64" r="30" fill="#fff9e2" opacity="0.18" />
              {/* Warm minimalist corner signature */}
              <rect x="298" y="210" width="46" height="16" rx="3" fill="rgba(214, 92, 122, 0.14)" stroke="rgba(214, 92, 122, 0.48)" strokeWidth="1" />
              <text x="321" y="221" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#b84a68">
                Xuân
              </text>
            </g>
          </svg>
        </button>

        <div className={styles.easelTray} aria-hidden="true" />

        {/* Wooden Artist Palette */}
        <div className={styles.paletteTray}>
          <span className={styles.paletteLabel}>Bảng màu:</span>
          {(['sakura', 'peach', 'lavender'] as PaintingTint[]).map((tint) => {
            const info = TINT_PALETTES[tint];
            const active = tint === paintingTint;
            return (
              <button
                key={tint}
                type="button"
                className={`${styles.swatchBtn} ${active ? styles.swatchActive : ''}`}
                onClick={() => onPaintNext(tint)}
                title={info.label}
              >
                <span className={styles.swatchDot} style={{ background: info.swatch }} />
                <span>{info.label}</span>
              </button>
            );
          })}
          {paintingStage >= 3 && (
            <button type="button" className={styles.resetBtn} onClick={onReset}>
              Vẽ lại
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
