'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { assetUrl } from '@/lib/assets';

export type PrayerKey = 'subuh' | 'terbit' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';
export type WajibPrayerKey = 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

export interface PrayerScheduleData {
  city: string;
  country: string;
  countryCode: string;
  timeZone: string;
  dateKey: string;
  timings: Record<PrayerKey, string>;
  fallback?: boolean;
}

export interface NextPrayerInfo {
  key: WajibPrayerKey;
  time: string;
  remaining: {
    h: number;
    m: number;
    s: number;
  };
}

export interface ActivePrayerAlert {
  key: WajibPrayerKey;
  time: string;
  isTest: boolean;
  audioSrc: string;
}

export type AudioStatus = 'idle' | 'playing' | 'paused' | 'blocked' | 'missing';

const OPT_OUT_STORAGE_KEY = 'andm_prayer_opted_out';
const LEGACY_DISMISSED_STORAGE_KEY = 'andm_prayer_dismissed_slot';
const CACHE_PREFIX = 'andm_prayer_cache_v1';
export const ADZAN_GRACE_AFTER_AUDIO_SEC = 30 * 60;
const DEFAULT_ADZAN_AUDIO_DURATION_SEC = 180;

// Probed duration (in whole seconds rounded up) for every adzan MP3 track so
// total active window = prayer_time + audio_duration + 30 minutes works even before metadata loads.
const ADZAN_AUDIO_DURATIONS_SEC: Record<string, number> = {
  '/audio/adzan/subuh-1.mp3': 182,
  '/audio/adzan/subuh-2.mp3': 558,
  '/audio/adzan/subuh-3.mp3': 414,
  '/audio/adzan/subuh-4.mp3': 510,
  '/audio/adzan/subuh-5.mp3': 472,
  '/audio/adzan/adzan-1.mp3': 269,
  '/audio/adzan/adzan-2.mp3': 406,
  '/audio/adzan/adzan-3.mp3': 369,
  '/audio/adzan/adzan-4.mp3': 421,
  '/audio/adzan/adzan-5.mp3': 434,
  '/audio/adzan/adzan-6.mp3': 209,
  '/audio/adzan/adzan-7.mp3': 346,
  '/audio/adzan/adzan-8.mp3': 508,
  '/audio/adzan/adzan-9.mp3': 293,
  '/audio/adzan/adzan-10.mp3': 478,
  '/audio/adzan/adzan-11.mp3': 295,
  '/audio/adzan/adzan-12.mp3': 211,
  '/audio/adzan/adzan-13.mp3': 159,
};

// Persists across SPA route switches within the same document lifecycle, while
// automatically resetting on browser reload or reopening the tab.
const completedSlotsInPageLoad = new Set<string>();
const runtimeAudioDurations = new Map<string, number>();

function normalizeAudioKey(audioSrc: string): string {
  const idx = audioSrc.indexOf('/audio/');
  return idx >= 0 ? audioSrc.slice(idx) : audioSrc;
}

export function getAdzanAudioDurationSec(audioSrc: string): number {
  const cached = runtimeAudioDurations.get(audioSrc);
  if (cached && Number.isFinite(cached) && cached > 0) {
    return cached;
  }
  const key = normalizeAudioKey(audioSrc);
  return ADZAN_AUDIO_DURATIONS_SEC[audioSrc] ?? ADZAN_AUDIO_DURATIONS_SEC[key] ?? DEFAULT_ADZAN_AUDIO_DURATION_SEC;
}

export function getAdzanWindowSec(audioSrc: string): number {
  return getAdzanAudioDurationSec(audioSrc) + ADZAN_GRACE_AFTER_AUDIO_SEC;
}

export function isWithinAdzanWindow(elapsedSinceAdzanSec: number, windowSec: number): boolean {
  return elapsedSinceAdzanSec >= 0 && elapsedSinceAdzanSec < windowSec;
}

