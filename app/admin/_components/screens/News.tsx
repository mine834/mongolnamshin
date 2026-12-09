'use client';
import { useMemo, useState } from 'react';
import { LANG_LABEL, LANGS, isSafeImage, type Lang } from '../../../../lib/cms-shared';
import { useGithubFile } from '../api';
import { useAdmin, useDirty } from '../AdminShell';
import { PreviewFrame } from '../cms';
import { MediaPicker } from '../MediaPicker';
import { Field, Icon, LangTabs, Notice, PageHead, Spinner, Tabs, useConfirm } from '../ui';

type Text3 = Record<Lang, string>;
type News = { id: string; category: string; date: string; image: string; published: boolean; title: Text3; summary: Text3; body: Text3 };
const CATEGORIES: [string, string][] = [['tour', 'Аялал'], ['company', 'Компанийн мэдээ'], ['notice', 'Зарлал']];
const t3 = (v?: Partial<Text3>): Text3 => ({ mn: v?.mn || '', en: v?.en || '', ko: v?.ko || '' });
const today = () => new Date().toISOString().slice(0, 10);
const fresh = (): News => ({ id: `news-${Date.now()}`, category: 'notice', date: today(), image: '', published: false, title: t3(), summary: t3(), body: t3() });

function problems(list: News[]) {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const n of list) {
    const label = n.title.mn || n.id;
    if (!/^[\w-]{3,80}$/.test(n.id)) out.push(`${label}: ID буруу.`);
    if (ids.has(n.id)) out.push(`${label}: ID давхардсан.`); ids.add(n.id);
    if (n.image && !isSafeImage(n.image)) out.push(`${label}: Зургийн хаяг зөвшөөрөгдөөгүй.`);
    if (n.published && LANGS.some(l => !n.title[l].trim())) out.push(`${label}: Нийтлэх мэдээний гарчгийг MN/EN/KO гурван хэлээр бөглөнө үү.`);
  }
  return out;
}

