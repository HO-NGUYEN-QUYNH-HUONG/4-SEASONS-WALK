import type { CSSProperties } from 'react';
import { MEMORY_CATALOG, SEASON_ORDER, SEASONS } from '../../constants/seasons';
import type { PlayerAction, SeasonId, TimeOfDay } from '../../types/park';
import styles from './SeasonHud.module.css';

interface SeasonHudProps {
  season: SeasonId;
  timeOfDay: TimeOfDay;
  isRaining: boolean;
  playerAction: PlayerAction;
  autoWalk: boolean;
  audioEnabled: boolean;
  musicEnabled: boolean;
  memoryCount: number;
  isHidden: boolean;
  onSelectSeason: (season: SeasonId) => void;
  onToggleAutoWalk: () => void;
  onToggleAudio: () => void;
  onToggleMusic: () => void;
  onOpenScrapbook: () => void;
}

function SeasonIcon({ id }: { id: SeasonId }) {
  if (id === 'spring') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="4.2" r="2.7" fill="currentColor" opacity="0.85" />
        <circle cx="11.6" cy="6.8" r="2.7" fill="currentColor" opacity="0.85" />
        <circle cx="10.2" cy="11" r="2.7" fill="currentColor" opacity="0.85" />
        <circle cx="5.8" cy="11" r="2.7" fill="currentColor" opacity="0.85" />
        <circle cx="4.4" cy="6.8" r="2.7" fill="currentColor" opacity="0.85" />
        <circle cx="8" cy="8" r="1.7" fill="#ffe7b0" />
      </svg>
    );
  }
  if (id === 'summer') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="3.4" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <line x1="8" y1="1.6" x2="8" y2="3.2" />
          <line x1="8" y1="12.8" x2="8" y2="14.4" />
          <line x1="1.6" y1="8" x2="3.2" y2="8" />
          <line x1="12.8" y1="8" x2="14.4" y2="8" />
          <line x1="3.4" y1="3.4" x2="4.6" y2="4.6" />
          <line x1="11.4" y1="11.4" x2="12.6" y2="12.6" />
          <line x1="12.6" y1="3.4" x2="11.4" y2="4.6" />
          <line x1="4.6" y1="11.4" x2="3.4" y2="12.6" />
        </g>
      </svg>
    );
  }
  if (id === 'autumn') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M8 1.4 L9.8 5.2 L14 4.5 L11.4 8 L13.4 11 L9.3 10.6 L8 14.4 L6.7 10.6 L2.6 11 L4.6 8 L2 4.5 L6.2 5.2 Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <line x1="8" y1="1.8" x2="8" y2="14.2" />
        <line x1="2.4" y1="4.9" x2="13.6" y2="11.1" />
        <line x1="13.6" y1="4.9" x2="2.4" y2="11.1" />
      </g>
      <circle cx="8" cy="8" r="1.8" fill="currentColor" />
    </svg>
  );
}

