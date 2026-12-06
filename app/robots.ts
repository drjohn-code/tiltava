import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/**
 * Allow all crawlers, including AI crawlers (§9), unless the client decides
 * otherwise. They're listed by name so that decision is a one-line change.
 * [CONFIRM: AI crawler policy]
 */
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/'] },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: ['/api/'] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
