'use client';

import React, { useEffect, useState } from 'react';
import { BrandMark } from '@/components/ui/BrandMark';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

export function QuoteSection() {
  const { language, t } = useLanguage();
  const { ref: sectionRef, isActive } = useViewportActive<HTMLElement>();
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    setIsLight(document.documentElement.dataset.theme === 'light');
    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ isLight: boolean }>).detail;
      setIsLight(Boolean(detail?.isLight));
    };
    window.addEventListener('andm-theme-change', onThemeChange);
    return () => window.removeEventListener('andm-theme-change', onThemeChange);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="quote"
      className="perf-lazy-section"
      data-frame-active={isActive ? 'true' : 'false'}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        paddingTop: '7rem',
        paddingBottom: '8rem',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Giant Full-Bleed Brutalist Watermark: QUOTE (Proper line-height & padding so letters are never clipped) */}
        <div
          className="brutalist-watermark"
          aria-hidden="true"
          style={{
            fontSize: 'clamp(5rem, 20.5vw, 18.5rem)',
            lineHeight: 1.05,
            padding: '0.12em 0',
          }}
        >
          <SplitText text={t('quote_watermark')} ghost={false} step={40} duration={660} />
        </div>

        {/* Centered Editorial Quote Overlay */}
        <div
          className="container-narrow"
          style={{
            marginTop: 'clamp(-4.2rem, -8.5vw, -7.2rem)',
            textAlign: 'center',
            position: 'relative',
            zIndex: 2,
          }}
        >
          {/* Ragick Slanted Double Quotation Symbol */}
          <div
            aria-hidden="true"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.8rem, 4.5vw, 3.8rem)',
              lineHeight: 0.75,
              color: 'var(--text-primary)',
              marginBottom: '0.65rem',
              transition: 'color 0.25s ease',
            }}
          >
            &ldquo;
          </div>

          <blockquote
            style={{
              fontFamily: 'var(--font-grotesk)',
              fontSize: 'clamp(1.45rem, 3.1vw, 2.55rem)',
              fontWeight: 700,
              lineHeight: 1.22,
              letterSpacing: '-0.035em',
              color: 'var(--text-primary)',
              maxWidth: '680px',
              margin: '0 auto 1.5rem',
              transition: 'color 0.25s ease',
            }}
          >
            <SplitText
              text={
                language === 'id'
                  ? 'Jika tidak ingin tergantikan,\nbelajarlah mengendalikan.'
                  : "If you don't want to be replaced,\nlearn to take control."
              }
              delay={100}
              step={22}
            />
          </blockquote>

          <cite
            style={{
              fontStyle: 'normal',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              color: 'var(--text-subtle)',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.88rem',
              letterSpacing: '0.04em',
              transition: 'color 0.25s ease',
            }}
          >
            <span>&mdash;</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              <SplitText text="Alan Nuril" delay={320} />
            </span>
          </cite>
        </div>
      </div>
    </section>
  );
}
