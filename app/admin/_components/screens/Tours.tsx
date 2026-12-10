'use client';
import { useMemo, useRef, useState } from 'react';
import { ITINERARY, LANG_LABEL, isSafeImage, type Lang } from '../../../../lib/cms-shared';
import { useGithubFile } from '../api';
import { useAdmin, useDirty } from '../AdminShell';
import { HistoryDialog, PreviewFrame, useCmsDraft } from '../cms';
import { MediaPicker } from '../MediaPicker';
import { Field, Icon, LangTabs, Notice, PageHead, Spinner, Tabs, useConfirm } from '../ui';

type Tour = {
  id: number; cat: 'education' | 'travel'; date: string; duration: string; route: string;
  mn: string; en: string; ko: string; desc: [string, string, string]; source: string;
  image?: string; price?: string; itinerary?: string[]; tags?: string[]; published?: boolean;
};
const LANG_INDEX: Record<Lang, 0 | 1 | 2> = { mn: 0, en: 1, ko: 2 };
const CAT: Record<Tour['cat'], string> = { education: 'Боловсрол', travel: 'Аялал' };
/** Same rule as the public /tours page (legacy tour #2 was public before the flag existed). */
const isPublic = (t: Tour) => t.published === true || (t.published === undefined && t.id === 2);
const fresh = (id: number): Tour => ({ id, cat: 'travel', date: '', duration: '', route: '', mn: '', en: '', ko: '', desc: ['', '', ''], source: '', image: '', price: '', itinerary: [], tags: [], published: false });
const itinRef = (id: number, lang: Lang) => ({ route: '/tours' as const, lang, kind: 'text' as const, source: `${ITINERARY}${id}` });

function problems(list: Tour[]) {
  const out: string[] = [];
  const ids = new Set<number>();
  list.forEach((t, i) => {
    const n = `#${i + 1} ${t.mn || t.en || '(нэргүй)'}`;
    if (ids.has(t.id)) out.push(`${n}: ID давхардсан.`); ids.add(t.id);
    if (!t.mn.trim()) out.push(`${n}: Монгол нэр хоосон.`);
    if (isPublic(t) && (!t.en.trim() || !t.ko.trim())) out.push(`${n}: Нийтлэх аяллын EN/KO нэр хоосон (сайт MN нэрийг харуулна).`);
    if (t.image && !isSafeImage(t.image)) out.push(`${n}: Зургийн хаяг зөвшөөрөгдөөгүй.`);
  });
  return out;
}

