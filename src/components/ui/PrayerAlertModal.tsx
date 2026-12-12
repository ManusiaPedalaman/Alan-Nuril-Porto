'use client';

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type {
  ActivePrayerAlert,
  AudioStatus,
  WajibPrayerKey,
} from '@/hooks/usePrayerTimes';
import { useLanguage } from '@/context/LanguageContext';

interface PrayerAlertModalProps {
  activeAlert: ActivePrayerAlert | null;
  locationLabel: string;
  audioStatus: AudioStatus;
  missingCloseSeconds: number | null;
  onToggleAudio: () => void;
  onOptOutNonMuslim: () => void;
}

export function PrayerAlertModal({
  activeAlert,
  locationLabel,
  audioStatus,
  missingCloseSeconds,
  onToggleAudio,
  onOptOutNonMuslim,
}: PrayerAlertModalProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!activeAlert) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeAlert]);

  if (!activeAlert || typeof document === 'undefined') {
    return null;
  }

  const prayerLabels: Record<WajibPrayerKey, string> = {
    subuh: t('prayer_subuh'),
    dzuhur: t('prayer_dzuhur'),
    ashar: t('prayer_ashar'),
    maghrib: t('prayer_maghrib'),
    isya: t('prayer_isya'),
  };

  const prayerName = prayerLabels[activeAlert.key];
  const expectedFile = activeAlert.audioSrc;

  const statusText =
    audioStatus === 'playing'
      ? t('adzan_audio_playing')
      : audioStatus === 'missing'
      ? `${t('adzan_audio_missing')} (${expectedFile})`
      : t('adzan_audio_tap');

  const autoCloseText =
    audioStatus === 'missing' && missingCloseSeconds !== null
      ? `${t('adzan_missing_countdown')} ${missingCloseSeconds}${t('prayer_unit_s')}...`
      : t('adzan_auto_close_hint');

  const handleModalClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioStatus !== 'blocked') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('.andm-adzan-btn-skip, .andm-adzan-audio-btn')) return;
    onToggleAudio();
  };

  return createPortal(
    <div
      className="andm-adzan-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="andm-adzan-title"
    >
      <div className="andm-adzan-modal" onClick={handleModalClick}>
        <div className="andm-adzan-glow" aria-hidden="true" />

        <div className="andm-adzan-badge-icon" aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.4 14.2A7.8 7.8 0 0 1 9.8 3.6a7.8 7.8 0 1 0 10.6 10.6Z" />
            <path d="M15.5 4v2.5M14.25 5.25h2.5" strokeWidth="1.6" />
          </svg>
        </div>

        <p className="andm-adzan-eyebrow">
          {t('adzan_eyebrow')} • {locationLabel}
          {activeAlert.isTest ? ' • TEST' : ''}
        </p>

        <h2 id="andm-adzan-title" className="andm-adzan-title">
          {t('adzan_title_prefix')} <span>{prayerName}</span>
        </h2>

        <div className="andm-adzan-time-pill">{activeAlert.time}</div>

        <p className="andm-adzan-desc">{t('adzan_desc')}</p>

        <p className="andm-adzan-arabic" dir="rtl" lang="ar">
          {t('adzan_dua_arabic')}
        </p>

        <div className="andm-adzan-audio-bar">
          <div className="andm-adzan-audio-info">
            <span
              className={`andm-adzan-eq${audioStatus === 'playing' ? ' is-active' : ''}`}
              aria-hidden="true"
            >
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="andm-adzan-audio-status">{statusText}</span>
          </div>

          {audioStatus === 'blocked' && (
            <button
              type="button"
              className="andm-adzan-audio-btn"
              onClick={onToggleAudio}
            >
              {t('adzan_audio_play')}
            </button>
          )}
        </div>

        <p className="andm-adzan-hint">{autoCloseText}</p>

        <div className="andm-adzan-actions">
          <button
            type="button"
            className="andm-adzan-btn-skip"
            onClick={onOptOutNonMuslim}
          >
            {t('adzan_non_muslim_btn')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
