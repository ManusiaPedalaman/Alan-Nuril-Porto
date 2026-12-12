'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from '@/components/ui/AppLink';
import { useAppPathname as usePathname } from '@/hooks/useAppPathname';
import { siteConfig } from '@/config/site';
import { BrandMark } from '@/components/ui/BrandMark';
import { GlitchIcon } from '@/components/ui/GlitchIcon';
import { WhatsAppWidget } from '@/components/ui/WhatsAppWidget';
import { useLanguage } from '@/context/LanguageContext';

function formatClockInZone(date: Date, timeZone?: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      ...(timeZone ? { timeZone } : {}),
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }
}

interface DockItemDef {
  id: string;
  label: string;
  href?: string;
  external?: boolean;
  isThemeToggle?: boolean;
  dividerAfter?: boolean;
  renderIcon: (isLight: boolean) => React.ReactNode;
}

const DOCK_ITEMS: DockItemDef[] = [
  {
    id: 'home',
    label: 'Home',
    href: '/',
    renderIcon: () => (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4.5 10.2L12 3.8l7.5 6.4V19a1.8 1.8 0 0 1-1.8 1.8H6.3A1.8 1.8 0 0 1 4.5 19v-8.8Z" />
        <path d="M9.8 20.8v-5.6a1.4 1.4 0 0 1 1.4-1.4h1.6a1.4 1.4 0 0 1 1.4 1.4v5.6" />
      </svg>
    ),
  },
  {
    id: 'about',
    label: 'About',
    href: '/about',
    renderIcon: () => (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="8" r="3.6" />
        <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
      </svg>
    ),
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/projects',
    dividerAfter: true,
    renderIcon: () => (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="8.5 8 4.5 12 8.5 16" />
        <polyline points="15.5 8 19.5 12 15.5 16" />
      </svg>
    ),
  },
  {
    id: 'github',
    label: 'GitHub',
    href: siteConfig.links.github,
    external: true,
    renderIcon: () => (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1.8C6.36 1.8 1.8 6.36 1.8 12c0 4.51 2.92 8.33 6.98 9.68.51.09.7-.22.7-.49v-1.78c-2.84.62-3.44-1.37-3.44-1.37-.46-1.18-1.13-1.49-1.13-1.49-.93-.63.07-.62.07-.62 1.03.07 1.57 1.05 1.57 1.05.91 1.56 2.39 1.11 2.98.85.09-.66.36-1.11.65-1.37-2.27-.26-4.65-1.13-4.65-5.04 0-1.11.4-2.02 1.05-2.74-.11-.26-.46-1.3.1-2.7 0 0 .86-.27 2.81 1.05a9.78 9.78 0 0 1 5.12 0c1.95-1.32 2.81-1.05 2.81-1.05.56 1.4.21 2.44.1 2.7.65.72 1.05 1.63 1.05 2.74 0 3.92-2.39 4.78-4.67 5.03.37.32.69.94.69 1.9v2.81c0 .27.18.59.71.49A10.21 10.21 0 0 0 22.2 12c0-5.64-4.56-10.2-10.2-10.2Z" />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: siteConfig.links.linkedin,
    external: true,
    dividerAfter: true,
    renderIcon: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.2 3H4.8A1.8 1.8 0 0 0 3 4.8v14.4A1.8 1.8 0 0 0 4.8 21h14.4a1.8 1.8 0 0 0 1.8-1.8V4.8A1.8 1.8 0 0 0 19.2 3ZM8.34 18.34H5.67V9.75h2.67v8.59ZM7 8.58a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1Zm11.34 9.76h-2.66v-4.18c0-1-.02-2.28-1.39-2.28-1.39 0-1.6 1.08-1.6 2.2v4.26h-2.67V9.75h2.56v1.17h.04c.36-.67 1.23-1.39 2.53-1.39 2.7 0 3.2 1.78 3.2 4.09v4.72Z" />
      </svg>
    ),
  },
  {
    id: 'theme',
    label: 'Theme',
    isThemeToggle: true,
    renderIcon: (isLight: boolean) =>
      isLight ? (
        /* Sun + 8 Crisp Rays (Matching Gambar 4) */
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <line x1="12" y1="2.5" x2="12" y2="5" />
          <line x1="12" y1="19" x2="12" y2="21.5" />
          <line x1="2.5" y1="12" x2="5" y2="12" />
          <line x1="19" y1="12" x2="21.5" y2="12" />
          <line x1="5.28" y1="5.28" x2="7.05" y2="7.05" />
          <line x1="16.95" y1="16.95" x2="18.72" y2="18.72" />
          <line x1="18.72" y1="5.28" x2="16.95" y2="7.05" />
          <line x1="7.05" y1="16.95" x2="5.28" y2="18.72" />
        </svg>
      ) : (
        /* Crescent Moon + Sparkle Stars (Matching Gambar 3) */
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.4 14.2A7.8 7.8 0 0 1 9.8 3.6a7.8 7.8 0 1 0 10.6 10.6Z" />
          <path d="M15 4v3M13.5 5.5h3" strokeWidth="1.6" />
          <path d="M9.5 8.5v2M8.5 9.5h2" strokeWidth="1.5" />
        </svg>
      ),
  },
];

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

