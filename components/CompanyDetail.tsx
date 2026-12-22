'use client';
// Company detail page (/services/<slug>). Content: one CMS record per company (lib/company-content.ts),
// edited in Admin → Компаниуд. In the admin preview the editor's draft arrives through CmsDataProvider.
import { Symbol as FooterIcon } from './MnUnifiedFooter';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useCmsData } from './MnCmsRender';
import { useLayoutOffset } from './MnDesignStyle';
import { Shell, useLang, type Lang } from './site';
import {
  COMPANY, COMPANY_ROUTE, COMPANY_IDS, companyPath, readCompany, tourStartDate,
  type Company, type CompanyId, type HeroStyle, type IconName, type Item, type Section, type Tri,
} from '../lib/company-content';
import bundledTours from '../data/tours.json';
import { BALIDA_MENU_BACK_KEY, BALIDA_MENU_PATH } from '../lib/menu-content';
import { tourMeta } from '../lib/tour-meta';
import { latestPublished, mergePublicNews, type News } from '../lib/news-public';
import { newsCategoryLabel, newsCompanyOf, type NewsCompany } from '../lib/news-shared';
import '../app/services/company.css';

type Tour = { id: number | string; date?: string; duration?: string; route?: string; price?: string; image?: string; published?: boolean; mn?: string; en?: string; ko?: string };

const L = (lang: Lang, v: Tri | undefined) => (v ? v[lang] || v.mn || '' : '');
const UI = {
  home: { mn: 'Нүүр', en: 'Home', ko: '홈' },
  business: { mn: 'Үйл ажиллагаа', en: 'Business Areas', ko: '사업 분야' },
  contact: { mn: 'Холбоо барих', en: 'Contact us', ko: '문의하기' },
  viewMenu: { mn: 'Меню үзэх', en: 'View Menu', ko: '메뉴 보기' },
  more: { mn: 'Дэлгэрэнгүй', en: 'Details', ko: '자세히' },
  doc: { mn: 'Баримт бичиг', en: 'Document', ko: '관련 문서' },
  available: { mn: 'Бүртгэл явагдаж байна', en: 'Now enrolling', ko: '모집 중' },
  noTours: { mn: 'Одоогоор бүртгэл явагдаж буй аялал алга. Бүх хөтөлбөрийг аяллын хуудаснаас үзнэ үү.', en: 'No tours are enrolling right now. See every programme on the tours page.', ko: '현재 모집 중인 여행이 없습니다. 여행 페이지에서 전체 프로그램을 확인하세요.' },
  allTours: { mn: 'Бүх аялал', en: 'All tours', ko: '전체 여행' },
  price: { mn: 'Үнэ', en: 'Price', ko: '가격' },
  duration: { mn: 'Хугацаа', en: 'Duration', ko: '기간' },
  route: { mn: 'Маршрут', en: 'Route', ko: '경로' },
  date: { mn: 'Огноо', en: 'Dates', ko: '일정' },
  capacity: { mn: 'Дээд багтаамж', en: 'Maximum capacity', ko: '최대 수용 인원' },
  privateCap: { mn: 'Хаалттай арга хэмжээ', en: 'Private events', ko: '단독 행사' },
  seating: { mn: 'Суудал', en: 'Seating', ko: '좌석' },
  hours: { mn: 'Цагийн хуваарь', en: 'Opening hours', ko: '영업시간' },
  address: { mn: 'Хаяг', en: 'Address', ko: '주소' },
  phone: { mn: 'Утас', en: 'Phone', ko: '전화' },
  reservation: { mn: 'Захиалга', en: 'Reservations', ko: '예약' },
  people: { mn: 'хүн', en: 'guests', ko: '명' },
  capacityFact: { mn: 'Хүлээн авах хүчин чадал', en: 'Capacity', ko: '수용 인원' },
  hoursFact: { mn: 'Ажиллах цаг', en: 'Opening hours', ko: '영업시간' },
  location: { mn: 'Байршил', en: 'Location', ko: '위치' },
  viewMap: { mn: 'Газрын зураг дээр харах', en: 'View on map', ko: '지도에서 보기' },
  email: { mn: 'И-мэйл', en: 'E-mail', ko: '이메일' },
  openPage: { mn: 'Хуудас руу орох ↗', en: 'Open page ↗', ko: '페이지 열기 ↗' },
  inquiry: { mn: 'Хүсэлт илгээх', en: 'Send an inquiry', ko: '문의 보내기' },
  contactLead: { mn: 'Асуулт, хүсэлтээ бидэнд илгээнэ үү.', en: 'Send us your questions and requests.', ko: '궁금한 점이나 요청 사항을 보내 주세요.' },
  others: { mn: 'Группийн бусад компаниуд', en: 'Other group companies', ko: '그룹 내 다른 회사' },
  readMore: { mn: 'Дэлгэрэнгүй', en: 'Read more', ko: '자세히 보기' },
  allNews: { mn: 'Бүх мэдээ', en: 'All news', ko: '전체 소식' },
  close: { mn: 'Хаах', en: 'Close', ko: '닫기' },
  visaOpen: { mn: 'Материал харах', en: 'View checklist', ko: '서류 보기' },
  visaDocs: { mn: 'Бүрдүүлэх материал', en: 'Required documents', ko: '준비 서류' },
  visaPending: { mn: 'Мэдээлэл бэлтгэгдэж байна', en: 'Information in preparation', ko: '안내 준비 중' },
  visaPrev: { mn: 'Өмнөх зураг', en: 'Previous image', ko: '이전 이미지' },
  visaNext: { mn: 'Дараагийн зураг', en: 'Next image', ko: '다음 이미지' },
  visaFull: { mn: 'Бүтэн хэмжээгээр үзэх', en: 'View full size', ko: '원본 크기로 보기' },
  visaImage: { mn: 'зураг', en: 'image', ko: '이미지' },
  visaNotes: { mn: 'Анхаарах зүйлс', en: 'Points to note', ko: '유의사항' },
  visaUpdated: { mn: 'Сүүлд шинэчилсэн', en: 'Last updated', ko: '최종 업데이트' },
  visaSource: { mn: 'Эх сурвалж', en: 'Source', ko: '출처' },
  visaCheck: { mn: 'Шаардлага өөрчлөгдөж болно. Мэдүүлэхээс өмнө Солонгосын ЭСЯ / KVAC-ийн албан ёсны мэдээллээр баталгаажуулна уу.', en: 'Requirements can change. Confirm with the official Korean Embassy / KVAC information before applying.', ko: '요건은 변경될 수 있습니다. 신청 전 주몽골 대한민국 대사관 / KVAC 공식 안내를 확인해 주세요.' },
  visaConsult: { mn: 'Зөвлөгөө авах', en: 'Get advice', ko: '상담 받기' },
};
const u = (lang: Lang, k: keyof typeof UI) => UI[k][lang];

