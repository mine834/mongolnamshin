'use client';
// Admin → Хуудсууд → Түүхэн замнал → “Он цагийн хэлхээс”: the timeline entries (lib/history-content), one JSON record
// saved with the page's own draft / publish bar. The site and the preview read it through components/HistoryTimeline.
import { useState } from 'react';
import type { CmsDraft } from './cms';
import { Field, Icon, Notice } from './ui';
import { ImagesField, TriField, move } from './screens/Companies';
import {
  HISTORY, HISTORY_DEFAULT, HISTORY_ROUTE, HISTORY_UNITS, HISTORY_UNIT_LABEL, MAX_HISTORY_ENTRIES, PERIOD_RE, readHistory,
  type HistoryData, type HistoryEntry, type HLang,
} from '../../../lib/history-content';

const ref = { route: HISTORY_ROUTE, lang: 'mn', kind: 'text', source: HISTORY } as const;
const emptyTri = () => ({ mn: '', en: '', ko: '' });
const newEntry = (): HistoryEntry => ({ id: `h${Date.now().toString(36)}`, published: false, featured: false, period: '', title: emptyTri(), summary: emptyTri(), detail: emptyTri(), images: [], org: emptyTri(), unit: '' });

export function HistoryEditor({ draft, lang }: { draft: CmsDraft; lang: HLang }) {
  // Raw form values while typing (a half-typed period is kept); reset when the draft reloads.
  const [form, setForm] = useState<HistoryData | null>(null);
  const [formRows, setFormRows] = useState(draft.rows);
  if (formRows !== draft.rows) { setFormRows(draft.rows); setForm(null); }
  const [open, setOpen] = useState<string | null>(null);
  const data = form ?? readHistory(draft.value(ref));
  const update = (next: HistoryData) => {
    setForm(next);
    draft.set(ref, JSON.stringify(next) === JSON.stringify(HISTORY_DEFAULT) && !draft.isPublished(ref) ? null : JSON.stringify(next));
  };
  const entries = data.entries;
  const setEntries = (list: HistoryEntry[]) => update({ ...data, entries: list });
  const set = (i: number, patch: Partial<HistoryEntry>) => setEntries(entries.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const band = data.band;
  const shown = entries.filter(e => e.published).length;

  return <div className="mna-stack" style={{ gap: 10 }}>
    <h3>Түүхэн замнал ({entries.length} бичлэг · {shown} нийтэлсэн)</h3>
    <Notice kind="warn">Зөвхөн баталгаатай мэдээлэл оруулна: төсөв, ажилтны тоо, гэрээний статус, үр дүнг эх сурвалжгүйгээр бичихгүй. Ижил онтой зэрэгцээ бичлэгүүд сайт дээр нэг жилийн блокт харагдана; дарааллыг сумаар солино.</Notice>

    <div className="mna-card mna-stack" style={{ padding: 12, gap: 8 }}>
      <label className="mna-row mna-small" style={{ fontWeight: 600 }}><input type="checkbox" checked={band.on} onChange={e => update({ ...data, band: { ...band, on: e.target.checked } })} />Онцлох үеийг тусад нь тодруулах</label>
      {band.on && <>
        <div className="mna-grid mna-grid-2">
          <Field label="Эхлэх он"><input inputMode="numeric" value={band.from} onChange={e => update({ ...data, band: { ...band, from: Number(e.target.value.replace(/\D/g, '').slice(0, 4)) || 0 } })} /></Field>
          <Field label="Дуусах он"><input inputMode="numeric" value={band.to} onChange={e => update({ ...data, band: { ...band, to: Number(e.target.value.replace(/\D/g, '').slice(0, 4)) || 0 } })} /></Field>
        </div>
        <TriField label="Онцлох үеийн шошго" value={band.label} lang={lang} onChange={v => update({ ...data, band: { ...band, label: v } })} hint="Эхлэх он нь энэ хооронд байх жилийн блокууд зөөлөн өнгөтэй хэсэгт харагдана." />
      </>}
    </div>

    {entries.map((e, i) => {
      const isOpen = open === e.id;
      const title = e.title[lang] || e.title.mn || '(гарчиггүй)';
      const badPeriod = !!e.period && !PERIOD_RE.test(e.period.trim().replace(/\s*[-—]\s*/g, '–'));
      return <div key={e.id} className="mna-card" style={{ padding: 10, opacity: e.published ? 1 : .65 }}>
        <div className="mna-row" style={{ gap: 6, alignItems: 'center' }}>
          <button type="button" className="mna-linkbtn" style={{ flex: 1, textAlign: 'left', fontWeight: 600 }} onClick={() => setOpen(isOpen ? null : e.id)} aria-expanded={isOpen}>
            {i + 1}. {e.period || '—'} · {title}
            {!e.published && <span className="mna-pill warn" style={{ marginLeft: 6 }}>ноорог</span>}
            {e.featured && <span className="mna-pill ok" style={{ marginLeft: 6 }}>онцлох</span>}
            {(!e.period || badPeriod) && <span className="mna-pill bad" style={{ marginLeft: 6 }}>он дутуу</span>}
          </button>
          <button type="button" className="mna-btn small ghost" title="Дээш" disabled={i === 0} onClick={() => setEntries(move(entries, i, -1))}>{Icon.up}</button>
          <button type="button" className="mna-btn small ghost" title="Доош" disabled={i === entries.length - 1} onClick={() => setEntries(move(entries, i, 1))}>{Icon.down}</button>
          <button type="button" className="mna-btn small ghost" title="Устгах" onClick={() => { if (window.confirm(`“${title}”-г устгах уу? (Нийтлэхээс өмнө “Цуцлах”-аар буцаана.)`)) setEntries(entries.filter((_, k) => k !== i)); }}>{Icon.trash}</button>
        </div>
        {isOpen && <div className="mna-stack" style={{ gap: 10, marginTop: 10 }}>
          <div className="mna-row" style={{ gap: 16, flexWrap: 'wrap' }}>
            <label className="mna-row mna-small"><input type="checkbox" checked={e.published} onChange={x => set(i, { published: x.target.checked })} />Нийтлэх (сайт дээр харагдана)</label>
            <label className="mna-row mna-small"><input type="checkbox" checked={e.featured} onChange={x => set(i, { featured: x.target.checked })} />Онцлох (зөөлөн өнгөтэй)</label>
          </div>
          <Field label="Он эсвэл хугацаа" hint={badPeriod || !e.period ? 'Он-оор эхэлнэ: 2016, 2016–2024, 2016– . Буруу бол сайт дээр харагдахгүй.' : 'Жишээ: 2016, 2016–2024, 2016–'}><input value={e.period} maxLength={20} onChange={x => set(i, { period: x.target.value })} /></Field>
          <TriField label="Ажлын нэр" value={e.title} lang={lang} onChange={v => set(i, { title: v })} />
          <TriField label="Богино тайлбар (заавал биш)" value={e.summary} lang={lang} area onChange={v => set(i, { summary: v })} />
          <TriField label="Дэлгэрэнгүй тайлбар (заавал биш)" value={e.detail} lang={lang} area onChange={v => set(i, { detail: v })} hint="Карт дээр дарахад нээгдэх цонхонд харагдана." />
          <ImagesField label="Зургууд (бүх хэлэнд ижил)" value={e.images} onChange={v => set(i, { images: v })} hint="Эхний зураг жилийн блокийн зүүн талд, бүгд дэлгэрэнгүй цонхонд харагдана." />
          <TriField label="Холбогдох байгууллага (заавал биш)" value={e.org} lang={lang} onChange={v => set(i, { org: v })} />
          <Field label="Холбогдох компанийн нэгж"><select value={e.unit} onChange={x => set(i, { unit: x.target.value as HistoryEntry['unit'] })}>
            {HISTORY_UNITS.map(k => <option key={k || 'none'} value={k}>{k ? HISTORY_UNIT_LABEL[k].mn : '—'}</option>)}
          </select></Field>
        </div>}
      </div>;
    })}
    <div className="mna-row" style={{ gap: 8, flexWrap: 'wrap' }}>
      <button type="button" className="mna-btn small" disabled={entries.length >= MAX_HISTORY_ENTRIES} onClick={() => { const e = newEntry(); setEntries([...entries, e]); setOpen(e.id); }}>{Icon.plus}Бичлэг нэмэх</button>
      <button type="button" className="mna-btn small ghost" onClick={() => { if (window.confirm('Бүх бичлэгийг анхны 20 бичлэг рүү буцаах уу? (Нийтлэхээс өмнө “Цуцлах”-аар буцаана.)')) update(HISTORY_DEFAULT); }}>Анхны жагсаалт руу буцаах</button>
    </div>
  </div>;
}
