'use client';
// BALIDA digital menu, shown as the "menu" section of /services/balida (inside CompanyView).
// Content: lib/menu-content.ts defaults, overridden by the published CMS records (Admin → BALIDA цэс).
// Category pills and search filter the cards; product photos and the original menu pages open in a full-screen viewer.
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useCmsData } from './MnCmsRender';
import type { Lang } from './site';
import { COMPANY_ROUTE } from '../lib/company-content';
import {
  MENU_INDEX, formatMnt, menuItemsSource, pickTri, readMenuIndex, readMenuItems,
  type MenuCategory, type MenuIndex, type MenuItem,
} from '../lib/menu-content';
import './balida-menu.css';

const UI = {
  all: { mn: 'Бүгд', en: 'All', ko: '전체' },
  search: { mn: 'Хоол, ундааны нэрээр хайх', en: 'Search by item name', ko: '메뉴 이름으로 검색' },
  categories: { mn: 'Цэсний ангилал', en: 'Menu categories', ko: '메뉴 카테고리' },
  noResults: { mn: 'Хайлтад тохирох зүйл олдсонгүй.', en: 'No items match your search.', ko: '검색 결과가 없습니다.' },
  clear: { mn: 'Цэвэрлэх', en: 'Clear', ko: '지우기' },
  unavailable: { mn: 'Одоогоор байхгүй', en: 'Currently unavailable', ko: '현재 주문 불가' },
  pages: { mn: 'Цэсний хуудсууд', en: 'Menu pages', ko: '메뉴판' },
  pagesNote: { mn: 'Хэвлэмэл цэсний бүх хуудсыг дарааллаар нь үзэх.', en: 'View every page of the printed menu, in order.', ko: '인쇄 메뉴판 전체를 순서대로 볼 수 있습니다.' },
  viewPage: { mn: 'Цэсний хуудсаас харах', en: 'See on menu page', ko: '메뉴판에서 보기' },
  enlarge: { mn: 'Томруулж харах', en: 'View larger', ko: '크게 보기' },
  close: { mn: 'Хаах', en: 'Close', ko: '닫기' },
  prev: { mn: 'Өмнөх', en: 'Previous', ko: '이전' },
  next: { mn: 'Дараах', en: 'Next', ko: '다음' },
  results: { mn: 'зүйл', en: 'items', ko: '개' },
  zoom: { mn: 'Дарж томруулах', en: 'Tap to zoom', ko: '눌러서 확대' },
  fit: { mn: 'Дарж дэлгэцэнд багтаах', en: 'Tap to fit the screen', ko: '눌러서 화면에 맞추기' },
  age: { mn: '21+', en: '21+', ko: '21+' },
} as const;
const u = (lang: Lang, k: keyof typeof UI) => UI[k][lang];

/** Published menu: index record plus one items record per category (latest row wins; code defaults otherwise). */
export function useMenu(): { index: MenuIndex; items: Record<string, MenuItem[]> } {
  const cms = useCmsData();
  return useMemo(() => {
    const latest = new Map<string, { value: string; at: string }>();
    for (const r of cms.mn || []) {
      if (r.route !== COMPANY_ROUTE || r.kind !== 'text' || !r.source.startsWith('__MN_MENU_V1__:')) continue;
      const prev = latest.get(r.source);
      if (!prev || (r.updated_at || '') > prev.at) latest.set(r.source, { value: r.value, at: r.updated_at || '' });
    }
    const index = readMenuIndex(latest.get(MENU_INDEX)?.value);
    const items = Object.fromEntries(index.categories.map(c => [c.id, readMenuItems(c.id, latest.get(menuItemsSource(c.id))?.value)]));
    return { index, items };
  }, [cms]);
}

type Slide = { src: string; alt: string; caption?: string };
/** Small preview for the bundled menu pages (public/balida-menu/thumbs); uploaded pages use the image itself. */
const thumbOf = (src: string) => src.replace(/^\/balida-menu\/(page-\d+\.jpg)$/, '/balida-menu/thumbs/$1');

