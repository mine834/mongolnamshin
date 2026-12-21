'use client';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { api, fmtDate, useGithubFile, type ApiResult } from '../api';
import { useAdmin } from '../AdminShell';
import { describeSource } from '../cms';
import { Notice, Spinner, Icon } from '../ui';
import { PAGES } from '../../../../lib/cms-shared';

type Summary = { drafts: { scope: string; count: number; updated_at: string }[]; versions: { id: string; scope: string; at: string; label: string; count: number }[] };
type Tour = { id: number; published?: boolean };
type News = { id: string; published: boolean };

const scopeLabel = (scope: string) => {
  if (scope.startsWith('page:')) return `Хуудас ${PAGES.find(p => p.path === scope.slice(5))?.label || scope.slice(5)}`;
  if (scope === 'site:navigation') return 'Толгой цэс';
  if (scope === 'site:design') return 'Дизайны тохиргоо';
  if (scope === 'site:settings') return 'Сайтын тохиргоо · Footer';
  if (scope === 'tours:itinerary') return 'Аяллын өдрийн хөтөлбөр';
  return describeSource(scope);
};
const scopeHref = (scope: string) => scope.startsWith('page:') ? `/admin/pages?path=${encodeURIComponent(scope.slice(5))}` : scope === 'site:navigation' ? '/admin/navigation' : scope === 'site:design' ? '/admin/design' : scope === 'tours:itinerary' ? '/admin/tours' : '/admin/settings';

