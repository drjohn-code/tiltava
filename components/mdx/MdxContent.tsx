import { run } from '@mdx-js/mdx';
import type { MDXComponents } from 'mdx/types';
import * as runtime from 'react/jsx-runtime';

/**
 * Renders MDX compiled at content-build time (see content-collections.ts).
 * Runs on the server only; pages are statically generated, so this happens at build.
 */
export async function MdxContent({
  code,
  components,
}: {
  code: string;
  components?: MDXComponents;
}) {
  const { default: Content } = await run(code, { ...runtime, baseUrl: import.meta.url });
  return <Content components={components} />;
}
