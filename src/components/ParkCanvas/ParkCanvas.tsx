import { type CSSProperties, useMemo } from 'react';
import {
  FISHING_CATCHES,
  FISHING_DIALOGUES,
  KITE_STYLE_LABELS,
  SEASON_ACTIVITIES,
  SEASON_LENGTH,
  SEASON_ORDER,
  SEASONS,
  SPOT_DEFINITIONS,
  TEA_THOUGHTS,
  TOTAL_WORLD_LENGTH,
} from '../../constants/seasons';
import type {
  ActivityKind,
  CatchId,
  KiteStyle,
  LoopSnapshot,
  SeasonId,
  SpotType,
} from '../../types/park';
import { BackgroundPassers } from '../BackgroundPassers/BackgroundPassers';
import { Character } from '../Character/Character';
import { InteractiveSpot } from '../InteractiveSpot/InteractiveSpot';
import { SeasonProps, SummerShelterRoof } from '../SeasonProps/SeasonProps';
import { WeatherEffect } from '../WeatherEffect/WeatherEffect';
import styles from './ParkCanvas.module.css';

interface ParkCanvasProps {
  snapshot: LoopSnapshot;
  showSeasonBanner: boolean;
  showLapBanner: boolean;
  onSkatePass?: () => void;
  onSipTea: () => void;
  onOpenFishLog: () => void;
  onToggleGazeboView: () => void;
  onCycleKiteStyle: () => void;
  onInteractSpot: (spot?: {
    id: string;
    type: SpotType;
    worldX: number;
    activityKind?: ActivityKind;
  }) => void;
}

function getSignedWrappedDelta(targetX: number, centerX: number): number {
  let diff = (targetX - centerX) % TOTAL_WORLD_LENGTH;
  if (diff > TOTAL_WORLD_LENGTH / 2) diff -= TOTAL_WORLD_LENGTH;
  if (diff < -TOTAL_WORLD_LENGTH / 2) diff += TOTAL_WORLD_LENGTH;
  return diff;
}

