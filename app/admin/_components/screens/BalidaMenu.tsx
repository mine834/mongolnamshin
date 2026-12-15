'use client';
// Admin → BALIDA цэс: categories, items (names, description, prices, photo, availability) and the original menu pages
// of the digital menu on /services/balida. Same draft → preview → publish flow and version history as the other editors;
// records are described in lib/menu-content.ts. Images go through the existing authenticated Media upload.
import { useState, type ReactNode } from 'react';
import { COMPANY_ROUTE, type CLang, type Tri } from '../../../../lib/company-content';
import {
  MAX_CATEGORIES, MAX_ITEMS, MAX_PAGES, MAX_PRICE, MAX_PRICES, MENU_DEFAULT_INDEX, MENU_DEFAULT_ITEMS, MENU_GROUPS, MENU_INDEX,
  formatMnt, menuItemsSource, readMenuIndex, readMenuItems,
  type MenuCategory, type MenuGroup, type MenuIndex, type MenuItem, type MenuPage,
} from '../../../../lib/menu-content';
import { HistoryDialog, PreviewFrame, PublishBar, useCmsDraft } from '../cms';
import { Field, Icon, LangTabs, Notice, Spinner } from '../ui';
import { ImageField, TriField, move } from './Companies';

const PATH = '/services/balida/menu';
const SCOPE = 'balida-menu';
const GROUP_LABEL: Record<MenuGroup, string> = { food: 'Хоол', alcohol: 'Согтууруулах ундаа (21+)', drinks: 'Ундаа' };
const indexRef = { route: COMPANY_ROUTE, lang: 'mn' as const, kind: 'text' as const, source: MENU_INDEX };
const itemsRef = (cat: string) => ({ route: COMPANY_ROUTE, lang: 'mn' as const, kind: 'text' as const, source: menuItemsSource(cat) });
const E = (): Tri => ({ mn: '', en: '', ko: '' });
const newId = (p: string) => `${p}-${Date.now().toString(36)}`;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const label = (v: Tri) => v.mn || v.en || v.ko || '(нэргүй)';

function Row({ title, sub, index, count, onMove, onDelete, onOpen, open, extra }: {
  title: ReactNode; sub?: ReactNode; index: number; count: number; open?: boolean; extra?: ReactNode;
  onMove: (d: -1 | 1) => void; onDelete: () => void; onOpen?: () => void;
}) {
  return <div className="mna-row" style={{ gap: 6, alignItems: 'center' }}>
    <button type="button" className="mna-linkbtn" style={{ flex: 1, textAlign: 'left', fontWeight: 600 }} onClick={onOpen} aria-expanded={onOpen ? !!open : undefined}>
      {index + 1}. {title}{sub && <span className="mna-small mna-muted" style={{ display: 'block', fontWeight: 400 }}>{sub}</span>}
    </button>
    {extra}
    <button type="button" className="mna-btn small ghost" title="Дээш" disabled={index === 0} onClick={() => onMove(-1)}>{Icon.up}</button>
    <button type="button" className="mna-btn small ghost" title="Доош" disabled={index === count - 1} onClick={() => onMove(1)}>{Icon.down}</button>
    <button type="button" className="mna-btn small ghost" title="Устгах" onClick={onDelete}>{Icon.trash}</button>
  </div>;
}