const NavbarClock = React.memo(function NavbarClock({
  isLight,
  yourTimeLabel,
}: {
  isLight: boolean;
  yourTimeLabel: string;
}) {
  const [clockHovered, setClockHovered] = useState(false);
  const [surabayaTime, setSurabayaTime] = useState<string>('');
  const [visitorTime, setVisitorTime] = useState<string>('');

  // Real-time Surabaya Barat (WIB UTC+7) + Visitor's Local Time (pauses when tab is hidden)
  useEffect(() => {
    let timer = 0;

    const tick = () => {
      if (document.hidden) return;
      const now = new Date();
      setSurabayaTime(formatClockInZone(now, 'Asia/Jakarta'));
      setVisitorTime(formatClockInZone(now));
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (timer) {
          window.clearInterval(timer);
          timer = 0;
        }
      } else {
        tick();
        if (!timer) {
          timer = window.setInterval(tick, 1000);
        }
      }
    };

    if (!document.hidden) {
      tick();
      timer = window.setInterval(tick, 1000);
    }
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (timer) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div
      onMouseEnter={() => setClockHovered(true)}
      onMouseLeave={() => setClockHovered(false)}
      onFocus={() => setClockHovered(true)}
      onBlur={() => setClockHovered(false)}
      tabIndex={0}
      aria-label="Real-time clock for Surabaya Barat, Jawa Timur, Indonesia (WIB). Hover to compare with your local time."
      style={{
        pointerEvents: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        textAlign: 'right',
        cursor: 'default',
        userSelect: 'none',
        fontFamily: 'var(--font-sans)',
        fontWeight: 300,
        fontVariantNumeric: 'tabular-nums',
        outline: 'none',
      }}
    >
      <span
        translate="no"
        style={{
          fontSize: 'clamp(0.76rem, 0.9vw, 0.86rem)',
          letterSpacing: '0.03em',
          lineHeight: 1.25,
          color: isLight
            ? clockHovered
              ? '#09090B'
              : 'rgba(17, 17, 20, 0.82)'
            : clockHovered
            ? '#FFFFFF'
            : 'rgba(255, 255, 255, 0.86)',
          transition: 'color 0.25s ease',
        }}
      >
        {surabayaTime || '\u00A0'}
      </span>

      <span
        aria-hidden={!clockHovered}
        style={{
          marginTop: '0.3rem',
          fontSize: 'clamp(0.74rem, 0.86vw, 0.84rem)',
          letterSpacing: '0.025em',
          lineHeight: 1.25,
          color: isLight ? 'rgba(17, 17, 20, 0.78)' : 'rgba(255, 255, 255, 0.82)',
          whiteSpace: 'nowrap',
          opacity: clockHovered && visitorTime ? 1 : 0,
          transform: clockHovered ? 'translateY(0)' : 'translateY(-4px)',
          pointerEvents: 'none',
          transition:
            'opacity 0.24s cubic-bezier(0.16, 1, 0.3, 1), transform 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {visitorTime ? `${yourTimeLabel}: ${visitorTime}` : ''}
      </span>
    </div>
  );
});

export function Navbar() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [topLeftHovered, setTopLeftHovered] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isLight, setIsLight] = useState(false);

  const mouseXRef = useRef<number>(Infinity);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const iconRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const dockLoopTriggerRef = useRef<(() => void) | null>(null);

  // On-Demand Spring Dock Magnification Physics (desktop pointer only; stops RAF when settled)
  useEffect(() => {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) {
      return;
    }

    const BASE_SIZE = 40;
    const MAX_EXTRA = 20;
    const DISTANCE_LIMIT = 135;
    const STIFFNESS = 0.24;
    const DAMPING = 0.72;

    const states = DOCK_ITEMS.map(() => ({
      width: BASE_SIZE,
      widthVel: 0,
      scale: 1,
      scaleVel: 0,
    }));

    let rafId = 0;

    const animateDock = () => {
      const mx = mouseXRef.current;
      let anyMoving = Number.isFinite(mx);

      for (let i = 0; i < DOCK_ITEMS.length; i++) {
        const el = itemRefs.current[i];
        const iconEl = iconRefs.current[i];
        const st = states[i];
        if (!el || !st) continue;

        let targetWidth = BASE_SIZE;
        let targetScale = 1;

        if (Number.isFinite(mx)) {
          const rect = el.getBoundingClientRect();
          const centerX = rect.left + rect.width * 0.5;
          const dist = Math.abs(mx - centerX);

          if (dist < DISTANCE_LIMIT) {
            const ratio = 1 - dist / DISTANCE_LIMIT;
            const wave = 0.5 * (1 - Math.cos(Math.PI * ratio));
            targetWidth = BASE_SIZE + MAX_EXTRA * wave;
            targetScale = 1 + 0.24 * wave;
          }
        }

        st.widthVel = (st.widthVel + (targetWidth - st.width) * STIFFNESS) * DAMPING;
        st.width += st.widthVel;

        st.scaleVel = (st.scaleVel + (targetScale - st.scale) * STIFFNESS) * DAMPING;
        st.scale += st.scaleVel;

        const wDiff = Math.abs(st.width - BASE_SIZE) + Math.abs(st.widthVel);
        const sDiff = Math.abs(st.scale - 1) + Math.abs(st.scaleVel);
        if (wDiff > 0.04 || sDiff > 0.002) {
          anyMoving = true;
        }

        el.style.width = `${st.width.toFixed(2)}px`;
        el.style.height = `${st.width.toFixed(2)}px`;
        if (iconEl) {
          iconEl.style.transform = `scale(${st.scale.toFixed(3)})`;
        }
      }

      if (anyMoving && !document.hidden) {
        rafId = requestAnimationFrame(animateDock);
      } else {
        for (let i = 0; i < DOCK_ITEMS.length; i++) {
          const el = itemRefs.current[i];
          const iconEl = iconRefs.current[i];
          const st = states[i];
          if (st) {
            st.width = BASE_SIZE;
            st.widthVel = 0;
            st.scale = 1;
            st.scaleVel = 0;
          }
          if (el) {
            el.style.width = `${BASE_SIZE}px`;
            el.style.height = `${BASE_SIZE}px`;
          }
          if (iconEl) {
            iconEl.style.transform = 'scale(1)';
          }
        }
        rafId = 0;
      }
    };

    const ensureDockLoop = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(animateDock);
      }
    };

    dockLoopTriggerRef.current = ensureDockLoop;

    return () => {
      dockLoopTriggerRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const handlePointerOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const pill = target?.closest?.(
        '.more-about-pill, .pill-btn, .bento-pill-btn, .projects-filter-pill, .projects-github-profile-pill'
      );
      if (pill && !pill.hasAttribute('data-glitch-armed')) {
        pill.setAttribute('data-glitch-armed', 'true');
      }
    };
    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    return () => document.removeEventListener('pointerover', handlePointerOver);
  }, []);

  const handleToggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextLight = !isLight;
    const btnRect = e.currentTarget.getBoundingClientRect();
    const cx = btnRect.left + btnRect.width / 2;
    const cy = btnRect.top + btnRect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy)
    );

    const applyTheme = () => {
      setIsLight(nextLight);
      const root = document.documentElement;
      if (nextLight) {
        root.dataset.theme = 'light';
      } else {
        delete root.dataset.theme;
      }
      window.dispatchEvent(new CustomEvent('andm-theme-change', { detail: { isLight: nextLight } }));
    };

    const doc = document as ViewTransitionDoc;
    if (typeof doc.startViewTransition === 'function') {
      const transition = doc.startViewTransition(() => {
        applyTheme();
      });
      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${cx}px ${cy}px)`,
                `circle(${maxRadius}px at ${cx}px ${cy}px)`,
              ],
            },
            {
              duration: 520,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {});
    } else {
      applyTheme();
    }
  };

  if (pathname?.startsWith('/services') || pathname?.startsWith('/client-agreement')) {
    return null;
  }

  return (
    <>
      {/* 1. Fixed Top Corner Utility Bar: Follows User on Scroll (ANDM Left + Surabaya Barat Real-Time Right) */}
      <div
        role="banner"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          width: '100%',
          maxWidth: '100%',
          overflow: 'hidden',
          zIndex: 88,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          padding: 'clamp(1.15rem, 2vw, 1.65rem) clamp(1.25rem, 2.5vw, 2.35rem)',
          pointerEvents: 'none',
        }}
      >
        {/* Top-Left Short Name SVG: White default (nama-singkat.svg) -> Red-Orange on hover (nama-singkat2.svg), no drop-shadow */}
        <Link
          href="/"
          aria-label="ANDM Home"
          onMouseEnter={() => setTopLeftHovered(true)}
          onMouseLeave={() => setTopLeftHovered(false)}
          style={{
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            padding: '0.15rem 0',
            transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: topLeftHovered ? 'scale(1.04)' : 'scale(1)',
          }}
        >
          <BrandMark
            variant="wordmark"
            tone={topLeftHovered ? 'accent' : isLight ? 'dark' : 'white'}
            height={15}
            ariaLabel="ANDM"
          />
        </Link>

        {/* Top-Right Real-Time Clock: Surabaya Barat, Jawa Timur, Indonesia + Visitor's Local Time on Hover */}
        <NavbarClock isLight={isLight} yourTimeLabel={t('nav_your_time')} />
      </div>

      {/* 2. Fixed Bottom Floating Dock Navbar + WhatsApp Launcher */}
      <div className="navbar-bottom-bar">
        <nav
          aria-label="Primary Dock Navigation"
          className="navbar-dock-surface"
          onMouseMove={(e) => {
            mouseXRef.current = e.clientX;
            dockLoopTriggerRef.current?.();
          }}
          onMouseLeave={() => {
            mouseXRef.current = Infinity;
            setHoveredId(null);
            dockLoopTriggerRef.current?.();
          }}
          style={{
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.28rem',
            minHeight: '54px',
            padding: '0.42rem 0.56rem',
            borderRadius: '14px',
            background: isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(20, 20, 23, 0.84)',
            backdropFilter: 'blur(18px) saturate(165%)',
            WebkitBackdropFilter: 'blur(18px) saturate(165%)',
            border: isLight
              ? '1px solid rgba(0, 0, 0, 0.09)'
              : '1px solid rgba(255, 255, 255, 0.11)',
            boxShadow: isLight
              ? '0 10px 32px rgba(0, 0, 0, 0.11), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
              : '0 14px 40px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
            transition: 'background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease',
          }}
        >
          {DOCK_ITEMS.map((item, idx) => {
            const isHovered = hoveredId === item.id;
            const isActiveRoute =
              !item.external &&
              Boolean(item.href) &&
              (item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`));
            const sharedItemStyle: React.CSSProperties = {
              position: 'relative',
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              border: 'none',
              outline: 'none',
              cursor: 'pointer',
              color: isLight ? '#141417' : '#F4F4F5',
              background: isHovered
                ? isLight
                  ? 'rgba(0, 0, 0, 0.075)'
                  : 'rgba(255, 255, 255, 0.12)'
                : isActiveRoute
                ? isLight
                  ? 'rgba(0, 0, 0, 0.045)'
                  : 'rgba(255, 255, 255, 0.065)'
                : 'transparent',
              transition: 'background 0.2s ease, color 0.2s ease',
            };

            const content = (
              <>
                {/* Floating Tooltip Pill Above Hovered Dock Icon */}
                <span
                  role="tooltip"
                  aria-hidden={!isHovered}
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 10px)',
                    left: '50%',
                    transform: isHovered
                      ? 'translateX(-50%) translateY(0) scale(1)'
                      : 'translateX(-50%) translateY(5px) scale(0.92)',
                    opacity: isHovered ? 1 : 0,
                    padding: '0.28rem 0.65rem',
                    borderRadius: '7px',
                    background: isLight ? '#18181B' : '#202025',
                    border: isLight ? 'none' : '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 300,
                    fontSize: '0.7rem',
                    letterSpacing: '0.025em',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                    boxShadow: isLight
                      ? '0 6px 18px rgba(0, 0, 0, 0.16)'
                      : '0 6px 20px rgba(0, 0, 0, 0.55)',
                    pointerEvents: 'none',
                    transition:
                      'opacity 0.16s cubic-bezier(0.16, 1, 0.3, 1), transform 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                    zIndex: 10,
                  }}
                >
                  {item.id === 'home'
                    ? t('nav_home')
                    : item.id === 'about'
                    ? t('nav_about')
                    : item.id === 'projects'
                    ? t('nav_projects')
                    : item.id === 'theme'
                    ? t('nav_theme')
                    : item.label}
                </span>

                {/* Spring-Scaled SVG Icon with 10s Digital Glitch */}
                <span
                  ref={(el) => {
                    iconRefs.current[idx] = el;
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <GlitchIcon>{item.renderIcon(isLight)}</GlitchIcon>
                </span>
              </>
            );

            return (
              <React.Fragment key={item.id}>
                {item.isThemeToggle ? (
                  <button
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-label="Toggle theme"
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() =>
                      setHoveredId((prev) => (prev === item.id ? null : prev))
                    }
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={handleToggleTheme}
                    style={sharedItemStyle}
                  >
                    {content}
                  </button>
                ) : item.external ? (
                  <a
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() =>
                      setHoveredId((prev) => (prev === item.id ? null : prev))
                    }
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    style={sharedItemStyle}
                  >
                    {content}
                  </a>
                ) : (
                  <Link
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    href={item.href || '/'}
                    aria-label={item.label}
                    aria-current={isActiveRoute ? 'page' : undefined}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() =>
                      setHoveredId((prev) => (prev === item.id ? null : prev))
                    }
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    style={sharedItemStyle}
                  >
                    {content}
                  </Link>
                )}

                {item.dividerAfter && (
                  <span
                    aria-hidden="true"
                    style={{
                      width: '1px',
                      height: '26px',
                      margin: '0 0.22rem',
                      background: isLight
                        ? 'rgba(0, 0, 0, 0.11)'
                        : 'rgba(255, 255, 255, 0.14)',
                      flexShrink: 0,
                      transition: 'background 0.3s ease',
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </nav>

        <WhatsAppWidget isLight={isLight} />
      </div>
    </>
  );
}
