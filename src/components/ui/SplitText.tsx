'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface SplitTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  step?: number;
  maxSweep?: number;
  duration?: number;
  ghost?: boolean;
  immediate?: boolean;
  mode?: 'auto' | 'chars' | 'words';
}

interface CharToken {
  ch: string;
  index: number;
}

type LineToken =
  | { type: 'space'; value: string; key: string }
  | { type: 'word'; chars: CharToken[]; key: string };

// Shared module-level observers/listeners so pages do not spawn dozens of observers
const visibilityCallbacks = new Map<Element, () => void>();
let sharedObserver: IntersectionObserver | null = null;

function observeVisibility(el: Element, onEnter: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    onEnter();
    return () => {};
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = visibilityCallbacks.get(entry.target);
            if (cb) {
              visibilityCallbacks.delete(entry.target);
              sharedObserver?.unobserve(entry.target);
              cb();
            }
          }
        }
      },
      { threshold: 0, rootMargin: '20px 0px' }
    );
  }
  visibilityCallbacks.set(el, onEnter);
  sharedObserver.observe(el);
  return () => {
    visibilityCallbacks.delete(el);
    sharedObserver?.unobserve(el);
  };
}

const preloaderListeners = new Set<() => void>();
let preloaderListenerAttached = false;

function subscribePreloaderReveal(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  preloaderListeners.add(cb);
  if (!preloaderListenerAttached) {
    preloaderListenerAttached = true;
    window.addEventListener('andm-preloader-revealed', () => {
      for (const listener of preloaderListeners) {
        listener();
      }
    });
  }
  return () => {
    preloaderListeners.delete(cb);
  };
}

export function SplitText({
  text,
  className,
  style,
  delay = 0,
  step = 26,
  maxSweep = 640,
  duration = 560,
  ghost = true,
  immediate = false,
  mode = 'auto',
}: SplitTextProps) {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const inViewRef = useRef<boolean>(Boolean(immediate));
  const [revealed, setRevealed] = useState(false);
  const [settled, setSettled] = useState(false);
  const [allowTextSwap, setAllowTextSwap] = useState(false);

  const { lines, rawLines, perCharMs, totalChars } = useMemo(() => {
    const splitLines = text.split('\n');
    const useWordTokens = mode === 'words' || (mode === 'auto' && text.length > 72);
    let globalIdx = 0;

    const parsedLines: LineToken[][] = splitLines.map((lineStr, lineIdx) => {
      const parts = lineStr.split(/( +)/);
      const tokens: LineToken[] = [];

      parts.forEach((part, partIdx) => {
        if (!part) return;
        if (/^ +$/.test(part)) {
          tokens.push({ type: 'space', value: part, key: `s-${lineIdx}-${partIdx}` });
        } else {
          const chars: CharToken[] = useWordTokens
            ? [{ ch: part, index: globalIdx++ }]
            : Array.from(part).map((ch) => ({
                ch,
                index: globalIdx++,
              }));
          tokens.push({ type: 'word', chars, key: `w-${lineIdx}-${partIdx}` });
        }
      });

      return tokens;
    });

    const computedStep = Math.min(step, Math.max(6, Math.round(maxSweep / Math.max(1, globalIdx))));
    return { lines: parsedLines, rawLines: splitLines, perCharMs: computedStep, totalChars: globalIdx };
  }, [text, step, maxSweep, mode]);

  useEffect(() => {
    if (!revealed) {
      setSettled(false);
      setAllowTextSwap(false);
      return;
    }
    const settleAfterMs = delay + Math.max(0, totalChars - 1) * perCharMs + duration + 100;
    const timer = window.setTimeout(() => {
      const rootEl = document.documentElement;
      const isTranslated =
        rootEl.classList.contains('translated-ltr') ||
        rootEl.classList.contains('translated-rtl') ||
        Boolean(rootRef.current?.querySelector('font'));
      setSettled(true);
      setAllowTextSwap(!isTranslated);
    }, settleAfterMs);
    return () => window.clearTimeout(timer);
  }, [revealed, delay, totalChars, perCharMs, duration]);

  useEffect(() => {
    if (immediate) {
      inViewRef.current = true;
    }

    let rafId = 0;
    let timerId = 0;
    let isDisposed = false;

    const tryReveal = (extraDelay = 0) => {
      if (isDisposed || !inViewRef.current) return;
      if (document.documentElement.dataset.preloaderActive === 'true') return;

      if (extraDelay > 0) {
        window.clearTimeout(timerId);
        timerId = window.setTimeout(() => {
          if (!isDisposed) {
            setRevealed(true);
          }
        }, extraDelay);
      } else {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          if (!isDisposed) {
            setRevealed(true);
          }
        });
      }
    };

    const unsubReveal = subscribePreloaderReveal(() => {
      tryReveal(90);
    });

    let unobserve: (() => void) | null = null;
    const node = rootRef.current;

    if (immediate) {
      tryReveal(0);
    } else if (node) {
      unobserve = observeVisibility(node, () => {
        inViewRef.current = true;
        tryReveal(0);
      });
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      unsubReveal();
      unobserve?.();
    };
  }, [immediate]);

  return (
    <span
      ref={rootRef}
      className={`st-root${revealed ? ' is-revealed' : ''}${settled ? ' is-settled' : ''}${
        ghost ? '' : ' is-no-ghost'
      }${className ? ` ${className}` : ''}`}
      style={{ ...style, '--st-dur': `${duration}ms` } as React.CSSProperties}
    >
      <span className="sr-only" translate="no">
        {text}
      </span>
      {allowTextSwap ? (
        <span aria-hidden="true">
          {rawLines.map((lineStr, lineIdx) => (
            <React.Fragment key={`sl-${lineIdx}`}>
              {lineStr}
              {lineIdx < rawLines.length - 1 && <br />}
            </React.Fragment>
          ))}
        </span>
      ) : (
        <span key={text} aria-hidden="true">
          {lines.map((lineTokens, lineIdx) => (
            <React.Fragment key={`l-${lineIdx}`}>
              {lineTokens.map((token) =>
                token.type === 'space' ? (
                  <React.Fragment key={token.key}>{token.value}</React.Fragment>
                ) : (
                  <span key={token.key} className="st-word">
                    {token.chars.map((c) => (
                      <span
                        key={`${token.key}-${c.index}`}
                        className="st-char-mask"
                        data-char={c.ch}
                        style={{ '--char-delay': `${delay + c.index * perCharMs}ms` } as React.CSSProperties}
                      >
                        <span className="st-char">{c.ch}</span>
                      </span>
                    ))}
                  </span>
                )
              )}
              {lineIdx < lines.length - 1 && <br />}
            </React.Fragment>
          ))}
        </span>
      )}
    </span>
  );
}
