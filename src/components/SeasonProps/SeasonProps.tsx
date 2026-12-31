import {
  SEASON_ACTIVITIES,
  SEASON_LENGTH,
  SEASON_ORDER,
  TOTAL_WORLD_LENGTH,
} from '../../constants/seasons';
import type { ActivityKind, SpotType, TimeOfDay } from '../../types/park';
import styles from './SeasonProps.module.css';

interface SeasonPropsLayerProps {
  worldX: number;
  time: number;
  timeOfDay: TimeOfDay;
  isWalking: boolean;
  isPettingCat: boolean;
  snowmanStage: number;
  onInteractActivity: (spot: {
    id: string;
    type: SpotType;
    worldX: number;
    activityKind: ActivityKind;
  }) => void;
}

const AUTUMN_LEAF_PILES = [305, 1340, 2190];
const WINTER_DECO_SNOWMEN = [
  { id: 'deco-snow-1', localX: 1180, hatColor: '#7c3c4c', scarfColor: '#3a6b8c' },
  { id: 'deco-snow-2', localX: 2500, hatColor: '#3e5e56', scarfColor: '#c95c3c' },
];

function SpringEaselProp() {
  return (
    <svg width="112" height="128" viewBox="0 0 112 128" aria-label="Giá vẽ tranh màu nước mùa xuân">
      <ellipse cx="56" cy="120" rx="40" ry="6" fill="rgba(56, 38, 42, 0.2)" />
      {/* Wooden tripod legs */}
      <line x1="56" y1="22" x2="22" y2="118" stroke="#855b38" strokeWidth="6" strokeLinecap="round" />
      <line x1="56" y1="22" x2="90" y2="118" stroke="#754e2e" strokeWidth="6" strokeLinecap="round" />
      <line x1="56" y1="22" x2="56" y2="116" stroke="#634126" strokeWidth="4.5" strokeLinecap="round" />
      {/* Top wooden clasp */}
      <rect x="46" y="16" width="20" height="8" rx="2" fill="#a67448" stroke="#5e3e23" strokeWidth="1.4" />
      {/* Framed cream watercolor canvas showing a mini sakura sketch */}
      <rect x="24" y="26" width="64" height="52" rx="3" fill="#fbf6ed" stroke="#8a623f" strokeWidth="3.2" />
      <rect x="28" y="30" width="56" height="24" fill="#d8eaf8" />
      <rect x="28" y="54" width="56" height="20" fill="#a9d3ec" />
      <circle cx="42" cy="46" r="10" fill="#f7a9c2" />
      <circle cx="72" cy="44" r="9" fill="#fbd6e3" />
      {/* Horizontal easel ledge & small wooden stool */}
      <rect x="18" y="77" width="76" height="7" rx="2.5" fill="#a67448" stroke="#5e3e23" strokeWidth="1.4" />
      <rect x="78" y="96" width="22" height="5" rx="2" fill="#9c6c42" />
      <line x1="82" y1="101" x2="80" y2="118" stroke="#6e4a2e" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="96" y1="101" x2="98" y2="118" stroke="#6e4a2e" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

function WinterBonfireProp({ isWarmGlow }: { isWarmGlow: boolean }) {
  return (
    <svg width="152" height="114" viewBox="0 0 152 114" aria-label="Bếp lửa trại ấm áp mùa đông">
      {/* Warm golden glow melting the snow softly around the stone ring */}
      <ellipse
        cx="76"
        cy="96"
        rx="68"
        ry="15"
        fill={isWarmGlow ? 'rgba(255, 168, 72, 0.44)' : 'rgba(255, 168, 72, 0.28)'}
      />
      {/* Left & right snow-dusted log seats */}
      <rect x="6" y="80" width="32" height="14" rx="6" fill="#6b462b" stroke="#422916" strokeWidth="1.4" />
      <path d="M8 80 Q22 76 36 80 Z" fill="#f2f7fc" />
      <rect x="114" y="80" width="32" height="14" rx="6" fill="#6b462b" stroke="#422916" strokeWidth="1.4" />
      <path d="M116 80 Q130 76 144 80 Z" fill="#f2f7fc" />

      {/* Crossed firewood logs */}
      <rect x="52" y="80" width="48" height="8" rx="4" fill="#5e3b22" transform="rotate(-12 76 84)" />
      <rect x="52" y="80" width="48" height="8" rx="4" fill="#4f301b" transform="rotate(12 76 84)" />
      {/* Flickering flames */}
      <path d="M76 30 Q98 58 92 84 Q76 90 60 84 Q54 58 76 30 Z" fill="#eb6123" />
      <path d="M76 44 Q90 64 86 83 Q76 88 66 83 Q62 64 76 44 Z" fill="#f7a02e" />
      <path d="M76 58 Q84 72 81 83 Q76 86 71 83 Q68 72 76 58 Z" fill="#fff1a6" />

      {/* Stone ring */}
      {[48, 60, 76, 92, 104].map((sx, idx) => (
        <ellipse
          key={sx}
          cx={sx}
          cy={idx === 2 ? 96 : idx === 1 || idx === 3 ? 94 : 90}
          rx="9"
          ry="5.5"
          fill={idx % 2 === 0 ? '#7c8794' : '#65707d'}
          stroke="#434c57"
          strokeWidth="1.2"
        />
      ))}
    </svg>
  );
}

function getWrappedDelta(targetX: number, centerX: number): number {
  let diff = (targetX - centerX) % TOTAL_WORLD_LENGTH;
  if (diff > TOTAL_WORLD_LENGTH / 2) diff -= TOTAL_WORLD_LENGTH;
  if (diff < -TOTAL_WORLD_LENGTH / 2) diff += TOTAL_WORLD_LENGTH;
  return diff;
}

function SpringFlowerCart() {
  return (
    <svg width="150" height="148" viewBox="0 0 150 148" aria-label="Quầy hoa tươi mùa xuân">
      <ellipse cx="75" cy="140" rx="58" ry="7" fill="rgba(56, 38, 42, 0.22)" />
      {/* Awning poles */}
      <rect x="24" y="34" width="5" height="62" fill="#8b6240" />
      <rect x="121" y="34" width="5" height="62" fill="#8b6240" />
      {/* Pastel pink & cream canopy */}
      <path d="M14 40 L28 18 H122 L136 40 Z" fill="#f29cb5" />
      <path d="M32 40 L40 18 H58 L52 40 Z" fill="#fffaf5" />
      <path d="M72 40 L74 18 H92 L94 40 Z" fill="#fffaf5" />
      <path d="M112 40 L108 18 H122 L130 40 Z" fill="#fffaf5" />
      <path d="M14 40 Q26 48 38 40 Q50 48 62 40 Q74 48 86 40 Q98 48 110 40 Q122 48 136 40 V37 H14 Z" fill="#e07c99" />

      {/* Flower buckets bursting with Sakura, Tulip, Daisy, Lavender */}
      <g transform="translate(28, 56)">
        <rect x="0" y="20" width="22" height="18" rx="3" fill="#c9a581" />
        <circle cx="6" cy="14" r="6" fill="#f8b4c8" />
        <circle cx="15" cy="12" r="5.5" fill="#fbd6e3" />
        <circle cx="10" cy="7" r="5" fill="#f29ab4" />
      </g>
      <g transform="translate(54, 58)">
        <rect x="0" y="18" width="20" height="18" rx="3" fill="#d9b796" />
        <path d="M5 17 Q2 6 8 6 Q13 6 10 17 Z" fill="#ef767a" />
        <path d="M12 17 Q10 8 15 8 Q19 8 17 17 Z" fill="#f4978e" />
      </g>
      <g transform="translate(78, 56)">
        <rect x="0" y="20" width="22" height="18" rx="3" fill="#c9a581" />
        <circle cx="7" cy="13" r="5.5" fill="#fffdf7" />
        <circle cx="7" cy="13" r="2.2" fill="#f7cb52" />
        <circle cx="16" cy="15" r="5" fill="#fffdf7" />
        <circle cx="16" cy="15" r="2" fill="#f7cb52" />
      </g>
      <g transform="translate(104, 55)">
        <rect x="0" y="21" width="20" height="18" rx="3" fill="#d9b796" />
        <ellipse cx="6" cy="11" rx="3.2" ry="8" fill="#a285d6" />
        <ellipse cx="14" cy="12" rx="3.2" ry="7.5" fill="#b79de3" />
      </g>

      {/* Cart wooden body */}
      <rect x="20" y="92" width="110" height="34" rx="6" fill="#fff6f0" stroke="#c99f86" strokeWidth="2" />
      <rect x="16" y="88" width="118" height="7" rx="3" fill="#d9a67f" />
      <text
        x="75"
        y="108.5"
        textAnchor="middle"
        fontSize="9.6"
        fontWeight="700"
        fill="#d66b8c"
        letterSpacing="1.1"
      >
        FLOWERS
      </text>
      {/* Wheels */}
      {[42, 108].map((wx) => (
        <g key={wx}>
          <circle cx={wx} cy="127" r="11.5" fill="#8b6240" stroke="#5e3f28" strokeWidth="2.4" />
          <circle cx={wx} cy="127" r="5.5" fill="#fff6f0" />
        </g>
      ))}
    </svg>
  );
}

function SummerShelterBack() {
  return (
    <svg width="214" height="196" viewBox="0 0 214 196" aria-label="Chòi gỗ trú mưa ven hồ">
      {/* Ground deck */}
      <rect x="16" y="176" width="182" height="12" rx="4" fill="#9c724c" stroke="#6e4b2e" strokeWidth="1.5" />
      <line x1="22" y1="181" x2="192" y2="181" stroke="#b88b61" strokeWidth="1.4" opacity="0.55" />
      {/* Soft interior floor shading */}
      <rect x="28" y="68" width="158" height="108" fill="rgba(54, 36, 22, 0.22)" />
      {/* Wooden back & side pillars */}
      <rect x="28" y="64" width="10" height="114" fill="#7d5636" />
      <rect x="176" y="64" width="10" height="114" fill="#7d5636" />
      {/* Back lattice wall rails */}
      <rect x="38" y="144" width="138" height="6" rx="2" fill="#8f6644" />
      <rect x="38" y="128" width="138" height="5" rx="2" fill="#a87c54" />
    </svg>
  );
}

export function SummerShelterRoof({ isWarmGlow }: { isWarmGlow: boolean }) {
  return (
    <svg width="214" height="196" viewBox="0 0 214 196" aria-hidden="true">
      {/* Warm hanging lantern under eaves */}
      <g transform="translate(100, 66)">
        <circle
          cx="7"
          cy="14"
          r="34"
          fill="rgba(255, 224, 136, 0.52)"
          className={`${styles.lanternGlow} ${isWarmGlow ? styles.lanternGlowOn : ''}`}
        />
        <line x1="7" y1="0" x2="7" y2="9" stroke="#4f3724" strokeWidth="2" />
        <rect x="2" y="9" width="10" height="12" rx="2.5" fill={isWarmGlow ? '#ffe8a8' : '#f4eedf'} stroke="#4f3724" strokeWidth="1.4" />
      </g>
      {/* Sloped shingled wooden gable roof rendered above character AND rain canvas */}
      <polygon points="4,72 107,10 210,72" fill="#7c5638" stroke="#573a24" strokeWidth="2" />
      <polygon points="18,68 107,18 196,68" fill="#946846" />
      <path d="M40 56 H174 M60 44 H154 M80 32 H134" stroke="#6b482d" strokeWidth="1.6" opacity="0.55" />
      <rect x="2" y="66" width="210" height="8" rx="3" fill="#5e3e27" />
    </svg>
  );
}

function PromenadeFishingPier() {
  return (
    <svg
      width="380"
      height="96"
      viewBox="0 0 380 96"
      style={{ overflow: 'visible', display: 'block' }}
      aria-hidden="true"
    >
      {/* Wooden pilings driven straight down into the BLUE river water + water ripple ellipses strictly on river water */}
      {[42, 126, 254, 338].map((px) => (
        <g key={px}>
          <rect x={px - 6} y="52" width="12" height="38" rx="2" fill="#634024" stroke="#422916" strokeWidth="1.2" />
          <ellipse cx={px} cy="88" rx="18" ry="3.2" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="1.3" />
        </g>
      ))}
      {/* Dry wooden approach boardwalk connecting pier smoothly down over the stone river wall to the lawn (NO water ripples!) */}
      <g>
        <rect x="160" y="54" width="60" height="64" fill="#9c6c42" stroke="#5c3b20" strokeWidth="1.5" />
        <line x1="160" y1="64" x2="220" y2="64" stroke="#6d4729" strokeWidth="1.2" opacity="0.65" />
        <line x1="160" y1="74" x2="220" y2="74" stroke="#6d4729" strokeWidth="1.2" opacity="0.65" />
        <line x1="160" y1="84" x2="220" y2="84" stroke="#6d4729" strokeWidth="1.2" opacity="0.65" />
        <line x1="160" y1="94" x2="220" y2="94" stroke="#6d4729" strokeWidth="1.2" opacity="0.65" />
        <line x1="160" y1="104" x2="220" y2="104" stroke="#6d4729" strokeWidth="1.2" opacity="0.65" />
        <line x1="160" y1="112" x2="220" y2="112" stroke="#6d4729" strokeWidth="1.2" opacity="0.65" />
        {/* Dry timber curb posts along approach ramp */}
        <rect x="155" y="52" width="7" height="68" rx="1.5" fill="#734b2b" />
        <rect x="218" y="52" width="7" height="68" rx="1.5" fill="#734b2b" />
      </g>
      {/* Low rustic side & far-side railing posts */}
      {[24, 190, 356].map((rx) => (
        <rect key={rx} x={rx - 3.5} y="18" width="7" height="26" rx="1.5" fill="#784f2e" />
      ))}
      <line x1="24" y1="23" x2="356" y2="23" stroke="#a67448" strokeWidth="3.2" strokeLinecap="round" />
      {/* Wooden plank deck surface over the river (exact top surface at y = 38) */}
      <rect x="14" y="38" width="352" height="18" rx="3" fill="#a8764a" stroke="#5c3b20" strokeWidth="1.8" />
      <line x1="16" y1="44" x2="364" y2="44" stroke="#855a34" strokeWidth="1.3" />
      <line x1="16" y1="50" x2="364" y2="50" stroke="#c99a6c" strokeWidth="1.2" opacity="0.6" />
      {/* Plank seams */}
      {[56, 98, 140, 182, 224, 266, 308, 350].map((sx) => (
        <line key={sx} x1={sx} y1="38" x2={sx} y2="56" stroke="#6d4729" strokeWidth="1.1" opacity="0.55" />
      ))}
    </svg>
  );
}

function SummerFishingNpc({ time }: { time: number }) {
  const bobberY = 8 + Math.sin(time * 2.4) * 2.2;
  return (
    <svg width="120" height="126" viewBox="0 0 120 126" aria-label="Bác câu cá bên bờ sông">
      {/* Fishing line casting OVER the railing straight into the blue river water */}
      <line x1="88" y1="16" x2="88" y2={bobberY + 26} stroke="rgba(255,255,255,0.75)" strokeWidth="1.1" />
      <ellipse cx="88" cy={bobberY + 28} rx="7" ry="2.1" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
      <circle cx="88" cy={bobberY + 25} r="3" fill="#eb5d52" />

      {/* Bamboo rod angling up and out toward the sparkling river */}
      <path d="M62 72 Q76 40 88 16" fill="none" stroke="#8a623c" strokeWidth="2.4" strokeLinecap="round" />

      {/* Cozy bucket beside stool */}
      <rect x="18" y="96" width="15" height="16" rx="3" fill="#89a8c4" stroke="#59738c" strokeWidth="1.2" />

      {/* Folding camp stool facing the river (back to promenade) */}
      <path d="M42 118 L48 98 M64 118 L58 98" stroke="#4e5864" strokeWidth="3" strokeLinecap="round" />
      <rect x="38" y="94" width="30" height="5" rx="2" fill="#5c8a72" />

      {/* NPC rear silhouette looking out over the river */}
      <path d="M41 68 Q53 64 65 68 L67 96 L39 96 Z" fill="#efe8d5" stroke="#c8bda5" strokeWidth="1" />
      <path d="M64 74 L70 68" stroke="#e9c4a8" strokeWidth="5" strokeLinecap="round" />
      <circle cx="53" cy="56" r="9.5" fill="#d9ad8c" />
      {/* Straw sunhat seen from behind */}
      <ellipse cx="53" cy="52" rx="17" ry="4.8" fill="#e8c784" stroke="#b8924f" strokeWidth="1.2" />
      <path d="M41 51 Q53 38 65 51 Z" fill="#edd092" stroke="#b8924f" strokeWidth="1.2" />
      <path d="M42 48.5 Q53 50.5 64 48.5" fill="none" stroke="#c96b59" strokeWidth="2" />
    </svg>
  );
}

function KiteFieldMarker({ season }: { season: 'summer' | 'autumn' }) {
  return (
    <svg width="96" height="106" viewBox="0 0 96 106" aria-label="Bãi thả diều ven sông">
      <ellipse cx="48" cy="98" rx="34" ry="5" fill="rgba(42, 48, 32, 0.2)" />
      {/* Wooden signpost */}
      <rect x="44" y="42" width="6" height="56" rx="2" fill="#8b6240" />
      <path d="M22 44 H74 L82 54 L74 64 H22 Z" fill="#e6cfa8" stroke="#8b6240" strokeWidth="1.6" />
      <circle cx="38" cy="54" r="3" fill={season === 'summer' ? '#2d936c' : '#c85c2d'} />
      <circle cx="52" cy="54" r="3" fill={season === 'summer' ? '#f7c95c' : '#e8a23a'} />
      {/* Small decorative kite resting/fluttering at top of post */}
      <polygon
        points="47,8 63,24 47,38 31,24"
        fill={season === 'summer' ? '#6cc7b8' : '#e87e42'}
        stroke="#fffaf2"
        strokeWidth="1.6"
      />
      <path d="M47 38 Q56 48 48 58" fill="none" stroke={season === 'summer' ? '#f7c95c' : '#ffd280'} strokeWidth="2" />
    </svg>
  );
}

function AutumnPhoneBooth({ isWarmGlow }: { isWarmGlow: boolean }) {
  return (
    <svg width="86" height="162" viewBox="0 0 86 162" aria-label="Bốt điện thoại cổ điển mùa thu">
      <ellipse cx="43" cy="154" rx="34" ry="6" fill="rgba(54, 34, 24, 0.28)" />
      {/* Warm golden interior glow */}
      <rect x="18" y="28" width="50" height="114" fill={isWarmGlow ? 'rgba(255, 224, 138, 0.56)' : 'rgba(255, 238, 198, 0.36)'} />
      {/* Tiny bookshelf & phone silhouette visible through clear glass */}
      <rect x="24" y="82" width="16" height="22" rx="2" fill="#463226" opacity="0.65" />
      <rect x="50" y="96" width="12" height="18" fill="#c98548" opacity="0.72" />
      <circle cx="43" cy="40" r={isWarmGlow ? 16 : 9} fill="rgba(255, 226, 138, 0.65)" />
      <circle cx="43" cy="40" r="3.4" fill="#fff7c2" />

      {/* Crimson vintage frame */}
      <rect x="14" y="22" width="58" height="130" rx="3" fill="none" stroke="#8f2f2d" strokeWidth="6" />
      <rect x="10" y="16" width="66" height="10" rx="4" fill="#7a2624" />
      <path d="M12 16 Q43 2 74 16 Z" fill="#8f2f2d" />
      <rect x="18" y="26" width="50" height="12" fill="#7a2624" />
      <text x="43" y="34.5" textAnchor="middle" fontSize="6.6" fontWeight="700" fill="#fce8c8" letterSpacing="0.8">
        TELEPHONE
      </text>
      {/* Glass pane mullions */}
      <line x1="43" y1="38" x2="43" y2="149" stroke="#8f2f2d" strokeWidth="2.6" />
      <line x1="17" y1="74" x2="69" y2="74" stroke="#8f2f2d" strokeWidth="2.4" />
      <line x1="17" y1="112" x2="69" y2="112" stroke="#8f2f2d" strokeWidth="2.4" />
      {/* Base kickplate */}
      <rect x="14" y="136" width="58" height="16" fill="#7a2624" />
    </svg>
  );
}

function ExtraShoreAngler({
  time,
  hatColor,
  shirtColor,
  seed,
}: {
  time: number;
  hatColor: string;
  shirtColor: string;
  seed: number;
}) {
  const bobberY = 8 + Math.sin(time * 2.2 + seed) * 2.4;
  return (
    <svg width="88" height="106" viewBox="0 0 88 106" aria-hidden="true">
      {/* Fishing line + bobber over the lake */}
      <line x1="68" y1="12" x2="68" y2={bobberY + 24} stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
      <circle cx="68" cy={bobberY + 23} r="2.6" fill="#eb5d52" />
      <path d="M46 62 Q58 34 68 12" fill="none" stroke="#8a623c" strokeWidth="2" strokeLinecap="round" />
      {/* Stool & angler rear silhouette */}
      <rect x="28" y="80" width="24" height="5" rx="2" fill="#4f6d8c" />
      <path d="M31 84 L28 99 M49 84 L52 99" stroke="#46505c" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M29 58 Q40 54 51 58 L53 81 L27 81 Z" fill={shirtColor} />
      <circle cx="40" cy="48" r="8.5" fill="#dfad8d" />
      <path d="M31 46 Q40 36 49 46 Z" fill={hatColor} />
      <rect x="31" y="45" width="22" height="3" rx="1.5" fill={hatColor} />
    </svg>
  );
}

function WinterCocoaCart({ isWarmGlow }: { isWarmGlow: boolean }) {
  return (
    <svg width="156" height="150" viewBox="0 0 156 150" aria-label="Xe Cacao Nóng và Bánh Quế">
      <ellipse cx="78" cy="142" rx="60" ry="7" fill="rgba(26, 40, 62, 0.28)" />
      {/* Wooden posts */}
      <rect x="24" y="42" width="6" height="94" fill="#6b442b" />
      <rect x="126" y="42" width="6" height="94" fill="#6b442b" />
      {/* Snow-dusted cozy roof */}
      <path d="M12 46 L26 20 H130 L144 46 Z" fill="#8f3638" />
      <path d="M28 46 L38 20 H56 L50 46 Z" fill="#f7ece0" />
      <path d="M68 46 L72 20 H90 L92 46 Z" fill="#f7ece0" />
      <path d="M108 46 L106 20 H122 L128 46 Z" fill="#f7ece0" />
      <path d="M12 28 Q36 10 78 16 Q116 10 144 28 L138 34 H18 Z" fill="#f4f9ff" opacity="0.96" />

      {/* Warm golden fairy lights ALWAYS glowing cozily in Winter */}
      {[28, 52, 78, 104, 128].map((bx) => (
        <g key={bx}>
          <circle cx={bx} cy="48" r={isWarmGlow ? 12 : 9} fill="rgba(255, 218, 122, 0.56)" />
          <circle cx={bx} cy="48" r="2.8" fill="#fff5b8" />
        </g>
      ))}

      {/* Steaming Cocoa Kettle & Waffle plate */}
      <g transform="translate(42, 68)">
        <rect x="0" y="10" width="24" height="18" rx="6" fill="#6e3f28" stroke="#472718" strokeWidth="1.3" />
        <path d="M7 6 Q4 0 9 -6 M16 5 Q20 -1 15 -7" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g transform="translate(86, 76)">
        <ellipse cx="16" cy="14" rx="16" ry="5" fill="#e8dfd3" />
        <rect x="5" y="4" width="22" height="11" rx="3" fill="#d99a52" stroke="#996126" strokeWidth="1.2" />
        <path d="M11 4 V15 M21 4 V15 M5 9.5 H27" stroke="#b07332" strokeWidth="1" />
      </g>

      {/* Wooden cart body & wheels */}
      <rect x="20" y="96" width="116" height="32" rx="6" fill="#5e3d28" stroke="#3f2718" strokeWidth="2" />
      <rect x="16" y="92" width="124" height="8" rx="3" fill="#8f603f" />
      <rect x="34" y="103" width="88" height="20" rx="5" fill="#fff3e0" opacity="0.96" stroke="#d9c0a3" strokeWidth="1.2" />
      <text
        x="78"
        y="115.6"
        textAnchor="middle"
        fontSize="7.4"
        fontWeight="700"
        fill="#8f3638"
        letterSpacing="0.2"
      >
        COCOA · WAFFLE
      </text>
      {[42, 114].map((wx) => (
        <g key={wx}>
          <circle cx={wx} cy="128" r="12" fill="#4f3322" stroke="#362115" strokeWidth="2" />
          <circle cx={wx} cy="128" r="5.5" fill="#d9c6b0" />
        </g>
      ))}
    </svg>
  );
}

function DecoBeretSnowman({
  hatColor,
  scarfColor,
  isLongShadow,
}: {
  hatColor: string;
  scarfColor: string;
  isLongShadow: boolean;
}) {
  return (
    <svg width="94" height="114" viewBox="0 0 94 114" aria-hidden="true">
      <ellipse
        cx="47"
        cy="106"
        rx="28"
        ry="5.5"
        fill="rgba(35, 52, 74, 0.2)"
        className={isLongShadow ? styles.snowmanShadowLong : ''}
      />
      <path d="M28 64 L12 52 M66 64 L82 52" stroke="#664b3b" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="47" cy="84" r="20" fill="#f1f7fc" stroke="#cedde9" strokeWidth="1.4" />
      <circle cx="47" cy="59" r="15" fill="#f6faff" stroke="#cedde9" strokeWidth="1.4" />
      <circle cx="47" cy="36" r="11.5" fill="#fbfdff" stroke="#cedde9" strokeWidth="1.4" />
      {/* Scarf */}
      <path d="M36 45 Q47 51 58 45 L58 50 Q47 56 36 50 Z" fill={scarfColor} />
      <path d="M41 49 L38 64 L45 65 L47 51 Z" fill={scarfColor} opacity="0.9" />
      {/* Eyes & carrot nose */}
      <circle cx="43" cy="34" r="1.6" fill="#2d343e" />
      <circle cx="51" cy="34" r="1.6" fill="#2d343e" />
      <polygon points="47,36 58,38 47,40" fill="#e67e36" />
      {/* Stylish tilted beret (mũ nồi) */}
      <g transform="translate(46, 25) rotate(-10)">
        <ellipse cx="0" cy="0" rx="14.5" ry="5.8" fill={hatColor} />
        <ellipse cx="0" cy="-2.2" rx="12" ry="4" fill="rgba(255,255,255,0.12)" />
        <circle cx="0" cy="-6" r="2.2" fill={hatColor} />
      </g>
    </svg>
  );
}

function WanderingCat({
  isNear,
  isPetting,
  facingRight,
  stepPhase,
}: {
  isNear: boolean;
  isPetting: boolean;
  facingRight: boolean;
  stepPhase: number;
}) {
  const legSwing = isPetting ? 0 : Math.sin(stepPhase) * 14;
  return (
    <svg
      width="84"
      height="74"
      viewBox="0 0 84 74"
      style={{ transform: `scaleX(${facingRight ? 1 : -1})` }}
      aria-label="Chú mèo đi dạo mùa xuân"
    >
      {/* Floating hearts when being petted */}
      {isPetting && (
        <g>
          <path
            className={styles.catHeart}
            d="M44 18 C44 14 38 13 38 18 C38 21 44 25 44 25 C44 25 50 21 50 18 C50 14 44 14 44 18 Z"
            fill="#ef6b8c"
          />
          <path
            className={styles.catHeartDelay}
            d="M58 14 C58 11 53 10 53 14 C53 16.5 58 19.5 58 19.5 C58 19.5 63 16.5 63 14 C63 10 58 11 58 14 Z"
            fill="#f79cb4"
          />
        </g>
      )}

      {/* Ground shadow */}
      <ellipse cx="42" cy="66" rx="28" ry="5" fill="rgba(48, 36, 36, 0.2)" />

      {/* Wagging tail */}
      <path
        className={`${styles.catTail} ${isNear || isPetting ? styles.catTailWag : ''}`}
        d="M22 46 Q8 38 14 24"
        fill="none"
        stroke="#e69e5c"
        strokeWidth="5.5"
        strokeLinecap="round"
      />

      {/* Little walking paws */}
      <rect
        x="24"
        y="52"
        width="6"
        height="13"
        rx="3"
        fill="#d98e4c"
        style={{
          transformBox: 'fill-box',
          transformOrigin: 'top center',
          transform: `rotate(${legSwing}deg)`,
        }}
      />
      <rect
        x="48"
        y="52"
        width="6"
        height="13"
        rx="3"
        fill="#d98e4c"
        style={{
          transformBox: 'fill-box',
          transformOrigin: 'top center',
          transform: `rotate(${-legSwing}deg)`,
        }}
      />

      {/* Body */}
      <ellipse cx="40" cy="48" rx="21" ry="11.5" fill="#eda868" />
      <path d="M29 41 Q40 38 50 43" stroke="#c97d3c" strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.65" />

      {/* Cute head */}
      <circle cx="58" cy="39" r="10.5" fill="#f0b074" />
      {/* Ears */}
      <path d="M50 32 L49 21 L57 29 Z" fill="#e09450" />
      <path d="M59 29 L66 21 L67 32 Z" fill="#e09450" />

      {/* Eyes: peaceful closed squint when petted */}
      {isPetting ? (
        <>
          <path d="M53 38 Q56 36 58 38" fill="none" stroke="#4a3122" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M61 38 Q64 36 66 38" fill="none" stroke="#4a3122" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="56" cy="38.5" r="1.6" fill="#4a3122" />
          <circle cx="63" cy="38.5" r="1.6" fill="#4a3122" />
        </>
      )}
      <circle cx="60" cy="42" r="1.3" fill="#c96f7b" />
    </svg>
  );
}

function SummerCart({ isWarmGlow }: { isWarmGlow: boolean }) {
  return (
    <svg width="142" height="148" viewBox="0 0 142 148" aria-label="Xe kem bên hồ">
      <ellipse cx="70" cy="140" rx="54" ry="7" fill="rgba(26, 48, 32, 0.24)" />
      <rect x="67" y="26" width="5" height="68" fill="#8b6240" />

      <g>
        <path d="M12 46 Q70 -6 128 46 Z" fill="#fffaf0" stroke="rgba(0,0,0,0.08)" strokeWidth="1.2" />
        <path d="M12 46 Q32 10 52 46 Z" fill="#ef7e6e" />
        <path d="M52 46 Q70 2 88 46 Z" fill="#f7c95c" />
        <path d="M88 46 Q108 10 128 46 Z" fill="#58b8a8" />
        <circle cx="70" cy="14" r="3.5" fill="#e69e43" />
      </g>

      <g className={`${styles.cartBulbs} ${isWarmGlow ? styles.cartBulbsGlow : ''}`}>
        {[26, 48, 70, 92, 114].map((bx) => (
          <g key={bx}>
            <circle cx={bx} cy="50" r="9" fill="rgba(255, 224, 130, 0.48)" />
            <circle cx={bx} cy="50" r="2.8" fill="#fff5b8" />
          </g>
        ))}
      </g>

      <g transform="translate(38, 72)">
        <rect x="0" y="6" width="18" height="20" rx="4" fill="#ffe985" stroke="#c9a840" strokeWidth="1.2" />
        <rect x="2" y="2" width="14" height="4" rx="1.5" fill="#c77b4c" />
        <circle cx="8" cy="16" r="3" fill="#fff7c2" opacity="0.7" />
      </g>
      <g transform="translate(88, 74)">
        <polygon points="4,10 14,10 9,24" fill="#d9a166" />
        <circle cx="9" cy="8" r="5.5" fill="#f9c2d1" />
        <circle cx="9" cy="2" r="3.5" fill="#fff9eb" />
      </g>

      <rect x="24" y="94" width="90" height="33" rx="6" fill="#fff5e6" stroke="#c49a6c" strokeWidth="2" />
      <rect x="24" y="94" width="90" height="6" rx="3" fill="#58b8a8" />
      <rect x="20" y="90" width="98" height="6" rx="3" fill="#d9a673" />
      <text
        x="69"
        y="110.5"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fill="#c96b59"
        letterSpacing="1"
      >
        GELATO
      </text>
      <path d="M114 100 L128 96" stroke="#8b6240" strokeWidth="3.5" strokeLinecap="round" />

      {[42, 96].map((wx) => (
        <g key={wx}>
          <circle cx={wx} cy="127" r="11.5" fill="#8b6240" stroke="#5e3f28" strokeWidth="2.4" />
          <circle cx={wx} cy="127" r="6" fill="#fff5e6" />
          <circle cx={wx} cy="127" r="2.2" fill="#5e3f28" />
        </g>
      ))}
    </svg>
  );
}

function AutumnBakeryStall({ isWarmGlow }: { isWarmGlow: boolean }) {
  return (
    <svg width="154" height="148" viewBox="0 0 154 148" aria-label="Tiệm bánh ngọt mùa thu">
      <ellipse cx="77" cy="140" rx="60" ry="7" fill="rgba(72, 42, 24, 0.26)" />

      {/* Wooden corner posts */}
      <rect x="22" y="42" width="7" height="92" fill="#7c4e31" />
      <rect x="125" y="42" width="7" height="92" fill="#7c4e31" />

      {/* Striped warm autumn awning */}
      <path d="M10 46 L26 20 H128 L144 46 Z" fill="#c85c2d" />
      <path d="M28 46 L38 20 H56 L50 46 Z" fill="#faead2" />
      <path d="M68 46 L72 20 H90 L92 46 Z" fill="#faead2" />
      <path d="M108 46 L106 20 H122 L128 46 Z" fill="#faead2" />
      <path d="M10 46 Q21 54 32 46 Q43 54 54 46 Q65 54 76 46 Q87 54 98 46 Q109 54 120 46 Q131 54 144 46 L144 43 H10 Z" fill="#a8471f" />

      {/* Hanging warm lantern */}
      <g transform="translate(70, 48)">
        <circle
          cx="7"
          cy="14"
          r="26"
          fill="rgba(255, 212, 128, 0.56)"
          className={`${styles.lanternGlow} ${isWarmGlow ? styles.lanternGlowOn : ''}`}
        />
        <line x1="7" y1="0" x2="7" y2="8" stroke="#5c3a22" strokeWidth="1.6" />
        <rect x="3" y="8" width="8" height="10" rx="2" fill={isWarmGlow ? '#ffe6a3' : '#f5e8cf'} stroke="#5c3a22" strokeWidth="1.2" />
      </g>

      {/* Pastries on wooden counter */}
      <g transform="translate(34, 82)">
        <ellipse cx="14" cy="14" rx="14" ry="4" fill="#e8d8c5" />
        <path d="M4 13 Q8 3 14 3 Q20 3 24 13 Z" fill="#d99441" stroke="#9c5e21" strokeWidth="1.2" />
      </g>
      <g transform="translate(68, 82)">
        <ellipse cx="14" cy="14" rx="14" ry="4" fill="#e8d8c5" />
        <polygon points="4,13 24,13 14,2" fill="#d96e2c" stroke="#91441b" strokeWidth="1.2" />
      </g>
      <g transform="translate(100, 82)">
        <ellipse cx="14" cy="14" rx="14" ry="4" fill="#e8d8c5" />
        <rect x="4" y="6" width="20" height="8" rx="3" fill="#e8b878" stroke="#8a5221" strokeWidth="1.2" />
      </g>

      {/* Stall wooden base */}
      <rect x="18" y="96" width="118" height="40" rx="5" fill="#9c653e" stroke="#6b4226" strokeWidth="2" />
      <rect x="14" y="92" width="126" height="8" rx="3" fill="#ba8154" />
      <line x1="20" y1="112" x2="134" y2="112" stroke="#7d4f2e" strokeWidth="1.5" />
      <rect x="42" y="106" width="70" height="20" rx="4" fill="#fff3e0" opacity="0.92" />
      <text x="53" y="119.5" fontSize="9.5" fontWeight="700" fill="#a8471f" letterSpacing="0.8">
        BAKERY
      </text>
    </svg>
  );
}

function AutumnLeafPile({ isTriggered }: { isTriggered: boolean }) {
  return (
    <svg width="128" height="84" viewBox="0 0 128 84" aria-hidden="true">
      <g>
        <ellipse cx="64" cy="74" rx="46" ry="8" fill="rgba(78, 44, 22, 0.2)" />
        <ellipse cx="42" cy="70" rx="18" ry="8" fill="#c75c28" />
        <ellipse cx="82" cy="71" rx="20" ry="7.5" fill="#b8422a" />
        <ellipse cx="62" cy="65" rx="24" ry="10" fill="#e69435" />
        <ellipse cx="52" cy="62" rx="13" ry="6" fill="#f0b64a" />
        <ellipse cx="76" cy="64" rx="14" ry="6" fill="#d96e2c" />
        <ellipse cx="62" cy="58" rx="9" ry="4.5" fill="#c94b28" />
      </g>
      <g>
        <path className={`${styles.leafScatter} ${isTriggered ? styles.leafBurstActive : ''}`} d="M54 58 L60 50 L64 58 L57 62 Z" fill="#d96426" />
        <path className={`${styles.leafScatter} ${isTriggered ? styles.leafBurstDelay : ''}`} d="M66 56 L73 48 L77 56 L69 60 Z" fill="#f2b84b" />
        <path className={`${styles.leafScatter} ${isTriggered ? styles.leafBurstLate : ''}`} d="M72 60 L79 53 L83 61 L75 64 Z" fill="#b83c2a" />
        <path className={`${styles.leafScatter} ${isTriggered ? styles.leafBurstActive : ''}`} d="M44 62 L51 55 L54 63 L46 66 Z" fill="#e89d30" />
        <path className={`${styles.leafScatter} ${isTriggered ? styles.leafBurstDelay : ''}`} d="M59 54 L65 46 L68 55 L61 58 Z" fill="#c94f2a" />
      </g>
    </svg>
  );
}

function BuildSnowman({
  stage,
  isWarmGlow,
  isLongShadow,
}: {
  stage: number;
  isWarmGlow: boolean;
  isLongShadow: boolean;
}) {
  return (
    <svg width="132" height="128" viewBox="0 0 132 128" aria-label="Đắp người tuyết">
      <ellipse
        cx="54"
        cy="120"
        rx="34"
        ry="6"
        fill="rgba(35, 52, 74, 0.22)"
        className={isLongShadow ? styles.snowmanShadowLong : ''}
      />

      {/* Snow-capped glowing park lantern post */}
      <g transform="translate(88, 12)">
        <circle
          cx="18"
          cy="22"
          r="34"
          fill="rgba(255, 212, 122, 0.52)"
          className={`${styles.lanternGlow} ${isWarmGlow ? styles.lanternGlowOn : ''}`}
        />
        <rect x="15" y="28" width="5" height="82" fill="#3a404a" />
        <rect x="10" y="102" width="15" height="8" rx="2" fill="#3a404a" />
        <path d="M10 28 L25 28 L23 15 L12 15 Z" fill={isWarmGlow ? '#ffe6a3' : '#edf2f7'} stroke="#2f3540" strokeWidth="1.5" />
        <path d="M7 15 L17.5 6 L28 15 Z" fill="#2f3540" />
        <path d="M8 14 Q17.5 3 27 14 Q17.5 11 8 14 Z" fill="#f7fbff" />
      </g>

      {/* Stage 0: Fluffy snow mound waiting to be rolled */}
      {stage === 0 && (
        <g>
          <path d="M18 118 Q36 86 54 90 Q76 82 90 118 Z" fill="#eef5fc" stroke="#c8d8e8" strokeWidth="1.5" />
          <path d="M32 104 Q48 92 66 102" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {/* Stage 1+: Rolled body snowballs */}
      {stage >= 1 && (
        <g>
          <circle cx="53" cy="96" r="24" fill="#f2f7fc" stroke="#d1dfec" strokeWidth="1.5" />
          <circle cx="53" cy="68" r="18" fill="#f6faff" stroke="#d1dfec" strokeWidth="1.5" />
        </g>
      )}

      {/* Stage 2+: Head snowball */}
      {stage >= 2 && (
        <circle cx="53" cy="42" r="13.5" fill="#fbfdff" stroke="#d1dfec" strokeWidth="1.5" />
      )}

      {/* Stage 3: Complete dressed snowman + celebratory sparkles! */}
      {stage >= 3 && (
        <g>
          <path d="M32 72 L12 58 M18 62 L13 54" stroke="#664b3b" strokeWidth="3" strokeLinecap="round" />
          <path d="M74 72 L94 60 M88 64 L93 56" stroke="#664b3b" strokeWidth="3" strokeLinecap="round" />

          <path d="M40 53 Q53 60 66 53 L66 59 Q53 66 40 59 Z" fill="#c93e44" />
          <path d="M45 57 L42 74 L50 75 L52 59 Z" fill="#b83439" />
          <path d="M43.5 66 L50.5 67" stroke="#f7ece4" strokeWidth="2.4" />

          <circle cx="53" cy="70" r="2.2" fill="#2d343e" />
          <circle cx="53" cy="80" r="2.2" fill="#2d343e" />

          <circle cx="48" cy="39" r="1.9" fill="#2d343e" />
          <circle cx="58" cy="39" r="1.9" fill="#2d343e" />
          <polygon points="53,42 66,44 53,46.5" fill="#e67e36" />
          <path d="M47 48 Q53 52 59 48" fill="none" stroke="#2d343e" strokeWidth="1.4" strokeLinecap="round" />

          <path d="M39 36 Q41 22 53 22 Q65 22 67 36 Z" fill="#3a6b8c" />
          <rect x="38" y="32" width="30" height="6" rx="3" fill="#f7ece4" />
          <circle cx="53" cy="20" r="4.5" fill="#f7ece4" />

          {/* Celebratory sparkling snow */}
          <g fill="#fff8c9">
            <path className={styles.sparkle} d="M22 28 L24 22 L26 28 L32 30 L26 32 L24 38 L22 32 L16 30 Z" />
            <path className={styles.sparkleDelay} d="M80 24 L81.5 19 L83 24 L88 25.5 L83 27 L81.5 32 L80 27 L75 25.5 Z" />
            <path className={styles.sparkleLate} d="M18 68 L19.2 64 L20.4 68 L24.5 69.2 L20.4 70.4 L19.2 74.5 L18 70.4 L14 69.2 Z" />
          </g>
        </g>
      )}
    </svg>
  );
}

export function SeasonProps({
  worldX,
  time,
  timeOfDay,
  isWalking,
  isPettingCat,
  snowmanStage,
  onInteractActivity,
}: SeasonPropsLayerProps) {
  const viewBuffer = 1100;
  const isWarmGlow = timeOfDay === 'sunset' || timeOfDay === 'night';
  const isLongShadow = timeOfDay === 'sunset';

  const catWanderOffset = Math.sin(time * 0.45) * 68;
  const catFacingRight = Math.cos(time * 0.45) >= 0;

  return (
    <div className={styles.propsLayer}>
      {/* Spring Wandering Cat */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('spring');
        const act = SEASON_ACTIVITIES.spring.find((a) => a.kind === 'cat')!;
        const catWorldX = segIdx * SEASON_LENGTH + act.localX + catWanderOffset;
        const delta = getWrappedDelta(catWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.catProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'spring-cat',
                  type: 'activity',
                  worldX: catWorldX,
                  activityKind: 'cat',
                })
              }
              aria-label="Vuốt ve mèo mùa xuân"
            >
              <WanderingCat
                isNear={Math.abs(delta) < 160}
                isPetting={isPettingCat}
                facingRight={catFacingRight}
                stepPhase={time * 5.2}
              />
            </button>
          </div>
        );
      })()}

      {/* Spring Flower Cart */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('spring');
        const act = SEASON_ACTIVITIES.spring.find((a) => a.kind === 'flower_cart')!;
        const flowerWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(flowerWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.flowerCartProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'spring-flower_cart',
                  type: 'activity',
                  worldX: flowerWorldX,
                  activityKind: 'flower_cart',
                })
              }
              aria-label="Nhận hoa và thiệp thông điệp"
            >
              <SpringFlowerCart />
            </button>
          </div>
        );
      })()}

      {/* Summer Ice Cream Cart */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('summer');
        const act = SEASON_ACTIVITIES.summer.find((a) => a.kind === 'ice_cream')!;
        const cartWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(cartWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.cartProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'summer-cart',
                  type: 'activity',
                  worldX: cartWorldX,
                  activityKind: 'ice_cream',
                })
              }
              aria-label="Mở xe kem bên hồ"
            >
              <SummerCart isWarmGlow={isWarmGlow} />
            </button>
          </div>
        );
      })()}

      {/* Summer Wooden Lakeside Rain Shelter — back layer behind character (roof rendered in ParkCanvas above rain) */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('summer');
        const act = SEASON_ACTIVITIES.summer.find((a) => a.kind === 'shelter')!;
        const shelterWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(shelterWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.shelterProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'summer-shelter',
                  type: 'activity',
                  worldX: shelterWorldX,
                  activityKind: 'shelter',
                })
              }
              aria-label="Trú mưa dưới chòi gỗ"
            >
              <SummerShelterBack />
            </button>
          </div>
        );
      })()}

      {/* Summer Wooden Fishing Pier anchored directly over the blue river with dry wooden boardwalk connecting to the lawn */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('summer');
        const act = SEASON_ACTIVITIES.summer.find((a) => a.kind === 'fishing')!;
        const fishWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(fishWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div
            className={`${styles.propItem} ${styles.fishingPierAssembly}`}
            style={{ left: `calc(44% + ${delta}px)` }}
          >
            <PromenadeFishingPier />

            {/* 3 Anglers nested inside the pier assembly so stool legs stay locked to the wooden deck surface (y = 38) at every screen height */}
            <div className={styles.pierAnglerLeft}>
              <ExtraShoreAngler time={time} hatColor="#466b96" shirtColor="#d9e8f5" seed={1.2} />
            </div>
            <div className={styles.pierAnglerCenter}>
              <button
                type="button"
                className={styles.propButton}
                onClick={() =>
                  onInteractActivity({
                    id: 'summer-fishing',
                    type: 'activity',
                    worldX: fishWorldX,
                    activityKind: 'fishing',
                  })
                }
                aria-label="Câu cá cùng bạn bên bến cầu gỗ"
              >
                <SummerFishingNpc time={time} />
              </button>
            </div>
            <div className={styles.pierAnglerRight}>
              <ExtraShoreAngler time={time} hatColor="#6e8c58" shirtColor="#f5ebd6" seed={2.7} />
            </div>
          </div>
        );
      })()}

      {/* Autumn Vintage Phone Booth & Little Free Library */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('autumn');
        const act = SEASON_ACTIVITIES.autumn.find((a) => a.kind === 'phone_booth');
        if (!act) return null;
        const phoneWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(phoneWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.cartProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'autumn-phone_booth',
                  type: 'activity',
                  worldX: phoneWorldX,
                  activityKind: 'phone_booth',
                })
              }
              aria-label="Vào bốt điện thoại cổ điển mùa thu"
            >
              <AutumnPhoneBooth isWarmGlow={isWarmGlow} />
            </button>
          </div>
        );
      })()}

      {/* Autumn Bakery Stall */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('autumn');
        const act = SEASON_ACTIVITIES.autumn.find((a) => a.kind === 'bakery')!;
        const stallWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(stallWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.bakeryProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'autumn-bakery',
                  type: 'activity',
                  worldX: stallWorldX,
                  activityKind: 'bakery',
                })
              }
              aria-label="Mở tiệm bánh ngọt mùa thu"
            >
              <AutumnBakeryStall isWarmGlow={isWarmGlow} />
            </button>
          </div>
        );
      })()}

      {/* Autumn Rustling Leaf Piles */}
      {AUTUMN_LEAF_PILES.map((localX, idx) => {
        const segIdx = SEASON_ORDER.indexOf('autumn');
        const delta = getWrappedDelta(segIdx * SEASON_LENGTH + localX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div
            key={`leaf-${idx}`}
            className={`${styles.propItem} ${styles.leafPileProp}`}
            style={{ left: `calc(44% + ${delta}px)` }}
          >
            <AutumnLeafPile isTriggered={isWalking && Math.abs(delta) < 105} />
          </div>
        );
      })}

      {/* Winter Build-a-Snowman */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('winter');
        const act = SEASON_ACTIVITIES.winter.find((a) => a.kind === 'snowman')!;
        const snowWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(snowWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.snowmanProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'winter-snowman',
                  type: 'activity',
                  worldX: snowWorldX,
                  activityKind: 'snowman',
                })
              }
              aria-label="Đắp người tuyết"
            >
              <BuildSnowman stage={snowmanStage} isWarmGlow={isWarmGlow} isLongShadow={isLongShadow} />
            </button>
          </div>
        );
      })()}

      {/* Kite Flying Field — moved exclusively to Autumn for seasonal balance & crisp breeze! */}
      {(['autumn'] as const).map((kiteSeason) => {
        const segIdx = SEASON_ORDER.indexOf(kiteSeason);
        const act = SEASON_ACTIVITIES[kiteSeason].find((a) => a.kind === 'kite');
        if (!act) return null;
        const kiteWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(kiteWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div
            key={`kite-${kiteSeason}`}
            className={`${styles.propItem} ${styles.catProp}`}
            style={{ left: `calc(44% + ${delta}px)` }}
          >
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: `${kiteSeason}-kite`,
                  type: 'activity',
                  worldX: kiteWorldX,
                  activityKind: 'kite',
                })
              }
              aria-label="Thả diều ven sông"
            >
              <KiteFieldMarker season={kiteSeason} />
            </button>
          </div>
        );
      })}

      {/* Winter Hot Cocoa & Waffle Cart */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('winter');
        const act = SEASON_ACTIVITIES.winter.find((a) => a.kind === 'cocoa_cart');
        if (!act) return null;
        const cocoaWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(cocoaWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.cartProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'winter-cocoa_cart',
                  type: 'activity',
                  worldX: cocoaWorldX,
                  activityKind: 'cocoa_cart',
                })
              }
              aria-label="Mua Cacao nóng và Bánh quế"
            >
              <WinterCocoaCart isWarmGlow={isWarmGlow} />
            </button>
          </div>
        );
      })()}

      {/* Spring Watercolor Easel */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('spring');
        const act = SEASON_ACTIVITIES.spring.find((a) => a.kind === 'easel');
        if (!act) return null;
        const easelWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(easelWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.cartProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'spring-easel',
                  type: 'activity',
                  worldX: easelWorldX,
                  activityKind: 'easel',
                })
              }
              aria-label="Vẽ tranh màu nước mùa xuân"
            >
              <SpringEaselProp />
            </button>
          </div>
        );
      })()}

      {/* Winter Cozy Lakeside Bonfire */}
      {(() => {
        const segIdx = SEASON_ORDER.indexOf('winter');
        const act = SEASON_ACTIVITIES.winter.find((a) => a.kind === 'bonfire');
        if (!act) return null;
        const bonfireWorldX = segIdx * SEASON_LENGTH + act.localX;
        const delta = getWrappedDelta(bonfireWorldX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div className={`${styles.propItem} ${styles.cartProp}`} style={{ left: `calc(44% + ${delta}px)` }}>
            <button
              type="button"
              className={styles.propButton}
              onClick={() =>
                onInteractActivity({
                  id: 'winter-bonfire',
                  type: 'activity',
                  worldX: bonfireWorldX,
                  activityKind: 'bonfire',
                })
              }
              aria-label="Ngồi sưởi ấm bên bếp lửa trại mùa đông"
            >
              <WinterBonfireProp isWarmGlow={isWarmGlow} />
            </button>
          </div>
        );
      })()}

      {/* Winter Pre-built Decorative Snowmen wearing berets */}
      {WINTER_DECO_SNOWMEN.map((item) => {
        const segIdx = SEASON_ORDER.indexOf('winter');
        const delta = getWrappedDelta(segIdx * SEASON_LENGTH + item.localX, worldX);
        if (Math.abs(delta) > viewBuffer) return null;
        return (
          <div
            key={item.id}
            className={`${styles.propItem} ${styles.decoSnowmanProp}`}
            style={{ left: `calc(44% + ${delta}px)` }}
          >
            <DecoBeretSnowman
              hatColor={item.hatColor}
              scarfColor={item.scarfColor}
              isLongShadow={isLongShadow}
            />
          </div>
        );
      })}
    </div>
  );
}