export default function Dashboard() {
  const { session } = useAdmin();
  const tours = useGithubFile<Tour>('data/tours.json');
  const news = useGithubFile<News>('data/news.json');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [media, setMedia] = useState<number | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api<ApiResult & Summary>('/api/cms-admin/versions').then(d => setSummary({ drafts: d.drafts || [], versions: d.versions || [] })).catch(e => setError(e instanceof Error ? e.message : 'Уншиж чадсангүй.'));
    api<ApiResult & { files: unknown[] }>('/api/cms-admin/media').then(d => setMedia(d.files.length)).catch(() => setMedia(-1));
  }, []);
  const tourPublished = tours.items?.filter(t => t.published === true || (t.published === undefined && t.id === 2)).length;
  const newsPublished = news.items?.filter(n => n.published).length;
  const tile = (tone: string, icon: ReactNode, label: string, value: number | null | undefined, sub: string, href: string) => <Link href={href} className={`mna-tile ${tone}`}>
    <span className="mna-tile-ic" aria-hidden="true">{icon}</span>
    <span><strong>{value === undefined || value === null ? '…' : value < 0 ? '—' : value}</strong><small>{label}</small><em>{sub}</em></span></Link>;
  const [hour, setHour] = useState<number | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- client clock only
  useEffect(() => { setHour(new Date().getHours()); }, []);
  const greeting = hour === null ? 'Сайн байна уу' : hour < 12 ? 'Өглөөний мэнд' : hour < 18 ? 'Өдрийн мэнд' : 'Оройн мэнд';

  return <div className="mna-stack">
    <section className="mna-hello">
      <div>
        <h1>{greeting}!</h1>
        <p>Монгол Намшингийн сайтын агуулгыг эндээс удирдана. Хуудас, мэдээ, аяллаа шинэчлээд “Нийтлэх” дарахад сайтад шууд гарна.</p>
        <div className="mna-actions">
          <Link className="mna-btn primary" href="/admin/pages">{Icon.pages}Хуудас засах</Link>
          <Link className="mna-btn" href="/admin/news">{Icon.plus}Мэдээ нэмэх</Link>
          <a className="mna-btn" href="/" target="_blank" rel="noreferrer">{Icon.external}Сайтыг нээх</a>
        </div>
      </div>
      <svg className="mna-hello-art" viewBox="0 0 230 150" fill="none" aria-hidden="true">
        <circle cx="196" cy="28" r="18" fill="#38ad90" opacity=".18" />
        <circle cx="26" cy="122" r="12" fill="#22398a" opacity=".12" />
        <rect x="34" y="18" width="164" height="112" rx="14" fill="#fff" stroke="#d5dcef" />
        <rect x="34" y="18" width="164" height="22" rx="14" fill="#22398a" />
        <rect x="34" y="30" width="164" height="10" fill="#22398a" />
        <circle cx="48" cy="29" r="3" fill="#fff" opacity=".7" /><circle cx="58" cy="29" r="3" fill="#fff" opacity=".5" /><circle cx="68" cy="29" r="3" fill="#fff" opacity=".35" />
        <rect x="48" y="52" width="62" height="44" rx="8" fill="#e3f4ee" />
        <path d="m54 88 14-16 10 10 8-7 18 13z" fill="#38ad90" opacity=".75" /><circle cx="96" cy="64" r="5" fill="#38ad90" opacity=".6" />
        <rect x="122" y="54" width="62" height="7" rx="3.5" fill="#22398a" opacity=".85" />
        <rect x="122" y="68" width="50" height="5" rx="2.5" fill="#c9d2ea" /><rect x="122" y="79" width="56" height="5" rx="2.5" fill="#c9d2ea" /><rect x="122" y="90" width="38" height="5" rx="2.5" fill="#c9d2ea" />
        <rect x="48" y="106" width="44" height="12" rx="6" fill="#38ad90" />
        <rect x="160" y="96" width="52" height="40" rx="10" fill="#fff" stroke="#d5dcef" />
        <path d="m174 116 6 6 14-14" stroke="#38ad90" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </section>
    {(!session.configured.supabase || !session.configured.github) && <Notice kind="warn">{!session.configured.supabase && 'Supabase тохиргоо дутуу байна — хуудас, зураг засах боломжгүй. '}{!session.configured.github && 'GitHub токен тохируулаагүй — аялал, мэдээ хадгалах боломжгүй.'}</Notice>}
    {error && <Notice kind="bad">{error}</Notice>}
    <p className="mna-section-label">Тойм</p>
    <div className="mna-tiles">
      {tile('t1', Icon.tours, 'Аялал, хөтөлбөр', tours.items?.length, tours.error ? tours.error : `${tourPublished ?? '…'} нийтлэгдсэн`, '/admin/tours')}
      {tile('t2', Icon.news, 'Мэдээ', news.items?.length, news.error ? news.error : `${newsPublished ?? '…'} нийтлэгдсэн`, '/admin/news')}
      {tile('t3', Icon.media, 'Зургийн сан', media, 'Нийт зураг', '/admin/media')}
      {tile('t4', Icon.history, 'Нийтлээгүй ноорог', summary ? summary.drafts.reduce((a, d) => a + d.count, 0) : null, summary ? `${summary.drafts.length} хэсэгт` : 'Ачааллаж байна', '/admin/pages')}
    </div>
    <div className="mna-grid mna-grid-2">
      <section className="mna-card">
        <div className="mna-card-head"><h2>Нийтлээгүй ноорог</h2></div>
        {!summary ? <div className="mna-card-pad"><Spinner label="Ачааллаж байна…" /></div> : !summary.drafts.length ? <p className="mna-empty">Нийтлээгүй ноорог алга. Бүх өөрчлөлт нийтлэгдсэн.</p> :
          <div className="mna-list">{summary.drafts.map(d => <Link key={d.scope} href={scopeHref(d.scope)} className="mna-list-item" style={{ color: 'inherit', textDecoration: 'none' }}>
            <div className="grow"><strong>{scopeLabel(d.scope)}</strong><small>{fmtDate(d.updated_at)}</small></div><span className="mna-pill warn">{d.count} өөрчлөлт</span></Link>)}</div>}
      </section>
      <section className="mna-card">
        <div className="mna-card-head"><h2>Сүүлийн нийтлэлтүүд</h2><Link href="/admin/settings#history" className="mna-small">Бүх түүх →</Link></div>
        {!summary ? <div className="mna-card-pad"><Spinner label="Ачааллаж байна…" /></div> : !summary.versions.length ? <p className="mna-empty">Энэ самбараас нийтэлсэн түүх одоохондоо алга.</p> :
          <div className="mna-list">{summary.versions.slice(0, 8).map(v => <div key={v.id} className="mna-list-item">
            <div className="grow"><strong>{v.label}</strong><small>{scopeLabel(v.scope)} · {fmtDate(v.at)}</small></div><span className="mna-pill">{v.count}</span></div>)}</div>}
      </section>
    </div>
    <section className="mna-card">
      <div className="mna-card-head"><h2>Хуудсууд</h2></div>
      <div className="mna-pagecards">{PAGES.map(p => <Link key={p.path} href={`/admin/pages?path=${encodeURIComponent(p.path)}`} className="mna-pagecard">
        <span className="mna-pagecard-ic" aria-hidden="true">{Icon.pages}</span>
        <span style={{ minWidth: 0 }}><strong>{p.label}</strong><small>{p.path} · {p.sections.length} хэсэг</small></span></Link>)}</div>
    </section>
  </div>;
}