// ---------- icons (line icons, currentColor) ----------
const P: Record<IconName, string> = {
  people: 'M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.15a3.5 3.5 0 0 1 0 6.7',
  dispatch: 'M3 12h13M12 7l5 5-5 5M20 5v14',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  book: 'M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z',
  tools: 'M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5zM5 5l4 4M3.5 8.5l5-5',
  briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  food: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 1.5-3 4-3 7h3v11',
  glass: 'M7 3h10l-1 8a4 4 0 0 1-8 0zM12 15v6M8 21h8',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  passport: 'M6 3h12v18H6zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 17h6',
  translate: 'M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 3-2 6-6 8M13 21l4-9 4 9M14.5 18h5',
  plane: 'M10.5 13.5 3 11l2-2 7 1 4-4.5a2 2 0 0 1 3 3L14.5 13l1 7-2 2-2.5-7.5L8 17v3l-2 1-1-4-4-1 1-2h3z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  school: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6',
  culture: 'M4 21h16M5 10h14M6 10v8M10 10v8M14 10v8M18 10v8M3 10l9-6 9 6',
  group: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1M14 15h4a4 4 0 0 1 4 4v1',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  car: 'M5 16h14M3 16v-4l2-5h14l2 5v4h-2M5 16H3v3h3v-3M18 16h3v3h-3zM7 12h10',
  guide: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  hotel: 'M3 20V6M3 13h18v7M21 13v-2a3 3 0 0 0-3-3h-7v5M7 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  chat: 'M4 5h16v11H9l-5 4z',
  check: 'M4 12.5l5 5L20 6.5',
};
export function CIcon({ name, size = 22 }: { name: IconName | '' ; size?: number }) {
  if (!name) return null;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name]} /></svg>;
}
const FB = <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M13.8 21v-8.1h2.7l.4-3.2h-3.1V7.65c0-.93.26-1.56 1.6-1.56h1.69V3.23A22 22 0 0 0 14.62 3C12.19 3 10.52 4.48 10.52 7.2v2.5H7.8v3.2h2.72V21z" /></svg>; // same marks as the site footer
const IG = <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg>;
const ARROW = <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

const shown = (list: Item[]) => list.filter(i => i.visible);

function Head({ lang, s, id }: { lang: Lang; s: Section; id: string }) {
  const intro = L(lang, s.intro);
  return <div className="mnc-head"><h2 id={id}>{L(lang, s.title)}</h2>{intro && <p>{intro}</p>}</div>;
}
function Block({ s, lang, children, tone }: { s: Section; lang: Lang; children: ReactNode; tone?: 'soft' | 'navy' }) {
  return <section className={`mnc-section${tone ? ` is-${tone}` : ''}`} data-mnc-section={s.id} aria-labelledby={`mnc-${s.id}`}>
    <div className="mnc-wrap"><Head lang={lang} s={s} id={`mnc-${s.id}`} />{children}</div>
  </section>;
}