export default function NewsAdmin() {
  const { notify, session } = useAdmin();
  const file = useGithubFile<News>('data/news.json');
  const [items, setItems] = useState<News[] | null>(null);
  const [saved, setSaved] = useState('');
  const [selId, setSelId] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>('mn');
  const [view, setView] = useState<'edit' | 'preview'>('edit');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [picker, setPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const { ask, dialog } = useConfirm();

  const [source, setSource] = useState<News[] | null>(null);
  if (file.items !== source) {
    setSource(file.items);
    if (file.items) {
      const normalized = file.items.map(n => ({ ...n, image: n.image || '', category: n.category || 'notice', date: n.date || '', published: Boolean(n.published), title: t3(n.title), summary: t3(n.summary), body: t3(n.body) }));
      setItems(normalized); setSaved(JSON.stringify(normalized));
      if (selId === null || !normalized.some(n => n.id === selId)) setSelId(normalized[0]?.id ?? null);
    }
  }
  const dirty = items !== null && JSON.stringify(items) !== saved;
  useDirty('news', dirty);

  const active = items?.find(n => n.id === selId) || null;
  const visible = useMemo(() => (items || []).filter(n => {
    if (filter === 'published' && !n.published) return false;
    if (filter === 'draft' && n.published) return false;
    const q = query.trim().toLowerCase();
    return !q || LANGS.some(l => n.title[l].toLowerCase().includes(q) || n.summary[l].toLowerCase().includes(q));
  }).sort((a, b) => (b.date || '').localeCompare(a.date || '')), [items, filter, query]);
  const issues = items ? problems(items) : [];
  const update = (patch: Partial<News>) => setItems(list => list && list.map(n => n.id === selId ? { ...n, ...patch } : n));
  const setText = (field: 'title' | 'summary' | 'body', value: string) => active && update({ [field]: { ...active[field], [lang]: value } });
  const extra = useMemo(() => items ? { type: 'mn-news-preview', news: items.map(n => n.id === selId ? { ...n, published: true } : n), open: selId } : undefined, [items, selId]);

  function add() { const n = fresh(); setItems(list => [n, ...(list || [])]); setSelId(n.id); setView('edit'); }
  async function remove() {
    if (!active) return;
    if (!await ask('Мэдээг устгах уу?', <>“{active.title.mn || active.id}” мэдээг жагсаалтаас хасна. “GitHub-д хадгалах” дарсны дараа сайтаас бүрмөсөн устна.</>, 'Устгах', true)) return;
    setItems(list => list && list.filter(n => n.id !== active.id)); setSelId(null);
  }
  async function save() {
    if (!items) return;
    if (issues.length) { notify('bad', 'Алдааг засна уу: ' + issues[0]); return; }
    if (!await ask('GitHub-д хадгалах уу?', `data/news.json файлд ${items.length} мэдээ хадгалагдана (${items.filter(n => n.published).length} нийтлэгдсэн). Deploy хийгдсэний дараа сайт дээр харагдана.`, 'Хадгалах')) return;
    setSaving(true);
    try { const r = await file.save(items); notify('ok', r.message || 'GitHub-д хадгаллаа.'); }
    catch (e) { notify('bad', e instanceof Error ? e.message : 'Хадгалж чадсангүй.'); }
    finally { setSaving(false); }
  }
  async function reload() {
    if (dirty && !await ask('Дахин ачаалах уу?', 'Хадгалаагүй өөрчлөлт устна.', 'Дахин ачаалах', true)) return;
    setItems(null); await file.load();
  }

  if (!items) return <div className="mna-stack"><PageHead title="Мэдээ" />{file.error ? <Notice kind="bad">{file.error}{!session.configured.github && ' (GitHub токен тохируулаагүй)'}</Notice> : <Spinner label="Ачааллаж байна…" />}</div>;
  const marks = active ? { mn: !active.title.mn.trim(), en: !active.title.en.trim(), ko: !active.title.ko.trim() } : undefined;

  return <div className="mna-stack">
    {dialog}
    <PageHead title="Мэдээ" description="Мэдээ, зарлал MN / EN / KO. GitHub (data/news.json)-д хадгалагдана.">
      {dirty ? <span className="mna-dirty">Хадгалаагүй</span> : <span className="mna-pill ok">Хадгалагдсан</span>}
      <button type="button" className="mna-btn" onClick={() => void reload()}>{Icon.refresh}</button>
      <button type="button" className="mna-btn" onClick={add}>{Icon.plus}Шинэ мэдээ</button>
      <button type="button" className="mna-btn primary" disabled={!dirty || saving || !session.configured.github} onClick={() => void save()}>{saving ? 'Хадгалж байна…' : 'GitHub-д хадгалах'}</button>
    </PageHead>
    {issues.length > 0 && <Notice kind="warn">{issues.slice(0, 4).join(' ')}</Notice>}
    <div className="mna-split">
      <aside className="mna-card">
        <div className="mna-card-pad mna-stack" style={{ paddingBottom: 8 }}>
          <input type="search" placeholder="Хайх…" value={query} onChange={e => setQuery(e.target.value)} aria-label="Мэдээ хайх" />
          <Tabs value={filter} onChange={setFilter} options={[['all', `Бүгд ${items.length}`], ['published', 'Нийтлэгдсэн'], ['draft', 'Ноорог']]} />
        </div>
        <div className="mna-list">
          {!visible.length && <p className="mna-empty">Мэдээ алга.</p>}
          {visible.map(n => <button key={n.id} type="button" className={`mna-list-item${n.id === selId ? ' is-active' : ''}`} onClick={() => setSelId(n.id)}>
            <div className="grow"><strong>{n.title.mn || n.title.en || 'Шинэ мэдээ'}</strong><small>{CATEGORIES.find(c => c[0] === n.category)?.[1] || n.category} · {n.date || 'огноогүй'}</small></div>
            <span className={`mna-pill ${n.published ? 'ok' : ''}`}>{n.published ? 'Нийтлэгдсэн' : 'Ноорог'}</span>
          </button>)}
        </div>
      </aside>
      <section className="mna-card">
        {!active ? <p className="mna-empty">Мэдээ сонгох эсвэл “Шинэ мэдээ” нэмнэ үү.</p> : <>
          <div className="mna-card-head" style={{ flexWrap: 'wrap' }}>
            <Tabs value={view} onChange={setView} options={[['edit', 'Засах'], ['preview', 'Урьдчилан харах']]} />
            <LangTabs value={lang} onChange={setLang} marks={marks} />
            <button type="button" className="mna-btn small danger" onClick={() => void remove()}>Устгах</button>
          </div>
          {view === 'preview' ? <div style={{ height: 'calc(100vh - 230px)', minHeight: 520, display: 'flex', flexDirection: 'column' }}>
            <div className="mna-row" style={{ padding: '8px 12px 0' }}>
              <div className="mna-tabs"><button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')}>{Icon.monitor}</button><button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')}>{Icon.phone}</button></div>
              <span className="mna-small mna-muted">Энэ мэдээг ({LANG_LABEL[lang]}) нийтэлсэн мэт харуулж байна. Сайт өөрчлөгдөхгүй.</span>
            </div>
            <PreviewFrame path="/news" lang={lang} extra={extra} device={device} />
          </div> : <div className="mna-card-pad mna-stack">
            <label className="mna-row" style={{ fontWeight: 600 }}><input type="checkbox" checked={active.published} onChange={e => update({ published: e.target.checked })} /> Сайт дээр нийтлэх</label>
            <div className="mna-grid mna-grid-2">
              <Field label="Ангилал"><select value={active.category} onChange={e => update({ category: e.target.value })}>{CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
              <Field label="Нийтлэх огноо"><input type="date" value={active.date} onChange={e => update({ date: e.target.value })} /></Field>
            </div>
            <Field label={`Гарчиг · ${LANG_LABEL[lang]}`}><input value={active.title[lang]} onChange={e => setText('title', e.target.value)} placeholder={lang !== 'mn' ? active.title.mn : ''} /></Field>
            <Field label={`Товч тайлбар · ${LANG_LABEL[lang]}`}><textarea rows={2} value={active.summary[lang]} onChange={e => setText('summary', e.target.value)} /></Field>
            <Field label={`Дэлгэрэнгүй · ${LANG_LABEL[lang]}`} hint="Шинэ мөр нь догол мөр болно."><textarea rows={8} value={active.body[lang]} onChange={e => setText('body', e.target.value)} /></Field>
            <div className="mna-field">Зураг
              <div className="mna-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {active.image && <img src={active.image} alt="" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 8 }} />}
                <button type="button" className="mna-btn" onClick={() => setPicker(true)}>Зургийн сангаас сонгох / байршуулах</button>
                {active.image && <button type="button" className="mna-btn ghost" onClick={() => update({ image: '' })}>Арилгах</button>}
              </div>
              <input value={active.image} placeholder="https://… эсвэл /news/…" onChange={e => update({ image: e.target.value.trim() })} />
            </div>
            <p className="mna-small mna-muted">ID: {active.id}</p>
          </div>}
        </>}
      </section>
    </div>
    {picker && <MediaPicker onClose={() => setPicker(false)} onSelect={url => { update({ image: url }); setPicker(false); }} />}
  </div>;
}
