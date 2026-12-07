'use client';

import React, { useEffect, useState } from 'react';
import { siteConfig } from '@/config/site';
import { LanyardBadgeWebGL } from '@/components/webgl/LanyardBadgeWebGL';
import { BrandMark } from '@/components/ui/BrandMark';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

const VISITOR_ID_STORAGE_KEY = 'andm_visitor_id';
const COUNTED_CYCLE_STORAGE_KEY = 'andm_view_counted_cycle';
const LEGACY_VIEW_COUNT_STORAGE_KEY = 'andm_view_counted_at';

function getOrCreateVisitorId(): string {
  let fallbackId = '';
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    fallbackId = crypto.randomUUID();
  } else {
    fallbackId = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }

  try {
    const existing = localStorage.getItem(VISITOR_ID_STORAGE_KEY)?.trim();
    if (existing && /^[a-zA-Z0-9_-]{12,128}$/.test(existing)) {
      return existing;
    }
    localStorage.setItem(VISITOR_ID_STORAGE_KEY, fallbackId);
  } catch {
    // localStorage unavailable (e.g., strict private mode); use ephemeral ID
  }
  return fallbackId;
}

function formatCompactUnit(value: number, suffix: string, language: 'en' | 'id'): string {
  const rounded = value >= 100 ? Math.round(value).toString() : value.toFixed(1).replace(/\.0$/, '');
  const formatted = language === 'id' ? rounded.replace('.', ',') : rounded;
  return `${formatted}${suffix}`;
}

function formatViewsCount(count: number, language: 'en' | 'id'): string {
  if (count >= 1_000_000_000) {
    return language === 'id' ? '1M' : '1B';
  }
  if (count >= 1_000_000) {
    return formatCompactUnit(count / 1_000_000, language === 'id' ? 'Jt' : 'M', language);
  }
  if (count >= 1_000) {
    return formatCompactUnit(count / 1_000, 'K', language);
  }
  return String(count);
}

export function Footer({ showLanyard = true }: { showLanyard?: boolean }) {
  const { language, t } = useLanguage();
  const { ref: footerRef, isActive } = useViewportActive<HTMLElement>();
  const [viewersCount, setViewersCount] = useState<number>(1);
  const [currentYear, setCurrentYear] = useState<number>(() => new Date().getFullYear());

  // Persistent Cycle-Based Total Views Tracking (1 per device until 1,000-view cycle reset)
  useEffect(() => {
    let isMounted = true;

    let bc: BroadcastChannel | null = null;
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        bc = new BroadcastChannel('andm_total_views');
        bc.onmessage = (e) => {
          if (e.data?.type === 'count' && typeof e.data.viewers === 'number' && isMounted) {
            setViewersCount(e.data.viewers);
          }
        };
      }
    } catch {
      // ignore
    }

    const applyViewerPayload = (viewers: number) => {
      if (isMounted) {
        setViewersCount(viewers);
      }
      try {
        bc?.postMessage({ type: 'count', viewers });
      } catch {
        // ignore
      }
    };

    const postView = async (visitorId: string) => {
      const res = await fetch('/api/viewers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId }),
        cache: 'no-store',
      });
      if (!res.ok) return;

      const data = (await res.json()) as { viewers?: unknown; cycle?: unknown };
      if (typeof data.viewers === 'number' && data.viewers >= 1) {
        if (typeof data.cycle === 'number' && data.cycle >= 1) {
          try {
            localStorage.setItem(COUNTED_CYCLE_STORAGE_KEY, String(data.cycle));
          } catch {
            // ignore storage write errors
          }
        }
        applyViewerPayload(data.viewers);
      }
    };

    const recordOrFetchViews = async () => {
      const visitorId = getOrCreateVisitorId();
      let countedCycle: number | null = null;

      try {
        localStorage.removeItem(LEGACY_VIEW_COUNT_STORAGE_KEY);
        const rawCycle = localStorage.getItem(COUNTED_CYCLE_STORAGE_KEY);
        const parsed = rawCycle ? Number(rawCycle) : NaN;
        if (Number.isInteger(parsed) && parsed >= 1) {
          countedCycle = parsed;
        }
      } catch {
        // localStorage unavailable (e.g., strict private mode); allow POST cleanly
      }

      try {
        if (countedCycle === null) {
          await postView(visitorId);
          return;
        }

        const res = await fetch('/api/viewers', {
          method: 'GET',
          cache: 'no-store',
        });
        if (!res.ok) return;

        const data = (await res.json()) as { viewers?: unknown; cycle?: unknown };
        const serverCycle =
          typeof data.cycle === 'number' && Number.isInteger(data.cycle) && data.cycle >= 1
            ? data.cycle
            : null;

        // Server hit 1,000 views and rotated to a new cycle: erase old trace & count fresh
        if (serverCycle !== null && serverCycle !== countedCycle) {
          try {
            localStorage.removeItem(COUNTED_CYCLE_STORAGE_KEY);
          } catch {
            // ignore storage write errors
          }
          await postView(visitorId);
          return;
        }

        if (typeof data.viewers === 'number' && data.viewers >= 1) {
          applyViewerPayload(data.viewers);
        }
      } catch {
        // Keep fallback 1 on offline/network failure
      }
    };

    const syncYear = () => {
      if (document.hidden) return;
      const y = new Date().getFullYear();
      if (isMounted) {
        setCurrentYear((prev) => (prev === y ? prev : y));
      }
    };

    void recordOrFetchViews();
    const yearInterval = window.setInterval(syncYear, 15000);

    return () => {
      isMounted = false;
      window.clearInterval(yearInterval);
      if (bc) {
        try {
          bc.close();
        } catch {}
      }
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      data-frame-active={isActive ? 'true' : 'false'}
      style={{
        background: 'var(--bg-primary)',
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'clip',
        transition: 'background-color 0.25s ease',
      }}
    >
      {/* Interactive 3D Hanging Lanyard & WebGL Specular Developer Badge Stage */}
      {showLanyard && <LanyardBadgeWebGL />}

      {/* Minimalist Brutalist Bottom Bar */}
      <div
        className="perf-lazy-section"
        style={{
          borderTop: '1px solid var(--border-subtle)',
          padding: '2.75rem 0 6.25rem',
          background: 'var(--bg-primary)',
          transition: 'background-color 0.25s ease, border-color 0.25s ease',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.68rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--text-subtle)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
            <BrandMark variant="horizontal" hoverAccent height={15} ariaLabel={siteConfig.name} />
            <span>&copy; {currentYear}</span>
          </span>

          <span
            style={{
              fontFamily: 'var(--font-sans)',
              textTransform: 'none',
              letterSpacing: '0.015em',
              fontSize: '0.72rem',
              color: 'var(--text-subtle)',
            }}
          >
            {t('footer_rights')}
          </span>

          {/* Persistent Total Views Counter */}
          <span
            title={viewersCount.toLocaleString(language === 'id' ? 'id-ID' : 'en-US')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span
              style={{
                width: '6.5px',
                height: '6.5px',
                borderRadius: '50%',
                background: '#22C55E',
                boxShadow: '0 0 8px #22C55E',
                display: 'inline-block',
                animation: 'pulseDot 2s infinite ease-in-out',
              }}
            />
            <span>
              {formatViewsCount(viewersCount, language)}{' '}
              {viewersCount === 1 ? t('footer_viewer_single') : t('footer_viewer_plural')}
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
