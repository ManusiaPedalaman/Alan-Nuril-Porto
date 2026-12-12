'use client';

import React, { useState } from 'react';
import type {
  NextPrayerInfo,
  PrayerKey,
  PrayerScheduleData,
} from '@/hooks/usePrayerTimes';
import { type Translations, useLanguage } from '@/context/LanguageContext';

interface PrayerTimesCardProps {
  schedule: PrayerScheduleData | null;
  nextPrayer: NextPrayerInfo;
  formattedDate: string;
  optedOut: boolean;
  isLocalhost: boolean;
  onTestAdzan: () => void;
  onReEnable: () => void;
}

const PRAYER_SLOTS: { key: PrayerKey; labelKey: keyof Translations }[] = [
  { key: 'subuh', labelKey: 'prayer_subuh' },
  { key: 'terbit', labelKey: 'prayer_terbit' },
  { key: 'dzuhur', labelKey: 'prayer_dzuhur' },
  { key: 'ashar', labelKey: 'prayer_ashar' },
  { key: 'maghrib', labelKey: 'prayer_maghrib' },
  { key: 'isya', labelKey: 'prayer_isya' },
];

function PrayerPhaseIcon({ prayer }: { prayer: PrayerKey }) {
  if (prayer === 'maghrib' || prayer === 'isya') {
    return (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20.4 14.2A7.8 7.8 0 0 1 9.8 3.6a7.8 7.8 0 1 0 10.6 10.6Z" />
      </svg>
    );
  }
  if (prayer === 'dzuhur' || prayer === 'ashar') {
    return (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
      </svg>
    );
  }
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v3" />
      <path d="m5.2 7.2 2.1 2.1" />
      <path d="m18.8 7.2-2.1 2.1" />
      <path d="M3 16h18" />
      <path d="M7 16a5 5 0 0 1 10 0" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function PrayerTimesCard({
  schedule,
  nextPrayer,
  formattedDate,
  optedOut,
  isLocalhost,
  onTestAdzan,
  onReEnable,
}: PrayerTimesCardProps) {
  const { t } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(true);

  const labelMap: Record<PrayerKey, string> = {
    subuh: t('prayer_subuh'),
    terbit: t('prayer_terbit'),
    dzuhur: t('prayer_dzuhur'),
    ashar: t('prayer_ashar'),
    maghrib: t('prayer_maghrib'),
    isya: t('prayer_isya'),
  };

  const nextName = labelMap[nextPrayer.key];
  const countdownText =
    nextPrayer.time === '--:--'
      ? '--:--:--'
      : `${nextPrayer.remaining.h}${t('prayer_unit_h')} ${nextPrayer.remaining.m}${t(
          'prayer_unit_m'
        )} ${nextPrayer.remaining.s}${t('prayer_unit_s')}`;

  const locationText = schedule
    ? `${schedule.city}, ${schedule.country}`
    : t('prayer_loading_loc');

  return (
    <div className="andm-prayer-wrap">
      {/* Top Orange Hero Banner (Next Prayer + Countdown + Collapse Toggle) */}
      <div className="andm-prayer-hero">
        <div className="andm-prayer-hero-top">
          <div className="andm-prayer-hero-title">
            <span className="andm-prayer-hero-icon">
              <PrayerPhaseIcon prayer={nextPrayer.key} />
            </span>
            <span>{nextName}</span>
          </div>

          <div className="andm-prayer-hero-right">
            <span className="andm-prayer-hero-time">{nextPrayer.time}</span>
            <button
              type="button"
              className="andm-prayer-collapse-btn"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              aria-label={t('prayer_toggle_grid')}
            >
              {isExpanded ? (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="4 14 10 14 10 20" />
                  <polyline points="20 10 14 10 14 4" />
                  <line x1="14" y1="10" x2="21" y2="3" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              ) : (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="andm-prayer-countdown">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="13" r="8" />
            <path d="M12 9v4l2.5 1.5" />
            <path d="M9 2h6" />
          </svg>
          <span>{countdownText}</span>
        </div>
      </div>

      {/* Collapsible 2x3 Daily Schedule Grid */}
      {isExpanded && (
        <div className="andm-prayer-grid">
          {PRAYER_SLOTS.map((slot) => {
            const isNext = slot.key === nextPrayer.key;
            const timeVal = schedule?.timings[slot.key] || '--:--';
            return (
              <div
                key={slot.key}
                className={`andm-prayer-cell${isNext ? ' is-next' : ''}`}
              >
                <span className="andm-prayer-cell-label">{t(slot.labelKey)}</span>
                <span className="andm-prayer-cell-time">{timeVal}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer: Auto-detected City/Country + Visitor DD/MM/YYYY */}
      <div className="andm-prayer-footer">
        <span className="andm-prayer-loc" title={locationText}>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>{locationText}</span>
        </span>

        <span className="andm-prayer-date">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>{formattedDate}</span>
        </span>
      </div>

      {/* Conditional Utilities: Opt-out Re-enable & Localhost-only Test Adzan */}
      {(optedOut || isLocalhost) && (
        <div className="andm-prayer-utils">
          {optedOut && (
            <button
              type="button"
              className="andm-prayer-util-btn"
              onClick={onReEnable}
            >
              {t('prayer_reenable_btn')}
            </button>
          )}
          {isLocalhost && (
            <button
              type="button"
              className="andm-prayer-util-btn is-accent"
              onClick={onTestAdzan}
            >
              {t('prayer_test_btn')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
