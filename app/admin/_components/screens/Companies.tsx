'use client';
// Admin → Компаниуд: editor for the four company detail pages (/services/<slug>).
// Same layout, draft/publish flow and preview as the page editor; one CMS record per company (lib/company-content.ts).
import { useEffect, useState, type ReactNode } from 'react';
import {
  COMPANY, COMPANY_DEFAULTS, COMPANY_IDS, COMPANY_ROUTE, GROUP_HERO, HERO_AUTO, HERO_LIMITS, ICONS, LIST_SECTIONS, MAX_ITEM_IMAGES, companyPath, isVenueFact, readCompany, readGroupHero, validMapUrl,
  type CLang, type Company, type CompanyId, type HeroStyle, type Item, type ListSection, type Section, type SectionId, type Tri,
} from '../../../../lib/company-content';
import { validSocialUrl } from '../../../../lib/cms-shared';
import { HistoryDialog, PublishBar, useCmsDraft } from '../cms';
import { OPEN_PAGE_EVENT, PAGE_SHOWN_EVENT } from '../AdminShell';
import { MediaPicker } from '../MediaPicker';
import { DropUpload } from '../PageEditor';
import { Field, Icon, LangTabs, Notice, Spinner } from '../ui';

const LABEL: Record<CompanyId, string> = { ogct: 'OGCT LLC', balida: 'BALIDA Casual Pub', ezvisa: 'EZ-VISA & TOUR', gmt: 'Good Morning Tour' };
const SECTION_LABEL: Record<SectionId, string> = {
  about: 'Танилцуулга', venue: 'Байршил, багтаамж, цаг', services: 'Үйлчилгээний картууд', categories: 'Аяллын төрлүүд',
  tours: 'Одоогийн аяллууд (автомат)', extras: 'Нэмэлт үйлчилгээ', process: 'Үйлчилгээний алхам', timeline: 'Түүх / timeline',
  gallery: 'Зургийн цомог', faq: 'Түгээмэл асуулт (FAQ)', contact: 'Холбоо барих, сошиал',
  visa: 'Визийн материалын мэдээлэл', news: 'Мэдээ (Мэдээ хэсгээс автомат)',
};
type Kind = Exclude<ListSection, 'about'>;
const ITEM_NAME: Record<Kind, string> = { services: 'Үйлчилгээ', categories: 'Ангилал', extras: 'Үйлчилгээ', process: 'Алхам', timeline: 'Үйл явдал', gallery: 'Зураг', faq: 'Асуулт', visa: 'Визийн карт' };
const FIELDS: Record<Kind, ('icon' | 'image' | 'images' | 'title' | 'text' | 'note' | 'extra' | 'date' | 'tag' | 'doc' | 'active' | 'published')[]> = {
  services: ['icon', 'image', 'title', 'text'], extras: ['icon', 'image', 'title', 'text'],
  categories: ['icon', 'image', 'title', 'text', 'active'], process: ['icon', 'title', 'text'],
  timeline: ['date', 'tag', 'title', 'text', 'image', 'doc'], gallery: ['image', 'title', 'tag'], faq: ['title', 'text'],
  visa: ['published', 'icon', 'title', 'tag', 'text', 'extra', 'note', 'images', 'date', 'doc'],
};
const FIELD_LABEL: Partial<Record<Kind, Partial<Record<'title' | 'text' | 'tag' | 'note' | 'extra' | 'date' | 'doc' | 'active', string>>>> = {
  visa: { title: 'Гарчиг (визийн төрөл)', tag: 'Дэд гарчиг (заавал биш)', text: 'Материалын жагсаалт (мөр бүрт нэг материал)', extra: 'Нэмэлт тайлбар (заавал биш)', note: 'Анхаарах зүйлс (мөр бүрт нэг)', date: 'Сүүлд шинэчилсэн огноо (засахад автоматаар өнөөдрөөр)', doc: 'Эх сурвалж (ЭСЯ, KVAC зэрэг албан ёсны хуудасны холбоос)' },
  gallery: { title: 'Тайлбар (caption)', tag: 'Ангилал (жишээ: Дотоод орчин, Хоол)' }, faq: { title: 'Асуулт', text: 'Хариулт' },
  timeline: { tag: 'Шошго (жишээ: Түүхэн үйл ажиллагаа)' },
};
const ref = (id: CompanyId) => ({ route: COMPANY_ROUTE, lang: 'mn' as const, kind: 'text' as const, source: COMPANY + id });
/** Parent company (Business Areas → MONGOL NAMSHIN LLC): only its hero heading settings are stored. */
const GROUP_REF = { route: COMPANY_ROUTE, lang: 'mn' as const, kind: 'text' as const, source: COMPANY + GROUP_HERO };
const GROUP_PATH = '/services?company=company';
const emptyTri = (): Tri => ({ mn: '', en: '', ko: '' });
const newItem = (): Item => ({ id: `n${Date.now().toString(36)}`, visible: true, title: emptyTri(), text: emptyTri(), image: '', date: '', doc: '', tag: emptyTri(), icon: '', active: false, note: emptyTri(), extra: emptyTri(), images: [], published: false });
/** Section slots this company does not use: hidden in its defaults and still hidden. They stay in the saved record
 *  (and render nothing on the site); the editor just does not list them. One an admin has switched on stays listed. */
const unusedSection = (cid: CompanyId, s: Section) => !s.visible && COMPANY_DEFAULTS[cid].sections.find(d => d.id === s.id)?.visible === false;
export const move = <T,>(list: T[], i: number, d: -1 | 1) => { const j = i + d; if (j < 0 || j >= list.length) return list; const next = [...list]; [next[i], next[j]] = [next[j], next[i]]; return next; };
const missing = (v: Tri) => (['mn', 'en', 'ko'] as CLang[]).filter(l => !v[l].trim()).map(l => l.toUpperCase());

