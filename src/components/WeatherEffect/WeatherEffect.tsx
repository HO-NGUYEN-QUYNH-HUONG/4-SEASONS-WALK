import { useEffect, useRef } from 'react';
import { SEASONS } from '../../constants/seasons';
import type { SeasonId, TimeOfDay, WeatherParticle } from '../../types/park';
import styles from './WeatherEffect.module.css';

interface WeatherEffectProps {
  season: SeasonId;
  timeOfDay: TimeOfDay;
  isRaining: boolean;
  windBias: number; // subtle parallax kick from player velocity
  /** Screen X delta of the Summer wooden shelter center relative to viewport center anchor (44%) */
  shelterDeltaPx?: number | null;
}

const SPRING_COLORS = ['#f8b4c8', '#fbd6e3', '#f29ab4', '#fff0f5'];
const AUTUMN_COLORS = ['#d96426', '#e89d30', '#b83c2a', '#f2b84b', '#c94f2a'];
const BUTTERFLY_COLORS = ['#ffe680', '#b8ecff', '#ffc4d6', '#fff8e0'];

function createParticle(
  season: SeasonId,
  timeOfDay: TimeOfDay,
  isRaining: boolean,
  width: number,
  height: number,
  index: number,
  spawnAnywhere: boolean,
): WeatherParticle {
  const depth = 0.28 + Math.random() * 0.72;
  const x = Math.random() * (width + 160) - 80;
  const y = spawnAnywhere ? Math.random() * height : -20 - Math.random() * 80;

  if (season === 'summer' && isRaining) {
    return {
      x,
      y,
      vx: -95 - depth * 65,
      vy: 420 + depth * 280,
      size: 11 + depth * 12,
      rotation: 0,
      rotationSpeed: 0,
      swayPhase: 0,
      swayAmp: 0,
      alpha: 0.28 + depth * 0.42,
      color: '#d8e8f8',
      secondaryColor: 'rgba(255,255,255,0.65)',
      depth,
      kind: 'rain',
    };
  }

  if (season === 'spring') {
    const color = SPRING_COLORS[index % SPRING_COLORS.length];
    return {
      x,
      y,
      vx: SEASONS.spring.windBase * depth + (Math.random() - 0.3) * 18,
      vy: 24 + depth * 32 + Math.random() * 14,
      size: 4.5 + depth * 5.2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 2.8,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 18 + Math.random() * 24,
      alpha: 0.62 + depth * 0.34,
      color,
      secondaryColor: '#fff5f8',
      depth,
      kind: 'petal',
    };
  }

  if (season === 'summer') {
    if (timeOfDay === 'night') {
      // Glowing summer night fireflies hovering gently above lawn & river edge
      return {
        x: Math.random() * width,
        y: height * (0.48 + Math.random() * 0.38),
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 12,
        size: 2.2 + Math.random() * 2.4,
        rotation: 0,
        rotationSpeed: 1.6 + Math.random() * 2.2,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 14 + Math.random() * 18,
        alpha: 0.9,
        color: '#ffe97d',
        secondaryColor: '#b9ff9e',
        depth: 0.8,
        kind: 'firefly',
      };
    }

    const isButterfly = index < 5;
    if (isButterfly) {
      const color = BUTTERFLY_COLORS[index % BUTTERFLY_COLORS.length];
      return {
        x: Math.random() * width,
        y: height * (0.46 + Math.random() * 0.34),
        vx: (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * 16),
        vy: 0,
        size: 7 + Math.random() * 3.5,
        rotation: 0,
        rotationSpeed: 7 + Math.random() * 4,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 18 + Math.random() * 16,
        alpha: 0.88,
        color,
        secondaryColor: '#fff9e6',
        depth: 0.85,
        kind: 'butterfly',
      };
    }

    return {
      x,
      y: spawnAnywhere ? Math.random() * height : height + 10,
      vx: (Math.random() - 0.5) * 12,
      vy: -(8 + depth * 12),
      size: 2.2 + depth * 3.6,
      rotation: 0,
      rotationSpeed: 0,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 10 + Math.random() * 14,
      alpha: 0.25 + depth * 0.42,
      color: '#fff6b8',
      secondaryColor: '#ffffff',
      depth,
      kind: 'mote',
    };
  }

  if (season === 'autumn') {
    const color = AUTUMN_COLORS[index % AUTUMN_COLORS.length];
    return {
      x,
      y,
      vx: SEASONS.autumn.windBase * depth + (Math.random() - 0.25) * 24,
      vy: 28 + depth * 38 + Math.random() * 16,
      size: 6.5 + depth * 7.5,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 3.2,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 24 + Math.random() * 30,
      alpha: 0.72 + depth * 0.26,
      color,
      secondaryColor: '#692a14',
      depth,
      kind: 'leaf',
    };
  }

  // Winter snow — multi-layered dense drifting flakes
  return {
    x,
    y,
    vx: SEASONS.winter.windBase * depth + (Math.random() - 0.5) * 18,
    vy: 18 + depth * 46 + Math.random() * 14,
    size: depth > 0.78 ? 3.8 + Math.random() * 2.8 : 1.5 + depth * 3.1,
    rotation: 0,
    rotationSpeed: 0,
    swayPhase: Math.random() * Math.PI * 2,
    swayAmp: 12 + Math.random() * 24,
    alpha: depth > 0.78 ? 0.85 : 0.36 + depth * 0.5,
    color: '#ffffff',
    secondaryColor: '#dbeeff',
    depth,
    kind: 'snow',
  };
}

