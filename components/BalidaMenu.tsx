'use client';
// BALIDA digital menu page (/services/balida/menu). The BALIDA detail page only links here (“View Menu”).
// Content: lib/menu-content.ts defaults, overridden by the published CMS records (Admin → BALIDA цэс).
// Contacts: only BALIDA's own company record (Admin → Компаниуд → BALIDA); nothing falls back to the group's details.
// The order list is client-side only: no payment, no order is created or sent. Visitors contact BALIDA themselves.
import Link from 'next/link';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { useCmsData } from './MnCmsRender';
import { Shell, useLang, type Lang } from './site';
import { useCompany } from './CompanyDetail';
import { COMPANY_ROUTE, companyPath } from '../lib/company-content';
import {
  MENU_INDEX, formatMnt, menuItemsSource, pickTri, readMenuIndex, readMenuItems,
  type MenuCategory, type MenuIndex, type MenuItem,
} from '../lib/menu-content';
import '../app/services/company.css';
import './balida-menu.css';

const UI = {
  home: { mn: 'Нүүр', en: 'Home', ko: '홈' },
  business: { mn: 'Үйл ажиллагаа', en: 'Business Areas', ko: '사업 분야' },
  menu: { mn: 'Цэс', en: 'Menu', ko: '메뉴' },
  back: { mn: 'BALIDA руу буцах', en: 'Back to BALIDA', ko: 'BALIDA로 돌아가기' },
  all: { mn: 'Бүгд', en: 'All', ko: '전체' },
  search: { mn: 'Хоол, ундааны нэрээр хайх', en: 'Search by item name', ko: '메뉴 이름으로 검색' },
  categories: { mn: 'Цэсний ангилал', en: 'Menu categories', ko: '메뉴 카테고리' },
  noResults: { mn: 'Хайлтад тохирох зүйл олдсонгүй.', en: 'No items match your search.', ko: '검색 결과가 없습니다.' },
  clear: { mn: 'Цэвэрлэх', en: 'Clear', ko: '지우기' },
  unavailable: { mn: 'Одоогоор байхгүй', en: 'Currently unavailable', ko: '현재 주문 불가' },
  enlarge: { mn: 'Томруулж харах', en: 'View larger', ko: '크게 보기' },
  close: { mn: 'Хаах', en: 'Close', ko: '닫기' },
  results: { mn: 'зүйл', en: 'items', ko: '개' },
  zoom: { mn: 'Дарж томруулах', en: 'Tap to zoom', ko: '눌러서 확대' },
  fit: { mn: 'Дарж дэлгэцэнд багтаах', en: 'Tap to fit the screen', ko: '눌러서 화면에 맞추기' },
  age: { mn: '21+', en: '21+', ko: '21+' },
  add: { mn: 'Нэмэх', en: 'Add', ko: '담기' },
  addX: { mn: 'Жагсаалтад нэмэх', en: 'Add to list', ko: '목록에 담기' },
  less: { mn: 'Хасах', en: 'Decrease', ko: '빼기' },
  more: { mn: 'Нэмэх', en: 'Increase', ko: '더하기' },
  remove: { mn: 'Устгах', en: 'Remove', ko: '삭제' },
  qty: { mn: 'Тоо', en: 'Quantity', ko: '수량' },
  info: { mn: 'Мэдээлэл', en: 'Information', ko: '정보' },
  hours: { mn: 'Ажиллах цаг', en: 'Opening hours', ko: '영업시간' },
  address: { mn: 'Хаяг', en: 'Address', ko: '주소' },
  call: { mn: 'Залгах', en: 'Call BALIDA', ko: '전화하기' },
  fb: { mn: 'Facebook / Messenger', en: 'Facebook / Messenger', ko: 'Facebook / Messenger' },
  ig: { mn: 'Instagram', en: 'Instagram', ko: 'Instagram' },
  mail: { mn: 'И-мэйл бичих', en: 'Send an e-mail', ko: '이메일 보내기' },
  noContact: { mn: 'BALIDA-гийн холбоо барих мэдээлэл одоогоор оруулаагүй байна.', en: 'BALIDA’s contact details have not been added yet.', ko: 'BALIDA 연락처가 아직 등록되지 않았습니다.' },
  order: { mn: 'Сонгосон зүйлс', en: 'Your selection', ko: '선택한 메뉴' },
  empty: { mn: 'Цэснээс “+” дарж зүйл нэмнэ үү.', en: 'Tap “+” on the menu to add items.', ko: '메뉴에서 “+”를 눌러 담아 보세요.' },
  total: { mn: 'Нийт (урьдчилсан)', en: 'Estimated total', ko: '예상 합계' },
  orderBtn: { mn: 'Захиалга өгөх', en: 'Contact to Order', ko: '주문 문의하기' },
  orderTitle: { mn: 'BALIDA-д захиалгаа мэдэгдэх', en: 'Contact BALIDA about your order', ko: 'BALIDA에 주문 문의' },
  orderNote: {
    mn: 'Энэ жагсаалт захиалга биш — вэбсайт захиалга илгээхгүй, төлбөр авахгүй. BALIDA-тай доорх аргаар холбогдож захиалгаа өгнө үү. Үнэ, байгаа эсэхийг BALIDA баталгаажуулна.',
    en: 'This list is not an order — the website does not send orders or take payment. Contact BALIDA using one of the options below to place your order. BALIDA confirms prices and availability.',
    ko: '이 목록은 주문이 아닙니다. 웹사이트는 주문을 전송하거나 결제를 받지 않습니다. 아래 방법으로 BALIDA에 직접 연락해 주문해 주세요. 가격과 재고는 BALIDA가 확인합니다.',
  },
  copy: { mn: 'Жагсаалтыг хуулах', en: 'Copy order summary', ko: '주문 내역 복사' },
  copied: { mn: 'Хуулагдлаа. BALIDA-д илгээх мессеждээ буулгана уу.', en: 'Copied. Paste it into your message to BALIDA.', ko: '복사되었습니다. BALIDA에 보내는 메시지에 붙여 넣으세요.' },
  copyFail: { mn: 'Хуулж чадсангүй. Жагсаалтыг гараар сонгоно уу.', en: 'Could not copy. Please select the list manually.', ko: '복사하지 못했습니다. 직접 선택해 주세요.' },
  ageNote: { mn: 'Жагсаалтад согтууруулах ундаа байна: 21 нас хүрсэн зочинд л үйлчилнэ.', en: 'Your list includes alcohol: served only to guests aged 21 or over.', ko: '주류가 포함되어 있습니다. 만 21세 이상에게만 제공됩니다.' },
  table: { mn: 'Ширээ захиалах', en: 'Reserve a table', ko: '테이블 예약' },
  tableNote: {
    mn: 'Ширээний захиалгыг BALIDA өөрөө баталгаажуулна. Вэбсайт сул ширээ харуулахгүй, захиалга бүртгэхгүй.',
    en: 'Table reservations are confirmed by BALIDA directly. The website does not show availability or record bookings.',
    ko: '테이블 예약은 BALIDA가 직접 확인합니다. 웹사이트는 빈자리 확인이나 예약 접수를 하지 않습니다.',
  },
  reservation: { mn: 'Захиалгын мэдээлэл', en: 'Reservation details', ko: '예약 안내' },
  items: { mn: 'зүйл', en: 'items', ko: '개' },
  open: { mn: 'Сонгосон зүйлс харах', en: 'View your selection', ko: '선택한 메뉴 보기' },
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

/** Locks page scroll, focuses the close button, closes on Escape and returns focus to the opener. */
function useDialog(onClose: () => void) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const html = document.documentElement, prev = html.style.overflow;
    html.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); html.style.overflow = prev; opener?.focus?.(); };
  }, [onClose]);
  return closeRef;
}

