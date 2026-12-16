'use client';
// /history timeline, read from the CMS history record (lib/history-content) with the code defaults as fallback.
// Entries with the same period next to each other share one year block; a block's first photo sits on its left.
// A card with more than its title opens a detail dialog (period, title, description, photos, organisation, unit).
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCmsData } from './MnCmsRender';
import type { Lang } from './site';
import { companyPath } from '../lib/company-content';
import { HISTORY, HISTORY_ROUTE, HISTORY_UNIT_LABEL, periodStart, readHistory, type HistoryEntry, type HTri } from '../lib/history-content';
import './history-timeline.css';

const L = (lang: Lang, v: HTri) => (v[lang] || v.mn || '').trim();
const UI = {
  more: { mn: 'Дэлгэрэнгүй', en: 'Details', ko: '자세히' },
  close: { mn: 'Хаах', en: 'Close', ko: '닫기' },
  org: { mn: 'Холбогдох байгууллага', en: 'Organisation', ko: '관련 기관' },
  unit: { mn: 'Холбогдох нэгж', en: 'Company unit', ko: '관련 사업부' },
  prev: { mn: 'Өмнөх зураг', en: 'Previous image', ko: '이전 이미지' },
  next: { mn: 'Дараагийн зураг', en: 'Next image', ko: '다음 이미지' },
  full: { mn: 'Бүтэн хэмжээгээр үзэх', en: 'View full size', ko: '원본 크기로 보기' },
  image: { mn: 'зураг', en: 'image', ko: '이미지' },
} satisfies Record<string, HTri>;
const u = (lang: Lang, k: keyof typeof UI) => UI[k][lang];

const unitHref = (e: HistoryEntry) => (e.unit === 'group' ? '/about' : e.unit ? companyPath(e.unit) : '');
const hasMore = (e: HistoryEntry, lang: Lang) => !!(L(lang, e.summary) || L(lang, e.detail) || e.images.length || L(lang, e.org) || e.unit);

export function useHistoryData() {
  const cms = useCmsData();
  const raw = useMemo(() => {
    const rows = (cms.mn || []).filter(r => r.route === HISTORY_ROUTE && r.kind === 'text' && r.source === HISTORY);
    return rows.sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))[0]?.value;
  }, [cms]);
  return useMemo(() => readHistory(raw), [raw]);
}

type Group = { period: string; entries: HistoryEntry[] };

