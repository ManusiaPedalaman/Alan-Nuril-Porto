import { useEffect, useState } from 'react';

function readPathname(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname || '/';
}

/**
 * Reactive pathname hook compatible with Astro View Transitions (<ClientRouter />)
 * and standard browser history navigation.
 */
export function useAppPathname(initialPathname = '/'): string {
  const [pathname, setPathname] = useState<string>(initialPathname);

  useEffect(() => {
    const sync = () => {
      setPathname(readPathname());
    };

    sync();
    window.addEventListener('popstate', sync);
    document.addEventListener('astro:after-swap', sync);
    document.addEventListener('astro:page-load', sync);

    return () => {
      window.removeEventListener('popstate', sync);
      document.removeEventListener('astro:after-swap', sync);
      document.removeEventListener('astro:page-load', sync);
    };
  }, []);

  return pathname;
}
