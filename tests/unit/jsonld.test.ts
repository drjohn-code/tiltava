import { describe, expect, it } from 'vitest';
import {
  breadcrumbList,
  faqPage,
  generalContractor,
  graph,
  howTo,
  ids,
  organization,
  webPage,
  website,
} from '@/lib/jsonld';
import { OFFICES, type Office } from '@/lib/organization';

/** schema-dts types are unions; tests inspect plain objects. */
type Obj = Record<string, unknown>;
const obj = <T = Obj>(value: unknown) => value as T;

describe('JSON-LD builders', () => {
  it('builds one graph and drops null nodes', () => {
    const g = obj<{ '@context': string; '@graph': unknown[] }>(
      graph(organization('en'), website(), null, undefined),
    );
    expect(g['@context']).toBe('https://schema.org');
    expect(g['@graph']).toHaveLength(2);
  });

  it('publishes no unconfirmed Organization facts', () => {
    const org = obj(organization('lt'));
    expect(org['@id']).toBe(ids.organization);
    expect(org).not.toHaveProperty('sameAs');
    expect(org).not.toHaveProperty('foundingDate');
    expect(String(org.description)).toMatch(/^Tiltava – projektavimo/);
  });

  it('leaves offices out until their facts are confirmed', () => {
    for (const office of OFFICES) expect(generalContractor(office)).toBeNull();
    const confirmed: Office = {
      ...OFFICES[0]!,
      placeholder: false,
      name: 'Tiltava Vancouver',
      streetAddress: '1 Example St',
      postalCode: 'V0V 0V0',
      telephone: '+1 000 000 0000',
    };
    const lb = obj(generalContractor(confirmed));
    expect(lb['@type']).toBe('GeneralContractor');
    expect(lb.parentOrganization).toEqual({ '@id': ids.organization });
  });

  it('numbers breadcrumbs from 1', () => {
    const b = obj<{ itemListElement: { position: number }[] }>(
      breadcrumbList('https://x/lt/a', [
        { name: 'Pradžia', url: 'https://x/lt' },
        { name: 'A', url: 'https://x/lt/a' },
      ]),
    );
    expect(b.itemListElement.map((i) => i.position)).toEqual([1, 2]);
  });

  it('links WebPage to its breadcrumb only when asked', () => {
    const p = obj(webPage({ url: 'https://x/en', name: 'n', description: 'd', locale: 'en' }));
    expect(p).not.toHaveProperty('breadcrumb');
    expect(p.inLanguage).toBe('en');
  });

  it('builds FAQPage and HowTo', () => {
    const faq = obj<{ mainEntity: unknown[] }>(faqPage('https://x/en', [{ q: 'Q?', a: 'A.' }]));
    expect(faq.mainEntity).toHaveLength(1);
    const how = obj<{ step: { position: number }[] }>(
      howTo('https://x/en', 'Method', [
        { name: 'Scan', text: 't' },
        { name: 'Model', text: 't' },
      ]),
    );
    expect(how.step.map((s) => s.position)).toEqual([1, 2]);
  });
});
