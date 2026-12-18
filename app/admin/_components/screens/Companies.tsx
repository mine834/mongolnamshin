'use client';
// Admin → Компаниуд: editor for the four company detail pages (/services/<slug>).
// Same layout, draft/publish flow and preview as the page editor; one CMS record per company (lib/company-content.ts).
import { useState, type ReactNode } from 'react';
import {
  COMPANY, COMPANY_DEFAULTS, COMPANY_IDS, COMPANY_ROUTE, GROUP_HERO, HERO_AUTO, HERO_LIMITS, ICONS, LIST_SECTIONS, MAX_ITEM_IMAGES, companyPath, isVenueFact, readCompany, readGroupHero, validMapUrl,
  type CLang, type Company, type CompanyId, type HeroStyle, type Item, type ListSection, type Section, type SectionId, type Tri,
} from '../../../../lib/company-content';
import { validSocialUrl } from '../../../../lib/cms-shared';
import { HistoryDialog, PreviewFrame, PublishBar, useCmsDraft } from '../cms';
import { MediaPicker } from '../MediaPicker';
import { ImageUpload } from '../PageEditor';
import { Field, Icon, LangTabs, Notice, Spinner } from '../ui';

const LABEL: Record<CompanyId, string> = { ogct: 'OGCT LLC', balida: 'BALIDA Casual Pub', ezvisa: 'EZ-VISA & TOUR', gmt: 'Good Morning Tour' };
const SECTION_LABEL: Record<SectionId, string> = {
  about: 'Танилцуулга', venue: 'Байршил, багтаамж, цаг', services: 'Үйлчилгээний картууд', categories: 'Аяллын төрлүүд',
  tours: 'Одоогийн аяллууд (автомат)', extras: 'Нэмэлт үйлчилгээ', process: 'Үйлчилгээний алхам', timeline: 'Түүх / timeline',
  gallery: 'Зургийн цомог', faq: 'Түгээмэл асуулт (FAQ)', contact: 'Холбоо барих, сошиал',
  visa: 'Визийн материалын мэдээлэл', news: 'Мэдээ (Мэдээ хэсгээс автомат)',
};
const ITEM_NAME: Record<ListSection | 'facts', string> = { about: 'Гол чиглэл', services: 'Үйлчилгээ', categories: 'Ангилал', extras: 'Үйлчилгээ', process: 'Алхам', timeline: 'Үйл явдал', gallery: 'Зураг', faq: 'Асуулт', facts: 'Тоон мэдээлэл', visa: 'Визийн карт' };
type Kind = ListSection | 'facts';
const FIELDS: Record<Kind, ('icon' | 'image' | 'images' | 'title' | 'text' | 'note' | 'extra' | 'date' | 'tag' | 'doc' | 'active' | 'published')[]> = {
  about: ['title'], services: ['icon', 'image', 'title', 'text'], extras: ['icon', 'image', 'title', 'text'],
  categories: ['icon', 'image', 'title', 'text', 'active'], process: ['icon', 'title', 'text'],
  timeline: ['date', 'tag', 'title', 'text', 'image', 'doc'], gallery: ['image', 'title', 'tag'], faq: ['title', 'text'], facts: ['title', 'text'],
  visa: ['published', 'icon', 'title', 'tag', 'text', 'extra', 'note', 'images', 'date', 'doc'],
};
const FIELD_LABEL: Partial<Record<Kind, Partial<Record<'title' | 'text' | 'tag' | 'note' | 'extra' | 'date' | 'doc' | 'active', string>>>> = {
  visa: { title: 'Гарчиг (визийн төрөл)', tag: 'Дэд гарчиг (заавал биш)', text: 'Материалын жагсаалт (мөр бүрт нэг материал)', extra: 'Нэмэлт тайлбар (заавал биш)', note: 'Анхаарах зүйлс (мөр бүрт нэг)', date: 'Сүүлд шинэчилсэн огноо (засахад автоматаар өнөөдрөөр)', doc: 'Эх сурвалж (ЭСЯ, KVAC зэрэг албан ёсны хуудасны холбоос)' },
  gallery: { title: 'Тайлбар (caption)', tag: 'Ангилал (жишээ: Дотоод орчин, Хоол)' }, faq: { title: 'Асуулт', text: 'Хариулт' },
  facts: { title: 'Нэр (жишээ: Байгуулагдсан)', text: 'Утга (жишээ: 2014)' }, timeline: { tag: 'Шошго (жишээ: Түүхэн үйл ажиллагаа)' },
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
  return <Field label={label} hint={hint}>
    <div className="mna-stack" style={{ gap: 8 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value ? <img className="mna-img-preview" src={value} alt="" /> : <span className="mna-small mna-muted">Зураг байхгүй</span>}
      <input type="url" placeholder="https://…" value={value} onChange={e => onChange(e.target.value.trim())} />
      <div className="mna-actions">
        <button type="button" className="mna-btn small" onClick={() => setPicker(true)}>{Icon.media}Зургийн сангаас</button>
        {value && <button type="button" className="mna-btn small ghost" onClick={() => onChange('')}>{Icon.trash}Арилгах</button>}
      </div>
      <ImageUpload allLangs onUploaded={onChange} />
    </div>
    {picker && <MediaPicker onClose={() => setPicker(false)} onSelect={url => { onChange(url); setPicker(false); }} />}
  </Field>;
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
  return <Field label={`${label} (${value.length}/${MAX_ITEM_IMAGES})`} hint={hint}>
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
        <ImageUpload allLangs onUploaded={url => onChange([...value, url].slice(0, MAX_ITEM_IMAGES))} /></>}
    </div>
    {picker !== null && <MediaPicker onClose={() => setPicker(null)} onSelect={put} />}
  </Field>;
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

function ItemsEditor({ kind, items, lang, onChange, special }: { kind: Kind; items: Item[]; lang: CLang; onChange: (v: Item[]) => void;
  /** Built-in cards (facts filled from the venue fields): own value editor, cannot be deleted. */
  special?: (it: Item) => ReactNode }) {
  const [open, setOpen] = useState<string | null>(null);
  const f = FIELDS[kind];
  // Visa cards keep their “last updated” date current unless the editor sets it.
  const set = (i: number, patch: Partial<Item>) => onChange(items.map((x, k) => (k === i ? { ...x, ...(kind === 'visa' && !('date' in patch) ? { date: today() } : {}), ...patch } : x)));
  return <div className="mna-stack" style={{ gap: 8 }}>
    {items.length === 0 && <p className="mna-small mna-muted">Одоогоор хоосон. Хоосон хэсэг сайт дээр харагдахгүй.</p>}
    {items.map((it, i) => {
      const isOpen = open === it.id;
      const builtIn = kind === 'facts' && isVenueFact(it.id);
      const title = it.title[lang] || it.title.mn || (builtIn ? VENUE_FACT_LABEL[it.id] : '') || (it.image ? 'Зураг' : '(нэргүй)');
      return <div key={it.id} className="mna-card" style={{ padding: 10, opacity: it.visible ? 1 : .6 }}>
        <div className="mna-row" style={{ gap: 6, alignItems: 'center' }}>
          <button type="button" className="mna-linkbtn" style={{ flex: 1, textAlign: 'left', fontWeight: 600 }} onClick={() => setOpen(isOpen ? null : it.id)} aria-expanded={isOpen}>
            {i + 1}. {it.date ? `${it.date} · ` : ''}{title}{!it.visible && <span className="mna-pill bad" style={{ marginLeft: 6 }}>нуусан</span>}{kind === 'visa' ? (it.published ? <span className="mna-pill ok" style={{ marginLeft: 6 }}>нийтэлсэн</span> : <span className="mna-pill warn" style={{ marginLeft: 6 }}>ноорог</span>) : it.active && <span className="mna-pill ok" style={{ marginLeft: 6 }}>идэвхтэй</span>}
          </button>
          <button type="button" className="mna-btn small ghost" title="Дээш" disabled={i === 0} onClick={() => onChange(move(items, i, -1))}>{Icon.up}</button>
          <button type="button" className="mna-btn small ghost" title="Доош" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, 1))}>{Icon.down}</button>
          <button type="button" className="mna-btn small ghost" title={it.visible ? 'Нуух' : 'Харуулах'} onClick={() => set(i, { visible: !it.visible })}>{it.visible ? Icon.eye : Icon.eyeOff}</button>
          {!builtIn && <button type="button" className="mna-btn small ghost" title="Устгах" onClick={() => { if (window.confirm(`“${title}”-г устгах уу? (Нийтлэхээс өмнө “Цуцлах”-аар буцаана.)`)) onChange(items.filter((_, k) => k !== i)); }}>{Icon.trash}</button>}
        </div>
        {isOpen && builtIn && <div className="mna-stack" style={{ gap: 10, marginTop: 10 }}>
          <TriField label="Картын гарчиг" value={it.title} lang={lang} onChange={v => set(i, { title: v })} hint={`Хоосон бол: “${VENUE_FACT_LABEL[it.id]}”`} />
          {special?.(it)}
        </div>}
        {isOpen && !builtIn && <div className="mna-stack" style={{ gap: 10, marginTop: 10 }}>
          {f.includes('published') && <label className="mna-row mna-small" style={{ fontWeight: 600 }}><input type="checkbox" checked={it.published} onChange={e => set(i, { published: e.target.checked })} />Нийтэлсэн — сайт дээр “Материал харах” идэвхжинэ (ноорог бол картанд “Мэдээлэл бэлтгэгдэж байна” гэж харагдана)</label>}
          {f.includes('date') && <Field label={FIELD_LABEL[kind]?.date || 'Он, огноо'} hint={kind === 'visa' ? undefined : 'Жишээ: 2014, 2015–2018, 2016 оноос'}><input value={it.date} maxLength={40} onChange={e => set(i, { date: e.target.value })} /></Field>}
          {f.includes('title') && <TriField label={FIELD_LABEL[kind]?.title || 'Гарчиг'} value={it.title} lang={lang} onChange={v => set(i, { title: v })} />}
          {f.includes('text') && <TriField label={FIELD_LABEL[kind]?.text || 'Тайлбар'} value={it.text} lang={lang} area={kind !== 'facts'} onChange={v => set(i, { text: v })} />}
          {f.includes('extra') && <TriField label={FIELD_LABEL[kind]?.extra || 'Нэмэлт тайлбар'} value={it.extra} lang={lang} area onChange={v => set(i, { extra: v })} />}
          {f.includes('note') && <TriField label={FIELD_LABEL[kind]?.note || 'Нэмэлт тайлбар'} value={it.note} lang={lang} area onChange={v => set(i, { note: v })} />}
          {f.includes('tag') && <TriField label={FIELD_LABEL[kind]?.tag || 'Шошго'} value={it.tag} lang={lang} onChange={v => set(i, { tag: v })} />}
          {f.includes('icon') && <Field label="Дүрс (icon)" hint="Зураг оруулбал дүрсний оронд зураг харагдана."><select value={it.icon} onChange={e => set(i, { icon: e.target.value as Item['icon'] })}><option value="">—</option>{ICONS.map(n => <option key={n} value={n}>{n}</option>)}</select></Field>}
          {f.includes('image') && <ImageField label={kind === 'gallery' ? 'Зураг (бодит компанийн зураг)' : 'Зураг (заавал биш)'} value={it.image} onChange={v => set(i, { image: v })} />}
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
  const [id, setId] = useState<CompanyId>('ogct');
  // The parent company entry edits only its hero heading (it has no CMS company record of its own).
  const [group, setGroup] = useState(false);
  const [sel, setSel] = useState<'basic' | SectionId>('basic');
  const [lang, setLang] = useState<CLang>('mn');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [reload, setReload] = useState(0);
  const [history, setHistory] = useState(false);
  const [showLeft, setShowLeft] = useState(false);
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
  const section = sel === 'basic' ? null : listed.find(s => s.id === sel) || null;
  const sIndex = section ? listed.indexOf(section) : -1;
  /** Move the selected section past its listed neighbour (unlisted slots keep their place). */
  const moveSection = (d: -1 | 1) => {
    const other = listed[sIndex + d];
    if (!section || !other) return;
    const i = c.sections.indexOf(section), j = c.sections.indexOf(other);
    const next = [...c.sections]; [next[i], next[j]] = [next[j], next[i]];
    update({ sections: next });
  };
  const counts: Record<string, number> = Object.fromEntries(LIST_SECTIONS.map(k => [k, c.items[k].filter(i => i.visible).length]));

  const groupHero = readGroupHero(draft.value(GROUP_REF));
  const setGroupHero = (h: HeroStyle) => draft.set(GROUP_REF, JSON.stringify(h) === JSON.stringify(HERO_AUTO) ? null : JSON.stringify({ hero: h }));
  const path = group ? GROUP_PATH : companyPath(id);

  let inspector: ReactNode;
  if (group) {
    inspector = <>
      <h3>Монгол Намшин ХХК · Гарчгийн байрлал, хэмжээ</h3>
      <Notice kind="info">“Үйл ажиллагаа” хуудасны “MONGOL NAMSHIN LLC” шүүлтүүрээр харагдах хэсгийн гарчиг. MN / EN / KO бүх хэлэнд ижил үйлчилнэ. Бичвэрийг “Хуудсууд → Үйл ажиллагаа”-аас засна.</Notice>
      <HeroSettings value={groupHero} hasLogo={false} onChange={setGroupHero} />
    </>;
  } else if (!section) {
    inspector = <>
      <h3>Hero ба үндсэн мэдээлэл</h3>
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
      <Notice kind="warn">Албан ёсны томилгооны баримт эсвэл албан ёсны эх сурвалжаар (ж: visaforkorea.mn → Албан ёсны төлөөлөн гүйцэтгэх байгууллагууд) хүчинтэй эсэхийг шалгасны дараа л асаана уу.{id === 'ezvisa' && ' Асаахаас өмнө “Түгээмэл асуулт” хэсгийн “Та нар элчин сайдын яамны төлөөлөгч мөн үү? — Үгүй” гэсэн хариултыг шинэчилнэ үү, эс бөгөөс хоорондоо зөрнө.'}</Notice>
      <TriField label="Статусын бичвэр" value={c.status.text} lang={lang} area onChange={v => update({ status: { ...c.status, text: v } })} />
      <div className="mna-sep" />
      <h3>Танилцуулгын хэсэг</h3>
      <TriField label="Танилцуулга бичвэр" value={c.aboutText} lang={lang} area onChange={v => update({ aboutText: v })} hint="Хоосон мөрөөр тусгаарласан хэсэг тусдаа догол мөр болно." />
      <ImageField label="Танилцуулгын зураг" value={c.aboutImage} onChange={v => update({ aboutImage: v })} />
      <TriField label="Анхааруулга / тайлбар" value={c.notice} lang={lang} area onChange={v => update({ notice: v })} hint="Хоосон бол харагдахгүй." />
      <h3 style={{ marginTop: 6 }}>Мэдээллийн картууд</h3>
      <p className="mna-small mna-muted">Картын гарчиг, утга, харуулах/нуух (нүд), дарааллыг (сум) энд засна. Хүчин чадал, ажиллах цаг, байршил нь утгаа оруулсан үед л харагдана.</p>
      <ItemsEditor kind="facts" items={c.facts} lang={lang} onChange={v => update({ facts: v })} special={it => {
        const v = c.venue;
        if (it.id === 'venue-capacity') return <Field label="Утга (хүн)" hint="Жишээ: 60 эсвэл 50–60. Хоосон бол карт харагдахгүй."><input inputMode="numeric" value={v.capacity} maxLength={15} onChange={e => update({ venue: { ...v, capacity: e.target.value.replace(/[^\d\s–—-]/g, '') } })} /></Field>;
        if (it.id === 'venue-hours') return <TriField label="Утга (цагийн хуваарь)" value={v.hours} lang={lang} onChange={t => update({ venue: { ...v, hours: t } })} hint="Хоосон бол карт харагдахгүй." />;
        return <>
          <TriField label="Хаяг" value={v.address} lang={lang} onChange={t => update({ venue: { ...v, address: t } })} />
          <Field label="Google Maps холбоос" hint={v.mapUrl && !validMapUrl(v.mapUrl) ? 'Google Maps холбоос (https://maps.app.goo.gl/… эсвэл https://www.google.com/maps/…) байх ёстой — хадгалахад хасагдана.' : 'Хаяг, холбоос хоёул хоосон бол карт харагдахгүй.'}><input value={v.mapUrl} maxLength={300} onChange={e => update({ venue: { ...v, mapUrl: e.target.value.trim() } })} /></Field>
        </>;
      }} />
    </>;
  } else {
    const list = (LIST_SECTIONS as readonly string[]).includes(section.id) ? section.id as ListSection : null;
    const v = c.venue, so = c.social;
    const socialWarn = (k: 'facebook' | 'instagram') => (so[k] && !validSocialUrl(k, so[k]) ? `${k === 'facebook' ? 'facebook.com' : 'instagram.com'} хаяг байх ёстой — хадгалахад хасагдана.` : undefined);
    inspector = <>
      <div className="mna-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0 }}>{SECTION_LABEL[section.id]}</h3>
        <div className="mna-actions">
          <button type="button" className="mna-btn small ghost" title="Дээш" disabled={sIndex === 0} onClick={() => moveSection(-1)}>{Icon.up}</button>
          <button type="button" className="mna-btn small ghost" title="Доош" disabled={sIndex === listed.length - 1} onClick={() => moveSection(1)}>{Icon.down}</button>
        </div>
      </div>
      <label className="mna-row mna-small"><input type="checkbox" checked={section.visible} onChange={e => setSection(section.id, { visible: e.target.checked })} />Сайт дээр харуулах</label>
      <TriField label="Хэсгийн гарчиг" value={section.title} lang={lang} onChange={t => setSection(section.id, { title: t })} />
      <TriField label="Хэсгийн тайлбар" value={section.intro} lang={lang} area onChange={t => setSection(section.id, { intro: t })} hint="Хоосон бол харагдахгүй." />
      {section.id === 'about' && <Notice kind="info">Танилцуулгын бичвэр, зураг, тоон мэдээллийг “Hero ба үндсэн мэдээлэл”-ээс засна.</Notice>}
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
        <Notice kind="info">Мэдэгдэхгүй мэдээллийг хоосон үлдээнэ үү — хоосон талбар сайт дээр харагдахгүй. Хүчин чадал, цагийн хуваарь, хаяг, Google Maps товч нь танилцуулгын хэсгийн мэдээллийн картуудад харагдана (гарчиг, дараалал, нуухыг “Hero ба үндсэн мэдээлэл → Мэдээллийн картууд”-аас).</Notice>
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
  }

  return <div className={`mna-editor${showLeft ? ' show-left' : ''}`}>
    <aside className="mna-editor-left" aria-label="Компани ба хэсгүүд">
      <div className="mna-tree-label">Компаниуд</div>
      <div className="mna-tree">{COMPANY_IDS.map(x => <button key={x} type="button" className={`mna-tree-page${!group && x === id ? ' is-active' : ''}`} onClick={() => { setGroup(false); setId(x); setSel('basic'); setShowLeft(false); }}>
        {LABEL[x]}{draft.isChanged(ref(x)) && <span className="mna-pill warn" style={{ marginLeft: 6 }}>●</span>}<span className="mna-small mna-muted" style={{ display: 'block', fontWeight: 400 }}>{companyPath(x)}</span></button>)}
        <button type="button" className={`mna-tree-page${group ? ' is-active' : ''}`} onClick={() => { setGroup(true); setShowLeft(false); }}>
          Монгол Намшин ХХК{draft.isChanged(GROUP_REF) && <span className="mna-pill warn" style={{ marginLeft: 6 }}>●</span>}<span className="mna-small mna-muted" style={{ display: 'block', fontWeight: 400 }}>{GROUP_PATH} · гарчиг</span></button>
      </div>
      {!group && <><div className="mna-tree-label">Хэсгүүд (дэлгэцийн дарааллаар)</div>
      <div className="mna-sections">
        <button type="button" className={`mna-section-btn${sel === 'basic' ? ' is-active' : ''}`} onClick={() => { setSel('basic'); setShowLeft(false); }}><span className="num">★</span><span className="grow">Hero ба үндсэн мэдээлэл</span></button>
        {listed.map((s, i) => <button key={s.id} type="button" className={`mna-section-btn${sel === s.id ? ' is-active' : ''}${s.visible ? '' : ' is-hidden'}`} onClick={() => { setSel(s.id); setShowLeft(false); }}>
          <span className="num">{i + 1}</span><span className="grow">{SECTION_LABEL[s.id]}{s.id in counts ? ` (${counts[s.id]})` : ''}</span>
          {!s.visible && <span className="mna-pill bad">нуусан</span>}
        </button>)}
      </div></>}
    </aside>
    <section className="mna-editor-center">
      <div className="mna-toolbar">
        <button type="button" className="mna-btn small mna-show-md" onClick={() => setShowLeft(v => !v)}>☰ Хэсгүүд</button>
        <LangTabs value={lang} onChange={setLang} />
        <div className="mna-tabs" aria-label="Төхөөрөмж">
          <button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')} title="Desktop">{Icon.monitor}</button>
          <button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')} title="Mobile">{Icon.phone}</button>
        </div>
        <button type="button" className="mna-btn small ghost" onClick={() => setReload(v => v + 1)} title="Preview шинэчлэх">{Icon.refresh}</button>
        <a className="mna-btn small ghost" href={path} target="_blank" rel="noreferrer" title="Нийтлэгдсэн хуудсыг нээх">{Icon.external}</a>
        <span className="mna-top-spacer" style={{ flex: 1 }} />
        <PublishBar draft={draft} label="Компанийн хуудсууд" onHistory={() => setHistory(true)} />
      </div>
      {draft.error && <div style={{ padding: 10 }}><Notice kind="bad">{draft.error} <button className="mna-btn small" onClick={() => void draft.load()}>Дахин</button></Notice></div>}
      <PreviewFrame path={path} lang={lang} data={draft.rows ? draft.preview : undefined} device={device} reloadKey={reload} />
    </section>
    <aside className="mna-editor-right" aria-label="Засварлагч">
      <div className="mna-inspector">
        {!draft.rows ? <Spinner label="Ачааллаж байна…" /> : <>
          <p className="mna-small mna-muted" style={{ margin: 0 }}>{group ? 'Монгол Намшин ХХК' : LABEL[id]} · бичвэрийг <b>{lang.toUpperCase()}</b> хэлээр засаж байна. Хэлийг дээрээс солино.</p>
          {inspector}
          <Notice kind="info">Өөрчлөлт эхлээд ноорог болно. “Нийтлэх” дарах хүртэл бодит сайт өөрчлөгдөхгүй.</Notice>
        </>}
      </div>
    </aside>
    {history && <HistoryDialog scope="companies" onClose={() => setHistory(false)} onRestored={() => void draft.load()} />}
  </div>;
}
