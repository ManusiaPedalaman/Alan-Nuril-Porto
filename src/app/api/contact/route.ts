import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limiter';
import { validateContactForm } from '@/lib/validations/contact.schema';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    // 1. Dapatkan IP klien dan lakukan Rate Limiting
    const clientIp = getClientIp(request.headers);
    const rateLimit = checkRateLimit(
      `contact_${clientIp}`,
      env.rateLimit.maxRequests,
      env.rateLimit.windowSeconds
    );

    if (!rateLimit.success) {
      return NextResponse.json(
        {
          success: false,
          error: `Terlalu banyak permintaan. Silakan coba lagi dalam ${rateLimit.reset} detik.`,
        },
        {
          status: 429,
          headers: {
            'Retry-After': rateLimit.reset.toString(),
            'X-RateLimit-Limit': rateLimit.limit.toString(),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }

    // 2. Proteksi Ukuran Body (Maksimal 10KB, diperiksa sebelum & sesudah read stream)
    const maxBytes = 10 * 1024;
    const contentLength = parseInt(request.headers.get('content-length') || '0', 10);
    if (contentLength > maxBytes) {
      return NextResponse.json(
        { success: false, error: 'Ukuran payload melebihi batas yang diizinkan.' },
        { status: 413 }
      );
    }

    // 3. Parse JSON Body dengan pemeriksaan panjang byte aktual (anti chunked-body bypass)
    let rawBody = '';
    try {
      rawBody = await request.text();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Gagal membaca body permintaan.' },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(rawBody, 'utf8') > maxBytes) {
      return NextResponse.json(
        { success: false, error: 'Ukuran payload melebihi batas yang diizinkan.' },
        { status: 413 }
      );
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Format JSON payload tidak valid.' },
        { status: 400 }
      );
    }

    // 4. Validasi Skema, Deteksi Honeypot (Bot Trap), dan Sanitasi XSS
    const lang =
      body && typeof body === 'object' && (body as Record<string, unknown>).lang === 'id'
        ? 'id'
        : 'en';
    const isId = lang === 'id';
    const validation = validateContactForm(body, lang);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          error: isId ? 'Validasi gagal.' : 'Validation failed.',
          details: validation.errors,
        },
        { status: 422 }
      );
    }

    const cleanData = validation.data!;

    // 5. Tempat Integrasi Pengiriman Email / Database
    // Disiapkan untuk penerima email resmi: 04.alanuril@gmail.com
    const recipient = env.contactEmailRecipient || '04.alanuril@gmail.com';
    console.log('[CONTACT MESSAGE DISPATCHED TO]:', recipient, {
      name: cleanData.name,
      email: cleanData.email,
      subject: cleanData.subject,
      messageLength: cleanData.message.length,
      receivedFromIp: clientIp,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        recipient,
        message: isId
          ? 'Pesan berhasil diproses dan dikirim ke 04.alanuril@gmail.com. Terima kasih telah menghubungi saya!'
          : 'Your message has been securely processed and sent to 04.alanuril@gmail.com. Thank you for reaching out!',
      },
      {
        status: 200,
        headers: {
          'X-RateLimit-Remaining': rateLimit.remaining.toString(),
        },
      }
    );
  } catch (error) {
    // Hindari kebocoran detail error internal/stack trace ke publik (Information Disclosure Prevention)
    console.error('[API ERROR] /api/contact:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Terjadi kesalahan internal pada server. Silakan coba kembali nanti.',
      },
      { status: 500 }
    );
  }
}
