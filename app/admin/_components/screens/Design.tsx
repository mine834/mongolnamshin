'use client';
// Admin → Дизайны тохиргоо (MN_ADMIN_DESIGN_PRESETS_V1): pick a colour theme and a corner style from tiles,
// fonts from three lists; every colour can still be set by hand under “Өнгө тус бүрээр”. Same draft/publish flow.
import { useState } from 'react';
import { DESIGN, DESIGN_HINTS, EMPTY_DESIGN, FONT_OPTIONS, PAGES, sanitizeDesign, type DesignSettings, type Lang } from '../../../../lib/cms-shared';
import { HistoryDialog, PreviewFrame, PublishBar, useCmsDraft } from '../cms';
import { ColorField, Field, Icon, LangTabs, Notice } from '../ui';

const REF = { route: '/' as const, lang: 'mn' as const, kind: 'format' as const, source: DESIGN };
type ColorKey = 'primary' | 'secondary' | 'accent' | 'heading' | 'text' | 'muted' | 'background' | 'surface' | 'buttonBg' | 'buttonText';
const COLOR_KEYS: ColorKey[] = ['primary', 'secondary', 'accent', 'heading', 'text', 'muted', 'background', 'surface', 'buttonBg', 'buttonText'];
const COLORS: [ColorKey, string, string][] = [
  ['primary', 'Үндсэн өнгө (Primary)', 'Лого, цэс, үндсэн элементүүд'],
  ['secondary', 'Хоёрдогч өнгө (Secondary)', 'Брэндийн хоёр дахь өнгө'],
  ['accent', 'Тодотгол өнгө (Accent)', 'Жижиг тодотгол, шугам'],
  ['heading', 'Гарчгийн өнгө', 'Цагаан дэвсгэр дээрх гарчиг'],
  ['text', 'Үндсэн бичвэрийн өнгө', 'Догол мөр, жагсаалт'],
  ['muted', 'Туслах бичвэрийн өнгө', 'Тайлбар, жижиг бичвэр'],
  ['background', 'Хуудасны дэвсгэр', ''],
  ['surface', 'Картын / хэсгийн дэвсгэр', ''],
  ['buttonBg', 'Товчны өнгө', ''],
  ['buttonText', 'Товчны бичвэр', ''],
];

type Theme = { id: string; name: string } & Record<ColorKey, string>;
const theme = (id: string, name: string, primary: string, secondary: string, accent: string, heading: string, surface: string, background = '#ffffff', text = '#334155', muted = '#5b6473'): Theme =>
  ({ id, name, primary, secondary, accent, heading, text, muted, background, surface, buttonBg: primary, buttonText: '#ffffff' });
// The first tile is the site's own brand (clears every colour). The others are complete, readable light themes.
const THEMES: Theme[] = [
  theme('ocean', 'Далайн хөх', '#1f4e9c', '#2f7fc1', '#4a90d9', '#14264b', '#f2f6fc'),
  theme('steppe', 'Талын ногоон', '#2f6b4f', '#4f8a5b', '#7aa874', '#1d3a2c', '#f3f7f1'),
  theme('teal', 'Цэнхэр ногоон', '#16707a', '#1f8f8f', '#3fb2ad', '#123c42', '#effafa'),
  theme('gobi', 'Говийн шар', '#8a6a2f', '#b08c4a', '#c9a45c', '#3d2f17', '#fdf7ea', '#ffffff', '#3f3a32', '#6b6356'),
  theme('wine', 'Бордо', '#8e2c3a', '#b23a48', '#d05663', '#3b1219', '#fbf2f3'),
  theme('terracotta', 'Шавар улаан', '#a4452b', '#c45c3b', '#e07b54', '#3f1d12', '#fbf3ef'),
  theme('violet', 'Нил ягаан', '#5b3fb8', '#7655d6', '#9a7ef0', '#24164f', '#f5f2fd'),
  theme('rose', 'Ягаан', '#a83f74', '#c95b93', '#e08ab5', '#3e1630', '#fcf1f7'),
  theme('graphite', 'Графит', '#2b3340', '#4a5568', '#718096', '#151a22', '#f4f5f7'),
  theme('earth', 'Хүрэн', '#6b4f3a', '#8a6a52', '#b08f72', '#2f2219', '#f8f4ef'),
  theme('sunset', 'Жүржийн', '#b5541c', '#d9752d', '#f0a04b', '#3a1d0b', '#fff6ec'),
];
const RADII: [string, number | null][] = [['Анхны', null], ['none', 0], ['sm', 4], ['md', 8], ['lg', 14], ['xl', 24]];

