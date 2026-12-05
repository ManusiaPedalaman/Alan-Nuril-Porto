'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from './TacticalPreloader.module.css';
import { initPerformanceBootstrap } from '@/lib/performance';

interface LoaderStage {
  progress: number;
  label: string;
}

const LOADER_STAGES: LoaderStage[] = [
  { progress: 22, label: 'INITIALIZING...' },
  { progress: 52, label: 'LOADING ASSETS...' },
  { progress: 82, label: 'PREPARING INTERFACE...' },
  { progress: 100, label: 'ALMOST READY...' },
];

export function TacticalPreloader() {
  const pathname = usePathname();
  const isHiddenRoute = Boolean(pathname?.startsWith('/client-agreement'));

  const [visible, setVisible] = useState(!isHiddenRoute);
  const [isFading, setIsFading] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);

  // Sync page-activity contract expected by SplitText & performance manager
  useEffect(() => {
    initPerformanceBootstrap();
    delete document.documentElement.dataset.glitchTransition;

    if (isHiddenRoute || !visible || isFading) {
      document.body.style.overflow = '';
      if (document.documentElement.dataset.preloaderActive) {
        delete document.documentElement.dataset.preloaderActive;
        window.dispatchEvent(new CustomEvent('andm-preloader-revealed'));
      }
      return;
    }

    document.body.style.overflow = 'hidden';
    document.documentElement.dataset.preloaderActive = 'true';
    window.dispatchEvent(new CustomEvent('andm-preloader-active'));

    return () => {
      document.body.style.overflow = '';
    };
  }, [isHiddenRoute, visible, isFading]);

  // Global cleanup on unmount
  useEffect(() => {
    return () => {
      delete document.documentElement.dataset.glitchTransition;
      if (document.documentElement.dataset.preloaderActive) {
        delete document.documentElement.dataset.preloaderActive;
        window.dispatchEvent(new CustomEvent('andm-preloader-revealed'));
      }
      document.body.style.overflow = '';
    };
  }, []);

  // Minimal smooth asset-loading timeline
  useEffect(() => {
    if (isHiddenRoute) {
      setVisible(false);
      return;
    }

    let cancelled = false;
    const timeouts: number[] = [];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timeouts.push(id);
    };

    const startFadeOut = () => {
      if (cancelled) return;
      setIsFading(true);
      schedule(() => {
        setVisible(false);
      }, 340);
    };

    if (reducedMotion) {
      setStageIdx(LOADER_STAGES.length - 1);
      schedule(startFadeOut, 280);
    } else {
      schedule(() => setStageIdx(1), 260);
      schedule(() => setStageIdx(2), 580);
      schedule(() => setStageIdx(3), 900);

      schedule(() => {
        const fontsReady = document.fonts?.ready ?? Promise.resolve();
        Promise.race([
          fontsReady,
          new Promise<void>((resolve) => window.setTimeout(resolve, 300)),
        ]).finally(() => {
          startFadeOut();
        });
      }, 1080);
    }

    return () => {
      cancelled = true;
      for (const id of timeouts) {
        window.clearTimeout(id);
      }
    };
  }, [isHiddenRoute]);

  if (!visible || isHiddenRoute) return null;

  const activeStage = LOADER_STAGES[stageIdx] ?? LOADER_STAGES[0];

  return (
    <div
      className={`${styles.overlay}${isFading ? ` ${styles.overlayFading}` : ''}`}
      role="status"
      aria-live="polite"
      aria-label={activeStage.label}
    >
      <div className={styles.centerStack}>
        <div className={styles.spinner} aria-hidden="true" />

        <div className={styles.progressTrack} aria-hidden="true">
          <div
            className={styles.progressFill}
            style={{ width: `${activeStage.progress}%` }}
          />
        </div>

        <span className={styles.statusLabel}>{activeStage.label}</span>
      </div>
    </div>
  );
}
