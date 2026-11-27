/**
 * Helper utilitas umum untuk menggabungkan class CSS dan manipulasi data
 */

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(dateString: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: 'long',
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}
