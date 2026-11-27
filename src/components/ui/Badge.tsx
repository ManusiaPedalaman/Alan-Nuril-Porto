import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'cyan' | 'indigo' | 'emerald' | 'purple';
}

export function Badge({ children, variant = 'cyan', className, ...props }: BadgeProps) {
  const variantStyles = {
    cyan: {
      color: 'var(--accent-cyan)',
      background: 'rgba(56, 189, 248, 0.12)',
      border: '1px solid rgba(56, 189, 248, 0.25)',
    },
    indigo: {
      color: 'var(--accent-indigo)',
      background: 'rgba(99, 102, 241, 0.12)',
      border: '1px solid rgba(99, 102, 241, 0.25)',
    },
    emerald: {
      color: 'var(--accent-emerald)',
      background: 'rgba(16, 185, 129, 0.12)',
      border: '1px solid rgba(16, 185, 129, 0.25)',
    },
    purple: {
      color: 'var(--accent-purple)',
      background: 'rgba(168, 85, 247, 0.12)',
      border: '1px solid rgba(168, 85, 247, 0.25)',
    },
  };

  return (
    <span
      className={cn('ui-badge', className)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.25rem 0.65rem',
        fontSize: '0.78rem',
        fontWeight: 500,
        borderRadius: 'var(--radius-full)',
        ...variantStyles[variant],
      }}
      {...props}
    >
      {children}
    </span>
  );
}