function drawPetal(ctx: CanvasRenderingContext2D, p: WeatherParticle, time: number) {
  const wobble = Math.cos(time * 2.2 + p.swayPhase);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.scale(1, 0.55 + Math.abs(wobble) * 0.45);
  ctx.globalAlpha = p.alpha;

  const grad = ctx.createRadialGradient(-p.size * 0.2, -p.size * 0.2, 0.5, 0, 0, p.size);
  grad.addColorStop(0, p.secondaryColor);
  grad.addColorStop(1, p.color);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(0, -p.size * 0.85);
  ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.65, p.size * 0.8, p.size * 0.75, 0, p.size * 0.95);
  ctx.bezierCurveTo(-p.size * 0.8, p.size * 0.75, -p.size * 0.9, -p.size * 0.65, 0, -p.size * 0.85);
  ctx.fill();
  ctx.restore();
}

function drawMapleLeaf(ctx: CanvasRenderingContext2D, p: WeatherParticle, time: number) {
  const tilt = 0.5 + Math.abs(Math.sin(time * 1.9 + p.swayPhase)) * 0.5;
  const s = p.size;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.scale(1, tilt);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.color;

  ctx.beginPath();
  ctx.moveTo(0, -s * 0.95);
  ctx.lineTo(s * 0.24, -s * 0.35);
  ctx.lineTo(s * 0.85, -s * 0.45);
  ctx.lineTo(s * 0.46, s * 0.08);
  ctx.lineTo(s * 0.72, s * 0.48);
  ctx.lineTo(s * 0.16, s * 0.38);
  ctx.lineTo(0, s * 0.88);
  ctx.lineTo(-s * 0.16, s * 0.38);
  ctx.lineTo(-s * 0.72, s * 0.48);
  ctx.lineTo(-s * 0.46, s * 0.08);
  ctx.lineTo(-s * 0.85, -s * 0.45);
  ctx.lineTo(-s * 0.24, -s * 0.35);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = p.secondaryColor;
  ctx.lineWidth = Math.max(0.7, s * 0.07);
  ctx.globalAlpha = p.alpha * 0.45;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.55);
  ctx.lineTo(0, s * 0.95);
  ctx.stroke();
  ctx.restore();
}

