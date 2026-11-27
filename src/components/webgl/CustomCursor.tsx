'use client';

import React, { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX - 3}px, ${mouseY - 3}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const customAttr = target?.closest('[data-cursor]')?.getAttribute('data-cursor') || '';
      const clickable = Boolean(
        target?.closest('a, button, [role="button"], input, textarea, .work-row, .sticker-badge-item')
      );

      setLabel(customAttr);
      setIsExpanded(clickable || Boolean(customAttr));
    };

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        const size = label ? 64 : isExpanded ? 44 : 28;
        ringRef.current.style.width = `${size}px`;
        ringRef.current.style.height = `${size}px`;
        ringRef.current.style.transform = `translate3d(${ringX - size / 2}px, ${ringY - size / 2}px, 0)`;
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
    };
  }, [isExpanded, label]);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="custom-cursor-el"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: '#ffffff',
          mixBlendMode: 'difference',
          pointerEvents: 'none',
          zIndex: 9999,
          willChange: 'transform',
        }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="custom-cursor-el"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          border: label ? 'none' : '1px solid rgba(255, 255, 255, 0.55)',
          background: label ? '#ffffff' : isExpanded ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
          color: '#000000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.56rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          mixBlendMode: label ? 'normal' : 'difference',
          pointerEvents: 'none',
          zIndex: 9998,
          transition: 'width 0.22s ease, height 0.22s ease, background 0.22s ease',
          willChange: 'transform, width, height',
        }}
      >
        {label}
      </div>
      <style>{`
        @media (hover: none), (pointer: coarse) {
          .custom-cursor-el {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}

