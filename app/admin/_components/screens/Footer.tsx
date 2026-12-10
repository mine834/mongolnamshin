'use client';
import { useState } from 'react';
import { DEFAULT_SITE, LANGS, PAGES, RICH, SITE, SOCIAL_HOST_HINT, isSafeHref, sanitizeSite, validSocialUrl, type Lang, type SiteSettings, type SocialKind } from '../../../../lib/cms-shared';
import { FOOTER_IDS, FOOTER_NAV_HREFS, FOOTER_SCOPE, FOOTER_TEXT, footerDefault } from '../../../../lib/footer-content';
import { HistoryDialog, PreviewFrame, PublishBar, useCmsDraft, type CmsDraft, type CmsRow } from '../cms';
import { Icon, LangTabs, Notice } from '../ui';

// Footer & Social Links: an explicit form over the footer's stable field IDs.
// Localized text is saved per language on route "/" (shared by every page); contact details,
// social URLs and copyright live in the global site settings (one value for all languages).

type TextField = { id: string; label: string; max: number; multiline?: boolean; hint?: string };
const TEXT_FIELDS: TextField[] = [
  { id: FOOTER_IDS.brand, label: 'Брэнд нэр', max: 60 },
  { id: FOOTER_IDS.tagline, label: 'Уриа (брэнд доорх мөр)', max: 120 },
  { id: FOOTER_IDS.description, label: 'Footer тайлбар', max: 600, multiline: true },
  { id: FOOTER_IDS.address, label: 'Хаяг', max: 300, multiline: true, hint: 'Холбоо барих хуудасны хаягтай ижил (нэг газар хадгалагдана).' },
  { id: FOOTER_IDS.kakaoLabel, label: 'KakaoTalk бичвэр', max: 40 },
];
const NAV_COUNT = FOOTER_NAV_HREFS.length;
const SITE_REF = { route: '/' as const, lang: 'mn' as const, kind: 'text' as const, source: SITE };
const textRef = (lang: Lang, source: string) => ({ route: '/' as const, lang, kind: 'text' as const, source });
// Older address edits were saved against the original address text; the footer still reads them.
const LEGACY_ADDRESS: Record<Lang, string[]> = {
  mn: ['Улаанбаатар, Монгол', 'Улаанбаатар, Монгол (нарийвчилсан хаяг баталгаажаагүй)'],
  en: ['Ulaanbaatar, Mongolia', 'Ulaanbaatar, Mongolia (exact address pending confirmation)'],
  ko: ['몽골 울란바토르', '몽골 울란바토르 (상세 주소 확인 필요)'],
};
const GLOBAL: { key: keyof SiteSettings; label: string; hint: string; type?: string }[] = [
  { key: 'email', label: 'И-мэйл', hint: 'Footer болон Холбоо барих хуудас', type: 'email' },
  { key: 'phone', label: 'Утас', hint: 'Жишээ: +976 9462-0000', type: 'tel' },
  { key: 'kakao', label: 'KakaoTalk холбоос', hint: SOCIAL_HOST_HINT.kakao, type: 'url' },
  { key: 'instagram', label: 'Instagram холбоос', hint: SOCIAL_HOST_HINT.instagram, type: 'url' },
  { key: 'facebook', label: 'Facebook холбоос', hint: SOCIAL_HOST_HINT.facebook, type: 'url' },
  { key: 'copyright', label: 'Copyright бичвэр', hint: 'Footer-ийн доод мөр (бүх хэлэнд ижил)' },
];
const SOCIAL = new Set<keyof SiteSettings>(['kakao', 'instagram', 'facebook']);

const newest = (rows: CmsRow[], pick: (r: CmsRow) => boolean) =>
  rows.filter(pick).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))[0];
/** Stored value → the plain text shown in the form. */
function plain(v: string): string {
  const body = v.startsWith(RICH) ? v.slice(RICH.length) : v;
  return body.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n').replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\n+$/, '');
}

