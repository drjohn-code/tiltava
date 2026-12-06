import { Confirmable } from '@/components/ui/Confirmable';

export interface FaqItem {
  q: string;
  a: string;
}

/**
 * FAQ accordion (§6.6) on native <details>: keyboard accessible, works without
 * JavaScript, and every answer is in the HTML. Pair with faqPage() in JSON-LD.
 */
export function FaqList({
  items,
  tone = 'light',
  headingLevel = 'h3',
}: {
  items: readonly FaqItem[];
  tone?: 'light' | 'dark';
  headingLevel?: 'h3' | 'h4';
}) {
  const Heading = headingLevel;
  const border = tone === 'dark' ? 'border-steel-3' : 'border-lime-2';
  const muted = tone === 'dark' ? 'text-mist' : 'text-graphite';
  return (
    <div
      className={`divide-y border-y ${border} ${tone === 'dark' ? 'divide-steel-3' : 'divide-lime-2'}`}
    >
      {items.map((item) => (
        <details key={item.q} className="group faq-item">
          <summary className="flex min-h-14 cursor-pointer list-none items-start justify-between gap-6 py-4">
            <Heading className="font-sans text-lg font-semibold [font-stretch:100%]">
              {item.q}
            </Heading>
            <span
              aria-hidden="true"
              className="mt-1 mono-label text-amber transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className={`max-w-3xl pb-6 ${muted}`}>
            <Confirmable text={item.a} />
          </p>
        </details>
      ))}
    </div>
  );
}