function PricesEditor({ prices, onChange }: { prices: MenuItem['prices']; onChange: (v: MenuItem['prices']) => void }) {
  const set = (n: number, patch: Partial<MenuItem['prices'][number]>) => onChange(prices.map((p, k) => (k === n ? { ...p, ...patch } : p)));
  return <Field label="Үнэ (₮)" hint="Нэг үнэтэй бол хэмжээг хоосон үлдээнэ. Хэд хэдэн хэмжээтэй бол: 50ml, 0.7L, 1L. Үнэгүй мөр сайт дээр харагдахгүй.">
    <div className="mna-stack" style={{ gap: 6 }}>
      {prices.map((p, n) => <div key={n} className="mna-row" style={{ gap: 6, alignItems: 'center' }}>
        <input style={{ width: 90 }} placeholder="Хэмжээ" value={p.label} maxLength={24} onChange={e => set(n, { label: e.target.value })} aria-label="Хэмжээ" />
        <input style={{ flex: 1 }} inputMode="numeric" placeholder="24000" value={p.amount ? String(p.amount) : ''} aria-label="Үнэ, төгрөг"
          onChange={e => set(n, { amount: Math.min(MAX_PRICE, Number(e.target.value.replace(/\D/g, '')) || 0) })} />
        <span className="mna-small mna-muted" style={{ minWidth: 80 }}>{p.amount ? formatMnt(p.amount) : 'үнэ оруулаагүй'}</span>
        <button type="button" className="mna-btn small ghost" title="Мөр устгах" onClick={() => onChange(prices.filter((_, k) => k !== n))}>{Icon.trash}</button>
      </div>)}
      {prices.length < MAX_PRICES && <button type="button" className="mna-btn small" style={{ alignSelf: 'flex-start' }} onClick={() => onChange([...prices, { label: '', amount: 0 }])}>{Icon.plus}Үнэ нэмэх</button>}
    </div>
  </Field>;
}

