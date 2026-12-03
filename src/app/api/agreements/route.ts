import { createHash, randomBytes } from 'crypto';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limiter';

export const dynamic = 'force-dynamic';

const REQUIRED_CLAUSES = [
  'dp_50',
  'handover_100',
  'scope_revision',
  'material_ghosting',
  'portfolio_ip',
  'binding_digital',
] as const;

const MAX_BODY_BYTES = 120 * 1024;
const MAX_FALLBACK_ENTRIES = 100;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

interface AgreementRecord {
  docId: string;
  version: string;
  agreedAtIso: string;
  agreedAtWib: string;
  language: 'id' | 'en';
  clientName: string;
  companyName: string;
  whatsapp: string;
  email: string;
  packageName: string;
  projectNotes: string;
  agreedClauses: string[];
  signatureDataUrl: string;
  signatureHash: string;
  docHash: string;
  clientIpHash: string;
  userAgent: string;
}

const globalForAgreements = globalThis as unknown as {
  __andmAgreementsFallback?: Map<string, AgreementRecord>;
};

function getUpstashConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();

  if (!url.startsWith('https://') || !token) {
    return null;
  }

  return { url: url.replace(/\/+$/, ''), token };
}

async function runUpstashCommand(
  url: string,
  token: string,
  command: string[]
): Promise<unknown> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    throw new Error(`Upstash REST error: ${res.status}`);
  }

  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) {
    throw new Error(data.error);
  }
  return data.result;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\x00-\x1F\x7F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function formatWibTimestamp(date: Date): string {
  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
    return `${formatted} WIB`;
  } catch {
    return `${date.toISOString()} (WIB)`;
  }
}

