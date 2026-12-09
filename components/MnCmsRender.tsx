'use client';

import React, { Children, cloneElement, createContext, isValidElement, useContext, type ReactNode } from 'react';
import type { CmsInitialData, PublicCmsRecord } from '../app/cms-initial';

type Language = 'mn' | 'en' | 'ko';
type CmsKind = 'text' | 'image' | 'format';
type Props = { children?: ReactNode; [key: string]: unknown };
const DataContext = createContext<CmsInitialData>({});
const ROUTES = new Set(['/', '/tours', '/about', '/services', '/history', '/contact']);
const STYLE = '__MN_STYLE_V2__:';
const HIDDEN = '__MN_CMS_HIDDEN_V1__';
const LOGO = '__MN_GLOBAL_HEADER_LOGO_V1__';
const LOGO_TEXT = '__MN_GLOBAL_HEADER_TEXT_V1__';
const RICH = '__MN_RICH_HTML_V1__:';
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

export function CmsDataProvider({ data, children }: { data: CmsInitialData; children: ReactNode }) {
  return <DataContext.Provider value={data}>{children}</DataContext.Provider>;
}

function latest(rows: PublicCmsRecord[], kind: CmsKind, source: string) {
  let winner: PublicCmsRecord | undefined;
  for (const row of rows) {
    if (row.kind !== kind || norm(row.source) !== norm(source)) continue;
    if (!winner || (row.updated_at || '') >= (winner.updated_at || '')) winner = row;
  }
  return winner;
}