function isInitialPreloaderBusy(): boolean {
  if (typeof document === 'undefined') return false;
  return (
    document.documentElement.dataset.preloaderBusy === 'true' ||
    document.documentElement.dataset.preloaderActive === 'true'
  );
}

const WAJIB_ORDER: WajibPrayerKey[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];

export const SUBUH_AUDIO_POOL = [
  assetUrl('/audio/adzan/subuh-1.mp3'),
  assetUrl('/audio/adzan/subuh-2.mp3'),
  assetUrl('/audio/adzan/subuh-3.mp3'),
  assetUrl('/audio/adzan/subuh-4.mp3'),
  assetUrl('/audio/adzan/subuh-5.mp3'),
] as const;

export const REGULAR_AUDIO_POOL = [
  assetUrl('/audio/adzan/adzan-1.mp3'),
  assetUrl('/audio/adzan/adzan-2.mp3'),
  assetUrl('/audio/adzan/adzan-3.mp3'),
  assetUrl('/audio/adzan/adzan-4.mp3'),
  assetUrl('/audio/adzan/adzan-5.mp3'),
  assetUrl('/audio/adzan/adzan-6.mp3'),
  assetUrl('/audio/adzan/adzan-7.mp3'),
  assetUrl('/audio/adzan/adzan-8.mp3'),
  assetUrl('/audio/adzan/adzan-9.mp3'),
  assetUrl('/audio/adzan/adzan-10.mp3'),
  assetUrl('/audio/adzan/adzan-11.mp3'),
  assetUrl('/audio/adzan/adzan-12.mp3'),
  assetUrl('/audio/adzan/adzan-13.mp3'),
] as const;

const REGULAR_SLOTS: Exclude<WajibPrayerKey, 'subuh'>[] = [
  'dzuhur',
  'ashar',
  'maghrib',
  'isya',
];

function getUtcDayNumber(dateKey: string): number {
  const match = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    const y = Number(match[1]);
    const m = Number(match[2]);
    const d = Number(match[3]);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  }
  const now = new Date();
  return Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86400000);
}

/**
 * Picks daily Adzan audio deterministically:
 * - Subuh rotates daily across subuh-1.mp3 through subuh-5.mp3 (never swaps with other rooms).
 * - Dzuhur, Ashar, Maghrib, Isya rotate across REGULAR_AUDIO_POOL shifting forward by 1 slot each day.
 */
export function getAdzanAudioForDate(key: WajibPrayerKey, dateKey: string): string {
  const dayNum = getUtcDayNumber(dateKey);
  if (key === 'subuh') {
    const subuhIdx = ((dayNum % SUBUH_AUDIO_POOL.length) + SUBUH_AUDIO_POOL.length) % SUBUH_AUDIO_POOL.length;
    return SUBUH_AUDIO_POOL[subuhIdx];
  }
  const slotIdx = REGULAR_SLOTS.indexOf(key);
  const poolLen = REGULAR_AUDIO_POOL.length;
  const dayShift = ((dayNum % poolLen) + poolLen) % poolLen;
  const audioIdx = (((slotIdx - dayShift) % poolLen) + poolLen) % poolLen;
  return REGULAR_AUDIO_POOL[audioIdx];
}

const FALLBACK_TIMINGS: Record<PrayerKey, string> = {
  subuh: '03:40',
  terbit: '05:05',
  dzuhur: '11:22',
  ashar: '14:47',
  maghrib: '17:37',
  isya: '18:53',
};

const INITIAL_NEXT_PRAYER: NextPrayerInfo = {
  key: 'subuh',
  time: '--:--',
  remaining: { h: 0, m: 0, s: 0 },
};