function drawButterfly(ctx: CanvasRenderingContext2D, p: WeatherParticle, time: number) {
  const flap = 0.28 + Math.abs(Math.sin(time * p.rotationSpeed + p.swayPhase)) * 0.72;
  const dir = p.vx >= 0 ? 1 : -1;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.color;

  ctx.beginPath();
  ctx.ellipse(-p.size * 0.38, -p.size * 0.22, p.size * 0.58 * flap, p.size * 0.42, -0.45, 0, Math.PI * 2);
  ctx.ellipse(-p.size * 0.28, p.size * 0.25, p.size * 0.42 * flap, p.size * 0.28, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4e3c2e';
  ctx.beginPath();
  ctx.ellipse(0, 0, p.size * 0.14, p.size * 0.42, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function WeatherEffect({
  season,
  timeOfDay,
  isRaining,
  windBias,
  shelterDeltaPx = null,
}: WeatherEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seasonRef = useRef<SeasonId>(season);
  const timeOfDayRef = useRef<TimeOfDay>(timeOfDay);
  const rainRef = useRef<boolean>(isRaining);
  const windBiasRef = useRef(windBias);
  const shelterDeltaRef = useRef<number | null>(shelterDeltaPx);
  const particlesRef = useRef<WeatherParticle[]>([]);

  useEffect(() => {
    windBiasRef.current = windBias;
  }, [windBias]);

  useEffect(() => {
    shelterDeltaRef.current = shelterDeltaPx;
  }, [shelterDeltaPx]);

  useEffect(() => {
    seasonRef.current = season;
    timeOfDayRef.current = timeOfDay;
    rainRef.current = isRaining;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const count =
      season === 'summer' && isRaining
        ? 110
        : season === 'summer' && timeOfDay === 'night'
          ? 32
          : SEASONS[season].weatherCount;
    particlesRef.current = Array.from({ length: count }, (_, i) =>
      createParticle(
        season,
        timeOfDay,
        isRaining,
        rect.width || window.innerWidth,
        rect.height || window.innerHeight,
        i,
        true,
      ),
    );
  }, [season, timeOfDay, isRaining]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    particlesRef.current = Array.from({ length: SEASONS[seasonRef.current].weatherCount }, (_, i) =>
      createParticle(
        seasonRef.current,
        timeOfDayRef.current,
        rainRef.current,
        width,
        height,
        i,
        true,
      ),
    );

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const currentSeason = seasonRef.current;
      const currentTime = timeOfDayRef.current;
      const currentRain = rainRef.current;
      const bias = windBiasRef.current;
      const shelterDelta = shelterDeltaRef.current;
      const gust = Math.sin(elapsed * 0.45) * 14;
      const list = particlesRef.current;

      // Keep the interior under the Summer wooden shelter roof completely dry!
      const clipShelterDryZone =
        currentSeason === 'summer' && currentRain && shelterDelta !== null;
      if (clipShelterDryZone) {
        const sx = width * 0.44 + shelterDelta - 96;
        const sw = 192;
        const sy = height * (1 - 0.138) - 128;
        const sh = 122;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.rect(sx, sy, sw, sh);
        ctx.clip('evenodd');
      }

      for (let i = 0; i < list.length; i += 1) {
        const p = list[i];

        if (p.kind === 'rain') {
          p.x += (p.vx - bias * 0.35) * dt;
          p.y += p.vy * dt;

          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.2 + p.depth * 0.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 0.032, p.y + p.size);
          ctx.stroke();
          ctx.restore();

          if (p.y > height * 0.88) {
            // Subtle splash ripple near the brick promenade / lake surface
            if (Math.random() < 0.25) {
              ctx.save();
              ctx.globalAlpha = p.alpha * 0.55;
              ctx.strokeStyle = '#e8f4ff';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.ellipse(p.x, height * (0.68 + Math.random() * 0.24), 5 + p.depth * 4, 1.8, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
            list[i] = createParticle(currentSeason, currentTime, currentRain, width, height, i, false);
          } else if (p.x < -60) {
            p.x = width + 40;
          }
          continue;
        }

        if (p.kind === 'firefly') {
          p.x += (p.vx + Math.sin(elapsed * 0.9 + p.swayPhase) * p.swayAmp - bias * 0.22) * dt;
          p.y += (p.vy + Math.cos(elapsed * 1.1 + p.swayPhase) * 10) * dt;
          if (p.x < -30) p.x = width + 24;
          if (p.x > width + 30) p.x = -24;
          p.y = Math.max(height * 0.44, Math.min(height * 0.88, p.y));

          const pulse = 0.2 + Math.pow(0.5 + 0.5 * Math.sin(elapsed * p.rotationSpeed + p.swayPhase), 2) * 0.8;
          ctx.save();
          ctx.globalAlpha = pulse;
          const grad = ctx.createRadialGradient(p.x, p.y, 0.4, p.x, p.y, p.size * 5.2);
          grad.addColorStop(0, '#fff9c4');
          grad.addColorStop(0.35, 'rgba(225, 255, 130, 0.65)');
          grad.addColorStop(1, 'rgba(225, 255, 130, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 5.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#fffde6';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        if (p.kind === 'butterfly') {
          p.x += (p.vx - bias * 0.15) * dt;
          p.y += Math.sin(elapsed * 2.6 + p.swayPhase) * p.swayAmp * dt;
          if (p.x < -40) p.x = width + 36;
          if (p.x > width + 40) p.x = -36;
          p.y = Math.max(height * 0.34, Math.min(height * 0.86, p.y));
          drawButterfly(ctx, p, elapsed);
          continue;
        }

        if (p.kind === 'mote') {
          p.x += (p.vx + Math.sin(elapsed + p.swayPhase) * p.swayAmp - bias * 0.12) * dt;
          p.y += p.vy * dt;
          if (p.y < -20) {
            p.y = height + 16;
            p.x = Math.random() * width;
          }
          if (p.x < -20) p.x = width + 16;
          if (p.x > width + 20) p.x = -16;

          const twinkle = 0.55 + Math.sin(elapsed * 2.4 + p.swayPhase) * 0.45;
          ctx.save();
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        p.x += (p.vx + gust * p.depth + Math.sin(elapsed * 1.35 + p.swayPhase) * p.swayAmp - bias * 0.28 * p.depth) * dt;
        p.y += p.vy * dt;
        p.rotation += p.rotationSpeed * dt;

        if (p.y > height + 24) {
          const fresh = createParticle(currentSeason, currentTime, currentRain, width, height, i, false);
          list[i] = fresh;
          continue;
        }
        if (p.x > width + 45) p.x = -40;
        if (p.x < -45) p.x = width + 40;

        if (p.kind === 'petal') {
          drawPetal(ctx, p, elapsed);
        } else if (p.kind === 'leaf') {
          drawMapleLeaf(ctx, p, elapsed);
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (clipShelterDryZone) {
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        className={`${styles.sunbeams} ${season === 'summer' && timeOfDay === 'day' && !isRaining ? styles.sunbeamsActive : ''}`}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className={styles.weatherLayer} aria-hidden="true" />
    </>
  );
}
