import type { CSSProperties } from 'react';
import { SEASONS } from '../../constants/seasons';
import type { NearbySpot, PlayerAction, SeasonId, TimeOfDay } from '../../types/park';
import styles from './TouchControls.module.css';

interface TouchControlsProps {
  season: SeasonId;
  timeOfDay: TimeOfDay;
  playerAction: PlayerAction;
  nearbySpot: NearbySpot | null;
  fishingBite: boolean;
  gazeboViewMode: 'bench' | 'cinematic';
  isHidden: boolean;
  onMoveChange: (dir: -1 | 0 | 1) => void;
  onInteract: () => void;
  onSipTea: () => void;
  onToggleGazeboView: () => void;
  onCycleKiteStyle: () => void;
  onOpenFishLog: () => void;
  onPhoneDial: () => void;
  onPhoneBook: () => void;
  onPaintNext: () => void;
  onRoastMarshmallow: () => void;
}

export function TouchControls({
  season,
  timeOfDay,
  playerAction,
  nearbySpot,
  fishingBite,
  gazeboViewMode,
  isHidden,
  onMoveChange,
  onInteract,
  onSipTea,
  onToggleGazeboView,
  onCycleKiteStyle,
  onOpenFishLog,
  onPhoneDial,
  onPhoneBook,
  onPaintNext,
  onRoastMarshmallow,
}: TouchControlsProps) {
  const cfg = SEASONS[season];
  const isNight = timeOfDay === 'night';
  const isResting =
    playerAction === 'sitting_bench' ||
    playerAction === 'picnic' ||
    playerAction === 'sheltering' ||
    playerAction === 'fishing' ||
    playerAction === 'flying_kite' ||
    playerAction === 'phone_booth' ||
    playerAction === 'painting' ||
    playerAction === 'bonfire';
  const canInteract = isResting || nearbySpot !== null;

  const style: CSSProperties = {
    ['--tc-surface' as string]: isNight ? 'rgba(20, 30, 52, 0.72)' : cfg.palette.uiSurface,
    ['--tc-text' as string]: isNight ? '#eef4ff' : cfg.palette.uiText,
    ['--tc-muted' as string]: isNight ? '#b4c6e2' : cfg.palette.uiMuted,
    ['--tc-border' as string]: isNight ? 'rgba(195, 215, 255, 0.2)' : cfg.palette.uiBorder,
    ['--tc-accent' as string]: cfg.palette.accentColor,
  };

  const interactLabel =
    playerAction === 'fishing' && fishingBite
      ? 'Giật cần! (E)'
      : playerAction === 'painting'
        ? 'Rời giá vẽ'
        : playerAction === 'bonfire'
          ? 'Rời lửa trại'
          : playerAction === 'phone_booth'
        ? 'Rời bốt'
        : playerAction === 'flying_kite'
          ? 'Thu diều'
          : playerAction === 'sheltering'
            ? 'Rời chòi'
            : playerAction === 'fishing'
              ? 'Rời chỗ câu'
              : isResting
                ? 'Đứng dậy'
                : nearbySpot?.type === 'bench'
                  ? 'Ngồi nghỉ (E)'
                  : nearbySpot?.type === 'picnic'
                    ? 'Picnic (E)'
                    : nearbySpot?.type === 'activity'
                      ? `${nearbySpot.label} (E)`
                      : cfg.shortName;

  const stopMove = () => onMoveChange(0);

  return (
    <>
      <div
        className={`${styles.controlsBar} ${isHidden ? styles.controlsHidden : ''}`}
        style={style}
      >
        {/* Contextual Phone Booth controls for Mobile / iPad */}
        {playerAction === 'painting' ? (
          <>
            <button type="button" className={styles.contextBtn} onClick={onPaintNext}>
              Tô màu (F)
            </button>
            <button type="button" className={`${styles.interactButton} ${styles.interactReady}`} onClick={onInteract}>
              <span>{interactLabel}</span>
            </button>
          </>
        ) : playerAction === 'bonfire' ? (
          <>
            <button type="button" className={styles.contextBtn} onClick={onRoastMarshmallow}>
              Nướng kẹo (F)
            </button>
            <button type="button" className={`${styles.interactButton} ${styles.interactReady}`} onClick={onInteract}>
              <span>{interactLabel}</span>
            </button>
          </>
        ) : playerAction === 'phone_booth' ? (
          <>
            <button type="button" className={styles.contextBtn} onClick={onPhoneDial}>
              Quay số
            </button>
            <button type="button" className={styles.contextBtn} onClick={onPhoneBook}>
              Đọc sách
            </button>
            <button type="button" className={`${styles.interactButton} ${styles.interactReady}`} onClick={onInteract}>
              <span>{interactLabel}</span>
            </button>
          </>
        ) : playerAction === 'sheltering' ? (
          <>
            <button type="button" className={styles.contextBtn} onClick={onSipTea}>
              Uống trà
            </button>
            <button type="button" className={styles.contextBtn} onClick={onToggleGazeboView}>
              {gazeboViewMode === 'bench' ? 'Thả hồn' : 'Trong chòi'}
            </button>
            <button type="button" className={`${styles.interactButton} ${styles.interactReady}`} onClick={onInteract}>
              <span>{interactLabel}</span>
            </button>
          </>
        ) : playerAction === 'fishing' ? (
          <>
            <button type="button" className={styles.contextBtn} onClick={onOpenFishLog}>
              Sổ cá
            </button>
            <button type="button" className={`${styles.interactButton} ${styles.interactReady}`} onClick={onInteract}>
              <span>{interactLabel}</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={styles.dirButton}
              aria-label={playerAction === 'flying_kite' ? 'Lái diều sang trái' : 'Đi sang trái'}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                onMoveChange(-1);
              }}
              onPointerUp={stopMove}
              onPointerCancel={stopMove}
              onLostPointerCapture={stopMove}
            >
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M12.5 4.5 L7 10 L12.5 15.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {playerAction === 'flying_kite' && (
              <button type="button" className={styles.contextBtn} onClick={onCycleKiteStyle}>
                Đổi diều
              </button>
            )}

            <button
              type="button"
              className={`${styles.interactButton} ${canInteract ? styles.interactReady : ''}`}
              disabled={!canInteract}
              onClick={onInteract}
            >
              <span>{interactLabel}</span>
            </button>

            <button
              type="button"
              className={styles.dirButton}
              aria-label={playerAction === 'flying_kite' ? 'Lái diều sang phải' : 'Đi sang phải'}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                onMoveChange(1);
              }}
              onPointerUp={stopMove}
              onPointerCancel={stopMove}
              onLostPointerCapture={stopMove}
            >
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M7.5 4.5 L13 10 L7.5 15.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        )}
      </div>

      <div
        className={`${styles.hintBadge} ${isHidden ? styles.hintHidden : ''}`}
        style={style}
      >
        ← / → đi bộ · E tương tác · J nhật ký · B sổ cá · Space tự dạo
      </div>
    </>
  );
}
