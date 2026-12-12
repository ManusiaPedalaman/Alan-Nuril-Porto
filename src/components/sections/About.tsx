'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from '@/components/ui/AppLink';
import { SplitText } from '@/components/ui/SplitText';
import { PARTNER_LOGO_ITEMS, type PartnerLogoItem } from '@/data/partnerLogosData';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';
import { isPageActivityAllowed, subscribePageActivity } from '@/lib/performance';

const BIO_WORDS_EN = [
  'Hi,',
  "I'm",
  'Alan',
  'Nuril',
  'D.M.',
  'A',
  'tech',
  'enthusiast,',
  'graphic',
  'design',
  'and',
  'Web',
  'Developer.',
  'Mainly',
  'focused',
  'on',
  'Web',
  'Development',
  'and',
  'Visual',
  'Design.',
  'I',
  'love',
  'creating',
  'intuitive',
  'and',
  'visually',
  'appealing',
  'stuff',
  'like',
  'this.',
];

const BIO_WORDS_ID = [
  'Halo,',
  'saya',
  'Alan',
  'Nuril',
  'D.M.',
  'Seorang',
  'antusias',
  'teknologi,',
  'desain',
  'grafis,',
  'dan',
  'Pengembang',
  'Web.',
  'Fokus',
  'utama',
  'pada',
  'Pengembangan',
  'Web',
  'dan',
  'Desain',
  'Visual.',
  'Saya',
  'suka',
  'menciptakan',
  'karya',
  'yang',
  'intuitif',
  'dan',
  'menarik',
  'secara',
  'visual',
  'seperti',
  'ini.',
];

function buildTokens(wordsList: string[]) {
  let globalCharIndex = 0;
  const words = wordsList.map((word) => {
    const chars = Array.from(word).map((ch) => ({
      ch,
      index: globalCharIndex++,
    }));
    return { word, chars };
  });
  return { words, totalChars: globalCharIndex };
}