function PhotoViewer({ src, alt, lang, onClose }: { src: string; alt: string; lang: Lang; onClose: () => void }) {
  const [zoom, setZoom] = useState(false);
  const closeRef = useDialog(onClose);
  return <div className={`bm-viewer${zoom ? ' is-zoom' : ''}`} role="dialog" aria-modal="true" aria-label={alt} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="bm-viewer-bar">
      <span className="bm-viewer-count"><b>{alt}</b></span>
      <button ref={closeRef} type="button" className="bm-viewer-close" onClick={onClose} aria-label={u(lang, 'close')}>×</button>
    </div>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="bm-viewer-img" src={src} alt={alt} decoding="async" onClick={() => setZoom(z => !z)} title={u(lang, zoom ? 'fit' : 'zoom')} />
  </div>;
}

function Modal({ title, lang, onClose, children, footer }: { title: string; lang: Lang; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const closeRef = useDialog(onClose);
  const id = useId();
  return <div className="bmp-modal" role="presentation" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="bmp-modal-box" role="dialog" aria-modal="true" aria-labelledby={id}>
      <div className="bmp-modal-head">
        <h2 id={id}>{title}</h2>
        <button ref={closeRef} type="button" className="bmp-x" onClick={onClose} aria-label={u(lang, 'close')}>×</button>
      </div>
      <div className="bmp-modal-body">{children}</div>
      {footer && <div className="bmp-modal-foot">{footer}</div>}
    </div>
  </div>;
}

/** Primary name in the visitor's language (printed English when the language has none) and a secondary printed name. */
function names(lang: Lang, it: MenuItem) {
  const primary = pickTri(lang, it.name);
  const secondary = lang === 'ko' ? it.name.en : it.name.ko;
  const mn = lang !== 'mn' ? '' : it.name.mn && it.name.mn !== primary ? it.name.mn : '';
  return { primary, secondary: secondary && secondary !== primary ? secondary : '', mn };
}

// ---- order list (client-side only) -------------------------------------------------------------------------------
type Line = { key: string; qty: number };
type Resolved = Line & { name: string; label: string; amount: number; alcohol: boolean };
const keyOf = (item: string, price: number) => `${item}~${price}`;
const STORE = 'mn-balida-order-v1';

function Stepper({ qty, lang, name, onChange, compact }: { qty: number; lang: Lang; name: string; onChange: (q: number) => void; compact?: boolean }) {
  return <div className={`bmp-step${compact ? ' is-compact' : ''}`} role="group" aria-label={`${u(lang, 'qty')}: ${name}`}>
    <button type="button" onClick={() => onChange(qty - 1)} aria-label={`${u(lang, 'less')}: ${name}`}>−</button>
    <output aria-live="polite">{qty}</output>
    <button type="button" onClick={() => onChange(qty + 1)} aria-label={`${u(lang, 'more')}: ${name}`}>+</button>
  </div>;
}

function AddOrStep({ qty, lang, name, onChange, small }: { qty: number; lang: Lang; name: string; onChange: (q: number) => void; small?: boolean }) {
  return qty > 0
    ? <Stepper qty={qty} lang={lang} name={name} onChange={onChange} compact={small} />
    : <button type="button" className={`bmp-add${small ? ' is-small' : ''}`} onClick={() => onChange(1)} aria-label={`${u(lang, 'addX')}: ${name}`}>
      <span aria-hidden="true">+</span>{small ? null : u(lang, 'add')}
    </button>;
}

function Card({ it, lang, qtyOf, setQty, onImage }: { it: MenuItem; lang: Lang; qtyOf: (k: string) => number; setQty: (k: string, q: number) => void; onImage: () => void }) {
  const { primary, secondary, mn } = names(lang, it);
  const desc = pickTri(lang, it.desc);
  const single = it.prices.length === 1 && !it.prices[0].label;
  return <article className={`bm-card${it.image ? ' has-image' : ' is-textonly'}${it.available ? '' : ' is-off'}`}>
    {it.image && <button type="button" className="bm-card-media" onClick={onImage} aria-label={`${u(lang, 'enlarge')}: ${primary}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={it.image} alt="" loading="lazy" decoding="async" onError={e => { (e.currentTarget.parentElement as HTMLElement).hidden = true; }} />
    </button>}
    <div className="bm-card-body">
      <h3 className="bm-card-name">{primary}</h3>
      {secondary && <p className="bm-card-alt" lang={lang === 'ko' ? 'en' : 'ko'}>{secondary}</p>}
      {mn && <p className="bm-card-alt" lang="mn">{mn}</p>}
      {desc && <p className="bm-card-desc">{desc}</p>}
      {!it.available && <span className="bm-badge">{u(lang, 'unavailable')}</span>}
      {it.prices.length > 0 && (single
        ? <div className="bm-price-row">
          <p className="bm-price"><span>{formatMnt(it.prices[0].amount)}</span></p>
          {it.available && <AddOrStep qty={qtyOf(keyOf(it.id, 0))} lang={lang} name={primary} onChange={q => setQty(keyOf(it.id, 0), q)} />}
        </div>
        : <ul className="bm-prices">{it.prices.map((p, n) => <li key={n}>
          <span>{p.label}</span><b>{formatMnt(p.amount)}</b>
          {it.available && <AddOrStep small qty={qtyOf(keyOf(it.id, n))} lang={lang} name={`${primary}${p.label ? ` (${p.label})` : ''}`} onChange={q => setQty(keyOf(it.id, n), q)} />}
        </li>)}</ul>)}
    </div>
  </article>;
}

function OrderLines({ lines, lang, setQty }: { lines: Resolved[]; lang: Lang; setQty: (k: string, q: number) => void }) {
  if (!lines.length) return <p className="bmp-empty">{u(lang, 'empty')}</p>;
  return <ul className="bmp-lines">{lines.map(l => {
    const name = `${l.name}${l.label ? ` (${l.label})` : ''}`;
    return <li key={l.key}>
      <div className="bmp-line-name"><b>{name}</b><span>{formatMnt(l.amount)}</span></div>
      <div className="bmp-line-ctl">
        <Stepper compact qty={l.qty} lang={lang} name={name} onChange={q => setQty(l.key, q)} />
        <b className="bmp-line-sum">{formatMnt(l.amount * l.qty)}</b>
        <button type="button" className="bmp-remove" onClick={() => setQty(l.key, 0)} aria-label={`${u(lang, 'remove')}: ${name}`}>×</button>
      </div>
    </li>;
  })}</ul>;
}

type Contacts = { phone: string; facebook: string; instagram: string; email: string };
function ContactActions({ c, lang, mailBody }: { c: Contacts; lang: Lang; mailBody?: string }) {
  const none = !c.phone && !c.facebook && !c.instagram && !c.email;
  if (none) return <p className="bmp-missing" role="note">{u(lang, 'noContact')}</p>;
  return <div className="bmp-actions">
    {c.phone && <a className="bmp-act" href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}><span aria-hidden="true">☎</span>{u(lang, 'call')} · {c.phone}</a>}
    {c.facebook && <a className="bmp-act" href={c.facebook} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">f</span>{u(lang, 'fb')}</a>}
    {c.instagram && <a className="bmp-act" href={c.instagram} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">◎</span>{u(lang, 'ig')}</a>}
    {c.email && <a className="bmp-act" href={`mailto:${c.email}${mailBody ? `?subject=${encodeURIComponent('BALIDA')}&body=${encodeURIComponent(mailBody)}` : ''}`}><span aria-hidden="true">@</span>{u(lang, 'mail')}</a>}
  </div>;
}

export default function BalidaMenuPage() {
  const [lang, setLang] = useLang();
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const company = useCompany('balida');
  const { index, items } = useMenu();
  const uid = useId();
  const [active, setActive] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [photo, setPhoto] = useState<{ src: string; alt: string } | null>(null);
  const [dialog, setDialog] = useState<'order' | 'table' | null>(null);
  const [copy, setCopy] = useState<'' | 'ok' | 'fail'>('');

  // Order list: kept in this browser tab only (sessionStorage), never sent anywhere.
  const [lines, setLines] = useState<Line[]>([]);
  const loaded = useRef(false);
  // Save runs before restore, so the first (empty) render never overwrites the stored list.
  useEffect(() => { if (loaded.current) try { sessionStorage.setItem(STORE, JSON.stringify(lines)); } catch { /* ignore */ } }, [lines]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore after hydration (the server render has an empty list)
    try { const v = JSON.parse(sessionStorage.getItem(STORE) || '[]'); if (Array.isArray(v)) setLines(v.filter(l => l && typeof l.key === 'string' && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= 99)); } catch { /* ignore */ }
    loaded.current = true;
  }, []);
  const setQty = useCallback((key: string, q: number) => setLines(ls => {
    const qty = Math.max(0, Math.min(99, q));
    const rest = ls.filter(l => l.key !== key);
    if (!qty) return rest;
    return ls.some(l => l.key === key) ? ls.map(l => (l.key === key ? { key, qty } : l)) : [...ls, { key, qty }];
  }), []);
  const qtyOf = useCallback((k: string) => lines.find(l => l.key === k)?.qty || 0, [lines]);

  const cats = index.categories.filter(c => c.visible && (items[c.id] || []).length > 0);
  // Lines resolve against the current menu, so a changed price or a removed/unavailable item is reflected.
  const resolved: Resolved[] = useMemo(() => lines.flatMap(l => {
    const [itemId, pn] = l.key.split('~');
    for (const c of cats) {
      const it = (items[c.id] || []).find(x => x.id === itemId);
      const p = it?.prices[Number(pn)];
      if (it && p && it.available) return [{ ...l, name: names(lang, it).primary, label: p.label, amount: p.amount, alcohol: c.group === 'alcohol' }];
    }
    return [];
  }), [lines, cats, items, lang]);
  const count = resolved.reduce((n, l) => n + l.qty, 0);
  const total = resolved.reduce((n, l) => n + l.qty * l.amount, 0);
  const hasAlcohol = resolved.some(l => l.alcohol);
  const summary = [`BALIDA Casual Pub — ${u(lang, 'order')}`, ...resolved.map(l => `• ${l.name}${l.label ? ` (${l.label})` : ''} × ${l.qty} = ${formatMnt(l.qty * l.amount)}`), `${u(lang, 'total')}: ${formatMnt(total)}`].join('\n');
  const doCopy = async () => {
    try { await navigator.clipboard.writeText(summary); setCopy('ok'); } catch { setCopy('fail'); }
  };

  const q = query.trim().toLowerCase();
  // A search always looks through the whole menu; the selected category applies again once the search is cleared.
  const current = q ? 'all' : cats.some(c => c.id === active) ? active : 'all';
  const match = (it: MenuItem) => !q || [it.name.mn, it.name.en, it.name.ko].some(n => n.toLowerCase().includes(q));
  const shown: { cat: MenuCategory; list: MenuItem[] }[] = cats
    .filter(c => current === 'all' || c.id === current)
    .map(cat => ({ cat, list: (items[cat.id] || []).filter(match) }))
    .filter(g => g.list.length);
  const found = shown.reduce((n, g) => n + g.list.length, 0);
  const notice = pickTri(lang, index.notice);
  const intro = pickTri(lang, index.intro);

  const so = company.social, v = company.venue;
  const contacts: Contacts = { phone: so.phone || v.phone, facebook: so.facebook, instagram: so.instagram, email: so.email };
  const hours = pickTri(lang, v.hours), address = pickTri(lang, v.address);
  const back = companyPath('balida');

  const orderPanel = <>
    <h2 className="bmp-side-title">{u(lang, 'order')}{count > 0 && <span className="bmp-count">{count}</span>}</h2>
    <OrderLines lines={resolved} lang={lang} setQty={setQty} />
    {resolved.length > 0 && <p className="bmp-total"><span>{u(lang, 'total')}</span><b>{formatMnt(total)}</b></p>}
  </>;

  return <Shell lang={lang} setLang={setLang} active={2}>
    <main className="mnc bmp" data-company="balida">
      <section className="bmp-hero" aria-labelledby={`${uid}-title`}>
        <div className="mnc-wrap">
          <nav className="mnc-crumb" aria-label="Breadcrumb"><Link href="/">{u(lang, 'home')}</Link><span aria-hidden="true">›</span><Link href="/services">{u(lang, 'business')}</Link><span aria-hidden="true">›</span><Link href={back}>{company.name}</Link><span aria-hidden="true">›</span><span aria-current="page">{u(lang, 'menu')}</span></nav>
          <Link className="bmp-back" href={back}><span aria-hidden="true">←</span>{u(lang, 'back')}</Link>
          <p className="mnc-kicker">{company.name}</p>
          <h1 id={`${uid}-title`}>{u(lang, 'menu')}</h1>
          {intro && <p className="bmp-intro">{intro}</p>}
        </div>
      </section>

      <div className="mnc-wrap bmp-layout">
        <div className="bmp-main">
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
          {q && <p className="bm-count" aria-live="polite">{found} {u(lang, 'results')}</p>}

          {shown.length === 0 ? <p className="bm-empty">{u(lang, 'noResults')}</p> : shown.map(({ cat, list }, gi) => {
            const firstAlcohol = cat.group === 'alcohol' && !shown.slice(0, gi).some(g => g.cat.group === 'alcohol');
            return <section key={cat.id} className="bm-group" aria-labelledby={`${uid}-${cat.id}`}>
              {firstAlcohol && notice && <p className="bm-notice" role="note"><b>{u(lang, 'age')}</b>{notice}</p>}
              <h2 id={`${uid}-${cat.id}`} className="bm-group-title">{pickTri(lang, cat.name)}</h2>
              <div className="bm-grid">
                {list.map(it => <Card key={it.id} it={it} lang={lang} qtyOf={qtyOf} setQty={setQty}
                  onImage={() => setPhoto({ src: it.image, alt: names(lang, it).primary })} />)}
              </div>
            </section>;
          })}
        </div>

        <aside className="bmp-side" aria-label="BALIDA">
          <div className="bmp-card bmp-info">
            <h2 className="bmp-side-title">{company.name}</h2>
            {pickTri(lang, company.intro) && <p className="bmp-info-text">{pickTri(lang, company.intro)}</p>}
            {(hours || address) && <dl className="bmp-facts">
              {hours && <div><dt>{u(lang, 'hours')}</dt><dd>{hours}</dd></div>}
              {address && <div><dt>{u(lang, 'address')}</dt><dd>{address}</dd></div>}
            </dl>}
            <ContactActions c={contacts} lang={lang} />
            <button type="button" className="mnc-btn is-ghost bmp-wide" onClick={() => setDialog('table')}>{u(lang, 'table')}</button>
          </div>
          <div className="bmp-card bmp-order">
            {orderPanel}
            <button type="button" className="mnc-btn gold bmp-wide" disabled={!resolved.length} onClick={() => { setCopy(''); setDialog('order'); }}>{u(lang, 'orderBtn')}</button>
          </div>
        </aside>
      </div>

      {/* phones: the selection lives in a bar at the bottom of the screen */}
      {resolved.length > 0 && <div className="bmp-bar">
        <button type="button" className="bmp-bar-sum" onClick={() => { setCopy(''); setDialog('order'); }} aria-label={u(lang, 'open')}>
          <span className="bmp-count">{count}</span><b>{formatMnt(total)}</b>
        </button>
        <button type="button" className="mnc-btn gold" onClick={() => { setCopy(''); setDialog('order'); }}>{u(lang, 'orderBtn')}</button>
      </div>}

      {dialog === 'order' && <Modal title={u(lang, 'orderTitle')} lang={lang} onClose={() => setDialog(null)}
        footer={<>
          <button type="button" className="mnc-btn is-ghost" onClick={doCopy} disabled={!resolved.length}>{u(lang, 'copy')}</button>
          {copy && <p className="bmp-status" role="status">{u(lang, copy === 'ok' ? 'copied' : 'copyFail')}</p>}
        </>}>
        {orderPanel}
        {hasAlcohol && <p className="bm-notice" role="note"><b>{u(lang, 'age')}</b>{u(lang, 'ageNote')}</p>}
        <p className="bmp-note" role="note">{u(lang, 'orderNote')}</p>
        <ContactActions c={contacts} lang={lang} mailBody={summary} />
        {copy === 'fail' && <textarea className="bmp-summary" readOnly value={summary} rows={Math.min(10, resolved.length + 2)} />}
      </Modal>}

      {dialog === 'table' && <Modal title={u(lang, 'table')} lang={lang} onClose={() => setDialog(null)}>
        <p className="bmp-note" role="note">{u(lang, 'tableNote')}</p>
        {(v.reservation || hours || address) && <dl className="bmp-facts">
          {v.reservation && <div><dt>{u(lang, 'reservation')}</dt><dd>{v.reservation}</dd></div>}
          {hours && <div><dt>{u(lang, 'hours')}</dt><dd>{hours}</dd></div>}
          {address && <div><dt>{u(lang, 'address')}</dt><dd>{address}</dd></div>}
        </dl>}
        <ContactActions c={contacts} lang={lang} />
      </Modal>}

      {photo && <PhotoViewer src={photo.src} alt={photo.alt} lang={lang} onClose={() => setPhoto(null)} />}
    </main>
  </Shell>;
}
