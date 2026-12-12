'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './TacticalPreloader.module.css';
import { assetUrl } from '@/lib/assets';
import { initPerformanceBootstrap } from '@/lib/performance';
import {
  RADIO_BAND_FREQS,
  RADIO_SPECTRUM_FPS,
  RADIO_TRACKS,
  type RadioTrackConfig,
  type SubtitleCue,
} from '@/data/radioTracksData';

const GLITCH_SFX_SRC = assetUrl('/audio/transition-glitch.mp3');
const TRACK_STORAGE_KEY = 'andm_preloader_track_idx';
const TACTICAL_SEEN_SESSION_KEY = 'andm_tactical_preloader_seen';
const RING_RADIUS = 166;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const WAVE_COLUMNS = 96;

// Cache per-page-load decision at module scope so React StrictMode double-mount stays consistent
let sessionTrackIndex: number | null = null;
let shouldShowTacticalForPageLoad: boolean | null = null;

function evaluateTacticalPreloaderForLoad(): boolean {
  if (shouldShowTacticalForPageLoad !== null) {
    return shouldShowTacticalForPageLoad;
  }
  try {
    if (window.location.pathname.startsWith('/client-agreement')) {
      shouldShowTacticalForPageLoad = false;
      return false;
    }
    const navEntry = performance.getEntriesByType?.('navigation')?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    const legacyType = (performance as unknown as { navigation?: { type?: number } }).navigation
      ?.type;
    const isBrowserReload = navEntry?.type === 'reload' || legacyType === 1;
    const seenBefore = window.sessionStorage.getItem(TACTICAL_SEEN_SESSION_KEY) === '1';
    window.sessionStorage.setItem(TACTICAL_SEEN_SESSION_KEY, '1');

    // Run full tactical preloader on initial entry or browser refresh, never on fallback route navigation
    shouldShowTacticalForPageLoad = !seenBefore || isBrowserReload;
  } catch {
    shouldShowTacticalForPageLoad = true;
  }
  return shouldShowTacticalForPageLoad;
}

function selectTrackForPageLoad(): RadioTrackConfig {
  if (sessionTrackIndex === null) {
    let next = 0;
    try {
      const raw = window.localStorage.getItem(TRACK_STORAGE_KEY);
      const parsed = raw !== null ? Number.parseInt(raw, 10) : -1;
      if (Number.isFinite(parsed) && parsed >= 0) {
        next = (parsed + 1) % RADIO_TRACKS.length;
      }
      window.localStorage.setItem(TRACK_STORAGE_KEY, String(next));
    } catch {
      next = 0;
    }
    sessionTrackIndex = next;
  }
  return RADIO_TRACKS[sessionTrackIndex];
}

function getRevealText(text: string, timeSec: number, startSec: number, endSec: number): string {
  if (timeSec <= startSec) return '';
  const span = Math.max(0.35, (endSec - startSec) * 0.82);
  const ratio = Math.min(1, (timeSec - startSec) / span);
  const count = Math.max(1, Math.ceil(text.length * ratio));
  return text.slice(0, count);
}

// Deterministic pseudo-random helper for MW4 waveform & VHS glitch canvas
function hash01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

type AudioState = 'standby' | 'armed' | 'playing' | 'muted';
type GlitchStage = 'idle' | 'burst1' | 'gap1' | 'tear' | 'homeHeavy' | 'cleanGap' | 'aftershock' | 'done';