export function TriField({ label, value, lang, onChange, area, hint }: { label: string; value: Tri; lang: CLang; onChange: (v: Tri) => void; area?: boolean; hint?: string }) {
  const empty = missing(value);
  const h = [hint, value.mn && empty.length && empty.length < 3 ? `Орчуулга дутуу: ${empty.join(', ')}` : ''].filter(Boolean).join(' · ');
  return <Field label={`${label} · ${lang.toUpperCase()}`} hint={h || undefined}>
    {area ? <textarea rows={4} value={value[lang]} onChange={e => onChange({ ...value, [lang]: e.target.value })} />
      : <input value={value[lang]} onChange={e => onChange({ ...value, [lang]: e.target.value })} />}
  </Field>;
}

export function ImageField({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  const [picker, setPicker] = useState(false);
  // A div, not the shared <label> Field: the drop zone has its own file input.
  return <div className="mna-field">{label}
    <div className="mna-stack" style={{ gap: 10 }}>
      <DropUpload onUploaded={onChange} />
      <div className="mna-ff-thumbs" style={{ marginTop: 0 }}>
        <div className="mna-ff-thumb">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="" /> : <span className="mna-ff-noimg">Зураг алга</span>}
          {value && <button type="button" className="mna-ff-thumb-x" title="Зургийг арилгах (зургийн сангаас устахгүй)" aria-label="Зургийг арилгах" onClick={() => onChange('')}>×</button>}
        </div>
        <div className="mna-ff-thumb-meta">
          <small>{value ? 'Одоогийн зураг' : 'Зураг сонгоогүй'}</small>
          <button type="button" className="mna-btn small" onClick={() => setPicker(true)}>{Icon.media}Зургийн сангаас</button>
        </div>
      </div>
      <details className="mna-ff-url"><summary>Зургийн холбоосоор оруулах</summary>
        <input type="url" placeholder="https://…" value={value} onChange={e => onChange(e.target.value.trim())} />
      </details>
    </div>
    {hint && <small>{hint}</small>}
    {picker && <MediaPicker onClose={() => setPicker(false)} onSelect={url => { onChange(url); setPicker(false); }} />}
  </div>;
}

const today = () => new Date().toISOString().slice(0, 10);

/** Ordered photo list: preview, reorder, replace, remove, add from the media library or a new upload (Supabase Storage). */
export function ImagesField({ label, value, onChange, hint }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string }) {
  const [picker, setPicker] = useState<number | 'add' | null>(null);
  const full = value.length >= MAX_ITEM_IMAGES;
  const put = (url: string) => {
    if (picker === 'add') onChange([...value, url].slice(0, MAX_ITEM_IMAGES));
    else if (typeof picker === 'number') onChange(value.map((x, k) => (k === picker ? url : x)));
    setPicker(null);
  };
  return <div className="mna-field">{`${label} (${value.length}/${MAX_ITEM_IMAGES})`}
    <div className="mna-stack" style={{ gap: 8 }}>
      {value.length === 0 && <span className="mna-small mna-muted">Зураг байхгүй</span>}
      {value.map((url, k) => <div key={`${k}-${url}`} className="mna-row" style={{ gap: 8, alignItems: 'center' }}>
        <a href={url} target="_blank" rel="noopener noreferrer" title="Бүтэн хэмжээгээр үзэх">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" style={{ width: 84, height: 64, objectFit: 'contain', background: '#f3f5f9', borderRadius: 8, border: '1px solid #e3e7ee', display: 'block' }} />
        </a>
        <span className="mna-small" style={{ flex: 1 }}>{k + 1}-р зураг</span>
        <button type="button" className="mna-btn small ghost" title="Дээш" disabled={k === 0} onClick={() => onChange(move(value, k, -1))}>{Icon.up}</button>
        <button type="button" className="mna-btn small ghost" title="Доош" disabled={k === value.length - 1} onClick={() => onChange(move(value, k, 1))}>{Icon.down}</button>
        <button type="button" className="mna-btn small ghost" title="Солих" onClick={() => setPicker(k)}>{Icon.media}</button>
        <button type="button" className="mna-btn small ghost" title="Устгах (зургийн сангаас устахгүй)" onClick={() => onChange(value.filter((_, j) => j !== k))}>{Icon.trash}</button>
      </div>)}
      {!full && <><div className="mna-actions"><button type="button" className="mna-btn small" onClick={() => setPicker('add')}>{Icon.media}Зургийн сангаас нэмэх</button></div>
        <DropUpload onUploaded={url => onChange([...value, url].slice(0, MAX_ITEM_IMAGES))} /></>}
    </div>
    {hint && <small>{hint}</small>}
    {picker !== null && <MediaPicker onClose={() => setPicker(null)} onSelect={put} />}
  </div>;
}

const VENUE_FACT_LABEL: Record<string, string> = { 'venue-capacity': 'Хүлээн авах хүчин чадал', 'venue-hours': 'Ажиллах цаг', 'venue-location': 'Байршил' };

/** Title X slider range: −100…+100 with 0 in the middle; a stored value beyond that (older records allowed up to 160) widens it. */
const OFFSET_SLIDER = 100;

