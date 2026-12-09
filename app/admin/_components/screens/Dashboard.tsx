'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, fmtDate, useGithubFile, type ApiResult } from '../api';
import { useAdmin } from '../AdminShell';
import { describeSource } from '../cms';
import { PageHead, Notice, Spinner, Icon } from '../ui';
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
  const stat = (label: string, value: number | null | undefined, sub: string, href: string) => <Link href={href} className="mna-card mna-stat" style={{ color: 'inherit', textDecoration: 'none' }}>
    <small>{label}</small><strong>{value === undefined || value === null ? '…' : value < 0 ? '—' : value}</strong><span>{sub}</span></Link>;

  return <div className="mna-stack">
    <PageHead title="Хяналтын самбар" description="Сайтын агуулга, ноорог, сүүлийн нийтлэлтүүдийн тойм.">
      <a className="mna-btn" href="/" target="_blank" rel="noreferrer">{Icon.external}Сайтыг нээх</a>
      <Link className="mna-btn primary" href="/admin/pages">{Icon.pages}Хуудас засах</Link>
    </PageHead>
    {(!session.configured.supabase || !session.configured.github) && <Notice kind="warn">{!session.configured.supabase && 'Supabase тохиргоо дутуу байна — хуудас, зураг засах боломжгүй. '}{!session.configured.github && 'GitHub токен тохируулаагүй — аялал, мэдээ хадгалах боломжгүй.'}</Notice>}
    {error && <Notice kind="bad">{error}</Notice>}
    <div className="mna-grid mna-grid-4">
      {stat('Аялал, хөтөлбөр', tours.items?.length, tours.error ? tours.error : `${tourPublished ?? '…'} нийтлэгдсэн`, '/admin/tours')}
      {stat('Мэдээ', news.items?.length, news.error ? news.error : `${newsPublished ?? '…'} нийтлэгдсэн`, '/admin/news')}
      {stat('Зургийн сан', media, 'Supabase Storage', '/admin/media')}
      {stat('Нийтлээгүй ноорог', summary ? summary.drafts.reduce((a, d) => a + d.count, 0) : null, summary ? `${summary.drafts.length} хэсэгт` : 'Ачааллаж байна', '/admin/pages')}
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
      <div className="mna-list">{PAGES.map(p => <Link key={p.path} href={`/admin/pages?path=${encodeURIComponent(p.path)}`} className="mna-list-item" style={{ color: 'inherit', textDecoration: 'none' }}>
        <div className="grow"><strong>{p.parent ? '↳ ' : ''}{p.label}</strong><small>{p.path} · {p.sections.length} хэсэг</small></div><span className="mna-small mna-muted">Засах →</span></Link>)}</div>
    </section>
  </div>;
}
