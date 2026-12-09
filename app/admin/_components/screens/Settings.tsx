'use client';
import { useState } from 'react';
import { DEFAULT_SITE, LOGO_TEXT, SITE, sanitizeSite, type SiteSettings } from '../../../../lib/cms-shared';
import { useAdmin } from '../AdminShell';
import { HistoryDialog, PublishBar, useCmsDraft } from '../cms';
import { MediaPicker } from '../MediaPicker';
import { Field, Notice, PageHead, Spinner } from '../ui';

const SITE_REF = { route: '/' as const, lang: 'mn' as const, kind: 'text' as const, source: SITE };
const LOGO_TEXT_REF = { route: '/' as const, lang: 'mn' as const, kind: 'text' as const, source: LOGO_TEXT };
const FIELDS: [keyof SiteSettings, string, string][] = [
  ['email', 'И-мэйл', 'Footer, Холбоо барих хуудас'],
  ['phone', 'Утас', 'Footer, Холбоо барих хуудас'],
  ['kakao', 'KakaoTalk холбоос', 'https://open.kakao.com/… — хоосон бол дүрс зөвхөн харагдана'],
  ['instagram', 'Instagram холбоос', 'https://instagram.com/…'],
  ['facebook', 'Facebook холбоос', 'https://facebook.com/…'],
  ['copyright', 'Copyright бичвэр', 'Footer-ийн доод мөр'],
];

export default function SettingsAdmin() {
  const { session, notify } = useAdmin();
  const draft = useCmsDraft('site:settings');
  const [picker, setPicker] = useState(false);
  const [history, setHistory] = useState<'scope' | 'all' | ''>('');
  let site: SiteSettings = DEFAULT_SITE;
  try { const v = draft.value(SITE_REF); if (v) site = sanitizeSite(JSON.parse(v)); } catch { site = DEFAULT_SITE; }
  // The header shows the newest MN brand-name record from any route.
  const logoText = draft.isChanged(LOGO_TEXT_REF) ? draft.value(LOGO_TEXT_REF) : (draft.rows || []).filter(r => r.lang === 'mn' && r.kind === 'text' && r.source === LOGO_TEXT).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))[0]?.value;
  // Raw text while typing; the sanitized value is what gets saved (invalid entries are flagged, not silently kept).
  const [form, setForm] = useState<SiteSettings | null>(null);
  const [formRows, setFormRows] = useState(draft.rows);
  if (formRows !== draft.rows) { setFormRows(draft.rows); setForm(null); } // reloaded (publish, discard, restore)
  const setSite = (patch: Partial<SiteSettings>) => {
    const raw = { ...(form || site), ...patch };
    setForm(raw);
    const next = sanitizeSite(raw);
    draft.set(SITE_REF, JSON.stringify(next) === JSON.stringify(DEFAULT_SITE) ? null : JSON.stringify(next));
  };
  const invalid = (key: keyof SiteSettings) => Boolean(form && form[key].trim() && form[key].trim() !== site[key]);

  return <div className="mna-stack">
    <PageHead title="Сайтын тохиргоо" description="Лого, холбоо барих мэдээлэл, сошиал холбоос болон нийтлэлтийн түүх.">
      <PublishBar draft={draft} label="Сайтын тохиргоо" onHistory={() => setHistory('scope')} />
    </PageHead>
    {draft.error && <Notice kind="bad">{draft.error}</Notice>}
    {!draft.rows ? <Spinner label="Ачааллаж байна…" /> : <div className="mna-grid mna-grid-2">
      <section className="mna-card mna-card-pad mna-stack">
        <h2 style={{ fontSize: 15 }}>Лого</h2>
        <div className="mna-row" style={{ gap: 14 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={site.logo || '/mn-header-logo.jpg'} alt="Лого" style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff' }} />
          <div className="mna-stack" style={{ gap: 6 }}>
            <span className="mna-small mna-muted">{site.logo ? 'Сонгосон лого' : 'Одоогийн лого (/mn-header-logo.jpg)'}</span>
            <div className="mna-actions">
              <button type="button" className="mna-btn" onClick={() => setPicker(true)}>Лого солих</button>
              {site.logo && <button type="button" className="mna-btn ghost" onClick={() => setSite({ logo: '' })}>Анхны лого</button>}
            </div>
          </div>
        </div>
        <Field label="Компанийн нэр (лого дэргэдэх)" hint="Хоосон бол “MONGOL NAMSHIN”. Бүх хэл дээр ижил."><input value={logoText || ''} maxLength={60} onChange={e => draft.set(LOGO_TEXT_REF, e.target.value.trim() ? e.target.value : null)} /></Field>
        <p className="mna-small mna-muted">Цэсний бусад бичвэрийг “Цэс ба Footer” хэсгээс хэл тус бүрээр засна.</p>
      </section>
      <section className="mna-card mna-card-pad mna-stack">
        <h2 style={{ fontSize: 15 }}>Холбоо барих ба сошиал</h2>
        {FIELDS.map(([key, label, hint]) => <Field key={key} label={label} hint={invalid(key) ? `⚠ Буруу утга — хадгалахгүй (${site[key] || 'хоосон'} хэвээр).` : hint}><input value={form ? form[key] : site[key]} placeholder={DEFAULT_SITE[key]} maxLength={300} aria-invalid={invalid(key)} onChange={e => setSite({ [key]: e.target.value })} /></Field>)}
        <p className="mna-small mna-muted">Холбоос зөвхөн https:// хаягаар хадгалагдана. Буруу хаягийг сервер хүлээж авахгүй.</p>
      </section>
      <section className="mna-card mna-card-pad mna-stack">
        <h2 style={{ fontSize: 15 }}>Системийн төлөв</h2>
        <div className="mna-row"><span className={`mna-pill ${session.configured.auth ? 'ok' : 'bad'}`}>Нэвтрэлт</span><span className={`mna-pill ${session.configured.supabase ? 'ok' : 'bad'}`}>Supabase CMS</span><span className={`mna-pill ${session.configured.github ? 'ok' : 'warn'}`}>GitHub (аялал, мэдээ)</span></div>
        <p className="mna-small mna-muted">Хуудасны агуулга, дизайн, тохиргоо Supabase-д шууд нийтлэгдэнэ. Аялал, мэдээ GitHub-ийн data/*.json файлд хадгалагдаж, Vercel deploy хийгдсэний дараа сайт дээр харагдана.</p>
      </section>
      <section className="mna-card mna-card-pad mna-stack" id="history">
        <h2 style={{ fontSize: 15 }}>Нийтлэлтийн түүх</h2>
        <p className="mna-small mna-muted">Хуудас, цэс, дизайн, тохиргооны бүх нийтлэлт энд хадгалагдана. Аль ч нийтлэлтийг өмнөх төлөв рүү нь сэргээж болно.</p>
        <button type="button" className="mna-btn" onClick={() => setHistory('all')}>Бүх түүхийг харах</button>
      </section>
    </div>}
    {picker && <MediaPicker onClose={() => setPicker(false)} onSelect={url => { if (!url.startsWith('https://')) { notify('bad', 'Лого https:// зураг байх ёстой.'); return; } setSite({ logo: url }); setPicker(false); }} />}
    {history && <HistoryDialog scope={history === 'scope' ? 'site:settings' : undefined} onClose={() => setHistory('')} onRestored={() => void draft.load()} />}
  </div>;
}
