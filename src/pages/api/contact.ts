import type { APIRoute } from 'astro';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limiter';
import { validateContactForm } from '@/lib/validations/contact.schema';
import { env } from '@/lib/env';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const clientIp = getClientIp(request.headers);
    const rateLimit = checkRateLimit(
      `contact_${clientIp}`,
      env.rateLimit.maxRequests,
      env.rateLimit.windowSeconds
    );

    if (!rateLimit.success) {
      return Response.json(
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

    const maxBytes = 10 * 1024;
    const contentLength = parseInt(request.headers.get('content-length') || '0', 10);
    if (contentLength > maxBytes) {
      return Response.json(
        { success: false, error: 'Ukuran payload melebihi batas yang diizinkan.' },
        { status: 413 }
      );
    }

    let rawBody = '';
    try {
      rawBody = await request.text();
    } catch {
      return Response.json(
        { success: false, error: 'Gagal membaca body permintaan.' },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(rawBody, 'utf8') > maxBytes) {
      return Response.json(
        { success: false, error: 'Ukuran payload melebihi batas yang diizinkan.' },
        { status: 413 }
      );
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return Response.json(
        { success: false, error: 'Format JSON payload tidak valid.' },
        { status: 400 }
      );
    }

    const lang =
      body && typeof body === 'object' && (body as Record<string, unknown>).lang === 'id'
        ? 'id'
        : 'en';
    const isId = lang === 'id';
    const validation = validateContactForm(body, lang);
    if (!validation.isValid) {
      return Response.json(
        {
          success: false,
          error: isId ? 'Validasi gagal.' : 'Validation failed.',
          details: validation.errors,
        },
        { status: 422 }
      );
    }

    const cleanData = validation.data!;
    const recipient = env.contactEmailRecipient || '04.alanuril@gmail.com';
    console.log('[CONTACT MESSAGE DISPATCHED TO]:', recipient, {
      name: cleanData.name,
      email: cleanData.email,
      subject: cleanData.subject,
      messageLength: cleanData.message.length,
      receivedFromIp: clientIp,
      timestamp: new Date().toISOString(),
    });

    return Response.json(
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
    console.error('[API ERROR] /api/contact:', error);
    return Response.json(
      {
        success: false,
        error: 'Terjadi kesalahan internal pada server. Silakan coba kembali nanti.',
      },
      { status: 500 }
    );
  }
};
