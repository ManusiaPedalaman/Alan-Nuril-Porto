'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from '@/components/ui/AppLink';
import { siteConfig } from '@/config/site';
import {
  getLocalizedProject,
  HOME_SELECTED_WORKS,
  ProjectMockupArt,
} from '@/data/projects';
import { BrandMark } from '@/components/ui/BrandMark';
import { GlitchIcon } from '@/components/ui/GlitchIcon';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

export function Projects() {
  const { language, t } = useLanguage();
  const { ref: sectionRef, isActive } = useViewportActive<HTMLElement>();
  const isSectionActiveRef = useRef(false);
  isSectionActiveRef.current = isActive;

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isTouchOrTablet, setIsTouchOrTablet] = useState(false);
  const isTouchOrTabletRef = useRef(false);
  const [autoActiveIdx, setAutoActiveIdx] = useState<number>(0);
  const autoActiveIdxRef = useRef<number>(0);
  const [lastActiveIdx, setLastActiveIdx] = useState<number>(0);
  const [currentYear, setCurrentYear] = useState<number>(() => new Date().getFullYear());

  useEffect(() => {
    const syncYear = () => {
      if (document.hidden) return;
      const y = new Date().getFullYear();
      setCurrentYear((prev) => (prev === y ? prev : y));
    };
    const timer = window.setInterval(syncYear, 10000);
    return () => window.clearInterval(timer);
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
    if (!isTouchOrTablet || !isActive) return;
    const interval = window.setInterval(() => {
      setAutoActiveIdx((prev) => {
        const next = (prev + 1) % HOME_SELECTED_WORKS.length;
        autoActiveIdxRef.current = next;
        return next;
      });
    }, 3000);
    return () => window.clearInterval(interval);
  }, [isTouchOrTablet, isActive]);

  const previewRef = useRef<HTMLDivElement | null>(null);
  const listWrapRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLElement | null)[]>([]);
  const previewLoopRef = useRef<{ rafId: number; wake: (() => void) | null }>({
    rafId: 0,
    wake: null,
  });
  const pointerRef = useRef({
    targetX: 0,
    targetY: 0,
    currX: 0,
    currY: 0,
    initialized: false,
    active: false,
  });

  const effectiveActiveIdx = isTouchOrTablet ? (hoveredIdx ?? autoActiveIdx) : hoveredIdx;

  useEffect(() => {
    if (effectiveActiveIdx !== null) {
      setLastActiveIdx(effectiveActiveIdx);
    }
    if (!isTouchOrTablet) {
      pointerRef.current.active = hoveredIdx !== null;
    }
    previewLoopRef.current.wake?.();
  }, [effectiveActiveIdx, hoveredIdx, isTouchOrTablet, isActive]);

  useEffect(() => {
    const loopState = previewLoopRef.current;

    const stopLoop = () => {
      if (loopState.rafId) {
        cancelAnimationFrame(loopState.rafId);
        loopState.rafId = 0;
      }
    };

    const animatePreview = () => {
      const st = pointerRef.current;
      const el = previewRef.current;
      if (!el) {
        loopState.rafId = 0;
        return;
      }

      if (!isSectionActiveRef.current) {
        st.active = false;
        el.style.opacity = '0';
        loopState.rafId = 0;
        return;
      }

      const cardW = el.offsetWidth || 252;
      const cardH = el.offsetHeight || 158;

      if (isTouchOrTabletRef.current) {
        const rowEl = rowRefs.current[autoActiveIdxRef.current];
        const listEl = listWrapRef.current;
        if (rowEl && listEl) {
          const rowRect = rowEl.getBoundingClientRect();
          const listRect = listEl.getBoundingClientRect();
          const inView = listRect.bottom > 80 && listRect.top < window.innerHeight - 80;
          st.targetX = rowRect.right - cardW * 0.5 - 10;
          st.targetY = rowRect.top + rowRect.height * 0.5;
          if (!st.initialized) {
            st.currX = st.targetX;
            st.currY = st.targetY;
            st.initialized = true;
          }
          st.active = inView;
        } else {
          st.active = false;
        }
      }

      const dx = st.targetX - st.currX;
      const dy = st.targetY - st.currY;
      st.currX += dx * 0.16;
      st.currY += dy * 0.16;

      const dynamicTilt = 4.5 + Math.max(-5.5, Math.min(5.5, dx * 0.035));
      const scale = st.active ? 1 : 0.72;
      el.style.transform = `translate3d(${(st.currX - cardW * 0.5).toFixed(1)}px, ${(
        st.currY -
        cardH * 0.5
      ).toFixed(1)}px, 0) rotate(${dynamicTilt.toFixed(2)}deg) scale(${scale})`;
      el.style.opacity = st.active ? '1' : '0';

      const posSettled = Math.abs(dx) < 0.35 && Math.abs(dy) < 0.35;
      if (!st.active && posSettled) {
        loopState.rafId = 0;
        return;
      }

      loopState.rafId = requestAnimationFrame(animatePreview);
    };

    const wake = () => {
      if (!isSectionActiveRef.current) {
        stopLoop();
        if (previewRef.current) previewRef.current.style.opacity = '0';
        return;
      }
      if ((pointerRef.current.active || isTouchOrTabletRef.current) && !loopState.rafId) {
        loopState.rafId = requestAnimationFrame(animatePreview);
      }
    };

    loopState.wake = wake;
    wake();

    return () => {
      loopState.wake = null;
      stopLoop();
    };
  }, []);

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (isTouchOrTabletRef.current || !isSectionActiveRef.current) return;
    const st = pointerRef.current;
    st.targetX = e.clientX;
    st.targetY = e.clientY;
    if (!st.initialized) {
      st.currX = e.clientX;
      st.currY = e.clientY;
      st.initialized = true;
    }
    previewLoopRef.current.wake?.();
  };

  const activeWork = HOME_SELECTED_WORKS[effectiveActiveIdx ?? lastActiveIdx] ?? HOME_SELECTED_WORKS[0];

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-frame-active={isActive ? 'true' : 'false'}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'clip',
        paddingTop: '3.5rem',
        paddingBottom: '6rem',
      }}
      onMouseMove={handlePointerMove}
    >
      {/* Floating Tilted Project UI Mockup Card on Row Hover (Matching video3.mp4 00:19 - 00:29) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className="work-floating-mockup"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '252px',
          height: '158px',
          borderRadius: '10px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.22)',
          boxShadow: '0 22px 50px rgba(0, 0, 0, 0.55)',
          pointerEvents: 'none',
          zIndex: 65,
          opacity: 0,
          transition: 'opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {isActive && activeWork && <ProjectMockupArt projectId={activeWork.id} />}
      </div>

      {/* Giant Edge-to-Edge Brutalist Watermark: MY WORKS */}
      <div
        className="brutalist-watermark"
        aria-hidden="true"
        style={{
          fontSize: 'clamp(3.6rem, 15.2vw, 14.5rem)',
          marginBottom: '1.25rem',
        }}
      >
        <SplitText text={t('works_watermark')} ghost={false} step={36} duration={640} />
      </div>

      {/* Subtle Edge Meta Header */}
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
          fontSize: '0.68rem',
          fontFamily: 'var(--font-mono)',
          letterSpacing: '0.16em',
          color: 'var(--text-subtle)',
          textTransform: 'uppercase',
          transition: 'color 0.25s ease',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
          <BrandMark variant="horizontal" hoverAccent height={15} ariaLabel="ANDM" />
          <span style={{ opacity: 0.8 }}>
            <SplitText text="/ 04" delay={60} />
          </span>
        </span>
        <span>
          <SplitText
            text={`${t('works_selected')} — 2024/${String(currentYear).slice(-2)}`}
            delay={90}
          />
        </span>
      </div>

      {/* Minimalist Brutalist Works Index with Full Contrast Row Fill on Hover */}
      <div className="container-narrow">
        <div ref={listWrapRef} role="list" className="works-list-wrap">
          {HOME_SELECTED_WORKS.map((rawWork, idx) => {
            const work = getLocalizedProject(rawWork, language);
            const isRowActive = effectiveActiveIdx === idx;
            return (
              <Link
                key={work.id}
                href={`/projects/${rawWork.id}`}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                role="listitem"
                className={`work-row${isRowActive ? ' is-active' : ''}`}
                onMouseEnter={(e) => {
                  if (isTouchOrTabletRef.current) return;
                  pointerRef.current.targetX = e.clientX;
                  pointerRef.current.targetY = e.clientY;
                  if (!pointerRef.current.initialized) {
                    pointerRef.current.currX = e.clientX;
                    pointerRef.current.currY = e.clientY;
                    pointerRef.current.initialized = true;
                  }
                  setHoveredIdx(idx);
                }}
                onMouseLeave={() => {
                  if (isTouchOrTabletRef.current) return;
                  setHoveredIdx((prev) => (prev === idx ? null : prev));
                }}
              >
                <div className="work-row-copy">
                  <h2 className="work-row-title">
                    <SplitText text={work.title} delay={idx * 55} />
                  </h2>
                  <p className="work-row-sub">
                    <SplitText text={work.shortSubtitle} delay={idx * 55 + 65} />
                  </p>
                </div>

                <span
                  className="work-arrow"
                  aria-hidden="true"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.35rem',
                    lineHeight: 1,
                  }}
                >
                  <GlitchIcon>→</GlitchIcon>
                </span>
              </Link>
            );
          })}
        </div>

        {/* View All Projects Link -> /projects */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginTop: '2.6rem',
          }}
        >
          <Link href="/projects" className="more-about-pill">
            <SplitText text={t('works_all_projects_btn')} />
          </Link>
        </div>

        {/* Centered Social Pill Dock + Right Utility Button */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: '3.75rem',
            gap: '0.65rem',
          }}
        >
          <span
            style={{
              fontSize: '0.68rem',
              letterSpacing: '0.08em',
              color: 'var(--text-subtle)',
              transition: 'color 0.25s ease',
            }}
          >
            <SplitText text={t('works_find_me')} />
          </span>

          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <div className="social-dock">
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="social-dock-link"
              >
                <GlitchIcon>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.1.79-.25.79-.56v-2.02c-3.2.7-3.87-1.39-3.87-1.39-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                  </svg>
                </GlitchIcon>
              </a>

              <a
                href={siteConfig.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="social-dock-link"
              >
                <GlitchIcon>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                  </svg>
                </GlitchIcon>
              </a>

              <a
                href={siteConfig.links.instagram || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="social-dock-link"
              >
                <GlitchIcon>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </GlitchIcon>
              </a>

              <a
                href={siteConfig.links.pinterest || 'https://pinterest.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pinterest"
                className="social-dock-link"
              >
                <GlitchIcon>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345-.09.375-.291 1.199-.334 1.357-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12Z" />
                  </svg>
                </GlitchIcon>
              </a>

              <a
                href={siteConfig.links.discord || 'https://discord.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Discord"
                className="social-dock-link"
              >
                <GlitchIcon>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
                  </svg>
                </GlitchIcon>
              </a>

              <a
                href={`mailto:${siteConfig.links.email}`}
                aria-label="Email"
                className="social-dock-link"
              >
                <GlitchIcon>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </GlitchIcon>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
