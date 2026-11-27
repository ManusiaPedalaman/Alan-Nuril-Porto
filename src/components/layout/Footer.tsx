'use client';

import React, { useEffect, useState } from 'react';
import { siteConfig } from '@/config/site';
import { LanyardBadgeWebGL } from '@/components/webgl/LanyardBadgeWebGL';
import { BrandMark } from '@/components/ui/BrandMark';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

export function Footer({ showLanyard = true }: { showLanyard?: boolean }) {
  const { t } = useLanguage();
  const { ref: footerRef, isActive } = useViewportActive<HTMLElement>();
  const [viewersCount, setViewersCount] = useState<number>(1);
  const [currentYear, setCurrentYear] = useState<number>(() => new Date().getFullYear());

  // Real-time Year & Presence Detection across API, visibility, beacon leave & Cross-Tab BroadcastChannel
  useEffect(() => {
    let isMounted = true;

    // Unique session ID for this browser tab
    let tabId = '';
    try {
      tabId = sessionStorage.getItem('andm_tab_id') || '';
      if (!tabId) {
        tabId = 'tab_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now();
        sessionStorage.setItem('andm_tab_id', tabId);
      }
    } catch {
      tabId = 'tab_' + Math.random().toString(36).slice(2, 10);
    }

    let bc: BroadcastChannel | null = null;
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        bc = new BroadcastChannel('andm_realtime_presence');
        bc.onmessage = (e) => {
          if (e.data?.type === 'count' && typeof e.data.viewers === 'number' && isMounted) {
            setViewersCount(e.data.viewers);
          }
        };
      }
    } catch {
      // ignore
    }

    // Ping API Presence
    const pingPresence = async () => {
      try {
        const res = await fetch('/api/viewers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: tabId }),
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.viewers === 'number' && data.viewers >= 1 && isMounted) {
            setViewersCount(data.viewers);
            try {
              bc?.postMessage({ type: 'count', viewers: data.viewers });
            } catch {
              // ignore
            }
          }
        }
      } catch {
        // Fallback to local tab tracking
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        pingPresence();
      }
    };

    const handleLeave = () => {
      try {
        const payload = JSON.stringify({ sessionId: tabId, action: 'leave' });
        if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
          const blob = new Blob([payload], { type: 'application/json' });
          navigator.sendBeacon('/api/viewers', blob);
        }
      } catch {
        // ignore
      }
    };

    const syncYear = () => {
      if (document.hidden) return;
      const y = new Date().getFullYear();
      if (isMounted) {
        setCurrentYear((prev) => (prev === y ? prev : y));
      }
    };

    pingPresence();
    const pingInterval = window.setInterval(() => {
      if (!document.hidden) {
        void pingPresence();
      }
    }, 20000);
    const yearInterval = window.setInterval(syncYear, 15000);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handleLeave);
    window.addEventListener('beforeunload', handleLeave);

    return () => {
      isMounted = false;
      window.clearInterval(pingInterval);
      window.clearInterval(yearInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handleLeave);
      window.removeEventListener('beforeunload', handleLeave);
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

          {/* Real-time Online Viewer Presence Detector */}
          <span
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
              {viewersCount} {viewersCount === 1 ? t('footer_viewer_single') : t('footer_viewer_plural')}
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