function Viewer({ slides, start, lang, onClose }: { slides: Slide[]; start: number; lang: Lang; onClose: () => void }) {
  const [at, setAt] = useState(start);
  const [zoom, setZoom] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => { setZoom(false); setAt(n => (n + d + slides.length) % slides.length); }, [slides.length]);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const html = document.documentElement, prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); html.style.overflow = prevOverflow; opener?.focus?.(); };
  }, [go, onClose]);
  const s = slides[at];
  const many = slides.length > 1;
  // Preload neighbours so paging through the menu feels instant.
  const near = many ? [slides[(at + 1) % slides.length], slides[(at - 1 + slides.length) % slides.length]] : [];
  return <div className={`bm-viewer${zoom ? ' is-zoom' : ''}`} role="dialog" aria-modal="true" aria-label={s.caption || s.alt} onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
    onTouchEnd={e => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (many && !zoom && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }}>
    <div className="bm-viewer-bar">
      <span className="bm-viewer-count">{many ? `${at + 1} / ${slides.length}` : ''}{s.caption ? <b>{s.caption}</b> : null}</span>
      <button ref={closeRef} type="button" className="bm-viewer-close" onClick={onClose} aria-label={u(lang, 'close')}>×</button>
    </div>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img key={s.src} className="bm-viewer-img" src={s.src} alt={s.alt} decoding="async" onClick={() => setZoom(z => !z)} title={u(lang, zoom ? 'fit' : 'zoom')} />
    {many && <>
      <button type="button" className="bm-viewer-nav prev" onClick={() => go(-1)} aria-label={u(lang, 'prev')}>‹</button>
      <button type="button" className="bm-viewer-nav next" onClick={() => go(1)} aria-label={u(lang, 'next')}>›</button>
    </>}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <div hidden>{near.map(n => <img key={n.src} src={n.src} alt="" />)}</div>
  </div>;
}

/** Primary name in the visitor's language (printed English when the language has none) and a secondary printed name. */
function names(lang: Lang, it: MenuItem) {
  const primary = pickTri(lang, it.name);
  const secondary = lang === 'ko' ? it.name.en : it.name.ko;
  return { primary, secondary: secondary && secondary !== primary ? secondary : '' };
}

