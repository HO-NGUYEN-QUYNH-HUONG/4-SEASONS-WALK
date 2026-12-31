import { useCallback, useEffect, useRef, useState } from 'react';
import { SEASONS } from '../constants/seasons';
import type { SeasonId } from '../types/park';

interface AudioGraph {
  ctx: AudioContext;
  masterGain: GainNode;
  ambientGain: GainNode;
  musicGain: GainNode;
  musicDelay: DelayNode;
  breezeFilter: BiquadFilterNode;
  breezeGain: GainNode;
  waterFilter: BiquadFilterNode;
  waterGain: GainNode;
  rainGain: GainNode;
  noiseBuffer: AudioBuffer;
  birdTimer: number | null;
  musicTimer: number | null;
  musicStep: number;
}

// Dreamy pentatonic / lo-fi music box chord arpeggios (Hz)
// Fmaj7 -> Em7 -> Dm7 -> Cmaj7
const MUSIC_BOX_NOTES = [
  349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
  329.63, 392.0, 493.88, 587.33, 493.88, 392.0,
  293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
  261.63, 329.63, 392.0, 493.88, 392.0, 329.63,
];

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  // Soft pink-ish filtered noise for natural breeze & river ambience
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
    b6 = white * 0.115926;
  }

  return buffer;
}

