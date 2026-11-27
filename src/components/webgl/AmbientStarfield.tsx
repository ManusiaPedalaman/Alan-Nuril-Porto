'use client';

import React, { useEffect, useRef } from 'react';
import {
  initPerformanceBootstrap,
  isPageActivityAllowed,
  subscribePageActivity,
} from '@/lib/performance';

interface StarDot {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  speed: number;
  phase: number;
}

/**
 * Subtle ambient star-dust canvas visible across dark-mode sections,
 * automatically paused/canceled when in Light Mode, tab hidden, or preloader active.
 */
export function AmbientStarfield() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const perf = initPerformanceBootstrap();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isLight = document.documentElement.dataset.theme === 'light';
    let pageAllowed = isPageActivityAllowed();
    let rafId = 0;

    const stars: StarDot[] = [];
    const STAR_COUNT = perf.tier === 'lite' ? 26 : 50;

    const initStars = () => {
      stars.length = 0;
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.55 + Math.random() * 0.85,
          baseAlpha: 0.12 + Math.random() * 0.28,
          speed: 0.6 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
    };

    const t0 = performance.now();
    let lastDraw = 0;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const render = (now: number) => {
      if (isLight || document.documentElement.dataset.theme === 'light' || !pageAllowed) {
        rafId = 0;
        if (isLight || document.documentElement.dataset.theme === 'light') {
          ctx.clearRect(0, 0, width, height);
        }
        return;
      }

      if (now - lastDraw >= 33) {
        lastDraw = now;
        ctx.clearRect(0, 0, width, height);
        const elapsed = (now - t0) * 0.001;
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const twinkle = 0.55 + 0.45 * Math.sin(elapsed * s.speed + s.phase);
          const alpha = s.baseAlpha * twinkle;
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(render);
    };

    const syncLoop = () => {
      const lightNow = isLight || document.documentElement.dataset.theme === 'light';
      if (lightNow) {
        ctx.clearRect(0, 0, width, height);
      }
      if (!lightNow && pageAllowed) {
        if (!rafId) {
          rafId = requestAnimationFrame(render);
        }
      } else {
        stopLoop();
      }
    };

    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ isLight: boolean }>).detail;
      isLight = Boolean(detail?.isLight);
      syncLoop();
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('andm-theme-change', onThemeChange);
    const unsubActivity = subscribePageActivity((allowed) => {
      pageAllowed = allowed;
      syncLoop();
    });

    syncLoop();

    return () => {
      stopLoop();
      unsubActivity();
      window.removeEventListener('resize', resize);
      window.removeEventListener('andm-theme-change', onThemeChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
