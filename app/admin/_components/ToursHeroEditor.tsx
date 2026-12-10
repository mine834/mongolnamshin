'use client';
// Tours page hero: edit each of the three slides by its stable ID (lib/tours-hero.ts).
// Every field writes a normal CMS draft change on route /tours, so saving and publishing use the existing PublishBar.
import { useState } from 'react';
import { HIDDEN, LANGS, LINK, RICH, isSafeHref, isSafeImage, type Lang } from '../../../lib/cms-shared';
import { TOURS_HERO_ROUTE, TOURS_HERO_SLIDES, heroKeys } from '../../../lib/tours-hero';
import type { CmsDraft } from './cms';
import { MediaPicker } from './MediaPicker';
import { ImageUpload } from './PageEditor';
import { Field, Icon, Notice } from './ui';

const LANG_LABEL: Record<Lang, string> = { mn: 'MN', en: 'EN', ko: 'KO' };
const plain = (v: string) => v.startsWith(RICH) ? v.slice(RICH.length).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '') : v;
const ref = (lang: Lang, kind: 'text' | 'image', source: string) => ({ route: TOURS_HERO_ROUTE, lang, kind, source } as const);

export function ToursHeroEditor({ draft, slide, onSlide }: { draft: CmsDraft; slide: number; onSlide: (i: number) => void }) {
  const count = TOURS_HERO_SLIDES.length;
  const def = TOURS_HERO_SLIDES[slide] || TOURS_HERO_SLIDES[0];
  const keys = heroKeys(def.id);
  const [picker, setPicker] = useState(false);

  const slideRefs = (id: string) => { const k = heroKeys(id); return LANGS.flatMap(l => [ref(l, 'text', k.title), ref(l, 'text', k.subtitle), ref(l, 'text', k.button), ref(l, 'text', LINK + k.button), ref(l, 'image', k.image)]); };
  const slideChanged = (id: string) => slideRefs(id).some(r => draft.isChanged(r));

  // Text: an unchanged default is stored as "no record" so the code text keeps applying.
  const text = (l: Lang, source: string, fallback: string) => { const v = draft.value(ref(l, 'text', source)); return v === undefined || v === HIDDEN ? fallback : plain(v); };
  const setText = (l: Lang, source: string, fallback: string, v: string) => {
    const r = ref(l, 'text', source);
    draft.set(r, v === fallback && !draft.isPublished(r) ? null : v);
  };
  const imageValue = draft.value(ref('mn', 'image', keys.image));
  const image = imageValue && imageValue !== HIDDEN ? imageValue : '';
  const setImage = (url: string | null) => { for (const l of LANGS) draft.set(ref(l, 'image', keys.image), url); };
  const buttonHidden = draft.value(ref('mn', 'text', keys.button)) === HIDDEN;
  const setButtonHidden = (hide: boolean) => { for (const l of LANGS) draft.set(ref(l, 'text', keys.button), hide ? HIDDEN : null); };
  const link = draft.value(ref('mn', 'text', LINK + keys.button)) ?? '';
  const setLink = (v: string) => { for (const l of LANGS) draft.set(ref(l, 'text', LINK + keys.button), v.trim() || null); };
  const resetSlide = () => { for (const r of slideRefs(def.id)) draft.set(r, null); };

  return <div className="mna-stack" data-mna-hero-editor data-slide={def.id}>
    <div className="mna-card mna-stack" style={{ padding: 12, gap: 10 }}>
      <div className="mna-row" style={{ justifyContent: 'space-between' }}>
        <strong>Баннерын слайд</strong>
        <span className="mna-pill ok" data-mna-hero-count>{slide + 1}/{count}</span>
      </div>
      <div className="mna-row" style={{ gap: 6 }}>
        <button type="button" className="mna-btn small" onClick={() => onSlide((slide - 1 + count) % count)} aria-label="Өмнөх слайд">‹ Өмнөх</button>
        {TOURS_HERO_SLIDES.map((s, i) => <button key={s.id} type="button" className={`mna-btn small${i === slide ? ' primary' : ''}`} aria-pressed={i === slide}
          aria-label={`Слайд ${i + 1}/${count}`} onClick={() => onSlide(i)}>{i + 1}/{count}{slideChanged(s.id) && <span className="mna-pill warn" style={{ marginLeft: 4 }}>●</span>}</button>)}
        <button type="button" className="mna-btn small" onClick={() => onSlide((slide + 1) % count)} aria-label="Дараагийн слайд">Дараах ›</button>
      </div>
      <p className="mna-small mna-muted" style={{ margin: 0 }}>Засварлах үед preview автоматаар солигдохгүй. Доорх талбарууд зөвхөн {slide + 1}-р слайдад ({def.id}) хамаарна.</p>
    </div>

    <h3>Дэвсгэр зураг</h3>
    <img className="mna-img-preview" src={image || def.image} alt={`Слайд ${slide + 1}`} data-mna-hero-image />
    <Field label="Зургийн хаяг (URL)"><input type="url" value={image} placeholder={def.image} onChange={e => setImage(e.target.value.trim() || null)} /></Field>
    {image && !isSafeImage(image) && <Notice kind="warn">https:// эсвэл /зураг.jpg хэлбэрийн хаяг оруулна уу.</Notice>}
    <div className="mna-row">
      <button type="button" className="mna-btn primary small" onClick={() => setPicker(true)}>{Icon.media}Зургийн сангаас</button>
      <button type="button" className="mna-btn small" onClick={() => setImage(null)} disabled={!image && !draft.isChanged(ref('mn', 'image', keys.image))}>Анхны зураг</button>
    </div>
    <ImageUpload key={def.id} allLangs onUploaded={setImage} />

    <div className="mna-sep" />
    <h3>Гарчиг</h3>
    {LANGS.map(l => <Field key={l} label={`Гарчиг · ${LANG_LABEL[l]}`}>
      <input type="text" data-mna-hero-field={`title.${l}`} value={text(l, keys.title, def.title[l])} onChange={e => setText(l, keys.title, def.title[l], e.target.value)} /></Field>)}
    <h3>Дэд гарчиг</h3>
    {LANGS.map(l => <Field key={l} label={`Дэд гарчиг · ${LANG_LABEL[l]}`}>
      <textarea rows={2} data-mna-hero-field={`subtitle.${l}`} value={text(l, keys.subtitle, def.subtitle[l])} onChange={e => setText(l, keys.subtitle, def.subtitle[l], e.target.value)} /></Field>)}

    <div className="mna-sep" />
    <h3>Товч</h3>
    <label className="mna-row mna-small"><input type="checkbox" checked={!buttonHidden} onChange={e => setButtonHidden(!e.target.checked)} /> Энэ слайдад товч харуулах</label>
    {!buttonHidden && <>
      {LANGS.map(l => <Field key={l} label={`Товчны бичвэр · ${LANG_LABEL[l]}`}>
        <input type="text" data-mna-hero-field={`button.${l}`} value={text(l, keys.button, def.button[l])} onChange={e => setText(l, keys.button, def.button[l], e.target.value)} /></Field>)}
      <Field label="Товчны холбоос" hint="/хуудас, #хэсэг, https://, mailto:, tel: — бүх хэлэнд нэг">
        <input type="text" data-mna-hero-field="link" value={link} placeholder={def.href} onChange={e => setLink(e.target.value)} /></Field>
      {link && !isSafeHref(link) && <Notice kind="bad">Зөвшөөрөгдөөгүй холбоос.</Notice>}
    </>}

    <div className="mna-sep" />
    <button type="button" className="mna-btn small" onClick={resetSlide} disabled={!slideRefs(def.id).some(r => draft.value(r) !== undefined || draft.isChanged(r))}>Энэ слайдыг анхны байдалд</button>
    <Notice kind="info">Өөрчлөлт ноорог болно. Дээрх “Нийтлэх” дарсны дараа сайтад гарна.</Notice>
    {picker && <MediaPicker onClose={() => setPicker(false)} onSelect={url => { setImage(url); setPicker(false); }} />}
  </div>;
}
