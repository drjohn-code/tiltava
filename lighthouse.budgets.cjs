/**
 * Lighthouse budgets from BUILD-PROMPT §2, shared by the mobile and desktop runs.
 * Home: Performance ≥ 85; inner pages: ≥ 90. Accessibility ≥ 95, Best
 * Practices ≥ 95, SEO = 100. LCP < 2.5 s, CLS < 0.1, initial JS ≤ 180 KB
 * gzipped. INP can't be measured in a lab run; Total Blocking Time < 200 ms
 * stands in for it.
 */
const PORT = 3200;
const base = `http://localhost:${PORT}`;

const common = {
  'categories:accessibility': ['error', { minScore: 0.95 }],
  'categories:best-practices': ['error', { minScore: 0.95 }],
  'categories:seo': ['error', { minScore: 1 }],
  'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
  'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
  'total-blocking-time': ['error', { maxNumericValue: 200 }],
  'resource-summary:script:size': ['error', { maxNumericValue: 180 * 1024 }],
  'errors-in-console': ['error', { minScore: 1 }],
};

function config({ preset, outputDir }) {
  return {
    ci: {
      collect: {
        startServerCommand: `npx next start -p ${PORT}`,
        startServerReadyPattern: 'Ready',
        // §13: home, a service page and contact (guides arrive in Phase 6), plus a legal page.
        url: [
          `${base}/lt`,
          `${base}/en`,
          `${base}/lt/paslaugos/senu-namu-renovacija`,
          `${base}/en/contact`,
          `${base}/lt/privatumas`,
        ],
        numberOfRuns: 3,
        settings: preset ? { preset } : {},
      },
      assert: {
        assertMatrix: [
          {
            matchingUrlPattern: '/(lt|en)$',
            assertions: { ...common, 'categories:performance': ['error', { minScore: 0.85 }] },
          },
          {
            matchingUrlPattern: '/(lt|en)/.+',
            assertions: { ...common, 'categories:performance': ['error', { minScore: 0.9 }] },
          },
        ],
      },
      // Reports stay local (CI uploads them as an artifact); nothing is published.
      upload: { target: 'filesystem', outputDir },
    },
  };
}

module.exports = { config };
