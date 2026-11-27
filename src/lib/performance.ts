export interface PerformanceProfile {
  tier: 'lite' | 'standard';
  maxDpr: number;
  targetFps: number;
  disableWebGL: boolean;
  reduceEffects: boolean;
}

const DEFAULT_STANDARD_PROFILE: PerformanceProfile = {
  tier: 'standard',
  maxDpr: 1.5,
  targetFps: 60,
  disableWebGL: false,
  reduceEffects: false,
};

let cachedProfile: PerformanceProfile | null = null;
let bootstrapInitialized = false;

function hasHardwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;

    const strictGl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      failIfMajorPerformanceCaveat: true,
    }) as WebGLRenderingContext | null;

    if (!strictGl) {
      return false;
    }

    const debugExt = strictGl.getExtension('WEBGL_debug_renderer_info');
    if (debugExt) {
      const renderer = String(
        strictGl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || ''
      ).toLowerCase();
      if (
        renderer.includes('swiftshader') ||
        renderer.includes('llvmpipe') ||
        renderer.includes('microsoft basic render') ||
        renderer.includes('softpipe') ||
        renderer.includes('software')
      ) {
        strictGl.getExtension('WEBGL_lose_context')?.loseContext();
        return false;
      }
    }

    strictGl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function getPerformanceProfile(): PerformanceProfile {
  if (typeof window === 'undefined') {
    return DEFAULT_STANDARD_PROFILE;
  }
  if (cachedProfile) {
    return cachedProfile;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  const saveData = Boolean(nav.connection?.saveData);
  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 0;
  const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 0;
  const ua = navigator.userAgent || '';

  const isLegacyMobileOS =
    /iPhone OS 1[0-5]_|CPU OS 1[0-5]_|Android [4-9]\.|Android 1[0-2]\./i.test(ua);
  const isCoarseTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const lowCpu = cores > 0 && cores <= 4;
  const lowMem = mem > 0 && mem <= 4;
  const hwWebGL = hasHardwareWebGL();

  const isLite =
    reducedMotion ||
    saveData ||
    !hwWebGL ||
    isLegacyMobileOS ||
    lowCpu ||
    lowMem ||
    (isCoarseTouch && cores > 0 && cores <= 6);

  const disableWebGL =
    reducedMotion ||
    !hwWebGL ||
    (cores > 0 && cores <= 2) ||
    (mem > 0 && mem <= 2);

  cachedProfile = isLite
    ? {
        tier: 'lite',
        maxDpr: 1,
        targetFps: 30,
        disableWebGL,
        reduceEffects: true,
      }
    : {
        tier: 'standard',
        maxDpr: 1.5,
        targetFps: 60,
        disableWebGL,
        reduceEffects: false,
      };

  return cachedProfile;
}

export function isPageActivityAllowed(): boolean {
  if (typeof document === 'undefined') return false;
  return !document.hidden && document.documentElement.dataset.preloaderActive !== 'true';
}

export function initPerformanceBootstrap(): PerformanceProfile {
  const profile = getPerformanceProfile();
  if (typeof document === 'undefined') return profile;

  document.documentElement.dataset.perfTier = profile.tier;
  document.documentElement.dataset.pageHidden = document.hidden ? 'true' : 'false';

  if (!bootstrapInitialized) {
    bootstrapInitialized = true;
    document.addEventListener('visibilitychange', () => {
      document.documentElement.dataset.pageHidden = document.hidden ? 'true' : 'false';
    });
  }

  return profile;
}

export function subscribePageActivity(onChange: (allowed: boolean) => void): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  initPerformanceBootstrap();

  const notify = () => {
    document.documentElement.dataset.pageHidden = document.hidden ? 'true' : 'false';
    onChange(isPageActivityAllowed());
  };

  document.addEventListener('visibilitychange', notify);
  window.addEventListener('andm-preloader-active', notify);
  window.addEventListener('andm-preloader-revealed', notify);

  return () => {
    document.removeEventListener('visibilitychange', notify);
    window.removeEventListener('andm-preloader-active', notify);
    window.removeEventListener('andm-preloader-revealed', notify);
  };
}