export function SeasonHud({
  season,
  timeOfDay,
  isRaining,
  playerAction,
  autoWalk,
  audioEnabled,
  musicEnabled,
  memoryCount,
  isHidden,
  onSelectSeason,
  onToggleAutoWalk,
  onToggleAudio,
  onToggleMusic,
  onOpenScrapbook,
}: SeasonHudProps) {
  const cfg = SEASONS[season];
  const isNight = timeOfDay === 'night';
  const hudStyle: CSSProperties = {
    ['--hud-surface' as string]: isNight ? 'rgba(20, 30, 52, 0.72)' : cfg.palette.uiSurface,
    ['--hud-text' as string]: isNight ? '#eef4ff' : cfg.palette.uiText,
    ['--hud-muted' as string]: isNight ? '#b4c6e2' : cfg.palette.uiMuted,
    ['--hud-border' as string]: isNight ? 'rgba(195, 215, 255, 0.2)' : cfg.palette.uiBorder,
    ['--hud-accent' as string]: cfg.palette.accentColor,
  };

  const activityLine =
    playerAction === 'sitting_bench'
      ? cfg.benchActivity
      : playerAction === 'picnic'
        ? cfg.picnicActivity
        : playerAction === 'sheltering'
          ? isRaining
            ? 'Đang trú mưa dưới mái hiên gỗ · V đổi góc · F uống trà · E rời chòi'
            : 'Đang thư giãn trong chòi gỗ ngắm sông · V đổi góc · F uống trà · E rời chòi'
          : playerAction === 'fishing'
            ? 'Đang câu cá cùng bạn bên bến cầu gỗ · B sổ cá · E rời chỗ câu'
            : null;

  return (
    <>
      <header
        className={`${styles.hudContainer} ${isHidden ? styles.hudHidden : ''}`}
        style={hudStyle}
      >
      <div className={styles.topBar}>
        <div className={styles.brandGroup}>
          <h1 className={styles.title}>Four Seasons Park Walk</h1>
          <span className={styles.subtitle}>{cfg.moodLine}</span>
        </div>

        <nav className={styles.seasonPicker} aria-label="Chọn mùa">
          {SEASON_ORDER.map((id) => {
            const active = id === season;
            return (
              <button
                key={id}
                type="button"
                className={`${styles.seasonButton} ${active ? styles.seasonButtonActive : ''}`}
                onClick={() => onSelectSeason(id)}
                aria-pressed={active}
              >
                <SeasonIcon id={id} />
                <span>{SEASONS[id].shortName}</span>
              </button>
            );
          })}
        </nav>

        <div className={styles.controlsGroup}>
          <button
            type="button"
            className={`${styles.iconToggle} ${autoWalk ? styles.iconToggleActive : ''}`}
            onClick={onToggleAutoWalk}
            aria-pressed={autoWalk}
            title="Tự động đi dạo (Space)"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
              {autoWalk ? (
                <>
                  <rect x="3" y="2.5" width="3.5" height="11" rx="1" fill="currentColor" />
                  <rect x="9.5" y="2.5" width="3.5" height="11" rx="1" fill="currentColor" />
                </>
              ) : (
                <path d="M4 2.5 L13.5 8 L4 13.5 Z" fill="currentColor" />
              )}
            </svg>
            <span>Auto Walk</span>
          </button>

          <button
            type="button"
            className={`${styles.iconToggle} ${audioEnabled ? styles.iconToggleActive : ''}`}
            onClick={onToggleAudio}
            aria-pressed={audioEnabled}
            aria-label={audioEnabled ? 'Tắt âm thanh môi trường' : 'Bật âm thanh môi trường'}
            title="Âm thanh thiên nhiên & bước chân"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 6 H5 L9 2.5 V13.5 L5 10 H2 Z" fill="currentColor" />
              {audioEnabled ? (
                <>
                  <path d="M11.2 5.2 Q13.2 8 11.2 10.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M13 3.4 Q16.2 8 13 12.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </>
              ) : (
                <path d="M11.5 5.5 L14.5 10.5 M14.5 5.5 L11.5 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              )}
            </svg>
          </button>

          <button
            type="button"
            className={`${styles.iconToggle} ${musicEnabled ? styles.iconToggleActive : ''}`}
            onClick={onToggleMusic}
            aria-pressed={musicEnabled}
            aria-label={musicEnabled ? 'Tắt hộp nhạc Lo-fi' : 'Bật hộp nhạc Lo-fi'}
            title="Hộp nhạc Lo-fi nhẹ nhàng"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 12.2 V3.4 L13 2 V10.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="4.4" cy="12.4" r="2" fill="currentColor" />
              <circle cx="11.4" cy="10.8" r="2" fill="currentColor" />
            </svg>
          </button>

          <button
            type="button"
            className={styles.iconToggle}
            onClick={onOpenScrapbook}
            aria-label="Mở Nhật ký Kỷ niệm 4 Mùa (Phím J)"
            title="Nhật ký Kỷ niệm 4 Mùa (Phím J)"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <rect x="2.5" y="2" width="11" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <line x1="5.5" y1="2" x2="5.5" y2="14" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="9.6" cy="7.5" r="1.8" fill="currentColor" opacity="0.8" />
            </svg>
            <span>{memoryCount}/{MEMORY_CATALOG.length}</span>
          </button>
        </div>
      </div>
    </header>

    {activityLine && (
      <div
        className={`${styles.activityPill} ${isHidden ? styles.activityPillHidden : ''}`}
        style={hudStyle}
      >
        {activityLine}
      </div>
    )}
    </>
  );
}
