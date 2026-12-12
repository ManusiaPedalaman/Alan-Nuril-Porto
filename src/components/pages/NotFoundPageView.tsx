import React from 'react';
import Link from '@/components/ui/AppLink';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';

export function NotFoundPageView() {
  const { language } = useLanguage();
  const isId = language === 'id';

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
          padding: '3.25rem 2.25rem',
          maxWidth: '480px',
          background: '#08080b',
          border: '1px solid rgba(255, 255, 255, 0.16)',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '4.5rem',
            lineHeight: 0.95,
            color: '#FE5631',
            marginBottom: '0.75rem',
          }}
        >
          <SplitText text="404" immediate step={40} />
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-grotesk)',
            fontSize: '1.5rem',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
            marginBottom: '0.75rem',
            color: '#ffffff',
          }}
        >
          <SplitText text={isId ? 'Halaman Tidak Ditemukan' : 'Page Not Found'} immediate delay={80} />
        </h1>
        <p
          style={{
            color: 'rgba(255, 255, 255, 0.56)',
            fontSize: '0.88rem',
            lineHeight: 1.6,
            marginBottom: '2rem',
          }}
        >
          <SplitText
            text={
              isId
                ? 'Tautan yang Anda tuju mungkin telah dipindahkan, dihapus, atau tidak pernah ada.'
                : 'The link you followed may have been moved, deleted, or never existed.'
            }
            immediate
            delay={140}
          />
        </p>
        <Link
          href="/"
          className="pill-btn"
          style={{
            background: '#ffffff',
            color: '#000000',
            borderColor: '#ffffff',
          }}
        >
          <span>
            <SplitText text={isId ? 'Kembali ke Beranda' : 'Back to Home'} immediate delay={220} />
          </span>
          <span>→</span>
        </Link>
      </div>
    </div>
  );
}
