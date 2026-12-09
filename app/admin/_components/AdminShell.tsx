'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { api } from './api';
import { Icon, Notice, Spinner } from './ui';
import './admin.css';

type Toast = { id: number; kind: 'ok' | 'bad' | 'warn' | 'info'; text: string };
type Session = { authenticated: boolean; configured: { auth: boolean; supabase: boolean; github: boolean } };
type AdminState = {
  session: Session;
  notify: (kind: Toast['kind'], text: string) => void;
  setDirty: (key: string, dirty: boolean) => void;
  confirmLeave: () => boolean;
};
const Ctx = createContext<AdminState | null>(null);
export function useAdmin() {
  const v = useContext(Ctx);
  if (!v) throw new Error('AdminShell missing');
  return v;
}
/** Register unsaved changes for the current screen (sidebar + tab close are guarded). */
export function useDirty(key: string, dirty: boolean) {
  const { setDirty } = useAdmin();
  useEffect(() => { setDirty(key, dirty); return () => setDirty(key, false); }, [key, dirty, setDirty]);
}

export const NAV = [
  { href: '/admin', label: 'Хяналтын самбар', en: 'Dashboard', icon: Icon.dashboard },
  { href: '/admin/pages', label: 'Хуудсууд', en: 'Pages', icon: Icon.pages },
  { href: '/admin/tours', label: 'Аялал, хөтөлбөр', en: 'Tours & Programmes', icon: Icon.tours },
  { href: '/admin/news', label: 'Мэдээ', en: 'News', icon: Icon.news },
  { href: '/admin/media', label: 'Зургийн сан', en: 'Media Library', icon: Icon.media },
  { href: '/admin/navigation', label: 'Цэс ба Footer', en: 'Navigation & Footer', icon: Icon.nav },
  { href: '/admin/design', label: 'Дизайны тохиргоо', en: 'Design Settings', icon: Icon.design },
  { href: '/admin/settings', label: 'Сайтын тохиргоо', en: 'Website Settings', icon: Icon.settings },
];
const FLUSH = ['/admin/pages', '/admin/navigation', '/admin/design'];

