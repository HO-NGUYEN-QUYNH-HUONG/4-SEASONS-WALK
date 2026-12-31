import type { TimeOfDay } from '../../types/park';
import styles from './WinterBonfireView.module.css';

interface WinterBonfireViewProps {
  timeOfDay: TimeOfDay;
  marshmallowStage: number; // 0: warming hands, 1: soft white, 2: golden toast, 3: caramelized!
  onRoast: () => void;
}

const SNOW_FLAKES = Array.from({ length: 42 }, (_, i) => ({
  left: (i * 23 + 3) % 100,
  size: i % 4 === 0 ? 5.5 : 2.8 + (i % 3) * 1.1,
  delay: (i * 0.35) % 6.5,
  dur: 5.5 + (i % 5) * 1.15,
}));

const EMBERS = Array.from({ length: 14 }, (_, i) => ({
  left: 44 + ((i * 7) % 14),
  delay: (i * 0.33) % 2.4,
  dur: 1.8 + (i % 4) * 0.4,
  drift: (i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 9),
}));

const TOAST_INFO = [
  { label: 'Đang hơ tay sưởi ấm bên ánh lửa · Nhấn [F] để nướng kẹo Marshmallow', color: '#fffaf2', quote: '' },
  { label: 'Đang nướng kẹo Marshmallow... (1/3)', color: '#fff8ec', quote: 'Đợi một chút cho kẹo ấm nóng lên nhé...' },
  { label: 'Kẹo bắt đầu xém vàng giòn! (2/3)', color: '#ecc487', quote: 'Mùi đường nướng thơm phức cả góc hồ!' },
  { label: 'Vàng nâu hoàn hảo! (3/3) — Đã lưu kỷ niệm', color: '#b8763e', quote: 'Ấm cả đôi tay giữa đêm tuyết rơi...' },
];

