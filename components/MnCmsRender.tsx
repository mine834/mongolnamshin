'use client';

import React, { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CmsInitialData, PublicCmsRecord } from '../app/cms-initial';
import { CMS_ROUTES, HIDDEN, IMAGE_POS, IMAGE_POS_CLASS, LINK, LOGO, LOGO_TEXT, RICH, SECTION_ORDER, STYLE, imagePosVars, isSafeHref, isSafeImage, readImagePos } from '../lib/cms-shared';

type Language = 'mn' | 'en' | 'ko';
type CmsKind = 'text' | 'image' | 'format';
type Props = { children?: ReactNode; [key: string]: unknown };
const DataContext = createContext<CmsInitialData>({});
const ScopeContext = createContext<{ route: string; lang: Language } | null>(null);
const ROUTES = new Set<string>(CMS_ROUTES);
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

// Accept preview payloads only from the same-origin admin window that embeds this page.
function sanitizePreview(input: unknown): CmsInitialData | null {
  if (!input || typeof input !== 'object') return null;
  const out: CmsInitialData = {};
  for (const lang of ['mn', 'en', 'ko'] as const) {
    const rows = (input as Record<string, unknown>)[lang];
    if (!Array.isArray(rows)) continue;
    out[lang] = rows.filter((r): r is PublicCmsRecord => Boolean(r) && typeof r === 'object' &&
      typeof r.route === 'string' && typeof r.source === 'string' && typeof r.value === 'string' &&
      ['text', 'image', 'format'].includes(r.kind)).slice(0, 5000);
  }
  return out;
}

export function CmsDataProvider({ data, children }: { data: CmsInitialData; children: ReactNode }) {
  const [preview, setPreview] = useState<CmsInitialData | null>(null);
  useEffect(() => {
    if (window.parent === window || !new URLSearchParams(location.search).has('cms-preview')) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== window.parent) return;
      const msg = event.data as { type?: string; data?: unknown } | null;
      if (msg?.type === 'mn-cms-preview') setPreview(sanitizePreview(msg.data));
    };
    window.addEventListener('message', onMessage);
    document.documentElement.dataset.mnCmsPreview = '1'; // lets page CSS keep every element pickable in the editor
    window.parent.postMessage({ type: 'mn-cms-preview-ready', path: location.pathname }, location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);
  return <DataContext.Provider value={preview ?? data}>{children}</DataContext.Provider>;
}
/** Current CMS rows (published, or the admin's draft while previewing). */
export function useCmsData() { return useContext(DataContext); }

function latest(rows: PublicCmsRecord[], kind: CmsKind, source: string) {
  let winner: PublicCmsRecord | undefined;
  const wanted = norm(source);
  for (const row of rows) {
    if (row.kind !== kind || norm(row.source) !== wanted) continue;
    if (!winner || (row.updated_at || '') >= (winner.updated_at || '')) winner = row;
  }
  return winner;
}