export default function DesignAdmin() {
  const draft = useCmsDraft('site:design');
  const [path, setPath] = useState('/');
  const [lang, setLang] = useState<Lang>('mn');
  const [history, setHistory] = useState(false);
  const [reload, setReload] = useState(0);
  const [preview, setPreview] = useState(false);
  let design: DesignSettings = EMPTY_DESIGN;
  try { const v = draft.value(REF); if (v) design = sanitizeDesign(JSON.parse(v)); } catch { design = EMPTY_DESIGN; }
  const update = (patch: Partial<DesignSettings>) => {
    const next = sanitizeDesign({ ...design, ...patch });
    const empty = JSON.stringify(next) === JSON.stringify(EMPTY_DESIGN);
    draft.set(REF, empty ? null : JSON.stringify(next));
  };
  const colorsOf = (t?: Theme) => Object.fromEntries(COLOR_KEYS.map(k => [k, t ? t[k] : ''])) as Pick<DesignSettings, ColorKey>;
  const noColors = COLOR_KEYS.every(k => !design[k]);
  const activeTheme = THEMES.find(t => COLOR_KEYS.every(k => design[k] === t[k]));
  const custom = !noColors && !activeTheme;
  const font = (key: 'displayFont' | 'headingFont' | 'bodyFont', label: string) => <Field label={label} hint={`Одоогийн: ${DESIGN_HINTS[key]}`}>
    <select value={design[key]} onChange={e => update({ [key]: e.target.value })}>
      <option value="">Одоогийн фонт (өөрчлөхгүй)</option>
      {FONT_OPTIONS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
    </select>
    {design[key] && <span style={{ fontFamily: FONT_OPTIONS.find(f => f.id === design[key])?.stack, fontSize: 18, fontWeight: key === 'bodyFont' ? 400 : 700, color: '#172033' }}>Монгол Намшин · Mongol Namshin · 몽골남신</span>}
  </Field>;
  const brandTile = { primary: DESIGN_HINTS.primary, surface: DESIGN_HINTS.surface, accent: DESIGN_HINTS.accent };

  return <div className="mna-editor is-form is-pageform">
    <section className="mna-editor-center">
      <div className="mna-toolbar">
        <div className="mna-pf-title"><h1>Дизайны тохиргоо</h1><span className="mna-small mna-muted">Бүх хуудсанд үйлчилнэ</span></div>
        <span className="mna-top-spacer" style={{ flex: 1 }} />
      </div>
      <div className="mna-pf-body">
        {draft.error && <Notice kind="bad">{draft.error}</Notice>}
        <div className="mna-pf-card mna-ds">
          <h2 className="mna-ds-h">Өнгө</h2>
          <div className="mna-ds-tiles" role="radiogroup" aria-label="Өнгөний загвар">
            <button type="button" role="radio" aria-checked={noColors} className={`mna-ds-tile${noColors ? ' is-on' : ''}`} title="Монгол Намшины брэнд өнгө (анхны)"
              onClick={() => update(colorsOf())}>
              <span className="mna-ds-swatch" style={{ background: brandTile.surface }}><i style={{ background: brandTile.primary }} /><i className="is-2" style={{ background: brandTile.accent }} /></span>
              <small>Брэнд (анхны)</small>
            </button>
            {THEMES.map(t => <button key={t.id} type="button" role="radio" aria-checked={activeTheme?.id === t.id} className={`mna-ds-tile${activeTheme?.id === t.id ? ' is-on' : ''}`} title={t.name}
              onClick={() => update(colorsOf(t))}>
              <span className="mna-ds-swatch" style={{ background: t.surface }}><i style={{ background: t.primary }} /><i className="is-2" style={{ background: t.accent }} /></span>
              <small>{t.name}</small>
            </button>)}
          </div>
          {custom && <p className="mna-small mna-muted">Одоо гараар тохируулсан өнгө ашиглаж байна. Дээрх загвараас сонговол бүх өнгө солигдоно.</p>}

          <h2 className="mna-ds-h">Хүрээний муруй</h2>
          <div className="mna-ds-tiles is-radius" role="radiogroup" aria-label="Булангийн муруй">
            {RADII.map(([name, r]) => <button key={name} type="button" role="radio" aria-checked={design.radius === r} className={`mna-ds-tile${design.radius === r ? ' is-on' : ''}`}
              onClick={() => update({ radius: r })}>
              <span className="mna-ds-corner" style={{ borderTopLeftRadius: r === null ? 10 : r }} />
              <small>{name}</small>
            </button>)}
          </div>
          <p className="mna-small mna-muted">Товчнуудын булангийн хэлбэр. “Анхны” нь сайтын одоогийн хэлбэрийг хадгална.</p>

          <details className="mna-ds-more">
            <summary>Фонт <small>том гарчиг, гарчиг, бичвэр</small></summary>
            <div className="mna-stack mna-pf-fields">
              {font('displayFont', 'Том гарчиг, компанийн нэрийн фонт (Display)')}
              {font('headingFont', 'Гарчгийн фонт (хэсэг, карт)')}
              {font('bodyFont', 'Үндсэн бичвэрийн фонт')}
            </div>
          </details>
          <details className="mna-ds-more">
            <summary>Өнгө тус бүрээр <small>өнгө бүрийг гараар сонгох</small></summary>
            <div className="mna-stack mna-pf-fields">
              {COLORS.map(([key, label, hint]) => <div key={key}><ColorField label={label} value={design[key] as string} placeholder={DESIGN_HINTS[key]} onChange={v => update({ [key]: v })} />{hint && <small className="mna-small mna-muted">{hint}</small>}</div>)}
            </div>
          </details>
          <details className="mna-ds-more">
            <summary>Хэсэг хоорондын зай <small>хэсгийн дээд, доод зай</small></summary>
            <div className="mna-stack mna-pf-fields">
              <Field label="Зай (px)" hint="Хоосон = одоогийн"><input type="number" min={24} max={200} value={design.sectionSpacing ?? ''} onChange={e => update({ sectionSpacing: e.target.value === '' ? null : Number(e.target.value) })} /></Field>
            </div>
          </details>
          <button type="button" className="mna-btn small ghost" style={{ alignSelf: 'flex-start' }} onClick={() => { if (window.confirm('Бүх дизайны өөрчлөлтийг цэвэрлэж сайтын анхны брэнд загвар руу буцаах уу? (Нийтлэх хүртэл ноорог)')) draft.set(REF, null); }}>Анхны брэнд загвар руу буцаах</button>
        </div>

        <div className="mna-pf-card mna-ds-preview">
          <button type="button" className="mna-ds-preview-head" aria-expanded={preview} onClick={() => setPreview(v => !v)}>
            <strong>{Icon.monitor} Урьдчилан харах</strong><span className="mna-small mna-muted">Нийтлэхээс өмнө сайт ямар харагдахыг шалгах</span>
            <span className="mna-cardbox-chev" aria-hidden="true" />
          </button>
          {preview && <>
            <div className="mna-row" style={{ gap: 8, margin: '12px 0' }}>
              <select value={path} onChange={e => setPath(e.target.value)} style={{ width: 'auto' }} aria-label="Preview хуудас">
                {PAGES.map(p => <option key={p.path} value={p.path}>{p.label}</option>)}
              </select>
              <LangTabs value={lang} onChange={setLang} />
              <button type="button" className="mna-btn small ghost" onClick={() => setReload(v => v + 1)} title="Шинэчлэх">{Icon.refresh}</button>
            </div>
            <div className="mna-ds-frame"><PreviewFrame path={path} lang={lang} data={draft.rows ? draft.preview : undefined} device="desktop" reloadKey={reload} /></div>
          </>}
        </div>

        <div className="mna-pf-save">
          <span className="mna-small mna-muted">Сонголт эхлээд ноорог болно. “Нийтлэх” дарвал бүх хуудсанд үйлчилнэ.</span>
          <div className="mna-pf-actions"><PublishBar draft={draft} label="Дизайны тохиргоо" onHistory={() => setHistory(true)} /></div>
        </div>
      </div>
    </section>
    {history && <HistoryDialog scope="site:design" onClose={() => setHistory(false)} onRestored={() => { void draft.load(); setReload(v => v + 1); }} />}
  </div>;
}
