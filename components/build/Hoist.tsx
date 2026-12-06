import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

/**
 * A content block that the scaffold reveal hoists into place (§7.5, phase C).
 * Blocks rise in document order: heading → text → cards. `cable` adds the
 * thin crane cable that leads the block (use it on the main heading).
 *
 * Only a marker: the content is server-rendered and visible by default. CSS
 * hides it before the animation only when <html> has `js-motion`.
 */
export function Hoist<T extends ElementType = 'div'>({
  as,
  cable = false,
  className,
  children,
  ...rest
}: {
  as?: T;
  cable?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>) {
  const Tag: ElementType = as ?? 'div';
  return (
    <Tag
      {...rest}
      className={className}
      data-hoist=""
      {...(cable ? { 'data-hoist-cable': '' } : {})}
    >
      {children}
    </Tag>
  );
}