function ItemsEditor({ items, lang, pages, onChange }: { items: MenuItem[]; lang: CLang; pages: MenuPage[]; onChange: (v: MenuItem[]) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const set = (n: number, patch: Partial<MenuItem>) => onChange(items.map((x, k) => (k === n ? { ...x, ...patch } : x)));
  return <div className="mna-stack" style={{ gap: 8 }}>
    {items.length === 0 && <p className="mna-small mna-muted">Хоол, ундаа алга. Хоосон ангилал сайт дээр харагдахгүй.</p>}
    {items.map((it, n) => {
      const noPrice = !it.prices.some(p => p.amount > 0);
      return <div key={it.id} className="mna-card" style={{ padding: 10, opacity: it.available ? 1 : .65 }}>
        <Row index={n} count={items.length} open={open === it.id} onOpen={() => setOpen(open === it.id ? null : it.id)}
          title={<>{label(it.name)}{!it.available && <span className="mna-pill bad" style={{ marginLeft: 6 }}>байхгүй</span>}{noPrice && <span className="mna-pill warn" style={{ marginLeft: 6 }}>үнэгүй</span>}</>}
          sub={it.prices.filter(p => p.amount).map(p => `${p.label ? p.label + ' ' : ''}${formatMnt(p.amount)}`).join(' · ')}
          onMove={d => onChange(move(items, n, d))}
          onDelete={() => { if (window.confirm(`“${label(it.name)}”-г устгах уу? (Нийтлэхээс өмнө “Цуцлах”-аар буцаана.)`)) onChange(items.filter((_, k) => k !== n)); }} />
        {open === it.id && <div className="mna-stack" style={{ gap: 10, marginTop: 10 }}>
          <div className="mna-grid mna-grid-2">
            <Field label="Нэр · EN (хэвлэмэл цэсээр)"><input value={it.name.en} maxLength={140} onChange={e => set(n, { name: { ...it.name, en: e.target.value } })} /></Field>
            <Field label="Нэр · KO"><input value={it.name.ko} maxLength={140} onChange={e => set(n, { name: { ...it.name, ko: e.target.value } })} /></Field>
          </div>
          <Field label="Нэр · MN" hint="Хоосон бол англи нэр харагдана."><input value={it.name.mn} maxLength={140} onChange={e => set(n, { name: { ...it.name, mn: e.target.value } })} /></Field>
          <TriField label="Тайлбар (заавал биш)" value={it.desc} lang={lang} area onChange={v => set(n, { desc: v })} hint="Зөвхөн баталгаатай мэдээлэл. Хоосон бол харагдахгүй." />
          <PricesEditor prices={it.prices} onChange={v => set(n, { prices: v })} />
          <ImageField label="Зураг (заавал биш)" value={it.image} onChange={v => set(n, { image: v })} hint="Тухайн хоолны бодит зураг. Зураггүй бол бичвэртэй карт харагдана." />
          <Field label="Хэвлэмэл цэсний хуудас" hint="Зөвхөн админд: тухайн зүйл хэвлэмэл цэсний аль хуудсанд байгааг тэмдэглэнэ. Сайт дээр харагдахгүй.">
            <select value={it.page} onChange={e => set(n, { page: Number(e.target.value) })}>
              <option value={-1}>—</option>
              {pages.map((p, k) => <option key={p.id} value={k}>{k + 1}. {label(p.title)}</option>)}
            </select>
          </Field>
          <label className="mna-row mna-small"><input type="checkbox" checked={it.available} onChange={e => set(n, { available: e.target.checked })} />Одоо захиалах боломжтой (унтраавал “Одоогоор байхгүй” гэж харагдана)</label>
        </div>}
      </div>;
    })}
    {items.length < MAX_ITEMS && <button type="button" className="mna-btn small" style={{ alignSelf: 'flex-start' }} onClick={() => {
      const it: MenuItem = { id: newId('item'), name: E(), desc: E(), prices: [{ label: '', amount: 0 }], image: '', page: -1, available: true };
      onChange([...items, it]); setOpen(it.id);
    }}>{Icon.plus}Хоол, ундаа нэмэх</button>}
  </div>;
}

export default function BalidaMenuAdmin() {
  const draft = useCmsDraft(SCOPE);
  const [sel, setSel] = useState<'general' | 'pages' | string>('general');
  const [lang, setLang] = useState<CLang>('mn');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [reload, setReload] = useState(0);
  const [history, setHistory] = useState(false);
  const [showLeft, setShowLeft] = useState(false);
  // Raw form values while typing (the server cleans and validates on save); reset when the draft reloads.
  const [form, setForm] = useState<{ index?: MenuIndex; items: Record<string, MenuItem[]> }>({ items: {} });
  const [formRows, setFormRows] = useState(draft.rows);
  if (formRows !== draft.rows) { setFormRows(draft.rows); setForm({ items: {} }); }

  const index = form.index ?? readMenuIndex(draft.value(indexRef));
  const itemsOf = (cat: string) => form.items[cat] ?? readMenuItems(cat, draft.value(itemsRef(cat)));
  const setIndex = (next: MenuIndex) => {
    setForm(f => ({ ...f, index: next }));
    draft.set(indexRef, same(next, MENU_DEFAULT_INDEX) ? null : JSON.stringify(next));
  };
  const setItems = (cat: string, next: MenuItem[]) => {
    setForm(f => ({ ...f, items: { ...f.items, [cat]: next } }));
    draft.set(itemsRef(cat), same(next, MENU_DEFAULT_ITEMS[cat] ?? []) ? null : JSON.stringify(next));
  };
  const cats = index.categories;
  const category = cats.find(c => c.id === sel) || null;
  const cIndex = category ? cats.indexOf(category) : -1;
  const setCategory = (patch: Partial<MenuCategory>) => setIndex({ ...index, categories: cats.map(c => (c.id === sel ? { ...c, ...patch } : c)) });
  const changed = (cat: string) => draft.isChanged(itemsRef(cat));

  let inspector: ReactNode;
  if (sel === 'general') {
    inspector = <>
      <h3>Ерөнхий</h3>
      <TriField label="Үнийн тайлбар (цэсний дээр)" value={index.intro} lang={lang} onChange={v => setIndex({ ...index, intro: v })} hint="Хоосон бол харагдахгүй." />
      <TriField label="Согтууруулах ундааны анхааруулга (21+)" value={index.notice} lang={lang} area onChange={v => setIndex({ ...index, notice: v })}
        hint="Хэвлэмэл цэсний санамжаас. Тухайн хэл хоосон бол өөр хэлээр харагдана." />
      <Notice kind="info">Цэс “/services/balida/menu” хуудсанд харагдана; BALIDA хуудсанд “Меню үзэх” товч л байна. Утас, Facebook, Instagram, и-мэйл, ажиллах цаг, хаяг, ширээ захиалгын мэдээллийг “Компаниуд → BALIDA” (Холбоо барих, Байршил хэсэг)-аас засна — цэсний хуудасны “Захиалга өгөх”, “Ширээ захиалах” үүнийг ашиглана.</Notice>
    </>;
  } else if (sel === 'pages') {
    const pages = index.pages;
    const setPages = (next: MenuPage[]) => setIndex({ ...index, pages: next });
    inspector = <>
      <h3>Хэвлэмэл цэсний хуудсууд ({pages.length})</h3>
      <Notice kind="info">Эх хэвлэмэл цэсний хуудсуудыг энд хадгална (засварын эх сурвалж). Олон нийтийн цэсний хуудсанд харагдахгүй.</Notice>
      {pages.map((p, n) => <div key={p.id} className="mna-card mna-stack" style={{ padding: 10, gap: 8 }}>
        <Row index={n} count={pages.length} title={label(p.title)} onMove={d => setPages(move(pages, n, d))}
          onDelete={() => { if (window.confirm(`“${label(p.title)}” хуудсыг цэснээс хасах уу? (Зураг өөрөө устахгүй.)`)) setPages(pages.filter((_, k) => k !== n)); }} />
        <TriField label="Хуудасны нэр" value={p.title} lang={lang} onChange={v => setPages(pages.map((x, k) => (k === n ? { ...x, title: v } : x)))} />
        <ImageField label="Хуудасны зураг" value={p.image} onChange={v => setPages(pages.map((x, k) => (k === n ? { ...x, image: v } : x)))} hint="Хоосон хуудас сайт дээр харагдахгүй." />
      </div>)}
      {pages.length < MAX_PAGES && <button type="button" className="mna-btn small" style={{ alignSelf: 'flex-start' }}
        onClick={() => setPages([...pages, { id: newId('page'), image: '', title: E() }])}>{Icon.plus}Хуудас нэмэх</button>}
      <Notice kind="warn">Хуудас хасвал хоолнуудын “Хэвлэмэл цэсний хуудас” тэмдэглэл дугаараараа шилжинэ.</Notice>
    </>;
  } else if (category) {
    const list = itemsOf(category.id);
    inspector = <>
      <div className="mna-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0 }}>{label(category.name)}</h3>
        <div className="mna-actions">
          <button type="button" className="mna-btn small ghost" title="Дээш" disabled={cIndex === 0} onClick={() => setIndex({ ...index, categories: move(cats, cIndex, -1) })}>{Icon.up}</button>
          <button type="button" className="mna-btn small ghost" title="Доош" disabled={cIndex === cats.length - 1} onClick={() => setIndex({ ...index, categories: move(cats, cIndex, 1) })}>{Icon.down}</button>
          <button type="button" className="mna-btn small ghost" title="Ангилал устгах" onClick={() => {
            if (!window.confirm(`“${label(category.name)}” ангилал болон доторх ${list.length} зүйлийг устгах уу? (Нийтлэхээс өмнө “Цуцлах”-аар буцаана.)`)) return;
            setIndex({ ...index, categories: cats.filter(c => c.id !== category.id) });
            setItems(category.id, []);
            setSel('general');
          }}>{Icon.trash}</button>
        </div>
      </div>
      <label className="mna-row mna-small"><input type="checkbox" checked={category.visible} onChange={e => setCategory({ visible: e.target.checked })} />Сайт дээр харуулах</label>
      <TriField label="Ангиллын нэр" value={category.name} lang={lang} onChange={v => setCategory({ name: v })} />
      <Field label="Бүлэг" hint="“Согтууруулах ундаа” бүлгийн ангиллуудын дээр 21+ анхааруулга харагдана.">
        <select value={category.group} onChange={e => setCategory({ group: e.target.value as MenuGroup })}>
          {MENU_GROUPS.map(g => <option key={g} value={g}>{GROUP_LABEL[g]}</option>)}
        </select>
      </Field>
      <div className="mna-sep" />
      <h3>Хоол, ундаа ({list.length})</h3>
      <ItemsEditor key={category.id} items={list} lang={lang} pages={index.pages} onChange={v => setItems(category.id, v)} />
    </>;
  }

  return <div className={`mna-editor${showLeft ? ' show-left' : ''}`}>
    <aside className="mna-editor-left" aria-label="Цэсний бүтэц">
      <div className="mna-tree-label">BALIDA цэс</div>
      <div className="mna-sections">
        <button type="button" className={`mna-section-btn${sel === 'general' ? ' is-active' : ''}`} onClick={() => { setSel('general'); setShowLeft(false); }}>
          <span className="num">★</span><span className="grow">Ерөнхий, 21+ анхааруулга</span>{draft.isChanged(indexRef) && <span className="mna-pill warn">●</span>}</button>
        <button type="button" className={`mna-section-btn${sel === 'pages' ? ' is-active' : ''}`} onClick={() => { setSel('pages'); setShowLeft(false); }}>
          <span className="num">▤</span><span className="grow">Цэсний хуудсууд ({index.pages.length})</span></button>
      </div>
      <div className="mna-tree-label">Ангиллууд (дэлгэцийн дарааллаар)</div>
      <div className="mna-sections">
        {cats.map((c, n) => <button key={c.id} type="button" className={`mna-section-btn${sel === c.id ? ' is-active' : ''}${c.visible ? '' : ' is-hidden'}`} onClick={() => { setSel(c.id); setShowLeft(false); }}>
          <span className="num">{n + 1}</span><span className="grow">{label(c.name)} ({itemsOf(c.id).length})</span>
          {c.group === 'alcohol' && <span className="mna-pill">21+</span>}
          {!c.visible && <span className="mna-pill bad">нуусан</span>}
          {changed(c.id) && <span className="mna-pill warn">●</span>}
        </button>)}
        {cats.length < MAX_CATEGORIES && <button type="button" className="mna-btn small" style={{ margin: '8px 10px' }} onClick={() => {
          const c: MenuCategory = { id: newId('cat'), group: 'food', name: { mn: 'Шинэ ангилал', en: '', ko: '' }, visible: true };
          setIndex({ ...index, categories: [...cats, c] }); setSel(c.id); setShowLeft(false);
        }}>{Icon.plus}Ангилал нэмэх</button>}
      </div>
    </aside>
    <section className="mna-editor-center">
      <div className="mna-toolbar">
        <button type="button" className="mna-btn small mna-show-md" onClick={() => setShowLeft(v => !v)}>☰ Ангиллууд</button>
        <LangTabs value={lang} onChange={setLang} />
        <div className="mna-tabs" aria-label="Төхөөрөмж">
          <button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')} title="Desktop">{Icon.monitor}</button>
          <button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')} title="Mobile">{Icon.phone}</button>
        </div>
        <button type="button" className="mna-btn small ghost" onClick={() => setReload(v => v + 1)} title="Preview шинэчлэх">{Icon.refresh}</button>
        <a className="mna-btn small ghost" href={`${PATH}#menu`} target="_blank" rel="noreferrer" title="Нийтлэгдсэн хуудсыг нээх">{Icon.external}</a>
        <span className="mna-top-spacer" style={{ flex: 1 }} />
        <PublishBar draft={draft} label="BALIDA цэс" onHistory={() => setHistory(true)} />
      </div>
      {draft.error && <div style={{ padding: 10 }}><Notice kind="bad">{draft.error} <button className="mna-btn small" onClick={() => void draft.load()}>Дахин</button></Notice></div>}
      <PreviewFrame path={PATH} lang={lang} data={draft.rows ? draft.preview : undefined} device={device} reloadKey={reload} />
    </section>
    <aside className="mna-editor-right" aria-label="Засварлагч">
      <div className="mna-inspector">
        {!draft.rows ? <Spinner label="Ачааллаж байна…" /> : <>
          <p className="mna-small mna-muted" style={{ margin: 0 }}>Бичвэрийг <b>{lang.toUpperCase()}</b> хэлээр засаж байна (нэрийн гурван хэлийг хамт засна).</p>
          {inspector}
          <Notice kind="info">Өөрчлөлт эхлээд ноорог болно. “Нийтлэх” дарах хүртэл бодит сайт өөрчлөгдөхгүй. Онлайн захиалга, төлбөр энэ цэсэнд байхгүй.</Notice>
        </>}
      </div>
    </aside>
    {history && <HistoryDialog scope={SCOPE} onClose={() => setHistory(false)} onRestored={() => void draft.load()} />}
  </div>;
}