export default function ToursAdmin() {
  const { notify, session } = useAdmin();
  const file = useGithubFile<Tour>('data/tours.json');
  const itin = useCmsDraft('tours:itinerary');
  const [items, setItems] = useState<Tour[] | null>(null);
  const [saved, setSaved] = useState('');
  const [selId, setSelId] = useState<number | null>(null);
  const [lang, setLang] = useState<Lang>('mn');
  const [view, setView] = useState<'edit' | 'preview'>('edit');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [picker, setPicker] = useState(false);
  const [history, setHistory] = useState(false);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [status, setStatus] = useState<'' | 'saved'>('');
  const [saveError, setSaveError] = useState('');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const { ask, dialog } = useConfirm();

  const [source, setSource] = useState<Tour[] | null>(null);
  if (file.items !== source) { // a fresh load or a successful save replaces the editing buffer
    setSource(file.items);
    if (file.items) {
      const normalized = file.items.map(t => ({ ...t, desc: (Array.isArray(t.desc) ? [t.desc[0] || '', t.desc[1] || '', t.desc[2] || ''] : ['', '', '']) as Tour['desc'] }));
      setItems(normalized); setSaved(JSON.stringify(normalized));
      if (selId === null || !normalized.some(t => t.id === selId)) setSelId(normalized[0]?.id ?? null);
    }
  }
  const toursDirty = items !== null && JSON.stringify(items) !== saved;
  // Itinerary edits live in the CMS; they count as unsaved until "Хадгалах" publishes them.
  const dirty = toursDirty || itin.count > 0;
  useDirty('tours', toursDirty);
  const [lastDirty, setLastDirty] = useState(dirty);
  if (lastDirty !== dirty) { setLastDirty(dirty); if (dirty) setStatus(''); }

  const active = items?.find(t => t.id === selId) || null;
  const visible = useMemo(() => (items || []).filter(t => {
    if (filter === 'published' && !isPublic(t)) return false;
    if (filter === 'draft' && isPublic(t)) return false;
    const q = query.trim().toLowerCase();
    return !q || [t.mn, t.en, t.ko, t.route, t.date, ...(t.tags || [])].some(v => v?.toLowerCase().includes(q));
  }), [items, filter, query]);

  const update = (patch: Partial<Tour>) => setItems(list => list && list.map(t => t.id === selId ? { ...t, ...patch } : t));
  const issues = items ? problems(items) : [];

  function move(id: number, dir: -1 | 1) {
    setItems(list => {
      if (!list) return list;
      const i = list.findIndex(t => t.id === id); const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return list;
      const next = [...list]; [next[i], next[j]] = [next[j], next[i]]; return next;
    });
  }
  function add(copy?: Tour) {
    const id = Math.max(Date.now(), ...(items || []).map(t => t.id + 1));
    const t = copy ? { ...copy, id, mn: `${copy.mn} (хуулбар)`, published: false, tags: [...(copy.tags || [])], itinerary: [...(copy.itinerary || [])], desc: [...copy.desc] as Tour['desc'] } : fresh(id);
    setItems(list => [...(list || []), t]); setSelId(id); setView('edit');
  }
  async function remove() {
    if (!active) return;
    if (!await ask('Аяллыг устгах уу?', <>“{active.mn || 'нэргүй'}” аяллыг жагсаалтаас хасна. “Хадгалах” дарсны дараа сайтаас бүрмөсөн устна. Өдрийн хөтөлбөрийн бичлэг хадгалагдан үлдэнэ.</>, 'Устгах', true)) return;
    setItems(list => list && list.filter(t => t.id !== active.id)); setSelId(null);
  }
  /** Saves tour details (title, text, dates, price, image, category, tags, status, order) and the
   *  day-by-day itinerary together. Nothing is reported as saved before the server confirms it. */
  async function save() {
    if (!items || savingRef.current || !dirty) return;
    const blocking = issues.filter(i => !i.includes('сайт MN нэрийг'));
    if (blocking.length) { setSaveError(`Хадгалахын өмнө засна уу: ${blocking.join(' ')}`); return; }
    if (issues.length && !await ask('Анхааруулгатай хадгалах уу?', issues.join(' '), 'Хадгалах')) return;
    savingRef.current = true; setSaving(true); setSaveError(''); setStatus('');
    const parts: string[] = [];
    try {
      if (toursDirty) {
        const clean = items.map(t => ({ ...t, tags: (t.tags || []).map(x => x.trim()).filter(Boolean), itinerary: (t.itinerary || []).filter(x => x.trim()) }));
        try { await file.save(clean); parts.push('tours'); }
        catch (e) {
          const msg = e instanceof Error ? e.message : 'алдаа';
          const conflict = msg.includes('өөр газраас өөрчлөгдсөн');
          setSaveError(`${/чадсангүй/.test(msg) ? msg : `Хадгалж чадсангүй: ${msg}`}${conflict ? '' : ' Таны өөрчлөлт энд хадгалагдсан хэвээр байна.'}`); return;
        }
      }
      if (itin.count > 0) {
        const r = await itin.publish('Аяллын өдрийн хөтөлбөр', true);
        if (r !== true) {
          setSaveError(`${parts.length ? 'Аяллын мэдээлэл хадгалагдсан ч ' : ''}өдрийн хөтөлбөр хадгалагдсангүй: ${r} Хөтөлбөрийн өөрчлөлт энд хэвээр байна — дахин “Хадгалах” дарна уу.`);
          return;
        }
      }
      setStatus('saved');
      notify('ok', 'Амжилттай хадгаллаа.' + (parts.length ? ' Сайт 1–2 минутын дараа шинэчлэгдэнэ.' : ''));
    } finally { savingRef.current = false; setSaving(false); }
  }
  async function reload() {
    if (dirty && !await ask('Дахин ачаалах уу?', 'Хадгалаагүй өөрчлөлт устна.', 'Дахин ачаалах', true)) return;
    setSaveError(''); setStatus(''); setItems(null); await file.load();
  }

  // Day-by-day itinerary: CMS record per language; MN falls back to the GitHub itinerary.
  const days = (t: Tour, l: Lang): { list: string[]; own: boolean } => {
    const raw = itin.value(itinRef(t.id, l));
    if (raw) { try { const v: unknown = JSON.parse(raw); if (Array.isArray(v)) return { list: v.map(String), own: true }; } catch { /* ignore */ } }
    return l === 'mn' ? { list: t.itinerary || [], own: false } : { list: [], own: false };
  };
  const setDays = (t: Tour, l: Lang, list: string[]) => itin.set(itinRef(t.id, l), JSON.stringify(list));
  const extra = useMemo(() => items ? { type: 'mn-tours-preview', tours: items } : undefined, [items]);

  if (!items) return <div className="mna-stack"><PageHead title="Аялал, хөтөлбөр" />{file.error ? <Notice kind="bad">Аяллын мэдээллийг ачаалж чадсангүй: {file.error}{!session.configured.github && ' Хадгалах тохиргоо дутуу: Vercel-д MN_GITHUB_TOKEN тохируулна уу.'}</Notice> : <Spinner label="Ачааллаж байна…" />}</div>;

  const d = active ? days(active, lang) : null;
  return <div className="mna-stack">
    {dialog}
    <PageHead title="Аялал, хөтөлбөр" description="Аяллын мэдээлэл болон өдрийн хөтөлбөрийг засаад “Хадгалах” дарна уу.">
      <SaveState dirty={dirty} saving={saving} saved={status === 'saved'} />
      <button type="button" className="mna-btn" onClick={() => void reload()}>{Icon.refresh}</button>
      <button type="button" className="mna-btn" onClick={() => add()}>{Icon.plus}Шинэ аялал</button>
      <button type="button" className="mna-btn primary" data-mna-save disabled={!dirty || saving || !session.configured.github} onClick={() => void save()}>{saving ? 'Хадгалж байна...' : 'Хадгалах'}</button>
    </PageHead>
    {!session.configured.github && <Notice kind="bad">Хадгалах тохиргоо дутуу байна: Vercel → Settings → Environment Variables-д MN_GITHUB_TOKEN тохируулаад дахин deploy хийнэ үү.</Notice>}
    {saveError && <Notice kind="bad"><span data-mna-save-error>{saveError}</span> {saveError.includes('өөр газраас өөрчлөгдсөн') ? <button type="button" className="mna-btn small" disabled={saving} onClick={() => void reload()}>Дахин ачаалах</button> : <button type="button" className="mna-btn small" disabled={saving} onClick={() => void save()}>Дахин оролдох</button>}</Notice>}
    {issues.length > 0 && <Notice kind="warn">{issues.slice(0, 4).join(' ')}{issues.length > 4 && ` (+${issues.length - 4})`}</Notice>}
    <div className="mna-split">
      <aside className="mna-card">
        <div className="mna-card-pad mna-stack" style={{ paddingBottom: 8 }}>
          <input type="search" placeholder="Хайх…" value={query} onChange={e => setQuery(e.target.value)} aria-label="Аялал хайх" />
          <Tabs value={filter} onChange={setFilter} options={[['all', `Бүгд ${items.length}`], ['published', 'Нийтлэгдсэн'], ['draft', 'Ноорог']]} />
        </div>
        <div className="mna-list">
          {!visible.length && <p className="mna-empty">Аялал алга.</p>}
          {visible.map(t => <div key={t.id} className={`mna-list-item${t.id === selId ? ' is-active' : ''}`} style={{ cursor: 'pointer' }} onClick={() => setSelId(t.id)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') setSelId(t.id); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {t.image ? <img src={t.image} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} /> : <span style={{ width: 40, height: 40, borderRadius: 6, background: '#f2f4f7', flexShrink: 0 }} />}
            <div className="grow"><strong>{t.mn || t.en || 'Шинэ аялал'}</strong><small>{CAT[t.cat]} · {t.date || 'огноогүй'}</small></div>
            <span className={`mna-pill ${isPublic(t) ? 'ok' : ''}`}>{isPublic(t) ? 'Нийтлэгдсэн' : 'Ноорог'}</span>
            {!query && filter === 'all' && <span className="mna-stack" style={{ gap: 0 }}>
              <button type="button" className="mna-btn small ghost" style={{ padding: 0, minHeight: 18 }} aria-label="Дээш" onClick={e => { e.stopPropagation(); move(t.id, -1); }}>{Icon.up}</button>
              <button type="button" className="mna-btn small ghost" style={{ padding: 0, minHeight: 18 }} aria-label="Доош" onClick={e => { e.stopPropagation(); move(t.id, 1); }}>{Icon.down}</button>
            </span>}
          </div>)}
        </div>
      </aside>
      <section className="mna-card">
        {!active ? <p className="mna-empty">Засах аяллаа сонгох эсвэл “Шинэ аялал” нэмнэ үү.</p> : <>
          <div className="mna-card-head" style={{ flexWrap: 'wrap' }}>
            <Tabs value={view} onChange={setView} options={[['edit', 'Засах'], ['preview', 'Урьдчилан харах']]} />
            <LangTabs value={lang} onChange={setLang} marks={{ mn: itin.langChanged('mn'), en: itin.langChanged('en'), ko: itin.langChanged('ko') }} />
            <span className="mna-actions">
              <button type="button" className="mna-btn small primary" disabled={!dirty || saving || !session.configured.github} onClick={() => void save()}>{saving ? 'Хадгалж байна...' : 'Хадгалах'}</button>
              <button type="button" className="mna-btn small" onClick={() => add(active)}>Хуулбарлах</button>
              <button type="button" className="mna-btn small danger" onClick={() => void remove()}>Устгах</button>
            </span>
          </div>
          {view === 'preview' ? <div style={{ height: 'calc(100vh - 230px)', minHeight: 520, display: 'flex', flexDirection: 'column' }}>
            <div className="mna-row" style={{ padding: '8px 12px 0' }}>
              <div className="mna-tabs"><button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')}>{Icon.monitor}</button><button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')}>{Icon.phone}</button></div>
              <span className="mna-small mna-muted">Хадгалаагүй өөрчлөлттэй урьдчилсан харагдац ({LANG_LABEL[lang]}). Нийтлэгдсэн аяллууд л харагдана.</span>
            </div>
            <PreviewFrame path="/tours" lang={lang} data={itin.rows ? itin.preview : undefined} extra={extra} device={device} />
          </div> : <div className="mna-card-pad mna-stack">
            <div className="mna-row">
              <label className="mna-row" style={{ fontWeight: 600 }}><input type="checkbox" checked={isPublic(active)} onChange={e => update({ published: e.target.checked })} /> Сайт дээр нийтлэх</label>
              <span className="mna-small mna-muted">ID {active.id}</span>
            </div>
            <div className="mna-grid mna-grid-2">
              <Field label={`Аяллын нэр · ${LANG_LABEL[lang]}`}><input value={active[lang]} onChange={e => update({ [lang]: e.target.value })} placeholder={lang !== 'mn' ? active.mn : ''} /></Field>
              <Field label="Ангилал"><select value={active.cat} onChange={e => update({ cat: e.target.value as Tour['cat'] })}><option value="education">Боловсрол</option><option value="travel">Аялал</option></select></Field>
            </div>
            <Field label={`Тайлбар · ${LANG_LABEL[lang]}`} hint={lang !== 'mn' && !active.desc[LANG_INDEX[lang]] ? 'Хоосон бол энэ хэл дээр тайлбар харагдахгүй.' : undefined}>
              <textarea rows={3} value={active.desc[LANG_INDEX[lang]]} onChange={e => { const desc = [...active.desc] as Tour['desc']; desc[LANG_INDEX[lang]] = e.target.value; update({ desc }); }} />
            </Field>
            <div className="mna-grid mna-grid-2">
              <Field label="Огноо" hint="Жишээ: 2026.01.28–02.01"><input value={active.date} onChange={e => update({ date: e.target.value })} /></Field>
              <Field label="Хугацаа" hint="Жишээ: 5 өдөр · 4 шөнө (EN/KO-д автоматаар орчуулагдана)"><input value={active.duration} onChange={e => update({ duration: e.target.value })} /></Field>
              <Field label="Маршрут"><input value={active.route} onChange={e => update({ route: e.target.value })} /></Field>
              <Field label="Үнэ" hint="Баталгаажсан үед л оруулна"><input value={active.price || ''} onChange={e => update({ price: e.target.value })} /></Field>
            </div>
            <Field label="Шошго (таслалаар)" hint="Жишээ: Сургууль, Соёлын аялал, Кампус"><input value={(active.tags || []).join(', ')} onChange={e => update({ tags: e.target.value.split(',').map(x => x.trimStart()) })} /></Field>
            <Field label="Эх сурвалж / дотоод тэмдэглэл" hint="Сайт дээр харагдахгүй"><input value={active.source} onChange={e => update({ source: e.target.value })} /></Field>
            <div className="mna-field">Зураг
              <div className="mna-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {active.image && <img src={active.image} alt="" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 8 }} />}
                <button type="button" className="mna-btn" onClick={() => setPicker(true)}>Зургийн сангаас сонгох</button>
                {active.image && <button type="button" className="mna-btn ghost" onClick={() => update({ image: '' })}>Арилгах</button>}
              </div>
              <input value={active.image || ''} placeholder="https://…" onChange={e => update({ image: e.target.value.trim() })} />
            </div>
            <div className="mna-sep" />
            <div className="mna-row" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ fontSize: 14, margin: 0 }}>Өдрийн хөтөлбөр · {LANG_LABEL[lang]}</h3>
              <span className="mna-row">{itin.count > 0 && <span className="mna-dirty">Хадгалаагүй · {itin.count}</span>}<button type="button" className="mna-btn small ghost" onClick={() => setHistory(true)} title="Хувилбарын түүх">{Icon.history}Түүх</button></span>
            </div>
            <p className="mna-small mna-muted" style={{ margin: 0 }}>Өдрийн хөтөлбөр хэл тус бүрээр хадгалагдана. “Хадгалах” дармагц сайт дээр гарна. {lang !== 'mn' && !d?.own && 'Энэ хэлний хөтөлбөр байхгүй тул сайт MN хөтөлбөрийг харуулна.'}</p>
            {itin.error && <Notice kind="bad">{itin.error}</Notice>}
            {d && <>
              {d.list.map((day, i) => <div key={i} className="mna-row" style={{ alignItems: 'flex-start' }}>
                <strong style={{ width: 28, paddingTop: 8 }}>{String(i + 1).padStart(2, '0')}</strong>
                <textarea rows={2} style={{ flex: 1 }} value={day} onChange={e => { const l = [...d.list]; l[i] = e.target.value; setDays(active, lang, l); }} />
                <span className="mna-stack" style={{ gap: 2 }}>
                  <button type="button" className="mna-btn small ghost" aria-label="Дээш" disabled={i === 0} onClick={() => { const l = [...d.list]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; setDays(active, lang, l); }}>{Icon.up}</button>
                  <button type="button" className="mna-btn small ghost" aria-label="Устгах" onClick={() => setDays(active, lang, d.list.filter((_, k) => k !== i))}>✕</button>
                </span>
              </div>)}
              <div className="mna-row">
                <button type="button" className="mna-btn small" onClick={() => setDays(active, lang, [...d.list, ''])}>{Icon.plus}Өдөр нэмэх</button>
                {lang !== 'mn' && !d.list.length && days(active, 'mn').list.length > 0 && <button type="button" className="mna-btn small" onClick={() => setDays(active, lang, [...days(active, 'mn').list])}>MN хөтөлбөрөөс хуулж орчуулах</button>}
                {d.own && <button type="button" className="mna-btn small ghost" onClick={() => itin.set(itinRef(active.id, lang), null)}>Энэ хэлний хөтөлбөрийг арилгах</button>}
              </div>
            </>}
          </div>}
        </>}
      </section>
    </div>
    {picker && <MediaPicker onClose={() => setPicker(false)} onSelect={url => { update({ image: url }); setPicker(false); }} />}
    {history && <HistoryDialog scope="tours:itinerary" onClose={() => setHistory(false)} onRestored={() => void itin.load()} />}
  </div>;
}

function SaveState({ dirty, saving, saved }: { dirty: boolean; saving: boolean; saved: boolean }) {
  if (saving) return <span className="mna-pill" data-mna-save-state="saving">Хадгалж байна...</span>;
  if (dirty) return <span className="mna-dirty" data-mna-save-state="dirty">Хадгалаагүй өөрчлөлт</span>;
  if (saved) return <span className="mna-pill ok" data-mna-save-state="saved">Амжилттай хадгаллаа</span>;
  return <span className="mna-pill ok" data-mna-save-state="clean">Хадгалагдсан</span>;
}