export function WinterBonfireView({
  timeOfDay,
  marshmallowStage,
  onRoast,
}: WinterBonfireViewProps) {
  const isSunset = timeOfDay === 'sunset';
  const isNight = timeOfDay === 'night';
  const toast = TOAST_INFO[Math.min(3, marshmallowStage)];

  const skyBg = isNight
    ? 'linear-gradient(180deg, #0d162c 0%, #1c2d4f 62%, #2d4469 100%)'
    : isSunset
      ? 'linear-gradient(180deg, #4b507d 0%, #a86b7a 52%, #e6aa85 100%)'
      : 'linear-gradient(180deg, #9cb4cf 0%, #c8daeb 56%, #e7f0f8 100%)';

  return (
    <div
      className={styles.overlay}
      role="region"
      aria-label="Góc lửa trại ấm áp bên hồ đóng băng mùa đông"
    >
      {/* Sky */}
      <div className={styles.sky} style={{ background: skyBg }}>
        {isNight && (
          <>
            <div className={styles.moon} aria-hidden="true" />
            {[12, 24, 38, 52, 66, 79, 88].map((left, i) => (
              <span
                key={left}
                className={styles.star}
                style={{ left: `${left}%`, top: `${10 + (i * 11) % 34}%`, animationDelay: `${i * 0.4}s` }}
              />
            ))}
          </>
        )}

        <svg className={styles.farPines} viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 120 L0 68 Q180 28 360 66 Q580 18 820 64 Q1020 32 1200 68 L1200 120 Z"
            fill={isNight ? '#263854' : isSunset ? '#685f7a' : '#9bb0c7'}
          />
          {[90, 180, 260, 420, 510, 690, 770, 930, 1020, 1110].map((tx, idx) => (
            <g key={tx} transform={`translate(${tx}, ${48 + (idx % 3) * 8})`}>
              <polygon points="0,0 -22,56 22,56" fill={isNight ? '#1b2e44' : '#4a6473'} />
              <polygon points="0,0 -11,28 11,28" fill="#eef5fc" opacity="0.82" />
            </g>
          ))}
        </svg>
      </div>

      {/* Frozen Ice Lake with animated Ice Skaters */}
      <div className={styles.frozenLake}>
        <svg className={styles.iceCracks} viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M120 20 L210 68 L180 112 M210 68 L290 88" stroke="rgba(255,255,255,0.52)" strokeWidth="1.8" fill="none" />
          <path d="M720 30 L810 74 L920 56 M810 74 L840 130" stroke="rgba(255,255,255,0.48)" strokeWidth="1.8" fill="none" />
          <ellipse cx="480" cy="84" rx="180" ry="28" fill="rgba(255,255,255,0.22)" />
        </svg>

        {/* Distant Ice Skaters gliding across the frozen lake */}
        <div className={styles.skaterA} aria-hidden="true">
          <svg width="46" height="54" viewBox="0 0 46 54">
            <line x1="0" y1="50" x2="26" y2="50" stroke="rgba(255,255,255,0.65)" strokeWidth="1.8" />
            <circle cx="26" cy="14" r="6" fill="#463228" />
            <path d="M22 20 L30 22 L28 38 L16 36 Z" fill="#c94c52" />
            <path d="M24 22 L12 24" stroke="#f5f8fc" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M24 38 L30 49 M19 36 L11 46" stroke="#2c3e55" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
        <div className={styles.skaterB} aria-hidden="true">
          <svg width="46" height="54" viewBox="0 0 46 54">
            <line x1="20" y1="50" x2="46" y2="50" stroke="rgba(255,255,255,0.65)" strokeWidth="1.8" />
            <circle cx="20" cy="14" r="6" fill="#5e4032" />
            <path d="M16 20 L26 22 L24 38 L14 36 Z" fill="#3a6b8c" />
            <path d="M22 22 L34 25" stroke="#e8c88c" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M18 38 L14 49 M23 36 L31 46" stroke="#2c3e55" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Snowy shore & warm melted fireglow ground */}
      <div className={styles.snowShore}>
        <div className={styles.warmGlowPool} aria-hidden="true" />
      </div>

      {/* Heavy drifting winter snowfall */}
      <div className={styles.snowLayer} aria-hidden="true">
        {SNOW_FLAKES.map((f, idx) => (
          <span
            key={idx}
            className={styles.flake}
            style={{
              left: `${f.left}%`,
              width: `${f.size}px`,
              height: `${f.size}px`,
              animationDelay: `${f.delay}s`,
              animationDuration: `${f.dur}s`,
            }}
          />
        ))}
      </div>

      {/* Rising glowing embers from the campfire */}
      <div className={styles.embersLayer} aria-hidden="true">
        {EMBERS.map((e, idx) => (
          <span
            key={idx}
            className={styles.ember}
            style={{
              left: `${e.left}%`,
              animationDelay: `${e.delay}s`,
              animationDuration: `${e.dur}s`,
              ['--drift' as string]: `${e.drift}px`,
            }}
          />
        ))}
      </div>

      {/* Top subtle status caption */}
      <div className={styles.captionBar}>
        <span>{toast.label}</span>
      </div>

      {/* Sweet cozy speech bubble while roasting marshmallow */}
      {toast.quote && (
        <div className={styles.quoteBubble}>{toast.quote}</div>
      )}

      {/* Center Stone Campfire Ring, Log Benches & Cozy Flames */}
      <div className={styles.campfireStage}>
        {/* Snow-dusted log benches flanking left & right */}
        <svg className={styles.logBenchLeft} viewBox="0 0 120 56" aria-hidden="true">
          <rect x="6" y="18" width="108" height="32" rx="14" fill="#6b462b" stroke="#422916" strokeWidth="2" />
          <ellipse cx="14" cy="34" rx="8" ry="15" fill="#c4956b" stroke="#422916" strokeWidth="1.6" />
          <path d="M12 18 Q60 12 108 18 Q84 26 52 24 Q24 26 12 18 Z" fill="#f2f7fc" opacity="0.92" />
        </svg>
        <svg className={styles.logBenchRight} viewBox="0 0 120 56" aria-hidden="true">
          <rect x="6" y="18" width="108" height="32" rx="14" fill="#6b462b" stroke="#422916" strokeWidth="2" />
          <ellipse cx="106" cy="34" rx="8" ry="15" fill="#c4956b" stroke="#422916" strokeWidth="1.6" />
          <path d="M12 18 Q60 12 108 18 Q84 26 52 24 Q24 26 12 18 Z" fill="#f2f7fc" opacity="0.92" />
        </svg>

        {/* Campfire SVG clickable to roast marshmallow */}
        <button
          type="button"
          className={styles.fireButton}
          onClick={onRoast}
          aria-label="Nướng kẹo Marshmallow trên bếp lửa (Phím F)"
        >
          <svg className={styles.fireSvg} viewBox="0 0 280 210">
            {/* Warm golden radial backlight */}
            <circle cx="140" cy="116" r="88" fill="rgba(255, 166, 72, 0.24)" />

            {/* Crossed firewood logs */}
            <rect x="74" y="142" width="132" height="18" rx="8" fill="#5e3b22" transform="rotate(-10 140 151)" />
            <rect x="74" y="142" width="132" height="18" rx="8" fill="#4f301b" transform="rotate(11 140 151)" />

            {/* Flickering multi-layer cozy flames */}
            <g className={styles.flameOuter}>
              <path d="M140 34 Q188 92 174 148 Q140 162 106 148 Q92 92 140 34 Z" fill="#eb6123" />
            </g>
            <g className={styles.flameMid}>
              <path d="M140 58 Q172 102 162 146 Q140 156 118 146 Q108 102 140 58 Z" fill="#f7a02e" />
            </g>
            <g className={styles.flameCore}>
              <path d="M140 88 Q158 118 152 146 Q140 152 128 146 Q122 118 140 88 Z" fill="#fff1a6" />
            </g>

            {/* Stone campfire ring */}
            {[
              [62, 162, 16],
              [90, 174, 18],
              [122, 178, 19],
              [158, 178, 19],
              [190, 174, 18],
              [218, 162, 16],
            ].map(([sx, sy, rx], idx) => (
              <ellipse
                key={idx}
                cx={sx}
                cy={sy}
                rx={rx}
                ry="11"
                fill={idx % 2 === 0 ? '#7c8794' : '#65707d'}
                stroke="#434c57"
                strokeWidth="1.6"
              />
            ))}

            {/* Roasting wooden skewer + plush Marshmallow when [F] is pressed */}
            {marshmallowStage > 0 && (
              <g className={styles.skewerGroup}>
                <line x1="252" y1="184" x2="146" y2="92" stroke="#855b38" strokeWidth="4.2" strokeLinecap="round" />
                {/* Cozy red-mitten hand holding the stick */}
                <circle cx="248" cy="180" r="14" fill="#c93e44" stroke="#8a262b" strokeWidth="1.8" />
                <circle cx="238" cy="176" r="6" fill="#fff2e6" />
                {/* Marshmallow toasting from white -> golden -> caramelized */}
                <rect
                  x="133"
                  y="78"
                  width="24"
                  height="22"
                  rx="7"
                  fill={toast.color}
                  stroke={marshmallowStage >= 2 ? '#8f5928' : '#e0d6c8'}
                  strokeWidth="1.8"
                  transform="rotate(40 145 89)"
                />
                {marshmallowStage >= 3 && (
                  <g className={styles.sparkle}>
                    <path d="M126 68 L129 60 L132 68 L140 71 L132 74 L129 82 L126 74 L118 71 Z" fill="#ffe799" />
                  </g>
                )}
              </g>
            )}
          </svg>
        </button>

        {/* Quick toast action pill right beneath the campfire */}
        <button type="button" className={styles.roastBtn} onClick={onRoast}>
          {marshmallowStage === 0
            ? '[F] Nướng Marshmallow'
            : marshmallowStage < 3
              ? `[F] Nướng thêm (${marshmallowStage}/3)`
              : '[F] Nướng xiên mới'}
        </button>
      </div>
    </div>
  );
}