function styleFrom(raw?: string): React.CSSProperties | undefined {
  if (!raw) return undefined;
  try {
    const d = JSON.parse(raw) as Record<string, unknown>;
    const result: React.CSSProperties = {};
    const num = (key: string, low: number, high: number): number | null =>
      typeof d[key] === 'number' && Number.isFinite(d[key]) && d[key] >= low && d[key] <= high ? d[key] as number : null;
    const x = num('x', -500, 500) || 0, y = num('y', -500, 500) || 0;
    if (x || y) { result.position = 'relative'; result.transform = `translate(${x}px, ${y}px)`; result.display = 'inline-block'; }
    const fontSize = num('fontSize', 1, 150); if (fontSize !== null) result.fontSize = `${fontSize}px`;
    const lineHeight = num('lineHeight', .8, 2.5); if (lineHeight !== null) result.lineHeight = lineHeight;
    if (d.align === 'left' || d.align === 'center' || d.align === 'right') result.textAlign = d.align;
    if (typeof d.color === 'string' && /^#[0-9a-f]{6}$/i.test(d.color)) result.color = d.color;
    if (typeof d.fontWeight === 'number' && [400,500,600,700,800,900].includes(d.fontWeight)) result.fontWeight = d.fontWeight;
    const fonts = ['Arial','Georgia','Verdana','Tahoma','Trebuchet MS','system-ui','serif','sans-serif'];
    if (typeof d.fontFamily === 'string' && fonts.includes(d.fontFamily)) result.fontFamily = d.fontFamily;
    return Object.keys(result).length ? result : undefined;
  } catch { return undefined; }
}

// Render plain, multiline and basic rich text safely as React nodes, without inserting DOM after hydration.
function content(value: string): ReactNode {
  if (value.startsWith(RICH)) {
    // Keep safe inline emphasis in React's initial HTML. Never use raw innerHTML.
    const raw = value.slice(RICH.length)
      .replace(/<br\s*\/?\s*>/gi, '\n')
      .replace(/<\/(p|div|li)>/gi, '\n');
    const tokens = raw.split(/(<\/?(?:b|strong|i|em|u|s)\s*>|<[^>]*>)/gi);
    const stack: { tag: string; items: ReactNode[] }[] = [{ tag: '', items: [] }];
    const decode = (s: string) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    tokens.forEach((token, i) => {
      const opening = token.match(/^<(b|strong|i|em|u|s)\s*>$/i);
      const closing = token.match(/^<\/(b|strong|i|em|u|s)\s*>$/i);
      if (opening) stack.push({ tag: opening[1].toLowerCase(), items: [] });
      else if (closing && stack.length > 1) {
        const item = stack.pop()!;
        stack[stack.length - 1].items.push(React.createElement(item.tag, {key:i}, ...item.items));
      } else if (!token.startsWith('<')) stack[stack.length - 1].items.push(decode(token));
    });
    while (stack.length > 1) {
      const item = stack.pop()!;
      stack[stack.length - 1].items.push(...item.items);
    }
    return stack[0].items.map((part, i) => typeof part === 'string' && part.includes('\n')
      ? <React.Fragment key={i}>{part.split('\n').map((line,j) => <React.Fragment key={j}>{j > 0 && <br/>}{line}</React.Fragment>)}</React.Fragment>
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

  const find = (kind: CmsKind, source: string, sharedElement: boolean) => {
    const own = latest(local, kind, source);
    if (!sharedElement) return own;
    const global = latest(shared, kind, source);
    return !own ? global : !global ? own : (own.updated_at || '') >= (global.updated_at || '') ? own : global;
  };

  function replace(node: ReactNode, inheritedShared = false, ignore = false, slot = ''): ReactNode {
    if (typeof node === 'string') {
      if (ignore || !norm(node)) return node;
      const rec = (slot && find('text', slot, inheritedShared)) || find('text', node, inheritedShared);
      const fmt = (slot && find('format', STYLE + slot, inheritedShared)) || find('format', STYLE + node, inheritedShared);
      if (!rec && !fmt) return node;
      const value = rec?.value ?? node;
      if (value === HIDDEN) return <span data-mn-cms-rendered="1" hidden />;
      return <span data-mn-cms-rendered="1" style={styleFrom(fmt?.value)}>{content(value)}</span>;
    }
    if (node === null || node === undefined || typeof node === 'boolean' || typeof node === 'number') return node;
    if (Array.isArray(node)) return node.map((item, i) => <React.Fragment key={i}>{replace(item, inheritedShared, ignore, slot)}</React.Fragment>);
    if (!isValidElement<Props>(node)) return node;
    const props = node.props;
    const tag = typeof node.type === 'string' ? node.type : '';
    const cls = typeof props.className === 'string' ? props.className : '';
    const ignored = ignore || Boolean(props['data-cms-ignore']) || Boolean(props['data-mn-cms-rendered']);
    const sharedElement = inheritedShared || tag === 'header' || tag === 'nav' || tag === 'footer' ||
      Boolean(props['data-mn-cms-shared']) || /\b(nm-nav|nm-footer|navrow|footer)\b/.test(cls);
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
    const currentSlot = typeof props['data-mn-cms-key'] === 'string' ? props['data-mn-cms-key'] as string : slot;
    if (props.children !== undefined) next.children = Children.map(props.children, c => replace(c, sharedElement, ignored, currentSlot));
    // Some site sections are React components, not native tags; their props must be mapped too.
    for (const key of ['title','description','label']) {
      if (typeof props[key] === 'string' && !ignored) {
        const rec = find('text', props[key] as string, sharedElement);
        if (rec && rec.value !== HIDDEN && !rec.value.startsWith(RICH)) next[key] = rec.value;
      }
    }
    for (const key of ['src','photo']) {
      if (typeof props[key] === 'string' && !ignored) {
        const rec = find('image', props[key] as string, sharedElement);
        if (rec && rec.value !== HIDDEN && /^https:\/\//.test(rec.value)) next[key] = rec.value;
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
        if (bg !== current.backgroundImage) next.style = { ...current, backgroundImage: bg };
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
      next.children = <>{logo.startsWith('https://') && <img className="mn-cms-logo-image" src={logo} alt="MONGOL NAMSHIN logo" style={{width:36,height:36,objectFit:'contain',borderRadius:'50%',flexShrink:0,marginRight:10}} />}{brandedChildren}</>;
      next.className = cls + ' mn-cms-logo';
    }
    return cloneElement(node, next);
  }
  return <>{replace(children)}</>;
}
export { RenderTree as CmsTree };
