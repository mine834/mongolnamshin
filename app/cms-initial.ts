import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { CMS_ROUTES } from '../lib/cms-shared';

// Render-time CMS snapshot. Secrets remain server-side; only public page edits are sent to browser.
export type PublicCmsRecord = {
  route: string;
  kind: 'text' | 'image' | 'format';
  source: string;
  value: string;
  updated_at?: string;
};
export type CmsInitialData = Partial<Record<'mn' | 'en' | 'ko', PublicCmsRecord[]>>;

async function fetchCmsFresh(): Promise<CmsInitialData> {
  const host = (process.env.MN_SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.MN_SUPABASE_SERVICE_ROLE_KEY || '';
  if (!/^https:\/\/.+\.supabase\.co$/.test(host) || key.length <= 30) return {};

  const values = await Promise.all((['mn', 'en', 'ko'] as const).map(async lang => {
    const qs = new URLSearchParams({
      select: 'kind,source,value,updated_at,route',
      lang: `eq.${lang}`,
      limit: '1000',
    });
    try {
      const response = await fetch(`${host}/rest/v1/mn_content_overrides?${qs}`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) return [lang, null] as const;
      const raw: unknown = await response.json();
      if (!Array.isArray(raw)) return [lang, null] as const;
      const rows = raw.filter((r): r is PublicCmsRecord =>
        r !== null && typeof r === 'object' &&
        typeof r.route === 'string' &&
        (CMS_ROUTES as readonly string[]).includes(r.route) &&
        ['text', 'image', 'format'].includes(r.kind) &&
        typeof r.source === 'string' && typeof r.value === 'string'
      );
      return [lang, rows] as const;
    } catch {
      return [lang, null] as const;
    }
  }));
  const result: CmsInitialData = {};
  for (const [lang, rows] of values) if (rows) result[lang] = rows;
  return result;
}

// Short-lived server cache for public CMS content.
export async function loadCmsInitial(): Promise<CmsInitialData> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag('mn-cms-content');
  return fetchCmsFresh();
}
