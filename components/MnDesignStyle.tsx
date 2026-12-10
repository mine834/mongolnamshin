'use client';
import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { useCmsData } from './MnCmsRender';
import { DESIGN, HIDDEN, LAYOUT, sanitizeOffset, type LayoutId, type Offset, SECTION, SECTION_REMOVED, SECTION_STYLE, SITE, DEFAULT_SITE, designCss, recordRouteFor, sanitizeDesign, sanitizeSectionStyle, sanitizeSite, type SiteSettings } from '../lib/cms-shared';
import type { PublicCmsRecord } from '../app/cms-initial';

function newest(rows: PublicCmsRecord[], kind: string, source: string) {
  let found: PublicCmsRecord | undefined;
  for (const r of rows) if (r.kind === kind && r.source === source && (!found || (r.updated_at || '') >= (found.updated_at || ''))) found = r;
  return found;
}
const cssId = (id: string) => id.replace(/[^\w.-]/g, '');

/**
 * Global design tokens + per-section visibility/style for the current page.
 * Rendered on the server from the same CMS snapshot as the page, so there is
 * no flash or hydration mismatch. Emits nothing until an admin changes a value.
 */
export default function MnDesignStyle() {
  const data = useCmsData();
  const pathname = usePathname() || '/';
  const { css, fonts } = useMemo(() => {
    if (pathname.startsWith('/admin')) return { css: '', fonts: [] as string[] };
    const mn = data.mn || [];
    let design = { css: '', fonts: [] as string[] };
    const raw = newest(mn.filter(r => r.route === '/'), 'format', DESIGN)?.value;
    if (raw) { try { design = designCss(sanitizeDesign(JSON.parse(raw))); } catch { /* keep site defaults */ } }
    const route = recordRouteFor(pathname);
    const rules: string[] = [];
    const seen = new Set<string>();
    for (const r of [...mn].filter(r => r.route === route).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))) {
      if (seen.has(r.kind + r.source)) continue;
      seen.add(r.kind + r.source);
      if (r.kind === 'text' && r.source.startsWith(SECTION) && r.source !== `${SECTION}cta`) {
        if (r.value === HIDDEN || r.value === SECTION_REMOVED) rules.push(`[data-mn-section="${cssId(r.source.slice(SECTION.length))}"]{display:none!important}`);
      } else if (r.kind === 'format' && r.source.startsWith(SECTION_STYLE)) {
        try {
          const s = sanitizeSectionStyle(JSON.parse(r.value));
          const sel = `html body [data-mn-section="${cssId(r.source.slice(SECTION_STYLE.length))}"]`;
          const decl: string[] = [];
          if (s.bg) decl.push(`background:${s.bg}!important`);
          if (s.color) decl.push(`color:${s.color}!important`);
          if (s.pt !== null) decl.push(`padding-top:${s.pt}px!important`);
          if (s.pb !== null) decl.push(`padding-bottom:${s.pb}px!important`);
          if (s.align) decl.push(`text-align:${s.align}!important`);
          if (decl.length) rules.push(`${sel}{${decl.join(';')}}`);
          if (s.color) rules.push(`${sel} :is(h1,h2,h3,h4,p,span,li,a){color:${s.color}!important}`);
        } catch { /* ignore malformed */ }
      }
    }
    // Site logo icon (the header draws it with span:first-child::before).
    const siteRaw = newest(mn.filter(r => r.route === '/'), 'text', SITE)?.value;
    let logo = '';
    try { logo = siteRaw ? sanitizeSite(JSON.parse(siteRaw)).logo : ''; } catch { logo = ''; }
    if (logo) rules.push(`html body a.mn-unified-logo.nm-logo > span:first-child::before{background-image:url("${logo}")!important}`);
    return { css: [design.css, ...rules].filter(Boolean).join('\n'), fonts: design.fonts };
  }, [data, pathname]);
  return <>
    {fonts.length > 0 && <link rel="stylesheet" precedence="mn-fonts" href={`https://fonts.googleapis.com/css2?${fonts.map(f => `family=${f}`).join('&')}&display=swap`} />}
    {css && <style id="mn-design-style" data-mn-cms-generated="1">{css}</style>}
  </>;
}

/** Site-wide contact/social settings, falling back to the current hard-coded values. */
export function useSiteSettings(): SiteSettings {
  const data = useCmsData();
  return useMemo(() => {
    const raw = newest((data.mn || []).filter(r => r.route === '/'), 'text', SITE)?.value;
    if (!raw) return DEFAULT_SITE;
    try { return sanitizeSite(JSON.parse(raw)); } catch { return DEFAULT_SITE; }
  }, [data]);
}

/** Saved offset of a movable layout block (shared by all languages); {0,0} = current position. */
export function useLayoutOffset(id: LayoutId): Offset {
  const data = useCmsData();
  return useMemo(() => {
    const raw = newest((data.mn || []).filter(r => r.route === '/'), 'text', LAYOUT + id)?.value;
    if (!raw) return { x: 0, y: 0 };
    try { return sanitizeOffset(id, JSON.parse(raw)); } catch { return { x: 0, y: 0 }; }
  }, [data, id]);
}
