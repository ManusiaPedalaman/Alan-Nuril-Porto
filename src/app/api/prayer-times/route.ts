import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type PrayerTimings = {
  subuh: string;
  terbit: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
};

interface GeoInfo {
  city: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

const DEFAULT_GEO: GeoInfo = {
  city: 'Surabaya',
  country: 'Indonesia',
  countryCode: 'ID',
  latitude: -7.2575,
  longitude: 112.7521,
  timeZone: 'Asia/Jakarta',
};

const DEFAULT_TIMINGS: PrayerTimings = {
  subuh: '03:40',
  terbit: '05:05',
  dzuhur: '11:22',
  ashar: '14:47',
  maghrib: '17:37',
  isya: '18:53',
};

function sanitizeTimeZone(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^[A-Za-z0-9_/+.-]{1,64}$/.test(trimmed)) return null;
  return trimmed;
}

function sanitizeDateParam(raw: string | null): string {
  if (raw && /^\d{2}-\d{2}-\d{4}$/.test(raw.trim())) {
    return raw.trim();
  }
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function isPrivateOrLocalIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/i, '').trim();
  if (!clean || clean === '::1' || clean === 'localhost') return true;
  if (clean.startsWith('127.')) return true;
  if (clean.startsWith('10.')) return true;
  if (clean.startsWith('192.168.')) return true;
  if (clean.startsWith('172.')) {
    const second = Number(clean.split('.')[1]);
    if (second >= 16 && second <= 31) return true;
  }
  if (clean.startsWith('fc') || clean.startsWith('fd') || clean.startsWith('fe80:')) {
    return true;
  }
  return false;
}

function extractPublicClientIp(req: NextRequest): string | null {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    for (const part of forwarded.split(',')) {
      const candidate = part.trim();
      if (candidate && !isPrivateOrLocalIp(candidate)) {
        return candidate;
      }
    }
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp && !isPrivateOrLocalIp(realIp.trim())) {
    return realIp.trim();
  }
  return null;
}

function stripTimeZoneNote(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const match = value.match(/\d{2}:\d{2}/);
  return match ? match[0] : fallback;
}

async function detectVisitorGeo(req: NextRequest, queryTz: string | null): Promise<GeoInfo> {
  // 1. Check Vercel edge geo headers first (zero external round-trip in production)
  const vCityRaw = req.headers.get('x-vercel-ip-city');
  const vCountry = req.headers.get('x-vercel-ip-country');
  const vLat = req.headers.get('x-vercel-ip-latitude');
  const vLon = req.headers.get('x-vercel-ip-longitude');
  const vTz = sanitizeTimeZone(req.headers.get('x-vercel-ip-timezone'));

  if (vCityRaw && vLat && vLon) {
    const lat = Number(vLat);
    const lon = Number(vLon);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      let decodedCity = vCityRaw;
      try {
        decodedCity = decodeURIComponent(vCityRaw);
      } catch {
        // Keep raw city string
      }
      const countryCode = (vCountry || 'ID').toUpperCase();
      let countryName = countryCode;
      try {
        const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
        countryName = regionNames.of(countryCode) || countryCode;
      } catch {
        if (countryCode === 'ID') countryName = 'Indonesia';
      }
      return {
        city: decodedCity,
        country: countryName,
        countryCode,
        latitude: lat,
        longitude: lon,
        timeZone: queryTz || vTz || DEFAULT_GEO.timeZone,
      };
    }
  }

  // 2. Fall back to IP geolocation via ipwho.is (supports localhost -> server's public IP)
  const clientIp = extractPublicClientIp(req);
  const ipUrl = clientIp
    ? `https://ipwho.is/${encodeURIComponent(clientIp)}`
    : 'https://ipwho.is/';

  try {
    const res = await fetch(ipUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const data = await res.json();
      if (
        data &&
        data.success !== false &&
        typeof data.latitude === 'number' &&
        typeof data.longitude === 'number' &&
        data.city
      ) {
        const ipTz = sanitizeTimeZone(data.timezone?.id ?? null);
        return {
          city: String(data.city),
          country: String(data.country || DEFAULT_GEO.country),
          countryCode: String(data.country_code || DEFAULT_GEO.countryCode).toUpperCase(),
          latitude: data.latitude,
          longitude: data.longitude,
          timeZone: queryTz || ipTz || DEFAULT_GEO.timeZone,
        };
      }
    }
  } catch {
    // Use default fallback below
  }

  return {
    ...DEFAULT_GEO,
    timeZone: queryTz || DEFAULT_GEO.timeZone,
  };
}

function selectCalculationMethod(countryCode: string): number {
  if (countryCode === 'ID') return 20; // Kemenag RI
  if (countryCode === 'US' || countryCode === 'CA') return 2; // ISNA
  if (countryCode === 'SG') return 11; // MUIS
  if (countryCode === 'MY') return 17; // JAKIM
  return 3; // Muslim World League
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const queryTz = sanitizeTimeZone(searchParams.get('tz'));
  const dateParam = sanitizeDateParam(searchParams.get('date'));
  const [dd, mm, yyyy] = dateParam.split('-');
  const dateKey = `${yyyy}-${mm}-${dd}`;

  const geo = await detectVisitorGeo(req, queryTz);
  const method = selectCalculationMethod(geo.countryCode);

  const aladhanUrl =
    `https://api.aladhan.com/v1/timings/${dateParam}` +
    `?latitude=${encodeURIComponent(String(geo.latitude))}` +
    `&longitude=${encodeURIComponent(String(geo.longitude))}` +
    `&method=${method}` +
    `&timezonestring=${encodeURIComponent(geo.timeZone)}`;

  let timings: PrayerTimings = DEFAULT_TIMINGS;
  let fallback = false;

  try {
    const res = await fetch(aladhanUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4500),
    });
    if (res.ok) {
      const json = await res.json();
      const raw = json?.data?.timings;
      if (raw) {
        timings = {
          subuh: stripTimeZoneNote(raw.Fajr, DEFAULT_TIMINGS.subuh),
          terbit: stripTimeZoneNote(raw.Sunrise, DEFAULT_TIMINGS.terbit),
          dzuhur: stripTimeZoneNote(raw.Dhuhr, DEFAULT_TIMINGS.dzuhur),
          ashar: stripTimeZoneNote(raw.Asr, DEFAULT_TIMINGS.ashar),
          maghrib: stripTimeZoneNote(raw.Maghrib, DEFAULT_TIMINGS.maghrib),
          isya: stripTimeZoneNote(raw.Isha, DEFAULT_TIMINGS.isya),
        };
      } else {
        fallback = true;
      }
    } else {
      fallback = true;
    }
  } catch {
    fallback = true;
  }

  return NextResponse.json(
    {
      city: geo.city,
      country: geo.country,
      countryCode: geo.countryCode,
      timeZone: geo.timeZone,
      dateKey,
      timings,
      fallback,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
