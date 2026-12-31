import type { CSSProperties } from 'react';
import { getWeatherMeta, SEASONS, TIME_OF_DAY_META } from '../../constants/seasons';
import type { SeasonId, TimeOfDay } from '../../types/park';
import styles from './WeatherWidget.module.css';

interface WeatherWidgetProps {
  season: SeasonId;
  timeOfDay: TimeOfDay;
  dayCycleProgress: number;
  isRaining: boolean;
  isHidden: boolean;
  onCycleTimeOfDay: () => void;
  onToggleRain: () => void;
}

const RADIUS = 19;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function CycleIcon({ timeOfDay, isRaining }: { timeOfDay: TimeOfDay; isRaining: boolean }) {
  if (isRaining) {
    return (
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <path
          d="M5.5 11.5 H14.5 A3 3 0 0 0 14 5.6 A4.5 4.5 0 0 0 5.4 6.8 A2.5 2.5 0 0 0 5.5 11.5 Z"
          fill="#6d8fb0"
        />
        <line x1="7" y1="14" x2="6" y2="17" stroke="#5382b0" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="10.5" y1="14" x2="9.5" y2="17" stroke="#5382b0" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="14" y1="14" x2="13" y2="17" stroke="#5382b0" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  if (timeOfDay === 'day') {
    return (
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="4.3" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <line x1="10" y1="2.2" x2="10" y2="3.8" />
          <line x1="10" y1="16.2" x2="10" y2="17.8" />
          <line x1="2.2" y1="10" x2="3.8" y2="10" />
          <line x1="16.2" y1="10" x2="17.8" y2="10" />
          <line x1="4.5" y1="4.5" x2="5.7" y2="5.7" />
          <line x1="14.3" y1="14.3" x2="15.5" y2="15.5" />
          <line x1="15.5" y1="4.5" x2="14.3" y2="5.7" />
          <line x1="5.7" y1="14.3" x2="4.5" y2="15.5" />
        </g>
      </svg>
    );
  }
  if (timeOfDay === 'sunset') {
    return (
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3.5 13 A6.5 6.5 0 0 1 16.5 13 Z" fill="#e88346" />
        <line x1="2" y1="15.2" x2="18" y2="15.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="10" y1="2.8" x2="10" y2="4.8" stroke="#e88346" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M14.2 13.2 A6.2 6.2 0 1 1 8.1 3.2 A5 5 0 0 0 14.2 13.2 Z"
        fill="#ffe8a8"
      />
    </svg>
  );
}

export function WeatherWidget({
  season,
  timeOfDay,
  dayCycleProgress,
  isRaining,
  isHidden,
  onCycleTimeOfDay,
  onToggleRain,
}: WeatherWidgetProps) {
  const cfg = SEASONS[season];
  const isNight = timeOfDay === 'night';
  const weather = getWeatherMeta(season, timeOfDay, isRaining);
  const clamped = Math.min(1, Math.max(0.06, dayCycleProgress));
  const strokeDashoffset = CIRCUMFERENCE * (1 - clamped);

  const style: CSSProperties = {
    ['--ww-surface' as string]: isNight ? 'rgba(20, 30, 52, 0.74)' : isRaining ? 'rgba(232, 240, 248, 0.8)' : cfg.palette.uiSurface,
    ['--ww-text' as string]: isNight ? '#eef4ff' : cfg.palette.uiText,
    ['--ww-muted' as string]: isNight ? '#b4c6e2' : cfg.palette.uiMuted,
    ['--ww-border' as string]: isNight ? 'rgba(195, 215, 255, 0.22)' : cfg.palette.uiBorder,
    ['--ww-accent' as string]: isRaining ? '#4f7ea8' : isNight ? '#f4d98c' : timeOfDay === 'sunset' ? '#d9723c' : cfg.palette.accentColor,
  };

  return (
    <aside
      className={`${styles.widgetCard} ${isHidden ? styles.widgetHidden : ''}`}
      style={style}
      aria-label="Dự báo thời tiết và chu kỳ ngày đêm"
    >
      <button
        type="button"
        className={styles.ringButton}
        onClick={onCycleTimeOfDay}
        title={`Chu kỳ: ${TIME_OF_DAY_META[timeOfDay].label} — bấm để chuyển khung giờ`}
        aria-label={`Chuyển khung giờ (${TIME_OF_DAY_META[timeOfDay].label})`}
      >
        <svg className={styles.ringSvg} viewBox="0 0 44 44">
          <circle className={styles.ringTrack} cx="22" cy="22" r={RADIUS} />
          <circle
            className={styles.ringFill}
            cx="22"
            cy="22"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <span className={styles.centerIcon}>
          <CycleIcon timeOfDay={timeOfDay} isRaining={isRaining} />
        </span>
      </button>

      <div className={styles.meta}>
        <div className={styles.topRow}>
          <span className={styles.temp}>{weather.tempC}°C</span>
          <span className={styles.phaseLabel}>· {TIME_OF_DAY_META[timeOfDay].shortLabel}</span>
        </div>
        <span className={styles.desc}>{weather.desc}</span>
        {season === 'summer' && (
          <button
            type="button"
            className={`${styles.rainPill} ${isRaining ? styles.rainPillActive : ''}`}
            onClick={onToggleRain}
          >
            {isRaining ? 'Đang mưa · Tạnh mưa' : 'Gọi mưa rào'}
          </button>
        )}
      </div>
    </aside>
  );
}
