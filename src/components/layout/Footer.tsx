'use client';

import React, { useEffect, useState } from 'react';
import { siteConfig } from '@/config/site';
import { LanyardBadgeWebGL } from '@/components/webgl/LanyardBadgeWebGL';
import { BrandMark } from '@/components/ui/BrandMark';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

const VIEW_COUNT_STORAGE_KEY = 'andm_view_counted_at';
const VIEW_COOLDOWN_MS = 24 * 60 * 60 * 1000;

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

  // Persistent Total Views Tracking (1 count per browser per 24h) & Cross-Tab Sync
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

    const recordOrFetchViews = async () => {
      let shouldIncrement = true;
      try {
        const lastCountedRaw = localStorage.getItem(VIEW_COUNT_STORAGE_KEY);
        const lastCountedAt = lastCountedRaw ? Number(lastCountedRaw) : 0;
        if (Number.isFinite(lastCountedAt) && Date.now() - lastCountedAt < VIEW_COOLDOWN_MS) {
          shouldIncrement = false;
        }
      } catch {
        // localStorage unavailable (e.g., strict private mode); allow GET/POST cleanly
      }

      try {
        const res = await fetch('/api/viewers', {
          method: shouldIncrement ? 'POST' : 'GET',
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.viewers === 'number' && data.viewers >= 1 && isMounted) {
            setViewersCount(data.viewers);
            if (shouldIncrement) {
              try {
                localStorage.setItem(VIEW_COUNT_STORAGE_KEY, String(Date.now()));
              } catch {
                // ignore storage write errors
              }
            }
            try {
              bc?.postMessage({ type: 'count', viewers: data.viewers });
            } catch {
              // ignore
            }
          }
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
