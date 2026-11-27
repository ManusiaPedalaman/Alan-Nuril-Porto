/**
 * Utilitas Sanitasi Input untuk mencegah serangan XSS (Cross-Site Scripting)
 * dan Injeksi Script berbahaya pada input pengguna.
 */

export function sanitizeText(input: unknown): string {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .trim()
    // Konversi karakter khusus HTML ke entitas aman
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    // Hapus null bytes untuk mencegah string truncation attacks
    .replace(/\0/g, '');
}

/**
 * Validasi alamat email menggunakan regex standar RFC 5322 ringkas & aman (mencegah ReDoS)
 */
export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(email);
}
