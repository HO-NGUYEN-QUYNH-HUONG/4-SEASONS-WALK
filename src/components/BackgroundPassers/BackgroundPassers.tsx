import { useEffect, useRef } from 'react';
import type { SeasonId } from '../../types/park';
import styles from './BackgroundPassers.module.css';

interface BackgroundPassersProps {
  worldX: number;
  time: number;
  season: SeasonId;
  onSkatePass?: () => void;
}

const BIRD_COLOR: Record<SeasonId, string> = {
  spring: '#6d5e6c',
  summer: '#3a5d74',
  autumn: '#5c4b4e',
  winter: '#6d7f94',
};

const SILHOUETTE_PRIMARY: Record<SeasonId, string> = {
  spring: '#7e6a77',
  summer: '#4e786b',
  autumn: '#6f4e3d',
  winter: '#566b82',
};

const SILHOUETTE_ACCENT: Record<SeasonId, string> = {
  spring: '#d98fa7',
  summer: '#e9c86a',
  autumn: '#c96f3a',
  winter: '#b94d52',
};

const BOAT_HULL: Record<SeasonId, string> = {
  spring: '#a87d6b',
  summer: '#b37a52',
  autumn: '#85583d',
  winter: '#687687',
};

function wrapPercent(val: number): number {
  const m = val % 132;
  return (m < 0 ? m + 132 : m) - 16;
}