export function TacticalPreloader() {
  const [activeTrack, setActiveTrack] = useState<RadioTrackConfig | null>(null);
  const [visible, setVisible] = useState(true);
  const [glitchStage, setGlitchStage] = useState<GlitchStage>('idle');
  const [progress, setProgress] = useState(0);
  const [audioState, setAudioState] = useState<AudioState>('standby');
  const [audioLocalSec, setAudioLocalSec] = useState(-1);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const glitchAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glitchCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTrackRef = useRef<RadioTrackConfig | null>(null);
  const audioStateRef = useRef<AudioState>('standby');
  const glitchStageRef = useRef<GlitchStage>('idle');
  const masterStartRef = useRef<number>(0);
  const timelineRef = useRef<number>(0);
  const trackTriggeredRef = useRef(false);
  const completionQueuedRef = useRef(false);
  const exitStartedRef = useRef(false);
  const glitchPrimedRef = useRef(false);
  const timeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!evaluateTacticalPreloaderForLoad()) {
      setVisible(false);
      if (!window.location.pathname.startsWith('/client-agreement')) {
        window.dispatchEvent(new CustomEvent('andm-route-transition-fallback'));
      }
      return;
    }
    const picked = selectTrackForPageLoad();
    activeTrackRef.current = picked;
    setActiveTrack(picked);
  }, []);

  useEffect(() => {
    audioStateRef.current = audioState;
  }, [audioState]);

  useEffect(() => {
    glitchStageRef.current = glitchStage;
  }, [glitchStage]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  // Lock page scroll while loading screen covers the page; unlock right when Home reveals (390ms)
  useEffect(() => {
    const lockScroll =
      visible &&
      (glitchStage === 'idle' || glitchStage === 'burst1' || glitchStage === 'gap1' || glitchStage === 'tear');

    if (lockScroll) {
      document.body.style.overflow = 'hidden';
      document.documentElement.dataset.preloaderActive = 'true';
      window.dispatchEvent(new CustomEvent('andm-preloader-active'));
    } else {
      document.body.style.overflow = '';
      if (document.documentElement.dataset.preloaderActive) {
        delete document.documentElement.dataset.preloaderActive;
        window.dispatchEvent(new CustomEvent('andm-preloader-revealed'));
      }
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [visible, glitchStage]);

  // Signal full preloader completion (after glitch exit & SFX finish) for post-loading modals
  useEffect(() => {
    const busy = visible && glitchStage !== 'done';
    if (busy) {
      document.documentElement.dataset.preloaderBusy = 'true';
    } else if (document.documentElement.dataset.preloaderBusy) {
      delete document.documentElement.dataset.preloaderBusy;
      window.dispatchEvent(new CustomEvent('andm-preloader-done'));
    }
  }, [visible, glitchStage]);

  // Global cleanup on unmount
  useEffect(() => {
    return () => {
      for (const id of timeoutsRef.current) window.clearTimeout(id);
      timeoutsRef.current = [];
      delete document.documentElement.dataset.glitchTransition;
      if (document.documentElement.dataset.preloaderActive) {
        delete document.documentElement.dataset.preloaderActive;
        window.dispatchEvent(new CustomEvent('andm-preloader-revealed'));
      }
      if (document.documentElement.dataset.preloaderBusy) {
        delete document.documentElement.dataset.preloaderBusy;
        window.dispatchEvent(new CustomEvent('andm-preloader-done'));
      }
      document.body.style.overflow = '';
    };
  }, []);

  // Silently prime glitch SFX element during the user's earlier gesture so autoplay never blocks it
  const primeGlitchAudio = useCallback(() => {
    const gAudio = glitchAudioRef.current;
    if (!gAudio || glitchPrimedRef.current || exitStartedRef.current) return;
    glitchPrimedRef.current = true;
    try {
      gAudio.muted = true;
      gAudio.currentTime = 0.18;
      const p = gAudio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (!exitStartedRef.current) {
            gAudio.pause();
            gAudio.currentTime = 0.18;
            gAudio.muted = false;
          }
        }).catch(() => {
          glitchPrimedRef.current = false;
        });
      }
    } catch {
      glitchPrimedRef.current = false;
    }
  }, []);

  // Choreographed VHS Glitch Cut Transition synced directly to /audio/transition-glitch.mp3
  // SFX bursts (offset +0.18s past lead-in silence):
  //   Burst 1: 0ms-120ms   | Burst 2: 200ms-700ms (tear loading -> Home RGB split)
  //   Clean Gap: 700ms-1380ms | Burst 3 aftershock: 1380ms-1880ms | Done: 2050ms
  const triggerGlitchExit = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setProgress(100);

    // Stop radio chatter immediately
    const radioEl = audioRef.current;
    if (radioEl && !radioEl.paused) {
      radioEl.pause();
    }

    // Play uploaded glitch SFX starting right on Burst 1 (0.18s)
    const gAudio = glitchAudioRef.current;
    if (gAudio) {
      try {
        gAudio.muted = false;
        gAudio.volume = 0.96;
        gAudio.currentTime = 0.18;
        void gAudio.play().catch(() => {});
      } catch {
        // Ignore playback errors when un-gestured
      }
    }

    // t = 0ms: Burst 1 — sharp horizontal shear snap on loading screen
    setGlitchStage('burst1');

    // t = 120ms: brief crisp pause before main tear
    scheduleTimeout(() => {
      setGlitchStage('gap1');
    }, 120);

    // t = 200ms: Burst 2a — violent loading-screen tear + VHS tracking streak bars
    scheduleTimeout(() => {
      setGlitchStage('tear');
    }, 200);

    // t = 390ms: Burst 2b — loading screen gone, live Home Page exposed with intense RGB aberration split
    scheduleTimeout(() => {
      setGlitchStage('homeHeavy');
      document.documentElement.dataset.glitchTransition = 'heavy';
    }, 390);

    // t = 570ms: RGB aberration tightens as Burst 2 settles
    scheduleTimeout(() => {
      document.documentElement.dataset.glitchTransition = 'aftershock';
    }, 570);

    // t = 700ms: Clean gap between Burst 2 & Burst 3
    scheduleTimeout(() => {
      setGlitchStage('cleanGap');
      delete document.documentElement.dataset.glitchTransition;
    }, 700);

    // t = 1380ms: Burst 3 — crisp RGB chromatic aftershock + horizontal scan-tear flash
    scheduleTimeout(() => {
      setGlitchStage('aftershock');
      document.documentElement.dataset.glitchTransition = 'aftershock';
    }, 1380);

    // t = 1880ms: Lock 100% clean
    scheduleTimeout(() => {
      delete document.documentElement.dataset.glitchTransition;
      setGlitchStage('done');
    }, 1880);

    // t = 2060ms: Unmount cleanly
    scheduleTimeout(() => {
      setVisible(false);
      if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
        void audioCtxRef.current.suspend();
      }
    }, 2060);
  }, [scheduleTimeout]);

  const ensureAudioAnalyser = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return null;

    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxCtor) return null;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtxCtor();
    }
    const ctx = audioCtxRef.current;

    if (!analyserRef.current) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.62;
      analyser.minDecibels = -84;
      analyser.maxDecibels = -18;
      analyserRef.current = analyser;
    }

    if (!sourceConnectedRef.current) {
      try {
        const src = ctx.createMediaElementSource(audioEl);
        src.connect(analyserRef.current);
        analyserRef.current.connect(ctx.destination);
        sourceConnectedRef.current = true;
      } catch {
        // Already connected
      }
    }
    return ctx;
  }, []);

  const startOrArmAudio = useCallback(
    async (fromUserGesture = false) => {
      const track = activeTrackRef.current;
      const audioEl = audioRef.current;
      if (!track || !audioEl || exitStartedRef.current) return;

      const ctx = ensureAudioAnalyser();
      if (ctx && ctx.state === 'suspended') {
        try {
          if (fromUserGesture) {
            await ctx.resume();
          } else {
            await Promise.race([
              ctx.resume(),
              new Promise<void>((resolve) => window.setTimeout(resolve, 80)),
            ]);
          }
        } catch {
          // Stay in standby until user gesture
        }
      }

      if (!fromUserGesture && ctx && ctx.state !== 'running') {
        setAudioState('standby');
        return;
      }

      const localTime = timelineRef.current - track.triggerAtSec;

      // Case A: Before scheduled trigger time (short Soldier clips wait until track.triggerAtSec)
      if (localTime < 0) {
        try {
          audioEl.muted = false;
          audioEl.volume = 0;
          audioEl.currentTime = 0;
          await audioEl.play();
          if (!exitStartedRef.current) {
            const latestLocal = timelineRef.current - track.triggerAtSec;
            if (latestLocal < 0) {
              audioEl.pause();
              audioEl.currentTime = 0;
              audioEl.volume = 0.92;
              setAudioState('armed');
            } else {
              audioEl.volume = 0.92;
              trackTriggeredRef.current = true;
              setAudioState('playing');
            }
            primeGlitchAudio();
          }
        } catch {
          audioEl.volume = 0.92;
          setAudioState('standby');
        }
        return;
      }

      // Case B: Inside active track window
      if (localTime < track.durationSec - 0.12) {
        try {
          audioEl.muted = false;
          audioEl.volume = 0.92;
          audioEl.currentTime = Math.max(0, localTime);
          await audioEl.play();
          trackTriggeredRef.current = true;
          setAudioState('playing');
          primeGlitchAudio();
        } catch {
          setAudioState('standby');
        }
        return;
      }

      // Case C: Track audio already finished while durationSec + 2s ring completes; arm glitch SFX
      primeGlitchAudio();
      setAudioState('armed');
    },
    [ensureAudioAnalyser, primeGlitchAudio]
  );

  // Start track initialization once per-refresh track is chosen; ring duration = durationSec + 2s
  useEffect(() => {
    if (!activeTrack) return;

    masterStartRef.current = performance.now();
    timelineRef.current = 0;
    trackTriggeredRef.current = false;
    completionQueuedRef.current = false;

    const audioEl = audioRef.current;
    if (!audioEl) return;

    audioEl.load();
    void startOrArmAudio(false);

    const onEnded = () => {
      setAudioState((prev) => (prev === 'playing' ? 'armed' : prev));
    };
    audioEl.addEventListener('ended', onEnded);
    return () => {
      audioEl.pause();
      audioEl.removeEventListener('ended', onEnded);
    };
  }, [activeTrack, startOrArmAudio]);

  // Waveform Loop: MW4 Cutscene #FBBD99 Horizontal Waveform + Per-Track (durationSec + 2s) Ring 0%->100%
  useEffect(() => {
    if (!visible || !activeTrack) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const perf = initPerformanceBootstrap();
    const activeColumns = perf.tier === 'lite' ? 56 : WAVE_COLUMNS;
    const minFrameMs = perf.targetFps < 60 ? Math.floor(1000 / perf.targetFps) : 0;

    if (masterStartRef.current === 0) {
      masterStartRef.current = performance.now();
    }

    // Build reusable 1x256 vertical gradient sprites once to avoid per-frame gradient allocations
    const smearSprite = document.createElement('canvas');
    smearSprite.width = 1;
    smearSprite.height = 256;
    const smearSpriteCtx = smearSprite.getContext('2d');
    if (smearSpriteCtx) {
      const sg = smearSpriteCtx.createLinearGradient(0, 0, 0, 256);
      sg.addColorStop(0, 'rgba(251, 189, 153, 0)');
      sg.addColorStop(0.32, 'rgba(251, 189, 153, 0.52)');
      sg.addColorStop(0.58, 'rgba(251, 189, 153, 1)');
      sg.addColorStop(0.84, 'rgba(251, 189, 153, 0.38)');
      sg.addColorStop(1, 'rgba(251, 189, 153, 0)');
      smearSpriteCtx.fillStyle = sg;
      smearSpriteCtx.fillRect(0, 0, 1, 256);
    }

    const coreSprite = document.createElement('canvas');
    coreSprite.width = 1;
    coreSprite.height = 256;
    const coreSpriteCtx = coreSprite.getContext('2d');
    if (coreSpriteCtx) {
      const cg = coreSpriteCtx.createLinearGradient(0, 0, 0, 256);
      cg.addColorStop(0, 'rgba(251, 189, 153, 0.04)');
      cg.addColorStop(0.42, 'rgba(251, 189, 153, 0.88)');
      cg.addColorStop(0.56, 'rgba(255, 240, 229, 1)');
      cg.addColorStop(0.76, 'rgba(251, 189, 153, 0.48)');
      cg.addColorStop(1, 'rgba(251, 189, 153, 0)');
      coreSpriteCtx.fillStyle = cg;
      coreSpriteCtx.fillRect(0, 0, 1, 256);
    }

    let rafId = 0;
    const colHeights = new Float32Array(activeColumns);
    const colSmears = new Float32Array(activeColumns);
    const freqData = new Uint8Array(1024);
    let lastNow = performance.now();
    let lastDrawNow = 0;
    let lastReactSync = 0;
    let cachedHorizonGlow: CanvasGradient | null = null;
    let cachedLineGrad: CanvasGradient | null = null;

    const colSeeds = new Float32Array(activeColumns);
    const colWidthFactor = new Float32Array(activeColumns);
    for (let i = 0; i < activeColumns; i++) {
      colSeeds[i] = 0.62 + hash01(i * 3.17) * 0.72;
      colWidthFactor[i] = 0.45 + hash01(i * 7.41) * 0.85;
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cw = Math.max(1, rect.width);
      const baseY = Math.max(1, rect.height) * 0.56;
      cachedHorizonGlow = ctx.createRadialGradient(
        cw * 0.5,
        baseY,
        12,
        cw * 0.5,
        baseY,
        Math.max(16, cw * 0.54)
      );
      cachedHorizonGlow.addColorStop(0, 'rgba(251, 189, 153, 1)');
      cachedHorizonGlow.addColorStop(0.55, 'rgba(251, 189, 153, 0.38)');
      cachedHorizonGlow.addColorStop(1, 'rgba(251, 189, 153, 0)');

      cachedLineGrad = ctx.createLinearGradient(0, 0, cw, 0);
      cachedLineGrad.addColorStop(0, 'rgba(251, 189, 153, 0)');
      cachedLineGrad.addColorStop(0.18, 'rgba(251, 189, 153, 0.65)');
      cachedLineGrad.addColorStop(0.5, 'rgba(255, 240, 228, 1)');
      cachedLineGrad.addColorStop(0.82, 'rgba(251, 189, 153, 0.65)');
      cachedLineGrad.addColorStop(1, 'rgba(251, 189, 153, 0)');
    };
    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (now: number) => {
      rafId = requestAnimationFrame(drawFrame);
      if (document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;

      const audioEl = audioRef.current;
      const analyser = analyserRef.current;
      const isLivePlaying =
        audioStateRef.current === 'playing' &&
        audioEl !== null &&
        !audioEl.paused &&
        !audioEl.ended;

      let elapsedSec = timelineRef.current;
      if (!exitStartedRef.current) {
        elapsedSec = Math.min(activeTrack.loadingDurationSec, (now - masterStartRef.current) / 1000);
        timelineRef.current = elapsedSec;

        if (elapsedSec >= activeTrack.loadingDurationSec && !completionQueuedRef.current) {
          completionQueuedRef.current = true;
          setProgress(100);
          setAudioLocalSec(activeTrack.loadingDurationSec - activeTrack.triggerAtSec);
          scheduleTimeout(() => {
            triggerGlitchExit();
          }, 160);
        }

        // Fire short-clip playback cleanly when master clock crosses track trigger threshold
        if (!trackTriggeredRef.current && elapsedSec >= activeTrack.triggerAtSec) {
          trackTriggeredRef.current = true;
          if (audioStateRef.current === 'armed' && audioEl) {
            if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
              void audioCtxRef.current.resume().catch(() => {});
            }
            try {
              audioEl.muted = false;
              audioEl.volume = 0.92;
              audioEl.currentTime = Math.max(0, elapsedSec - activeTrack.triggerAtSec);
              void audioEl
                .play()
                .then(() => {
                  if (!exitStartedRef.current) {
                    setAudioState('playing');
                  }
                })
                .catch(() => {
                  if (!exitStartedRef.current) {
                    setAudioState('standby');
                  }
                });
            } catch {
              setAudioState('standby');
            }
          }
        }
      }

      const localAudioTime =
        isLivePlaying && audioEl ? audioEl.currentTime : elapsedSec - activeTrack.triggerAtSec;

      if (!exitStartedRef.current && now - lastReactSync > 35) {
        lastReactSync = now;
        setAudioLocalSec(localAudioTime);
        setProgress(Math.min(100, (elapsedSec / activeTrack.loadingDurationSec) * 100));
      }

      // Pause expensive waveform draw once preloader shell hides
      if (
        glitchStageRef.current === 'homeHeavy' ||
        glitchStageRef.current === 'cleanGap' ||
        glitchStageRef.current === 'aftershock' ||
        glitchStageRef.current === 'done'
      ) {
        return;
      }

      if (minFrameMs > 0 && now - lastDrawNow < minFrameMs) {
        return;
      }
      lastDrawNow = now;

      const bands = new Float32Array(14);
      let overallEnergy = 0;
      const inAudioWindow = localAudioTime >= 0 && localAudioTime < activeTrack.durationSec;

      if (isLivePlaying && analyser && audioCtxRef.current && inAudioWindow) {
        analyser.getByteFrequencyData(freqData);
        const nyquist = audioCtxRef.current.sampleRate / 2;
        const binHz = nyquist / freqData.length;
        const boosts = [1.35, 1.2, 1.08, 1.02, 1.0, 1.0, 1.05, 1.12, 1.22, 1.34, 1.48, 1.66, 1.9, 2.2];

        for (let b = 0; b < 14; b++) {
          const centerHz = RADIO_BAND_FREQS[b];
          const prevHz = b === 0 ? centerHz * 0.78 : (RADIO_BAND_FREQS[b - 1] + centerHz) * 0.5;
          const nextHz = b === 13 ? centerHz * 1.24 : (centerHz + RADIO_BAND_FREQS[b + 1]) * 0.5;
          const sBin = Math.max(1, Math.floor(prevHz / binHz));
          const eBin = Math.min(freqData.length - 1, Math.max(sBin, Math.ceil(nextHz / binHz)));
          let sum = 0;
          let pk = 0;
          for (let k = sBin; k <= eBin; k++) {
            const v = freqData[k] / 255;
            sum += v;
            if (v > pk) pk = v;
          }
          const avg = sum / (eBin - sBin + 1);
          bands[b] = Math.min(1, Math.pow(Math.max(0, (avg * 0.55 + pk * 0.45) * boosts[b]), 1.05));
          overallEnergy += bands[b];
        }
        overallEnergy /= 14;
      } else if (inAudioWindow && activeTrack.frames.length > 0) {
        const fPos = Math.min(activeTrack.durationSec - 0.01, localAudioTime) * RADIO_SPECTRUM_FPS;
        const i0 = Math.max(0, Math.min(activeTrack.frames.length - 1, Math.floor(fPos)));
        const i1 = Math.min(activeTrack.frames.length - 1, i0 + 1);
        const frac = fPos - i0;
        const r0 = activeTrack.frames[i0];
        const r1 = activeTrack.frames[i1];
        for (let b = 0; b < 14; b++) {
          bands[b] = (r0[b] * (1 - frac) + r1[b] * frac) / 255;
          overallEnergy += bands[b];
        }
        overallEnergy /= 14;
      } else {
        // Living ambient encrypted carrier shimmer before delayed trigger or after track audio ends
        const shimmerSec = now * 0.001;
        for (let b = 0; b < 14; b++) {
          const wave =
            0.085 + 0.055 * Math.sin(shimmerSec * 2.1 + b * 0.65) + 0.04 * Math.cos(shimmerSec * 3.7 - b * 0.42);
          const blip = hash01(Math.floor(shimmerSec * 6) * 31 + b * 7) > 0.92 ? 0.08 : 0;
          bands[b] = Math.min(0.26, Math.max(0.03, wave + blip));
          overallEnergy += bands[b];
        }
        overallEnergy /= 14;
      }

      const tSec = now * 0.001;
      for (let i = 0; i < activeColumns; i++) {
        const u = i / (activeColumns - 1);
        const mirrorPos = Math.abs(u * 2 - 1);
        const bandF = ((mirrorPos * 10.5 + u * 5.2 + Math.sin(tSec * 0.8 + i * 0.15) * 0.6) % 13 + 13) % 13;
        const b0 = Math.floor(bandF);
        const b1 = Math.min(13, b0 + 1);
        const bf = bandF - b0;
        const bandVal = bands[b0] * (1 - bf) + bands[b1] * bf;

        const cluster =
          0.62 +
          0.38 * Math.sin(u * Math.PI * 3.2 - 0.4) * Math.sin(u * Math.PI * 3.2 - 0.4) +
          0.22 * Math.cos(u * Math.PI * 7.5 + tSec * 1.4);

        const glitchSpike =
          overallEnergy > 0.28 && hash01(Math.floor(tSec * 18) * 19 + i) > 0.93 ? 0.34 : 0;

        const target = Math.min(1, Math.max(0.03, bandVal * colSeeds[i] * cluster + glitchSpike));

        if (target > colHeights[i]) {
          colHeights[i] += (target - colHeights[i]) * Math.min(1, dt * 24);
        } else {
          colHeights[i] += (target - colHeights[i]) * Math.min(1, dt * 9.5);
        }

        if (colHeights[i] > colSmears[i]) {
          colSmears[i] = colHeights[i];
        } else {
          colSmears[i] += (colHeights[i] - colSmears[i]) * Math.min(1, dt * 3.6);
        }
      }

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const baselineY = h * 0.56;
      const maxUp = h * 0.48;
      const maxDown = h * 0.38;
      const colStep = w / activeColumns;

      const glowStrength = Math.min(0.24, 0.05 + overallEnergy * 0.22);
      if (cachedHorizonGlow) {
        ctx.save();
        ctx.globalAlpha = glowStrength;
        ctx.fillStyle = cachedHorizonGlow;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < activeColumns; i++) {
        const x = i * colStep;
        const val = colHeights[i];
        const smear = colSmears[i];
        const barW = Math.max(1.5, colStep * colWidthFactor[i]);

        const upH = val * maxUp;
        const smearUpH = smear * maxUp * 1.14;
        const downH = val * maxDown * (0.55 + hash01(i * 11.3) * 0.55);

        if (smearUpH > 4) {
          ctx.globalAlpha = Math.min(1, 0.24 + val * 0.42);
          ctx.drawImage(smearSprite, x, baselineY - smearUpH, barW + 2.5, smearUpH + downH);
        }

        const slitCount = val > 0.45 ? 3 : 2;
        ctx.globalAlpha = Math.min(1, 0.35 + val * 0.55);
        for (let s = 0; s < slitCount; s++) {
          const sx = x + (s / slitCount) * barW;
          const sw = Math.max(1, barW * 0.24);
          const segUp = upH * (0.62 + hash01(i * 5.7 + s * 13.1) * 0.48);
          const segDown = downH * (0.45 + hash01(i * 9.3 + s * 4.7) * 0.65);

          ctx.drawImage(coreSprite, sx, baselineY - segUp, sw, segUp + segDown);
        }

        if (val > 0.32) {
          const tickY = baselineY - upH * (0.28 + hash01(i * 2.9 + Math.floor(tSec * 12)) * 0.55);
          ctx.globalAlpha = 1;
          ctx.fillStyle = `rgba(255, 236, 222, ${(0.22 + val * 0.52).toFixed(3)})`;
          ctx.fillRect(x - 1, tickY, barW + 4, 1.6);
        }
      }

      ctx.globalAlpha = 1;
      const glitchTick = Math.floor(tSec * 10);
      const blockCount = overallEnergy > 0.16 ? 11 : 4;
      for (let g = 0; g < blockCount; g++) {
        const seed = glitchTick * 37 + g * 13.7;
        const bx = hash01(seed) * w * 0.88 + w * 0.04;
        const bw = 22 + hash01(seed + 1) * 95;
        const bh = 18 + hash01(seed + 2) * (58 + overallEnergy * 85);
        const by = baselineY - bh * (0.35 + hash01(seed + 3) * 0.65);
        const alpha = (0.045 + overallEnergy * 0.12) * (0.5 + hash01(seed + 4) * 0.5);

        ctx.fillStyle = `rgba(251, 189, 153, ${alpha.toFixed(3)})`;
        ctx.fillRect(bx, by, bw, bh);

        if (g % 2 === 0) {
          ctx.strokeStyle = `rgba(251, 189, 153, ${(alpha * 1.9).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.strokeRect(bx - 4, by - 4, bw + 8, bh + 8);
        }
      }

      const streakAlpha = Math.min(1, 0.12 + overallEnergy * 0.34);
      if (cachedLineGrad) {
        ctx.globalAlpha = streakAlpha;
        ctx.fillStyle = cachedLineGrad;
        ctx.fillRect(0, baselineY - 0.5, w, 1.2);
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visible, activeTrack, triggerGlitchExit, scheduleTimeout]);

  // On-Demand Loop 2: Full-Screen VHS Glitch Tear & Tracking Bars Canvas (only spins during active burst stages)
  useEffect(() => {
    const gCanvas = glitchCanvasRef.current;
    if (!visible || !gCanvas) return;
    const ctx = gCanvas.getContext('2d');
    if (!ctx) return;

    const isGlitchBurst =
      glitchStage === 'burst1' ||
      glitchStage === 'tear' ||
      glitchStage === 'homeHeavy' ||
      glitchStage === 'aftershock';

    if (!isGlitchBurst) {
      ctx.clearRect(0, 0, gCanvas.width, gCanvas.height);
      return;
    }

    const perf = initPerformanceBootstrap();
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
      gCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      gCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTick = -1;
    const drawGlitchOverlay = (now: number) => {
      rafId = requestAnimationFrame(drawGlitchOverlay);
      if (document.hidden) return;
      const tick = Math.floor(now / 32); // crisp 30Hz VHS step jitter
      if (tick === lastTick) return;
      lastTick = tick;

      const stage = glitchStageRef.current;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (stage !== 'burst1' && stage !== 'tear' && stage !== 'homeHeavy' && stage !== 'aftershock') {
        return;
      }

      // 1. Violent VHS Horizontal Tracking Bars & Static Stripes (matches t_2869.png)
      if (stage === 'tear') {
        const bandCount = 14;
        for (let i = 0; i < bandCount; i++) {
          const seed = tick * 41 + i * 7.3;
          const y = hash01(seed) * h;
          const bh = 6 + hash01(seed + 1) * 52;
          const rType = hash01(seed + 2);

          if (rType < 0.34) {
            ctx.fillStyle = `rgba(225, 228, 232, ${(0.22 + hash01(seed + 3) * 0.45).toFixed(2)})`;
          } else if (rType < 0.56) {
            ctx.fillStyle = `rgba(18, 20, 24, ${(0.58 + hash01(seed + 3) * 0.32).toFixed(2)})`;
          } else if (rType < 0.78) {
            ctx.fillStyle = `rgba(56, 189, 248, ${(0.22 + hash01(seed + 3) * 0.38).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(74, 222, 128, ${(0.18 + hash01(seed + 3) * 0.32).toFixed(2)})`;
          }
          ctx.fillRect(0, y, w, bh);

          // Fine horizontal tracking streak filament inside bar
          ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
          ctx.fillRect(0, y + bh * 0.42, w, 1.5);
        }

        // Top & bottom vertical combed static fringes (exact look in t_2869.png)
        const colStep = 8;
        for (let x = 0; x < w; x += colStep) {
          const s = tick * 19 + x * 0.37;
          if (hash01(s) > 0.38) {
            const topH = 22 + hash01(s + 1) * 62;
            const botH = 18 + hash01(s + 2) * 52;
            const alpha = (0.14 + hash01(s + 3) * 0.36).toFixed(2);
            ctx.fillStyle = hash01(s + 4) > 0.25 ? `rgba(210, 214, 220, ${alpha})` : `rgba(251, 189, 153, ${alpha})`;
            ctx.fillRect(x, 0, 3, topH);
            ctx.fillRect(x, h - botH, 3, botH);
          }
        }
      }

      // 2. Crisp Horizontal Slice Tear Bars + RGB Fringe Lines (burst1, homeHeavy, aftershock)
      const sliceCount = stage === 'homeHeavy' ? 9 : stage === 'tear' ? 12 : 6;
      for (let i = 0; i < sliceCount; i++) {
        const seed = tick * 53 + i * 11.9;
        const y = hash01(seed) * h;
        const bh = 2 + hash01(seed + 1) * (stage === 'homeHeavy' ? 22 : 14);
        const bx = hash01(seed + 2) * w * 0.35;
        const bw = w * (0.45 + hash01(seed + 3) * 0.55);
        const shift = (hash01(seed + 4) - 0.5) * 28;

        ctx.fillStyle = `rgba(255, 45, 75, ${(stage === 'homeHeavy' ? 0.22 : 0.14).toFixed(2)})`;
        ctx.fillRect(bx + shift - 6, y, bw, bh);

        ctx.fillStyle = `rgba(34, 211, 238, ${(stage === 'homeHeavy' ? 0.22 : 0.14).toFixed(2)})`;
        ctx.fillRect(bx + shift + 6, y + 1, bw, bh);

        ctx.fillStyle = `rgba(255, 255, 255, ${(stage === 'homeHeavy' ? 0.35 : 0.2).toFixed(2)})`;
        ctx.fillRect(0, y, w, 1.2);
      }

      // 3. Subtle CRT Horizontal Scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      for (let y = (tick % 2) * 3; y < h; y += 6) {
        ctx.fillRect(0, y, w, 1.5);
      }
    };

    rafId = requestAnimationFrame(drawGlitchOverlay);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visible, glitchStage]);

  const handleBackdropClick = useCallback(() => {
    if (exitStartedRef.current) return;
    primeGlitchAudio();
    if (audioStateRef.current === 'standby') {
      void startOrArmAudio(true);
    }
  }, [startOrArmAudio, primeGlitchAudio]);

  const handleToggleAudio = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const audioEl = audioRef.current;
      if (!audioEl || exitStartedRef.current) return;
      primeGlitchAudio();

      if (audioState === 'playing' || audioState === 'armed') {
        if (!audioEl.paused) {
          audioEl.pause();
        }
        setAudioState('muted');
      } else {
        void startOrArmAudio(true);
      }
    },
    [audioState, startOrArmAudio, primeGlitchAudio]
  );

  const handleSkip = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      primeGlitchAudio();
      triggerGlitchExit();
    },
    [triggerGlitchExit, primeGlitchAudio]
  );

  const subtitleState = useMemo(() => {
    if (!activeTrack) {
      return {
        ghostDisplay: '',
        soldierDisplay: '',
        ghostVisible: false,
        soldierVisible: false,
        isGhostSpeaking: false,
        isSoldierSpeaking: false,
      };
    }

    const t = audioLocalSec;
    const ghostCues = activeTrack.cues.filter((c) => c.speaker === 'ghost');
    const soldierCues = activeTrack.cues.filter((c) => c.speaker === 'soldier');

    let activeGhost: SubtitleCue | null = null;
    for (const cue of ghostCues) {
      if (t >= cue.start) {
        activeGhost = cue;
      }
    }

    let activeSoldier: SubtitleCue | null = null;
    for (const cue of soldierCues) {
      if (t >= cue.start) {
        activeSoldier = cue;
      }
    }

    const isGhostSpeaking = activeGhost !== null && t >= activeGhost.start && t <= activeGhost.end;
    const isSoldierSpeaking = activeSoldier !== null && t >= activeSoldier.start && t <= activeSoldier.end;

    const ghostDisplay = activeGhost
      ? getRevealText(activeGhost.text, t, activeGhost.start, activeGhost.end)
      : '';
    const soldierDisplay = activeSoldier
      ? getRevealText(activeSoldier.text, t, activeSoldier.start, activeSoldier.end)
      : '';

    return {
      ghostDisplay,
      soldierDisplay,
      ghostVisible: activeGhost !== null,
      soldierVisible: activeSoldier !== null,
      isGhostSpeaking,
      isSoldierSpeaking,
    };
  }, [activeTrack, audioLocalSec]);

  if (!visible) return null;

  const isPassThrough =
    glitchStage === 'homeHeavy' ||
    glitchStage === 'cleanGap' ||
    glitchStage === 'aftershock' ||
    glitchStage === 'done';

  const shellClass = [
    styles.preloaderShell,
    glitchStage === 'burst1' ? styles.preloaderGlitchPre : '',
    glitchStage === 'tear' ? styles.preloaderGlitchTear : '',
    isPassThrough ? styles.preloaderHidden : '',
  ]
    .filter(Boolean)
    .join(' ');

  const clampedPct = Math.min(100, Math.max(0, Math.round(progress)));
  const dashOffset = RING_CIRCUMFERENCE * (1 - Math.min(100, Math.max(0, progress)) / 100);

  return (
    <div
      className={`${styles.overlay} ${isPassThrough ? styles.overlayPassThrough : ''}`}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal={!isPassThrough}
      aria-label="ANDM Tactical Audio Loading Screen"
    >
      {/* Hidden SVG RGB Chromatic Aberration Filters for Live Page Glitch Split */}
      <svg className={styles.hiddenSvgDefs} aria-hidden="true">
        <defs>
          <filter id="andm-glitch-rgb-heavy" x="-5%" y="-5%" width="110%" height="110%">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="redCh"
            />
            <feOffset in="redCh" dx="-7" dy="0" result="redShift" />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="greenCh"
            />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="blueCh"
            />
            <feOffset in="blueCh" dx="7" dy="0" result="blueShift" />
            <feBlend in="redShift" in2="greenCh" mode="screen" result="rg" />
            <feBlend in="rg" in2="blueShift" mode="screen" />
          </filter>

          <filter id="andm-glitch-rgb-light" x="-4%" y="-4%" width="108%" height="108%">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="redCh"
            />
            <feOffset in="redCh" dx="-4" dy="0" result="redShift" />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="greenCh"
            />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="blueCh"
            />
            <feOffset in="blueCh" dx="4" dy="0" result="blueShift" />
            <feBlend in="redShift" in2="greenCh" mode="screen" result="rg" />
            <feBlend in="rg" in2="blueShift" mode="screen" />
          </filter>
        </defs>
      </svg>

      <audio ref={audioRef} src={activeTrack?.src} preload="auto" crossOrigin="anonymous" />
      <audio ref={glitchAudioRef} src={GLITCH_SFX_SRC} preload="auto" crossOrigin="anonymous" />

      {/* Main Loading Screen Visual Layer (slices & tears off on Burst 2a) */}
      <div className={shellClass}>
        <div className={styles.backdropLayer} aria-hidden="true" />

        {/* World Map Silhouette Background */}
        <div className={styles.worldMapLayer} aria-hidden="true">
          <img
            src={assetUrl('/maps/world-map-preloader.png')}
            alt=""
            className={styles.worldMapImg}
            draggable={false}
          />
        </div>

        {/* Full-Width Horizontal MW4 Cutscene Audio Waveform (#FBBD99) */}
        <div className={styles.waveformStage} aria-hidden="true">
          <canvas ref={canvasRef} className={styles.waveformCanvas} />
        </div>

        <div className={styles.vignette} aria-hidden="true" />

        {/* Minimal Top-Right Audio / Skip Controls */}
        <div className={styles.topControls}>
          <button
            type="button"
            className={`${styles.hudPillBtn} ${audioState === 'standby' ? styles.hudPillPulse : ''}`}
            onClick={handleToggleAudio}
          >
            {audioState === 'playing' || audioState === 'armed' ? (
              <>
                <span className={`${styles.statusDot} ${styles.statusDotLive}`} />
                <span>COMMS ON</span>
              </>
            ) : audioState === 'standby' ? (
              <>
                <span className={styles.statusDot} />
                <span>TAP FOR AUDIO</span>
              </>
            ) : (
              <span>AUDIO OFF</span>
            )}
          </button>

          <button type="button" className={styles.hudPillBtn} onClick={handleSkip}>
            SKIP
          </button>
        </div>

        {/* Main Centered Composition (Image 1) */}
        <div className={styles.centerColumn}>
          <div className={styles.ringStage}>
            <svg className={styles.ringSvg} viewBox="0 0 360 360" aria-hidden="true">
              <circle cx="180" cy="180" r={RING_RADIUS} className={styles.ringTrack} />
              <circle
                cx="180"
                cy="180"
                r={RING_RADIUS}
                className={styles.ringProgress}
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                transform="rotate(90 180 180)"
              />
            </svg>

            <div className={styles.logoCenterWrap}>
              <svg
                className={styles.logoSvg}
                viewBox="-8 -8 272 189"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="ANDM"
              >
                <path
                  d="M119.142 1C115.795 1 112.671 2.67408 110.817 5.46027L10.3402 156.46C5.91786 163.106 10.6826 172 18.6656 172H79.3933C82.7184 172 85.8261 170.347 87.6849 167.59L189.489 16.5902C193.967 9.9482 189.208 1 181.198 1H119.142Z"
                  className={styles.logoPathPrimary}
                  strokeLinejoin="round"
                />
                <path
                  d="M111 171.777C150.247 113.589 211.5 22.7773 211.5 22.7773C220 14.2783 227.5 22.7773 227.5 22.7773C241.5 34.7783 245.802 43.4681 251 59.7774C251 59.7774 256 79.7774 254.5 95.7774C254.5 95.7774 253.5 116 241 132.777C241 132.777 232 146 219 155.777C219 155.777 201.5 168 182 170.777C182 170.777 174 171.777 170 171.777C170 171.777 109 172 111 171.777Z"
                  className={styles.logoPathSecondary}
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className={styles.percentReadout} aria-live="polite" translate="no">
              {clampedPct}%
            </div>
          </div>

          {/* Dual-Operator Tactical Radio Subtitles */}
          <div className={styles.subtitleStack} aria-live="polite">
            <div
              className={`${styles.subRowGhost} ${
                !subtitleState.ghostVisible
                  ? styles.subRowHidden
                  : subtitleState.isSoldierSpeaking
                  ? styles.subRowDimmed
                  : styles.subRowActive
              }`}
            >
              <span className={`${styles.subTag} ${styles.subTagGhost}`}>Ghost</span>
              <span className={styles.subText}>
                {subtitleState.ghostDisplay}
                {subtitleState.isGhostSpeaking && <span className={styles.subCursor} aria-hidden="true" />}
              </span>
            </div>

            <div
              className={`${styles.subRowSoldier} ${
                !subtitleState.soldierVisible
                  ? styles.subRowHidden
                  : subtitleState.isGhostSpeaking
                  ? styles.subRowDimmed
                  : styles.subRowActive
              }`}
            >
              <span className={styles.subText}>
                {subtitleState.soldierDisplay}
                {subtitleState.isSoldierSpeaking && <span className={styles.subCursor} aria-hidden="true" />}
              </span>
              <span className={`${styles.subTag} ${styles.subTagSoldier}`}>Soldier</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen VHS Tracking Bars & Horizontal Tear Streaks Canvas */}
      <canvas ref={glitchCanvasRef} className={styles.glitchCanvasOverlay} aria-hidden="true" />
    </div>
  );
}
