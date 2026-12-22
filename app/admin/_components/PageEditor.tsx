'use client';
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  EMPTY_SECTION_STYLE, HIDDEN, IMAGE_POS, IMAGE_POS_CLASS, LANGS, LAYOUT, LAYOUT_ITEMS, LINK, RICH, SECTION, SECTION_ORDER, SECTION_STYLE, STYLE,
  isEmptyStyle, isSafeHref, isSafeImage, readImagePos, sanitizeElementStyle, sanitizeImagePos, sanitizeOffset, sanitizeRich, sanitizeSectionStyle,
  type CmsRoute, type ElementStyle, type ImagePos, type Lang, type LayoutId, type PageDef, type SectionStyle,
} from '../../../lib/cms-shared';
import { ImagePositionEditor } from './ImagePositionEditor';
import { HistoryDialog, PreviewFrame, PublishBar, useCmsDraft, type CmsDraft } from './cms';
import { MediaPicker } from './MediaPicker';
import { isHeroVideo } from '../../../lib/home-content';
import { OPEN_PAGE_EVENT, PAGE_SHOWN_EVENT } from './AdminShell';
import { checkImageFile, fmtSize, uploadImage } from './api';
import { ColorField, Field, Icon, LangTabs, Notice, Spinner } from './ui';
import { ToursHeroEditor } from './ToursHeroEditor';
import { HERO_GOTO_EVENT, TOURS_HERO_SECTION, TOURS_HERO_SLIDES } from '../../../lib/tours-hero';

type Item = {
  uid: string; kind: 'text' | 'image'; source: string; stable: boolean; shared: boolean;
  label: string; text: string; tag: string; href?: string; hidden: boolean;
  /** A background video slot (data-mn-cms-video): edited as an https .mp4/.webm address. */
  video?: boolean;
  /** Class of the element the text sits in (used only to name the field). */
  cls?: string;
  /** Repeated card the field sits in (company card, news card…), and its place on the page. */
  group?: string; groupLabel?: string; pos?: number;
};
type Section = { id: string; label: string; items: Item[]; reorder: boolean };
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
const SKIP = 'script,style,noscript,svg,select,option,textarea,input,[data-cms-ignore]';
const urlFrom = (css: string) => css.match(/url\(["']?([^"')]+)["']?\)/)?.[1] || '';

function directText(el: Element) {
  const rendered = el.querySelector(':scope > [data-mn-cms-id]');
  if (rendered) return rendered.textContent || '';
  return Array.from(el.childNodes).filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join(' ');
}

/** Outermost repeated block (one of several siblings with the same tag and class) between el and its section. */
function cardOf(el: Element, sec: Element): Element | null {
  let found: Element | null = null;
  for (let a: Element | null = el; a && a !== sec; a = a.parentElement) {
    const parent = a.parentElement;
    if (!parent) break;
    const me = a;
    const twins = Array.from(parent.children).filter(c => c.tagName === me.tagName && c.className === me.className);
    if (twins.length >= 2 && !/^(SPAN|BR|A|P|B|STRONG|EM|I|H[1-6])$/.test(me.tagName)) found = me;
  }
  return found;
}
function cardTitle(card: Element, n: number): string {
  const h = card.querySelector('h1,h2,h3,h4,h5,strong,[class*="title"],[class*="name"]');
  const t = norm(h?.textContent || '') || norm(card.textContent || '');
  return t ? (t.length > 48 ? t.slice(0, 46) + '…' : t) : `Карт ${n}`;
}

/** Read the editable structure of the rendered page from the preview frame. */
function scan(doc: Document, page: PageDef, allow: (id: string) => boolean): Section[] {
  const defs = new Map(page.sections.map(s => [s.id, s]));
  return Array.from(doc.querySelectorAll<HTMLElement>('[data-mn-section]')).filter(el => allow(el.dataset.mnSection || '')).map(sec => {
    const id = sec.dataset.mnSection || '';
    const shared = id.startsWith('site.');
    const items: Item[] = [];
    const seen = new Set<string>();
    const owns = (el: Element) => el.closest('[data-mn-section]') === sec;
    const at = new Map<string, Element>(); // uid → element, for card grouping and page order
    for (const el of Array.from(sec.querySelectorAll<HTMLElement>('[data-mn-cms-key]'))) {
      if (!owns(el)) continue;
      const key = el.dataset.mnCmsKey || '';
      if (!key || seen.has('t:' + key)) continue;
      seen.add('t:' + key); at.set('t:' + key, el);
      const hidden = Boolean(el.querySelector(':scope > [data-mn-cms-id][hidden]'));
      items.push({ uid: 't:' + key, kind: 'text', source: key, stable: true, shared, label: key, text: norm(directText(el)), tag: el.tagName.toLowerCase(), href: el.tagName === 'A' ? el.getAttribute('href') || '' : undefined, hidden });
    }
    // Images with a stable ID: edited by that ID (same picture in every language unless chosen otherwise).
    for (const el of Array.from(sec.querySelectorAll<HTMLElement>('[data-mn-cms-image-key]'))) {
      const key = el.dataset.mnCmsImageKey || '';
      if (!key || !owns(el) || seen.has('i:' + key)) continue;
      seen.add('i:' + key); at.set('i:' + key, el);
      // The element comes from the preview frame, so instanceof against this window's classes is always false.
      const inner = el.tagName === 'IMG' ? el : el.querySelector('img');
      const video = el.hasAttribute('data-mn-cms-video');
      const shown = video ? el.getAttribute('data-mn-cms-video') || '' : inner ? inner.getAttribute('src') || '' : urlFrom(el.style.backgroundImage || '');
      items.push({ uid: 'i:' + key, kind: 'image', source: key, stable: true, shared, label: el.dataset.mnCmsImageLabel || key, text: shown, tag: video ? 'video' : 'img', hidden: false, video });
    }
    const images: [string, string, Element][] = [];
    for (const img of Array.from(sec.querySelectorAll<HTMLImageElement>('img'))) {
      // data-mn-cms-no-image-edit: pictures managed on another screen (e.g. news thumbnails → News).
      if (!owns(img) || img.classList.contains('mn-cms-logo-image') || img.closest('[data-mn-cms-image-key],[data-mn-cms-no-image-edit]')) continue;
      images.push([img.dataset.mnCmsImage || img.getAttribute('src') || '', img.alt || 'Зураг', img]);
    }
    for (const el of [sec, ...Array.from(sec.querySelectorAll<HTMLElement>('[style*="background-image"]'))]) {
      const raw = urlFrom(el.dataset.mnCmsBg || el.style.backgroundImage || '');
      if (raw && owns(el) && !el.closest('[data-mn-hero-layer],[data-mn-cms-image-key]')) images.push([raw, 'Дэвсгэр зураг', el]);
    }
    for (const [src, alt, el] of images) {
      if (!src || src.startsWith('data:') || seen.has('i:' + src)) continue;
      seen.add('i:' + src); at.set('i:' + src, el);
      items.push({ uid: 'i:' + src, kind: 'image', source: src, stable: true, shared, label: alt, text: src, tag: 'img', hidden: false });
    }
    // Remaining copy without a stable key: edited by its original text in that language (legacy records).
    const walker = doc.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode()) && items.length < 220) {
      const parent = node.parentElement;
      const text = norm(node.textContent || '');
      if (!parent || text.length < 2 || text.length > 3000 || !/[\p{L}\d]/u.test(text)) continue;
      if (parent.closest(SKIP) || parent.hasAttribute('data-mn-cms-key') || parent.closest('[data-mn-cms-id]') || !owns(parent)) continue;
      const rendered = parent.closest<HTMLElement>('[data-mn-cms-rendered]');
      const source = rendered?.dataset.mnCmsSource || text;
      if (seen.has('t:' + source)) continue;
      seen.add('t:' + source); at.set('t:' + source, parent);
      items.push({ uid: 't:' + source, kind: 'text', source, stable: false, shared, label: 'Бичвэр', text, tag: parent.tagName.toLowerCase(), hidden: false });
    }
    for (const span of Array.from(sec.querySelectorAll<HTMLElement>('span[data-mn-cms-rendered][hidden]:not([data-mn-cms-id])'))) {
      const source = span.dataset.mnCmsSource || '';
      if (!source || seen.has('t:' + source) || !owns(span)) continue;
      seen.add('t:' + source); at.set('t:' + source, span);
      items.push({ uid: 't:' + source, kind: 'text', source, stable: false, shared, label: 'Нуусан бичвэр', text: source, tag: 'span', hidden: true });
    }
    // Page order and card grouping, so the form reads like the page.
    const order = new Map<Element, number>();
    Array.from(sec.querySelectorAll('*')).forEach((e, i) => order.set(e, i + 1));
    const cards = new Map<Element, { id: string; label: string }>();
    for (const it of items) {
      const el = at.get(it.uid);
      if (!el) continue;
      it.pos = order.get(el) ?? 0;
      it.cls = `${el.getAttribute('class') || ''} ${el.parentElement?.getAttribute('class') || ''}`.toLowerCase();
      // Fields that belong together but sit apart on the page (a name in a list, its picture beside it) name their
      // card with data-mn-cms-card; those group by that name.
      const tagged = el.closest<HTMLElement>('[data-mn-cms-card]');
      if (tagged && sec.contains(tagged)) {
        const id = 'tag:' + tagged.dataset.mnCmsCard;
        it.group = id; it.groupLabel = tagged.dataset.mnCmsCardLabel || tagged.dataset.mnCmsCard || 'Карт';
        continue;
      }
      // A single card block (one stat, a signature box) still groups its own fields, like repeated cards do.
      const card = cardOf(el, sec) || el.parentElement?.closest('article, [class*="card"], [class*="stat"], [class*="sign"]');
      if (card && !sec.contains(card)) continue;
      if (!card || card === sec) continue;
      let c = cards.get(card);
      if (!c) { c = { id: 'card' + (order.get(card) ?? cards.size), label: cardTitle(card, cards.size + 1) }; cards.set(card, c); }
      it.group = c.id; it.groupLabel = c.label;
    }
    // A "card" holding only one field is just a line; keep it with the other fields.
    const sizes = new Map<string, number>();
    for (const it of items) if (it.group) sizes.set(it.group, (sizes.get(it.group) || 0) + 1);
    for (const it of items) if (it.group && (sizes.get(it.group) || 0) < 2) { it.group = undefined; it.groupLabel = undefined; }
    items.sort((a, b) => (a.pos ?? 1e9) - (b.pos ?? 1e9));
    return { id, label: defs.get(id)?.label || (id === 'site.header' ? 'Толгой цэс' : id === 'site.footer' ? 'Footer' : id), items, reorder: Boolean(defs.get(id)?.reorder) };
  });
}

