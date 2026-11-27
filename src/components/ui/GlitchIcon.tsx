'use client';

import React from 'react';

interface GlitchIconProps {
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onMouseEnter?: React.MouseEventHandler<HTMLSpanElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLSpanElement>;
}

/**
 * Digital horizontal-slice glitch wrapper (matching EFEK GLITCH.mp4):
 * - Triggers immediately when opening the website
 * - Repeats automatically every 10 seconds
 * - Continues playing even while the cursor hovers over the icon
 */
export function GlitchIcon({
  children,
  disabled = false,
  className = '',
  style,
  onMouseEnter,
  onMouseLeave,
}: GlitchIconProps) {
  if (disabled) {
    return <>{children}</>;
  }

  return (
    <span
      className={`andm-glitch-wrap ${className}`.trim()}
      style={style}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <span className="andm-glitch-base">{children}</span>
      <span className="andm-glitch-layer andm-glitch-slice-a" aria-hidden="true">
        {children}
      </span>
      <span className="andm-glitch-layer andm-glitch-slice-b" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