export function BackgroundPassers({ worldX, time, season, onSkatePass }: BackgroundPassersProps) {
  const showBirds = season === 'spring' || season === 'summer' || season === 'autumn';
  const primary = SILHOUETTE_PRIMARY[season];
  const accent = SILHOUETTE_ACCENT[season];

  // Strollers, cyclist & periodic skateboarder along the far riverside bank
  const stroller1X = wrapPercent(22 + time * 1.35 - worldX * 0.018);
  const stroller2X = wrapPercent(78 - time * 1.15 - worldX * 0.018);
  const cyclistX = wrapPercent(50 + time * 3.1 - worldX * 0.018);
  const skaterX = ((time * 5.8 + 82) % 190) - 38;
  const skaterCrouch = Math.sin(time * 3.6) * 2.1;

  // Trigger soft wheel-roll sound when skateboarder glides past center
  const lastSkateCycleRef = useRef(-1);
  const skateCycle = Math.floor((time * 5.8 + 82) / 190);
  useEffect(() => {
    if (skaterX > 28 && skaterX < 54 && lastSkateCycleRef.current !== skateCycle) {
      lastSkateCycleRef.current = skateCycle;
      onSkatePass?.();
    }
  }, [onSkatePass, skateCycle, skaterX]);

  // Boat gliding across the river
  const boat1X = wrapPercent(34 + time * 1.75 - worldX * 0.025);
  const boat2X = wrapPercent(96 - time * 1.1 - worldX * 0.025);

  const bob1 = Math.sin(time * 2.1) * 1.8;
  const bob2 = Math.sin(time * 1.8 + 1.7) * 1.4;
  const wheelAngle = (time * 160) % 360;

  return (
    <div className={styles.passersRoot} aria-hidden="true">
      {/* Distant birds */}
      <div className={styles.skyBirds}>
        {[0, 1, 2, 3].map((idx) => {
          const leftPct = wrapPercent(14 + idx * 24 + time * (2.6 + idx * 0.35) - worldX * 0.006);
          const topPct = 15 + (idx % 3) * 6.5 + Math.sin(time * 0.9 + idx * 1.9) * 1.4;
          const flap = Math.sin(time * 6.2 + idx * 1.4) * 5;
          const hidden = !showBirds || (season === 'autumn' && idx > 1);
          return (
            <svg
              key={idx}
              className={`${styles.bird} ${hidden ? styles.birdHidden : ''}`}
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              width={24 - idx * 2}
              height={14}
              viewBox="0 0 28 16"
            >
              <path
                d={`M14 10 Q8 ${3 + flap} 2 ${6 + flap * 0.6}`}
                fill="none"
                stroke={BIRD_COLOR[season]}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d={`M14 10 Q20 ${3 + flap} 26 ${6 + flap * 0.6}`}
                fill="none"
                stroke={BIRD_COLOR[season]}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          );
        })}
      </div>

      {/* Far riverbank passers (walking silhouettes & cyclist) */}
      <div className={styles.farPathLayer}>
        {/* Couple strolling */}
        <svg
          className={styles.walker}
          style={{ left: `${stroller1X}%`, transform: `translateY(${Math.sin(time * 4.2) * 0.9}px)` }}
          width="36"
          height="46"
          viewBox="0 0 36 46"
        >
          <g fill={primary} opacity="0.72">
            {/* Person A */}
            <circle cx="11" cy="14" r="3.6" />
            <path d="M7.5 19 Q11 18 14.5 19 L16 32 L13 32 L12.2 44 L10 44 L9.6 32 L7.2 44 L5 44 L6.5 31 Z" />
            {/* Person B */}
            <circle cx="24" cy="15.5" r="3.4" />
            <path d="M20.5 20 Q24 19 27.5 20 L29 33 L26 33 L25.5 44 L23.5 44 L23 33 L21 44 L19 44 L20 32 Z" />
          </g>
          {/* Seasonal umbrella / hat accent */}
          {season === 'spring' || season === 'winter' ? (
            <path d="M2 12 Q12 1 22 12 Z" fill={accent} opacity="0.7" />
          ) : null}
          {season === 'summer' ? (
            <ellipse cx="24" cy="12.5" rx="6" ry="1.8" fill={accent} opacity="0.8" />
          ) : null}
        </svg>

        {/* Solo walker moving opposite direction */}
        <svg
          className={styles.walker}
          style={{
            left: `${stroller2X}%`,
            transform: `scaleX(-1) translateY(${Math.sin(time * 4.8 + 1.2) * 0.9}px)`,
          }}
          width="22"
          height="44"
          viewBox="0 0 22 44"
        >
          <g fill={primary} opacity="0.65">
            <circle cx="11" cy="13" r="3.4" />
            <path d="M7.5 18 Q11 17 14.5 18 L15.5 31 L13 31 L13.5 43 L11.5 43 L10.5 31 L8 43 L6 43 L7 30 Z" />
          </g>
          {season === 'autumn' ? (
            <path d="M8 18 L14 18 L15 21 L7 21 Z" fill={accent} opacity="0.82" />
          ) : null}
        </svg>

        {/* Distant cyclist */}
        <svg
          className={styles.cyclist}
          style={{ left: `${cyclistX}%` }}
          width="48"
          height="42"
          viewBox="0 0 48 42"
        >
          <g stroke={primary} strokeWidth="1.6" fill="none" opacity="0.76">
            <circle cx="12" cy="32" r="7.5" />
            <circle cx="36" cy="32" r="7.5" />
            {/* Spinning spokes */}
            <line
              x1="12"
              y1="24.5"
              x2="12"
              y2="39.5"
              transform={`rotate(${wheelAngle} 12 32)`}
              opacity="0.5"
            />
            <line
              x1="36"
              y1="24.5"
              x2="36"
              y2="39.5"
              transform={`rotate(${wheelAngle} 36 32)`}
              opacity="0.5"
            />
            <path d="M12 32 L21 21 L32 21 L36 32 M21 21 L24 32 L12 32 M32 21 L30 16 L34 16" />
          </g>
          {/* Rider */}
          <g fill={primary} opacity="0.8">
            <circle cx="24.5" cy="9.5" r="3.4" />
            <path d="M21 14 L27 14 L29 22 L23 24 L20 29 L18 28 L20 21 Z" />
          </g>
          {/* Scarf/accent */}
          <path d="M21 14 Q16 14 13 16" stroke={accent} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>

        {/* Periodic Skateboarder gliding smoothly with natural knee-bend */}
        <svg
          className={styles.cyclist}
          style={{
            left: `${skaterX}%`,
            transform: `translateY(${skaterCrouch * 0.45}px)`,
            opacity: skaterX >= -14 && skaterX <= 112 ? 0.88 : 0,
          }}
          width="40"
          height="46"
          viewBox="0 0 40 46"
        >
          {/* Skateboard deck & rolling wheels */}
          <path d="M6 40 Q10 42 20 42 Q30 42 34 39" fill="none" stroke="#5b3d2b" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="12" cy="43.5" r="2.2" fill={accent} />
          <circle cx="28" cy="43.5" r="2.2" fill={accent} />
          {/* Skater crouching & balancing arms */}
          <g fill={primary}>
            <circle cx="22" cy={11 + skaterCrouch * 0.6} r="3.4" />
            <path d={`M17 ${16 + skaterCrouch * 0.6} L25 ${16 + skaterCrouch * 0.6} L24 ${28 + skaterCrouch * 0.4} L16 ${28 + skaterCrouch * 0.4} Z`} />
          </g>
          {/* Balanced bent legs */}
          <path
            d={`M18 ${27 + skaterCrouch * 0.4} L14 34 L14 40 M23 ${27 + skaterCrouch * 0.4} L27 34 L26 40`}
            fill="none"
            stroke={primary}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Outstretched balancing arms + beanie/cap accent */}
          <path
            d={`M17 ${18 + skaterCrouch * 0.6} L8 ${21 + skaterCrouch * 0.4} M25 ${18 + skaterCrouch * 0.6} L34 ${16 + skaterCrouch * 0.4}`}
            fill="none"
            stroke={primary}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d={`M18 ${9 + skaterCrouch * 0.6} Q22 ${5 + skaterCrouch * 0.6} 26 ${9 + skaterCrouch * 0.6} Z`} fill={accent} />
        </svg>
      </div>

      {/* River surface: boats in Spring/Summer/Autumn, GRACEFUL ICE SKATERS in Winter! */}
      <div className={styles.riverLayer}>
        {season === 'winter' ? (
          <>
            {[
              { x: wrapPercent(18 + time * 3.8 - worldX * 0.025), bottom: '28%', dir: 1, scarf: '#c93e44', scale: 0.92, phase: 0 },
              { x: wrapPercent(74 - time * 3.1 - worldX * 0.025), bottom: '48%', dir: -1, scarf: '#3a7a9e', scale: 0.78, phase: 1.5 },
              { x: wrapPercent(52 + time * 2.5 - worldX * 0.025), bottom: '18%', dir: 1, scarf: '#d98c42', scale: 1.0, phase: 2.8 },
            ].map((sk, idx) => {
              const lean = Math.sin(time * 2.8 + sk.phase) * 5;
              const stride = Math.sin(time * 3.2 + sk.phase) * 6;
              return (
                <svg
                  key={`skater-${idx}`}
                  className={styles.boat}
                  style={{
                    left: `${sk.x}%`,
                    bottom: sk.bottom,
                    transform: `scaleX(${sk.dir * sk.scale}) scaleY(${sk.scale}) rotate(${lean}deg)`,
                  }}
                  width="76"
                  height="54"
                  viewBox="0 0 76 54"
                  aria-hidden="true"
                >
                  {/* Soft translucent skate trail etched on ice */}
                  <path
                    d="M2 49 Q20 47 38 49"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.72)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  {/* Skater silhouette leaning forward gracefully */}
                  <circle cx="44" cy="11" r="4.4" fill="#3a4c66" />
                  <path d="M36 17 L47 17 L44 30 L34 30 Z" fill="#2d3e56" />
                  {/* Fluttering winter scarf */}
                  <path d={`M38 17 Q26 ${16 + Math.sin(time * 4 + idx) * 2} 18 ${20 + Math.sin(time * 4 + idx) * 2}`} stroke={sk.scarf} strokeWidth="2.8" fill="none" strokeLinecap="round" />
                  {/* Outstretched balancing arms */}
                  <path d="M37 19 L25 22 M46 19 L58 17" stroke="#3a4c66" strokeWidth="2.6" strokeLinecap="round" />
                  {/* Gliding legs + ice skate blades */}
                  <path d={`M36 29 L${26 + stride} 44 M42 29 L${48 - stride * 0.6} 44`} stroke="#2b3645" strokeWidth="3.2" strokeLinecap="round" />
                  <line x1={21 + stride} y1="46" x2={32 + stride} y2="46" stroke="#d8ecfc" strokeWidth="1.8" />
                  <line x1={44 - stride * 0.6} y1="46" x2={55 - stride * 0.6} y2="46" stroke="#d8ecfc" strokeWidth="1.8" />
                </svg>
              );
            })}
          </>
        ) : (
          <>
            {/* Cozy sailboat */}
            <svg
              className={styles.boat}
              style={{ left: `${boat1X}%`, transform: `translateY(${bob1}px)` }}
              width="74"
              height="58"
              viewBox="0 0 74 58"
            >
              {/* Wake ripple */}
              <path
                className={styles.rippleLine}
                d="M2 48 Q18 45 36 48 Q54 51 68 47"
                fill="none"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <line x1="36" y1="8" x2="36" y2="39" stroke="#6c5648" strokeWidth="2" />
              {/* Sail */}
              <path d="M37 10 L57 36 L37 36 Z" fill="#fffaf2" opacity="0.92" />
              <path d="M35 14 L21 36 L35 36 Z" fill={accent} opacity="0.72" />
              {/* Hull */}
              <path d="M12 37 L62 37 L55 46 L19 46 Z" fill={BOAT_HULL[season]} />
              <path d="M14 37 L60 37 L58 39 L16 39 Z" fill="rgba(255,255,255,0.35)" />
            </svg>

            {/* Small wooden rowboat */}
            <svg
              className={styles.boat}
              style={{
                left: `${boat2X}%`,
                bottom: '54%',
                transform: `scaleX(-0.78) scaleY(0.78) translateY(${bob2}px)`,
                opacity: 0.78,
              }}
              width="64"
              height="36"
              viewBox="0 0 64 36"
            >
              <path
                d="M2 28 Q20 26 40 28 Q54 30 62 27"
                fill="none"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="1.4"
              />
              {/* Rower silhouette */}
              <circle cx="31" cy="11" r="3.4" fill={primary} />
              <path d="M27.5 16 Q31 15 34.5 16 L35 22 L27 22 Z" fill={primary} />
              {/* Oar */}
              <line
                x1="31"
                y1="19"
                x2="21"
                y2={27 + Math.sin(time * 2.2) * 3}
                stroke="#5e4535"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path d="M10 21 L54 21 L47 28 L17 28 Z" fill={BOAT_HULL[season]} />
            </svg>
          </>
        )}
      </div>
    </div>
  );
}
