'use client';
// /history timeline, read from the CMS history record (lib/history-content) with the code defaults as fallback.
// Entries with the same period next to each other share one year block; a block's first photo sits on its left.
// Each entry shows its period, title, optional organisation / company tags and optional description inline
// (no detail links). A featured entry's whole row gets a soft highlighted background.
import { useMemo } from 'react';
import { useCmsData } from './MnCmsRender';
import type { Lang } from './site';
import { HISTORY, HISTORY_ROUTE, HISTORY_UNIT_LABEL, readHistory, type HistoryEntry, type HTri } from '../lib/history-content';
import './history-timeline.css';

const L = (lang: Lang, v: HTri) => (v[lang] || v.mn || '').trim();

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
  // Published entries with a valid period; consecutive entries with the same period share one year block.
  const groups = useMemo(() => {
    const out: Group[] = [];
    for (const e of data.entries) {
      if (!e.published || !e.period || !L(lang, e.title)) continue;
      const last = out[out.length - 1];
      if (last && last.period === e.period) last.entries.push(e); else out.push({ period: e.period, entries: [e] });
    }
    return out;
  }, [data, lang]);
  const withMedia = groups.some(g => g.entries.some(e => e.images.length > 0));

  return <ol className={`mnh-tl${withMedia ? ' with-media' : ''}`} lang={lang} data-cms-ignore>
    {groups.map(g => {
      const photo = g.entries.find(e => e.images.length)?.images[0];
      return <li className={`mnh-group${g.entries.some(e => e.featured) ? ' is-featured' : ''}`} key={`${g.period}-${g.entries[0].id}`}>
        {withMedia && <div className="mnh-media">{photo && <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" loading="lazy" />
        </>}</div>}
        {/* Korean pages write periods as on the company sheet: 2007~2012, 2016~ */}
        <div className="mnh-year"><span>{lang === 'ko' ? g.period.replace(/–/g, '~') : g.period}</span></div>
        <div className="mnh-events">{g.entries.map(e => {
          const summary = L(lang, e.summary), detail = L(lang, e.detail), org = L(lang, e.org);
          return <article key={e.id} className="mnh-card">
            <h3>{L(lang, e.title)}</h3>
            {(org || e.unit) && <span className="mnh-tags">{org && <span>{org}</span>}{e.unit && <span>{L(lang, HISTORY_UNIT_LABEL[e.unit])}</span>}</span>}
            {summary && <p>{summary}</p>}
            {detail && <p className="mnh-detail">{detail}</p>}
          </article>;
        })}</div>
      </li>;
    })}
  </ol>;
}