function useCurrentTours(enabled: boolean) {
  const [tours, setTours] = useState<Tour[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let off = false;
    // Published list from the tours API; the copy deployed with this build is the fallback.
    const fallback = bundledTours as unknown as Tour[];
    fetch('/api/tours', { cache: 'no-store' }).then(r => r.json()).then(res => { if (!off) setTours(res?.ok && Array.isArray(res.tours) ? res.tours as Tour[] : fallback); }).catch(() => { if (!off) setTours(fallback); });
    return () => { off = true; };
  }, [enabled]);
  return useMemo(() => {
    if (!tours) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    // Only published tours whose start date is today or later; undated or past tours are never shown as current.
    return tours.filter(t => t.published !== false && (tourStartDate(t.date || '')?.getTime() ?? -1) >= today.getTime())
      .sort((a, b) => tourStartDate(a.date || '')!.getTime() - tourStartDate(b.date || '')!.getTime());
  }, [tours]);
}

/** Published news from data/news.json (via /api/news) plus the built-in article; null while loading. */
function usePublicNews(enabled: boolean): News[] | null {
  const [items, setItems] = useState<News[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let off = false;
    fetch('/api/news', { cache: 'no-store' }).then(r => r.json()).then(d => { if (!off) setItems(mergePublicNews(d?.news)); })
      .catch(() => { if (!off) setItems(mergePublicNews([])); });
    return () => { off = true; };
  }, [enabled]);
  return items;
}

const NEWS_SHOWN = 6;
/** The company's own published news (Admin → Мэдээ, “Холбогдох компани”). Not shown while empty. */
function CompanyNews({ s, lang, company }: { s: Section; lang: Lang; company: NewsCompany }) {
  const all = usePublicNews(true);
  const list = useMemo(() => latestPublished((all || []).filter(n => newsCompanyOf(n) === company), 50), [all, company]);
  if (!list.length) return null;
  return <Block s={s} lang={lang} tone="soft">
    <div className="mnc-news">{list.slice(0, NEWS_SHOWN).map(n => <article key={n.id} className={`mnc-news-card${n.image ? ' has-image' : ''}`}>
      {n.image && <div className="mnc-news-media">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={n.image} alt="" loading="lazy" /></div>}
      <div className="mnc-news-body">
        <div className="mnc-news-meta">{newsCategoryLabel(n.category, lang) && <span>{newsCategoryLabel(n.category, lang)}</span>}{n.date && <time dateTime={n.date}>{n.date}</time>}</div>
        <h3><Link href={`/news/${encodeURIComponent(n.id)}`}>{n.title[lang] || n.title.mn}</Link></h3>
        {(n.summary[lang] || n.summary.mn) && <p>{n.summary[lang] || n.summary.mn}</p>}
        <span className="mnc-news-more" aria-hidden="true">{u(lang, 'readMore')}{ARROW}</span>
      </div>
    </article>)}</div>
    {list.length > NEWS_SHOWN && <p className="mnc-news-all"><Link className="mnc-btn is-ghost" href={`/news?company=${company}`}>{u(lang, 'allNews')}</Link></p>}
  </Block>;
}

const lines = (v: string) => v.split('\n').map(x => x.replace(/^\s*[-•*·]\s*/, '').trim()).filter(Boolean);
/** Text split at blank lines into paragraphs (a single line break stays inside its paragraph). */
const paragraphs = (v: string) => v.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);

/** EZ-VISA “visa information” cards; a card opens its checklist in a dialog. */
/** A card opens only when its material is published and has something to show in this language (text or photos). */
const visaReady = (i: Item, lang: Lang) => i.published && (i.images.length > 0 || [i.tag, i.text, i.extra, i.note].some(v => L(lang, v).trim()));