/** Hero heading layout: one slider per setting, 0 = automatic. Same in every language; previewed live on the right. */
function HeroSettings({ value, hasLogo, onChange }: { value: HeroStyle; hasLogo: boolean; onChange: (v: HeroStyle) => void }) {
  const rows: [keyof HeroStyle, string, string][] = [
    ['titleSize', 'Гарчгийн үсгийн хэмжээ', 'Автомат: логотой бол нэг мөрөнд багтахаар, логогүй бол том гарчиг.'],
    ['logoSize', 'Логоны өндөр', 'Автомат: гарчгийн өндөртэй тэнцүү.'],
    ['gap', 'Лого ба гарчгийн зай', 'Автомат: 16–24px.'],
  ];
  const [olo, ohi] = HERO_LIMITS.offsetX, x = value.offsetX, span = Math.max(OFFSET_SLIDER, Math.abs(x));
  const setX = (n: number) => onChange({ ...value, offsetX: Number.isFinite(n) ? Math.max(olo, Math.min(ohi, Math.round(n))) : 0 });
  return <div className="mna-stack" style={{ gap: 10 }}>
    {rows.filter(([k]) => hasLogo || (k !== 'logoSize' && k !== 'gap')).map(([k, label, hint]) => {
      const [lo, hi] = HERO_LIMITS[k], v = value[k];
      return <Field key={k} label={`${label}: ${v ? `${v}px` : 'автомат'}`} hint={hint}>
        <div className="mna-row" style={{ gap: 8, alignItems: 'center' }}>
          <input type="range" min={lo} max={hi} step={1} value={v || lo} style={{ flex: 1 }} onChange={e => onChange({ ...value, [k]: Number(e.target.value) })} aria-label={label} />
          <button type="button" className="mna-btn small ghost" disabled={!v} onClick={() => onChange({ ...value, [k]: 0 })}>Автомат</button>
        </div>
      </Field>;
    })}
    <Field label={`Гарчгийн хэвтээ байрлал (X): ${x > 0 ? `+${x}` : x}px`} hint={`Сөрөг утга зүүн, эерэг утга баруун тийш; 0 = анхны байрлал. Зөвхөн нэрийг хөдөлгөнө — лого байрандаа үлдэнэ, логотой давхцахгүй. Утсан дээр бага хэмжээгээр үйлчилнэ (${olo}…+${ohi}px).`}>
      <div className="mna-row" style={{ gap: 8, alignItems: 'center' }}>
        <span className="mna-small mna-muted" aria-hidden="true">←</span>
        <input type="range" min={-span} max={span} step={1} value={x} style={{ flex: 1 }} onChange={e => setX(Number(e.target.value))} aria-label="Гарчгийн хэвтээ байрлал (X)" list="mna-offset-zero" />
        <datalist id="mna-offset-zero"><option value={0} /></datalist>
        <span className="mna-small mna-muted" aria-hidden="true">→</span>
        <input type="number" min={olo} max={ohi} step={1} value={x} onChange={e => setX(Number(e.target.value))} style={{ width: 72 }} aria-label="X (px)" />
        <button type="button" className="mna-btn small ghost" disabled={!x} onClick={() => setX(0)}>0</button>
      </div>
    </Field>
    {!hasLogo && <p className="mna-small mna-muted">Лого оруулбал логоны хэмжээ, зайн тохиргоо гарч ирнэ.</p>}
    <button type="button" className="mna-btn small ghost" style={{ alignSelf: 'flex-start' }} disabled={JSON.stringify(value) === JSON.stringify(HERO_AUTO)} onClick={() => onChange({ ...HERO_AUTO })}>Анхны тохиргоонд буцаах</button>
  </div>;
}

/** MN_COMPANY_ABOUT_FORM_V1: rebuilds a list from the lines typed in one box. An unchanged line keeps its item (and
 *  its translations) wherever it moved to; a changed line keeps the item that followed the previous line. */
function linesToItems(lines: string[], from: Item[], seed: string): Item[] {
  const used = new Set<number>();
  const exact = lines.map(l => { const k = from.findIndex((it, j) => !used.has(j) && it.title.mn.trim() === l); if (k >= 0) used.add(k); return k; });
  let last = -1;
  return lines.map((l, n) => {
    let k = exact[n];
    if (k < 0 && last + 1 < from.length && !used.has(last + 1)) { k = last + 1; used.add(k); }
    if (k < 0) return { ...newItem(), id: `${seed}${n}`, title: { ...emptyTri(), mn: l } };
    last = k;
    return { ...from[k], title: { ...from[k].title, mn: l } };
  });
}

/** Check-mark list in one text box, one entry per line. EN / KO translate the Mongolian lines one by one. */
function LinesEditor({ items, lang, onChange }: { items: Item[]; lang: CLang; onChange: (v: Item[]) => void }) {
  const [edit, setEdit] = useState<{ text: string; from: Item[]; seed: string } | null>(null);
  const on = items.filter(i => i.visible), off = items.filter(i => !i.visible);
  if (lang !== 'mn') return <div className="mna-field">{`Жагсаалт · ${lang.toUpperCase()}`}
    {on.length === 0 ? <small>Эхлээд MN хэл дээр мөрүүдээ бичнэ үү.</small> : <div className="mna-ab-lines">
      {on.map(it => <label key={it.id}><small>{it.title.mn || '—'}</small>
        <input value={it.title[lang]} onChange={e => onChange(items.map(x => (x.id === it.id ? { ...x, title: { ...x.title, [lang]: e.target.value } } : x)))} /></label>)}
    </div>}
  </div>;
  const text = edit ? edit.text : on.map(i => i.title.mn).join('\n');
  return <><Field label="Жагсаалт · MN" hint="Мөр бүр сайт дээр ✓ тэмдэгтэй нэг мөр болно. Enter дарж мөр нэмнэ, мөрийг арилгавал хасагдана.">
    <textarea rows={Math.max(4, text.split('\n').length + 1)} value={text}
      onFocus={() => setEdit({ text, from: on, seed: `n${Date.now().toString(36)}` })} onBlur={() => setEdit(null)}
      onChange={e => {
        const cur = edit ?? { text, from: on, seed: `n${Date.now().toString(36)}` };
        setEdit({ ...cur, text: e.target.value });
        onChange([...linesToItems(e.target.value.split('\n').map(l => l.trim()).filter(Boolean), cur.from, cur.seed), ...off]);
      }} />
  </Field>
  {off.length > 0 && <p className="mna-small mna-muted">Нуусан мөр: {off.map(i => i.title.mn).join(' · ')} <button type="button" className="mna-btn small ghost" onClick={() => onChange(items.map(i => ({ ...i, visible: true })))}>Харуулах</button></p>}</>;
}

