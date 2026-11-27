'use client';

import { useEffect, useRef, useState } from 'react';
import { isPageActivityAllowed, subscribePageActivity } from '@/lib/performance';

export function useViewportActive<T extends HTMLElement = HTMLElement>(options?: {
  rootMargin?: string;
  allowDuringPreloader?: boolean;
}) {
  const ref = useRef<T | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [isPageAllowed, setIsPageAllowed] = useState(false);

  const rootMargin = options?.rootMargin ?? '20px 0px';
  const allowDuringPreloader = Boolean(options?.allowDuringPreloader);

  useEffect(() => {
    const computeAllowed = () => {
      if (typeof document === 'undefined') return false;
      if (document.hidden) return false;
      return allowDuringPreloader || isPageActivityAllowed();
    };

    setIsPageAllowed(computeAllowed());
    return subscribePageActivity(() => {
      setIsPageAllowed(computeAllowed());
    });
  }, [allowDuringPreloader]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return {
    ref,
    isActive: isInView && isPageAllowed,
    isInView,
  };
}