export function useAmbientAudio(season: SeasonId, isRaining: boolean = false) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const graphRef = useRef<AudioGraph | null>(null);
  const seasonRef = useRef<SeasonId>(season);
  const rainRef = useRef<boolean>(isRaining);
  const enabledRef = useRef(false);
  const musicEnabledRef = useRef(false);

  useEffect(() => {
    seasonRef.current = season;
    rainRef.current = isRaining;
    const graph = graphRef.current;
    if (!graph || !enabledRef.current) return;
    const cfg = SEASONS[season];
    const now = graph.ctx.currentTime;
    graph.breezeFilter.frequency.setTargetAtTime(cfg.breezeAudioFreq, now, 0.8);
    graph.breezeGain.gain.setTargetAtTime(cfg.breezeAudioGain, now, 0.8);
    graph.waterGain.gain.setTargetAtTime(season === 'winter' ? 0.012 : 0.022, now, 0.9);
    graph.rainGain.gain.setTargetAtTime(season === 'summer' && isRaining ? 0.14 : 0.0001, now, 1.1);
  }, [season, isRaining]);

  const playBirdChirp = useCallback((graph: AudioGraph) => {
    const now = graph.ctx.currentTime;
    const baseFreq = seasonRef.current === 'spring'
      ? 2300 + Math.random() * 900
      : 1950 + Math.random() * 750;
    const notes = 2 + Math.floor(Math.random() * 2);

    for (let i = 0; i < notes; i += 1) {
      const start = now + i * (0.14 + Math.random() * 0.07);
      const osc = graph.ctx.createOscillator();
      const gain = graph.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * (0.95 + Math.random() * 0.12), start);
      osc.frequency.exponentialRampToValueAtTime(
        baseFreq * (1.2 + Math.random() * 0.18),
        start + 0.06,
      );
      osc.frequency.exponentialRampToValueAtTime(
        baseFreq * (0.98 + Math.random() * 0.08),
        start + 0.13,
      );

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.022, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);

      osc.connect(gain);
      gain.connect(graph.ambientGain);
      osc.start(start);
      osc.stop(start + 0.15);
    }
  }, []);

  const scheduleMusicBox = useCallback((graph: AudioGraph) => {
    if (graph.musicTimer !== null) {
      window.clearTimeout(graph.musicTimer);
    }
    const playStep = () => {
      if (!musicEnabledRef.current || !graphRef.current) return;
      const now = graph.ctx.currentTime;
      const idx = graph.musicStep % MUSIC_BOX_NOTES.length;
      const freq = MUSIC_BOX_NOTES[idx];
      graph.musicStep += 1;

      // Soft kalimba / music-box fundamental
      const osc = graph.ctx.createOscillator();
      const oscOver = graph.ctx.createOscillator();
      const noteGain = graph.ctx.createGain();
      const overGain = graph.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      oscOver.type = 'triangle';
      oscOver.frequency.setValueAtTime(freq * 2, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.095, now + 0.014);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      overGain.gain.setValueAtTime(0.0001, now);
      overGain.gain.linearRampToValueAtTime(0.016, now + 0.01);
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      osc.connect(noteGain);
      oscOver.connect(overGain);
      overGain.connect(noteGain);
      noteGain.connect(graph.musicGain);
      noteGain.connect(graph.musicDelay);

      osc.start(now);
      oscOver.start(now);
      osc.stop(now + 1.5);
      oscOver.stop(now + 0.45);

      const nextMs = idx % 6 === 5 ? 920 : 620;
      graph.musicTimer = window.setTimeout(playStep, nextMs);
    };
    graph.musicTimer = window.setTimeout(playStep, 120);
  }, []);

  const scheduleBirds = useCallback(
    (graph: AudioGraph) => {
      if (graph.birdTimer !== null) {
        window.clearTimeout(graph.birdTimer);
      }
      const tick = () => {
        if (!enabledRef.current || !graphRef.current) return;
        const cfg = SEASONS[seasonRef.current];
        if (Math.random() < cfg.birdChance) {
          playBirdChirp(graph);
        }
        graph.birdTimer = window.setTimeout(tick, 2800 + Math.random() * 4400);
      };
      graph.birdTimer = window.setTimeout(tick, 2800 + Math.random() * 4400);
    },
    [playBirdChirp],
  );

  const ensureGraph = useCallback((): AudioGraph | null => {
    if (graphRef.current) return graphRef.current;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.95;
    masterGain.connect(ctx.destination);

    const ambientGain = ctx.createGain();
    ambientGain.gain.value = 0.0001;
    ambientGain.connect(masterGain);

    const musicGain = ctx.createGain();
    musicGain.gain.value = 0.0001;
    const musicFilter = ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 1800;
    musicGain.connect(musicFilter);
    musicFilter.connect(masterGain);

    // Subtle dreamy echo delay for music box
    const musicDelay = ctx.createDelay(1.0);
    musicDelay.delayTime.value = 0.34;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.28;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.32;
    musicDelay.connect(delayFeedback);
    delayFeedback.connect(musicDelay);
    musicDelay.connect(delayWet);
    delayWet.connect(musicFilter);

    const noiseBuffer = createNoiseBuffer(ctx, 4);

    // Breeze bed
    const breezeSource = ctx.createBufferSource();
    breezeSource.buffer = noiseBuffer;
    breezeSource.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.value = SEASONS[seasonRef.current].breezeAudioFreq;
    breezeFilter.Q.value = 0.85;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = SEASONS[seasonRef.current].breezeAudioGain;

    // Gentle wind swell LFO
    const windLfo = ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.value = 0.12;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 140;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(breezeFilter.frequency);

    breezeSource.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(ambientGain);

    // River lapping bed
    const waterSource = ctx.createBufferSource();
    waterSource.buffer = noiseBuffer;
    waterSource.loop = true;

    const waterFilter = ctx.createBiquadFilter();
    waterFilter.type = 'lowpass';
    waterFilter.frequency.value = 260;

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.022;

    const waterLfo = ctx.createOscillator();
    waterLfo.type = 'sine';
    waterLfo.frequency.value = 0.22;
    const waterLfoGain = ctx.createGain();
    waterLfoGain.gain.value = 0.008;
    waterLfo.connect(waterLfoGain);
    waterLfoGain.connect(waterGain.gain);

    waterSource.connect(waterFilter);
    waterFilter.connect(waterGain);
    waterGain.connect(ambientGain);

    // Soothing gentle rain shower bed (active during Summer rain)
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1450;
    rainFilter.Q.value = 0.52;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.0001;

    rainSource.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(ambientGain);

    breezeSource.start();
    waterSource.start();
    rainSource.start();
    windLfo.start();
    waterLfo.start();

    const graph: AudioGraph = {
      ctx,
      masterGain,
      ambientGain,
      musicGain,
      musicDelay,
      breezeFilter,
      breezeGain,
      waterFilter,
      waterGain,
      rainGain,
      noiseBuffer,
      birdTimer: null,
      musicTimer: null,
      musicStep: 0,
    };
    graphRef.current = graph;
    return graph;
  }, []);

  const toggleAudio = useCallback(() => {
    const graph = ensureGraph();
    if (!graph) return;

    const next = !enabledRef.current;
    enabledRef.current = next;
    setIsEnabled(next);

    if (next) {
      if (graph.ctx.state === 'suspended') {
        void graph.ctx.resume();
      }
      const now = graph.ctx.currentTime;
      const cfg = SEASONS[seasonRef.current];
      graph.breezeFilter.frequency.setTargetAtTime(cfg.breezeAudioFreq, now, 0.3);
      graph.breezeGain.gain.setTargetAtTime(cfg.breezeAudioGain, now, 0.3);
      graph.rainGain.gain.setTargetAtTime(
        seasonRef.current === 'summer' && rainRef.current ? 0.14 : 0.0001,
        now,
        0.5,
      );
      graph.ambientGain.gain.setTargetAtTime(0.95, now, 0.35);
      scheduleBirds(graph);
    } else {
      const now = graph.ctx.currentTime;
      graph.ambientGain.gain.setTargetAtTime(0.0001, now, 0.25);
      if (graph.birdTimer !== null) {
        window.clearTimeout(graph.birdTimer);
        graph.birdTimer = null;
      }
    }
  }, [ensureGraph, scheduleBirds]);

  const toggleMusic = useCallback(() => {
    const graph = ensureGraph();
    if (!graph) return;

    const next = !musicEnabledRef.current;
    musicEnabledRef.current = next;
    setMusicEnabled(next);

    if (next) {
      if (graph.ctx.state === 'suspended') {
        void graph.ctx.resume();
      }
      const now = graph.ctx.currentTime;
      graph.musicGain.gain.setTargetAtTime(0.68, now, 0.4);
      scheduleMusicBox(graph);
    } else {
      const now = graph.ctx.currentTime;
      graph.musicGain.gain.setTargetAtTime(0.0001, now, 0.3);
      if (graph.musicTimer !== null) {
        window.clearTimeout(graph.musicTimer);
        graph.musicTimer = null;
      }
    }
  }, [ensureGraph, scheduleMusicBox]);

  const playFootstep = useCallback((stepSeason: SeasonId) => {
    if (!enabledRef.current) return;
    const graph = graphRef.current;
    if (!graph || graph.ctx.state !== 'running') return;

    const now = graph.ctx.currentTime;
    const src = graph.ctx.createBufferSource();
    src.buffer = graph.noiseBuffer;

    const filter = graph.ctx.createBiquadFilter();
    const gain = graph.ctx.createGain();

    if (stepSeason === 'autumn') {
      // Crisp dry maple leaves rustle/crunch
      filter.type = 'bandpass';
      filter.frequency.value = 1850 + Math.random() * 650;
      filter.Q.value = 1.4;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.068, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    } else if (stepSeason === 'winter') {
      // Soft muffled snow step
      filter.type = 'bandpass';
      filter.frequency.value = 780 + Math.random() * 240;
      filter.Q.value = 0.9;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.042, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    } else {
      // Gentle brick promenade step
      filter.type = 'lowpass';
      filter.frequency.value = 620 + Math.random() * 180;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.026, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(graph.ambientGain);

    const offset = Math.random() * 2.5;
    src.start(now, offset, 0.18);
  }, []);

  const playSkateRoll = useCallback(() => {
    if (!enabledRef.current) return;
    const graph = graphRef.current;
    if (!graph || graph.ctx.state !== 'running') return;

    const now = graph.ctx.currentTime;
    const src = graph.ctx.createBufferSource();
    src.buffer = graph.noiseBuffer;

    const filter = graph.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 1.6;

    const gain = graph.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.18);
    gain.gain.linearRampToValueAtTime(0.018, now + 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(graph.ambientGain);
    src.start(now, Math.random() * 1.5, 1.2);
  }, []);

  const playWindChime = useCallback(() => {
    if (!enabledRef.current) return;
    const graph = graphRef.current;
    if (!graph || graph.ctx.state !== 'running') return;

    const now = graph.ctx.currentTime;
    const chimeNotes = [1567.98, 2093.0, 2637.02]; // G6, C7, E7 delicate glass chime
    const chosen = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
    const osc = graph.ctx.createOscillator();
    const gain = graph.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(chosen, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
    osc.connect(gain);
    gain.connect(graph.ambientGain);
    osc.start(now);
    osc.stop(now + 1.7);
  }, []);

  const playRotaryTicks = useCallback(
    (digit: number) => {
      const graph = ensureGraph();
      if (!graph) return;
      if (graph.ctx.state === 'suspended') {
        void graph.ctx.resume();
      }
      // Classic rotary dial pulse return: 1..9 pulses, 0 = 10 pulses (fast gentle ticks)
      const count = digit === 0 ? 10 : Math.max(1, Math.min(9, digit));
      const now = graph.ctx.currentTime;
      for (let i = 0; i < count; i += 1) {
        const t = now + i * 0.052;
        const src = graph.ctx.createBufferSource();
        src.buffer = graph.noiseBuffer;

        const filter = graph.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1650 + (i % 2) * 280;
        filter.Q.value = 4.2;

        const gain = graph.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.068, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(graph.masterGain);
        src.start(t, Math.random() * 1.5, 0.04);
      }
    },
    [ensureGraph],
  );

  const playPhoneRing = useCallback(() => {
    const graph = ensureGraph();
    if (!graph) return;
    if (graph.ctx.state === 'suspended') {
      void graph.ctx.resume();
    }
    const now = graph.ctx.currentTime;
    // Soft nostalgic brass double-bell ring ("reng... reng...")
    [0, 0.62].forEach((offset) => {
      const start = now + offset;
      [880, 1140].forEach((freq) => {
        const osc = graph.ctx.createOscillator();
        const lfo = graph.ctx.createOscillator();
        const lfoGain = graph.ctx.createGain();
        const gain = graph.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;
        lfo.type = 'square';
        lfo.frequency.value = 18;
        lfoGain.gain.value = 0.012;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.022, start + 0.025);
        gain.gain.setValueAtTime(0.02, start + 0.36);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.44);

        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        osc.connect(gain);
        gain.connect(graph.masterGain);

        osc.start(start);
        lfo.start(start);
        osc.stop(start + 0.46);
        lfo.stop(start + 0.46);
      });
    });
  }, [ensureGraph]);

  const playPhoneDial = useCallback(() => {
    const graph = ensureGraph();
    if (!graph) return;
    if (graph.ctx.state === 'suspended') {
      void graph.ctx.resume();
    }
    const now = graph.ctx.currentTime;
    // Soft nostalgic rotary/DTMF-inspired warm chime sequence
    const tonePairs: Array<[number, number]> = [
      [697, 1209],
      [770, 1336],
      [852, 1477],
      [440, 480],
    ];
    tonePairs.forEach(([f1, f2], i) => {
      const start = now + i * 0.14;
      const dur = i === 3 ? 0.42 : 0.09;
      [f1, f2].forEach((freq) => {
        const osc = graph.ctx.createOscillator();
        const gain = graph.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.022, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        gain.connect(graph.masterGain);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      });
    });
  }, [ensureGraph]);

  const playPageFlip = useCallback(() => {
    if (!enabledRef.current) return;
    const graph = graphRef.current;
    if (!graph || graph.ctx.state !== 'running') return;

    const now = graph.ctx.currentTime;
    const src = graph.ctx.createBufferSource();
    src.buffer = graph.noiseBuffer;

    const filter = graph.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(1350, now);
    filter.frequency.exponentialRampToValueAtTime(2950, now + 0.08);
    filter.frequency.exponentialRampToValueAtTime(1250, now + 0.21);

    const gain = graph.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(graph.ambientGain);
    src.start(now, Math.random() * 2, 0.24);
  }, []);

  const playBrushStroke = useCallback(() => {
    if (!enabledRef.current) return;
    const graph = graphRef.current;
    if (!graph || graph.ctx.state !== 'running') return;

    const now = graph.ctx.currentTime;
    const src = graph.ctx.createBufferSource();
    src.buffer = graph.noiseBuffer;

    const filter = graph.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.85;
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2150, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.34);

    const gain = graph.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.048, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(graph.ambientGain);
    src.start(now, Math.random() * 2, 0.38);
  }, []);

  const playFireCrackle = useCallback(() => {
    if (!enabledRef.current) return;
    const graph = graphRef.current;
    if (!graph || graph.ctx.state !== 'running') return;

    const now = graph.ctx.currentTime;
    const pops = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < pops; i += 1) {
      const t = now + i * (0.04 + Math.random() * 0.09);
      const src = graph.ctx.createBufferSource();
      src.buffer = graph.noiseBuffer;

      const filter = graph.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1800 + Math.random() * 1600;

      const gain = graph.ctx.createGain();
      const peak = 0.025 + Math.random() * 0.032;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(graph.ambientGain);
      src.start(t, Math.random() * 2.4, 0.055);
    }
  }, []);

  const playChime = useCallback(() => {
    if (!enabledRef.current && !musicEnabledRef.current) return;
    const graph = graphRef.current;
    if (!graph || graph.ctx.state !== 'running') return;

    const now = graph.ctx.currentTime;
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = graph.ctx.createOscillator();
      const gain = graph.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.075);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.075);
      gain.gain.linearRampToValueAtTime(0.028, now + idx * 0.075 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.075 + 0.45);
      osc.connect(gain);
      gain.connect(graph.masterGain);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.46);
    });
  }, []);

  useEffect(() => {
    return () => {
      const graph = graphRef.current;
      if (!graph) return;
      if (graph.birdTimer !== null) {
        window.clearTimeout(graph.birdTimer);
      }
      if (graph.musicTimer !== null) {
        window.clearTimeout(graph.musicTimer);
      }
      void graph.ctx.close();
      graphRef.current = null;
    };
  }, []);

  return {
    isEnabled,
    musicEnabled,
    toggleAudio,
    toggleMusic,
    playFootstep,
    playSkateRoll,
    playWindChime,
    playRotaryTicks,
    playPhoneRing,
    playPhoneDial,
    playPageFlip,
    playBrushStroke,
    playFireCrackle,
    playChime,
  };
}
