'use client';

import { useEffect } from 'react';

const SESSION_KEY = 'andm_spa_session';
let hasCheckedInitialLoad = false;

/**
 * Redirects any browser refresh from sub-routes or hash anchors back to `/`
 * silently behind TacticalPreloader without triggering a double full-page reload.
 */
export function RefreshToHomeRedirect() {
  useEffect(() => {
    if (hasCheckedInitialLoad) return;
    hasCheckedInitialLoad = true;

    let hadSessionBeforeLoad = false;
    try {
      hadSessionBeforeLoad = window.sessionStorage.getItem(SESSION_KEY) === '1';
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage access errors in restricted privacy contexts
    }

    const navEntry = performance.getEntriesByType?.('navigation')?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    const navType = navEntry?.type;
    const legacyType = (performance as unknown as { navigation?: { type?: number } }).navigation
      ?.type;

    const isReload =
      navType !== undefined
        ? navType === 'reload'
        : legacyType === 1 || hadSessionBeforeLoad;

    if (!isReload) return;

    if (window.location.pathname.startsWith('/client-agreement')) {
      return;
    }

    if (window.location.pathname !== '/' || window.location.hash !== '') {
      import('astro:transitions/client')
        .then(({ navigate }) => navigate('/', { history: 'replace' }))
        .catch(() => {
          window.location.replace('/');
        });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  return null;
}