/** Fact cards as one table: every name and value is open, nothing to unfold. Venue cards keep their value in c.venue. */
function FactsTable({ c, lang, update }: { c: Company; lang: CLang; update: (p: Partial<Company>) => void }) {
  const v = c.venue, facts = c.facts;
  const set = (i: number, patch: Partial<Item>) => update({ facts: facts.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
  const venue = (patch: Partial<Company['venue']>) => update({ venue: { ...v, ...patch } });
  const badMap = !!v.mapUrl && !validMapUrl(v.mapUrl);
  return <div className="mna-field">{`Мэдээллийн картууд · ${lang.toUpperCase()}`}
    <div className="mna-ab-facts">
      <div className="mna-ab-fact is-head" aria-hidden="true"><span>Нэр</span><span>Утга</span></div>
      {facts.map((it, i) => {
        const builtIn = isVenueFact(it.id), name = it.title[lang] || it.title.mn || VENUE_FACT_LABEL[it.id] || '(нэргүй)';
        const hint = 'Хоосон бол харагдахгүй';
        return <div key={it.id} className={`mna-ab-fact${it.visible ? '' : ' is-off'}`}>
          <input aria-label={`${i + 1}. Нэр`} value={it.title[lang]} placeholder={VENUE_FACT_LABEL[it.id] || 'Жишээ: Байгуулагдсан'} onChange={e => set(i, { title: { ...it.title, [lang]: e.target.value } })} />
          <div className="mna-ab-fact-val">
            {it.id === 'venue-capacity' ? <input aria-label={`${name}: утга`} inputMode="numeric" value={v.capacity} maxLength={15} placeholder={`Хүний тоо. ${hint}`} onChange={e => venue({ capacity: e.target.value.replace(/[^\d\s–—-]/g, '') })} />
              : it.id === 'venue-hours' ? <input aria-label={`${name}: утга`} value={v.hours[lang]} placeholder={hint} onChange={e => venue({ hours: { ...v.hours, [lang]: e.target.value } })} />
              : it.id === 'venue-location' ? <>
                <input aria-label={`${name}: хаяг`} value={v.address[lang]} placeholder={`Хаяг. ${hint}`} onChange={e => venue({ address: { ...v.address, [lang]: e.target.value } })} />
                <input aria-label={`${name}: Google Maps холбоос`} value={v.mapUrl} maxLength={300} placeholder="Google Maps холбоос" aria-invalid={badMap || undefined} onChange={e => venue({ mapUrl: e.target.value.trim() })} />
                {badMap && <small>Google Maps холбоос (https://maps.app.goo.gl/… эсвэл https://www.google.com/maps/…) байх ёстой — хадгалахад хасагдана.</small>}
              </> : <input aria-label={`${name}: утга`} value={it.text[lang]} placeholder="Жишээ: 2014" onChange={e => set(i, { text: { ...it.text, [lang]: e.target.value } })} />}
          </div>
          <div className="mna-ab-fact-tools">
            <button type="button" className="mna-btn small ghost" title="Дээш" disabled={i === 0} onClick={() => update({ facts: move(facts, i, -1) })}>{Icon.up}</button>
            <button type="button" className="mna-btn small ghost" title="Доош" disabled={i === facts.length - 1} onClick={() => update({ facts: move(facts, i, 1) })}>{Icon.down}</button>
            <button type="button" className="mna-btn small ghost" title={it.visible ? 'Нуух' : 'Харуулах'} onClick={() => set(i, { visible: !it.visible })}>{it.visible ? Icon.eye : Icon.eyeOff}</button>
            {!builtIn && <button type="button" className="mna-btn small ghost" title="Устгах" onClick={() => { if (window.confirm(`“${name}”-г устгах уу? (Нийтлэхээс өмнө “Цуцлах”-аар буцаана.)`)) update({ facts: facts.filter((_, k) => k !== i) }); }}>{Icon.trash}</button>}
          </div>
        </div>;
      })}
      <button type="button" className="mna-btn small" style={{ alignSelf: 'flex-start' }} onClick={() => update({ facts: [...facts, newItem()] })}>{Icon.plus}Мөр нэмэх</button>
    </div>
  </div>;
}

function ItemsEditor({ kind, items, lang, onChange }: { kind: Kind; items: Item[]; lang: CLang; onChange: (v: Item[]) => void }) {
  // Only the long visa cards fold; every other list shows all its fields at once.
  const folds = kind === 'visa';
  const [open, setOpen] = useState<string | null>(null);
  const f = FIELDS[kind];
  // Visa cards keep their “last updated” date current unless the editor sets it.
  const set = (i: number, patch: Partial<Item>) => onChange(items.map((x, k) => (k === i ? { ...x, ...(kind === 'visa' && !('date' in patch) ? { date: today() } : {}), ...patch } : x)));
  return <div className="mna-stack" style={{ gap: 8 }}>
    {items.length === 0 && <p className="mna-small mna-muted">Одоогоор хоосон. Хоосон хэсэг сайт дээр харагдахгүй.</p>}
    {items.map((it, i) => {
      const isOpen = !folds || open === it.id;
      const title = it.title[lang] || it.title.mn || (it.image ? 'Зураг' : '(нэргүй)');
      const heading = <>{i + 1}. {it.date ? `${it.date} · ` : ''}{title}{!it.visible && <span className="mna-pill bad" style={{ marginLeft: 6 }}>нуусан</span>}{kind === 'visa' ? (it.published ? <span className="mna-pill ok" style={{ marginLeft: 6 }}>нийтэлсэн</span> : <span className="mna-pill warn" style={{ marginLeft: 6 }}>ноорог</span>) : it.active && <span className="mna-pill ok" style={{ marginLeft: 6 }}>идэвхтэй</span>}</>;
      return <div key={it.id} className="mna-card" style={{ padding: 10, opacity: it.visible ? 1 : .6 }}>
        <div className="mna-row" style={{ gap: 6, alignItems: 'center' }}>
          {folds ? <button type="button" className="mna-linkbtn" style={{ flex: 1, textAlign: 'left', fontWeight: 600 }} onClick={() => setOpen(isOpen ? null : it.id)} aria-expanded={isOpen}>{heading}</button>
            : <span style={{ flex: 1, fontWeight: 600 }}>{heading}</span>}
          <button type="button" className="mna-btn small ghost" title="Дээш" disabled={i === 0} onClick={() => onChange(move(items, i, -1))}>{Icon.up}</button>
          <button type="button" className="mna-btn small ghost" title="Доош" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, 1))}>{Icon.down}</button>
          <button type="button" className="mna-btn small ghost" title={it.visible ? 'Нуух' : 'Харуулах'} onClick={() => set(i, { visible: !it.visible })}>{it.visible ? Icon.eye : Icon.eyeOff}</button>
          <button type="button" className="mna-btn small ghost" title="Устгах" onClick={() => { if (window.confirm(`“${title}”-г устгах уу? (Нийтлэхээс өмнө “Цуцлах”-аар буцаана.)`)) onChange(items.filter((_, k) => k !== i)); }}>{Icon.trash}</button>
        </div>
        {isOpen && <div className={`mna-stack${f.includes('image') ? ' mna-ab-item' : ''}`} style={{ gap: 10, marginTop: 10 }}>
          {f.includes('published') && <label className="mna-row mna-small" style={{ fontWeight: 600 }}><input type="checkbox" checked={it.published} onChange={e => set(i, { published: e.target.checked })} />Нийтэлсэн — сайт дээр “Материал харах” идэвхжинэ (ноорог бол картанд “Мэдээлэл бэлтгэгдэж байна” гэж харагдана)</label>}
          {f.includes('date') && <Field label={FIELD_LABEL[kind]?.date || 'Он, огноо'} hint={kind === 'visa' ? undefined : 'Жишээ: 2014, 2015–2018, 2016 оноос'}><input value={it.date} maxLength={40} onChange={e => set(i, { date: e.target.value })} /></Field>}
          {f.includes('title') && <TriField label={FIELD_LABEL[kind]?.title || 'Гарчиг'} value={it.title} lang={lang} onChange={v => set(i, { title: v })} />}
          {f.includes('text') && <TriField label={FIELD_LABEL[kind]?.text || 'Тайлбар'} value={it.text} lang={lang} area onChange={v => set(i, { text: v })} />}
          {f.includes('extra') && <TriField label={FIELD_LABEL[kind]?.extra || 'Нэмэлт тайлбар'} value={it.extra} lang={lang} area onChange={v => set(i, { extra: v })} />}
          {f.includes('note') && <TriField label={FIELD_LABEL[kind]?.note || 'Нэмэлт тайлбар'} value={it.note} lang={lang} area onChange={v => set(i, { note: v })} />}
          {f.includes('tag') && <TriField label={FIELD_LABEL[kind]?.tag || 'Шошго'} value={it.tag} lang={lang} onChange={v => set(i, { tag: v })} />}
          {f.includes('icon') && <Field label="Дүрс (icon)" hint="Зураг оруулбал дүрсний оронд зураг харагдана."><select value={it.icon} onChange={e => set(i, { icon: e.target.value as Item['icon'] })}><option value="">—</option>{ICONS.map(n => <option key={n} value={n}>{n}</option>)}</select></Field>}
          {f.includes('image') && <aside><ImageField label={kind === 'gallery' ? 'Зураг (бодит компанийн зураг)' : 'Зураг (заавал биш)'} value={it.image} onChange={v => set(i, { image: v })} /></aside>}
          {f.includes('images') && <ImagesField label="Зургууд (бүх хэлэнд ижил)" value={it.images} onChange={v => set(i, { images: v })} hint="Материалын жагсаалтын зураг гэх мэт. Сайт дээр тайрахгүй, бүтнээр нь харуулна. Текст, зураг аль нэгийг эсвэл хоёуланг нь оруулж болно." />}
          {f.includes('doc') && <Field label={FIELD_LABEL[kind]?.doc || 'Холбогдох баримт (заавал биш)'} hint="https://… эсвэл /… холбоос"><input value={it.doc} onChange={e => set(i, { doc: e.target.value.trim() })} /></Field>}
          {f.includes('active') && <label className="mna-row mna-small"><input type="checkbox" checked={it.active} onChange={e => set(i, { active: e.target.checked })} />{FIELD_LABEL[kind]?.active || 'Одоо бүртгэж буй (бодит аялал байгаа үед л идэвхжүүлнэ)'}</label>}
        </div>}
      </div>;
    })}
    <button type="button" className="mna-btn small" style={{ alignSelf: 'flex-start' }} onClick={() => { const it = newItem(); onChange([...items, it]); setOpen(it.id); }}>{Icon.plus}{ITEM_NAME[kind]} нэмэх</button>
  </div>;
}

export default function CompaniesAdmin() {
  const draft = useCmsDraft('companies');
  // The company is chosen in the admin sidebar (?company=ogct … or group for the parent company).
  const wanted = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('company') || '';
  const [id, setId] = useState<CompanyId>(() => ((COMPANY_IDS as readonly string[]).includes(wanted) ? wanted as CompanyId : 'ogct'));
  // The parent company entry edits only its hero heading (it has no CMS company record of its own).
  const [group, setGroup] = useState(wanted === 'group');
  const shown = group ? 'group' : id;
  useEffect(() => {
    const on = (e: Event) => {
      const k = String((e as CustomEvent).detail || '');
      if (k === 'group') setGroup(true);
      else if ((COMPANY_IDS as readonly string[]).includes(k)) { setGroup(false); setId(k as CompanyId); }
    };
    window.addEventListener(OPEN_PAGE_EVENT, on);
    return () => window.removeEventListener(OPEN_PAGE_EVENT, on);
  }, []);
  useEffect(() => {
    const u = new URL(window.location.href);
    if (u.searchParams.get('company') !== shown) { u.searchParams.set('company', shown); window.history.replaceState(window.history.state, '', u); }
    window.dispatchEvent(new CustomEvent(PAGE_SHOWN_EVENT, { detail: shown }));
    document.querySelector('.mna-pf-body')?.scrollTo({ top: 0 });
  }, [shown]);
  const [lang, setLang] = useState<CLang>('mn');
  const [history, setHistory] = useState(false);
  // Raw form values while typing (the server trims and validates on save); reset when the draft reloads.
  const [forms, setForms] = useState<Partial<Record<CompanyId, Company>>>({});
  const [formRows, setFormRows] = useState(draft.rows);
  if (formRows !== draft.rows) { setFormRows(draft.rows); setForms({}); }
  const c: Company = forms[id] ?? readCompany(id, draft.value(ref(id)));
  const update = (patch: Partial<Company>) => {
    const next = { ...c, ...patch };
    setForms(f => ({ ...f, [id]: next }));
    draft.set(ref(id), JSON.stringify(next) === JSON.stringify(COMPANY_DEFAULTS[id]) ? null : JSON.stringify(next));
  };
  const setSection = (sid: SectionId, patch: Partial<Section>) => update({ sections: c.sections.map(s => (s.id === sid ? { ...s, ...patch } : s)) });
  const listed = c.sections.filter(s => !unusedSection(id, s));
  const counts: Record<string, number> = Object.fromEntries(LIST_SECTIONS.map(k => [k, c.items[k].filter(i => i.visible).length]));

  const groupHero = readGroupHero(draft.value(GROUP_REF));
  const setGroupHero = (h: HeroStyle) => draft.set(GROUP_REF, JSON.stringify(h) === JSON.stringify(HERO_AUTO) ? null : JSON.stringify({ hero: h }));
  const path = group ? GROUP_PATH : companyPath(id);

  const renderGroup = () => <>
      <Notice kind="info">“Үйл ажиллагаа” хуудасны “MONGOL NAMSHIN LLC” шүүлтүүрээр харагдах хэсгийн гарчиг. MN / EN / KO бүх хэлэнд ижил үйлчилнэ. Бичвэрийг “Хуудсууд → Үйл ажиллагаа”-аас засна.</Notice>
      <HeroSettings value={groupHero} hasLogo={false} onChange={setGroupHero} />
    </>;
  const renderBasic = () => <>
      <Field label="Компанийн нэр" hint="Бүх хэл дээр ижил."><input value={c.name} maxLength={80} onChange={e => update({ name: e.target.value })} /></Field>
      <ImageField label="Албан ёсны лого" value={c.logo} onChange={v => update({ logo: v })} hint="Зөвхөн албан ёсны лого оруулна. Хоосон бол нэр бичвэрээр харагдана." />
      <TriField label="Дээд шошго" value={c.kicker} lang={lang} onChange={v => update({ kicker: v })} />
      <TriField label="Товч танилцуулга" value={c.intro} lang={lang} area onChange={v => update({ intro: v })} />
      <ImageField label="Hero зураг" value={c.heroImage} onChange={v => update({ heroImage: v })} />
      <TriField label="Hero зургийн тайлбар (alt)" value={c.heroAlt} lang={lang} onChange={v => update({ heroAlt: v })} />
      <div className="mna-sep" />
      <h3>Гарчгийн байрлал, хэмжээ</h3>
      <Notice kind="info">MN / EN / KO бүх хэлэнд ижил үйлчилнэ. Өөрчлөлтийг баруун талын урьдчилсан харагдацаас шууд харна; Desktop / Mobile товчоор шалгана уу.</Notice>
      <HeroSettings value={c.hero} hasLogo={!!c.logo} onChange={h => update({ hero: h })} />
      <div className="mna-sep" />
      <h3>Онцлох статус</h3>
      <p className="mna-small mna-muted">Нэрийн доор товч тодруулга, танилцуулгын эхний догол мөр болж харагдана.</p>
      <label className="mna-row mna-small" style={{ fontWeight: 600 }}><input type="checkbox" checked={c.status.on} onChange={e => update({ status: { ...c.status, on: e.target.checked } })} />Сайт дээр харуулах</label>
      {/* Only EZ-VISA can claim an official visa status, so only its page carries this warning. */}
      {id === 'ezvisa' && <Notice kind="warn">Албан ёсны томилгооны баримт эсвэл албан ёсны эх сурвалжаар (ж: visaforkorea.mn → Албан ёсны төлөөлөн гүйцэтгэх байгууллагууд) хүчинтэй эсэхийг шалгасны дараа л асаана уу. Асаахаас өмнө “Түгээмэл асуулт” хэсгийн “Та нар элчин сайдын яамны төлөөлөгч мөн үү? — Үгүй” гэсэн хариултыг шинэчилнэ үү, эс бөгөөс хоорондоо зөрнө.</Notice>}
      <TriField label="Статусын бичвэр" value={c.status.text} lang={lang} area onChange={v => update({ status: { ...c.status, text: v } })} />
    </>;
  // MN_COMPANY_ABOUT_FORM_V1: everything the “about” block shows on the site, in site order, picture on the right.
  const renderAbout = (section: Section) => <div className="mna-ab">
    <div className="mna-stack" style={{ gap: 18 }}>
      <TriField label="Гарчиг" value={section.title} lang={lang} onChange={t => setSection('about', { title: t })} />
      {Object.values(section.intro).some(Boolean) && <TriField label="Гарчгийн доорх тайлбар" value={section.intro} lang={lang} onChange={t => setSection('about', { intro: t })} />}
      <TriField label="Тайлбар" value={c.aboutText} lang={lang} area onChange={v => update({ aboutText: v })} hint="Хоосон мөр үлдээвэл шинэ догол мөр эхэлнэ." />
      <LinesEditor key={id} items={c.items.about} lang={lang} onChange={v => update({ items: { ...c.items, about: v } })} />
      <FactsTable c={c} lang={lang} update={update} />
      <TriField label="Анхааруулга (заавал биш)" value={c.notice} lang={lang} onChange={v => update({ notice: v })} hint="Хоосон бол харагдахгүй." />
    </div>
    <aside><ImageField label="Танилцуулгын зураг" value={c.aboutImage} onChange={v => update({ aboutImage: v })} /></aside>
  </div>;
  const renderSection = (section: Section) => {
    const sIndex = listed.indexOf(section);
    const moveSection = (d: -1 | 1) => {
      const other = listed[sIndex + d];
      if (!other) return;
      const i = c.sections.indexOf(section), j = c.sections.indexOf(other);
      const next = [...c.sections]; [next[i], next[j]] = [next[j], next[i]];
      update({ sections: next });
    };
    const list = section.id !== 'about' && (LIST_SECTIONS as readonly string[]).includes(section.id) ? section.id as Kind : null;
    const v = c.venue, so = c.social;
    const socialWarn = (k: 'facebook' | 'instagram') => (so[k] && !validSocialUrl(k, so[k]) ? `${k === 'facebook' ? 'facebook.com' : 'instagram.com'} хаяг байх ёстой — хадгалахад хасагдана.` : undefined);
    return <>
      <div className="mna-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="mna-small mna-muted">Хуудсан дээрх дараалал</span>
        <div className="mna-actions">
          <button type="button" className="mna-btn small ghost" title="Дээш" disabled={sIndex === 0} onClick={() => moveSection(-1)}>{Icon.up}</button>
          <button type="button" className="mna-btn small ghost" title="Доош" disabled={sIndex === listed.length - 1} onClick={() => moveSection(1)}>{Icon.down}</button>
        </div>
      </div>
      <label className="mna-row mna-small"><input type="checkbox" checked={section.visible} onChange={e => setSection(section.id, { visible: e.target.checked })} />Сайт дээр харуулах</label>
      {section.id === 'about' ? renderAbout(section) : <>
        <TriField label="Хэсгийн гарчиг" value={section.title} lang={lang} onChange={t => setSection(section.id, { title: t })} />
        <TriField label="Хэсгийн тайлбар" value={section.intro} lang={lang} area onChange={t => setSection(section.id, { intro: t })} hint="Хоосон бол харагдахгүй." />
      </>}
      {section.id === 'tours' && <Notice kind="info">“Аялал, хөтөлбөр” хэсгийн нийтлэгдсэн, эхлэх огноо нь өнөөдрөөс хойш аяллууд автоматаар харагдана. Дууссан аялал харагдахгүй.</Notice>}
      {section.id === 'news' && <Notice kind="info">Энэ компанид холбогдсон, нийтлэгдсэн мэдээ “Мэдээ” цэснээс (Холбогдох компани талбараар) автоматаар харагдана. Мэдээгүй үед хэсэг сайт дээр харагдахгүй.</Notice>}
      {section.id === 'visa' && <Notice kind="warn">Хуучин хураамж, банкны данс, шалгуурыг баталгаажуулалгүй оруулахгүй. Карт бүрийг нээж текст ба/эсвэл зураг оруулаад, ЭСЯ / KVAC-ийн одоогийн мэдээлэлтэй тулгасны дараа “Нийтэлсэн”-ийг сонгоно. Ноорог эсвэл хоосон карт сайт дээр “Мэдээлэл бэлтгэгдэж байна” гэж харагдах бөгөөд цонх нээгдэхгүй. Утас, “Зөвлөгөө авах” товч нь “Холбоо барих, сошиал” хэсгийн мэдээллийг ашиглана.</Notice>}
      {section.id === 'visa' && <>
        <h3 style={{ marginTop: 6 }}>Албан ёсны материалын жагсаалтын холбоос</h3>
        <p className="mna-small mna-muted">Дөрвөн картын доор том товч болж харагдана, шинэ tab-д нээгдэнэ. Хаягийг хоосон болговол товч харагдахгүй.</p>
        <Field label="Холбоос (https://)" hint={c.visaLink.url && !/^https:\/\/\S+$/.test(c.visaLink.url) ? 'https:// хаяг байх ёстой — хадгалахад хасагдана.' : undefined}><input type="url" value={c.visaLink.url} maxLength={500} onChange={e => update({ visaLink: { ...c.visaLink, url: e.target.value.trim() } })} /></Field>
        <TriField label="Товчны бичвэр" value={c.visaLink.label} lang={lang} onChange={v => update({ visaLink: { ...c.visaLink, label: v } })} />
        <TriField label="Товчны өмнөх тайлбар" value={c.visaLink.text} lang={lang} area onChange={v => update({ visaLink: { ...c.visaLink, text: v } })} />
      </>}
      {section.id === 'gallery' && <Notice kind="warn">Зөвхөн компанийн бодит зургийг оруулна уу. Зураггүй бол хэсэг сайт дээр харагдахгүй.</Notice>}
      {section.id === 'venue' && <>
        <Notice kind="info">Мэдэгдэхгүй мэдээллийг хоосон үлдээнэ үү — хоосон талбар сайт дээр харагдахгүй. Хүчин чадал, цагийн хуваарь, хаяг, Google Maps товч нь танилцуулгын хэсгийн мэдээллийн картуудад харагдана (гарчиг, дараалал, нуухыг “Танилцуулга → Мэдээллийн картууд”-аас).</Notice>
        <div className="mna-grid mna-grid-2">
          <Field label="Хүлээн авах хүчин чадал (хүн)" hint="Жишээ: 60 эсвэл 50–60"><input inputMode="numeric" value={v.capacity} maxLength={15} onChange={e => update({ venue: { ...v, capacity: e.target.value.replace(/[^\d\s–—-]/g, '') } })} /></Field>
          <Field label="Хаалттай арга хэмжээ (хүн)"><input inputMode="numeric" value={v.privateCapacity} onChange={e => update({ venue: { ...v, privateCapacity: e.target.value.replace(/\D/g, '') } })} /></Field>
        </div>
        <TriField label="Суудлын мэдээлэл" value={v.seating} lang={lang} onChange={t => update({ venue: { ...v, seating: t } })} />
        <TriField label="Цагийн хуваарь" value={v.hours} lang={lang} onChange={t => update({ venue: { ...v, hours: t } })} />
        <TriField label="Хаяг" value={v.address} lang={lang} onChange={t => update({ venue: { ...v, address: t } })} />
        <Field label="Google Maps холбоос" hint={v.mapUrl && !validMapUrl(v.mapUrl) ? 'Google Maps холбоос (https://maps.app.goo.gl/… эсвэл https://www.google.com/maps/…) байх ёстой — хадгалахад хасагдана.' : '“Газрын зураг дээр харах” товч шинэ tab-д нээнэ. Хоосон бол товч харагдахгүй.'}><input value={v.mapUrl} maxLength={300} onChange={e => update({ venue: { ...v, mapUrl: e.target.value.trim() } })} /></Field>
        <Field label="Утас"><input value={v.phone} onChange={e => update({ venue: { ...v, phone: e.target.value } })} /></Field>
        <Field label="Захиалгын холбоо барих" hint="Нэр, утас эсвэл тайлбар"><input value={v.reservation} maxLength={200} onChange={e => update({ venue: { ...v, reservation: e.target.value } })} /></Field>
      </>}
      {section.id === 'contact' && <>
        {id === 'balida' && <Notice kind="info">Энд оруулсан утас, Facebook, Instagram, и-мэйл нь BALIDA-гийн цэсний хуудсын “Захиалга өгөх”, “Ширээ захиалах” хэсэгт ашиглагдана. Хоосон бол тэнд группийн мэдээлэл орлохгүй.</Notice>}
        <Field label="Facebook (https://facebook.com/…)" hint={socialWarn('facebook') || 'Хоосон бол дүрс харагдахгүй (эсвэл группийн Facebook).'}><input value={so.facebook} onChange={e => update({ social: { ...so, facebook: e.target.value.trim() } })} /></Field>
        <Field label="Instagram (https://instagram.com/…)" hint={socialWarn('instagram')}><input value={so.instagram} onChange={e => update({ social: { ...so, instagram: e.target.value.trim() } })} /></Field>
        <div className="mna-grid mna-grid-2">
          <Field label="Утас"><input value={so.phone} onChange={e => update({ social: { ...so, phone: e.target.value } })} /></Field>
          <Field label="И-мэйл"><input value={so.email} onChange={e => update({ social: { ...so, email: e.target.value.trim() } })} /></Field>
        </div>
        <Field label="“Хүсэлт илгээх” товчны холбоос" hint="Жишээ: /contact. Хоосон бол товч харагдахгүй."><input value={so.inquiry} onChange={e => update({ social: { ...so, inquiry: e.target.value.trim() } })} /></Field>
        <label className="mna-row mna-small"><input type="checkbox" checked={c.groupContact} onChange={e => update({ groupContact: e.target.checked })} />Өөрийн мэдээлэл хоосон үед Монгол Намшин группийн утас, и-мэйл, сошиалыг (группийнх гэж тэмдэглэн) харуулах</label>
      </>}
      {list && <><div className="mna-sep" /><h3>{ITEM_NAME[list]}ууд ({c.items[list].length})</h3>
        <ItemsEditor key={`${id}-${list}`} kind={list} items={c.items[list]} lang={lang} onChange={items => update({ items: { ...c.items, [list]: items } })} /></>}
    </>;
  };

  const title = group ? 'Монгол Намшин ХХК' : LABEL[id];
  // Each part opens and closes on its own; only the first starts open, so the page reads as a short list.
  const card = (key: string, heading: string, note: ReactNode, body: ReactNode, hidden = false, first = false) =>
    <div className="mna-form" key={`${shown}-${key}`}><details className={`mna-form-card mna-co-card${hidden ? ' is-hidden' : ''}`} open={first}>
      <summary className="mna-form-head mna-form-toggle"><div><h2>{heading}</h2>{note && <p>{note}</p>}</div>
        {hidden ? <span className="mna-pill bad">Сайтад нуусан</span> : <span className="mna-pill ok">Харагдаж байна</span>}
        <span className="mna-cardbox-chev" aria-hidden="true" /></summary>
      <div className="mna-stack mna-pf-fields">{body}</div>
    </details></div>;
  return <div className="mna-editor is-form is-pageform">
    <section className="mna-editor-center">
      <div className="mna-toolbar">
        <div className="mna-pf-title"><h1>{title}</h1><a href={path} target="_blank" rel="noreferrer" title="Сайт дээр нээх">{path} {Icon.external}</a></div>
        <span className="mna-top-spacer" style={{ flex: 1 }} />
        <LangTabs value={lang} onChange={setLang} />
      </div>
      {draft.error && <div style={{ padding: 10 }}><Notice kind="bad">{draft.error} <button className="mna-btn small" onClick={() => void draft.load()}>Дахин</button></Notice></div>}
      <div className="mna-pf-body">
        {!draft.rows ? <div className="mna-pf-card"><Spinner label="Ачааллаж байна…" /></div> : group
          ? card('group', 'Гарчгийн байрлал, хэмжээ', null, renderGroup(), false, true)
          : <>
            {card('basic', 'Hero ба үндсэн мэдээлэл', <>Бичвэрийг <b>{lang.toUpperCase()}</b> хэлээр засаж байна. Хэлийг дээрээс солино.</>, renderBasic(), false, true)}
            {listed.map(sec => card(sec.id, SECTION_LABEL[sec.id] + (sec.id !== 'about' && sec.id in counts ? ` (${counts[sec.id]})` : ''), null, renderSection(sec), !sec.visible))}
          </>}
        {draft.rows && <div className="mna-pf-save">
          <span className="mna-small mna-muted">Өөрчлөлт бүр эхлээд ноорог болно. “Нийтлэх” дарах хүртэл сайт өөрчлөгдөхгүй.</span>
          <div className="mna-pf-actions"><PublishBar draft={draft} label="Компанийн хуудсууд" onHistory={() => setHistory(true)} /></div>
        </div>}
      </div>
    </section>
    {history && <HistoryDialog scope="companies" onClose={() => setHistory(false)} onRestored={() => void draft.load()} />}
  </div>;
}
