'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { assetUrl } from '@/lib/assets';
import { ALL_PROJECTS } from './projectsData';

export * from './projectsData';

export function ProjectMockupArt({ projectId }: { projectId: string }) {
  const { language } = useLanguage();
  const isId = language === 'id';
  const project = ALL_PROJECTS.find((p) => p.id === projectId);

  if (project?.imageSrc) {
    return (
      <img
        src={project.imageSrc}
        alt={`${project.title} preview`}
        loading="lazy"
        decoding="async"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'top center',
          display: 'block',
        }}
      />
    );
  }

  // Live-faithful Storefront Preview using Bacold's compressed hero photo (/projects/bacold-bg.jpg)
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#09090B',
        fontFamily: 'var(--font-sans)',
        userSelect: 'none',
      }}
    >
      <img
        src={assetUrl('/projects/bacold-bg.jpg')}
        alt="Bacold Frozen Food preview"
        loading="lazy"
        decoding="async"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          display: 'block',
          filter: 'brightness(0.76)',
        }}
      />

      {/* Bacold Top Promo Bar + White Navbar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 2,
        }}
      >
        <div
          style={{
            background: '#82AE46',
            color: '#FFFFFF',
            fontSize: '7px',
            padding: '3px 12px',
            display: 'flex',
            justifyContent: 'space-between',
            letterSpacing: '0.03em',
          }}
        >
          <span>+62 858-1234-5678</span>
          <span>
            {isId
              ? 'Pengiriman 3-5 hari kerja & Pengembalian Gratis'
              : '3-5 Business Days Delivery & Free Returns'}
          </span>
        </div>
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            padding: '6px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              color: '#82AE46',
              fontWeight: 800,
              fontSize: '10px',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            BACOLD
          </span>
          <div
            style={{
              display: 'flex',
              gap: '8px',
              fontSize: '6.8px',
              fontWeight: 600,
              color: '#18181B',
              textTransform: 'uppercase',
            }}
          >
            <span style={{ color: '#82AE46' }}>{isId ? 'Beranda' : 'Home'}</span>
            <span>{isId ? 'Belanja' : 'Shop'}</span>
            <span>{isId ? 'Tentang' : 'About'}</span>
            <span>{isId ? 'Kontak' : 'Contact'}</span>
          </div>
        </div>
      </div>

      {/* Centered Hero Copy Overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          paddingTop: '34px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          paddingInline: '16px',
          background:
            'radial-gradient(circle at center, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.48) 100%)',
        }}
      >
        <span
          style={{
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: 'clamp(11px, 1.5vw, 15px)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            lineHeight: 1.22,
            textShadow: '0 2px 12px rgba(0,0,0,0.65)',
          }}
        >
          {isId
            ? '100% Makanan Beku Segar & Orisinal'
            : '100% Fresh & Original Frozen Foods'}
        </span>
        <span
          style={{
            marginTop: '4px',
            color: 'rgba(255, 255, 255, 0.88)',
            fontSize: '8px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          {isId
            ? 'Kami Menyediakan Makanan Dingin / Beku'
            : 'We Provide Quality Chilled & Frozen Foods'}
        </span>
        <span
          style={{
            marginTop: '9px',
            padding: '4px 12px',
            borderRadius: '999px',
            background: '#82AE46',
            color: '#FFFFFF',
            fontSize: '7.5px',
            fontWeight: 700,
            letterSpacing: '0.04em',
          }}
        >
          {isId ? 'Belanja Sekarang' : 'Shop Now'}
        </span>
      </div>
    </div>
  );
}