function getZonedClockParts(date: Date, timeZone?: string) {
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      ...(timeZone ? { timeZone } : {}),
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const map: Record<string, string> = {};
    for (const p of parts) {
      map[p.type] = p.value;
    }
    const hourNum = Number(map.hour || 0) % 24;
    const minNum = Number(map.minute || 0);
    const secNum = Number(map.second || 0);
    const dd = map.day || '01';
    const mm = map.month || '01';
    const yyyy = map.year || String(date.getFullYear());
    return {
      dd,
      mm,
      yyyy,
      formattedDate: `${dd}/${mm}/${yyyy}`,
      apiDate: `${dd}-${mm}-${yyyy}`,
      dateKey: `${yyyy}-${mm}-${dd}`,
      hhmm: `${String(hourNum).padStart(2, '0')}:${String(minNum).padStart(2, '0')}`,
      secondsOfDay: hourNum * 3600 + minNum * 60 + secNum,
    };
  } catch {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = String(date.getFullYear());
    const hh = date.getHours();
    const min = date.getMinutes();
    const sec = date.getSeconds();
    return {
      dd,
      mm,
      yyyy,
      formattedDate: `${dd}/${mm}/${yyyy}`,
      apiDate: `${dd}-${mm}-${yyyy}`,
      dateKey: `${yyyy}-${mm}-${dd}`,
      hhmm: `${String(hh).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
      secondsOfDay: hh * 3600 + min * 60 + sec,
    };
  }
}

function parseTimeToSeconds(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 3600 + m * 60;
}

function computeNextPrayer(
  timings: Record<PrayerKey, string>,
  nowSec: number
): NextPrayerInfo {
  for (const key of WAJIB_ORDER) {
    const time = timings[key];
    const targetSec = parseTimeToSeconds(time);
    if (targetSec > nowSec) {
      const diff = targetSec - nowSec;
      return {
        key,
        time,
        remaining: {
          h: Math.floor(diff / 3600),
          m: Math.floor((diff % 3600) / 60),
          s: diff % 60,
        },
      };
    }
  }

  // Past Isya: count down to tomorrow's Subuh
  const subuhTime = timings.subuh;
  const subuhSec = parseTimeToSeconds(subuhTime);
  const diff = Math.max(0, 86400 - nowSec + subuhSec);
  return {
    key: 'subuh',
    time: subuhTime,
    remaining: {
      h: Math.floor(diff / 3600),
      m: Math.floor((diff % 3600) / 60),
      s: diff % 60,
    },
  };
}

export function usePrayerTimes() {
  const [schedule, setSchedule] = useState<PrayerScheduleData | null>(null);
  const [nextPrayer, setNextPrayer] = useState<NextPrayerInfo>(INITIAL_NEXT_PRAYER);
  const [formattedDate, setFormattedDate] = useState<string>('--/--/----');
  const [optedOut, setOptedOut] = useState<boolean>(false);
  const [isLocalhost, setIsLocalhost] = useState<boolean>(false);
  const [activeAlert, setActiveAlert] = useState<ActivePrayerAlert | null>(null);
  const [audioStatus, setAudioStatus] = useState<AudioStatus>('idle');
  const [missingCloseSeconds, setMissingCloseSeconds] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const optedOutRef = useRef<boolean>(false);
  const activeAlertRef = useRef<ActivePrayerAlert | null>(null);
  const scheduleDateKeyRef = useRef<string>('');

  optedOutRef.current = optedOut;
  activeAlertRef.current = activeAlert;
  if (schedule?.dateKey) {
    scheduleDateKeyRef.current = schedule.dateKey;
  }

  const stopAudio = useCallback(() => {
    const current = audioRef.current;
    if (current) {
      current.onerror = null;
      current.onended = null;
      current.onloadedmetadata = null;
      current.pause();
      try {
        current.currentTime = 0;
      } catch {
        // ignore reset failure
      }
      audioRef.current = null;
    }
    setAudioStatus('idle');
  }, []);

  const dismissAlert = useCallback(() => {
    const alert = activeAlertRef.current;
    stopAudio();
    setMissingCloseSeconds(null);
    if (alert && !alert.isTest) {
      const dateKey = scheduleDateKeyRef.current;
      completedSlotsInPageLoad.add(`${dateKey}:${alert.key}`);
    }
    activeAlertRef.current = null;
    setActiveAlert(null);
  }, [stopAudio]);

  const playAdzan = useCallback(
    async (src: string) => {
      stopAudio();
      const audio = new Audio(src);
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      audioRef.current = audio;

      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          runtimeAudioDurations.set(src, Math.ceil(audio.duration));
        }
      };

      audio.onerror = () => {
        if (audioRef.current === audio) {
          setAudioStatus('missing');
        }
      };

      audio.onended = () => {
        if (audioRef.current === audio) {
          dismissAlert();
        }
      };

      try {
        await audio.play();
        if (audioRef.current === audio) {
          setAudioStatus('playing');
        }
      } catch (err) {
        if (audioRef.current !== audio) return;
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError') {
          setAudioStatus('blocked');
        } else {
          setAudioStatus('missing');
        }
      }
    },
    [dismissAlert, stopAudio]
  );

  const openAlert = useCallback(
    (key: WajibPrayerKey, time: string, isTest: boolean, dateKey: string) => {
      const audioSrc = getAdzanAudioForDate(key, dateKey);
      const next: ActivePrayerAlert = { key, time, isTest, audioSrc };
      activeAlertRef.current = next;
      setMissingCloseSeconds(null);
      setActiveAlert(next);
      void playAdzan(audioSrc);
    },
    [playAdzan]
  );

  const toggleAudio = useCallback(() => {
    const alert = activeAlertRef.current;
    if (!alert) return;
    const current = audioRef.current;
    if (current && audioStatus === 'playing') {
      current.pause();
      setAudioStatus('paused');
      return;
    }
    if (current && audioStatus === 'paused') {
      current
        .play()
        .then(() => {
          if (audioRef.current === current) {
            setAudioStatus('playing');
          }
        })
        .catch(() => {
          void playAdzan(alert.audioSrc);
        });
      return;
    }
    void playAdzan(alert.audioSrc);
  }, [audioStatus, playAdzan]);

  const optOutNonMuslim = useCallback(() => {
    stopAudio();
    setMissingCloseSeconds(null);
    try {
      localStorage.setItem(OPT_OUT_STORAGE_KEY, 'true');
    } catch {
      // storage unavailable
    }
    optedOutRef.current = true;
    setOptedOut(true);
    activeAlertRef.current = null;
    setActiveAlert(null);
  }, [stopAudio]);

  const reEnableReminders = useCallback(() => {
    try {
      localStorage.removeItem(OPT_OUT_STORAGE_KEY);
    } catch {
      // storage unavailable
    }
    optedOutRef.current = false;
    setOptedOut(false);
  }, []);

  const triggerTestAlert = useCallback(() => {
    const timings = schedule?.timings || FALLBACK_TIMINGS;
    const targetKey: WajibPrayerKey = nextPrayer?.key || 'dzuhur';
    const dateKey = schedule?.dateKey || getZonedClockParts(new Date(), schedule?.timeZone).dateKey;
    openAlert(targetKey, timings[targetKey], true, dateKey);
  }, [nextPrayer?.key, openAlert, schedule?.dateKey, schedule?.timeZone, schedule?.timings]);

  // Initial state & schedule fetch
  useEffect(() => {
    const host = window.location.hostname;
    setIsLocalhost(host === 'localhost' || host === '127.0.0.1');

    try {
      sessionStorage.removeItem(LEGACY_DISMISSED_STORAGE_KEY);
      const savedOptOut = localStorage.getItem(OPT_OUT_STORAGE_KEY) === 'true';
      optedOutRef.current = savedOptOut;
      setOptedOut(savedOptOut);
    } catch {
      // storage unavailable
    }

    let browserTz = 'Asia/Jakarta';
    try {
      browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta';
    } catch {
      // fallback
    }

    const nowParts = getZonedClockParts(new Date(), browserTz);
    const cacheKey = `${CACHE_PREFIX}:${nowParts.dateKey}:${browserTz}`;

    try {
      const cachedRaw = sessionStorage.getItem(cacheKey);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw) as PrayerScheduleData;
        if (parsed && parsed.timings && parsed.dateKey === nowParts.dateKey) {
          setSchedule(parsed);
          return;
        }
      }
    } catch {
      // ignore invalid cache
    }

    const controller = new AbortController();
    const url = `/api/prayer-times?tz=${encodeURIComponent(browserTz)}&date=${encodeURIComponent(
      nowParts.apiDate
    )}`;

    fetch(url, { signal: controller.signal, cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('HTTP error'))))
      .then((data: PrayerScheduleData) => {
        if (!data || !data.timings) return;
        setSchedule(data);
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(data));
        } catch {
          // storage quota exceeded
        }
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setSchedule((prev) =>
          prev || {
            city: 'Surabaya',
            country: 'Indonesia',
            countryCode: 'ID',
            timeZone: browserTz,
            dateKey: nowParts.dateKey,
            timings: FALLBACK_TIMINGS,
            fallback: true,
          }
        );
      });

    return () => controller.abort();
  }, []);

  // Cleanup audio when unmounting
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  // Real-time 1s countdown & exact prayer-time trigger
  useEffect(() => {
    const activeTz = schedule?.timeZone;
    const activeTimings = schedule?.timings || FALLBACK_TIMINGS;
    let timer = 0;

    const tick = () => {
      const parts = getZonedClockParts(new Date(), activeTz);
      if (!schedule?.dateKey) {
        scheduleDateKeyRef.current = parts.dateKey;
      }
      setFormattedDate(parts.formattedDate);
      setNextPrayer(computeNextPrayer(activeTimings, parts.secondsOfDay));

      if (
        !schedule ||
        optedOutRef.current ||
        activeAlertRef.current ||
        isInitialPreloaderBusy()
      ) {
        return;
      }

      for (const key of WAJIB_ORDER) {
        const targetTime = activeTimings[key];
        const targetSec = parseTimeToSeconds(targetTime);
        const elapsedSinceAdzan = parts.secondsOfDay - targetSec;
        const audioSrc = getAdzanAudioForDate(key, parts.dateKey);
        const windowSec = getAdzanWindowSec(audioSrc);

        if (isWithinAdzanWindow(elapsedSinceAdzan, windowSec)) {
          const slotTag = `${parts.dateKey}:${key}`;
          if (!completedSlotsInPageLoad.has(slotTag)) {
            openAlert(key, targetTime, false, parts.dateKey);
          }
          break;
        }
      }
    };

    const handlePreloaderDone = () => {
      tick();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (timer) {
          window.clearInterval(timer);
          timer = 0;
        }
      } else {
        tick();
        if (!timer) {
          timer = window.setInterval(tick, 1000);
        }
      }
    };

    if (!document.hidden) {
      tick();
      timer = window.setInterval(tick, 1000);
    }
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('andm-preloader-done', handlePreloaderDone);

    return () => {
      if (timer) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('andm-preloader-done', handlePreloaderDone);
    };
  }, [openAlert, schedule]);

  // Safety auto-close countdown when MP3 file has not been added yet
  useEffect(() => {
    if (!activeAlert || audioStatus !== 'missing') {
      setMissingCloseSeconds(null);
      return;
    }

    let remaining = 8;
    setMissingCloseSeconds(remaining);

    const intervalId = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(intervalId);
        dismissAlert();
      } else {
        setMissingCloseSeconds(remaining);
      }
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [activeAlert, audioStatus, dismissAlert]);

  return {
    schedule,
    nextPrayer,
    formattedDate,
    optedOut,
    isLocalhost,
    activeAlert,
    audioStatus,
    missingCloseSeconds,
    toggleAudio,
    dismissAlert,
    optOutNonMuslim,
    reEnableReminders,
    triggerTestAlert,
  };
}
