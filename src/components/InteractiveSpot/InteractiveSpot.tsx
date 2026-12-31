import type { CSSProperties } from 'react';
import { SEASONS } from '../../constants/seasons';
import type { SeasonId, SpotType } from '../../types/park';
import styles from './InteractiveSpot.module.css';

interface InteractiveSpotProps {
  id: string;
  type: SpotType;
  worldX: number;
  screenOffsetPx: number;
  season: SeasonId;
  label: string;
  hint: string;
  isNearby: boolean;
  isActive: boolean;
  onInteract: (spot: { id: string; type: SpotType; worldX: number }) => void;
}

export function InteractiveSpot({
  id,
  type,
  worldX,
  screenOffsetPx,
  season,
  label,
  hint,
  isNearby,
  isActive,
  onInteract,
}: InteractiveSpotProps) {
  const palette = SEASONS[season].palette;
  const spotStyle: CSSProperties = {
    left: `calc(44% + ${screenOffsetPx}px)`,
    ['--spot-accent' as string]: palette.accentColor,
    ['--spot-surface' as string]: palette.uiSurface,
    ['--spot-text' as string]: palette.uiText,
    ['--spot-border' as string]: palette.uiBorder,
  };

  const handleClick = () => {
    onInteract({ id, type, worldX });
  };

  // Prompt pill is rendered in elevated z-index layer inside ParkCanvas so it is never obscured
  void isNearby;

  return (
    <div
      className={`${styles.spotWrapper} ${type === 'picnic' ? styles.picnicSpot : ''}`}
      style={spotStyle}
    >
      <button
        type="button"
        className={styles.spotButton}
        onClick={handleClick}
        aria-label={isActive ? 'Đứng dậy' : `${label} - ${hint}`}
      >
        {type === 'bench' ? (
          <svg width="138" height="82" viewBox="0 0 138 82">
            {/* Soft shadow under bench */}
            <ellipse cx="69" cy="74" rx="58" ry="6" fill="rgba(26, 20, 18, 0.24)" />

            {/* Cast-iron legs */}
            <path d="M22 44 L18 72 M30 44 L34 72 M108 44 L104 72 M116 44 L120 72" stroke="#393e46" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M18 46 Q18 28 24 22" fill="none" stroke="#393e46" strokeWidth="4" strokeLinecap="round" />
            <path d="M120 46 Q120 28 114 22" fill="none" stroke="#393e46" strokeWidth="4" strokeLinecap="round" />

            {/* Backrest slats */}
            <rect x="16" y="18" width="106" height="9" rx="3" fill={season === 'winter' ? '#8c6952' : '#9c6844'} />
            <rect x="16" y="30" width="106" height="9" rx="3" fill={season === 'winter' ? '#7a5945' : '#8a5939'} />

            {/* Seat slats */}
            <rect x="12" y="44" width="114" height="8" rx="3" fill={season === 'winter' ? '#916e57' : '#ab754e'} />
            <rect x="14" y="51" width="110" height="5" rx="2" fill="#70472c" />

            {/* Subtle highlights on wood */}
            <line x1="20" y1="20.5" x2="118" y2="20.5" stroke="rgba(255,244,228,0.34)" strokeWidth="1.4" />
            <line x1="16" y1="46.5" x2="122" y2="46.5" stroke="rgba(255,244,228,0.32)" strokeWidth="1.4" />

            {/* Armrests */}
            <path d="M16 36 Q10 38 14 48" fill="none" stroke="#2f343c" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M122 36 Q128 38 124 48" fill="none" stroke="#2f343c" strokeWidth="3.5" strokeLinecap="round" />

            {/* Seasonal accents on bench */}
            {season === 'spring' && (
              <g fill="#f7b7cb" opacity="0.92">
                <ellipse cx="32" cy="18" rx="4" ry="2" transform="rotate(-14 32 18)" />
                <ellipse cx="104" cy="44" rx="4.2" ry="2" transform="rotate(10 104 44)" />
                <ellipse cx="92" cy="45" rx="3" ry="1.6" />
              </g>
            )}
            {season === 'autumn' && (
              <g fill="#d96b2c" opacity="0.92">
                <path d="M36 44 L42 39 L44 45 L38 47 Z" />
                <path d="M98 18 L104 14 L106 19 L100 21 Z" fill="#e8ab3f" />
              </g>
            )}
            {season === 'winter' && (
              <g fill="#f3f8fd" opacity="0.95">
                <path d="M16 19 Q34 14 58 17 Q82 13 122 19 L122 22 L16 22 Z" />
                <path d="M14 45 Q42 40 72 44 Q102 41 124 45 L124 47 L14 47 Z" opacity="0.88" />
              </g>
            )}
          </svg>
        ) : (
          <div className={styles.lawnSign}>
            {/* Small scenic wooden signpost + wildflowers marking the riverside picnic overlook */}
            <div className={styles.lawnIconRow}>
              <svg width="36" height="44" viewBox="0 0 36 44" aria-hidden="true">
                <rect x="16" y="16" width="4" height="28" rx="1.5" fill="#7d5940" />
                <path d="M4 12 L28 12 L34 18 L28 24 L4 24 Z" fill="#d9bc94" stroke="#856143" strokeWidth="1.5" />
                <circle cx="13" cy="18" r="2.2" fill={palette.accentColor} />
                <circle cx="20" cy="18" r="2.2" fill="#fffaf0" />
                <circle cx="26" cy="18" r="1.8" fill={palette.accentColor} opacity="0.7" />
              </svg>
              {!isActive && (
                <svg width="52" height="26" viewBox="0 0 52 26" aria-hidden="true">
                  <g fill={palette.groundScatterColor} opacity="0.85">
                    <circle cx="10" cy="18" r="3" />
                    <circle cx="24" cy="14" r="3.4" />
                    <circle cx="40" cy="19" r="2.8" />
                  </g>
                  <g fill="#fff8ec" opacity="0.9">
                    <circle cx="17" cy="20" r="2" />
                    <circle cx="32" cy="17" r="2.2" />
                  </g>
                </svg>
              )}
            </div>
            {!isActive && <div className={styles.lawnHalo} />}
          </div>
        )}
      </button>
    </div>
  );
}
