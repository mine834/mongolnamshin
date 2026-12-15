'use client';
// BALIDA menu (/services/balida/menu): a full-screen picture-book viewer of the original printed menu pages,
// shown over the BALIDA detail page. Closing it returns to the BALIDA page.
// Pages and their order come from the published CMS menu record (Admin → BALIDA цэс → Хуудсууд); the code defaults
// (public/balida-menu/page-00…13.jpg) only apply when nothing is saved. The item/price records stay in the CMS.
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useCmsData } from './MnCmsRender';
import { useLang, type Lang } from './site';
import CompanyDetail from './CompanyDetail';
import { COMPANY_ROUTE, companyPath } from '../lib/company-content';
import {
  BALIDA_MENU_BACK_KEY, MENU_INDEX, menuItemsSource, pickTri, readMenuIndex, readMenuItems,
  type MenuIndex, type MenuItem, type MenuPage,
} from '../lib/menu-content';
import './balida-menu.css';

const UI = {
  menu: { mn: 'Меню', en: 'Menu', ko: '메뉴' },
  close: { mn: 'Хаах', en: 'Close', ko: '닫기' },
  prev: { mn: 'Өмнөх хуудас', en: 'Previous page', ko: '이전 페이지' },
  next: { mn: 'Дараагийн хуудас', en: 'Next page', ko: '다음 페이지' },
  pages: { mn: 'Цэсний хуудсууд', en: 'Menu pages', ko: '메뉴 페이지' },
  page: { mn: '-р хуудас', en: '', ko: '페이지' },
  empty: { mn: 'Цэсний зураг одоогоор оруулаагүй байна.', en: 'The menu pages have not been added yet.', ko: '메뉴 이미지가 아직 등록되지 않았습니다.' },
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

/** The bundled pages have small copies in /balida-menu/thumbs/; any other (uploaded) image is used as is. */
const thumbOf = (src: string) => (/^\/balida-menu\/page-\d+\.jpg$/.test(src) ? src.replace('/balida-menu/', '/balida-menu/thumbs/') : src);

const BOOK = <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z" /><path d="M12 6v13.5" /></svg>;
const X = <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>;
const chevron = (d: 'l' | 'r') => <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d === 'l' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} /></svg>;

export function MenuBook({ pages, lang, onClose }: { pages: MenuPage[]; lang: Lang; onClose: () => void }) {
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<'next' | 'prev' | ''>('');
  const count = pages.length;
  const cur = Math.min(at, Math.max(count - 1, 0));
  const closeRef = useRef<HTMLButtonElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);

  const go = useCallback((n: number) => {
    if (n < 0 || n >= count || n === cur) return;
    setDir(n > cur ? 'next' : 'prev');
    setAt(n);
  }, [count, cur]);

  // Scroll lock and focus while the book is open.
  useEffect(() => {
    closeRef.current?.focus();
    const html = document.documentElement, prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => { html.style.overflow = prev; };
  }, []);
  // ← → turn pages, Esc closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cur, go, onClose]);

  // Keep the active thumbnail in view and warm the neighbouring pages.
  useEffect(() => {
    const strip = stripRef.current, el = strip?.children[cur] as HTMLElement | undefined;
    if (strip && el) strip.scrollTo({ left: el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
    for (const n of [cur - 1, cur + 1]) if (pages[n]) { const img = new Image(); img.src = pages[n].image; }
  }, [cur, pages]);

  // Touch / pen swipe on the page area.
  const onDown = (e: ReactPointerEvent) => { if (e.pointerType !== 'mouse') swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; };
  const onUp = (e: ReactPointerEvent) => {
    const s = swipe.current; swipe.current = null;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) go(cur + (dx < 0 ? 1 : -1));
  };

  const page = pages[cur];
  const label = (n: number) => { const t = pickTri(lang, pages[n].title); return `${n + 1}${u(lang, 'page') ? (lang === 'mn' ? u(lang, 'page') : ` ${u(lang, 'page')}`) : ''}${t ? ` — ${t}` : ''}`; };
  return <div className="bmb" role="dialog" aria-modal="true" aria-label={`BALIDA Casual Pub | ${u(lang, 'menu')}`}>
    <header className="bmb-top">
      <h1 className="bmb-title"><span className="bmb-book">{BOOK}</span>BALIDA Casual Pub <span className="bmb-sep" aria-hidden="true">|</span> {u(lang, 'menu')}</h1>
      <button ref={closeRef} type="button" className="bmb-close" onClick={onClose} aria-label={u(lang, 'close')}>{X}</button>
    </header>

    <div className="bmb-stage" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { swipe.current = null; }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      {page
        // eslint-disable-next-line @next/next/no-img-element
        ? <img key={page.id} className={`bmb-page${dir ? ` is-${dir}` : ''}`} src={page.image} alt={`BALIDA ${u(lang, 'menu')} — ${label(cur)}`} draggable={false} />
        : <p className="bmb-empty">{u(lang, 'empty')}</p>}
      {count > 1 && <>
        <button type="button" className="bmb-arrow is-prev" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label={u(lang, 'prev')}>{chevron('l')}</button>
        <button type="button" className="bmb-arrow is-next" onClick={() => go(cur + 1)} disabled={cur === count - 1} aria-label={u(lang, 'next')}>{chevron('r')}</button>
      </>}
    </div>

    {count > 0 && <footer className="bmb-foot">
      <span className="bmb-count" aria-live="polite">{cur + 1} / {count}</span>
      <div className="bmb-thumbs" ref={stripRef} aria-label={u(lang, 'pages')}>
        {pages.map((p, n) => <button key={p.id} type="button" className={`bmb-thumb${n === cur ? ' is-active' : ''}`} onClick={() => go(n)}
          aria-current={n === cur ? 'page' : undefined} aria-label={label(n)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumbOf(p.image)} alt="" loading="lazy" draggable={false}
            onError={e => { const img = e.currentTarget; if (!img.dataset.full) { img.dataset.full = '1'; img.src = p.image; } }} />
        </button>)}
      </div>
    </footer>}
  </div>;
}

/** The menu route: the BALIDA page with the book open on top. Closing goes back to (or opens) the BALIDA page. */
export default function BalidaMenuPage() {
  const [lang] = useLang();
  const router = useRouter();
  const { index } = useMenu();
  const close = useCallback(() => {
    let fromBalida = false;
    try { fromBalida = sessionStorage.getItem(BALIDA_MENU_BACK_KEY) === '1'; sessionStorage.removeItem(BALIDA_MENU_BACK_KEY); } catch { /* storage blocked */ }
    if (fromBalida && window.history.length > 1) router.back();
    else router.replace(companyPath('balida'), { scroll: false });
  }, [router]);
  return <>
    <CompanyDetail id="balida" />
    <MenuBook pages={index.pages} lang={lang} onClose={close} />
  </>;
}