function storeFallbackRecord(record: AgreementRecord): void {
  const store =
    globalForAgreements.__andmAgreementsFallback ??
    (globalForAgreements.__andmAgreementsFallback = new Map<string, AgreementRecord>());

  if (store.size >= MAX_FALLBACK_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) {
      store.delete(oldestKey);
    }
  }
  store.set(record.docId, record);
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request.headers);
  const rl = checkRateLimit(`agreement_post_${clientIp}`, 5, 300);

  if (!rl.success) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many requests. Retry in ${rl.reset}s.`,
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': rl.reset.toString(),
        },
      }
    );
  }

  const contentLength = parseInt(request.headers.get('content-length') || '0', 10);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { success: false, error: 'Payload exceeds maximum allowed size.' },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  let rawBody = '';
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to read request body.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
    return NextResponse.json(
      { success: false, error: 'Payload exceeds maximum allowed size.' },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid JSON payload.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { success: false, error: 'Invalid request body.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const payload = body as Record<string, unknown>;
  const language: 'id' | 'en' = payload.language === 'en' ? 'en' : 'id';
  const isId = language === 'id';

  // Honeypot trap
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return NextResponse.json(
      { success: false, error: 'Invalid submission.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const clientName = sanitizeText(payload.clientName, 100);
  const companyName =
    sanitizeText(payload.companyName, 120).replace(/[^\p{L}\p{N}\s&.,'\/()-]/gu, '').trim() ||
    'Personal';
  const whatsappRaw = sanitizeText(payload.whatsapp, 22);
  const whatsapp = whatsappRaw.replace(/\D/g, '');
  const email = sanitizeText(payload.email, 120).toLowerCase();
  const packageName = sanitizeText(payload.packageName, 120);
  const projectNotes = sanitizeText(payload.projectNotes, 600).replace(/[<>`~^{}\[\]\\|]/g, '');
  const signatureDataUrl =
    typeof payload.signatureDataUrl === 'string' ? payload.signatureDataUrl.trim() : '';

  const errors: string[] = [];

  if (
    clientName.length < 2 ||
    (clientName.match(/\p{L}/gu) || []).length < 2 ||
    !/^[\p{L}\s.,'-]{2,100}$/u.test(clientName)
  ) {
    errors.push(
      isId
        ? 'Nama lengkap wajib diisi (minimal 2 huruf, tanpa angka atau simbol).'
        : 'Full name is required (min 2 letters, no digits or symbols).'
    );
  }

  if (!/^[0-9+\-\s()]+$/.test(whatsappRaw) || !/^\d{9,15}$/.test(whatsapp)) {
    errors.push(
      isId
        ? 'Nomor WhatsApp harus berupa angka 9–15 digit.'
        : 'Valid WhatsApp number (9–15 digits) is required.'
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.push(isId ? 'Alamat email tidak valid.' : 'Valid email address is required.');
  }

  if (packageName.length < 2) {
    errors.push(isId ? 'Paket / nama proyek wajib dipilih.' : 'Package or project name is required.');
  }

  const agreedSet = new Set(
    Array.isArray(payload.agreedClauses)
      ? payload.agreedClauses.filter((item): item is string => typeof item === 'string')
      : []
  );
  const hasAllClauses = REQUIRED_CLAUSES.every((clause) => agreedSet.has(clause));
  if (!hasAllClauses) {
    errors.push(
      isId
        ? 'Seluruh 6 poin persetujuan perjanjian wajib dicentang.'
        : 'All 6 agreement clauses must be checked.'
    );
  }

  if (
    signatureDataUrl.length < 100 ||
    signatureDataUrl.length > 90_000 ||
    !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(signatureDataUrl)
  ) {
    errors.push(
      isId
        ? 'Tanda tangan digital pada kotak yang tersedia wajib diisi.'
        : 'Digital signature is required.'
    );
  }

  if (errors.length > 0) {
    return NextResponse.json(
      {
        success: false,
        error: errors[0],
        details: errors,
      },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  const now = new Date();
  const dateStamp = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .replace(/-/g, '');
  const docId = `ANDM-AGR-${dateStamp}-${randomBytes(3).toString('hex').toUpperCase()}`;
  const agreedAtIso = now.toISOString();
  const agreedAtWib = formatWibTimestamp(now);

  const signatureHash = createHash('sha256').update(signatureDataUrl).digest('hex').slice(0, 24);
  const docHash = createHash('sha256')
    .update(
      [
        docId,
        agreedAtIso,
        clientName,
        whatsapp,
        email,
        packageName,
        REQUIRED_CLAUSES.join(','),
        signatureHash,
      ].join('|')
    )
    .digest('hex');

  const config = getUpstashConfig();
  const salt = (
    process.env.VIEWER_IP_SALT ||
    config?.token ||
    'andm-agreement-local-salt'
  ).trim();
  const clientIpHash = createHash('sha256')
    .update(`${salt}:${clientIp}`)
    .digest('hex')
    .slice(0, 32);

  const record: AgreementRecord = {
    docId,
    version: '1.0',
    agreedAtIso,
    agreedAtWib,
    language,
    clientName,
    companyName,
    whatsapp,
    email,
    packageName,
    projectNotes,
    agreedClauses: [...REQUIRED_CLAUSES],
    signatureDataUrl,
    signatureHash,
    docHash,
    clientIpHash,
    userAgent: sanitizeText(request.headers.get('user-agent') || '', 180),
  };

  let persisted: 'redis' | 'local-fallback' = 'local-fallback';

  if (config) {
    try {
      await runUpstashCommand(config.url, config.token, [
        'SET',
        `andm:agreement:${docId}`,
        JSON.stringify(record),
      ]);
      await runUpstashCommand(config.url, config.token, [
        'LPUSH',
        'andm:agreements:index',
        docId,
      ]);
      persisted = 'redis';
    } catch (err) {
      console.error('[agreements] Upstash persistence failed:', err);
      return NextResponse.json(
        {
          success: false,
          error: isId
            ? 'Gagal menyimpan bukti perjanjian ke server. Silakan coba lagi sebentar lagi.'
            : 'Failed to store agreement record on server. Please try again shortly.',
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
  } else {
    storeFallbackRecord(record);
  }

  return NextResponse.json(
    {
      success: true,
      docId,
      agreedAtIso,
      agreedAtWib,
      docHash,
      persisted,
    },
    { status: 201, headers: NO_STORE_HEADERS }
  );
}