function VisaCards({ s, lang, c, list }: { s: Section; lang: Lang; c: Company; list: Item[] }) {
  const [open, setOpen] = useState<Item | null>(null);
  const [shot, setShot] = useState(0);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (open && ref.current && !ref.current.open) ref.current.showModal(); }, [open]);
  const close = () => { ref.current?.close(); };
  const phone = c.social.phone || c.venue.phone;
  const consult = c.social.inquiry || '#mnc-contact';
  const docs = open ? lines(L(lang, open.text)) : [];
  const notes = open ? lines(L(lang, open.note)) : [];
  const extra = open ? L(lang, open.extra).trim() : '';
  const sub = open ? L(lang, open.tag).trim() : '';
  const imgs = open?.images || [];
  const n = imgs.length;
  const go = (d: number) => setShot(k => (k + d + n) % n);
  return <Block s={s} lang={lang}>
    <div className="mnc-visa">{list.map(i => {
      const ready = visaReady(i, lang);
      return <button key={i.id} type="button" className={`mnc-visa-card${ready ? '' : ' is-pending'}`} disabled={!ready} onClick={() => { setShot(0); setOpen(i); }} aria-haspopup={ready ? 'dialog' : undefined}>
        <span className="mnc-ic"><CIcon name={i.icon || 'passport'} /></span>
        <span className="mnc-visa-title">{L(lang, i.title)}</span>
        {ready ? <span className="mnc-visa-more">{u(lang, 'visaOpen')}{ARROW}</span> : <span className="mnc-visa-pending">{u(lang, 'visaPending')}</span>}
      </button>;
    })}</div>
    {/* Official required-documents list (Admin → Компаниуд → Визийн материалын мэдээлэл); opens in a new tab. */}
    {c.visaLink.url && L(lang, c.visaLink.label) && <div className="mnc-visa-official">
      {L(lang, c.visaLink.text) && <p>{L(lang, c.visaLink.text)}</p>}
      <a className="mnc-btn" href={c.visaLink.url} target="_blank" rel="noopener noreferrer">{L(lang, c.visaLink.label)}<span aria-hidden="true">↗</span></a>
    </div>}
    <dialog ref={ref} className="mnc-dialog" aria-labelledby="mnc-visa-title" onClose={() => setOpen(null)} onClick={e => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={e => { if (n > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); go(e.key === 'ArrowLeft' ? -1 : 1); } }}>
      {open && <div className="mnc-dialog-inner">
        <div className="mnc-dialog-head">
          <div><h3 id="mnc-visa-title">{L(lang, open.title)}</h3>{sub && <p className="mnc-dialog-sub">{sub}</p>}</div>
          <button type="button" className="mnc-dialog-close" onClick={close} aria-label={u(lang, 'close')}>×</button>
        </div>
        {n > 0 && <figure className="mnc-shots">
          <div className="mnc-shot">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgs[shot]} alt={`${L(lang, open.title)} — ${u(lang, 'visaImage')} ${shot + 1}/${n}`} />
            {n > 1 && <>
              <button type="button" className="mnc-shot-nav is-prev" onClick={() => go(-1)} aria-label={u(lang, 'visaPrev')}>‹</button>
              <button type="button" className="mnc-shot-nav is-next" onClick={() => go(1)} aria-label={u(lang, 'visaNext')}>›</button>
            </>}
          </div>
          <figcaption className="mnc-shot-bar">
            {n > 1 && <span>{shot + 1} / {n}</span>}
            <a href={imgs[shot]} target="_blank" rel="noopener noreferrer">{u(lang, 'visaFull')} ↗</a>
          </figcaption>
          {n > 1 && <div className="mnc-shot-thumbs">{imgs.map((x, k) => <button key={`${k}-${x}`} type="button" className={k === shot ? 'is-active' : ''} onClick={() => setShot(k)} aria-label={`${u(lang, 'visaImage')} ${k + 1}`} aria-current={k === shot || undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x} alt="" />
          </button>)}</div>}
        </figure>}
        {docs.length > 0 && <><h4>{u(lang, 'visaDocs')}</h4><ul className="mnc-visa-list">{docs.map((d, k) => <li key={k}>{d}</li>)}</ul></>}
        {extra && <p className="mnc-dialog-extra">{extra}</p>}
        {notes.length > 0 && <><h4>{u(lang, 'visaNotes')}</h4><ul className="mnc-visa-list is-notes">{notes.map((d, k) => <li key={k}>{d}</li>)}</ul></>}
        <dl className="mnc-dialog-meta">
          {open.date && <div><dt>{u(lang, 'visaUpdated')}</dt><dd>{open.date}</dd></div>}
          {open.doc && <div><dt>{u(lang, 'visaSource')}</dt><dd><a href={open.doc} target={open.doc.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{open.doc.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a></dd></div>}
          {phone && <div><dt>{u(lang, 'phone')}</dt><dd><a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a></dd></div>}
        </dl>
        <p className="mnc-dialog-note">{u(lang, 'visaCheck')}</p>
        <div className="mnc-dialog-actions">
          {consult.startsWith('#') ? <a className="mnc-btn gold" href={consult} onClick={close}>{u(lang, 'visaConsult')}{ARROW}</a> : <Link className="mnc-btn gold" href={consult}>{u(lang, 'visaConsult')}{ARROW}</Link>}
        </div>
      </div>}
    </dialog>
  </Block>;
}

/**
 * Company name in the hero. With a logo that loads: logo left, name right on one row, the name shrunk (down to a floor)
 * so it fits on one line on wider screens and the logo sized to the text. Without a logo (empty or broken URL) the
 * name keeps the large heading style and may wrap.
 */