function styleFrom(raw?: string): React.CSSProperties | undefined {
  if (!raw) return undefined;
  try {
    const d = JSON.parse(raw) as Record<string, unknown>;
    const result: React.CSSProperties = {};
    // Typography goes through CSS variables: the site theme forces fonts/colours on headings with
    // `!important`, so `[data-mn-cms-rendered]` (globals.css) applies these values or inherits the parent's look.
    const vars: Record<string, string> = {};
    const num = (key: string, low: number, high: number): number | null =>
      typeof d[key] === 'number' && Number.isFinite(d[key]) && d[key] >= low && d[key] <= high ? d[key] as number : null;
    const x = num('x', -500, 500) || 0, y = num('y', -500, 500) || 0;
    if (x || y) { result.position = 'relative'; result.transform = `translate(${x}px, ${y}px)`; result.display = 'inline-block'; }
    const fontSize = num('fontSize', 1, 150); if (fontSize !== null) vars['--mn-fs'] = `${fontSize}px`;
    const lineHeight = num('lineHeight', .8, 2.5); if (lineHeight !== null) vars['--mn-lh'] = String(lineHeight);
    // Legacy records always stored align:'left' (a no-op on an inline span); only center/right change layout.
    // Center/right need a full-width box to align inside; a moved element keeps its offset on that box.
    if (d.align === 'left' || d.align === 'center' || d.align === 'right') { result.textAlign = d.align; if (d.align !== 'left') result.display = 'block'; }
    if (typeof d.color === 'string' && /^#[0-9a-f]{6}$/i.test(d.color)) vars['--mn-fc'] = d.color;
    if (typeof d.fontWeight === 'number' && [300, 400, 500, 600, 700, 800, 900].includes(d.fontWeight)) vars['--mn-fw'] = String(d.fontWeight);
    if (d.italic === true) vars['--mn-fi'] = 'italic';
    if (d.underline === true) { result.textDecorationLine = 'underline'; result.textUnderlineOffset = '.18em'; }
    // Font families come only from the two global settings (Design Settings); a family stored in an old
    // per-element record is kept in the data but no longer applied.
    Object.assign(result, vars);
    return Object.keys(result).length ? result : undefined;
  } catch { return undefined; }
}

// Render plain, multiline and basic rich text safely as React nodes (never innerHTML).
function content(value: string): ReactNode {
  if (value.startsWith(RICH)) {
    const raw = value.slice(RICH.length)
      .replace(/<br\s*\/?\s*>/gi, '\n')
      .replace(/<\/(p|div|li)>/gi, '\n')
      .replace(/\n+$/, '');
    const tokens = raw.split(/(<\/?(?:b|strong|i|em|u|s)\s*>|<[^>]*>)/gi);
    const stack: { tag: string; items: ReactNode[] }[] = [{ tag: '', items: [] }];
    const decode = (s: string) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    tokens.forEach((token, i) => {
      const opening = token.match(/^<(b|strong|i|em|u|s)\s*>$/i);
      const closing = token.match(/^<\/(b|strong|i|em|u|s)\s*>$/i);
      if (opening) stack.push({ tag: opening[1].toLowerCase(), items: [] });
      else if (closing && stack.length > 1) {
        const item = stack.pop()!;
        stack[stack.length - 1].items.push(React.createElement(item.tag, { key: i }, ...item.items));
      } else if (!token.startsWith('<')) stack[stack.length - 1].items.push(decode(token));
    });
    while (stack.length > 1) {
      const item = stack.pop()!;
      stack[stack.length - 1].items.push(...item.items);
    }
    return stack[0].items.map((part, i) => typeof part === 'string' && part.includes('\n')
      ? <React.Fragment key={i}>{part.split('\n').map((line, j) => <React.Fragment key={j}>{j > 0 && <br />}{line}</React.Fragment>)}</React.Fragment>
      : <React.Fragment key={i}>{part}</React.Fragment>);
  }
  if (!/(\n|<br\s*\/?\s*>)/i.test(value)) return value;
  return value.split(/(<br\s*\/?\s*>|\n)/gi).map((part, index) =>
    /^(<br\s*\/?\s*>|\n)$/i.test(part) ? <br key={index} /> : part
  );
}

function RenderTree({ children, route, lang }: { children: ReactNode; route: string; lang: Language }) {
  const data = useContext(DataContext);
  const all = data[lang] || [];
  const local = all.filter(r => r.route === route);
  const shared = all.filter(r => ROUTES.has(r.route) && r.route !== route);
  const mn = data.mn || [];
  const logo = latest(mn, 'image', LOGO)?.value || latest(all, 'image', LOGO)?.value || '';
  const logoText = latest(mn, 'text', LOGO_TEXT)?.value || '';
  // Section order is layout, so it is shared by all languages (stored with the MN rows).
  let sectionOrder: string[] | null = null;
  try {
    const raw = latest(mn.filter(r => r.route === route), 'text', SECTION_ORDER)?.value;
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.every(x => typeof x === 'string')) sectionOrder = parsed;
  } catch { sectionOrder = null; }

  const find = (kind: CmsKind, source: string, sharedElement: boolean) => {
    const own = latest(local, kind, source);
    if (!sharedElement) return own;
    const global = latest(shared, kind, source);
    return !own ? global : !global ? own : (own.updated_at || '') >= (global.updated_at || '') ? own : global;
  };

  function rendered(value: string, fmt: PublicCmsRecord | undefined, source: string, keyed: boolean): ReactNode {
    const attrs = { 'data-mn-cms-rendered': '1', 'data-mn-cms-source': source, ...(keyed ? { 'data-mn-cms-id': source } : {}) };
    if (value === HIDDEN) return <span {...attrs} hidden />;
    return <span {...attrs} style={styleFrom(fmt?.value)}>{content(value)}</span>;
  }

  // Legacy text-matched replacement (the original text in that language is the ID).
  function replaceString(node: string, sharedElement: boolean): ReactNode {
    const rec = find('text', node, sharedElement);
    const fmt = find('format', STYLE + node, sharedElement);
    if (!rec && !fmt) return node;
    return rendered(rec?.value ?? node, fmt, norm(node), false);
  }

  function reorder(kids: ReactNode[]): ReactNode[] {
    if (!sectionOrder) return kids;
    const slots = kids.map((k, i) => isValidElement<Props>(k) && typeof k.props['data-mn-section'] === 'string' ? i : -1).filter(i => i >= 0);
    if (slots.length < 2) return kids;
    const items = slots.map(i => kids[i] as React.ReactElement<Props>);
    const rank = (el: React.ReactElement<Props>) => { const at = sectionOrder!.indexOf(el.props['data-mn-section'] as string); return at < 0 ? 1000 + items.indexOf(el) : at; };
    const sorted = [...items].sort((a, b) => rank(a) - rank(b));
    const out = [...kids];
    slots.forEach((pos, j) => { out[pos] = sorted[j]; });
    return out;
  }

  function replace(node: ReactNode, inheritedShared = false, ignore = false): ReactNode {
    if (typeof node === 'string') return ignore || !norm(node) ? node : replaceString(node, inheritedShared);
    if (node === null || node === undefined || typeof node === 'boolean' || typeof node === 'number') return node;
    if (Array.isArray(node)) return node.map((item, i) => <React.Fragment key={i}>{replace(item, inheritedShared, ignore)}</React.Fragment>);
    if (!isValidElement<Props>(node)) return node;
    const props = node.props;
    if (props['data-mn-cms-rendered']) return node;
    const tag = typeof node.type === 'string' ? node.type : '';
    const cls = typeof props.className === 'string' ? props.className : '';
    // data-cms-ignore blocks legacy text matching, but stable keys inside still apply.
    const ignored = ignore || Boolean(props['data-cms-ignore']);
    const sharedElement = inheritedShared || tag === 'header' || tag === 'nav' || tag === 'footer' ||
      Boolean(props['data-mn-cms-shared']) || /\b(nm-nav|nm-footer|navrow|footer)\b/.test(cls);
    const key = typeof props['data-mn-cms-key'] === 'string' ? props['data-mn-cms-key'] as string : '';
    const next: Props = {};
    // Keep saved CTA visibility in React's initial HTML, without a DOM mutation.
    if (tag === 'div' && /\bnm-cta\b/.test(cls)) {
      const directive = latest(local, 'text', '__MN_SECTION_V1__:cta')?.value;
      const oldHidden = (route === '/tours' || route === '/services') && local.some(r =>
        r.kind === 'text' && r.value === HIDDEN &&
        ((route === '/tours' && r.source.includes('Танд тохирсон аялал төлөвлөе')) ||
         (route === '/services' && r.source.includes('Үйлчилгээний талаар лавлах')))
      );
      if (directive === HIDDEN || directive === '__MN_SECTION_REMOVED_V1__' ||
          (oldHidden && directive !== '__MN_SECTION_VISIBLE_V1__')) {
        next.hidden = true;
        next.style = { ...(typeof props.style === 'object' && props.style ? props.style as React.CSSProperties : {}), display: 'none' };
      }
    }
    if (props.children !== undefined) {
      if (key) {
        // Stable ID: applies to this element's own text, never to nested elements.
        const rec = find('text', key, sharedElement);
        const fmt = find('format', STYLE + key, sharedElement);
        let used = false;
        next.children = Children.map(props.children, child => {
          if (typeof child === 'string' || typeof child === 'number') {
            const text = String(child);
            if (!norm(text)) return child;
            if (used) return rec ? null : (ignored ? child : replaceString(text, sharedElement));
            used = true;
            if (rec || fmt) return rendered(rec?.value ?? text, fmt, key, true);
            return ignored ? child : replaceString(text, sharedElement);
          }
          return replace(child, sharedElement, ignored);
        });
      } else {
        next.children = Children.map(props.children, c => replace(c, sharedElement, ignored));
      }
      if (Array.isArray(next.children)) next.children = reorder(next.children as ReactNode[]);
    }
    if (key && typeof props.href === 'string') {
      const link = find('text', LINK + key, sharedElement);
      if (link && isSafeHref(link.value)) next.href = link.value;
    }
    // Some site sections are React components, not native tags; their props must be mapped too.
    for (const prop of ['title', 'description', 'label']) {
      if (typeof props[prop] === 'string' && !ignored) {
        const rec = find('text', props[prop] as string, sharedElement);
        if (rec && rec.value !== HIDDEN && !rec.value.startsWith(RICH)) next[prop] = rec.value;
      }
    }
    for (const prop of ['src', 'photo']) {
      if (typeof props[prop] === 'string' && !ignored) {
        const rec = find('image', props[prop] as string, sharedElement);
        if (rec && rec.value !== HIDDEN && /^(https:\/\/|\/)/.test(rec.value)) { next[prop] = rec.value; if (prop === 'src' && tag) next['data-mn-cms-image'] = props[prop]; }
      }
    }
    // Saved framing for this image (position, zoom, fit), keyed by its original source like the image record.
    if (tag === 'img' && typeof props.src === 'string' && !ignored) {
      const pos = readImagePos(find('format', IMAGE_POS + props.src, sharedElement)?.value);
      if (pos) {
        next.className = `${typeof next.className === 'string' ? next.className : cls} ${IMAGE_POS_CLASS}`.trim();
        next.style = { ...(typeof next.style === 'object' && next.style ? next.style as React.CSSProperties : typeof props.style === 'object' && props.style ? props.style as React.CSSProperties : {}), ...imagePosVars(pos) } as React.CSSProperties;
        next['data-mn-cms-image'] = props.src;
      }
    }
    if (tag && typeof props.style === 'object' && props.style && !ignored) {
      const current = props.style as React.CSSProperties;
      if (typeof current.backgroundImage === 'string') {
        let bg = current.backgroundImage;
        for (const r of sharedElement ? [...local, ...shared] : local) {
          if (r.kind === 'image' && r.source !== LOGO && r.source && bg.includes(r.source)) {
            const selected = find('image', r.source, sharedElement);
            if (selected?.value && /^https:\/\//.test(selected.value)) bg = bg.replace(r.source, selected.value);
          }
        }
        if (bg !== current.backgroundImage) { next.style = { ...current, backgroundImage: bg }; next['data-mn-cms-bg'] = current.backgroundImage; }
      }
    }
    // Brand logo is part of React's first HTML, never inserted later by a MutationObserver.
    if (tag === 'a' && /\b(brand|nm-logo)\b/.test(cls) && (logo.startsWith('https://') || logoText)) {
      const originalChildren = next.children ?? props.children;
      let renamed = false;
      const brandedChildren = Children.map(originalChildren, child => {
        if (logoText && !renamed && typeof child === 'string' && child.trim()) {
          renamed = true;
          return logoText + ' ';
        }
        return child;
      });
      next.children = <>{logo.startsWith('https://') && <img className="mn-cms-logo-image" src={logo} alt="MONGOL NAMSHIN logo" style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: '50%', flexShrink: 0, marginRight: 10 }} />}{brandedChildren}</>;
      next.className = cls + ' mn-cms-logo';
    }
    return cloneElement(node, next);
  }
  return <ScopeContext.Provider value={{ route, lang }}>{replace(children)}</ScopeContext.Provider>;
}
export { RenderTree as CmsTree };

/** Apply CMS edits inside a component's own output, using the surrounding page's route and language. */
export function CmsSubtree({ children, route }: { children: ReactNode; route?: string }) {
  const scope = useContext(ScopeContext);
  if (!scope) return <>{children}</>;
  return <RenderTree route={route ?? scope.route} lang={scope.lang}>{children}</RenderTree>;
}

/**
 * Image chosen in the CMS for a stable image ID (kind=image, source=key) on the surrounding CmsTree's route and language.
 * Render the element with data-mn-cms-image-key={key} so the admin page editor lists it under that ID.
 * custom=false means no record: show the code default (or nothing, for optional slots such as logos).
 */
export function useCmsImage(key: string, fallback = ''): { src: string; hidden: boolean; custom: boolean } {
  const data = useContext(DataContext);
  const scope = useContext(ScopeContext);
  if (!scope) return { src: fallback, hidden: false, custom: false };
  const rec = latest((data[scope.lang] || []).filter(r => r.route === scope.route), 'image', key);
  if (rec?.value === HIDDEN) return { src: '', hidden: true, custom: true };
  if (rec && isSafeImage(rec.value)) return { src: rec.value, hidden: false, custom: true };
  return { src: fallback, hidden: false, custom: false };
}
