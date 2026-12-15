'use client';
import { useState } from 'react';
import { DESIGN, DESIGN_HINTS, EMPTY_DESIGN, FONT_OPTIONS, PAGES, sanitizeDesign, type DesignSettings, type Lang } from '../../../../lib/cms-shared';
import { HistoryDialog, PreviewFrame, PublishBar, useCmsDraft } from '../cms';
import { ColorField, Field, Icon, LangTabs, Notice } from '../ui';

const REF = { route: '/' as const, lang: 'mn' as const, kind: 'format' as const, source: DESIGN };
const COLORS: [keyof DesignSettings, string, string][] = [
  ['primary', 'Үндсэн өнгө (Primary)', 'Лого, цэс, үндсэн элементүүдийн хөх'],
  ['secondary', 'Хоёрдогч өнгө (Secondary)', 'Брэндийн ногоон'],
  ['accent', 'Тодотгол өнгө (Accent)', 'Жижиг тодотгол, шугам'],
  ['heading', 'Гарчгийн өнгө', 'Цагаан дэвсгэр дээрх гарчиг'],
  ['text', 'Үндсэн бичвэрийн өнгө', 'Догол мөр, жагсаалт'],
  ['muted', 'Туслах бичвэрийн өнгө', 'Тайлбар, жижиг бичвэр'],
  ['background', 'Хуудасны дэвсгэр', ''],
  ['surface', 'Картын / хэсгийн дэвсгэр', ''],
  ['buttonBg', 'Товчны өнгө', ''],
  ['buttonText', 'Товчны бичвэр', ''],
];

export default function DesignAdmin() {
  const draft = useCmsDraft('site:design');
  const [path, setPath] = useState('/');
  const [lang, setLang] = useState<Lang>('mn');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [history, setHistory] = useState(false);
  const [reload, setReload] = useState(0);
  let design: DesignSettings = EMPTY_DESIGN;
  try { const v = draft.value(REF); if (v) design = sanitizeDesign(JSON.parse(v)); } catch { design = EMPTY_DESIGN; }
  const update = (patch: Partial<DesignSettings>) => {
    const next = sanitizeDesign({ ...design, ...patch });
    const empty = JSON.stringify(next) === JSON.stringify(EMPTY_DESIGN);
    draft.set(REF, empty ? null : JSON.stringify(next));
  };
  const font = (key: 'displayFont' | 'headingFont' | 'bodyFont', label: string) => <Field label={label} hint={`Одоогийн: ${DESIGN_HINTS[key]}`}>
    <select value={design[key]} onChange={e => update({ [key]: e.target.value })}>
      <option value="">Одоогийн фонт (өөрчлөхгүй)</option>
      {FONT_OPTIONS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
    </select>
    {design[key] && <span style={{ fontFamily: FONT_OPTIONS.find(f => f.id === design[key])?.stack, fontSize: 18, fontWeight: key === 'bodyFont' ? 400 : 700, color: '#172033' }}>Монгол Намшин · Mongol Namshin · 몽골남신</span>}
  </Field>;

  return <div className="mna-editor is-two">
    <section className="mna-editor-center">
      <div className="mna-toolbar">
        <select value={path} onChange={e => setPath(e.target.value)} style={{ width: 'auto', minHeight: 30, padding: '4px 8px' }} aria-label="Preview хуудас">
          {PAGES.map(p => <option key={p.path} value={p.path}>{p.label}</option>)}
        </select>
        <LangTabs value={lang} onChange={setLang} />
        <div className="mna-tabs"><button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')}>{Icon.monitor}</button><button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')}>{Icon.phone}</button></div>
        <button type="button" className="mna-btn small ghost" onClick={() => setReload(v => v + 1)}>{Icon.refresh}</button>
        <span style={{ flex: 1 }} />
        <PublishBar draft={draft} label="Дизайны тохиргоо" onHistory={() => setHistory(true)} />
      </div>
      <PreviewFrame path={path} lang={lang} data={draft.rows ? draft.preview : undefined} device={device} reloadKey={reload} />
    </section>
    <aside className="mna-editor-right">
      <div className="mna-inspector">
        {draft.error && <Notice kind="bad">{draft.error}</Notice>}
        <Notice kind="info">Хоосон үлдээсэн утга нь сайтын одоогийн брэнд загварыг хэвээр хадгална. Зөвхөн өөрчилсөн утга л нөлөөлнө.</Notice>
        <h3>Фонт (3 үүрэг)</h3>
        {font('displayFont', 'Том гарчиг, компанийн нэрийн фонт (Display)')}
        {font('headingFont', 'Гарчгийн фонт (хэсэг, карт)')}
        {font('bodyFont', 'Үндсэн бичвэрийн фонт')}
        <p className="mna-small mna-muted">Элемент бүр дээр зөвхөн хэмжээ, жин, мөрийн зай, өнгө, тэгшлэлийг өөрчилнө. Шинэ фонт нэмэхгүй.</p>
        <div className="mna-sep" />
        <h3>Өнгө</h3>
        {COLORS.map(([key, label, hint]) => <div key={key}><ColorField label={label} value={design[key] as string} placeholder={DESIGN_HINTS[key]} onChange={v => update({ [key]: v })} />{hint && <small className="mna-small mna-muted">{hint}</small>}</div>)}
        <div className="mna-sep" />
        <h3>Хэлбэр ба зай</h3>
        <Field label="Товчны булангийн радиус (px)" hint="Хоосон = одоогийн"><input type="number" min={0} max={40} value={design.radius ?? ''} onChange={e => update({ radius: e.target.value === '' ? null : Number(e.target.value) })} /></Field>
        <Field label="Хэсэг хоорондын зай (px)" hint="Хэсгийн дээд/доод зай. Хоосон = одоогийн"><input type="number" min={24} max={200} value={design.sectionSpacing ?? ''} onChange={e => update({ sectionSpacing: e.target.value === '' ? null : Number(e.target.value) })} /></Field>
        <button type="button" className="mna-btn" onClick={() => { if (window.confirm('Бүх дизайны өөрчлөлтийг цэвэрлэж сайтын анхны брэнд загвар руу буцаах уу? (Нийтлэх хүртэл ноорог)')) draft.set(REF, null); }}>Анхны брэнд загвар руу буцаах</button>
      </div>
    </aside>
    {history && <HistoryDialog scope="site:design" onClose={() => setHistory(false)} onRestored={() => { void draft.load(); setReload(v => v + 1); }} />}
  </div>;
}