function Card({ it, lang, onImage, onPage }: { it: MenuItem; lang: Lang; onImage: () => void; onPage?: () => void }) {
  const { primary, secondary } = names(lang, it);
  const desc = pickTri(lang, it.desc);
  return <article className={`bm-card${it.image ? ' has-image' : ''}${it.available ? '' : ' is-off'}`}>
    {it.image && <button type="button" className="bm-card-media" onClick={onImage} aria-label={`${u(lang, 'enlarge')}: ${primary}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={it.image} alt="" loading="lazy" decoding="async" />
    </button>}
    <div className="bm-card-body">
      <h4 className="bm-card-name">{primary}</h4>
      {secondary && <p className="bm-card-alt" lang={lang === 'ko' ? 'en' : 'ko'}>{secondary}</p>}
      {desc && <p className="bm-card-desc">{desc}</p>}
      {it.prices.length > 0 && (it.prices.length === 1 && !it.prices[0].label
        ? <p className="bm-price"><span>{formatMnt(it.prices[0].amount)}</span></p>
        : <ul className="bm-prices">{it.prices.map((p, n) => <li key={n}><span>{p.label}</span><b>{formatMnt(p.amount)}</b></li>)}</ul>)}
      {!it.available && <span className="bm-badge">{u(lang, 'unavailable')}</span>}
      {!it.image && onPage && <button type="button" className="bm-linkbtn" onClick={onPage}>{u(lang, 'viewPage')}</button>}
    </div>
  </article>;
}

export default function BalidaMenu({ lang }: { lang: Lang }) {
  const { index, items } = useMenu();
  const uid = useId();
  const [active, setActive] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [viewer, setViewer] = useState<{ slides: Slide[]; start: number } | null>(null);

  const cats = index.categories.filter(c => c.visible && (items[c.id] || []).length > 0);
  const q = query.trim().toLowerCase();
  // A search always looks through the whole menu; the selected category applies again once the search is cleared.
  const current = q ? 'all' : cats.some(c => c.id === active) ? active : 'all';
  const match = (it: MenuItem) => !q || [it.name.mn, it.name.en, it.name.ko].some(n => n.toLowerCase().includes(q));
  const shown: { cat: MenuCategory; list: MenuItem[] }[] = cats
    .filter(c => current === 'all' || c.id === current)
    .map(cat => ({ cat, list: (items[cat.id] || []).filter(match) }))
    .filter(g => g.list.length);
  const total = shown.reduce((n, g) => n + g.list.length, 0);
  const notice = pickTri(lang, index.notice);
  const intro = pickTri(lang, index.intro);

  const pageSlides: Slide[] = index.pages.map((p, n) => ({ src: p.image, alt: pickTri(lang, p.title) || `${n + 1}`, caption: pickTri(lang, p.title) }));
  const openPage = (n: number) => { if (pageSlides[n]) setViewer({ slides: pageSlides, start: n }); };
  const pageOf = (it: MenuItem) => (it.page >= 0 && it.page < index.pages.length ? it.page : -1);

  return <div className="bm" id="menu">
    {intro && <p className="bm-intro">{intro}</p>}
    <div className="bm-tools">
      <label className="bm-search">
        <span className="bm-visually-hidden">{u(lang, 'search')}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4.2-4.2" /></svg>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={u(lang, 'search')} enterKeyHint="search" />
        {query && <button type="button" onClick={() => setQuery('')} aria-label={u(lang, 'clear')}>×</button>}
      </label>
      <div className="bm-pills" role="group" aria-label={u(lang, 'categories')}>
        {[{ id: 'all', label: u(lang, 'all'), alcohol: false }, ...cats.map(c => ({ id: c.id, label: pickTri(lang, c.name), alcohol: c.group === 'alcohol' }))].map(p =>
          <button key={p.id} type="button" className={`bm-pill${current === p.id ? ' is-active' : ''}`} aria-pressed={current === p.id} onClick={() => { setActive(p.id); setQuery(''); }}>
            {p.label}{p.alcohol && <small aria-hidden="true"> {u(lang, 'age')}</small>}
          </button>)}
      </div>
    </div>
    {q && <p className="bm-count" aria-live="polite">{total} {u(lang, 'results')}</p>}

    {shown.length === 0 ? <p className="bm-empty">{u(lang, 'noResults')}</p> : shown.map(({ cat, list }, gi) => {
      const firstAlcohol = cat.group === 'alcohol' && !shown.slice(0, gi).some(g => g.cat.group === 'alcohol');
      return <section key={cat.id} className="bm-group" aria-labelledby={`${uid}-${cat.id}`}>
        {firstAlcohol && notice && <p className="bm-notice" role="note"><b>{u(lang, 'age')}</b>{notice}</p>}
        <h3 id={`${uid}-${cat.id}`} className="bm-group-title">{pickTri(lang, cat.name)}</h3>
        <div className={`bm-grid${list.every(i => !i.image) ? ' is-text' : ''}`}>
          {list.map(it => <Card key={it.id} it={it} lang={lang}
            onImage={() => setViewer({ slides: [{ src: it.image, alt: names(lang, it).primary, caption: names(lang, it).primary }], start: 0 })}
            onPage={pageOf(it) >= 0 ? () => openPage(pageOf(it)) : undefined} />)}
        </div>
      </section>;
    })}

    {index.pages.length > 0 && <section className="bm-pages" aria-labelledby={`${uid}-pages`}>
      <h3 id={`${uid}-pages`} className="bm-group-title">{u(lang, 'pages')}</h3>
      <p className="bm-pages-note">{u(lang, 'pagesNote')}</p>
      <ol className="bm-thumbs">
        {index.pages.map((p, n) => <li key={p.id}>
          <button type="button" onClick={() => openPage(n)} aria-label={`${n + 1}. ${pickTri(lang, p.title)}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumbOf(p.image)} alt="" loading="lazy" decoding="async" />
            <span><b>{n + 1}</b>{pickTri(lang, p.title)}</span>
          </button>
        </li>)}
      </ol>
    </section>}

    {viewer && <Viewer slides={viewer.slides} start={viewer.start} lang={lang} onClose={() => setViewer(null)} />}
  </div>;
}
