'use client';
import { useState, type ReactNode } from 'react';
import { LANGS, LANG_LABEL, type Lang } from '../../../lib/cms-shared';

export const Icon = {
  dashboard: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>,
  pages: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>,
  tours: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/><circle cx="12" cy="12" r="9"/></svg>,
  menu: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-1.7 1.2-2.5 3.4-2.5 6.5 0 1.4.9 2.5 2.5 2.5v9"/></svg>,
  news: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h6M7 16h8"/></svg>,
  media: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-8 8"/></svg>,
  footer: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18M7 18.5h4M15 18.5h2"/></svg>,
  nav: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18M3 17h18"/></svg>,
  design: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/></svg>,
  settings: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>,
  external: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>,
  up: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 15 6-6 6 6"/></svg>,
  down: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>,
  eye: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>,
  eyeOff: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/></svg>,
  plus: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>,
  monitor: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>,
  phone: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>,
  trash: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>,
  refresh: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>,
  history: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/></svg>,
};

export function PageHead({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <div className="mna-page-head"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children && <div className="mna-actions">{children}</div>}</div>;
}
export function Notice({ kind, children }: { kind: 'ok' | 'bad' | 'warn' | 'info'; children: ReactNode }) {
  return <div className={`mna-notice ${kind}`} role={kind === 'bad' ? 'alert' : 'status'}>{children}</div>;
}
export function Spinner({ label }: { label?: string }) {
  return <span className="mna-row mna-muted"><span className="mna-spinner" aria-hidden="true" />{label}</span>;
}
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="mna-field">{label}{children}{hint && <small>{hint}</small>}</label>;
}
export function ColorField({ label, value, placeholder, onChange }: { label: string; value: string; placeholder?: string; onChange: (v: string) => void }) {
  const valid = /^#[0-9a-f]{6}$/i.test(value);
  // The text box keeps what is being typed; only a full #rrggbb (or empty) is sent on.
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  if (value !== seen) { setSeen(value); setText(value); }
  const typed = (raw: string) => {
    const t = raw.trim(); setText(t);
    const v = t && !t.startsWith('#') ? `#${t}` : t;
    if (!v || /^#[0-9a-f]{6}$/i.test(v)) onChange(v.toLowerCase());
  };
  const bad = !!text && !/^#?[0-9a-f]{0,6}$/i.test(text);
  return <div className="mna-field">{label}<div className="mna-color">
    <input type="color" aria-label={label} value={valid ? value : (placeholder && /^#[0-9a-f]{6}$/i.test(placeholder) ? placeholder : '#000000')} onChange={e => onChange(e.target.value)} />
    <input type="text" value={text} placeholder={placeholder || 'Одоогийн'} onChange={e => typed(e.target.value)} onBlur={() => setText(value)} maxLength={7} aria-invalid={bad || undefined} title="#rrggbb, жишээ нь #1b3354" />
    {value && <button type="button" className="mna-btn small ghost" onClick={() => onChange('')} title="Анхны утга руу">↺</button>}
  </div></div>;
}
export function LangTabs({ value, onChange, marks }: { value: Lang; onChange: (l: Lang) => void; marks?: Partial<Record<Lang, boolean>> }) {
  return <div className="mna-tabs" role="tablist" aria-label="Хэл">
    {LANGS.map(l => <button key={l} type="button" role="tab" aria-selected={value === l} className={value === l ? 'is-active' : ''} onClick={() => onChange(l)}>{LANG_LABEL[l]}{marks?.[l] && <span className="dot" title="Хадгалаагүй өөрчлөлттэй" />}</button>)}
  </div>;
}
export function Tabs<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <div className="mna-tabs" role="tablist">{options.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={value === k} className={value === k ? 'is-active' : ''} onClick={() => onChange(k)}>{label}</button>)}</div>;
}

type ConfirmState = { title: string; body: ReactNode; confirm: string; danger?: boolean; resolve: (v: boolean) => void } | null;
/** Promise-based confirmation dialog for destructive or publishing actions. */
export function useConfirm() {
  const [state, setState] = useState<ConfirmState>(null);
  const ask = (title: string, body: ReactNode, confirm = 'Тийм', danger = false) => new Promise<boolean>(resolve => setState({ title, body, confirm, danger, resolve }));
  const close = (v: boolean) => { state?.resolve(v); setState(null); };
  const dialog = state ? <div className="mna-dialog-back" role="presentation" onClick={() => close(false)}>
    <div className="mna-dialog" role="alertdialog" aria-modal="true" aria-label={state.title} onClick={e => e.stopPropagation()} onKeyDown={e => { if (e.key === 'Escape') close(false); }}>
      <h2>{state.title}</h2><div className="mna-muted">{state.body}</div>
      <div className="mna-actions" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="mna-btn" onClick={() => close(false)} autoFocus>Болих</button>
        <button type="button" className={`mna-btn ${state.danger ? 'danger' : 'primary'}`} onClick={() => close(true)}>{state.confirm}</button>
      </div>
    </div>
  </div> : null;
  return { ask, dialog };
}
