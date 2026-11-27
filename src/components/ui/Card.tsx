import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  interactive?: boolean;
}

export function Card({ children, className, interactive = false, style, ...props }: CardProps) {
  return (
    <div
      className={cn('glass-panel', interactive && 'interactive-card', className)}
      style={{
        padding: '1.75rem',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
