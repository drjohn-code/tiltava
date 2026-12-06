import Link from 'next/link';
import type { ComponentProps } from 'react';
import { isLivePath } from '@/lib/routes';

/**
 * next/link that doesn't prefetch pages which aren't built yet (they would
 * answer the prefetch with a 404 and log a console error).
 */
export function SiteLink(props: ComponentProps<typeof Link> & { href: string }) {
  return <Link prefetch={isLivePath(props.href) ? undefined : false} {...props} />;
}
