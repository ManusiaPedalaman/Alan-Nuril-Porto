'use client';

import { useLanguage } from '@/context/LanguageContext';

export default function Loading() {
  const { language } = useLanguage();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '1.25rem',
      }}
    >
      <div
        style={{
          width: '36px',
          height: '36px',
          border: '1.5px solid rgba(255, 255, 255, 0.14)',
          borderTopColor: '#ffffff',
          borderRadius: '50%',
          animation: 'spin 0.75s cubic-bezier(0.4, 0, 0.2, 1) infinite',
        }}
      />
      <span
        style={{
          color: 'rgba(255, 255, 255, 0.45)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.72rem',
          letterSpacing: '0.24em',
          textTransform: 'uppercase',
        }}
      >
        {language === 'id' ? 'Memuat Studio' : 'Initializing Studio'}
      </span>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