// ---------- rich text helpers (contentEditable ⇄ stored value) ----------
function valueToHtml(v: string) {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (v.startsWith(RICH)) return sanitizeRich(v.slice(RICH.length));
  return esc(v).replace(/&lt;br\s*\/?&gt;/gi, '<br>').replace(/\n/g, '<br>');
}
function htmlToValue(el: HTMLElement) {
  const html = sanitizeRich(el.innerHTML.replace(/<span[^>]*font-weight:\s*(bold|[6-9]00)[^>]*>([\s\S]*?)<\/span>/gi, '<b>$2</b>'));
  if (/<(b|strong|i|em|u|s|a|ul|ol)\b/i.test(html)) return RICH + html;
  const tmp = el.ownerDocument.createElement('div');
  tmp.innerHTML = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, '');
  return (tmp.textContent || '').replace(/\n+$/, '');
}

const RICH_TOOLS: [string, ReactNode, string][] = [
  ['bold', <b key="b">B</b>, 'Тод'], ['italic', <i key="i">I</i>, 'Налуу'], ['underline', <u key="u">U</u>, 'Доогуур зураас'], ['strikeThrough', <s key="s">S</s>, 'Дундуур зураас'],
  ['|', null, ''],
  ['insertOrderedList', <svg key="ol" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" /></svg>, 'Дугаартай жагсаалт'],
  ['insertUnorderedList', <svg key="ul" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6h12M9 12h12M9 18h12" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></svg>, 'Цэгтэй жагсаалт'],
  ['|', null, ''],
  ['createLink', <svg key="ln" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>, 'Холбоос'],
  ['removeFormat', <svg key="rf" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7V4h16v3M9 20h6M12 4 9 20M3 3l18 18" /></svg>, 'Хэлбэржүүлэлт арилгах'],
  ['|', null, ''],
  ['undo', <svg key="un" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></svg>, 'Буцаах'],
  ['redo', <svg key="re" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 14 5-5-5-5" /><path d="M20 9H9a5 5 0 0 0 0 10h3" /></svg>, 'Дахин хийх'],
];

function RichEditor({ initial, resetKey, onChange }: { initial: string; resetKey: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ref.current) ref.current.innerHTML = valueToHtml(initial); }, [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Follow outside changes (preview reloaded in another language, undo, discard) unless the user is typing here.
  useEffect(() => {
    const el = ref.current;
    if (!el || el === document.activeElement || el.contains(document.activeElement)) return;
    const html = valueToHtml(initial);
    if (el.innerHTML !== html) el.innerHTML = html;
  }, [initial]);
  const cmd = (c: string) => {
    ref.current?.focus();
    if (c === 'createLink') { const url = window.prompt('Холбоос (https://...)'); if (!url || !/^https:\/\//i.test(url)) return; document.execCommand(c, false, url); }
    else document.execCommand(c, false);
    if (ref.current) onChange(htmlToValue(ref.current));
  };
  return <div className="mna-stack" style={{ gap: 6 }}>
    <div className="mna-richbar" aria-label="Бичвэрийн хэрэгсэл">
      {RICH_TOOLS.map(([c, label, title], k) => c === '|' ? <span key={k} className="mna-richbar-sep" aria-hidden="true" /> :
        <button key={c} type="button" title={title} aria-label={title} onMouseDown={e => e.preventDefault()} onClick={() => cmd(c)}>{label}</button>)}
    </div>
    <div ref={ref} className="mna-rich" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Бичвэр"
      onInput={e => onChange(htmlToValue(e.currentTarget))}
      onPaste={e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }} />
  </div>;
}

function readJson<T>(raw: string | undefined, clean: (v: unknown) => T, empty: T): T {
  if (!raw) return empty;
  try { return clean(JSON.parse(raw)); } catch { return empty; }
}

// Upload straight from the computer: preview first, upload on confirm, and only then point the draft at
// the new file, so the current image stays until the upload has succeeded. Storage and validation are the
// protected /api/cms-admin/media endpoint (Supabase); nothing secret reaches the browser.
export function ImageUpload({ allLangs, onUploaded }: { allLangs: boolean; onUploaded: (url: string) => void }) {
  const [pending, setPending] = useState<{ file: File; preview: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);
  useEffect(() => () => { if (pending) URL.revokeObjectURL(pending.preview); }, [pending]);
  function choose(file: File | undefined) {
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) { setMsg({ kind: 'bad', text: problem }); setPending(null); return; }
    setMsg(null); setPending({ file, preview: URL.createObjectURL(file) });
  }
  async function confirm() {
    if (!pending) return;
    setBusy(true); setMsg(null);
    try {
      const r = await uploadImage(pending.file);
      onUploaded(r.url);
      setPending(null);
      setMsg({ kind: 'ok', text: `Зураг байршлаа (${allLangs ? 'MN/EN/KO' : 'зөвхөн энэ хэл'}). Ноорогт орсон: “Нийтлэх” дарвал сайтад гарна.` });
    } catch (e) { setMsg({ kind: 'bad', text: e instanceof Error ? e.message : 'Зураг байршуулж чадсангүй. Одоогийн зураг хэвээр.' }); }
    finally { setBusy(false); }
  }
  return <div className="mna-stack" style={{ gap: 8 }}>
    <label className="mna-btn small" style={{ cursor: busy ? 'wait' : 'pointer', alignSelf: 'flex-start' }}>{Icon.media}Зураг оруулах
      <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={e => { choose(e.target.files?.[0]); e.target.value = ''; }} /></label>
    {pending && <div className="mna-card mna-stack" style={{ padding: 10, gap: 8 }} data-mna-upload-preview>
      <span className="mna-small mna-muted">Урьдчилан харах · {pending.file.name} · {fmtSize(pending.file.size)}</span>
      <img className="mna-img-preview" src={pending.preview} alt="Сонгосон зураг" />
      <div className="mna-row">
        <button type="button" className="mna-btn primary small" disabled={busy} onClick={() => void confirm()}>{busy ? 'Байршуулж байна…' : 'Байршуулах'}</button>
        <button type="button" className="mna-btn small" disabled={busy} onClick={() => setPending(null)}>Болих</button>
      </div>
    </div>}
    {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
    <span className="mna-small mna-muted">JPG, PNG, WEBP · 5MB хүртэл. Серверт дахин шалгана.</span>
  </div>;
}

// Drop zone: click or drag a picture in; it uploads at once and the draft points at it (current image stays on failure).
export function DropUpload({ onUploaded, compact = false }: { onUploaded: (url: string) => void; compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);
  async function take(file: File | undefined) {
    if (!file || busy) return;
    const problem = checkImageFile(file);
    if (problem) { setMsg({ kind: 'bad', text: problem }); return; }
    setBusy(true); setMsg(null);
    try { const r = await uploadImage(file); onUploaded(r.url); setMsg({ kind: 'ok', text: 'Зураг ноорогт орлоо. “Нийтлэх” дарвал сайтад гарна.' }); }
    catch (e) { setMsg({ kind: 'bad', text: e instanceof Error ? e.message : 'Зураг байршуулж чадсангүй. Одоогийн зураг хэвээр.' }); }
    finally { setBusy(false); }
  }
  return <div className="mna-stack" style={{ gap: 6 }}>
    <label className={`mna-drop${over ? ' is-over' : ''}${busy ? ' is-busy' : ''}${compact ? ' is-compact' : ''}`}
      onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files?.[0]); }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 18a4.5 4.5 0 0 1-.7-8.95A6 6 0 0 1 17.8 8.2 4 4 0 0 1 17 18" /><path d="m12 12-3 3m3-3 3 3m-3-3v9" /></svg>
      <span>{busy ? 'Байршуулж байна…' : 'Зургаа энд дарж эсвэл зөөж оруулна уу.'}</span>
      <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={e => { void take(e.target.files?.[0]); e.target.value = ''; }} />
    </label>
    {msg ? <Notice kind={msg.kind}>{msg.text}</Notice> : <span className="mna-small mna-muted">JPG, PNG, WEBP · 5MB хүртэл.</span>}
  </div>;
}

// Position of a whole layout block (one shared record, all languages). Breadcrumb: left/right only.
const STEP = 4;
function OffsetPanel({ id, title, hint, draft }: { id: LayoutId; title: string; hint: string; draft: CmsDraft }) {
  const ref = { route: '/' as CmsRoute, lang: 'mn' as const, kind: 'text' as const, source: LAYOUT + id };
  const raw = draft.value(ref);
  let cur = { x: 0, y: 0 };
  try { if (raw) cur = sanitizeOffset(id, JSON.parse(raw)); } catch { /* invalid record: treat as 0 */ }
  const lim = LAYOUT_ITEMS[id];
  const vertical = lim.y > 0;
  function put(x: number, y: number) {
    const next = sanitizeOffset(id, { x, y });
    draft.set(ref, !next.x && !next.y && !draft.isPublished(ref) ? null : JSON.stringify(next));
  }
  const btn = (label: string, aria: string, dx: number, dy: number, disabled: boolean) =>
    <button type="button" aria-label={aria} title={aria} disabled={disabled} onClick={() => put(cur.x + dx, cur.y + dy)}>{label}</button>;
  return <div className="mna-card mna-stack" data-mna-offset={id} style={{ padding: 12, gap: 8 }}>
    <div className="mna-row" style={{ justifyContent: 'space-between' }}><strong>{title}</strong>{draft.isChanged(ref) && <span className="mna-pill warn">●</span>}</div>
    <p className="mna-small mna-muted" style={{ margin: 0 }}>{hint}</p>
    <div className="mna-row">
      {vertical ? <div className="mna-pad" aria-label={`${title}: байрлал`}>
        <span />{btn('↑', 'Дээш', 0, -STEP, cur.y <= -lim.y)}<span />
        {btn('←', 'Зүүн', -STEP, 0, cur.x <= -lim.x)}
        <button type="button" aria-label="Анхны байрлал" title="Анхны байрлал" onClick={() => put(0, 0)}>⟲</button>
        {btn('→', 'Баруун', STEP, 0, cur.x >= lim.x)}
        <span />{btn('↓', 'Доош', 0, STEP, cur.y >= lim.y)}<span />
      </div> : <div className="mna-pad mna-pad-row" aria-label={`${title}: хэвтээ байрлал`}>
        {btn('←', 'Зүүн', -STEP, 0, cur.x <= -lim.x)}
        <button type="button" aria-label="Анхны байрлал" title="Анхны байрлал" onClick={() => put(0, 0)}>⟲</button>
        {btn('→', 'Баруун', STEP, 0, cur.x >= lim.x)}
      </div>}
      <span className="mna-small mna-muted">X {cur.x}px{vertical ? ` · Y ${cur.y}px` : ''}</span>
    </div>
  </div>;
}

/** The image's frame in the preview: its shape and how the site's CSS draws it without saved framing. */
type ImageProbe = { aspect: number; baseline: ImagePos };
/** The element's current on-page font size (px) and whether the design makes it bold, so the controls start from what is shown. */
type FontProbe = { size: number; bold: boolean };
function probeFont(doc: Document | null, source: string): FontProbe | null {
  const el = doc?.querySelector<HTMLElement>(`[data-mn-cms-key="${CSS.escape(source)}"]`);
  if (!el || !el.getClientRects().length) return null;
  const cs = getComputedStyle(el), px = parseFloat(cs.fontSize);
  return Number.isFinite(px) && px > 0 ? { size: Math.round(px), bold: Number(cs.fontWeight) >= 600 } : null;
}

function probeImage(doc: Document | null, source: string): ImageProbe | null {
  if (!doc) return null;
  const el = doc.querySelector<HTMLElement>(`[data-mn-cms-image-key="${CSS.escape(source)}"]`)
    || Array.from(doc.querySelectorAll<HTMLImageElement>('img')).find(i => (i.dataset.mnCmsImage || i.getAttribute('src')) === source) || null;
  const img = (el?.tagName === 'IMG' ? el : el?.querySelector('img')) as HTMLImageElement | null | undefined; // cross-frame: no instanceof
  if (!img || !img.offsetWidth || !img.offsetHeight) return null;
  // Read the page's own CSS, not the saved framing: take the framing class off for the measurement.
  const framed = img.classList.contains(IMAGE_POS_CLASS);
  if (framed) img.classList.remove(IMAGE_POS_CLASS);
  const cs = (doc.defaultView || window).getComputedStyle(img);
  const [px, py] = cs.objectPosition.split(/\s+/).map(v => (v.endsWith('%') ? parseFloat(v) : NaN));
  const baseline = sanitizeImagePos({ imagePositionX: Number.isFinite(px) ? px : 50, imagePositionY: Number.isFinite(py) ? py : 50, imageScale: 1, imageFit: cs.objectFit === 'contain' ? 'contain' : 'cover' });
  const aspect = img.offsetWidth / img.offsetHeight;
  if (framed) img.classList.add(IMAGE_POS_CLASS);
  return { aspect, baseline };
}

// Colours already used by the site theme (logo navy and green, body text, muted text, white).
const BRAND_SWATCHES = [['#22398a', 'Брэнд navy'], ['#1d2f74', 'Гүн navy'], ['#38ad90', 'Логоны ногоон'], ['#172033', 'Үндсэн бичвэр'], ['#5b6473', 'Саарал бичвэр'], ['#ffffff', 'Цагаан']] as const;

/** MN_TEXT_TOOLBAR_V1: one compact, word-processor-like row for a text's size, style, colour, alignment, spacing and position. */
const TEXT_SIZES = [10, 12, 13, 14, 16, 18, 20, 24, 28, 32, 40, 48, 56, 64, 80, 96, 120];
function TextToolbar({ item, page, lang, draft, fontProbe }: { item: Item; page: PageDef; lang: Lang; draft: CmsDraft; fontProbe?: () => FontProbe | null }) {
  const route: CmsRoute = item.shared ? '/' : page.record;
  const styleRef = { route, lang, kind: 'format' as const, source: STYLE + item.source };
  const style = readJson<ElementStyle>(draft.value(styleRef), sanitizeElementStyle, sanitizeElementStyle({}));
  const [allLangs, setAllLangs] = useState(true);
  const [step, setStep] = useState(4);
  const [menu, setMenu] = useState<'' | 'color' | 'move'>('');
  const bar = useRef<HTMLDivElement>(null);
  const [base] = useState(() => fontProbe?.() ?? null);
  const baseSize = base?.size ?? null, baseBold = base ? base.bold : /^h[1-6]$/.test(item.tag);
  const bold = style.fontWeight ? style.fontWeight >= 600 : baseBold;
  const size = style.fontSize || baseSize || 16;
  const langs = allLangs && item.stable ? LANGS : [lang];

  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setMenu(''); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(''); };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [menu]);

  function setStyle(patch: Partial<ElementStyle>) {
    const next = sanitizeElementStyle({ ...style, ...patch });
    for (const l of langs) {
      const ref = { ...styleRef, lang: l };
      const own = readJson<ElementStyle>(draft.value(ref), sanitizeElementStyle, sanitizeElementStyle({}));
      const merged = sanitizeElementStyle(l === lang ? next : { ...own, ...patch });
      draft.set(ref, isEmptyStyle(merged) ? null : JSON.stringify(merged));
    }
  }
  const nudge = (dx: number, dy: number) => setStyle({ x: style.x + dx * step, y: style.y + dy * step });
  const svg = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  const btn = (label: string, body: ReactNode, onClick: () => void, on?: boolean) =>
    <button type="button" title={label} aria-label={label} aria-pressed={on} onClick={onClick}>{body}</button>;

  return <div className="mna-tb" ref={bar} role="group" aria-label="Үсгийн тохиргоо">
    <span className="mna-tb-size" title="Үсгийн хэмжээ (px)">
      <input type="number" min={0} max={150} value={style.fontSize || ''} placeholder={baseSize ? String(baseSize) : 'Авто'} aria-label="Үсгийн хэмжээ (px)" onChange={e => setStyle({ fontSize: Number(e.target.value) || 0 })} />
      <select value="" aria-label="Хэмжээ сонгох" onChange={e => setStyle({ fontSize: Number(e.target.value) || 0 })}>
        <option value="" disabled hidden /><option value="0">Авто</option>{TEXT_SIZES.map(n => <option key={n} value={n}>{n}</option>)}
      </select>
    </span>
    {btn('Томруулах', <span className="mna-tb-a">A<sup>+</sup></span>, () => setStyle({ fontSize: Math.min(150, size + 1) }))}
    {btn('Жижигрүүлэх', <span className="mna-tb-a is-s">A<sup>−</sup></span>, () => setStyle({ fontSize: Math.max(8, size - 1) }))}
    <i className="mna-tb-sep" aria-hidden="true" />
    {/* Bold off on text the design makes bold is stored as regular weight. */}
    {btn('Тод', <b>B</b>, () => setStyle({ fontWeight: bold === baseBold ? (bold ? 400 : 700) : 0 }), bold)}
    {btn('Налуу', <em>I</em>, () => setStyle({ italic: style.italic ? undefined : true }), !!style.italic)}
    {btn('Доогуур зураас', <u>U</u>, () => setStyle({ underline: style.underline ? undefined : true }), !!style.underline)}
    <button type="button" className="mna-tb-drop" title="Үсгийн өнгө" aria-label="Үсгийн өнгө" aria-expanded={menu === 'color'} onClick={() => setMenu(m => m === 'color' ? '' : 'color')}>
      <span className="mna-tb-color">A<i className={style.color ? '' : 'is-auto'} style={style.color ? { background: style.color } : undefined} /></span>{svg('m7 10 5 5 5-5')}
    </button>
    <i className="mna-tb-sep" aria-hidden="true" />
    {([['left', 'Зүүн тийш', 'M4 6h16M4 10h10M4 14h16M4 18h10'], ['center', 'Голлуулах', 'M4 6h16M7 10h10M4 14h16M7 18h10'], ['right', 'Баруун тийш', 'M4 6h16M10 10h10M4 14h16M10 18h10']] as const).map(([a, l, d]) =>
      <Fragment key={a}>{btn(l, svg(d), () => setStyle({ align: style.align === a ? '' : a }), style.align === a)}</Fragment>)}
    <span className={`mna-tb-line${style.lineHeight ? ' is-on' : ''}`} title="Мөр хоорондын зай">{svg('M11 6h9M11 12h9M11 18h9M5 5v14M3 7l2-2 2 2M3 17l2 2 2-2')}
      <select value={style.lineHeight} aria-label="Мөр хоорондын зай" onChange={e => setStyle({ lineHeight: Number(e.target.value) })}>
        <option value={0}>Авто</option>{[...new Set([1.1, 1.35, 1.6, 2, ...(style.lineHeight ? [style.lineHeight] : [])])].sort((a, b) => a - b).map(n => <option key={n} value={n}>{n}</option>)}
      </select>
    </span>
    <button type="button" className={`mna-tb-drop${style.x || style.y ? ' is-on' : ''}`} title="Байрлал зөөх" aria-label="Байрлал зөөх" aria-expanded={menu === 'move'} onClick={() => setMenu(m => m === 'move' ? '' : 'move')}>
      {svg('M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3')}{svg('m7 10 5 5 5-5')}
    </button>
    <i className="mna-tb-sep" aria-hidden="true" />
    <button type="button" title="Бүх загварыг арилгах" aria-label="Бүх загварыг арилгах" disabled={isEmptyStyle(style)} onClick={() => { for (const l of langs) draft.set({ ...styleRef, lang: l }, null); }}>{svg('m7 20-4-4a1.5 1.5 0 0 1 0-2L13 4a1.5 1.5 0 0 1 2 0l5 5a1.5 1.5 0 0 1 0 2l-9 9H7ZM8 9l7 7M11 20h9')}</button>
    {item.stable && <label className="mna-tb-langs" title="Загварыг гурван хэлэнд зэрэг өөрчлөх"><input type="checkbox" checked={allLangs} onChange={e => setAllLangs(e.target.checked)} />3 хэлэнд</label>}

    {menu === 'color' && <div className="mna-tb-pop">
      <div className="mna-swatches" role="group" aria-label="Брэндийн өнгө">
        {BRAND_SWATCHES.map(([c, l]) => <button key={c} type="button" aria-label={l} aria-pressed={style.color.toLowerCase() === c} style={{ background: c }} onClick={() => setStyle({ color: c })} />)}
      </div>
      <ColorField label="Өөр өнгө" value={style.color} onChange={v => setStyle({ color: v })} />
      {style.color && <button type="button" className="mna-btn small ghost" onClick={() => { setStyle({ color: '' }); setMenu(''); }}>Анхны өнгө</button>}
    </div>}
    {menu === 'move' && <div className="mna-tb-pop"><div className="mna-insp-move">
      <div className="mna-joy" role="group" aria-label="Байрлал зөөх">
        <button type="button" className="u" aria-label="Дээш" onClick={() => nudge(0, -1)}>↑</button>
        <button type="button" className="l" aria-label="Зүүн" onClick={() => nudge(-1, 0)}>←</button>
        <button type="button" className="c" aria-label="Байранд нь" title="Байранд нь" onClick={() => setStyle({ x: 0, y: 0 })}>●</button>
        <button type="button" className="r" aria-label="Баруун" onClick={() => nudge(1, 0)}>→</button>
        <button type="button" className="d" aria-label="Доош" onClick={() => nudge(0, 1)}>↓</button>
      </div>
      <div className="mna-insp-xy">
        <label><span>X</span><input type="number" min={-300} max={300} value={style.x} onChange={e => setStyle({ x: Number(e.target.value) || 0 })} /><i>px</i></label>
        <label><span>Y</span><input type="number" min={-300} max={300} value={style.y} onChange={e => setStyle({ y: Number(e.target.value) || 0 })} /><i>px</i></label>
        <div className="mna-seg mna-seg-sm" role="group" aria-label="Нэг дарахад">
          {[1, 4, 10, 20].map(n => <button key={n} type="button" aria-pressed={step === n} onClick={() => setStep(n)}>{n}px</button>)}
        </div>
      </div>
    </div></div>}
  </div>;
}

function ElementInspector({ item, page, lang, setLang, draft, probe, fontProbe }: { item: Item; page: PageDef; lang: Lang; setLang: (l: Lang) => void; draft: CmsDraft; probe?: () => ImageProbe | null; fontProbe?: () => FontProbe | null }) {
  const route: CmsRoute = item.shared ? '/' : page.record;
  const textRef = { route, lang, kind: item.kind, source: item.source } as const;
  const linkRef = { route, lang, kind: 'text' as const, source: LINK + item.source };
  const current = draft.value(textRef);
  const [allLangs, setAllLangs] = useState(true);
  const [picker, setPicker] = useState(false);
  const hidden = current === HIDDEN;

  function setImage(url: string | null) {
    for (const l of (allLangs ? LANGS : [lang])) draft.set({ ...textRef, lang: l }, url);
  }
  // Framing (position, zoom, fit) is stored next to the image record: same route, per language.
  const posRef = { route, lang, kind: 'format' as const, source: IMAGE_POS + item.source };
  const [frameInfo, setFrameInfo] = useState<ImageProbe | null>(() => (item.kind === 'image' ? probe?.() ?? null : null));

  if (item.kind === 'image') {
    const keyed = !/^(https?:|\/)/.test(item.source); // stable image ID rather than a picture URL
    const original = keyed ? item.text : item.source;
    const value = current && current !== HIDDEN ? current : original;
    const imageIn = (l: Lang) => { const v = draft.value({ ...textRef, lang: l }); return v && v !== HIDDEN ? v : original; };
    // One shared framing while every language shows the same picture; a language with its own picture keeps its own.
    const sameEverywhere = LANGS.every(l => imageIn(l) === imageIn(lang));
    const setPos = (v: ImagePos | null) => { for (const l of (allLangs && sameEverywhere ? LANGS : [lang])) draft.set({ ...posRef, lang: l }, v ? JSON.stringify(v) : null); };
    return <div className="mna-stack">
      {keyed && <span className="mna-pill ok" title={item.source} style={{ alignSelf: 'flex-start' }}>Тогтмол ID · {item.label}</span>}
      {value ? <img className="mna-img-preview" src={value} alt="" /> : <Notice kind="info">Одоогоор зураг байхгүй (жишээ нь лого оруулаагүй). Доороос сонгож оруулна уу.</Notice>}
      <Field label="Зургийн хаяг (URL)"><input type="url" value={current && current !== HIDDEN ? current : ''} placeholder={original} onChange={e => setImage(e.target.value.trim() || null)} /></Field>
      {current && current !== HIDDEN && !isSafeImage(current) && <Notice kind="warn">https:// эсвэл /зураг.jpg хэлбэрийн хаяг оруулна уу.</Notice>}
      <div className="mna-row">
        <button type="button" className="mna-btn primary small" onClick={() => setPicker(true)}>{Icon.media}Зургийн сангаас</button>
        <button type="button" className="mna-btn small" onClick={() => setImage(null)} disabled={!current}>Анхны зураг</button>
        <button type="button" className="mna-btn small danger" onClick={() => setImage(hidden ? null : HIDDEN)}>{hidden ? 'Харуулах' : 'Нуух'}</button>
      </div>
      <ImageUpload allLangs={allLangs} onUploaded={setImage} />
      <label className="mna-row mna-small"><input type="checkbox" checked={allLangs} onChange={e => setAllLangs(e.target.checked)} /> Бүх хэлэнд (MN/EN/KO) ижил зураг</label>
      {picker && <MediaPicker onClose={() => setPicker(false)} onSelect={url => { setImage(url); setPicker(false); }} />}
      {value && !hidden && <>
        <div className="mna-sep" />
        <h3>Зургийн байрлал</h3>
        {frameInfo
          ? <ImagePositionEditor src={value} value={readImagePos(draft.value(posRef))} baseline={frameInfo.baseline} aspect={frameInfo.aspect} onChange={setPos} />
          : <Notice kind="info">Урьдчилсан харагдац дээр зураг ачаалагдсаны дараа байрлал тохируулна. <button type="button" className="mna-btn small" onClick={() => setFrameInfo(probe?.() ?? null)}>Дахин шалгах</button></Notice>}
        <p className="mna-small mna-muted" style={{ margin: 0 }}>{allLangs && sameEverywhere ? 'Байрлал MN / EN / KO бүх хэлэнд ижил хадгалагдана.' : `Байрлал зөвхөн ${lang.toUpperCase()} хэлэнд хадгалагдана${sameEverywhere ? '' : ' (энэ хэлний зураг бусдаасаа өөр)'}.`} “Ноорог хадгалах” → “Нийтлэх”-ээр сайтад гарна.</p>
      </>}
    </div>;
  }

  return <div className="mna-insp">
    <div className="mna-insp-head">
      <div style={{ minWidth: 0 }}>
        <small>{/^h[1-3]$/.test(item.tag) ? 'Гарчиг' : /^h[4-6]$/.test(item.tag) ? 'Дэд гарчиг' : item.tag === 'a' || item.tag === 'button' ? 'Холбоос, товч' : 'Бичвэр'}</small>
        <strong title={item.text}>{(item.text || item.label || '').replace(/<[^>]+>/g, '').slice(0, 60) || 'Сонгосон элемент'}</strong>
      </div>
      {item.stable ? <span className="mna-pill ok" title={item.source}>Тогтмол ID</span> : <span className="mna-pill warn" title="Энэ бичвэрт тогтмол ID байхгүй тул тухайн хэлний эх бичвэрээр танигдана.">Эх бичвэрээр</span>}
    </div>

    <section className="mna-insp-card">
      <header><span>Бичвэр</span><LangTabs value={lang} onChange={setLang} marks={{ mn: draft.isChanged({ ...textRef, lang: 'mn' }), en: draft.isChanged({ ...textRef, lang: 'en' }), ko: draft.isChanged({ ...textRef, lang: 'ko' }) }} /></header>
      {!item.stable && <p className="mna-insp-note">Энэ бичвэр зөвхөн {lang.toUpperCase()} хэл дээр засагдана. Бусад хэлийг тухайн хэлний preview-ээс сонгож засна.</p>}
      {!hidden && <TextToolbar item={item} page={page} lang={lang} draft={draft} fontProbe={fontProbe} />}
      {hidden ? <Notice kind="warn">Энэ хэл дээр нуугдсан.</Notice> :
        <RichEditor key={`${item.uid}|${lang}`} resetKey={`${item.uid}|${lang}|${draft.rows?.length}`} initial={current ?? item.text} onChange={v => draft.set(textRef, v === item.text && !draft.isPublished(textRef) ? null : v)} />}
      <div className="mna-insp-actions">
        <button type="button" className="mna-btn small ghost" disabled={!current && !draft.isChanged(textRef)} onClick={() => draft.set(textRef, null)} title="Кодын анхны бичвэр рүү буцаах">{Icon.refresh}Анхны бичвэр</button>
        <button type="button" className="mna-btn small ghost" onClick={() => draft.set(textRef, hidden ? null : HIDDEN)}>{hidden ? Icon.eye : Icon.eyeOff}{hidden ? 'Харуулах' : 'Нуух'}</button>
      </div>
      {item.href !== undefined && item.stable && <Field label="Холбоос (href)" hint="/хуудас, #хэсэг, https://, mailto:, tel:">
        <input type="text" value={draft.value(linkRef) ?? ''} placeholder={item.href} onChange={e => { const v = e.target.value.trim(); for (const l of LANGS) draft.set({ ...linkRef, lang: l }, v || null); }} />
        {draft.value(linkRef) && !isSafeHref(draft.value(linkRef)) && <Notice kind="bad">Зөвшөөрөгдөөгүй холбоос.</Notice>}
      </Field>}
    </section>
  </div>;
}

function SectionInspector({ section, page, draft, order, move }: { section: Section; page: PageDef; draft: CmsDraft; order: string[]; move: (dir: -1 | 1) => void }) {
  const visRef = { route: page.record, lang: 'mn' as const, kind: 'text' as const, source: SECTION + section.id };
  const styleRef = { route: page.record, lang: 'mn' as const, kind: 'format' as const, source: SECTION_STYLE + section.id };
  const hidden = draft.value(visRef) === HIDDEN || draft.value(visRef) === '__MN_SECTION_REMOVED_V1__';
  const st = readJson<SectionStyle>(draft.value(styleRef), sanitizeSectionStyle, EMPTY_SECTION_STYLE);
  const setSt = (patch: Partial<SectionStyle>) => {
    const next = sanitizeSectionStyle({ ...st, ...patch });
    const empty = !next.bg && !next.color && next.pt === null && next.pb === null && !next.align;
    draft.set(styleRef, empty ? null : JSON.stringify(next));
  };
  const at = order.indexOf(section.id);
  const shared = section.id.startsWith('site.');
  return <div className="mna-stack">
    <div className="mna-row" style={{ justifyContent: 'space-between' }}>
      <strong>{section.label}</strong>
      {hidden ? <span className="mna-pill bad">Нуусан</span> : <span className="mna-pill ok">Харагдаж байна</span>}
    </div>
    <p className="mna-small mna-muted">Хэсгийн харагдах байдал, дэвсгэр, зай нь бүх хэлэнд нэг адил үйлчилнэ.</p>
    <div className="mna-row">
      {!shared && <button type="button" className={`mna-btn small ${hidden ? 'primary' : 'danger'}`} onClick={() => draft.set(visRef, hidden ? null : HIDDEN)}>{hidden ? <>{Icon.eye}Харуулах</> : <>{Icon.eyeOff}Хэсгийг нуух</>}</button>}
      {section.reorder && <>
        <button type="button" className="mna-btn small" disabled={at <= 0} onClick={() => move(-1)}>{Icon.up}Дээш</button>
        <button type="button" className="mna-btn small" disabled={at < 0 || at >= order.length - 1} onClick={() => move(1)}>{Icon.down}Доош</button>
      </>}
    </div>
    <div className="mna-sep" />
    <h3>Хэсгийн загвар</h3>
    <ColorField label="Дэвсгэр өнгө" value={st.bg} onChange={v => setSt({ bg: v })} />
    <ColorField label="Бичвэрийн өнгө" value={st.color} onChange={v => setSt({ color: v })} />
    <div className="mna-grid mna-grid-2">
      <Field label="Дээд зай (px)"><input type="number" min={0} max={240} value={st.pt ?? ''} placeholder="Одоогийн" onChange={e => setSt({ pt: e.target.value === '' ? null : Number(e.target.value) })} /></Field>
      <Field label="Доод зай (px)"><input type="number" min={0} max={240} value={st.pb ?? ''} placeholder="Одоогийн" onChange={e => setSt({ pb: e.target.value === '' ? null : Number(e.target.value) })} /></Field>
    </div>
    <Field label="Бичвэр тэгшлэх"><select value={st.align} onChange={e => setSt({ align: e.target.value as SectionStyle['align'] })}><option value="">Одоогийн</option><option value="left">Зүүн</option><option value="center">Голлох</option><option value="right">Баруун</option></select></Field>
    <button type="button" className="mna-btn small" onClick={() => draft.set(styleRef, null)}>Загварыг анхны байдалд</button>
  </div>;
}

// ---------- form view: one labelled form per section (default) ----------
const FIELD_NAMES: [RegExp, string][] = [
  [/^(title|heading|headline|name)$/, 'Гарчиг'], [/^(kicker|eyebrow|overline|tagline|label)$/, 'Жижиг гарчиг'],
  [/^(sub|subtitle|subheading)$/, 'Дэд гарчиг'], [/^(intro|lead|desc|description|text|body|summary|copy|content|note)$/, 'Тайлбар'],
  [/^(cta|button|btn|more|action)/, 'Товч'], [/^link/, 'Холбоос'], [/^(phone|tel)$/, 'Утас'],
  [/^(email|mail)$/, 'И-мэйл'], [/^address$/, 'Хаяг'], [/^(hours|time)$/, 'Цаг'], [/^(year|date)$/, 'Он, огноо'],
  [/^(quote)$/, 'Ишлэл'], [/^(sign|signature|author)$/, 'Гарын үсэг'], [/^(status)$/, 'Төлөв'],
];
function fieldName(i: Item): string {
  if (i.kind === 'image') return i.label && i.label !== i.source && !/^(https?:|\/)/.test(i.label) ? i.label : 'Зураг';
  if (i.hidden && !i.stable) return 'Нуусан бичвэр';
  const last = i.stable ? (i.source.split('.').filter(p => !/^\d+$/.test(p)).pop() || '').toLowerCase() : '';
  if (/^(title|heading|headline)$/.test(last) && i.tag === 'h1') return 'Том гарчиг';
  for (const [re, name] of FIELD_NAMES) if (re.test(last)) return name;
  if (i.tag === 'h1') return 'Том гарчиг';
  if (/^h[2-3]$/.test(i.tag)) return 'Гарчиг';
  if (/^h[4-6]$/.test(i.tag)) return 'Дэд гарчиг';
  if (i.tag === 'a' || i.tag === 'button') return 'Холбоос, товч';
  if (i.tag === 'li') return 'Жагсаалтын мөр';
  const cls = i.cls || '';
  if (/eyebrow|kicker|overline|tagline/.test(cls)) return 'Жижиг гарчиг';
  if (/^[\d\s.,+%~–—-]+$/.test(i.text)) return 'Тоо';
  if (i.tag === 'strong' || i.tag === 'b') return 'Тодруулсан бичвэр';
  if (i.text.length > 70 || /intro|desc|lead|text/.test(cls)) return 'Тайлбар';
  if (/title|name|head/.test(cls)) return 'Гарчиг';
  return 'Шошго';
}
const isPicture = (v: string) => /^(https?:\/\/|\/)/.test(v);
/** One line of plain text (headings, labels, numbers, buttons) is a simple input; paragraphs keep the formatting toolbar. */
function isShortText(i: Item, current: string | null | undefined) {
  const v = current ?? i.text;
  if (v.startsWith(RICH) || /\n/.test(v)) return false;
  if (/^h[1-6]$|^(a|button|label|strong|b|small|span|li|dt|dd|em)$/.test(i.tag) && v.length <= 160) return true;
  return v.length <= 70;
}

function FormField({ item, page, lang, setLang, draft, name, focused, onFocus, probe, fontProbe }: {
  item: Item; page: PageDef; lang: Lang; setLang: (l: Lang) => void; draft: CmsDraft; name: string; focused: boolean; onFocus: () => void;
  probe?: () => ImageProbe | null; fontProbe?: () => FontProbe | null;
}) {
  const [open, setOpen] = useState(false);
  const [picker, setPicker] = useState(false);
  const route: CmsRoute = item.shared ? '/' : page.record;
  const textRef = { route, lang, kind: item.kind, source: item.source } as const;
  // Pictures are the same in every language unless changed per language under “Байрлал, бусад”.
  const setAllImages = (url: string | null) => { for (const l of LANGS) draft.set({ ...textRef, lang: l }, url); };
  const styleRef = { route, lang, kind: 'format' as const, source: STYLE + item.source };
  const linkRef = { route, lang, kind: 'text' as const, source: LINK + item.source };
  const current = draft.value(textRef);
  const hidden = current === HIDDEN;
  const changed = draft.isChanged(textRef) || draft.isChanged(styleRef) || (item.kind === 'image' && LANGS.some(l => draft.isChanged({ ...textRef, lang: l })));
  const styled = !!draft.value(styleRef);
  const shownImage = item.kind === 'image' ? (current && current !== HIDDEN ? current : item.text || (isPicture(item.source) ? item.source : '')) : '';
  const short = item.kind === 'text' && !hidden && isShortText(item, current);

  return <div className={`mna-ff${short ? ' is-short' : ''}${focused ? ' is-focused' : ''}${changed ? ' is-changed' : ''}${hidden ? ' is-hidden' : ''}`} data-mna-field={item.uid} onFocusCapture={onFocus}>
    <div className="mna-ff-head">
      <label>{name}{changed && <span className="mna-ff-dot" title="Хадгалаагүй өөрчлөлттэй" />}</label>
      <span className="mna-ff-meta">
        {hidden && <span className="mna-pill bad">Нуусан</span>}
        {!item.stable && <span className="mna-pill warn" title="Тогтмол ID байхгүй: зөвхөн энэ хэлэнд, эх бичвэрээр нь танигдана.">{lang.toUpperCase()} л</span>}
        {item.kind === 'text' && <>
          <button type="button" className={`mna-ff-ic${open ? ' is-on' : ''}${styled ? ' has-value' : ''}`} aria-expanded={open} title="Хэмжээ, өнгө, байрлал" aria-label="Хэмжээ, өнгө, байрлал" onClick={() => { setOpen(v => !v); onFocus(); }}>{Icon.design}</button>
          <button type="button" className={`mna-ff-ic${hidden ? ' has-value' : ''}`} title={hidden ? 'Харуулах' : 'Нуух'} aria-label={hidden ? 'Харуулах' : 'Нуух'} onClick={() => draft.set(textRef, hidden ? null : HIDDEN)}>{hidden ? Icon.eye : Icon.eyeOff}</button>
          <button type="button" className="mna-ff-ic" title="Анхны бичвэр рүү буцаах" aria-label="Анхны бичвэр рүү буцаах" disabled={!current && !draft.isChanged(textRef)} onClick={() => draft.set(textRef, null)}>{Icon.refresh}</button>
        </>}
      </span>
    </div>
    {item.kind === 'text' ? <>
      {open && <TextToolbar item={item} page={page} lang={lang} draft={draft} fontProbe={fontProbe} />}
      {hidden ? <div className="mna-ff-hidden">Энэ бичвэр {lang.toUpperCase()} хэл дээр нуугдсан.</div> :
        short ? <input type="text" className="mna-ff-input" value={current ?? item.text} placeholder={item.text}
          onChange={e => { const v = e.target.value; draft.set(textRef, v === item.text && !draft.isPublished(textRef) ? null : v); }} /> :
        <RichEditor key={`${item.uid}|${lang}`} resetKey={`${item.uid}|${lang}|${draft.rows?.length}`} initial={current ?? item.text} onChange={v => draft.set(textRef, v === item.text && !draft.isPublished(textRef) ? null : v)} />}
      {item.href !== undefined && item.stable && <div className="mna-ff-link">
        <span>Холбоос</span>
        <input type="text" value={draft.value(linkRef) ?? ''} placeholder={item.href || '/хуудас, https://, tel:'} onChange={e => { const v = e.target.value.trim(); for (const l of LANGS) draft.set({ ...linkRef, lang: l }, v || null); }} />
        {draft.value(linkRef) && !isSafeHref(draft.value(linkRef)) && <Notice kind="bad">Зөвшөөрөгдөөгүй холбоос.</Notice>}
      </div>}
    </> : item.video ? <VideoField value={current && current !== HIDDEN ? current : ''} live={item.text} onChange={setAllImages} /> : <>
      <DropUpload onUploaded={setAllImages} />
      <div className="mna-ff-thumbs">
        <div className="mna-ff-thumb">
          {shownImage && isPicture(shownImage) ? <img src={shownImage} alt="" /> : <span className="mna-ff-noimg">Зураг алга</span>}
          {current && <button type="button" className="mna-ff-thumb-x" title="Шинэ зургийг болих (анхны зураг руу)" aria-label="Шинэ зургийг болих" onClick={() => setAllImages(null)}>×</button>}
        </div>
        <div className="mna-ff-thumb-meta">
          <small>{hidden ? 'Нуусан' : current ? 'Шинэ зураг (ноорог)' : 'Одоогийн зураг'}</small>
          <div className="mna-row" style={{ gap: 6 }}>
            <button type="button" className="mna-btn small" onClick={() => setPicker(true)}>{Icon.media}Зургийн сангаас</button>
            <button type="button" className={`mna-btn small ghost${open ? ' is-on' : ''}`} aria-expanded={open} onClick={() => { setOpen(v => !v); onFocus(); }}>{open ? 'Хаах' : 'Байрлал, бусад'}</button>
          </div>
        </div>
      </div>
      {picker && <MediaPicker onClose={() => setPicker(false)} onSelect={url => { setAllImages(url); setPicker(false); }} />}
      {open && <div className="mna-ff-more"><ElementInspector item={item} page={page} lang={lang} setLang={setLang} draft={draft} probe={probe} /></div>}
    </>}
  </div>;
}

/** MN_HOME_HERO_CINEMA_V1: background video slot. Videos are not uploaded here (too large for the image upload);
 * paste the https address of an .mp4/.webm file. Empty = pictures only. */
function VideoField({ value, live, onChange }: { value: string; live: string; onChange: (v: string | null) => void }) {
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  if (seen !== value) { setSeen(value); setText(value); }
  const ok = !text || isHeroVideo(text.trim());
  const shown = value || live;
  return <div className="mna-ff-video">
    <input type="url" className="mna-ff-input" value={text} placeholder="https://…/video.mp4" aria-invalid={!ok}
      onChange={e => { const v = e.target.value; setText(v); if (!v.trim()) onChange(null); else if (isHeroVideo(v.trim())) onChange(v.trim()); }} />
    <small className="mna-small mna-muted">{ok ? 'MP4 эсвэл WEBM бичлэгийн https холбоос. Дуугүй, давталттай тоглоно. Хоосон бол зураг харагдана.' : '⚠ Зөвхөн https://… .mp4 эсвэл .webm холбоос.'}</small>
    {shown && isHeroVideo(shown) ? <div className="mna-ff-thumbs"><div className="mna-ff-thumb"><video src={shown} muted loop autoPlay playsInline /></div>
      <div className="mna-ff-thumb-meta"><small>{value ? 'Шинэ бичлэг (ноорог)' : 'Одоогийн бичлэг'}</small>
        <button type="button" className="mna-btn small ghost" onClick={() => { setText(''); onChange(value ? null : HIDDEN); }}>{value ? 'Болих' : 'Бичлэгийг хасах'}</button></div></div>
      : null}
  </div>;
}

function SectionForm({ section, page, lang, setLang, draft, order, move, focus, setFocus, top, layout, probes, defaultOpen = true }: {
  section: Section; page: PageDef; lang: Lang; setLang: (l: Lang) => void; draft: CmsDraft; order: string[]; move: (dir: -1 | 1) => void;
  focus?: string; setFocus: (uid: string) => void; top?: ReactNode; layout?: ReactNode;
  probes: { image: (source: string) => ImageProbe | null; font: (source: string) => FontProbe | null };
  defaultOpen?: boolean;
}) {
  const visRef = { route: page.record, lang: 'mn' as const, kind: 'text' as const, source: SECTION + section.id };
  const hidden = draft.value(visRef) === HIDDEN || draft.value(visRef) === '__MN_SECTION_REMOVED_V1__';
  // Fields outside any card first, then one box per repeated card (company, news…), each in page order.
  const loose = section.items.filter(i => !i.group);
  const groups: { id: string; label: string; items: Item[] }[] = [];
  for (const i of section.items) if (i.group) {
    let g = groups.find(x => x.id === i.group);
    if (!g) { g = { id: i.group, label: i.groupLabel || 'Карт', items: [] }; groups.push(g); }
    g.items.push(i);
  }
  // Names are numbered only inside their own list (a card's "Гарчиг", not "Гарчиг 3").
  const names = new Map<string, string>();
  for (const list of [loose, ...groups.map(g => g.items)]) {
    const total = new Map<string, number>();
    for (const i of list) total.set(fieldName(i), (total.get(fieldName(i)) || 0) + 1);
    const seenN = new Map<string, number>();
    for (const i of list) { const n = fieldName(i); const k = (seenN.get(n) || 0) + 1; seenN.set(n, k); names.set(i.uid, (total.get(n) || 0) > 1 ? `${n} ${k}` : n); }
    // Inside a card, drop the card's own name from labels such as "OGCT LLC · зураг".
    for (const i of list) {
      const n = names.get(i.uid) || '';
      if (i.groupLabel && n.toLowerCase().startsWith(i.groupLabel.toLowerCase() + ' · ')) { const rest = n.slice(i.groupLabel.length + 3); names.set(i.uid, rest.charAt(0).toUpperCase() + rest.slice(1)); }
    }
  }
  const isChangedItem = (i: Item) => { const route: CmsRoute = i.shared ? '/' : page.record; return draft.isChanged({ route, lang, kind: i.kind, source: i.source }) || draft.isChanged({ route, lang, kind: 'format', source: STYLE + i.source }); };
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const focusGroup = section.items.find(i => i.uid === focus)?.group;
  // A click in the preview brings its field into view.
  const box = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- open the card that holds the field picked in the preview
  useEffect(() => { if (focusGroup) setOpenGroups(o => (o[focusGroup] ? o : { ...o, [focusGroup]: true })); }, [focusGroup]);
  useEffect(() => {
    if (!focus) return;
    box.current?.querySelector(`[data-mna-field="${CSS.escape(focus)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [focus]);
  const field = (i: Item, label?: string) => <FormField key={i.uid} item={i} page={page} lang={lang} setLang={setLang} draft={draft} name={label ?? (names.get(i.uid) || fieldName(i))}
    focused={focus === i.uid} onFocus={() => setFocus(i.uid)}
    probe={i.kind === 'image' ? () => probes.image(i.source) : undefined} fontProbe={i.kind === 'text' && i.stable ? () => probes.font(i.source) : undefined} />;
  // Several one-line fields of the same kind in a row (links, labels, numbers) share one box with numbered rows.
  const isShort = (i: Item) => i.kind === 'text' && isShortText(i, draft.value({ route: i.shared ? '/' : page.record, lang, kind: 'text', source: i.source }));
  const list = (items: Item[]) => {
    const out: ReactNode[] = [];
    for (let k = 0; k < items.length;) {
      const base = fieldName(items[k]);
      let e = k;
      if (isShort(items[k])) while (e + 1 < items.length && isShort(items[e + 1]) && fieldName(items[e + 1]) === base) e++;
      if (e > k) {
        const run = items.slice(k, e + 1);
        out.push(<div key={'run-' + run[0].uid} className="mna-ff-run">
          <div className="mna-ff-run-title">{base}<span>{run.length}</span></div>
          {run.map((i, n) => field(i, String(n + 1)))}
        </div>);
      } else out.push(field(items[k]));
      k = e + 1;
    }
    return out;
  };
  const [sectionOpen, setSectionOpen] = useState(defaultOpen);
  const changedHere = section.items.filter(isChangedItem).length;

  return <div className="mna-form" ref={box}>
    <div className={`mna-form-card${hidden ? ' is-hidden' : ''}${sectionOpen ? ' is-open' : ' is-closed'}`}>
      <button type="button" className="mna-form-head mna-form-toggle" aria-expanded={sectionOpen} onClick={() => setSectionOpen(v => !v)}>
        <div>
          <h2>{section.label}</h2>
          <p>{section.items.length} талбар{changedHere ? ` · ${changedHere} өөрчлөгдсөн` : ''}</p>
        </div>
        {changedHere > 0 && <span className="mna-ff-dot" />}
        {hidden ? <span className="mna-pill bad">Сайтад нуусан</span> : <span className="mna-pill ok">Харагдаж байна</span>}
        <span className="mna-cardbox-chev" aria-hidden="true" />
      </button>
      {sectionOpen && <>
      {top && <div className="mna-form-block">{top}</div>}
      {loose.length > 0 && <div className="mna-form-group">
        {groups.length > 0 && <div className="mna-form-group-title">Ерөнхий <span>{loose.length}</span></div>}
        {list(loose)}
      </div>}
      {groups.length > 0 && <div className="mna-form-group">
        <div className="mna-form-group-title">Картууд <span>{groups.length}</span></div>
        <div className="mna-cards">
          {groups.map((g, n) => {
            const open = openGroups[g.id] ?? false;
            const changedN = g.items.filter(isChangedItem).length;
            const pic = g.items.find(i => i.kind === 'image');
            const thumb = pic ? (draft.value({ route: pic.shared ? '/' : page.record, lang, kind: 'image', source: pic.source }) || pic.text || pic.source) : '';
            return <div key={g.id} className={`mna-cardbox${open ? ' is-open' : ''}`}>
              <button type="button" className="mna-cardbox-head" aria-expanded={open} onClick={() => setOpenGroups(o => ({ ...o, [g.id]: !open }))}>
                <span className="mna-cardbox-num">{n + 1}</span>
                {thumb && isPicture(thumb) ? <img src={thumb} alt="" /> : null}
                <span className="mna-cardbox-title"><strong>{g.label}</strong><small>{g.items.length} талбар{changedN ? ` · ${changedN} өөрчлөгдсөн` : ''}</small></span>
                {changedN > 0 && <span className="mna-ff-dot" />}
                <span className="mna-cardbox-chev" aria-hidden="true" />
              </button>
              {open && <div className="mna-cardbox-body">{list(g.items)}</div>}
            </div>;
          })}
        </div>
      </div>}
      {!section.items.length && !top && <p className="mna-small mna-muted">Энэ хэсэгт засах бичвэр, зураг олдсонгүй.</p>}
      <details className="mna-form-more">
        <summary>Хэсгийн тохиргоо <small>нуух, дараалал, дэвсгэр өнгө, зай</small></summary>
        <div className="mna-form-more-body"><SectionInspector section={section} page={page} draft={draft} order={order} move={move} /></div>
      </details>
      {layout && <details className="mna-form-more">
        <summary>Нарийн байрлал <small>breadcrumb, бүлэг зөөх</small></summary>
        <div className="mna-form-more-body">{layout}</div>
      </details>}
      </>}
    </div>
  </div>;
}

export default function PageEditor({ pages, scopeFor, allow, emptyHint, sectionPanel }: { pages: PageDef[]; scopeFor: (p: PageDef) => string; allow: (sectionId: string) => boolean; emptyHint?: string;
  /** Extra editor shown above a section's settings (e.g. the history timeline list). */
  sectionPanel?: (sectionId: string, draft: CmsDraft, lang: Lang) => ReactNode }) {
  const [pagePath, setPagePath] = useState(() => {
    // Deep link from the dashboard: /admin/pages?path=/about (the admin renders only on the client, after the session check)
    const wanted = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('path');
    return wanted && pages.some(p => p.path === wanted) ? wanted : pages[0].path;
  });
  const page = pages.find(p => p.path === pagePath) || pages[0];
  // The sidebar opens pages here (MN_ADMIN_PAGE_FORMS_V1); the address keeps ?path= so a reload stays on the page.
  const dirtyRef = useRef(false);
  useEffect(() => {
    const on = (e: Event) => {
      const wanted = String((e as CustomEvent).detail || '');
      if (!pages.some(p => p.path === wanted)) return;
      setPagePath(cur => {
        if (cur === wanted) return cur;
        if (dirtyRef.current && !window.confirm('Энэ хуудасны хадгалаагүй өөрчлөлт байна. Үргэлжлүүлэх үү? (Ноорог хадгалаагүй бол алдагдана)')) return cur;
        return wanted;
      });
    };
    window.addEventListener(OPEN_PAGE_EVENT, on);
    return () => window.removeEventListener(OPEN_PAGE_EVENT, on);
  }, [pages]);
  useEffect(() => {
    if (pages.length > 1) {
      const u = new URL(window.location.href);
      if (u.searchParams.get('path') !== page.path) { u.searchParams.set('path', page.path); window.history.replaceState(window.history.state, '', u); }
    }
    window.dispatchEvent(new CustomEvent(PAGE_SHOWN_EVENT, { detail: page.path }));
    window.scrollTo({ top: 0 });
  }, [page.path, pages.length]);
  const scope = scopeFor(page);
  const draft = useCmsDraft(scope);
  useEffect(() => { dirtyRef.current = draft.dirty; }, [draft.dirty]);
  const [lang, setLang] = useState<Lang>('mn');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [selectMode, setSelectMode] = useState(true);
  // Form: every field of the chosen section in one labelled form (preview beside it). Preview: click-to-edit on the page.
  const [view, setView] = useState<'form' | 'preview'>('form');
  const [sections, setSections] = useState<Section[] | null>(null);
  const [sel, setSel] = useState<{ section: string; item?: string }>({ section: '' });
  const [history, setHistory] = useState(false);
  const [reload, setReload] = useState(0);
  const [showLeft, setShowLeft] = useState(false);
  const docRef = useRef<Document | null>(null);
  const [docTick, setDocTick] = useState(0);
  const [, setPreviewH] = useState(0);
  const measureRef = useRef<() => void>(() => {});
  const observer = useRef<MutationObserver | null>(null);

  // Tours hero: the admin chooses the slide shown in the preview; arrows clicked inside the preview are followed too.
  const [heroSlide, setHeroSlide] = useState(0);
  const heroWanted = useRef<number | null>(null);
  const heroSlideRef = useRef(0);
  useEffect(() => { heroSlideRef.current = heroSlide; }, [heroSlide]);
  const heroGoto = useCallback((i: number) => { docRef.current?.defaultView?.dispatchEvent(new CustomEvent(HERO_GOTO_EVENT, { detail: i })); }, []);
  const syncHero = useCallback((doc: Document) => {
    const raw = doc.querySelector(`[data-mn-section="${TOURS_HERO_SECTION}"]`)?.getAttribute('data-active-slide');
    if (raw == null) return;
    const shown = Number(raw);
    if (heroWanted.current !== null) { if (shown === heroWanted.current) heroWanted.current = null; else heroGoto(heroWanted.current); }
    else setHeroSlide(shown);
  }, [heroGoto]);
  const chooseSlide = useCallback((i: number) => { const n = ((i % TOURS_HERO_SLIDES.length) + TOURS_HERO_SLIDES.length) % TOURS_HERO_SLIDES.length; setHeroSlide(n); heroWanted.current = n; heroGoto(n); }, [heroGoto]);
  const rescan = useCallback(() => { const doc = docRef.current; if (doc?.body) { setSections(scan(doc, page, allow)); syncHero(doc); measureRef.current(); } }, [page, allow, syncHero]);
  const onDocument = useCallback((doc: Document | null) => {
    docRef.current = doc; observer.current?.disconnect(); setDocTick(t => t + 1);
    if (!doc?.body) { setSections([]); return; }
    heroWanted.current = heroSlideRef.current; // keep the chosen slide after the preview reloads (language switch, refresh)
    rescan();
    let t = 0;
    observer.current = new MutationObserver(() => { window.clearTimeout(t); t = window.setTimeout(rescan, 250); });
    observer.current.observe(doc.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'src', 'style', 'data-active-slide'] });
  }, [rescan]);
  useEffect(() => () => observer.current?.disconnect(), []);
  const [shownPath, setShownPath] = useState(pagePath);
  if (shownPath !== pagePath) { setShownPath(pagePath); setSections(null); setSel({ section: '' }); }

  const section = sections?.find(s => s.id === sel.section);
  const onlyId = '';

  // Form view: the preview shows only the section being edited, at its own height.
  useEffect(() => {
    const doc = docRef.current;
    if (!doc?.head) return;
    let st = doc.getElementById('mna-section-only') as HTMLStyleElement | null;
    if (view !== 'form' || !onlyId) { st?.remove(); measureRef.current = () => {}; return; }
    if (!st) { st = doc.createElement('style'); st.id = 'mna-section-only'; doc.head.appendChild(st); }
    const id = CSS.escape(onlyId);
    st.textContent = `[data-mn-section]:not([data-mn-section="${id}"]):not(:has([data-mn-section="${id}"])){display:none!important}`
      + `html,body{overflow:hidden!important;scroll-behavior:auto!important}body{padding-top:0!important;margin-top:0!important}`;
    const measure = () => {
      const sec = doc.querySelector<HTMLElement>(`[data-mn-section="${id}"]`);
      const win = doc.defaultView;
      if (!sec || !win) return;
      // Sections sized from the viewport (100vh heroes) are measured at a normal desktop-ish frame height.
      const frame = win.frameElement as HTMLElement | null;
      frame?.style.setProperty('height', '820px', 'important');
      win.scrollTo(0, 0);
      const r = sec.getBoundingClientRect();
      frame?.style.removeProperty('height');
      // Start the frame at the section (anything above it is only page chrome).
      const skip = r.top > 40 ? Math.max(0, Math.floor(r.top - 12)) : 0;
      const h = Math.round(Math.max(160, Math.min(2400, r.bottom - skip + 2)));
      setPreviewH(prev => (Math.abs(prev - h) > 2 ? h : prev));
      if (skip) win.scrollTo(0, skip);
    };
    measureRef.current = measure;
    measure();
    const t = window.setTimeout(measure, 600);
    return () => window.clearTimeout(t);
  }, [view, onlyId, docTick]);
  const item = section?.items.find(i => i.uid === sel.item);

  // highlight selection inside the preview
  useEffect(() => {
    const doc = docRef.current; if (!doc) return;
    doc.querySelectorAll('[data-mna-outline]').forEach(el => { (el as HTMLElement).style.outline = ''; el.removeAttribute('data-mna-outline'); });
    if (!sel.section) return;
    let el: HTMLElement | null = doc.querySelector(`[data-mn-section="${CSS.escape(sel.section)}"]`);
    if (item?.kind === 'text' && item.stable) el = doc.querySelector(`[data-mn-section="${CSS.escape(sel.section)}"] [data-mn-cms-key="${CSS.escape(item.source)}"]`) || el;
    if (item?.kind === 'image') el = doc.querySelector<HTMLElement>(`[data-mn-cms-image-key="${CSS.escape(item.source)}"]`) || Array.from(doc.querySelectorAll<HTMLImageElement>('img')).find(i => (i.dataset.mnCmsImage || i.getAttribute('src')) === item.source) || el;
    if (el) { el.style.outline = '2px solid #20347f'; el.setAttribute('data-mna-outline', '1'); }
  }, [sel, item, sections]);

  function scrollTo(id: string) {
    if (view === 'form') return; // the form preview already shows just that section
    docRef.current?.querySelector(`[data-mn-section="${CSS.escape(id)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const onPick = useCallback((target: Element) => {
    const sec = target.closest<HTMLElement>('[data-mn-section]');
    const sid = sec?.dataset.mnSection || '';
    if (!sec || !allow(sid)) return;
    const heroCopy = target.closest<HTMLElement>('[data-mn-hero-slide]');
    if (heroCopy) { const i = TOURS_HERO_SLIDES.findIndex(s => s.id === heroCopy.dataset.mnHeroSlide); if (i >= 0) { setHeroSlide(i); heroWanted.current = null; } }
    if (target.closest('[data-mn-hero-layer]')) { setSel({ section: sid }); return; }
    const keyed = target.closest<HTMLElement>('[data-mn-cms-key]');
    let uid = '';
    const keyedImage = target.closest<HTMLElement>('[data-mn-cms-image-key]');
    if (keyed && keyed.closest('[data-mn-section]') === sec) uid = 't:' + keyed.dataset.mnCmsKey;
    else if (keyedImage && keyedImage.closest('[data-mn-section]') === sec) uid = 'i:' + keyedImage.dataset.mnCmsImageKey;
    else if (target.closest('img')) { const img = target.closest('img')!; uid = 'i:' + (img.dataset.mnCmsImage || img.getAttribute('src')); }
    else {
      const rendered = target.closest<HTMLElement>('[data-mn-cms-rendered]');
      const text = rendered?.dataset.mnCmsSource || norm(Array.from(target.childNodes).find(n => n.nodeType === Node.TEXT_NODE && norm(n.textContent || ''))?.textContent || '');
      if (text) uid = 't:' + text;
      else { const bg = urlFrom((target as HTMLElement).dataset?.mnCmsBg || (target as HTMLElement).style?.backgroundImage || ''); if (bg) uid = 'i:' + bg; }
    }
    setSel({ section: sid, item: uid || undefined });
  }, [allow]);

  // section order (layout, shared across languages)
  const orderRef = { route: page.record, lang: 'mn' as const, kind: 'text' as const, source: SECTION_ORDER };
  const reorderable = page.sections.filter(s => s.reorder).map(s => s.id);
  let savedOrder: string[] = [];
  try { const v = draft.value(orderRef); const parsed: unknown = v ? JSON.parse(v) : []; if (Array.isArray(parsed)) savedOrder = parsed.map(String); } catch { savedOrder = []; }
  const rank = (id: string) => { const i = savedOrder.indexOf(id); return i < 0 ? 1000 + reorderable.indexOf(id) : i; };
  const order = [...reorderable].sort((a, b) => rank(a) - rank(b));
  function move(id: string, dir: -1 | 1) {
    const next = [...order]; const i = next.indexOf(id); const j = i + dir;
    if (i < 0 || j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    const others = savedOrder.filter(x => !reorderable.includes(x)); // keep other pages that share this route
    draft.set(orderRef, JSON.stringify([...next, ...others]));
  }
  const ordered = (() => {
    if (!sections) return null;
    const list = [...sections];
    const pos = (s: Section) => order.indexOf(s.id);
    // Show sections in the order visitors will see after publishing.
    const slots = list.map((s, i) => pos(s) >= 0 ? i : -1).filter(i => i >= 0);
    const sorted = slots.map(i => list[i]).sort((a, b) => pos(a) - pos(b));
    slots.forEach((slot, k) => { list[slot] = sorted[k]; });
    return list;
  })();

  // Layout blocks: the breadcrumb on every inner page, the signature group on /about/message.
  function layoutPanels(all: boolean, bare = false, forSection?: Section) {
    const sid = (forSection || section)?.id || '';
    const crumb = page.path !== '/' && (all || sid.endsWith('.hero'));
    const sig = page.path === '/about/message' && (all || sid === 'message.intro');
    if (!crumb && !sig) return null;
    return <>{!bare && <><div className="mna-sep" /><h3>Байрлал</h3></>}
      {crumb && <OffsetPanel id="breadcrumb" title="Breadcrumb — Бүх хуудас" hint="Зөвхөн зүүн/баруун. Нэг утга бүх дотоод хуудас, MN/EN/KO-д үйлчилнэ." draft={draft} />}
      {sig && <OffsetPanel id="director-signature" title="Захирлын мэндчилгээ — Доод бичвэрийн бүлэг" hint="Компанийн мөр, хэвтээ зураас, MONGOL NAMSHIN гурвыг хамт зөөнө. MN/EN/KO-д нэг утга." draft={draft} />}
    </>;
  }
  const isHiddenSection = (id: string) => { const v = draft.value({ route: page.record, lang: 'mn', kind: 'text', source: SECTION + id }); return v === HIDDEN || v === '__MN_SECTION_REMOVED_V1__'; };
  const changedIn = (s: Section) => s.items.some(i => draft.isChanged({ route: i.shared ? '/' : page.record, lang, kind: i.kind, source: i.source }));

  const activeId = sel.section;
  const formSections = (ordered || []).filter(s => allow(s.id));
  const sectionTop = (id: string) => { const hero = id === TOURS_HERO_SECTION ? <ToursHeroEditor draft={draft} slide={heroSlide} onSlide={chooseSlide} /> : null; const extra = sectionPanel?.(id, draft, lang); return hero || extra ? <>{hero}{extra}</> : undefined; };
  // Form view (default): the whole page as one form, every section a card, no preview. The site page is still loaded
  // off-screen so its sections and fields can be read (and sizes/frames probed); it is never shown here.
  if (view === 'form') return <div className="mna-editor is-form is-pageform">
    <section className="mna-editor-center">
      <div className="mna-toolbar">
        <div className="mna-pf-title"><h1>{page.label}</h1><a href={page.path} target="_blank" rel="noreferrer" title="Сайт дээр нээх">{page.path} {Icon.external}</a></div>
        <span className="mna-top-spacer" style={{ flex: 1 }} />
        <LangTabs value={lang} onChange={setLang} marks={{ mn: draft.langChanged('mn'), en: draft.langChanged('en'), ko: draft.langChanged('ko') }} />
        <div className="mna-tabs mna-view-tabs" role="tablist" aria-label="Харагдац">
          <button type="button" role="tab" aria-selected className="is-active">{Icon.pages}Маягт</button>
          <button type="button" role="tab" aria-selected={false} onClick={() => setView('preview')} title="Хуудсыг харж, дээр нь дарж засах">{Icon.monitor}Хуудсаар</button>
        </div>
      </div>
      {draft.error && <div style={{ padding: 10 }}><Notice kind="bad">{draft.error} <button className="mna-btn small" onClick={() => void draft.load()}>Дахин</button></Notice></div>}
      <div className="mna-pf-body">
        {!ordered ? <div className="mna-pf-card"><Spinner label="Хуудсыг уншиж байна…" /></div> : !formSections.length ? <div className="mna-pf-card"><p className="mna-muted">{emptyHint || 'Засах хэсэг олдсонгүй.'}</p></div> :
          formSections.map((sec, n) => <SectionForm key={`${sec.id}|${page.path}`} defaultOpen={n === 0} section={sec} page={page} lang={lang} setLang={setLang} draft={draft} order={order} move={d => move(sec.id, d)}
            focus={sel.section === sec.id ? sel.item : undefined} setFocus={uid => setSel({ section: sec.id, item: uid })}
            top={sectionTop(sec.id)} layout={layoutPanels(false, true, sec)}
            probes={{ image: src => probeImage(docRef.current, src), font: src => probeFont(docRef.current, src) }} />)}
        {formSections.length > 0 && <div className="mna-pf-save">
          <div className="mna-pf-actions"><PublishBar draft={draft} label={`${page.label} (${page.path})`} onHistory={() => setHistory(true)} /></div>
        </div>}
      </div>
      <div className="mna-pf-frame" aria-hidden="true">
        <PreviewFrame path={page.path} lang={lang} data={draft.rows ? draft.preview : undefined} device="desktop" onDocument={onDocument} reloadKey={reload} />
      </div>
    </section>
    {history && <HistoryDialog scope={scope} onClose={() => setHistory(false)} onRestored={() => { void draft.load(); setReload(v => v + 1); }} />}
  </div>;

  return <div className={`mna-editor${showLeft ? ' show-left' : ''}`}>
    <aside className="mna-editor-left" aria-label="Хэсгүүд">
      <div className="mna-tree-label">Хэсгүүд (дэлгэцийн дарааллаар)</div>
      <div className="mna-sections">
        {!ordered ? <Spinner label="Хуудсыг уншиж байна…" /> : !ordered.length ? <p className="mna-small mna-muted">{emptyHint || 'Засах хэсэг олдсонгүй.'}</p> :
          ordered.map((s, i) => <button key={s.id} type="button" className={`mna-section-btn${activeId === s.id ? ' is-active' : ''}${isHiddenSection(s.id) ? ' is-hidden' : ''}`} onClick={() => { setSel({ section: s.id }); scrollTo(s.id); setShowLeft(false); }}>
            <span className="num">{i + 1}</span><span className="grow">{s.label}</span>
            {isHiddenSection(s.id) && <span className="mna-pill bad">нуусан</span>}{changedIn(s) && <span className="mna-pill warn">●</span>}
          </button>)}
      </div>
    </aside>
    <section className="mna-editor-center">
      <div className="mna-toolbar">
        <button type="button" className="mna-btn small mna-show-md" onClick={() => setShowLeft(v => !v)}>☰ Хэсгүүд</button>
        <div className="mna-tabs mna-view-tabs" role="tablist" aria-label="Харагдац">
          <button type="button" role="tab" aria-selected={false} onClick={() => setView('form')} title="Хуудсыг маягтаар засах">{Icon.pages}Маягт</button>
          <button type="button" role="tab" aria-selected className="is-active">{Icon.monitor}Хуудсаар</button>
        </div>
        <LangTabs value={lang} onChange={setLang} marks={{ mn: draft.langChanged('mn'), en: draft.langChanged('en'), ko: draft.langChanged('ko') }} />
        <div className="mna-tabs" aria-label="Төхөөрөмж">
          <button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')} title="Desktop">{Icon.monitor}</button>
          <button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')} title="Mobile">{Icon.phone}</button>
        </div>
        <label className="mna-row mna-small" title="Идэвхтэй үед preview дээр дарж элемент сонгоно"><input type="checkbox" checked={selectMode} onChange={e => setSelectMode(e.target.checked)} />Сонгох горим</label>
        <button type="button" className="mna-btn small ghost" onClick={() => setReload(v => v + 1)} title="Preview шинэчлэх">{Icon.refresh}</button>
        <a className="mna-btn small ghost" href={page.path} target="_blank" rel="noreferrer" title="Нийтлэгдсэн хуудсыг нээх">{Icon.external}</a>
        <span className="mna-top-spacer" style={{ flex: 1 }} />
        <PublishBar draft={draft} label={`${page.label} (${page.path})`} onHistory={() => setHistory(true)} />
      </div>
      {draft.error && <div style={{ padding: 10 }}><Notice kind="bad">{draft.error} <button className="mna-btn small" onClick={() => void draft.load()}>Дахин</button></Notice></div>}
      <div className="mna-editor-body">
        <div className="mna-editor-preview">
          <PreviewFrame path={page.path} lang={lang} data={draft.rows ? draft.preview : undefined} device={device} onDocument={onDocument} onPick={selectMode ? onPick : undefined} reloadKey={reload} />
        </div>
      </div>
    </section>
    {<aside className="mna-editor-right" aria-label="Засварлагч">
      <div className="mna-inspector">
        {!section ? <><h3>Засварлах</h3><p className="mna-muted">Зүүн талаас хэсэг сонгох эсвэл preview дээрх бичвэр, товч, зураг дээр дарна уу.</p>
          <Notice kind="info">Өөрчлөлт эхлээд ноорог болно. “Нийтлэх” дарах хүртэл бодит сайт өөрчлөгдөхгүй.</Notice>
          {layoutPanels(true)}</> : <>
          <div className="mna-row" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="mna-btn small ghost" onClick={() => setSel({ section: section.id })} disabled={!item}>← {section.label}</button>
          </div>
          {item ? <ElementInspector key={item.uid} item={item} page={page} lang={lang} setLang={setLang} draft={draft} probe={item.kind === 'image' ? () => probeImage(docRef.current, item.source) : undefined} fontProbe={item.stable ? () => probeFont(docRef.current, item.source) : undefined} /> : <>
            {section.id === TOURS_HERO_SECTION && <><ToursHeroEditor draft={draft} slide={heroSlide} onSlide={chooseSlide} /><div className="mna-sep" /></>}
            {(() => { const extra = sectionPanel?.(section.id, draft, lang); return extra ? <>{extra}<div className="mna-sep" /></> : null; })()}
            <SectionInspector section={section} page={page} draft={draft} order={order} move={d => move(section.id, d)} />
            {layoutPanels(false)}
            <div className="mna-sep" />
            <h3>Элементүүд ({section.items.length})</h3>
            <div className="mna-stack" style={{ gap: 6 }}>
              {section.items.map(i => {
                const changed = draft.isChanged({ route: i.shared ? '/' : page.record, lang, kind: i.kind, source: i.source }) || (i.kind === 'image' && draft.isChanged({ route: i.shared ? '/' : page.record, lang: 'mn', kind: 'image', source: i.source }));
                return <button key={i.uid} type="button" className={`mna-el${changed ? ' changed' : ''}`} onClick={() => setSel({ section: section.id, item: i.uid })}>
                  {i.kind === 'image' ? (i.text || i.source).startsWith('http') || (i.text || i.source).startsWith('/') ? <img src={i.text || i.source} alt="" /> : <span className="tag">img</span> : <span className="tag">{i.tag}</span>}
                  <span className="txt">{i.hidden ? '(нуусан) ' : ''}{i.kind === 'image' ? i.label : i.text || i.source}</span>
                </button>;
              })}
              {!section.items.length && <p className="mna-small mna-muted">Энэ хэсэгт засах элемент олдсонгүй.</p>}
            </div>
          </>}
        </>}
      </div>
    </aside>}
    {history && <HistoryDialog scope={scope} onClose={() => setHistory(false)} onRestored={() => { void draft.load(); setReload(v => v + 1); }} />}
  </div>;
}