function HeroTitle({ name, logo, hero }: { name: string; logo: string; hero: HeroStyle }) {
  const [broken, setBroken] = useState('');
  const row = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const withLogo = !!logo && broken !== logo;
  // An image that failed before hydration fires no onError; check it once mounted.
  useEffect(() => { const el = img.current; if (el && el.complete && el.naturalWidth === 0) setBroken(logo); }, [logo]);
  useEffect(() => {
    const el = row.current;
    if (!el || !withLogo) return;
    const h1 = el.querySelector('h1');
    if (!h1) return;
    const fit = () => {
      el.style.fontSize = '';
      h1.style.fontSize = '';
      el.classList.remove('is-wrapped');
      if (window.innerWidth <= 640) return; // phones: CSS size, wrapping allowed
      const over = () => h1.scrollWidth > h1.clientWidth + 1;
      const floor = 28;
      // 1) Logo and name together, measured at the name's original place (the admin offset must not resize the logo).
      h1.style.marginLeft = '0px';
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (over() && size > floor) { size -= 1; el.style.fontSize = `${size}px`; }
      h1.style.marginLeft = '';
      // 2) If the offset leaves the name too little room, only the name gets smaller.
      let own = size;
      while (over() && own > floor) { own -= 1; h1.style.fontSize = `${own}px`; }
      if (over()) el.classList.add('is-wrapped');
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el.parentElement || el);
    void document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [withLogo, name, hero.titleSize, hero.logoSize, hero.gap, hero.offsetX]);
  // Admin overrides (Admin → Компаниуд → Hero): CSS variables, capped on small screens in company.css.
  const vars: Record<string, string> = {};
  if (hero.titleSize) vars['--mnc-title-size'] = `${hero.titleSize}px`;
  if (hero.logoSize) vars['--mnc-logo-size'] = `${hero.logoSize}px`;
  if (hero.gap) vars['--mnc-gap'] = `${hero.gap}px`;
  if (hero.offsetX) vars['--mnc-offset'] = `${hero.offsetX}px`;
  const cls = ['mnc-title-row', withLogo && 'has-logo', hero.titleSize && 'has-size', hero.logoSize && 'has-logo-size'].filter(Boolean).join(' ');
  return <div ref={row} className={cls} style={vars as CSSProperties}>
    {withLogo && /* eslint-disable-next-line @next/next/no-img-element */ <img ref={img} className="mnc-logo" src={logo} alt={`${name} logo`} onError={() => setBroken(logo)} />}
    <h1 id="mnc-title">{name}</h1>
  </div>;
}

/** Latest saved CMS record for a company (MN row on /services), read with the code defaults as fallback. */
export function useCompany(id: CompanyId): Company {
  const cms = useCmsData();
  const raw = useMemo(() => {
    const rows = (cms.mn || []).filter(r => r.route === COMPANY_ROUTE && r.kind === 'text' && r.source === COMPANY + id);
    return rows.sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))[0]?.value;
  }, [cms, id]);
  return useMemo(() => readCompany(id, raw), [id, raw]);
}

export type CompanyAction = { href: string; label: string; ghost?: boolean; onClick?: () => void };

/**
 * The BALIDA-style company presentation: hero (breadcrumb, gold kicker, serif name, intro, navy button, rounded image)
 * followed by the company's visible sections in their saved order. Used by the detail pages and the Business Areas
 * overview, so both always look the same. Render it inside an element with class "mnc".
 */
