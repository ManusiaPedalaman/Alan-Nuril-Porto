'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AuroraHeroCanvas } from '@/components/webgl/AuroraHeroCanvas';
import { BrandMark } from '@/components/ui/BrandMark';
import { GlitchIcon } from '@/components/ui/GlitchIcon';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';
import { getPerformanceProfile } from '@/lib/performance';

export function Hero() {
  const { t } = useLanguage();
  const { ref: sectionRef, isActive } = useViewportActive<HTMLElement>();
  const row1Ref = useRef<HTMLDivElement | null>(null);
  const row2Ref = useRef<HTMLDivElement | null>(null);
  const [brandHovered, setBrandHovered] = useState(false);
  const [scrollHovered, setScrollHovered] = useState(false);
  const [isTouchOrTablet, setIsTouchOrTablet] = useState(false);
  const isTouchOrTabletRef = useRef(false);
  const [isLight, setIsLight] = useState(false);

  const marqueeStateRef = useRef<{
    x1: number;
    x2: number;
    scrollVelocity: number;
    lastScrollY: number;
    frameCount: number;
    activeOutline: { row: 1 | 2; phraseIdx: number; lastLeft: number } | null;
  }>({
    x1: -18,
    x2: -32,
    scrollVelocity: 0,
    lastScrollY: 0,
    frameCount: 0,
    activeOutline: null,
  });

  const isScrollExpanded = scrollHovered || isTouchOrTablet;

  const rowOneItems = useMemo(
    () => [t('hero_row1_1'), t('hero_row1_2'), t('hero_row1_3'), t('hero_row1_4')],
    [t]
  );

  const rowTwoItems = useMemo(
    () => [t('hero_row2_1'), t('hero_row2_2'), t('hero_row2_3'), t('hero_row2_4')],
    [t]
  );

  useEffect(() => {
    setIsLight(document.documentElement.dataset.theme === 'light');
    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ isLight: boolean }>).detail;
      setIsLight(Boolean(detail?.isLight));
    };
    window.addEventListener('andm-theme-change', onThemeChange);
    return () => window.removeEventListener('andm-theme-change', onThemeChange);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1024px), (hover: none), (pointer: coarse)');
    const updateMatch = () => {
      setIsTouchOrTablet(mq.matches);
      isTouchOrTabletRef.current = mq.matches;
    };
    updateMatch();
    mq.addEventListener('change', updateMatch);
    return () => mq.removeEventListener('change', updateMatch);
  }, []);

  useEffect(() => {
    if (!isActive) return;

    const perf = getPerformanceProfile();
    const isLiteTier = perf.tier === 'lite';
    const st = marqueeStateRef.current;
    st.lastScrollY = window.scrollY;
    let rafId = 0;

    const getWords = (rowEl: HTMLDivElement | null) =>
      rowEl ? Array.from(rowEl.querySelectorAll<HTMLElement>('.hero-marquee-word')) : [];

    const row1Words = getWords(row1Ref.current);
    const row2Words = getWords(row2Ref.current);
    const allWords = [...row1Words, ...row2Words];

    const clearAllOutlines = () => {
      for (const el of allWords) {
        if (el.classList.contains('is-outlined')) {
          el.classList.remove('is-outlined');
        }
      }
    };

    const pickEnteringWord = (row: 1 | 2, vw: number) => {
      const words = row === 1 ? row1Words : row2Words;
      if (words.length === 0) return null;

      let chosen: { el: HTMLElement; rect: DOMRect } | null = null;

      if (row === 1) {
        const primary = words
          .map((el) => ({ el, rect: el.getBoundingClientRect() }))
          .filter(({ rect }) => rect.right >= vw * 0.85);
        const candidates =
          primary.length > 0
            ? primary
            : words
                .map((el) => ({ el, rect: el.getBoundingClientRect() }))
                .filter(({ rect }) => rect.right > 0);

        if (primary.length > 0) {
          for (const item of candidates) {
            if (!chosen || item.rect.left < chosen.rect.left) chosen = item;
          }
        } else {
          for (const item of candidates) {
            if (!chosen || item.rect.right < chosen.rect.right) chosen = item;
          }
        }
      } else {
        const primary = words
          .map((el) => ({ el, rect: el.getBoundingClientRect() }))
          .filter(({ rect }) => rect.left <= vw * 0.15);
        const candidates =
          primary.length > 0
            ? primary
            : words
                .map((el) => ({ el, rect: el.getBoundingClientRect() }))
                .filter(({ rect }) => rect.left < vw);

        if (primary.length > 0) {
          for (const item of candidates) {
            if (!chosen || item.rect.right > chosen.rect.right) chosen = item;
          }
        } else {
          for (const item of candidates) {
            if (!chosen || item.rect.left > chosen.rect.left) chosen = item;
          }
        }
      }

      if (!chosen) return null;
      return {
        el: chosen.el,
        row,
        phraseIdx: Number(chosen.el.dataset.phraseIdx ?? 0),
        lastLeft: chosen.rect.left,
      };
    };

    const findTrackedCopy = (row: 1 | 2, phraseIdx: number, lastLeft: number) => {
      const words = (row === 1 ? row1Words : row2Words).filter(
        (el) => Number(el.dataset.phraseIdx ?? -1) === phraseIdx
      );
      let best: { el: HTMLElement; rect: DOMRect; dist: number } | null = null;
      for (const el of words) {
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.left - lastLeft);
        if (!best || dist < best.dist) {
          best = { el, rect, dist };
        }
      }
      return best;
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - st.lastScrollY;
      st.lastScrollY = currentY;
      st.scrollVelocity = Math.max(-2.4, Math.min(2.4, delta * 0.04));
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      st.scrollVelocity *= 0.92;

      const speed1 = 0.028 + Math.abs(st.scrollVelocity) * 0.14;
      const speed2 = 0.024 + Math.abs(st.scrollVelocity) * 0.14;

      st.x1 -= speed1;
      st.x2 += speed2;

      if (st.x1 <= -50) st.x1 += 50;
      if (st.x2 >= 0) st.x2 -= 50;

      if (row1Ref.current) {
        row1Ref.current.style.transform = `translate3d(${st.x1}%, 0, 0)`;
      }
      if (row2Ref.current) {
        row2Ref.current.style.transform = `translate3d(${st.x2}%, 0, 0)`;
      }

      if (isLiteTier || !isTouchOrTabletRef.current) {
        if (st.activeOutline !== null) {
          st.activeOutline = null;
          clearAllOutlines();
        }
        return;
      }

      // Throttle getBoundingClientRect outline checks to every 8th frame on standard touch/tablet
      const shouldCheckOutline = st.frameCount % 8 === 0;
      st.frameCount = (st.frameCount + 1) % 300;
      if (!shouldCheckOutline) return;

      const vw = window.innerWidth;
      let trackedEl: HTMLElement | null = null;

      if (st.activeOutline !== null) {
        const tracked = findTrackedCopy(
          st.activeOutline.row,
          st.activeOutline.phraseIdx,
          st.activeOutline.lastLeft
        );
        const hasExited =
          !tracked ||
          (st.activeOutline.row === 1 ? tracked.rect.right <= 0 : tracked.rect.left >= vw);

        if (hasExited) {
          const nextRow: 1 | 2 = st.activeOutline.row === 1 ? 2 : 1;
          const picked = pickEnteringWord(nextRow, vw);
          if (picked) {
            st.activeOutline = {
              row: picked.row,
              phraseIdx: picked.phraseIdx,
              lastLeft: picked.lastLeft,
            };
            trackedEl = picked.el;
          } else {
            st.activeOutline = null;
          }
        } else {
          st.activeOutline.lastLeft = tracked.rect.left;
          trackedEl = tracked.el;
        }
      } else {
        const picked = pickEnteringWord(1, vw);
        if (picked) {
          st.activeOutline = {
            row: picked.row,
            phraseIdx: picked.phraseIdx,
            lastLeft: picked.lastLeft,
          };
          trackedEl = picked.el;
        }
      }

      for (const el of allWords) {
        const shouldOutline = el === trackedEl;
        if (el.classList.contains('is-outlined') !== shouldOutline) {
          el.classList.toggle('is-outlined', shouldOutline);
        }
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isActive]);

  const renderPhraseGroup = (phrases: string[], keyPrefix: string) => (
    <span className="hero-marquee-text" key={keyPrefix}>
      {phrases.map((phrase, idx) => (
        <React.Fragment key={`${keyPrefix}-${idx}`}>
          <span className="hero-marquee-word" data-phrase-idx={idx}>
            <SplitText text={phrase} ghost={false} delay={idx * 75 + 80} step={22} />
          </span>
          <span style={{ opacity: 0.72, margin: '0 0.32em' }}>-</span>
        </React.Fragment>
      ))}
    </span>
  );

  return (
    <section
      ref={sectionRef}
      id="top"
      data-frame-active={isActive ? 'true' : 'false'}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 'clamp(5.25rem, 9.5vh, 6.85rem)',
        paddingBottom: '5.5rem',
        overflow: 'hidden',
      }}
    >
      {/* Interactive WebGL Top Aurora Fluid Shader + Star-dust Canvas */}
      <AuroraHeroCanvas />

      {/* Center Prominent Official Logo + Thin Ragick Full Name ("Alan Nuril D.M") */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <a
          href="#top"
          aria-label="Alan Nuril D.M — Home"
          onMouseEnter={() => setBrandHovered(true)}
          onMouseLeave={() => setBrandHovered(false)}
          style={{
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.85rem',
            padding: '0.25rem 0.65rem',
            transition: 'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: brandHovered ? 'translateY(-2px) scale(1.03)' : 'translateY(0) scale(1)',
          }}
        >
          <span
            data-hero-brand-logo="true"
            style={{
              display: 'inline-flex',
              padding: '4px',
            }}
          >
            <BrandMark
              variant="logo"
              tone={brandHovered ? 'accent' : 'mono'}
              height={56}
              ariaLabel="ANDM Symbol"
            />
          </span>
          <span
            translate="no"
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 300,
              fontSize: 'clamp(0.84rem, 1.02vw, 0.96rem)',
              letterSpacing: '0.055em',
              lineHeight: 1.2,
              color: brandHovered
                ? isLight
                  ? '#FE5631'
                  : '#FFFFFF'
                : isLight
                ? 'rgba(17, 17, 20, 0.68)'
                : 'rgba(255, 255, 255, 0.68)',
              transition: 'color 0.3s ease',
            }}
          >
            <SplitText text="Alan Nuril D.M" delay={40} step={30} />
          </span>
        </a>
      </div>

      {/* Centerpiece Dual-Row Kinetic Typographic Brutalism Marquee */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          marginTop: 'clamp(3.75rem, 8.5vh, 6.25rem)',
          marginBottom: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.15rem',
          overflow: 'hidden',
        }}
      >
        <div ref={row1Ref} className="hero-marquee-row">
          {renderPhraseGroup(rowOneItems, 'r1-a')}
          {renderPhraseGroup(rowOneItems, 'r1-b')}
        </div>

        <div ref={row2Ref} className="hero-marquee-row">
          {renderPhraseGroup(rowTwoItems, 'r2-a')}
          {renderPhraseGroup(rowTwoItems, 'r2-b')}
        </div>

        {/* Centered Expanding "Scroll ↓" Pill Indicator (Matching Reference Video 1) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginTop: 'clamp(3rem, 7vh, 4.75rem)',
          }}
        >
          <a
            href="#about"
            className="hero-scroll-pill"
            aria-label={t('hero_scroll_aria')}
            onMouseEnter={() => setScrollHovered(true)}
            onMouseLeave={() => setScrollHovered(false)}
            onFocus={() => setScrollHovered(true)}
            onBlur={() => setScrollHovered(false)}
            style={{
              width: isScrollExpanded ? 'auto' : '42px',
              minWidth: isScrollExpanded ? '108px' : '42px',
              height: '42px',
              padding: isScrollExpanded ? '0 14px' : '0',
              borderRadius: '9999px',
              border: isLight
                ? isScrollExpanded
                  ? '1px solid rgba(9, 9, 11, 0.36)'
                  : '1px solid rgba(9, 9, 11, 0.22)'
                : isScrollExpanded
                ? '1px solid rgba(255, 255, 255, 0.38)'
                : '1px solid rgba(255, 255, 255, 0.22)',
              background: isLight
                ? isScrollExpanded
                  ? 'rgba(9, 9, 11, 0.03)'
                  : 'rgba(255, 255, 255, 0.45)'
                : isScrollExpanded
                ? 'rgba(255, 255, 255, 0.06)'
                : 'rgba(255, 255, 255, 0.02)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              color: isLight ? '#09090B' : '#FFFFFF',
              cursor: 'pointer',
              transition:
                'width 0.36s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, background 0.25s ease, color 0.25s ease',
            }}
          >
            <span
              className="hero-scroll-label"
              aria-hidden={!isScrollExpanded}
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 300,
                fontSize: '0.84rem',
                letterSpacing: '0.02em',
                lineHeight: 1,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                maxWidth: isScrollExpanded ? '120px' : '0px',
                opacity: isScrollExpanded ? 1 : 0,
                marginRight: isScrollExpanded ? '0.45rem' : '0rem',
                transform: isScrollExpanded ? 'translateX(0)' : 'translateX(-6px)',
                transition:
                  'max-width 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, margin-right 0.34s cubic-bezier(0.22, 1, 0.36, 1), transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {t('hero_scroll')}
            </span>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <GlitchIcon>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="8" y1="2.5" x2="8" y2="13" />
                  <polyline points="4 9.2 8 13.2 12 9.2" />
                </svg>
              </GlitchIcon>
            </span>
          </a>
        </div>
      </div>

      {/* Atmospheric Dark Spacer Canvas Zone */}
      <div style={{ height: 'clamp(7rem, 18vh, 13rem)', width: '100%', zIndex: 1 }} />
    </section>
  );
}
