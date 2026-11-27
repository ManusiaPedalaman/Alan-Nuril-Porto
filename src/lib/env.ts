/**
 * Validasi dan konfigurasi Environment Variables yang aman dan type-safe.
 * Mencegah runtime crash dan kebocoran credential rahasia ke client-side.
 */

interface EnvConfig {
  appUrl: string;
  siteName: string;
  nodeEnv: 'development' | 'production' | 'test';
  rateLimit: {
    maxRequests: number;
    windowSeconds: number;
  };
  contactEmailRecipient?: string;
}

function getEnvVariable(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`[SECURITY ALERT] Missing required environment variable: ${key}`);
    }
    return '';
  }
  return value;
}

export const env: EnvConfig = {
  appUrl: getEnvVariable('NEXT_PUBLIC_APP_URL', 'http://localhost:3000'),
  siteName: getEnvVariable('NEXT_PUBLIC_SITE_NAME', 'Portfolio'),
  nodeEnv: (process.env.NODE_ENV as EnvConfig['nodeEnv']) || 'development',
  rateLimit: {
    maxRequests: parseInt(getEnvVariable('RATE_LIMIT_MAX_REQUESTS', '5'), 10),
    windowSeconds: parseInt(getEnvVariable('RATE_LIMIT_WINDOW_SECONDS', '60'), 10),
  },
  contactEmailRecipient: process.env.CONTACT_EMAIL_RECIPIENT || '04.alanuril@gmail.com',
};
