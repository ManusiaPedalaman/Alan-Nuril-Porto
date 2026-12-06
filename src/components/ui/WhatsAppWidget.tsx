'use client';

import React, { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/config/site';
import { BrandMark } from '@/components/ui/BrandMark';
import { PrayerAlertModal } from '@/components/ui/PrayerAlertModal';
import { PrayerTimesCard } from '@/components/ui/PrayerTimesCard';
import { useLanguage } from '@/context/LanguageContext';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';

function WhatsAppIcon({
  size = 22,
  color = 'currentColor',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M20.52 3.48A11.82 11.82 0 0 0 12.05 0C5.49 0 .15 5.34.15 11.9c0 2.1.55 4.15 1.59 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.71 1.45h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.43-8.41ZM12.05 21.78h-.01a9.84 9.84 0 0 1-5.02-1.37l-.36-.21-3.75.98 1-3.66-.24-.37a9.85 9.85 0 0 1-1.51-5.25c0-5.44 4.43-9.87 9.89-9.87 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.98c0 5.45-4.43 9.87-9.88 9.87Zm5.42-7.39c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Floating WhatsApp quick-chat launcher using the ANDM logo.
 * Desktop (>=1025px): bottom-right corner with prompt pill.
 * Mobile/Tablet (<=1024px): circular button docked beside the bottom navbar pill.
 */
export function WhatsAppWidget({ isLight }: { isLight: boolean }) {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prayer = usePrayerTimes();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  const waUrl = `https://wa.me/${siteConfig.links.whatsapp}?text=${encodeURIComponent(
    t('wa_prefill')
  )}`;

  const locationLabel = prayer.schedule
    ? `${prayer.schedule.city}, ${prayer.schedule.country}`
    : t('prayer_loading_loc');

  return (
    <>
      <div
        ref={containerRef}
        className={`andm-wa-root${isOpen ? ' is-open' : ''}`}
      >
      {/* Conversation Popover Card */}
      <div
        id="andm-wa-popover"
        role="dialog"
        aria-label={t('wa_header_title')}
        aria-hidden={!isOpen}
        className={`andm-wa-popover${isOpen ? ' is-open' : ''}`}
      >
        <div className="andm-wa-header">
          <div className="andm-wa-header-icon">
            <WhatsAppIcon size={26} color="#ffffff" />
          </div>
          <div className="andm-wa-header-text">
            <h3>{t('wa_header_title')}</h3>
            <p>{t('wa_header_sub')}</p>
          </div>
        </div>

        <div className="andm-wa-body">
          <PrayerTimesCard
            schedule={prayer.schedule}
            nextPrayer={prayer.nextPrayer}
            formattedDate={prayer.formattedDate}
            optedOut={prayer.optedOut}
            isLocalhost={prayer.isLocalhost}
            onTestAdzan={prayer.triggerTestAlert}
            onReEnable={prayer.reEnableReminders}
          />

          <div className="andm-wa-divider" aria-hidden="true" />

          <p className="andm-wa-reply-note">{t('wa_reply_note')}</p>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="andm-wa-contact-card"
            onClick={() => setIsOpen(false)}
          >
            <span className="andm-wa-avatar" aria-hidden="true">
              <BrandMark
                variant="logo"
                tone="mono"
                glitch={false}
                height={17}
                ariaLabel="ANDM"
              />
              <span className="andm-wa-online-dot" />
            </span>

            <span className="andm-wa-contact-meta">
              <span className="andm-wa-contact-name">Alan Nuril (ANDM)</span>
              <span className="andm-wa-contact-role">{t('wa_role')}</span>
            </span>

            <span className="andm-wa-send-icon" aria-hidden="true">
              <WhatsAppIcon size={20} color="#25D366" />
            </span>
          </a>
        </div>
      </div>

      {/* Launcher Row: Desktop Prompt Bubble + Circular ANDM Button */}
      <div className="andm-wa-launcher">
        <button
          type="button"
          className="andm-wa-bubble"
          onClick={() => setIsOpen(true)}
          aria-hidden={isOpen}
          tabIndex={isOpen ? -1 : 0}
        >
          <span>{t('wa_prompt_prefix')}</span> <strong>{t('wa_prompt_cta')}</strong>
        </button>

        <button
          type="button"
          className="andm-wa-fab"
          aria-expanded={isOpen}
          aria-controls="andm-wa-popover"
          aria-label={isOpen ? t('wa_aria_close') : t('wa_aria_open')}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span className="andm-wa-fab-icon is-logo" aria-hidden="true">
            <BrandMark
              variant="logo"
              tone={isLight ? 'dark' : 'mono'}
              hoverAccent={true}
              glitch={false}
              height={18}
              ariaLabel="ANDM WhatsApp"
            />
          </span>
          <span className="andm-wa-fab-icon is-close" aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4 4L16 16M16 4L4 16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </button>
      </div>
      </div>

      <PrayerAlertModal
        activeAlert={prayer.activeAlert}
        locationLabel={locationLabel}
        audioStatus={prayer.audioStatus}
        missingCloseSeconds={prayer.missingCloseSeconds}
        onToggleAudio={prayer.toggleAudio}
        onOptOutNonMuslim={prayer.optOutNonMuslim}
      />
    </>
  );
}