/** What the live footer shows for a localized field (same lookup order as the public renderer). */
function liveText(rows: CmsRow[], lang: Lang, id: string): string {
  const mine = rows.filter(r => r.lang === lang && r.kind === 'text');
  const keyed = newest(mine, r => r.source === id);
  if (keyed) return plain(keyed.value);
  const legacySources = id === FOOTER_IDS.address ? LEGACY_ADDRESS[lang] : [footerDefault(lang, id)];
  const legacy = newest(mine, r => legacySources.includes(r.source));
  return legacy ? plain(legacy.value) : footerDefault(lang, id);
}
function liveHref(rows: CmsRow[], i: number): string {
  const rec = newest(rows, r => r.lang === 'mn' && r.kind === 'text' && r.source === FOOTER_IDS.navHref(i));
  return rec && isSafeHref(rec.value) ? rec.value : FOOTER_NAV_HREFS[i];
}
function textError(v: string, max: number) {
  if (!v.trim()) return 'Хоосон байж болохгүй.';
  if (v.length > max) return `${max} тэмдэгтээс ихгүй.`;
  if (/[<>]/.test(v)) return '< > тэмдэгт оруулахгүй.';
  return '';
}
function globalError(key: keyof SiteSettings, v: string) {
  const s = v.trim();
  if (key === 'email') return /^[^@\s<>"']+@[^@\s<>"']+\.[a-z]{2,}$/i.test(s) ? '' : 'И-мэйл хаяг буруу.';
  if (key === 'phone') return /^\+?[\d\s()-]{5,30}$/.test(s) ? '' : 'Утасны дугаар буруу (тоо, +, -, зай).';
  if (key === 'copyright') return !s ? 'Хоосон байж болохгүй.' : /[<>]/.test(s) ? '< > тэмдэгт оруулахгүй.' : '';
  if (SOCIAL.has(key)) return !s || validSocialUrl(key as SocialKind, s) ? '' : `Зөвхөн ${SOCIAL_HOST_HINT[key as SocialKind]} хэлбэрийн https холбоос.`;
  return '';
}

export default function FooterAdmin() {
  const draft = useCmsDraft(FOOTER_SCOPE);
  const [lang, setLang] = useState<Lang>('mn');
  const [path, setPath] = useState('/contact');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [reload, setReload] = useState(0);
  const [history, setHistory] = useState(false);
  // Raw input while typing; only valid values are written to the draft.
  const [raw, setRaw] = useState<Record<string, string>>({});
  const [rawRows, setRawRows] = useState(draft.rows);
  if (rawRows !== draft.rows) { setRawRows(draft.rows); setRaw({}); } // reloaded (publish, discard, restore)

  const published = draft.rows || [];
  let site: SiteSettings = DEFAULT_SITE;
  try { const v = draft.value(SITE_REF); if (v) site = sanitizeSite(JSON.parse(v)); } catch { site = DEFAULT_SITE; }

  const textValue = (l: Lang, id: string) => {
    const ref = textRef(l, id);
    return draft.isChanged(ref) ? plain(draft.value(ref) ?? liveText(published, l, id)) : liveText(published, l, id);
  };
  const setText = (l: Lang, id: string, max: number, v: string) => {
    setRaw(p => ({ ...p, [`${l}|${id}`]: v }));
    const ref = textRef(l, id);
    if (textError(v, max)) return; // keep the last valid value in the draft
    if (v === liveText(published, l, id)) draft.undo(ref); else draft.set(ref, v);
  };
  const hrefValue = (i: number) => { const ref = textRef('mn', FOOTER_IDS.navHref(i)); return draft.isChanged(ref) ? draft.value(ref) ?? FOOTER_NAV_HREFS[i] : liveHref(published, i); };
  const setHref = (i: number, v: string) => {
    setRaw(p => ({ ...p, [`href|${i}`]: v }));
    if (!isSafeHref(v.trim())) return;
    for (const l of LANGS) { // one URL for every language
      const ref = textRef(l, FOOTER_IDS.navHref(i));
      if (v.trim() === liveHref(published, i) && !draft.isPublished(ref)) draft.undo(ref); else draft.set(ref, v.trim());
    }
  };
  const setGlobal = (key: keyof SiteSettings, v: string) => {
    setRaw(p => ({ ...p, [`site|${key}`]: v }));
    if (globalError(key, v)) return;
    const next = sanitizeSite({ ...site, [key]: v.trim() });
    draft.set(SITE_REF, JSON.stringify(next) === JSON.stringify(DEFAULT_SITE) ? null : JSON.stringify(next));
  };
  const resetField = (keys: { ref: Parameters<CmsDraft['undo']>[0]; raw: string }[]) => {
    for (const k of keys) draft.undo(k.ref);
    setRaw(p => { const n = { ...p }; for (const k of keys) delete n[k.raw]; return n; });
  };

  const errors: string[] = [];
  for (const [k, v] of Object.entries(raw)) {
    const [a, b] = k.split('|');
    const e = a === 'site' ? globalError(b as keyof SiteSettings, v) : a === 'href' ? (isSafeHref(v.trim()) ? '' : 'x')
      : textError(v, TEXT_FIELDS.find(f => f.id === b)?.max ?? 40);
    if (e) errors.push(k);
  }
  const langMarks = Object.fromEntries(LANGS.map(l => [l, draft.langChanged(l)])) as Record<Lang, boolean>;

  // Preview: scroll to the footer and mark unconfigured social icons (admin preview only).
  const onDocument = (doc: Document | null) => {
    if (!doc) return;
    if (!doc.getElementById('mna-footer-preview-css')) {
      const style = doc.createElement('style'); style.id = 'mna-footer-preview-css';
      style.textContent = 'html body footer.mnuf-footer .mnuf-social [data-mnuf-placeholder][data-mnuf-placeholder]{display:inline-flex !important}html body footer.mnuf-footer .mnuf-contacts [data-mnuf-placeholder][data-mnuf-placeholder]{display:flex !important}[data-mnuf-placeholder]{outline:1px dashed currentColor;outline-offset:5px;border-radius:4px;opacity:.55;cursor:not-allowed}';
      doc.head.appendChild(style);
    }
    const scroll = () => doc.getElementById('contact')?.scrollIntoView({ block: 'end' });
    scroll(); setTimeout(scroll, 600);
  };

  const t = FOOTER_TEXT[lang];
  const rawOr = (k: string, v: string) => (k in raw ? raw[k] : v);
  const err = (k: string, e: string) => (k in raw ? e : '');

  return <div className="mna-editor is-two">
    <section className="mna-editor-center">
      <div className="mna-toolbar">
        <select value={path} onChange={e => setPath(e.target.value)} style={{ width: 'auto', minHeight: 30, padding: '4px 8px' }} aria-label="Preview хуудас">
          {PAGES.map(p => <option key={p.path} value={p.path}>{p.label}</option>)}
        </select>
        <div className="mna-tabs"><button type="button" aria-label="Desktop" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')}>{Icon.monitor}</button><button type="button" aria-label="Mobile" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')}>{Icon.phone}</button></div>
        <button type="button" className="mna-btn small ghost" aria-label="Preview шинэчлэх" onClick={() => setReload(v => v + 1)}>{Icon.refresh}</button>
        <span style={{ flex: 1 }} />
        <PublishBar draft={draft} label="Footer ба сошиал холбоос" onHistory={() => setHistory(true)} />
      </div>
      <PreviewFrame path={path} lang={lang} data={draft.rows ? draft.preview : undefined} device={device} reloadKey={reload} onDocument={onDocument} />
    </section>
    <aside className="mna-editor-right">
      <div className="mna-inspector">
        <h3 style={{ marginTop: 0 }}>Footer & Social Links</h3>
        {draft.error && <Notice kind="bad">{draft.error}</Notice>}
        {!draft.rows ? <p className="mna-muted mna-small">Ачааллаж байна…</p> : <>
          <Notice kind="info">Footer бүх хуудсанд нэг байна: энд нэг удаа өөрчилбөл бүх хуудсанд шинэчлэгдэнэ. “Нийтлэх” дарах хүртэл бодит сайт өөрчлөгдөхгүй.</Notice>
          {errors.length > 0 && <Notice kind="warn">{errors.length} талбар буруу байна. Буруу утга хадгалагдахгүй, өмнөх утга хэвээр үлдэнэ.</Notice>}

          <h3>Хэл тус бүрийн бичвэр</h3>
          <LangTabs value={lang} onChange={setLang} marks={langMarks} />
          {TEXT_FIELDS.map(f => {
            const k = `${lang}|${f.id}`, ref = textRef(lang, f.id);
            const value = rawOr(k, textValue(lang, f.id)), e = err(k, textError(value, f.max));
            const Input = f.multiline ? 'textarea' : 'input';
            return <div className="mna-field" key={k}>
              <span className="mna-row" style={{ justifyContent: 'space-between' }}>{f.label}{draft.isChanged(ref) && <button type="button" className="mna-btn small ghost" onClick={() => resetField([{ ref, raw: k }])}>Буцаах</button>}</span>
              <Input type={f.multiline ? undefined : 'text'} value={value} maxLength={f.max + 20} rows={f.multiline ? 3 : undefined} aria-invalid={Boolean(e)} lang={lang} onChange={ev => setText(lang, f.id, f.max, ev.target.value)} />
              <small>{e ? `⚠ ${e}` : f.hint || <>ID: <code>{f.id}</code></>}</small>
            </div>;
          })}

          <h3>Footer цэс ({lang.toUpperCase()} нэр · бүх хэлэнд ижил холбоос)</h3>
          {Array.from({ length: NAV_COUNT }, (_, i) => {
            const lk = `${lang}|${FOOTER_IDS.nav(i)}`, hk = `href|${i}`, lref = textRef(lang, FOOTER_IDS.nav(i));
            const label = rawOr(lk, textValue(lang, FOOTER_IDS.nav(i))), href = rawOr(hk, hrefValue(i));
            const le = err(lk, textError(label, 40)), he = hk in raw && !isSafeHref(href.trim()) ? 'Зөвхөн /хуудас, #id, https://, mailto:, tel:' : '';
            const changed = draft.isChanged(lref) || LANGS.some(l => draft.isChanged(textRef(l, FOOTER_IDS.navHref(i))));
            return <div key={i} className="mna-card mna-card-pad mna-stack" style={{ gap: 6, padding: 10 }}>
              <span className="mna-row mna-small" style={{ justifyContent: 'space-between' }}><b>Холбоос {i + 1}</b>{changed && <button type="button" className="mna-btn small ghost" onClick={() => resetField([{ ref: lref, raw: lk }, ...LANGS.map(l => ({ ref: textRef(l, FOOTER_IDS.navHref(i)), raw: hk }))])}>Буцаах</button>}</span>
              <label className="mna-field">Нэр<input type="text" value={label} maxLength={60} aria-invalid={Boolean(le)} lang={lang} onChange={ev => setText(lang, FOOTER_IDS.nav(i), 40, ev.target.value)} />{le && <small>⚠ {le}</small>}</label>
              <label className="mna-field">Холбоос<input type="text" value={href} maxLength={500} aria-invalid={Boolean(he)} placeholder={FOOTER_NAV_HREFS[i]} onChange={ev => setHref(i, ev.target.value)} /><small>{he ? `⚠ ${he}` : <>Анх: {FOOTER_NAV_HREFS[i]} · ID: <code>{FOOTER_IDS.nav(i)}</code></>}</small></label>
            </div>;
          })}

          <div className="mna-sep" />
          <h3>Холбоо барих ба сошиал (бүх хэлэнд ижил)</h3>
          {GLOBAL.map(g => {
            const k = `site|${g.key}`;
            const value = rawOr(k, site[g.key]), e = err(k, globalError(g.key, value));
            const social = SOCIAL.has(g.key);
            const active = social && Boolean(site[g.key]);
            return <label className="mna-field" key={g.key}>
              <span className="mna-row" style={{ justifyContent: 'space-between' }}>{g.label}{social && <span className={`mna-pill ${active ? 'ok' : ''}`}>{active ? 'Холбоос идэвхтэй' : 'Тохируулаагүй'}</span>}</span>
              <input type={g.type || 'text'} value={value} maxLength={300} placeholder={social ? SOCIAL_HOST_HINT[g.key as SocialKind] : DEFAULT_SITE[g.key]} aria-invalid={Boolean(e)} onChange={ev => setGlobal(g.key, ev.target.value)} />
              <small>{e ? `⚠ ${e} (${site[g.key] || 'хоосон'} хэвээр)` : social && !value ? 'Хоосон бол бодит сайт дээр харагдахгүй (энд зөвхөн тасархай хүрээтэй харагдана).' : g.hint}</small>
              {active && <a className="mna-small" href={site[g.key]} target="_blank" rel="noopener noreferrer">Шалгах ↗</a>}
            </label>;
          })}
          <p className="mna-small mna-muted">Сошиал холбоос зөвхөн тухайн сайтын албан ёсны https хаягаар хадгалагдана (сервер дээр дахин шалгана). Хаяг зохиож оруулахгүй, байхгүй бол хоосон үлдээнэ үү.</p>
          <p className="mna-small mna-muted">{t.nav.length} цэсний холбоос, {TEXT_FIELDS.length} бичвэр × 3 хэл, {GLOBAL.length} нийтлэг талбар.</p>
        </>}
      </div>
    </aside>
    {history && <HistoryDialog scope={FOOTER_SCOPE} onClose={() => setHistory(false)} onRestored={() => { void draft.load(); setReload(v => v + 1); }} />}
  </div>;
}
