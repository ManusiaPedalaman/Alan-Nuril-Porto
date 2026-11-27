'use client';

import { useEffect } from 'react';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { language } = useLanguage();
  const isId = language === 'id';

  useEffect(() => {
    console.error('[APPLICATION ERROR LOGGED]:', error.message);
  }, [error]);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '2rem',
      }}
    >
      <div
        className="glass-panel"
        style={{
          padding: '3rem 2.25rem',
          maxWidth: '520px',
          background: '#08080b',
          border: '1px solid rgba(255, 255, 255, 0.16)',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '3.25rem',
            lineHeight: 1,
            color: '#FE5631',
            marginBottom: '1rem',
          }}
        >
          ⚠
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-grotesk)',
            fontSize: '1.6rem',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
            marginBottom: '0.75rem',
            color: '#ffffff',
          }}
        >
          <SplitText text={isId ? 'Interupsi Sistem' : 'System Interruption'} immediate delay={40} />
        </h2>
        <p
          style={{
            color: 'rgba(255, 255, 255, 0.56)',
            fontSize: '0.88rem',
            marginBottom: '1.85rem',
            lineHeight: 1.6,
          }}
        >
          <SplitText
            text={
              isId
                ? 'Sistem keamanan kami menghentikan pemuatan komponen yang bermasalah untuk menjaga integritas sesi Anda.'
                : 'Our security boundary halted the affected component to preserve the integrity of your session.'
            }
            immediate
            delay={120}
          />
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => reset()}
            className="pill-btn"
            style={{
              background: '#ffffff',
              color: '#000000',
              borderColor: '#ffffff',
            }}
          >
            <span>
              <SplitText text={isId ? 'Muat Ulang' : 'Reload'} immediate delay={200} />
            </span>
            <span>→</span>
          </button>
          <button
            type="button"
            onClick={() => {
              window.location.href = '/';
            }}
            className="pill-btn"
          >
            <span>
              <SplitText text={isId ? 'Ke Beranda' : 'Back to Home'} immediate delay={240} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