const RAILING_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="28" viewBox="0 0 96 28">
    <rect x="0" y="6" width="96" height="3.5" fill="#5c524a"/>
    <rect x="0" y="19" width="96" height="2.5" fill="#6f6359"/>
    <rect x="4" y="4" width="5" height="24" rx="1.5" fill="#4f463f"/>
    <rect x="52" y="4" width="5" height="24" rx="1.5" fill="#4f463f"/>
    <circle cx="6.5" cy="3.5" r="2.5" fill="#6e635a"/>
    <circle cx="54.5" cy="3.5" r="2.5" fill="#6e635a"/>
  </svg>`,
);

interface PropItem {
  key: string;
  localX: number;
  scale: number;
  variant: number;
}

const TREE_OFFSETS: PropItem[] = [
  { key: 't1', localX: 140, scale: 1.05, variant: 0 },
  { key: 't2', localX: 480, scale: 0.92, variant: 1 },
  { key: 't3', localX: 930, scale: 1.12, variant: 2 },
  { key: 't4', localX: 1320, scale: 0.96, variant: 0 },
  { key: 't5', localX: 1620, scale: 0.88, variant: 1 },
  { key: 't6', localX: 2070, scale: 1.08, variant: 2 },
  { key: 't7', localX: 2420, scale: 0.95, variant: 0 },
];

// Every lamp is >= 150px clear of Fishing NPC (1440), Shelter (2200), Flower Cart (1240) & Kite Field (2210)!
const LAMP_OFFSETS = [280, 665, 1020, 1640, 2040, 2360];

const BRIDGE_OFFSET = 1320;

const SHIMMERS = Array.from({ length: 18 }, (_, i) => ({
  top: 14 + (i * 19) % 72,
  left: (i * 23) % 94,
  width: 34 + (i * 17) % 58,
  delay: (i * 0.45) % 3.2,
}));

const GROUND_SCATTER = Array.from({ length: 26 }, (_, i) => ({
  offset: (i * 107) % 2600,
  bottom: 8 + (i * 13) % 58,
  w: 6 + (i % 5) * 3,
  h: 3 + (i % 3) * 1.6,
  rot: (i * 37) % 180,
  alt: i % 2 === 0,
}));

const FOREGROUND_TUFTS = Array.from({ length: 8 }, (_, i) => ({
  offset: i * 320 + 60,
  scale: 0.85 + (i % 3) * 0.22,
}));

const NIGHT_STARS = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 29 + 7) % 96,
  top: 4 + ((i * 19 + 11) % 68),
  size: i % 5 === 0 ? 3 : 1.8 + (i % 2) * 0.8,
  delay: (i * 0.37) % 3.1,
}));

function ParkTree({ season, scale, variant }: { season: SeasonId; scale: number; variant: number }) {
  const p = SEASONS[season].palette;

  if (season === 'winter') {
    if (variant === 1) {
      // Snow-laden evergreen pine
      return (
        <svg width="150" height="220" viewBox="0 0 150 220" style={{ transform: `scale(${scale})` }}>
          <ellipse cx="75" cy="212" rx="44" ry="8" fill="rgba(35,50,70,0.22)" />
          <rect x="66" y="156" width="18" height="58" rx="4" fill={p.treeTrunk} />
          <polygon points="75,18 28,96 122,96" fill={p.treeCanopyA} />
          <polygon points="75,58 18,142 132,142" fill={p.treeCanopyC} />
          <polygon points="75,102 10,180 140,180" fill={p.treeCanopyA} />
          {/* Snow caps */}
          <path d="M75 18 L48 62 Q64 56 75 64 Q88 55 102 62 Z" fill={p.treeCanopyB} />
          <path d="M56 88 Q75 78 96 88 L114 114 Q86 105 74 115 Q58 106 36 114 Z" fill={p.treeCanopyB} opacity="0.95" />
          <path d="M36 138 Q74 128 114 138 L128 158 Q88 148 75 158 Q56 148 22 158 Z" fill={p.treeCanopyB} opacity="0.92" />
        </svg>
      );
    }

    // Bare frosted winter tree with cozy snow dusting
    return (
      <svg width="170" height="230" viewBox="0 0 170 230" style={{ transform: `scale(${scale})` }}>
        <ellipse cx="85" cy="222" rx="46" ry="8" fill="rgba(35,50,70,0.2)" />
        <path d="M76 222 Q80 160 77 110 Q66 86 42 66" fill="none" stroke={p.treeTrunk} strokeWidth="10" strokeLinecap="round" />
        <path d="M88 222 Q87 160 92 108 Q106 82 132 62" fill="none" stroke={p.treeTrunk} strokeWidth="9" strokeLinecap="round" />
        <path d="M84 126 Q84 72 86 38" fill="none" stroke={p.treeTrunk} strokeWidth="7" strokeLinecap="round" />
        <path d="M58 80 Q40 62 28 52" fill="none" stroke={p.treeTrunk} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M108 82 Q122 58 136 42" fill="none" stroke={p.treeTrunk} strokeWidth="4.5" strokeLinecap="round" />
        {/* Delicate snow resting on branches */}
        <path d="M38 64 Q54 58 70 78" fill="none" stroke="#f2f7fc" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
        <path d="M98 84 Q114 64 134 58" fill="none" stroke="#f2f7fc" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
        <path d="M74 52 Q85 40 97 50" fill="none" stroke="#f2f7fc" strokeWidth="4" strokeLinecap="round" opacity="0.88" />
      </svg>
    );
  }

  return (
    <svg
      width="200"
      height="240"
      viewBox="0 0 200 240"
      style={{
        transform: `scale(${scale})`,
        filter: 'drop-shadow(0 8px 14px rgba(34, 24, 20, 0.14))',
      }}
    >
      <ellipse cx="100" cy="230" rx="54" ry="9" fill={p.pathShadow} />
      {/* Trunk with gentle wood grain shading */}
      <path d="M90 230 Q94 176 92 128 L108 128 Q106 176 112 230 Z" fill={p.treeTrunk} />
      <path d="M96 226 Q98 182 97 136" stroke="rgba(255,244,228,0.18)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M104 224 Q103 184 105 144" stroke="rgba(24,14,10,0.22)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M96 142 L68 112" stroke={p.treeTrunk} strokeWidth="6" strokeLinecap="round" />
      <path d="M104 138 L136 110" stroke={p.treeTrunk} strokeWidth="6" strokeLinecap="round" />

      {/* Multi-tone layered canopy with sunlit dappled highlights */}
      <circle cx="62" cy="108" r={variant === 1 ? 38 : 42} fill={p.treeCanopyC} />
      <circle cx="138" cy="110" r={variant === 2 ? 42 : 36} fill={p.treeCanopyC} />
      <circle cx="100" cy="76" r="48" fill={p.treeCanopyA} />
      <circle cx="72" cy="86" r="34" fill={p.treeCanopyA} />
      <circle cx="128" cy="88" r="36" fill={p.treeCanopyA} />
      <circle cx="88" cy="60" r="28" fill={p.treeCanopyB} opacity="0.88" />
      <circle cx="118" cy="72" r="22" fill={p.treeCanopyB} opacity="0.78" />
      <circle cx="64" cy="88" r="18" fill={p.treeCanopyB} opacity="0.62" />
      {/* Sunlit dapple spots */}
      <circle cx="96" cy="52" r="11" fill="rgba(255, 252, 238, 0.32)" />
      <circle cx="126" cy="76" r="8" fill="rgba(255, 252, 238, 0.25)" />
    </svg>
  );
}

function CatchIllustration({ catchId }: { catchId: CatchId }) {
  if (catchId === 'carp') {
    return (
      <svg width="78" height="44" viewBox="0 0 78 44" aria-hidden="true">
        <polygon points="18,22 2,8 2,36" fill="#e69e4a" />
        <ellipse cx="42" cy="22" rx="26" ry="14" fill="#f7c865" stroke="#c98532" strokeWidth="1.5" />
        <circle cx="56" cy="18" r="2.6" fill="#2e221b" />
        <path d="M34 10 Q42 22 34 34" stroke="#ffeab0" strokeWidth="2.4" fill="none" />
      </svg>
    );
  }
  if (catchId === 'minnow') {
    return (
      <svg width="74" height="38" viewBox="0 0 74 38" aria-hidden="true">
        <polygon points="16,19 4,9 4,29" fill="#5da9a2" />
        <ellipse cx="38" cy="19" rx="22" ry="9.5" fill="#8ad4ce" stroke="#478782" strokeWidth="1.4" />
        <circle cx="51" cy="16.5" r="2.2" fill="#243036" />
        <path d="M26 19 H44" stroke="#d5f7f5" strokeWidth="2" opacity="0.7" />
      </svg>
    );
  }
  if (catchId === 'turtle') {
    return (
      <svg width="72" height="48" viewBox="0 0 72 48" aria-hidden="true">
        <ellipse cx="18" cy="36" rx="7" ry="4" fill="#6d9c61" />
        <ellipse cx="44" cy="36" rx="7" ry="4" fill="#6d9c61" />
        <circle cx="56" cy="26" r="8" fill="#77ab6a" />
        <circle cx="59" cy="24" r="1.7" fill="#243025" />
        <path d="M12 30 Q30 6 50 30 Z" fill="#4f7c46" stroke="#34572d" strokeWidth="1.6" />
        <path d="M20 26 Q30 14 42 26" stroke="#7fb372" strokeWidth="1.8" fill="none" />
      </svg>
    );
  }
  if (catchId === 'starfish') {
    return (
      <svg width="64" height="60" viewBox="0 0 64 60" aria-hidden="true">
        <polygon
          points="32,4 39,22 58,22 43,34 48,54 32,42 16,54 21,34 6,22 25,22"
          fill="#f28c79"
          stroke="#c96151"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="30" r="3" fill="#ffd4c9" />
      </svg>
    );
  }
  return (
    <svg width="64" height="58" viewBox="0 0 64 58" aria-hidden="true">
      <path d="M18 8 H36 V34 L52 38 Q58 40 56 48 H16 V8 Z" fill="#6c5a4e" stroke="#45372f" strokeWidth="2" />
      <rect x="18" y="8" width="18" height="7" fill="#8d786a" />
    </svg>
  );
}

function KiteGraphic({ style }: { style: KiteStyle }) {
  if (style === 'butterfly') {
    return (
      <g>
        <ellipse cx="-24" cy="-8" rx="26" ry="18" fill="#6cc7b8" stroke="#fffaf2" strokeWidth="2.4" transform="rotate(-18 -24 -8)" />
        <ellipse cx="24" cy="-8" rx="26" ry="18" fill="#ef7e6e" stroke="#fffaf2" strokeWidth="2.4" transform="rotate(18 24 -8)" />
        <ellipse cx="-18" cy="14" rx="18" ry="13" fill="#f7c95c" stroke="#fffaf2" strokeWidth="2" />
        <ellipse cx="18" cy="14" rx="18" ry="13" fill="#7cb8e8" stroke="#fffaf2" strokeWidth="2" />
        <rect x="-4" y="-18" width="8" height="44" rx="4" fill="#463226" />
      </g>
    );
  }
  if (style === 'koi') {
    return (
      <g>
        <path d="M-38 0 Q-10 -24 34 -12 L52 -22 L44 0 L52 22 L34 12 Q-10 24 -38 0 Z" fill="#e86f34" stroke="#fff3e0" strokeWidth="2" />
        <circle cx="-22" cy="-3" r="4" fill="#fffaf0" />
        <circle cx="-23" cy="-3" r="2" fill="#2e221b" />
        <path d="M-6 -14 Q0 0 -6 14 M10 -12 Q16 0 10 12" stroke="#ffe0a3" strokeWidth="2.2" fill="none" />
      </g>
    );
  }
  if (style === 'diamond') {
    return (
      <g>
        <polygon points="0,-38 30,0 0,38 -30,0" fill="#f2b84b" stroke="#fffaf0" strokeWidth="2.2" />
        <polygon points="0,-38 30,0 0,0" fill="#e06f4e" />
        <polygon points="0,0 -30,0 0,38" fill="#6b9cc4" />
        <line x1="0" y1="-38" x2="0" y2="38" stroke="#fffaf0" strokeWidth="1.8" />
        <line x1="-30" y1="0" x2="30" y2="0" stroke="#fffaf0" strokeWidth="1.8" />
      </g>
    );
  }
  // Swallow kite
  return (
    <g>
      <path d="M0 -24 Q24 -16 48 -28 Q30 0 18 6 Q26 24 36 38 Q12 24 0 18 Q-12 24 -36 38 Q-26 24 -18 6 Q-30 0 -48 -28 Q-24 -16 0 -24 Z" fill="#465878" stroke="#fff5e6" strokeWidth="2" />
      <path d="M0 -18 L10 6 L0 12 L-10 6 Z" fill="#f5e6d2" />
    </g>
  );
}

export function ParkCanvas({
  snapshot,
  showSeasonBanner,
  showLapBanner,
  onSkatePass,
  onSipTea,
  onOpenFishLog,
  onToggleGazeboView,
  onCycleKiteStyle,
  onInteractSpot,
}: ParkCanvasProps) {
  const {
    worldX,
    season,
    timeOfDay,
    isRaining,
    playerAction,
    facing,
    walkPhase,
    time,
    activeSpotId,
    nearbySpot,
    snowmanStage,
    heldFlower,
    heldIceCream,
    heldPastry,
    heldCocoa,
    activeModal,
    fishingBite,
    fishingResult,
    caughtTypes,
    teaSipActive,
    teaSipCount,
    gazeboViewMode,
    kiteOffsetX,
    kiteStyle,
  } = snapshot;
  const cfg = SEASONS[season];
  const p = cfg.palette;

  const isSunset = timeOfDay === 'sunset';
  const isNight = timeOfDay === 'night';
  const lampsLit = isNight || isSunset || isRaining || cfg.hasLampGlow;
  const effectiveLampOpacity = isNight
    ? 1
    : isSunset
      ? Math.max(0.62, p.lampGlowOpacity)
      : p.lampGlowOpacity;

  const sceneVars: CSSProperties = {
    ['--sky-top' as string]: p.skyTop,
    ['--sky-mid' as string]: p.skyMid,
    ['--sky-bottom' as string]: p.skyBottom,
    ['--sun-color' as string]: p.sunColor,
    ['--sun-glow' as string]: p.sunGlow,
    ['--cloud-color' as string]: p.cloudColor,
    ['--cloud-opacity' as string]: isNight ? p.cloudOpacity * 0.28 : p.cloudOpacity,
    ['--far-hill' as string]: p.farHill,
    ['--mid-hill' as string]: p.midHill,
    ['--far-tree-primary' as string]: p.farTreePrimary,
    ['--far-tree-secondary' as string]: p.farTreeSecondary,
    ['--far-bank' as string]: p.farBank,
    ['--river-top' as string]: p.riverTop,
    ['--river-bottom' as string]: p.riverBottom,
    ['--river-shimmer' as string]: isNight ? 'rgba(228, 240, 255, 0.78)' : isSunset ? 'rgba(255, 206, 148, 0.85)' : p.riverShimmer,
    ['--river-reflection' as string]: p.riverReflection,
    ['--wall-color' as string]: p.wallColor,
    ['--wall-top' as string]: p.wallTop,
    ['--lawn-top' as string]: p.lawnTop,
    ['--lawn-bottom' as string]: p.lawnBottom,
    ['--path-base' as string]: p.pathBase,
    ['--path-brick-a' as string]: p.pathBrickA,
    ['--path-brick-b' as string]: p.pathBrickB,
    ['--path-curb' as string]: p.pathCurb,
    ['--path-shadow' as string]: p.pathShadow,
    ['--lamp-glow' as string]: p.lampGlow,
    ['--lamp-glow-opacity' as string]: effectiveLampOpacity,
    ['--ambient-tint' as string]: p.ambientTint,
  };

  // Smooth parallax scroll offsets
  const farHillShift = -((worldX * 0.08) % 1000);
  const farTreeShift = -((worldX * 0.22) % 900);
  const pathTileShift = -(worldX % 64);
  const railTileShift = -(worldX % 96);

  // Visible trees, lamps, bridges, spots across wraparound seasons
  const visibleElements = useMemo(() => {
    const viewBuffer = 1150;
    const trees: Array<{ key: string; delta: number; scale: number; variant: number; season: SeasonId }> = [];
    const lamps: Array<{ key: string; delta: number }> = [];
    const spots: Array<{
      id: string;
      type: SpotType;
      worldX: number;
      delta: number;
      label: string;
      hint: string;
      season: SeasonId;
    }> = [];
    const halfSeason = SEASON_LENGTH / 2;
    const rawBridge =
      ((((BRIDGE_OFFSET - worldX * 0.25) % SEASON_LENGTH) + SEASON_LENGTH + halfSeason) %
        SEASON_LENGTH) -
      halfSeason;
    const bridgeDelta: number | null = Math.abs(rawBridge) <= viewBuffer ? rawBridge : null;

    SEASON_ORDER.forEach((segSeason, segIndex) => {
      const segStart = segIndex * SEASON_LENGTH;

      for (const tree of TREE_OFFSETS) {
        // Keep Summer pier zone (1320 & 1620) open and unobstructed by big tree canopies!
        if (segSeason === 'summer' && (tree.localX === 1320 || tree.localX === 1620)) {
          continue;
        }
        const delta = getSignedWrappedDelta(segStart + tree.localX, worldX);
        if (Math.abs(delta) <= viewBuffer) {
          trees.push({
            key: `${segSeason}-${tree.key}`,
            delta,
            scale: tree.scale,
            variant: tree.variant,
            season: segSeason,
          });
        }
      }

      for (let i = 0; i < LAMP_OFFSETS.length; i += 1) {
        const delta = getSignedWrappedDelta(segStart + LAMP_OFFSETS[i], worldX);
        if (Math.abs(delta) <= viewBuffer) {
          lamps.push({ key: `${segSeason}-lamp-${i}`, delta });
        }
      }

      for (const def of SPOT_DEFINITIONS) {
        const spotWorldX = segStart + def.localX;
        const delta = getSignedWrappedDelta(spotWorldX, worldX);
        if (Math.abs(delta) <= viewBuffer) {
          spots.push({
            id: `${segSeason}-${def.id}`,
            type: def.type,
            worldX: spotWorldX,
            delta,
            label: def.label,
            hint: def.actionHint[segSeason],
            season: segSeason,
          });
        }
      }
    });

    const shelterAct = SEASON_ACTIVITIES.summer.find((a) => a.kind === 'shelter')!;
    const rawShelter = getSignedWrappedDelta(
      SEASON_ORDER.indexOf('summer') * SEASON_LENGTH + shelterAct.localX,
      worldX,
    );
    const shelterDelta = Math.abs(rawShelter) <= viewBuffer ? rawShelter : null;

    return { trees, lamps, spots, bridgeDelta, shelterDelta };
  }, [worldX]);

  const cameraClass =
    playerAction === 'picnic'
      ? styles.cameraPicnicZoom
      : playerAction === 'sitting_bench'
        ? styles.cameraBenchZoom
        : '';

  const characterStageClass =
    playerAction === 'picnic'
      ? styles.characterPicnicStage
      : playerAction === 'sitting_bench'
        ? styles.characterBenchStage
        : playerAction === 'sheltering'
          ? styles.characterShelterStage
          : playerAction === 'fishing'
            ? styles.characterFishingStage
            : '';

  // Gentle alternating dialogue index while fishing beside friend
  const fishingLineIndex = Math.floor(time / 4.2) % FISHING_DIALOGUES.length;
  const fishingLine = FISHING_DIALOGUES[fishingLineIndex];
  const showFishingBubble = (time % 4.2) < 3.4;

  return (
    <main className={styles.viewport} style={sceneVars}>
      <div className={`${styles.cameraRig} ${cameraClass}`}>
        {/* 1. Sky gradient + sunset/night/rain crossfade + stars + sun/moon */}
        <div className={styles.sky} />
        <div className={`${styles.sunsetSkyOverlay} ${isSunset ? styles.overlayVisible : ''}`} aria-hidden="true" />
        <div className={`${styles.nightSkyOverlay} ${isNight ? styles.overlayVisible : ''}`} aria-hidden="true" />
        <div className={`${styles.rainSkyOverlay} ${isRaining && !isNight ? styles.overlayVisible : ''}`} aria-hidden="true" />

        <div className={`${styles.starsLayer} ${isNight ? styles.overlayVisible : ''}`} aria-hidden="true">
          {NIGHT_STARS.map((star, idx) => (
            <span
              key={idx}
              className={styles.starDot}
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: `${star.delay}s`,
              }}
            />
          ))}
        </div>

        <div
          className={`${styles.sunHalo} ${isSunset ? styles.sunSunset : ''} ${isNight ? styles.sunHidden : ''}`}
          style={{ top: `${p.sunY}%` }}
        >
          <div className={styles.sunDisc} />
        </div>

        <div className={`${styles.moonHalo} ${isNight ? styles.moonVisible : ''}`} aria-hidden="true">
          <div className={styles.moonDisc} />
        </div>

        {/* 2. Drifting clouds */}
        <div className={styles.cloudsLayer} aria-hidden="true">
          {[0, 1, 2, 3].map((idx) => {
            const x = ((idx * 31 + time * (0.45 + idx * 0.08) - worldX * 0.008) % 128 + 128) % 128 - 14;
            const y = 10 + (idx % 3) * 14;
            return (
              <svg
                key={idx}
                className={styles.cloud}
                style={{ left: `${x}%`, top: `${y}%` }}
                width={150 + idx * 24}
                height="58"
                viewBox="0 0 160 58"
              >
                <path d="M22 48 Q8 48 10 34 Q12 22 28 22 Q34 8 56 10 Q74 2 92 14 Q112 6 126 20 Q146 20 148 36 Q148 48 134 48 Z" />
              </svg>
            );
          })}
        </div>

        {/* 3. Distant hills — 4 copies (4000px) so 1920x1080 & ultrawide screens stay seamlessly edge-to-edge */}
        <div className={styles.farHillsLayer} aria-hidden="true">
          <div
            className={styles.hillRepeat}
            style={{ transform: `translate3d(${farHillShift}px, 0, 0)` }}
          >
            {[0, 1, 2, 3].map((copy) => (
              <svg
                key={copy}
                className={styles.hillSvg}
                style={{ width: '1000px' }}
                viewBox="0 0 1000 220"
                preserveAspectRatio="none"
              >
                <path
                  className={styles.farHillPath}
                  d="M0 220 L0 112 Q140 42 290 98 Q460 18 650 86 Q820 34 1000 102 L1000 220 Z"
                />
                <path
                  className={styles.midHillPath}
                  d="M0 220 L0 148 Q190 90 380 142 Q580 84 780 138 Q910 104 1000 142 L1000 220 Z"
                />
              </svg>
            ))}
          </div>
        </div>

        {/* 4. Distant iconic arched park bridge */}
        {visibleElements.bridgeDelta !== null && (
          <div
            className={styles.bridgeWrap}
            style={{ left: `calc(50% + ${visibleElements.bridgeDelta}px)` }}
            aria-hidden="true"
          >
            <svg width="340" height="84" viewBox="0 0 340 84">
              <path
                d="M0 64 Q85 18 170 28 Q255 18 340 64 L340 84 L298 84 Q256 44 214 84 L126 84 Q84 44 42 84 L0 84 Z"
                fill={p.bridgeColor}
              />
              <path d="M0 62 Q85 16 170 26 Q255 16 340 62" fill="none" stroke={p.bridgeHighlight} strokeWidth="4" />
              {/* Tiny bridge lamps */}
              {[72, 170, 268].map((lx) => (
                <g key={lx}>
                  <line x1={lx} y1={lx === 170 ? 25 : 32} x2={lx} y2={lx === 170 ? 11 : 18} stroke="#58524e" strokeWidth="2.2" />
                  <circle cx={lx} cy={lx === 170 ? 9 : 16} r="3.4" fill={lampsLit ? '#ffe29c' : '#fffaf0'} />
                  {lampsLit && (
                    <circle cx={lx} cy={lx === 170 ? 9 : 16} r={isNight ? 18 : 13} fill="rgba(255, 214, 128, 0.48)" />
                  )}
                </g>
              ))}
            </svg>
          </div>
        )}

        {/* 5. Far treeline — 4 copies (3600px) so wide screens never show a gap */}
        <div className={styles.farTreesLayer} aria-hidden="true">
          <div
            className={styles.hillRepeat}
            style={{ transform: `translate3d(${farTreeShift}px, 0, 0)` }}
          >
            {[0, 1, 2, 3].map((copy) => (
              <svg
                key={copy}
                width="900"
                height="135"
                viewBox="0 0 900 135"
                style={{ flexShrink: 0 }}
              >
                <g className={styles.farTreeFillA}>
                  <circle cx="48" cy="108" r="34" />
                  <circle cx="152" cy="100" r="42" />
                  <circle cx="286" cy="106" r="36" />
                  <circle cx="418" cy="96" r="44" />
                  <circle cx="560" cy="108" r="36" />
                  <circle cx="696" cy="98" r="44" />
                  <circle cx="834" cy="106" r="36" />
                </g>
                <g className={styles.farTreeFillB} opacity="0.88">
                  <circle cx="98" cy="112" r="28" />
                  <circle cx="218" cy="110" r="32" />
                  <circle cx="352" cy="106" r="34" />
                  <circle cx="490" cy="112" r="30" />
                  <circle cx="628" cy="106" r="34" />
                  <circle cx="766" cy="110" r="32" />
                </g>
              </svg>
            ))}
          </div>
        </div>

        {/* 6. Far grassy bank + Background passers (walkers, cyclist, skateboarder, boats, birds) */}
        <div className={styles.farBankStrip} aria-hidden="true" />
        <BackgroundPassers
          worldX={worldX}
          time={time}
          season={season}
          onSkatePass={onSkatePass}
        />

        {/* 7. Sparkling river (turns into crystalline frozen lake with ice cracks in Winter!) */}
        <div className={`${styles.river} ${season === 'winter' ? styles.frozenRiver : ''}`} aria-hidden="true">
          <div className={`${styles.sunsetRiverTint} ${isSunset ? styles.overlayVisible : ''}`} />
          <div className={`${styles.nightRiverTint} ${isNight ? styles.overlayVisible : ''}`} />
          <div className={styles.riverReflection} style={{ left: '68%', width: '160px' }} />
          <div className={`${styles.moonRiverReflection} ${isNight ? styles.overlayVisible : ''}`} />
          {season === 'winter' && (
            <svg className={styles.iceCracksOverlay} viewBox="0 0 1200 120" preserveAspectRatio="none">
              <path d="M120 18 L184 52 L162 88 M184 52 L248 64" fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth="1.4" />
              <path d="M520 26 L568 62 L630 48 M568 62 L542 104" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="1.2" />
              <path d="M890 22 L942 58 L1018 46 M942 58 L980 96" fill="none" stroke="rgba(255,255,255,0.74)" strokeWidth="1.4" />
              <path d="M0 44 H1200 M0 82 H1200" stroke="rgba(255,255,255,0.34)" strokeWidth="1" />
            </svg>
          )}
          {SHIMMERS.map((shimmer, idx) => (
            <span
              key={idx}
              className={styles.riverShimmer}
              style={{
                top: `${shimmer.top}%`,
                left: `${((shimmer.left - worldX * 0.03) % 100 + 100) % 100}%`,
                width: `${shimmer.width}px`,
                animationDelay: `${shimmer.delay}s`,
              }}
            />
          ))}
        </div>

        {/* 8. Retaining stone wall & low railing */}
        <div className={styles.riverWall} aria-hidden="true" />
        <div
          className={styles.railingRepeat}
          style={{
            backgroundImage: `url("data:image/svg+xml,${RAILING_SVG}")`,
            backgroundPositionX: `${railTileShift}px`,
          }}
          aria-hidden="true"
        />

        {/* 9. Midground grassy lawn */}
        <div className={styles.lawn} aria-hidden="true" />

        {/* 10. Hero park trees & glowing streetlamps */}
        <div className={styles.lawnPropsLayer} aria-hidden="true">
          {visibleElements.trees.map((tree) => (
            <div
              key={tree.key}
              className={`${styles.worldTree} ${isSunset ? styles.sunsetTreeLongShadow : ''}`}
              style={{ left: `calc(44% + ${tree.delta}px)` }}
            >
              <ParkTree season={tree.season} scale={tree.scale} variant={tree.variant} />
            </div>
          ))}

          {visibleElements.lamps.map((lamp) => (
            <div
              key={lamp.key}
              className={styles.worldLamp}
              style={{ left: `calc(44% + ${lamp.delta}px)` }}
            >
              <div className={styles.lampHalo} />
              <div className={`${styles.lampGroundPool} ${isNight || isSunset ? styles.lampPoolVisible : ''}`} />
              <svg width="38" height="168" viewBox="0 0 38 168">
                <rect x="14" y="158" width="10" height="10" rx="2" fill="#3a3f47" />
                <rect x="16.5" y="28" width="5" height="132" fill="#343942" />
                <path d="M12 28 L26 28 L24 14 L14 14 Z" fill={lampsLit ? '#ffe6a3' : '#f4f0e4'} stroke="#2c3038" strokeWidth="1.8" />
                <path d="M10 14 L19 6 L28 14 Z" fill="#2e333c" />
                <circle cx="19" cy="5" r="2.2" fill="#2e333c" />
              </svg>
            </div>
          ))}
        </div>

        {/* 11. Brick-paved promenade walkway */}
        <div
          className={styles.promenade}
          style={{ backgroundPositionX: `${pathTileShift}px, 0, 0` }}
          aria-hidden="true"
        >
          {GROUND_SCATTER.map((item, idx) => {
            const half = SEASON_LENGTH / 2;
            const delta =
              ((((item.offset - worldX) % SEASON_LENGTH) + SEASON_LENGTH + half) % SEASON_LENGTH) -
              half;
            if (Math.abs(delta) > 950) return null;
            return (
              <span
                key={idx}
                className={styles.scatterItem}
                style={{
                  left: `calc(44% + ${delta}px)`,
                  bottom: `${item.bottom}%`,
                  width: `${item.w}px`,
                  height: `${item.h}px`,
                  transform: `rotate(${item.rot}deg)`,
                  background: item.alt ? p.groundScatterColor : p.groundScatterSecondary,
                }}
              />
            );
          })}
        </div>

        {/* 12. Interactive spots (park bench & riverside picnic lawn) */}
        {visibleElements.spots.map((spot) => (
          <InteractiveSpot
            key={spot.id}
            id={spot.id}
            type={spot.type}
            worldX={spot.worldX}
            screenOffsetPx={spot.delta}
            season={spot.season}
            label={spot.label}
            hint={spot.hint}
            isNearby={nearbySpot?.id === spot.id}
            isActive={activeSpotId === spot.id}
            onInteract={onInteractSpot}
          />
        ))}

        {/* 12b. Seasonal Ambient Props (cat, gelato cart, bakery, leaf piles, buildable snowman) */}
        <SeasonProps
          worldX={worldX}
          time={time}
          timeOfDay={timeOfDay}
          isWalking={playerAction === 'walking'}
          isPettingCat={playerAction === 'petting_cat'}
          snowmanStage={snowmanStage}
          onInteractActivity={onInteractSpot}
        />

        {/* 13. Player Character */}
        <div className={`${styles.characterStage} ${characterStageClass}`}>
          <Character
            season={season}
            timeOfDay={timeOfDay}
            action={playerAction}
            facing={facing}
            walkPhase={walkPhase}
            time={time}
            heldFlower={heldFlower}
            heldIceCream={heldIceCream}
            heldPastry={heldPastry}
            heldCocoa={heldCocoa}
          />
        </div>

        {/* 14. Subtle foreground depth silhouettes */}
        <div className={styles.foregroundLayer} aria-hidden="true">
          {FOREGROUND_TUFTS.map((tuft, idx) => {
            const wrapped = (((tuft.offset - worldX * 1.24) % 2560) + 2560) % 2560 - 320;
            return (
              <svg
                key={idx}
                className={styles.fgTuft}
                style={{ left: `${wrapped}px`, transform: `translateX(-50%) scale(${tuft.scale})` }}
                width="96"
                height="62"
                viewBox="0 0 96 62"
              >
                <path
                  d="M12 62 Q16 26 28 18 Q24 40 30 62 Z M32 62 Q42 18 56 12 Q48 36 52 62 Z M56 62 Q68 24 84 22 Q74 42 78 62 Z"
                  fill={season === 'winter' ? '#dbe6f0' : season === 'autumn' ? '#9e6233' : '#3c6e3b'}
                />
              </svg>
            );
          })}
        </div>

        {/* 15. Weather particles (petals, motes/butterflies/fireflies, rain clipped dry under shelter, maple leaves, dense snowflakes) */}
        <WeatherEffect
          season={season}
          timeOfDay={timeOfDay}
          isRaining={isRaining}
          windBias={snapshot.velocity}
          shelterDeltaPx={visibleElements.shelterDelta}
        />

        {/* 15b. Summer Wooden Shelter Roof rendered ABOVE character & rain so raindrops never fall through roof */}
        {visibleElements.shelterDelta !== null && (
          <div
            className={styles.shelterRoofOverlay}
            style={{ left: `calc(44% + ${visibleElements.shelterDelta}px)` }}
            aria-hidden="true"
          >
            <SummerShelterRoof isWarmGlow={lampsLit} />
          </div>
        )}

        {/* 16. Delicate seasonal & time-of-day atmosphere tint */}
        <div className={`${styles.rainWash} ${isRaining ? styles.overlayVisible : ''}`} aria-hidden="true" />
        <div className={`${styles.sunsetWash} ${isSunset ? styles.overlayVisible : ''}`} aria-hidden="true" />
        <div className={`${styles.nightWash} ${isNight ? styles.overlayVisible : ''}`} aria-hidden="true" />
        <div className={styles.ambientWash} aria-hidden="true" />
      </div>

      {/* Cozy close-up Gazebo View — 2 switchable camera views ([V]): Bench vs Cinematic "Thả hồn" */}
      {playerAction === 'sheltering' && (
        <div className={styles.shelterViewOverlay} style={sceneVars}>
          <div className={gazeboViewMode === 'cinematic' ? styles.cinematicZoom : ''} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)' }}>
            <div className={styles.shelterOutsideSky}>
              <div className={`${styles.sunsetSkyOverlay} ${isSunset ? styles.overlayVisible : ''}`} />
              <div className={`${styles.nightSkyOverlay} ${isNight ? styles.overlayVisible : ''}`} />
              <div className={`${styles.rainSkyOverlay} ${isRaining && !isNight ? styles.overlayVisible : ''}`} />
              {!isNight && !isRaining && <div className={styles.fishingSun} />}
              {isNight && <div className={styles.fishingMoon} />}

              <svg className={styles.fishingFarShore} viewBox="0 0 1200 62" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 62 L0 30 Q200 4 420 28 Q640 2 860 28 Q1040 8 1200 32 L1200 62 Z" fill={isNight ? '#24344d' : isRaining ? '#627c72' : '#6fa87a'} />
                <rect x="0" y="52" width="1200" height="10" fill={isNight ? '#1b2b42' : '#589460'} />
              </svg>
            </div>

            <div className={styles.shelterOutsideLake}>
              <div className={`${styles.sunsetRiverTint} ${isSunset ? styles.overlayVisible : ''}`} />
              <div className={`${styles.nightRiverTint} ${isNight ? styles.overlayVisible : ''}`} />
              <div className={`${styles.rainWash} ${isRaining ? styles.overlayVisible : ''}`} />
              {isNight && <div className={`${styles.moonRiverReflection} ${styles.overlayVisible}`} />}

              {!isRaining &&
                [0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <span
                    key={i}
                    className={styles.fishingShimmer}
                    style={{
                      top: `${16 + (i * 12) % 52}%`,
                      left: `${12 + (i * 15) % 76}%`,
                      width: `${44 + (i % 3) * 24}px`,
                      animationDelay: `${i * 0.4}s`,
                    }}
                  />
                ))}

              {isRaining &&
                [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((idx) => (
                  <span
                    key={idx}
                    className={styles.shelterRainStreak}
                    style={{
                      left: `${10 + idx * 7.8}%`,
                      top: `${-12 + (idx % 3) * 18}%`,
                      animationDelay: `${idx * 0.17}s`,
                    }}
                  />
                ))}

              <div className={styles.shelterOutsideGround}>
                {isRaining && (
                  <>
                    <div className={styles.shelterPuddle} style={{ left: '22%' }}>
                      <span className={styles.shelterPuddleRing} />
                      <span className={styles.shelterPuddleRingDelay} />
                    </div>
                    <div className={styles.shelterPuddle} style={{ right: '22%' }}>
                      <span className={styles.shelterPuddleRing} />
                      <span className={styles.shelterPuddleRingDelay} />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {gazeboViewMode === 'cinematic' ? (
            /* Camera View 2: Cinematic "Thả hồn" — architectural framing, wooden railing anchoring teacup + potted plant, distant sailboat, birds & wind chime */
            <>
              <div className={styles.cinematicDof} aria-hidden="true" />

              {/* Horizon birds & drifting white sailboat over the serene lake */}
              <svg
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '62%',
                  pointerEvents: 'none',
                  zIndex: 28,
                }}
                viewBox="0 0 1200 420"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {/* Cloud reflection on calm water */}
                <ellipse cx="320" cy="340" rx="140" ry="18" fill="#fffdf6" opacity={isNight ? 0.14 : 0.28} />
                <ellipse cx="860" cy="368" rx="160" ry="20" fill="#fffdf6" opacity={isNight ? 0.14 : 0.25} />
                {/* Distant gliding birds */}
                <path
                  d={`M${((time * 24) % 1260) - 40} 150 Q${((time * 24) % 1260) - 32} 142 ${((time * 24) % 1260) - 24} 150 Q${((time * 24) % 1260) - 16} 142 ${((time * 24) % 1260) - 8} 150`}
                  fill="none"
                  stroke={isNight ? '#cfdcf0' : '#4f5d6b'}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* Distant small white sailboat */}
                <g transform={`translate(${((time * 14 + 340) % 1280) - 60}, 288)`}>
                  <path d="M0 16 L36 16 L31 23 L6 23 Z" fill="#9c724c" />
                  <path d="M18 0 L30 15 L18 15 Z" fill="#fffaf2" opacity="0.92" />
                  <path d="M16 4 L8 15 L16 15 Z" fill="#e8b89a" opacity="0.82" />
                </g>
              </svg>

              {/* Soft wooden side pillars & top eaves beam */}
              <div className={styles.cinematicFrame} aria-hidden="true">
                <div className={styles.cinematicBeamTop} />
                <div className={styles.cinematicPillarL} />
                <div className={styles.cinematicPillarR} />
              </div>

              <div className={styles.cinematicChime} aria-hidden="true">
                <svg width="42" height="92" viewBox="0 0 42 92">
                  <line x1="21" y1="0" x2="21" y2="14" stroke="#4f3724" strokeWidth="1.8" />
                  <path d="M8 32 Q21 8 34 32 Z" fill="rgba(186, 230, 245, 0.85)" stroke="rgba(255,255,255,0.88)" strokeWidth="1.4" />
                  <line x1="21" y1="30" x2="21" y2="54" stroke="#d95c48" strokeWidth="1.4" />
                  <rect x="14" y="54" width="14" height="32" rx="2" fill="#f7e4e8" stroke="#d68295" strokeWidth="1.2" />
                  <circle cx="21" cy="64" r="2.2" fill="#f3a6be" />
                </svg>
              </div>

              {/* Full-width 100vw Wooden Balcony Railing anchoring teacup & potted plant with zero floating gap */}
              <div className={styles.cinematicRailing}>
                <div className={styles.railingTopCap} aria-hidden="true" />
                <div className={styles.railingBalusters} aria-hidden="true" />
                <div className={styles.railingBottomSill} aria-hidden="true" />

                {/* Steaming teacup resting flush ON the handrail top surface (left) */}
                <button
                  type="button"
                  className={styles.cinematicTeaFg}
                  onClick={onSipTea}
                  aria-label="Nhấp ngụm trà ấm (F)"
                >
                  {!teaSipActive && <span className={styles.teaHint}>[F] Uống trà</span>}
                  <svg width="96" height="76" viewBox="10 2 92 78" aria-hidden="true" style={{ display: 'block' }}>
                    <ellipse cx="56" cy="76" rx="40" ry="4" fill="rgba(34, 20, 10, 0.36)" />
                    <ellipse cx="56" cy="71" rx="34" ry="7" fill="#e6d6c1" stroke="#a68c72" strokeWidth="1.6" />
                    <rect x="34" y="33" width="44" height="36" rx="10" fill="#fffaf2" stroke="#b5a38e" strokeWidth="2" />
                    <ellipse cx="56" cy="35" rx="20" ry="5" fill="#d99a56" opacity="0.88" />
                    <path d="M78 43 Q92 43 88 57 Q84 63 76 61" fill="none" stroke="#fffaf2" strokeWidth="4" strokeLinecap="round" />
                    <path d="M46 27 Q42 15 49 5" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M62 23 Q67 11 60 2" fill="none" stroke="rgba(255,255,255,0.78)" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </button>

                {/* Cute potted plant resting flush ON the handrail top surface (right) */}
                <div className={styles.cinematicPlantFg} aria-hidden="true">
                  <svg width="68" height="86" viewBox="8 2 62 82" style={{ display: 'block' }}>
                    <ellipse cx="39" cy="81" rx="22" ry="3.5" fill="rgba(34, 20, 10, 0.34)" />
                    <polygon points="18,48 60,48 52,81 26,81" fill="#c77a54" stroke="#8f4e30" strokeWidth="2" />
                    <rect x="14" y="42" width="50" height="8" rx="3" fill="#d68c64" stroke="#8f4e30" strokeWidth="1.6" />
                    <path d="M39 42 Q26 24 14 26 Q24 38 39 42 Z" fill="#5e9e68" />
                    <path d="M39 42 Q52 22 66 24 Q54 38 39 42 Z" fill="#4f8c58" />
                    <path d="M39 42 Q32 14 39 4 Q48 16 39 42 Z" fill="#6fb579" />
                  </svg>
                </div>
              </div>
            </>
          ) : (
            /* Camera View 1: Classic Gazebo interior — Tea tray on LEFT side table, Character center, Dog curled up on RIGHT! */
            <>
              <div className={styles.shelterRoofFrame} aria-hidden="true">
                <div className={styles.shelterRaftersTop} />
                <div className={styles.shelterPillarLeft} />
                <div className={styles.shelterPillarRight} />

                {isRaining &&
                  [16, 28, 42, 60, 74, 84].map((pct, i) => (
                    <span
                      key={pct}
                      className={styles.eavesDrip}
                      style={{ left: `${pct}%`, animationDelay: `${i * 0.34}s` }}
                    />
                  ))}

                <div className={styles.shelterLanternWrap}>
                  {lampsLit && <div className={styles.shelterLanternGlow} />}
                  <svg width="42" height="58" viewBox="0 0 42 58">
                    <line x1="21" y1="0" x2="21" y2="14" stroke="#3c2818" strokeWidth="3" />
                    <path d="M12 16 H30 L27 40 H15 Z" fill={lampsLit ? '#ffe6a3' : '#f4eee0'} stroke="#3c2818" strokeWidth="2.4" />
                    <rect x="10" y="12" width="22" height="5" rx="2" fill="#3c2818" />
                    <rect x="12" y="39" width="18" height="4" rx="2" fill="#3c2818" />
                  </svg>
                </div>

                <div className={styles.chimeWrap}>
                  <svg width="42" height="92" viewBox="0 0 42 92">
                    <line x1="21" y1="0" x2="21" y2="14" stroke="#4f3724" strokeWidth="1.8" />
                    <path d="M8 32 Q21 8 34 32 Z" fill="rgba(186, 230, 245, 0.78)" stroke="rgba(255,255,255,0.8)" strokeWidth="1.4" />
                    <line x1="21" y1="30" x2="21" y2="54" stroke="#d95c48" strokeWidth="1.4" />
                    <rect x="14" y="54" width="14" height="32" rx="2" fill="#f7e4e8" stroke="#d68295" strokeWidth="1.2" />
                    <circle cx="21" cy="64" r="2.2" fill="#f3a6be" />
                  </svg>
                </div>
              </div>

              <div className={styles.shelterInteriorBench}>
                {/* 3 cleanly separated objects left-to-right: Standalone Tea Table — open gap — Bench (Character + Sleeping Puppy) */}
                <button
                  type="button"
                  className={styles.teaTrayButton}
                  onClick={onSipTea}
                  aria-label="Uống trà ấm (Phím F)"
                >
                  {!teaSipActive && <span className={styles.teaHint}>[F] Uống trà</span>}
                  <svg className={styles.teaTableSvg} width="108" height="122" viewBox="0 0 108 122" aria-hidden="true">
                    {/* Small standalone wooden side table */}
                    <rect x="20" y="54" width="10" height="68" fill="#5c3b20" />
                    <rect x="78" y="54" width="10" height="68" fill="#5c3b20" />
                    <rect x="10" y="44" width="88" height="12" rx="4" fill="#8f6039" stroke="#5c3b20" strokeWidth="2" />
                    {/* Teapot */}
                    <circle cx="38" cy="32" r="10" fill="#e8dfd3" stroke="#9e8e7b" strokeWidth="1.4" />
                    <path d="M28 30 Q20 26 24 34" fill="none" stroke="#9e8e7b" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M46 30 L52 26" stroke="#9e8e7b" strokeWidth="2.6" strokeLinecap="round" />
                    {/* Steaming teacup */}
                    <rect x="62" y="29" width="14" height="12" rx="3" fill="#fffaf0" stroke="#b5a38e" strokeWidth="1.2" />
                    <path d="M66 25 Q64 19 68 14" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>

                <svg className={styles.benchDuoSvg} width="440" height="240" viewBox="0 0 440 240" aria-label="Ngồi nghỉ cùng chú chó nhỏ trong chòi gỗ">
                  {/* Compact wooden bench standing cleanly to the RIGHT of the tea table */}
                  <rect x="16" y="178" width="408" height="20" rx="6" fill="#9e6d44" stroke="#5c3b20" strokeWidth="2.5" />
                  <line x1="30" y1="186" x2="410" y2="186" stroke="#c49164" strokeWidth="2" opacity="0.55" />
                  <rect x="44" y="198" width="20" height="42" fill="#633f23" />
                  <rect x="376" y="198" width="20" height="42" fill="#633f23" />

                  {/* Character comfortably seated center-left of the bench */}
                  <g transform="translate(52, 34)">
                    <path d="M56 144 Q112 138 134 148 L128 158 L54 156 Z" fill="#5882b0" />
                    <path d="M50 76 Q82 64 114 78 L118 144 L46 144 Z" fill="#edf8f3" stroke="#b9d8cb" strokeWidth="2" />
                    <path d="M48 102 H116" stroke="#5fb899" strokeWidth="5" />
                    <circle cx="80" cy="46" r="26" fill="#4a3228" />
                    <path d="M74 56 Q88 94 72 118 Q98 102 96 58 Z" fill="#3a251d" />
                  </g>

                  {/* Curled-up sleeping golden puppy on the RIGHT side of the bench */}
                  <g transform="translate(248, 118)">
                    <ellipse cx="64" cy="42" rx="44" ry="24" fill="#e6a65c" />
                    <ellipse cx="58" cy="48" rx="28" ry="13" fill="#fff2dc" opacity="0.7" />
                    <path d="M98 34 Q118 20 112 46" fill="none" stroke="#cf8c44" strokeWidth="10" strokeLinecap="round" />
                    <circle cx="38" cy="30" r="19" fill="#e6a65c" />
                    <path d="M24 22 L18 4 L34 18 Z" fill="#cf8c44" />
                    <path d="M40 16 L50 2 L54 18 Z" fill="#cf8c44" />
                    <path d="M26 30 Q32 34 38 30" fill="none" stroke="#4a3122" strokeWidth="2.4" strokeLinecap="round" />
                    <rect x="44" y="42" width="16" height="6" rx="3" fill="#d95c48" />
                    <text x="8" y="4" fontSize="15" fill="#fff4d2" fontWeight="700">z</text>
                    <text x="20" y="-8" fontSize="12" fill="#fff4d2" fontWeight="600" opacity="0.8">z</text>
                  </g>
                </svg>
              </div>
            </>
          )}

          {teaSipActive && (
            <div className={styles.teaThoughtBubble} role="status" aria-live="polite">
              “{TEA_THOUGHTS[(teaSipCount - 1) % TEA_THOUGHTS.length]}”
            </div>
          )}

          <div className={styles.gazeboControls}>
            <button type="button" className={styles.gazeboPillBtn} onClick={onToggleGazeboView}>
              [V] {gazeboViewMode === 'bench' ? 'Thả hồn' : 'Nhìn trong chòi'}
            </button>
          </div>
        </div>
      )}

      {/* Cozy close-up riverside Fishing View (upgraded with fish shadows, reeds, reflections & bite mini-event!) */}
      {playerAction === 'fishing' && (
        <div className={styles.fishingViewOverlay} style={sceneVars}>
          <div className={styles.fishingSky}>
            <div className={`${styles.sunsetSkyOverlay} ${isSunset ? styles.overlayVisible : ''}`} />
            <div className={`${styles.nightSkyOverlay} ${isNight ? styles.overlayVisible : ''}`} />
            <div className={`${styles.rainSkyOverlay} ${isRaining && !isNight ? styles.overlayVisible : ''}`} />
            {!isNight && !isRaining && <div className={styles.fishingSun} />}
            {isNight && <div className={styles.fishingMoon} />}

            <svg className={styles.fishingFarShore} viewBox="0 0 1200 62" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 62 L0 36 Q180 8 380 34 Q600 4 820 32 Q1020 12 1200 36 L1200 62 Z" fill={isNight ? '#22334d' : '#6fa87a'} />
              <rect x="0" y="52" width="1200" height="10" fill={isNight ? '#1b2b42' : '#589460'} />
            </svg>
          </div>

          <div className={styles.fishingWater}>
            <div className={`${styles.sunsetRiverTint} ${isSunset ? styles.overlayVisible : ''}`} />
            <div className={`${styles.nightRiverTint} ${isNight ? styles.overlayVisible : ''}`} />
            {isNight && <div className={`${styles.moonRiverReflection} ${styles.overlayVisible}`} />}

            {/* Soft mirrored clouds & bird reflections on the water */}
            <svg
              style={{ position: 'absolute', inset: 0, width: '100%', height: '65%', opacity: isNight ? 0.16 : 0.28, pointerEvents: 'none' }}
              viewBox="0 0 1200 220"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <ellipse cx="260" cy="48" rx="110" ry="16" fill="#fffdf6" />
              <ellipse cx="780" cy="72" rx="140" ry="18" fill="#fffdf6" />
              <path d="M520 42 Q530 34 540 42 Q550 34 560 42" fill="none" stroke="#fff" strokeWidth="2.4" />
            </svg>

            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <span
                key={i}
                className={styles.fishingShimmer}
                style={{
                  top: `${12 + (i * 11) % 62}%`,
                  left: `${8 + (i * 17) % 82}%`,
                  width: `${46 + (i % 3) * 28}px`,
                  animationDelay: `${i * 0.4}s`,
                }}
              />
            ))}

            {/* Clickable fish-dex counter badge opening the Sketchbook anytime ([B]) */}
            <button type="button" className={styles.catchBadge} onClick={onOpenFishLog}>
              <span>Đã câu: {caughtTypes.length}/5 loại</span>
              <span style={{ opacity: 0.65, fontSize: '0.68rem' }}>[B]</span>
            </button>

            {/* Cute wild duck family gliding across the lake */}
            <svg className={styles.duckFamily} width="110" height="32" viewBox="0 0 110 32" aria-hidden="true">
              {/* Mother duck */}
              <g transform="translate(62, 6)">
                <ellipse cx="14" cy="14" rx="12" ry="6.5" fill="#d9cab4" />
                <circle cx="24" cy="7" r="5" fill="#5e8c68" />
                <polygon points="28,7 34,8.5 28,10" fill="#e89a3c" />
                <path d="M0 19 Q14 16 28 19" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1.2" />
              </g>
              {/* Two tiny ducklings */}
              <g transform="translate(30, 12)">
                <ellipse cx="8" cy="9" rx="7" ry="4" fill="#edd48a" />
                <circle cx="14" cy="5" r="3" fill="#f5de96" />
              </g>
              <g transform="translate(6, 14)">
                <ellipse cx="7" cy="8" rx="6" ry="3.6" fill="#edd48a" />
                <circle cx="12" cy="4" r="2.6" fill="#f5de96" />
              </g>
            </svg>

            {/* Distant serene wooden rowboat drifting far across the water */}
            <svg
              style={{
                position: 'absolute',
                top: '14%',
                left: `${((time * 2.2) % 120) - 10}%`,
                opacity: 0.72,
                pointerEvents: 'none',
              }}
              width="54"
              height="28"
              viewBox="0 0 54 28"
              aria-hidden="true"
            >
              <path d="M6 16 L48 16 L41 24 L13 24 Z" fill="#8b6240" />
              <circle cx="27" cy="8" r="3" fill="#46586e" />
              <rect x="24" y="11" width="6" height="5" fill="#46586e" />
            </svg>

            {/* Rain streaks synchronized over the lake when raining during fishing */}
            {isRaining &&
              [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((idx) => (
                <span
                  key={idx}
                  className={styles.shelterRainStreak}
                  style={{
                    left: `${6 + idx * 8.2}%`,
                    top: `${-16 + (idx % 3) * 18}%`,
                    animationDelay: `${idx * 0.14}s`,
                    zIndex: 29,
                  }}
                />
              ))}

            {/* Dialogue bubbles — says cozy rain comment when raining! */}
            {(showFishingBubble || isRaining) && !fishingBite && !fishingResult && (
              <div
                key={isRaining ? 'rain-comment' : fishingLineIndex}
                className={`${styles.fishingBubble} ${
                  isRaining || fishingLine.speaker === 'player'
                    ? styles.fishingBubblePlayer
                    : styles.fishingBubbleFriend
                } ${isNight ? styles.fishingBubbleNight : ''}`}
              >
                {isRaining
                  ? '“Mưa rào rồi, chắc sắp cắn câu đây!”'
                  : `“${fishingLine.text}”`}
              </div>
            )}

            {/* Fish shadows, 4 Bobbers & water ripple rings spread evenly across the shimmering lake */}
            <svg className={styles.fishingBobberLayer} viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">
              {/* School of gentle fish shadows gliding beneath translucent water */}
              <g opacity="0.24" fill="#17384d">
                <g className={styles.fishingFishShadow} style={{ animationDelay: '0s' }}>
                  <ellipse cx="0" cy="240" rx="22" ry="6.5" />
                  <polygon points="-20,240 -32,232 -32,248" />
                </g>
                <g className={styles.fishingFishShadowSlow} style={{ animationDelay: '-5s' }}>
                  <ellipse cx="0" cy="215" rx="18" ry="5.5" />
                  <polygon points="-16,215 -26,208 -26,222" />
                </g>
              </g>
              {[
                { x: 155, y: 185, phase: 0.8, bite: false },
                { x: 382, y: 170, phase: 0.0, bite: false },
                { x: 618, y: 178, phase: 1.1, bite: fishingBite },
                { x: 845, y: 192, phase: 2.1, bite: false },
              ].map((b, idx) => {
                const dy = b.bite ? Math.sin(time * 28) * 7 + 6 : Math.sin(time * 2.2 + b.phase) * 3;
                return (
                  <g key={idx}>
                    <ellipse
                      cx={b.x}
                      cy={b.y}
                      rx={b.bite ? 28 : 16}
                      ry={b.bite ? 8 : 4.5}
                      fill="none"
                      stroke="rgba(255,255,255,0.78)"
                      strokeWidth={b.bite ? 2.4 : 1.4}
                    />
                    <circle cx={b.x} cy={b.y + dy} r="5.5" fill="#eb5d52" />
                    <circle cx={b.x} cy={b.y + dy + 2.4} r="3.2" fill="#fffaf2" />
                  </g>
                );
              })}
            </svg>

            {/* Small subtle reeds ONLY at far left/right corners so no faces are ever covered */}
            <svg className={`${styles.fishingReedsLeft} ${styles.fishingReed}`} width="48" height="90" viewBox="0 0 48 90" aria-hidden="true">
              <path d="M12 90 Q10 42 6 16 M24 90 Q28 48 34 26" stroke="#3c6e3b" strokeWidth="3.2" fill="none" strokeLinecap="round" />
              <ellipse cx="6" cy="14" rx="4.5" ry="12" fill="#6b4428" />
            </svg>
            <svg className={`${styles.fishingReedsRight} ${styles.fishingReed}`} width="48" height="90" viewBox="0 0 48 90" aria-hidden="true">
              <path d="M36 90 Q38 40 42 16 M22 90 Q18 52 14 28" stroke="#3c6e3b" strokeWidth="3.2" fill="none" strokeLinecap="round" />
              <ellipse cx="42" cy="14" rx="4.5" ry="12" fill="#6b4428" />
            </svg>

            {/* Full-width Wooden Fishing Pier Deck with low timber railing */}
            <div className={styles.fishingPierDeck} aria-hidden="true">
              <div className={styles.fishingPierRail} />
            </div>

            {/* ALL 4 Anglers spaced evenly, stools & feet grounded flush on the EXACT same wooden plank line! */}
            <div className={styles.fishingDeckRow} aria-label="Ngồi câu cá cùng bạn bè trên bến cầu gỗ">
              {/* 1. Young angler wearing baseball cap */}
              <div className={styles.fishingAnglerSlot}>
                <svg width="118" height="218" viewBox="0 0 118 218">
                  <path d="M62 118 Q54 46 44 6" fill="none" stroke="#855a34" strokeWidth="3.2" strokeLinecap="round" />
                  {/* Camp stool + legs touching exact deck y=214 */}
                  <path d="M32 184 L26 214 M86 184 L92 214" stroke="#3f4a56" strokeWidth="4.6" strokeLinecap="round" />
                  <rect x="28" y="176" width="62" height="10" rx="3" fill="#466b96" />
                  {/* Angler rear silhouette */}
                  <path d="M28 124 Q59 112 90 124 L92 178 L26 178 Z" fill="#d9e8f5" stroke="#99b8d4" strokeWidth="2" />
                  <circle cx="59" cy="96" r="19" fill="#dfb293" />
                  <path d="M40 94 Q59 72 78 94 Z" fill="#3a6696" />
                  <rect x="38" y="92" width="44" height="6" rx="3" fill="#2d5278" />
                </svg>
              </div>

              {/* 2. Straw-hat friend + bait bucket on deck */}
              <div className={styles.fishingAnglerSlot}>
                <svg width="136" height="222" viewBox="0 0 136 222">
                  <path d="M64 120 Q56 46 48 6" fill="none" stroke="#855a34" strokeWidth="3.4" strokeLinecap="round" />
                  {/* Bait bucket resting flush at y=218 */}
                  <rect x="98" y="186" width="28" height="32" rx="4" fill="#89a8c4" stroke="#536e87" strokeWidth="1.8" />
                  <path d="M100 188 Q112 174 124 188" fill="none" stroke="#42586c" strokeWidth="2" />
                  {/* Camp stool + legs touching exact deck y=218 */}
                  <path d="M26 188 L20 218 M80 188 L86 218" stroke="#3f4a56" strokeWidth="4.6" strokeLinecap="round" />
                  <rect x="22" y="180" width="62" height="10" rx="3" fill="#5c8a72" />
                  <path d="M22 126 Q53 114 84 126 L86 182 L20 182 Z" fill="#efe8d5" stroke="#c8bda5" strokeWidth="2" />
                  <circle cx="53" cy="96" r="20" fill="#d9ad8c" />
                  <ellipse cx="53" cy="88" rx="34" ry="8.5" fill="#e8c784" stroke="#b8924f" strokeWidth="1.8" />
                  <path d="M31 86 Q53 62 75 86 Z" fill="#edd092" stroke="#b8924f" strokeWidth="1.8" />
                  <path d="M33 83 Q53 86 73 83" fill="none" stroke="#c96b59" strokeWidth="3" />
                </svg>
              </div>

              {/* 3. Our Character + loyal Golden Puppy sitting obediently beside on the wooden pier deck! */}
              <div className={`${styles.fishingAnglerSlot} ${styles.fishingPlayerDogSlot}`}>
                <svg width="180" height="222" viewBox="0 0 180 222" aria-label="Nhân vật chính và chú chó nhỏ ngồi câu cá">
                  <path
                    d={`M64 120 Q72 48 ${fishingBite ? 86 : 78} ${fishingBite ? 18 : 6}`}
                    fill="none"
                    stroke="#855a34"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                  />
                  {/* Camp stool + legs touching exact deck y=218 */}
                  <path d="M34 188 L28 218 M88 188 L94 218" stroke="#3f4a56" strokeWidth="4.6" strokeLinecap="round" />
                  <rect x="30" y="180" width="62" height="10" rx="3" fill="#c97d5d" />
                  <path d="M32 128 Q61 116 90 128 L92 182 L30 182 Z" fill="#edf8f3" stroke="#9ad5bf" strokeWidth="2" />
                  <path d="M32 148 H90" stroke="#64b89a" strokeWidth="4" />
                  <circle cx="61" cy="96" r="19" fill="#4a3228" />
                  <path d="M56 106 Q64 134 54 148 Q68 138 66 108 Z" fill="#3a251d" />
                  {isRaining && (
                    <g>
                      <path
                        d="M26 126 Q61 110 96 126 L102 186 Q61 194 20 186 Z"
                        fill="rgba(220, 238, 255, 0.56)"
                        stroke="rgba(180, 214, 245, 0.85)"
                        strokeWidth="1.8"
                      />
                      <ellipse cx="61" cy="90" rx="32" ry="8" fill="#e8f3ff" stroke="#a6c6e3" strokeWidth="1.8" opacity="0.92" />
                      <path d="M42 89 Q61 68 80 89 Z" fill="#d8ebfc" stroke="#a6c6e3" strokeWidth="1.6" opacity="0.92" />
                    </g>
                  )}

                  {/* Loyal golden puppy sitting peacefully facing the river, paws flush on pier deck y=218 */}
                  <g transform="translate(114, 154)">
                    <ellipse cx="26" cy="64" rx="22" ry="4" fill="rgba(48, 28, 14, 0.24)" />
                    {/* Gently wagging tail seen from behind */}
                    <path
                      className={styles.fishingDogTail}
                      d="M36 52 Q52 44 48 28"
                      fill="none"
                      stroke="#cf8c44"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    {/* Sitting golden body & back paws touching exact deck y=64 (154+64=218!) */}
                    <ellipse cx="25" cy="46" rx="18" ry="19" fill="#e6a65c" />
                    <ellipse cx="14" cy="61" rx="6" ry="3.5" fill="#d4914a" />
                    <ellipse cx="36" cy="61" rx="6" ry="3.5" fill="#d4914a" />
                    {/* Red collar */}
                    <path d="M13 30 Q25 36 37 30" fill="none" stroke="#d95c48" strokeWidth="4.8" strokeLinecap="round" />
                    {/* Cute head & floppy ears gazing out across the sparkling river */}
                    <circle cx="25" cy="18" r="13.5" fill="#e6a65c" />
                    <path d="M14 14 Q6 18 11 32 Q16 26 18 18 Z" fill="#cf8c44" />
                    <path d="M36 14 Q44 18 39 32 Q34 26 32 18 Z" fill="#cf8c44" />
                  </g>
                </svg>
              </div>

              {/* 4. Uncle beside red tackle box resting flush on deck */}
              <div className={styles.fishingAnglerSlot}>
                <svg width="136" height="220" viewBox="0 0 136 220">
                  <path d="M54 120 Q46 48 38 10" fill="none" stroke="#855a34" strokeWidth="3.2" strokeLinecap="round" />
                  {/* Red tackle box resting flush at y=216 */}
                  <rect x="92" y="186" width="38" height="30" rx="5" fill="#c96b4b" stroke="#8c422c" strokeWidth="2" />
                  <path d="M100 186 Q111 174 122 186" fill="none" stroke="#7c3622" strokeWidth="2.4" />
                  <path d="M24 186 L18 216 M78 186 L84 216" stroke="#3f4a56" strokeWidth="4.6" strokeLinecap="round" />
                  <rect x="20" y="178" width="62" height="10" rx="3" fill="#6b8064" />
                  <path d="M20 124 Q51 112 82 124 L84 180 L18 180 Z" fill="#f5ebd6" stroke="#c8bda5" strokeWidth="2" />
                  <circle cx="51" cy="96" r="19" fill="#d9ad8c" />
                  <ellipse cx="51" cy="88" rx="30" ry="7" fill="#7a6856" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Celebratory Catch Card showing all 5 random creatures/items! */}
      {playerAction === 'fishing' && fishingResult && (
        <div className={styles.fishingCatchCard} role="status" aria-live="polite">
          {fishingResult !== 'missed' && <CatchIllustration catchId={fishingResult} />}
          <span className={styles.fishingCatchTitle}>
            {fishingResult === 'missed'
              ? 'Cá tuột mất rồi, chờ lần sau nhé!'
              : `Câu được: ${FISHING_CATCHES[fishingResult].name}!`}
          </span>
          {fishingResult !== 'missed' && (
            <span className={styles.fishingCatchDesc}>
              {FISHING_CATCHES[fishingResult].desc} (Đã thả lại xuống sông)
            </span>
          )}
        </div>
      )}

      {/* Full-viewport Autumn Sky Kite View — pure CSS % coordinates so ALL 4 kites ALWAYS stay visible in top 20%..46% on Mobile, iPad & Desktop! */}
      {playerAction === 'flying_kite' && (
        <div className={styles.kiteSkyView} style={sceneVars}>
          <div className={`${styles.sunsetSkyOverlay} ${isSunset ? styles.overlayVisible : ''}`} />
          <div className={`${styles.nightSkyOverlay} ${isNight ? styles.overlayVisible : ''}`} />

          {/* Non-sliced background clouds (z-index: 3, strictly behind kites) */}
          <svg
            className={styles.kiteCloudsSvg}
            viewBox="0 0 1200 720"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {[0, 1, 2].map((i) => {
              const cx = (((i * 420 + time * 10) % 1480) + 1480) % 1480 - 140;
              return (
                <path
                  key={i}
                  d={`M ${cx} ${140 + i * 70} Q ${cx + 28} ${112 + i * 70} ${cx + 68} ${122 + i * 70} Q ${cx + 106} ${98 + i * 70} ${cx + 142} ${132 + i * 70} Q ${cx + 168} ${134 + i * 70} ${cx + 166} ${156 + i * 70} L ${cx - 8} ${156 + i * 70} Z`}
                  fill={isNight ? 'rgba(180,200,230,0.18)' : 'rgba(255,244,228,0.68)'}
                />
              );
            })}
          </svg>

          {/* 3 Distant visitors' kites (z-index: 8, well ABOVE sky overlays!) */}
          {([
            { style: 'diamond' as KiteStyle, leftPct: 20 + Math.sin(time * 0.8) * 3, topPct: 26 + Math.cos(time * 1.1) * 2.5, size: 54 },
            { style: 'swallow' as KiteStyle, leftPct: 80 + Math.cos(time * 0.75) * 3, topPct: 24 + Math.sin(time * 1.0) * 2.2, size: 58 },
            { style: 'koi' as KiteStyle, leftPct: 68 + Math.sin(time * 0.65 + 1) * 2.5, topPct: 38 + Math.cos(time * 0.9) * 2, size: 50 },
          ]).map((dk, idx) => (
            <div
              key={idx}
              className={styles.kiteDistantNode}
              style={{
                left: `${dk.leftPct}%`,
                top: `${dk.topPct}%`,
                opacity: 0.82,
                transform: `translate(-50%, -50%) rotate(${Math.sin(time + idx) * 8}deg)`,
              }}
            >
              <svg width={dk.size} height={dk.size} viewBox="-56 -48 112 96" aria-hidden="true">
                <KiteGraphic style={dk.style} />
              </svg>
            </div>
          ))}

          {/* OUR Controlled Kite locked strictly between left 16%..84% and top 20%..40% (z-index: 10, ABOVE sky!) */}
          {(() => {
            const leftPct = Math.min(84, Math.max(16, 50 + (kiteOffsetX / 260) * 30 + Math.sin(time * 1.8) * 2));
            const topPct = Math.min(40, Math.max(20, 30 + Math.cos(time * 2.0) * 3.5));
            const tilt = kiteOffsetX * 0.065 + Math.sin(time * 2.0) * 7;
            return (
              <>
                <svg
                  className={styles.kiteStringSvg}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d={`M 50 96 Q ${(50 + leftPct) / 2 - 2} ${(96 + topPct) / 2 + 5} ${leftPct} ${topPct}`}
                    fill="none"
                    stroke="rgba(255,255,255,0.92)"
                    strokeWidth="0.35"
                  />
                </svg>

                <div
                  className={styles.kiteNode}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: `translate(-50%, -50%) rotate(${tilt}deg)`,
                  }}
                >
                  <svg width="136" height="176" viewBox="-64 -48 128 168" aria-label={`Diều ${KITE_STYLE_LABELS[kiteStyle]}`}>
                    <path
                      d={`M 0 28 Q ${-22 + Math.sin(time * 4.2) * 14} 68 ${-6 + Math.cos(time * 3.4) * 18} 108`}
                      fill="none"
                      stroke="#ffe3a8"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <KiteGraphic style={kiteStyle} />
                  </svg>
                </div>
              </>
            );
          })()}

          {/* Golden-crimson autumn treetop horizon framing the bottom */}
          <svg className={styles.kiteSkyHorizon} viewBox="0 0 1200 130" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 130 V86 Q90 36 180 82 Q290 22 410 78 Q530 30 650 84 Q780 26 910 80 Q1050 38 1200 84 V130 Z" fill="#c96b2c" />
            <path d="M0 130 V102 Q140 64 280 96 Q440 58 610 100 Q790 62 960 98 Q1090 70 1200 96 V130 Z" fill="#a84724" />
          </svg>

          <div className={styles.kiteControlsBar}>
            <button type="button" className={styles.gazeboPillBtn} onClick={onCycleKiteStyle}>
              [C] Đổi mẫu: {KITE_STYLE_LABELS[kiteStyle]}
            </button>
            <div className={styles.gazeboPillBtn} style={{ cursor: 'default' }}>
              ← / → lái diều · E thu diều
            </div>
          </div>
        </div>
      )}

      {/* Elevated floating prompt pill */}
      {activeModal === null &&
        ((playerAction === 'fishing' && fishingBite) ||
          playerAction === 'sitting_bench' ||
          playerAction === 'picnic' ||
          (playerAction !== 'sheltering' &&
            playerAction !== 'fishing' &&
            playerAction !== 'flying_kite' &&
            playerAction !== 'phone_booth' &&
            playerAction !== 'painting' &&
            playerAction !== 'bonfire' &&
            nearbySpot !== null)) && (
          <button
            type="button"
            className={`${styles.floatingPrompt} ${
              playerAction === 'picnic'
                ? styles.floatingPromptPicnic
                : playerAction === 'sitting_bench'
                  ? styles.floatingPromptBench
                  : ''
            } ${playerAction === 'fishing' && fishingBite ? styles.bitePromptActive : ''}`}
            style={{
              ['--prompt-surface' as string]: isNight ? 'rgba(20, 30, 54, 0.86)' : p.uiSurface,
              ['--prompt-text' as string]: isNight ? '#eef4ff' : p.uiText,
              ['--prompt-border' as string]: isNight ? 'rgba(195, 215, 255, 0.28)' : p.uiBorder,
              ['--prompt-accent' as string]: p.accentColor,
            }}
            onClick={() => onInteractSpot()}
          >
            <span className={styles.floatingKey}>E</span>
            <span>
              {playerAction === 'fishing' && fishingBite
                ? 'Giật cần!'
                : playerAction === 'sitting_bench' || playerAction === 'picnic'
                  ? 'Đứng dậy'
                  : nearbySpot?.label}
            </span>
          </button>
        )}

      {/* Celebratory toast after completing all 4 seasons */}
      {showLapBanner && (
        <div className={styles.lapBanner} role="status" aria-live="polite">
          Đã hoàn thành 1 vòng 4 mùa dạo bộ!
        </div>
      )}

      {/* Gentle toast when transitioning to a new season */}
      {showSeasonBanner && !showLapBanner && (
        <div key={season} className={styles.seasonBanner} role="status" aria-live="polite">
          <span className={styles.seasonBannerTitle}>
            {cfg.name} · {cfg.englishName}
          </span>
          <span className={styles.seasonBannerSub}>{cfg.outfitSummary}</span>
        </div>
      )}
    </main>
  );
}