function Login({ configured, onDone }: { configured: Session['configured']; onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try { await api('/api/cms-admin/session', { action: 'login', password }); setPassword(''); onDone(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Нэвтэрч чадсангүй.'); }
    finally { setBusy(false); }
  }
  return <div className="mna mna-login" style={{ display: 'grid' }}>
    <form onSubmit={submit} aria-label="Админ нэвтрэх">
      <div className="mna-brand" style={{ padding: 0, border: 0 }}><span className="mna-brand-mark">MN</span><div><strong>MONGOL NAMSHIN</strong><small>CMS удирдлага</small></div></div>
      <h1 style={{ fontSize: 19 }}>Нэвтрэх</h1>
      {!configured.auth && <Notice kind="warn">Сервер дээр MN_ADMIN_PASSWORD (16+) ба MN_ADMIN_SESSION_SECRET (32+) тохируулаагүй байна.</Notice>}
      <label className="mna-field">Админы нууц үг<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} autoFocus required /></label>
      {error && <Notice kind="bad">{error}</Notice>}
      <button className="mna-btn primary" type="submit" disabled={busy || !password}>{busy ? 'Шалгаж байна…' : 'Нэвтрэх'}</button>
      <Link className="mna-small mna-muted" href="/">← Сайт руу буцах</Link>
    </form>
  </div>;
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/admin';
  const [session, setSession] = useState<Session | null>(null);
  const [loadError, setLoadError] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [menu, setMenu] = useState(false);
  const dirty = useRef(new Set<string>());
  const [dirtyCount, setDirtyCount] = useState(0);

  const refresh = useCallback(async () => {
    try { const s = await api<Session & { ok: boolean }>('/api/cms-admin/session'); setSession({ authenticated: s.authenticated, configured: s.configured }); setLoadError(''); }
    catch (e) { setLoadError(e instanceof Error ? e.message : 'Сервертэй холбогдсонгүй.'); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session fetch
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    const onUnauthorized = () => setSession(s => s ? { ...s, authenticated: false } : s);
    window.addEventListener('mna:unauthorized', onUnauthorized);
    const onBeforeUnload = (e: BeforeUnloadEvent) => { if (dirty.current.size) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => { window.removeEventListener('mna:unauthorized', onUnauthorized); window.removeEventListener('beforeunload', onBeforeUnload); };
  }, []);

  const notify = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t.slice(-3), { id, kind, text }]);
    window.setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), kind === 'bad' ? 9000 : 4500);
  }, []);
  const setDirty = useCallback((key: string, value: boolean) => {
    if (value) dirty.current.add(key); else dirty.current.delete(key);
    setDirtyCount(dirty.current.size);
  }, []);
  const confirmLeave = useCallback(() => !dirty.current.size || window.confirm('Хадгалаагүй өөрчлөлт байна. Хадгалахгүйгээр гарах уу?'), []);

  async function logout() {
    if (!confirmLeave()) return;
    try { await api('/api/cms-admin/session', { action: 'logout' }); } catch { /* cookie is cleared anyway */ }
    dirty.current.clear(); setDirtyCount(0);
    setSession(s => s ? { ...s, authenticated: false } : s);
  }

  if (!session) return <div className="mna mna-loading" style={{ display: 'grid' }}>{loadError ? <div className="mna-stack" style={{ alignItems: 'center' }}><Notice kind="bad">{loadError}</Notice><button className="mna-btn" onClick={() => void refresh()}>Дахин оролдох</button></div> : <Spinner label="Ачааллаж байна…" />}</div>;
  if (!session.authenticated) return <Login configured={session.configured} onDone={() => void refresh()} />;

  const current = NAV.filter(n => n.href === '/admin' ? pathname === '/admin' : pathname.startsWith(n.href)).pop() || NAV[0];
  const flush = FLUSH.some(p => pathname.startsWith(p));
  return <Ctx.Provider value={{ session, notify, setDirty, confirmLeave }}>
    <div className={`mna${menu ? ' menu-open' : ''}`}>
      <aside className="mna-side" aria-label="Админ цэс">
        <div className="mna-brand"><span className="mna-brand-mark">MN</span><div><strong>MONGOL NAMSHIN</strong><small>CMS удирдлага</small></div></div>
        <nav className="mna-nav">
          {NAV.map(item => <Link key={item.href} href={item.href} className={item === current ? 'is-active' : ''} title={item.en}
            onClick={e => { if (item.href !== pathname && !confirmLeave()) { e.preventDefault(); return; } if (item.href !== pathname) { dirty.current.clear(); setDirtyCount(0); } setMenu(false); }}>
            {item.icon}<span>{item.label}</span>
          </Link>)}
        </nav>
        <div className="mna-side-foot">
          <a href="/" target="_blank" rel="noreferrer">Сайтыг нээх ↗</a>
          <button type="button" onClick={() => void logout()}>Гарах</button>
        </div>
      </aside>
      <div className="mna-main">
        <header className="mna-top">
          <button type="button" className="mna-menu-btn" aria-label="Цэс" onClick={() => setMenu(v => !v)}>☰</button>
          <span className="mna-top-title">{current.label}</span><span className="mna-top-crumb">· {current.en}</span>
          <span className="mna-top-spacer" />
          {dirtyCount > 0 && <span className="mna-dirty">Хадгалаагүй өөрчлөлт</span>}
          {!session.configured.supabase && <span className="mna-pill bad" title="MN_SUPABASE_URL / MN_SUPABASE_SERVICE_ROLE_KEY">Supabase тохируулаагүй</span>}
          {!session.configured.github && <span className="mna-pill warn" title="MN_GITHUB_TOKEN">GitHub тохируулаагүй</span>}
        </header>
        <main className={`mna-body${flush ? ' is-flush' : ''}`} onClick={() => menu && setMenu(false)}>{children}</main>
      </div>
      <div className="mna-toasts" aria-live="polite">{toasts.map(t => <Notice key={t.id} kind={t.kind}>{t.text}</Notice>)}</div>
    </div>
  </Ctx.Provider>;
}

/** Navigate inside the admin while respecting unsaved changes. */
export function useAdminNav() {
  const router = useRouter();
  const { confirmLeave } = useAdmin();
  return (href: string) => { if (confirmLeave()) router.push(href); };
}