export function CompanyView({ c, lang, actions, crumbCurrent, newsCompany }: { c: Company; lang: Lang; actions?: CompanyAction[]; crumbCurrent?: boolean; /** Detail pages: which company's news the “news” section lists. */ newsCompany?: NewsCompany }) {
  const crumbX = useLayoutOffset('breadcrumb').x; // shared CMS breadcrumb offset, same as the inner pages
  const toursOn = c.sections.some(s => s.id === 'tours' && s.visible);
  const tours = useCurrentTours(toursOn);
  // Official-status line (Admin → Компаниуд → Hero): only when switched on and filled in for this language.
  const status = c.status.on ? L(lang, c.status.text).trim() : '';
  const sectionView = (s: Section): ReactNode => {
    const list = s.id in c.items ? shown(c.items[s.id as keyof Company['items']]) : [];
    switch (s.id) {
      case 'about': {
        const v = c.venue, address = L(lang, v.address), hours = L(lang, v.hours);
        const hasLocation = !!(address || v.mapUrl);
        // Venue cards show only when their venue value is filled in; admins can retitle, hide and reorder all cards.
        const facts = shown(c.facts).filter(f => f.id === 'venue-capacity' ? !!v.capacity : f.id === 'venue-hours' ? !!hours : f.id === 'venue-location' ? hasLocation : true);
        const notice = L(lang, c.notice);
        // MN_COMPANY_ABOUT_SPLIT_V1: with a picture on the right, the fact cards sit under the text on the left.
        const factCards = facts.length > 0 && <dl className={`mnc-facts${facts.filter(f => f.id !== 'venue-location').length === 4 ? ' is-four' : ''}`}>
          {facts.map(f => {
            if (f.id === 'venue-capacity') return <div key={f.id}><dt>{L(lang, f.title) || u(lang, 'capacityFact')}</dt><dd>{v.capacity} {u(lang, 'people')}</dd></div>;
            if (f.id === 'venue-hours') return <div key={f.id}><dt>{L(lang, f.title) || u(lang, 'hoursFact')}</dt><dd>{hours}</dd></div>;
            if (f.id === 'venue-location') return <div key={f.id} className="is-wide mnc-fact-location"><dt>{L(lang, f.title) || u(lang, 'location')}</dt><dd>
              {address && <span>{address}</span>}
              {v.mapUrl && <a className="mnc-btn small mnc-map-btn" href={v.mapUrl} target="_blank" rel="noopener noreferrer"><CIcon name="map" size={16} />{u(lang, 'viewMap')}</a>}
            </dd></div>;
            return <div key={f.id}><dt>{L(lang, f.title)}</dt><dd>{L(lang, f.text)}</dd></div>;
          })}
        </dl>;
        return <section key={s.id} className="mnc-section" data-mnc-section="about" aria-labelledby="mnc-about">
          <div className={`mnc-wrap mnc-about${c.aboutImage ? '' : ' no-image'}`}>
            <div>
              <Head lang={lang} s={s} id="mnc-about" />
              {status && <p className="mnc-lead mnc-status-lead">{status}</p>}
              {paragraphs(L(lang, c.aboutText)).map((p, k) => <p key={k} className="mnc-lead">{p}</p>)}
              {list.length > 0 && <ul className="mnc-points">{list.map(i => <li key={i.id}><span aria-hidden="true"><CIcon name="check" size={15} /></span>{L(lang, i.title)}</li>)}</ul>}
              {notice && <p className="mnc-notice" role="note">{notice}</p>}
              {c.aboutImage && factCards}
            </div>
            <div className="mnc-about-side">
              {c.aboutImage && <figure className="mnc-about-media">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.aboutImage} alt="" loading="lazy" /></figure>}
              {!c.aboutImage && factCards}
            </div>
          </div>
        </section>;
      }
      case 'venue': {
        const v = c.venue;
        const rows: [IconName, string, string][] = [
          ['star', u(lang, 'privateCap'), v.privateCapacity ? `${v.privateCapacity} ${u(lang, 'people')}` : ''],
          ['food', u(lang, 'seating'), L(lang, v.seating)],
          ['chat', u(lang, 'phone'), v.phone],
          ['doc', u(lang, 'reservation'), v.reservation],
        ];
        // Capacity, opening hours and location are shown with the facts in the about section.
        const filled = rows.filter(r => r[2]); // unknown facts stay hidden until an admin enters them
        if (!filled.length) return null;
        return <Block key={s.id} s={s} lang={lang}><dl className="mnc-venue">{filled.map(([icon, label, value]) => <div key={label}><span className="mnc-ic"><CIcon name={icon} /></span><dt>{label}</dt><dd>{label === u(lang, 'phone') ? <a href={`tel:${value.replace(/[^\d+]/g, '')}`}>{value}</a> : value}</dd></div>)}</dl></Block>;
      }
      case 'services': case 'extras':
        if (!list.length) return null;
        return <Block key={s.id} s={s} lang={lang} tone={s.id === 'services' ? 'soft' : undefined}><div className="mnc-cards" data-n={Math.min(list.length, 9)}>{list.map(i => <article key={i.id} className={`mnc-card${i.image ? ' has-image' : ''}`}>
          {i.image ? <div className="mnc-card-media">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={i.image} alt="" loading="lazy" /></div> : <span className="mnc-ic"><CIcon name={i.icon || 'check'} /></span>}
          <div className="mnc-card-body"><h3>{L(lang, i.title)}</h3>{L(lang, i.text) && <p>{L(lang, i.text)}</p>}</div>
        </article>)}</div></Block>;
      case 'categories':
        if (!list.length) return null;
        return <Block key={s.id} s={s} lang={lang} tone="soft"><div className="mnc-cats" data-n={Math.min(list.length, 9)}>{list.map(i => <article key={i.id} className={`mnc-cat${i.active ? ' is-active' : ''}${i.image ? ' has-image' : ''}`}>
          {i.image && <div className="mnc-cat-media">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={i.image} alt="" loading="lazy" /></div>}
          <div className="mnc-cat-body">{!i.image && <span className="mnc-ic"><CIcon name={i.icon || 'map'} /></span>}<h3>{L(lang, i.title)}</h3>{L(lang, i.text) && <p>{L(lang, i.text)}</p>}{i.active && <span className="mnc-badge">{u(lang, 'available')}</span>}</div>
        </article>)}</div></Block>;
      case 'tours':
        return <Block key={s.id} s={s} lang={lang}>
          {tours === null ? <div className="mnc-tours is-loading" aria-hidden="true"><span /><span /><span /></div>
            : tours.length ? <div className="mnc-tours" data-n={Math.min(tours.length, 9)}>{tours.map(t => <article key={String(t.id)} className="mnc-tour">
              <div className="mnc-tour-media">{t.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={t.image} alt="" loading="lazy" />}</div>
              <div className="mnc-tour-body">
                <h3>{t[lang] || t.mn}</h3>
                <dl>
                  {t.date && <div><dt>{u(lang, 'date')}</dt><dd>{tourMeta(t.date, lang)}</dd></div>}
                  {t.duration && <div><dt>{u(lang, 'duration')}</dt><dd>{tourMeta(t.duration, lang)}</dd></div>}
                  {t.route && <div><dt>{u(lang, 'route')}</dt><dd>{tourMeta(t.route, lang)}</dd></div>}
                  {t.price && <div><dt>{u(lang, 'price')}</dt><dd>{t.price}{/^[\d,.\s]+$/.test(t.price) ? '₮' : ''}</dd></div>}
                </dl>
                <Link className="mnc-btn small" href="/tours#programmes">{u(lang, 'more')}{ARROW}</Link>
              </div>
            </article>)}</div>
            : <p className="mnc-empty">{u(lang, 'noTours')} <Link href="/tours">{u(lang, 'allTours')} →</Link></p>}
        </Block>;
      case 'process':
        if (!list.length) return null;
        return <Block key={s.id} s={s} lang={lang}><ol className="mnc-steps">{list.map((i, n) => <li key={i.id}>
          <span className="mnc-step-ic"><CIcon name={i.icon || 'check'} /><b>{n + 1}</b></span>
          <h3>{L(lang, i.title)}</h3>{L(lang, i.text) && <p>{L(lang, i.text)}</p>}
        </li>)}</ol></Block>;
      case 'timeline':
        if (!list.length) return null;
        return <Block key={s.id} s={s} lang={lang} tone="soft"><ol className="mnc-timeline">{list.map(i => <li key={i.id} className={i.image ? 'has-image' : ''}>
          <span className="mnc-dot" aria-hidden="true" />
          <article>
            <div className="mnc-tl-meta">{i.date && <time>{i.date}</time>}{L(lang, i.tag) && <span>{L(lang, i.tag)}</span>}</div>
            <h3>{L(lang, i.title)}</h3>
            {L(lang, i.text) && <p>{L(lang, i.text)}</p>}
            {i.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={i.image} alt="" loading="lazy" />}
            {i.doc && <a className="mnc-doc" href={i.doc} target={i.doc.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"><CIcon name="doc" size={16} />{u(lang, 'doc')}</a>}
          </article>
        </li>)}</ol></Block>;
      case 'gallery': {
        const photos = list.filter(i => i.image); // authentic photos only: an empty gallery is not shown
        if (!photos.length) return null;
        return <Block key={s.id} s={s} lang={lang}><div className="mnc-gallery">{photos.map(i => <figure key={i.id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src={i.image} alt={L(lang, i.title)} loading="lazy" />
          {(L(lang, i.title) || L(lang, i.tag)) && <figcaption>{L(lang, i.tag) && <span>{L(lang, i.tag)}</span>}{L(lang, i.title)}</figcaption>}
        </figure>)}</div></Block>;
      }
      case 'visa':
        if (!list.length) return null;
        return <VisaCards key={s.id} s={s} lang={lang} c={c} list={list} />;
      case 'news':
        return newsCompany ? <CompanyNews key={s.id} s={s} lang={lang} company={newsCompany} /> : null;
      case 'faq':
        if (!list.length) return null;
        return <Block key={s.id} s={s} lang={lang} tone="soft"><div className="mnc-faq">{list.map(i => <details key={i.id}><summary>{L(lang, i.title)}</summary><p>{L(lang, i.text)}</p></details>)}</div></Block>;
      case 'contact': {
        // Only this company's own contacts and social links. The group's phone, e-mail and Facebook are in the
        // footer on every page, so they are not repeated here (nor shown as if they belonged to this company).
        const own = c.social;
        const { phone, email, facebook, instagram } = own;
        return <section key={s.id} className="mnc-section mnc-contact" data-mnc-section="contact" aria-labelledby="mnc-contact">
          {/* MN_COMPANY_CONTACT_CARDS_V2: heading + inquiry button in one box; each contact is its own card below the box */}
          <div className="mnc-wrap">
            <div className="mnc-contact-inner mnc-contact-top">
              <div><h2 id="mnc-contact">{L(lang, s.title)}</h2><p>{L(lang, s.intro) || u(lang, 'contactLead')}</p></div>
              {own.inquiry && <Link className="mnc-btn gold" href={own.inquiry}>{u(lang, 'inquiry')}{ARROW}</Link>}
            </div>
            {(phone || email || facebook || instagram) && <div className="mnc-contact-cards">
              {phone && <a className="mnc-contact-card" href={`tel:${phone.replace(/[^\d+]/g, '')}`}><span className="mnc-contact-ic"><FooterIcon kind="phone" /></span><span><b>{u(lang, 'phone')}</b>{phone}</span></a>}
              {email && <a className="mnc-contact-card" href={`mailto:${email}`}><span className="mnc-contact-ic"><FooterIcon kind="mail" /></span><span><b>{u(lang, 'email')}</b>{email}</span></a>}
              {facebook && <a className="mnc-contact-card" href={facebook} target="_blank" rel="noopener noreferrer"><span className="mnc-contact-ic">{FB}</span><span><b>Facebook</b>{u(lang, 'openPage')}</span></a>}
              {instagram && <a className="mnc-contact-card" href={instagram} target="_blank" rel="noopener noreferrer"><span className="mnc-contact-ic">{IG}</span><span><b>Instagram</b>{u(lang, 'openPage')}</span></a>}
            </div>}
          </div>
        </section>;
      }
    }
  };

  return <>
      <section className="mnc-hero" aria-labelledby="mnc-title">
      <div className="mnc-wrap mnc-hero-inner">
        <div className="mnc-hero-text">
          <nav className="mnc-crumb" aria-label="Breadcrumb" data-mn-layout="breadcrumb" style={crumbX ? { '--mn-crumb-x': `${crumbX}px` } as CSSProperties : undefined}><Link href="/">{u(lang, 'home')}</Link><span aria-hidden="true">›</span><Link href="/services">{u(lang, 'business')}</Link><span aria-hidden="true">›</span><span aria-current={crumbCurrent ? 'page' : undefined}>{c.name}</span></nav>
          <p className="mnc-kicker">{L(lang, c.kicker)}</p>
          <HeroTitle name={c.name} logo={c.logo} hero={c.hero} />
          {status && <p className="mnc-status"><CIcon name="check" size={16} /><span>{status}</span></p>}
          <p className="mnc-intro">{L(lang, c.intro)}</p>
          <div className="mnc-hero-actions">
            {(actions || [{ href: '#mnc-contact', label: u(lang, 'contact') }]).map(a => a.href.startsWith('#')
              ? <a key={a.href} className={`mnc-btn${a.ghost ? ' is-ghost' : ''}`} href={a.href}>{a.label}{a.ghost ? null : ARROW}</a>
              : <Link key={a.href} className={`mnc-btn${a.ghost ? ' is-ghost' : ''}`} href={a.href} onClick={a.onClick} scroll={false}>{a.label}{a.ghost ? null : ARROW}</Link>)}
          </div>
        </div>
        {c.heroImage && <figure className="mnc-hero-media">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.heroImage} alt={L(lang, c.heroAlt)} fetchPriority="high" /></figure>}
      </div>
    </section>
    {c.sections.filter(s => s.visible).map(sectionView)}
  </>;
}

/** Company pages that list their own news (OGCT has no news section). */
const NEWS_OF: Partial<Record<CompanyId, NewsCompany>> = { balida: 'balida', ezvisa: 'ezvisa', gmt: 'gmt' };

/** The BALIDA menu opens over this page; remember that so closing it can go straight back. */
const markMenuFromBalida = () => { try { sessionStorage.setItem(BALIDA_MENU_BACK_KEY, '1'); } catch { /* storage blocked */ } };

export default function CompanyDetail({ id }: { id: CompanyId }) {
  const [lang, setLang] = useLang();
  const cms = useCmsData();
  const c = useCompany(id);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const others = COMPANY_IDS.filter(x => x !== id);
  return <Shell lang={lang} setLang={setLang} active={2}>
    <main className="mnc" data-company={id}>
      {/* BALIDA: “Меню үзэх” opens the picture-book menu (/services/balida/menu) over this page. */}
      <CompanyView c={c} lang={lang} newsCompany={NEWS_OF[id]} actions={id === 'balida' ? [{ href: BALIDA_MENU_PATH, label: u(lang, 'viewMenu'), onClick: markMenuFromBalida }, { href: '#mnc-contact', label: u(lang, 'contact'), ghost: true }] : undefined} />
      <nav className="mnc-section mnc-others" aria-label={u(lang, 'others')}>
        <div className="mnc-wrap"><p>{u(lang, 'others')}</p><div>{others.map(o => <Link key={o} href={companyPath(o)}>{readCompany(o, (cms.mn || []).filter(r => r.route === COMPANY_ROUTE && r.source === COMPANY + o).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))[0]?.value).name}{ARROW}</Link>)}</div></div>
      </nav>
    </main>
  </Shell>;
}