export default function HistoryTimeline({ lang }: { lang: Lang }) {
  const data = useHistoryData();
  const [open, setOpen] = useState<HistoryEntry | null>(null);
  const [shot, setShot] = useState(0);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (open && ref.current && !ref.current.open) ref.current.showModal(); }, [open]);
  const close = () => ref.current?.close();

  // Published entries with a valid period, consecutive same periods grouped, then runs inside the highlighted band.
  const segments = useMemo(() => {
    const groups: Group[] = [];
    for (const e of data.entries) {
      if (!e.published || !e.period || !L(lang, e.title)) continue;
      const last = groups[groups.length - 1];
      if (last && last.period === e.period) last.entries.push(e); else groups.push({ period: e.period, entries: [e] });
    }
    const { band } = data;
    const inBand = (g: Group) => band.on && periodStart(g.period) >= band.from && periodStart(g.period) <= band.to;
    const out: { band: boolean; groups: Group[] }[] = [];
    for (const g of groups) {
      const b = inBand(g), last = out[out.length - 1];
      if (last && last.band === b) last.groups.push(g); else out.push({ band: b, groups: [g] });
    }
    return out;
  }, [data, lang]);
  const withMedia = data.entries.some(e => e.published && e.images.length > 0);

  const group = (g: Group) => {
    const photo = g.entries.find(e => e.images.length)?.images[0];
    return <li className="mnh-group" key={`${g.period}-${g.entries[0].id}`}>
      {withMedia && <div className="mnh-media">{photo && <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" loading="lazy" />
      </>}</div>}
      <div className="mnh-year"><span>{g.period}</span></div>
      <div className="mnh-events">{g.entries.map(e => {
        const more = hasMore(e, lang), summary = L(lang, e.summary), org = L(lang, e.org);
        const body = <>
          <h3>{L(lang, e.title)}</h3>
          {summary && <p>{summary}</p>}
          {(org || e.unit) && <span className="mnh-tags">{org && <span>{org}</span>}{e.unit && <span>{L(lang, HISTORY_UNIT_LABEL[e.unit])}</span>}</span>}
          {more && <span className="mnh-more">{u(lang, 'more')} →</span>}
        </>;
        const cls = `mnh-card${e.featured ? ' is-featured' : ''}`;
        return more
          ? <button key={e.id} type="button" className={`${cls} is-link`} onClick={() => { setShot(0); setOpen(e); }} aria-haspopup="dialog">{body}</button>
          : <article key={e.id} className={cls}>{body}</article>;
      })}</div>
    </li>;
  };

  const imgs = open?.images || [];
  const n = imgs.length;
  const go = (d: number) => setShot(k => (k + d + n) % n);
  const detail = open ? L(lang, open.detail) : '';
  return <>
    <ol className={`mnh-tl${withMedia ? ' with-media' : ''}`} data-cms-ignore>
      {segments.map((s, i) => s.band
        ? <li key={`band-${i}`} className="mnh-band">
            <p className="mnh-band-label">{[L(lang, data.band.label), `${data.band.from}–${data.band.to}`].filter(Boolean).join(' · ')}</p>
            <ol>{s.groups.map(group)}</ol>
          </li>
        : s.groups.map(group))}
    </ol>
    <dialog ref={ref} className="mnh-dialog" aria-labelledby="mnh-dialog-title" onClose={() => setOpen(null)} onClick={e => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={e => { if (n > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); go(e.key === 'ArrowLeft' ? -1 : 1); } }}>
      {open && <div className="mnh-dialog-inner" data-cms-ignore>
        <div className="mnh-dialog-head">
          <div><span className="mnh-dialog-period">{open.period}</span><h3 id="mnh-dialog-title">{L(lang, open.title)}</h3></div>
          <button type="button" className="mnh-dialog-close" onClick={close} aria-label={u(lang, 'close')}>×</button>
        </div>
        {L(lang, open.summary) && <p className="mnh-dialog-summary">{L(lang, open.summary)}</p>}
        {n > 0 && <figure className="mnh-shots">
          <div className="mnh-shot">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgs[shot]} alt={`${L(lang, open.title)} — ${u(lang, 'image')} ${shot + 1}/${n}`} />
            {n > 1 && <>
              <button type="button" className="mnh-shot-nav is-prev" onClick={() => go(-1)} aria-label={u(lang, 'prev')}>‹</button>
              <button type="button" className="mnh-shot-nav is-next" onClick={() => go(1)} aria-label={u(lang, 'next')}>›</button>
            </>}
          </div>
          <figcaption className="mnh-shot-bar">{n > 1 && <span>{shot + 1} / {n}</span>}<a href={imgs[shot]} target="_blank" rel="noopener noreferrer">{u(lang, 'full')} ↗</a></figcaption>
          {n > 1 && <div className="mnh-shot-thumbs">{imgs.map((x, k) => <button key={`${k}-${x}`} type="button" className={k === shot ? 'is-active' : ''} onClick={() => setShot(k)} aria-label={`${u(lang, 'image')} ${k + 1}`} aria-current={k === shot || undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x} alt="" />
          </button>)}</div>}
        </figure>}
        {detail && <p className="mnh-dialog-detail">{detail}</p>}
        {(L(lang, open.org) || open.unit) && <dl className="mnh-dialog-meta">
          {L(lang, open.org) && <div><dt>{u(lang, 'org')}</dt><dd>{L(lang, open.org)}</dd></div>}
          {open.unit && <div><dt>{u(lang, 'unit')}</dt><dd><Link href={unitHref(open)}>{L(lang, HISTORY_UNIT_LABEL[open.unit])} →</Link></dd></div>}
        </dl>}
      </div>}
    </dialog>
  </>;
}
