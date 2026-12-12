import React from 'react';

export interface AppLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  replace?: boolean;
  prefetch?: boolean;
  scroll?: boolean;
}

export const AppLink = React.forwardRef<HTMLAnchorElement, AppLinkProps>(function AppLink(
  { href, replace, prefetch, scroll: _scroll, ...rest },
  ref
) {
  return (
    <a
      ref={ref}
      href={href}
      data-astro-history={replace ? 'replace' : undefined}
      data-astro-prefetch={prefetch === false ? 'false' : undefined}
      {...rest}
    />
  );
});

export default AppLink;
