import { sanitizeText, isValidEmail } from '../security/sanitize';

export interface ContactFormData {
  name: string;
  email: string;
  subject?: string;
  message: string;
  website?: string; // Honeypot trap: harus tetap kosong
}

export interface ValidationResult<T> {
  isValid: boolean;
  errors: Record<string, string>;
  data?: T;
}

export function validateContactForm(
  payload: unknown,
  lang: 'en' | 'id' = 'en'
): ValidationResult<ContactFormData> {
  const isId = lang === 'id';
  const errors: Record<string, string> = {};

  if (!payload || typeof payload !== 'object') {
    return {
      isValid: false,
      errors: { form: isId ? 'Data formulir tidak valid.' : 'Invalid form data.' },
    };
  }

  const raw = payload as Record<string, unknown>;

  // 1. Cek Honeypot (Jika field tersembunyi ini terisi, dipastikan adalah bot otomatis)
  if (raw.website && typeof raw.website === 'string' && raw.website.trim().length > 0) {
    return {
      isValid: false,
      errors: { honeypot: isId ? 'Aktivitas bot terdeteksi.' : 'Automated bot activity detected.' },
    };
  }

  // 2. Validasi Nama
  const rawName = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!rawName) {
    errors.name = isId ? 'Nama wajib diisi.' : 'Name is required.';
  } else if (rawName.length < 2) {
    errors.name = isId ? 'Nama minimal 2 karakter.' : 'Name must be at least 2 characters.';
  } else if (rawName.length > 80) {
    errors.name = isId ? 'Nama maksimal 80 karakter.' : 'Name must not exceed 80 characters.';
  }

  // 3. Validasi Email
  const rawEmail = typeof raw.email === 'string' ? raw.email.trim() : '';
  if (!rawEmail) {
    errors.email = isId ? 'Email wajib diisi.' : 'Email is required.';
  } else if (!isValidEmail(rawEmail)) {
    errors.email = isId ? 'Format email tidak valid.' : 'Invalid email address format.';
  }

  // 4. Validasi Subjek (Opsional tapi dibatasi)
  const rawSubject = typeof raw.subject === 'string' ? raw.subject.trim() : '';
  if (rawSubject.length > 120) {
    errors.subject = isId ? 'Subjek maksimal 120 karakter.' : 'Subject must not exceed 120 characters.';
  }

  // 5. Validasi Pesan
  const rawMessage = typeof raw.message === 'string' ? raw.message.trim() : '';
  if (!rawMessage) {
    errors.message = isId ? 'Pesan wajib diisi.' : 'Message is required.';
  } else if (rawMessage.length < 10) {
    errors.message = isId ? 'Pesan minimal 10 karakter.' : 'Message must be at least 10 characters.';
  } else if (rawMessage.length > 3000) {
    errors.message = isId
      ? 'Pesan maksimal 3000 karakter untuk mencegah payload overload.'
      : 'Message must not exceed 3000 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors };
  }

  // Sanitasi data sebelum dikembalikan untuk diproses
  const sanitizedData: ContactFormData = {
    name: sanitizeText(rawName),
    email: rawEmail.toLowerCase(),
    subject: rawSubject ? sanitizeText(rawSubject) : undefined,
    message: sanitizeText(rawMessage),
  };

  return {
    isValid: true,
    errors: {},
    data: sanitizedData,
  };
}
