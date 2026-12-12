'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAppPathname as usePathname } from '@/hooks/useAppPathname';
import styles from './RouteTransitionLoader.module.css';

interface TransitionStage {
  progress: number;
  label: string;
}

const TRANSITION_STAGES: TransitionStage[] = [
  { progress: 24, label: 'INITIALIZING...' },
  { progress: 56, label: 'LOADING ASSETS...' },
  { progress: 84, label: 'PREPARING INTERFACE...' },
  { progress: 100, label: 'ALMOST READY...' },
];

export function RouteTransitionLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);

  const prevPathnameRef = useRef<string | null>(null);
  const pendingFromClickRef = useRef(false);
  const timeoutsRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id);
    }
    timeoutsRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const startTransitionSequence = useCallback(
    (quickComplete = false) => {
      if (document.documentElement.dataset.preloaderActive === 'true') {
        return;
      }

      clearTimers();
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      setIsFading(false);
      setVisible(true);

      const triggerFade = () => {
        setIsFading(true);
        schedule(() => {
          setVisible(false);
          pendingFromClickRef.current = false;
        }, reducedMotion ? 140 : 280);
      };

      if (reducedMotion) {
        setStageIdx(TRANSITION_STAGES.length - 1);
        schedule(triggerFade, 160);
        return;
      }

      if (quickComplete) {
        setStageIdx(2);
        schedule(() => setStageIdx(3), 180);
        schedule(triggerFade, 380);
        return;
      }

      setStageIdx(0);
      schedule(() => setStageIdx(1), 170);
      schedule(() => setStageIdx(2), 360);
      schedule(() => setStageIdx(3), 540);
      schedule(triggerFade, 680);
    },
    [clearTimers, schedule]
  );

  // Intercept clicks on internal navigation links (Projects, Project Detail, About, etc.)
  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      if (document.documentElement.dataset.preloaderActive === 'true') {
        return;
      }

      const target = e.target as Element | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute('download')) return;
      if (anchor.target && anchor.target !== '_self') return;

      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let destUrl: URL;
      try {
        destUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (destUrl.origin !== window.location.origin) return;
      if (destUrl.pathname.startsWith('/client-agreement')) return;
      if (destUrl.pathname === window.location.pathname) return;

      pendingFromClickRef.current = true;
      clearTimers();
      setIsFading(false);
      setStageIdx(0);
      setVisible(true);
      schedule(() => setStageIdx(1), 160);

      // Fail-safe auto-complete if navigation is slow or aborted
      schedule(() => {
        if (pendingFromClickRef.current) {
          startTransitionSequence(true);
        }
      }, 1800);
    };

    const onFallbackTransition = () => {
      startTransitionSequence(false);
    };

    document.addEventListener('click', onDocumentClick, true);
    window.addEventListener('andm-route-transition-fallback', onFallbackTransition);

    return () => {
      document.removeEventListener('click', onDocumentClick, true);
      window.removeEventListener('andm-route-transition-fallback', onFallbackTransition);
    };
  }, [clearTimers, schedule, startTransitionSequence]);

  // Complete or start transition whenever route pathname changes
  useEffect(() => {
    const prevPath = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (prevPath === null || prevPath === pathname) {
      return;
    }

    if (pathname?.startsWith('/client-agreement')) {
      clearTimers();
      pendingFromClickRef.current = false;
      setVisible(false);
      return;
    }

    if (pendingFromClickRef.current) {
      pendingFromClickRef.current = false;
      startTransitionSequence(true);
      return;
    }

    startTransitionSequence(false);
  }, [pathname, clearTimers, startTransitionSequence]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  if (!visible) return null;

  const activeStage = TRANSITION_STAGES[stageIdx] ?? TRANSITION_STAGES[0];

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
