import { SiteLink as Link } from '@/components/ui/SiteLink';
import type { Crumb } from '@/lib/jsonld';

/** Visible breadcrumbs; pair with breadcrumbList() in the page's JSON-LD graph. */
export function Breadcrumbs({ items, label }: { items: readonly Crumb[]; label: string }) {
  return (
    <nav aria-label={label} className="mono-label text-graphite">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.url} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="text-steel">
                  {item.name}
                </span>
              ) : (
                <>
                  <Link
                    href={new URL(item.url).pathname}
                    className="underline decoration-amber decoration-2 underline-offset-4 hover:decoration-steel"
                  >
                    {item.name}
                  </Link>
                  <span aria-hidden="true">/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