export function About() {
  const { language, setLanguage, t } = useLanguage();
  const { ref: sectionRef, isActive: isSectionActive } = useViewportActive<HTMLElement>();
  const { ref: techStageRef, isActive: isTechActive } = useViewportActive<HTMLDivElement>();
  const bioTokens = useMemo(
    () => buildTokens(language === 'id' ? BIO_WORDS_ID : BIO_WORDS_EN),
    [language]
  );
  const totalCharsRef = useRef(bioTokens.totalChars);
  totalCharsRef.current = bioTokens.totalChars;

  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const paraWrapRef = useRef<HTMLDivElement | null>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lastOpacitiesRef = useRef<number[]>([]);
  const caretRef = useRef<HTMLSpanElement | null>(null);
  const glitchCycleStateRef = useRef({ step: 0, itemCursor: 3 });
  const [isLight, setIsLight] = useState(false);
  const isLightRef = useRef(false);
  const [isTouchOrTablet, setIsTouchOrTablet] = useState(false);

  const [slotItems, setSlotItems] = useState<[PartnerLogoItem, PartnerLogoItem, PartnerLogoItem]>([
    PARTNER_LOGO_ITEMS[0],
    PARTNER_LOGO_ITEMS[1],
    PARTNER_LOGO_ITEMS[2],
  ]);
  const slotItemsRef = useRef(slotItems);
  slotItemsRef.current = slotItems;

  const [glitchingSlots, setGlitchingSlots] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);

  useEffect(() => {
    const initialLight = document.documentElement.dataset.theme === 'light';
    isLightRef.current = initialLight;
    setIsLight(initialLight);
    const onThemeChange = (e: Event) => {
      const nextLight = Boolean((e as CustomEvent<{ isLight: boolean }>).detail?.isLight);
      isLightRef.current = nextLight;
      setIsLight(nextLight);
    };
    window.addEventListener('andm-theme-change', onThemeChange);
    return () => window.removeEventListener('andm-theme-change', onThemeChange);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1024px), (hover: none), (pointer: coarse)');
    const updateMatch = () => {
      setIsTouchOrTablet(mq.matches);
    };
    updateMatch();
    mq.addEventListener('change', updateMatch);
    return () => mq.removeEventListener('change', updateMatch);
  }, []);

  // Viewport-Gated 3-Slot Sequential Partner Logo Cycling (only runs while showcase is visible)
  useEffect(() => {
    if (!isTechActive) {
      setGlitchingSlots([false, false, false]);
      return;
    }

    const preloadLogoForCurrentTheme = (item: PartnerLogoItem) => {
      if (typeof window === 'undefined') return;
      const urls = isLightRef.current
        ? [item.lightDefault, item.lightHover]
        : [item.darkDefault, item.darkHover];
      for (const src of urls) {
        const img = new window.Image();
        img.src = src;
      }
    };

    const timers: ReturnType<typeof setTimeout>[] = [];
    setGlitchingSlots([true, true, true]);

    const initClearTimer = setTimeout(() => {
      setGlitchingSlots([false, false, false]);
    }, 680);
    timers.push(initClearTimer);

    const cycleInterval = setInterval(() => {
      const cycleSt = glitchCycleStateRef.current;
      const activeSlot = cycleSt.step % 3;
      cycleSt.step += 1;

      const currentSlots = slotItemsRef.current;
      let candidate = PARTNER_LOGO_ITEMS[cycleSt.itemCursor % PARTNER_LOGO_ITEMS.length];
      for (let attempt = 0; attempt < PARTNER_LOGO_ITEMS.length; attempt++) {
        const probe = PARTNER_LOGO_ITEMS[(cycleSt.itemCursor + attempt) % PARTNER_LOGO_ITEMS.length];
        if (!currentSlots.some((s) => s.id === probe.id)) {
          candidate = probe;
          cycleSt.itemCursor = (cycleSt.itemCursor + attempt + 1) % PARTNER_LOGO_ITEMS.length;
          break;
        }
      }
      preloadLogoForCurrentTheme(candidate);

      setGlitchingSlots([activeSlot === 0, activeSlot === 1, activeSlot === 2]);

      const swapTimer = setTimeout(() => {
        setSlotItems((prev) => {
          const next: [PartnerLogoItem, PartnerLogoItem, PartnerLogoItem] = [
            prev[0],
            prev[1],
            prev[2],
          ];
          let resolved = candidate;
          if (prev.some((s, idx) => idx !== activeSlot && s.id === resolved.id)) {
            const fallback = PARTNER_LOGO_ITEMS.find((p) => !prev.some((s) => s.id === p.id));
            if (fallback) resolved = fallback;
          }
          next[activeSlot] = resolved;
          return next;
        });
      }, 260);
      timers.push(swapTimer);

      const settleTimer = setTimeout(() => {
        setGlitchingSlots([false, false, false]);
      }, 680);
      timers.push(settleTimer);
    }, 2000);

    return () => {
      clearInterval(cycleInterval);
      timers.forEach((id) => clearTimeout(id));
    };
  }, [isTechActive]);

  // On-Demand Bidirectional Scroll-Scrubbed Character Typing Reveal + Blinking Caret
  // Wakes immediately on scroll/resize/visibility/theme change and stops RAF once settled.
  useEffect(() => {
    let targetProgress = 0;
    let currentProgress = 0;
    let currCaretX = -9999;
    let currCaretY = 0;
    let caretInitialized = false;
    let isTrackVisible = false;
    let pageAllowed = isPageActivityAllowed();
    let rafId = 0;

    lastOpacitiesRef.current = new Array(totalCharsRef.current).fill(-1);

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      if (!isTrackVisible || !pageAllowed) {
        rafId = 0;
        return;
      }

      const total = totalCharsRef.current;
      const track = scrollTrackRef.current;
      const wrapEl = paraWrapRef.current;
      const caretEl = caretRef.current;
      if (!track || !wrapEl || !caretEl) {
        rafId = 0;
        return;
      }

      // Phase 1: Batch all DOM geometry reads before any style mutations
      const trackRect = track.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const pinnedDistance = Math.max(1, track.offsetHeight - vh);

      // Begin typing right as bio enters comfortable view, complete at 84% of sticky travel
      const startOffset = vh * 0.14;
      const raw = (startOffset - trackRect.top) / (pinnedDistance * 0.84 + startOffset);
      targetProgress = Math.max(0, Math.min(1, raw));

      currentProgress += (targetProgress - currentProgress) * 0.24;
      const progressDiff = Math.abs(targetProgress - currentProgress);
      if (progressDiff < 0.0005) {
        currentProgress = targetProgress;
      }

      const cursorFloat = currentProgress * total;
      const activeCount = Math.max(0, Math.min(total, Math.floor(cursorFloat + 0.35)));
      const anchorIdx = activeCount === 0 ? 0 : activeCount - 1;
      const anchorEl = charRefs.current[anchorIdx];

      let targetCaretX = currCaretX;
      let targetCaretY = currCaretY;
      let targetCaretH = 28;

      if (anchorEl) {
        const wrapRect = wrapEl.getBoundingClientRect();
        const charRect = anchorEl.getBoundingClientRect();
        targetCaretH = Math.max(16, charRect.height * 0.82);
        targetCaretY = charRect.top - wrapRect.top + (charRect.height - targetCaretH) * 0.52;
        if (activeCount === 0) {
          targetCaretX = charRect.left - wrapRect.left - 3.5;
        } else {
          targetCaretX = charRect.right - wrapRect.left + 2.2;
        }
      }

      // Phase 2: Batch DOM writes, skipping characters whose opacity hasn't meaningfully changed
      const lightNow = document.documentElement.dataset.theme === 'light';
      const minOpacity = lightNow ? 0.115 : 0.14;

      for (let i = 0; i < total; i++) {
        const el = charRefs.current[i];
        if (!el) continue;
        const t = Math.max(0, Math.min(1, (cursorFloat - i) / 0.85));
        const op = minOpacity + t * (1 - minOpacity);
        if (Math.abs(op - (lastOpacitiesRef.current[i] ?? -1)) >= 0.004) {
          lastOpacitiesRef.current[i] = op;
          el.style.opacity = op.toFixed(3);
        }
      }

      let caretSettled = true;
      if (anchorEl) {
        if (
          !caretInitialized ||
          Math.abs(targetCaretY - currCaretY) > 8 ||
          Math.abs(targetCaretX - currCaretX) > 64
        ) {
          currCaretX = targetCaretX;
          currCaretY = targetCaretY;
          caretInitialized = true;
        } else {
          const dx = targetCaretX - currCaretX;
          currCaretX += dx * 0.58;
          currCaretY = targetCaretY;
          if (Math.abs(dx) >= 0.25) {
            caretSettled = false;
          } else {
            currCaretX = targetCaretX;
          }
        }

        caretEl.style.height = `${targetCaretH.toFixed(1)}px`;
        caretEl.style.transform = `translate3d(${currCaretX.toFixed(1)}px, ${currCaretY.toFixed(1)}px, 0)`;
      }

      if (progressDiff >= 0.0005 || !caretSettled) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wakeLoop = () => {
      if (isTrackVisible && pageAllowed && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isTrackVisible = Boolean(entries[0]?.isIntersecting);
        if (isTrackVisible && pageAllowed) {
          wakeLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0, rootMargin: '20px 0px' }
    );
    if (scrollTrackRef.current) {
      observer.observe(scrollTrackRef.current);
    }

    const onScrollOrResize = () => wakeLoop();
    const onThemeSync = () => {
      lastOpacitiesRef.current.fill(-1);
      wakeLoop();
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('andm-theme-change', onThemeSync);
    const unsubActivity = subscribePageActivity((allowed) => {
      pageAllowed = allowed;
      if (isTrackVisible && pageAllowed) {
        wakeLoop();
      } else {
        stopLoop();
      }
    });

    return () => {
      stopLoop();
      unsubActivity();
      observer.disconnect();
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('andm-theme-change', onThemeSync);
    };
  }, [language]);

  return (
    <section
      ref={sectionRef}
      id="about"
      data-frame-active={isSectionActive ? 'true' : 'false'}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'clip',
      }}
    >
      {/* Tall Scroll-Scrubbed Sticky Viewport Stage (Matching Video 2) */}
      <div
        ref={scrollTrackRef}
        style={{
          position: 'relative',
          height: '225vh',
        }}
      >
        <div
          style={{
            position: 'sticky',
            top: 0,
            height: '100vh',
            width: '100%',
            maxWidth: '100%',
            overflowX: 'clip',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 1.5rem',
          }}
        >
          <div
            ref={paraWrapRef}
            style={{
              position: 'relative',
              width: '100%',
              minWidth: 0,
              maxWidth: '850px',
              margin: '0 auto',
              overflowWrap: 'break-word',
            }}
          >
            <p
              key={language}
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(1.32rem, 2.5vw, 2.08rem)',
                fontWeight: 300,
                lineHeight: 1.46,
                letterSpacing: '0.01em',
                textAlign: 'center',
                width: '100%',
                maxWidth: '100%',
                overflowWrap: 'break-word',
                margin: 0,
                color: isLight ? '#09090B' : '#FFFFFF',
                transition: 'color 0.25s ease',
              }}
            >
              {bioTokens.words.map((wObj, wIdx) => (
                <React.Fragment key={`${language}-${wObj.word}-${wIdx}`}>
                  <span className="about-bio-word">
                    {wObj.chars.map(({ ch, index }) => (
                      <span
                        key={`${language}-${index}`}
                        ref={(el) => {
                          charRefs.current[index] = el;
                        }}
                        style={{
                          opacity: 0.14,
                        }}
                      >
                        {ch}
                      </span>
                    ))}
                  </span>
                  {wIdx < bioTokens.words.length - 1 ? ' ' : ''}
                </React.Fragment>
              ))}
            </p>

            {/* Blinking Typing Cursor Tracking Each Character */}
            <span
              ref={caretRef}
              aria-hidden="true"
              className="about-typing-caret"
              style={{
                height: '1.15em',
                transform: 'translate3d(-9999px, 0, 0)',
              }}
            />

            {/* Language Selector Pill: EN | ID */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                marginTop: '1.85rem',
                position: 'relative',
                zIndex: 3,
              }}
            >
              <div
                className="lang-toggle-dock"
                role="group"
                aria-label="Language selection"
              >
                <button
                  type="button"
                  className={`lang-btn ${language === 'en' ? 'is-active' : ''}`}
                  onClick={() => setLanguage('en')}
                  aria-pressed={language === 'en'}
                >
                  EN
                </button>
                <span className="lang-divider" aria-hidden="true">
                  |
                </span>
                <button
                  type="button"
                  className={`lang-btn ${language === 'id' ? 'is-active' : ''}`}
                  onClick={() => setLanguage('id')}
                  aria-pressed={language === 'id'}
                >
                  ID
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Slot Sequential Glitch Partner Logo Showcase */}
      <div
        ref={techStageRef}
        className="tech-glitch-stage"
        data-frame-active={isTechActive ? 'true' : 'false'}
        style={{
          marginTop: '-2vh',
          paddingBottom: '3.6rem',
        }}
      >
        <div className="tech-glitch-row" aria-label="Partner logos">
          {slotItems.map((item, slotIdx) => {
            const isGlitching = glitchingSlots[slotIdx];
            const defaultSrc = isLight ? item.lightDefault : item.darkDefault;
            const hoverSrc = isLight ? item.lightHover : item.darkHover;
            const glitchSrc = isTouchOrTablet ? hoverSrc : defaultSrc;
            return (
              <div
                key={slotIdx}
                className={`tech-glitch-slot${isGlitching ? ' is-glitching' : ''}`}
              >
                <span className="tech-glitch-logo" tabIndex={0}>
                  <span className="tech-glitch-base">
                    <img
                      src={defaultSrc}
                      alt={item.alt}
                      className="tech-logo-img tech-logo-img-default"
                      decoding="async"
                      draggable={false}
                    />
                    <img
                      src={hoverSrc}
                      alt=""
                      aria-hidden="true"
                      className="tech-logo-img tech-logo-img-hover"
                      decoding="async"
                      draggable={false}
                    />
                  </span>
                  {isGlitching && (
                    <>
                      <span className="tech-glitch-layer tech-glitch-layer-a" aria-hidden="true">
                        <img
                          src={glitchSrc}
                          alt=""
                          className="tech-logo-img"
                          decoding="async"
                          draggable={false}
                        />
                      </span>
                      <span className="tech-glitch-layer tech-glitch-layer-b" aria-hidden="true">
                        <img
                          src={glitchSrc}
                          alt=""
                          className="tech-logo-img"
                          decoding="async"
                          draggable={false}
                        />
                      </span>
                    </>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Centered "MORE ABOUT ME" Action Pill -> /about (Matching video3.mp4 00:00 - 00:02) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          paddingBottom: '5.5rem',
        }}
      >
        <Link href="/about" className="more-about-pill">
          <SplitText text={t('about_more_btn')} />
        </Link>
      </div>
    </section>
  );
}
