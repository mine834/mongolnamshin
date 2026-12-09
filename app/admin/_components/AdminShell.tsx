'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { api } from './api';
import { Icon, Notice, Spinner } from './ui';
import './admin.css';

type Toast = { id: number; kind: 'ok' | 'bad' | 'warn' | 'info'; text: string };
type Session = { authenticated: boolean; user?: { method: 'password' | 'google'; email: string | null; expires: number } | null; configured: { auth: boolean; password?: boolean; google?: boolean; supabase: boolean; github: boolean; reset?: boolean } };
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
  { href: '/admin/navigation', label: 'Толгой цэс', en: 'Header navigation', icon: Icon.nav },
  { href: '/admin/footer', label: 'Footer & Social Links', en: 'Footer & Social Links', icon: Icon.footer },
  { href: '/admin/design', label: 'Дизайны тохиргоо', en: 'Design Settings', icon: Icon.design },
  { href: '/admin/settings', label: 'Сайтын тохиргоо', en: 'Website Settings', icon: Icon.settings },
];
const FLUSH = ['/admin/pages', '/admin/navigation', '/admin/design', '/admin/footer'];

const AUTH_ERRORS: Record<string, string> = {
  not_allowed: 'Энэ Google бүртгэл админы жагсаалтад байхгүй. Зөвшөөрөгдсөн Gmail хаягаар нэвтэрнэ үү.',
  unverified: 'Google бүртгэлийн имэйл баталгаажаагүй байна.',
  denied: 'Google-ээр нэвтрэхийг цуцаллаа.',
  state: 'Нэвтрэх хүсэлтийн хугацаа дууссан эсвэл буруу байна. Дахин оролдоно уу.',
  exchange: 'Google-тэй холбогдож чадсангүй. Дахин оролдоно уу.',
  token: 'Google-ийн хариу баталгаажсангүй. Дахин оролдоно уу.',
  google_off: 'Google-ээр нэвтрэх тохиргоо хийгдээгүй байна.',
  host: 'Энэ хаягаас Google-ээр нэвтрэх боломжгүй (redirect хаяг бүртгэгдээгүй).',
};
function readAuthError() {
  if (typeof window === 'undefined') return '';
  return AUTH_ERRORS[new URLSearchParams(window.location.search).get('auth_error') || ''] || '';
}

function readResetToken() {
  if (typeof window === 'undefined') return '';
  const t = new URLSearchParams(window.location.search).get('reset') || '';
  return /^[A-Za-z0-9_-]{40,60}$/.test(t) ? t : '';
}

function Login({ configured, onDone, expired = false }: { configured: Session['configured']; onDone: () => void; expired?: boolean }) {
  const [token] = useState(readResetToken);
  const [authError] = useState(readAuthError);
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>(token ? 'reset' : 'login');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  // Keep the one-time token out of the address bar / history once it has been read.
  useEffect(() => { if (token || authError) window.history.replaceState(null, '', window.location.pathname); }, [token, authError]);
  const go = (m: typeof mode) => { setMode(m); setError(''); setInfo(''); setPassword(''); setConfirm(''); };

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setInfo('');
    try {
      if (mode === 'login') { await api('/api/cms-admin/session', { action: 'login', password }); setPassword(''); onDone(); }
      else if (mode === 'forgot') { const r = await api<{ ok: boolean; message: string }>('/api/cms-admin/session', { action: 'forgot' }); setInfo(r.message); }
      else {
        if (password !== confirm) throw new Error('Хоёр нууц үг таарахгүй байна.');
        await api('/api/cms-admin/session', { action: 'reset', token, password }); setPassword(''); setConfirm(''); onDone();
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Алдаа гарлаа.'); }
    finally { setBusy(false); }
  }
  const title = mode === 'login' ? 'Нэвтрэх' : mode === 'forgot' ? 'Нууц үг сэргээх' : 'Шинэ нууц үг';
  return <div className="mna mna-login" style={{ display: 'grid' }}>
    <form onSubmit={submit} aria-label={title}>
      <div className="mna-brand" style={{ padding: 0, border: 0 }}><span className="mna-brand-mark">MN</span><div><strong>MONGOL NAMSHIN</strong><small>CMS удирдлага</small></div></div>
      <h1 style={{ fontSize: 19 }}>{title}</h1>
      {!configured.auth && <Notice kind="warn">Сервер дээр MN_ADMIN_SESSION_SECRET (32+) болон Google эсвэл нууц үгийн тохиргоо дутуу байна.</Notice>}
      {mode === 'login' && <>
        {expired && <Notice kind="warn">Нэвтрэлтийн хугацаа дууссан. Үргэлжлүүлэхийн тулд дахин нэвтэрнэ үү.</Notice>}
        {authError && <Notice kind="bad">{authError}</Notice>}
        {configured.google && <a className="mna-btn mna-google" href="/api/cms-admin/google/start" onClick={e => { if (expired && !window.confirm('Google руу шилжихэд энэ дэлгэцийн хадгалаагүй өөрчлөлт алга болно. Үргэлжлүүлэх үү?')) e.preventDefault(); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8Z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z"/></svg>
          Google-ээр нэвтрэх</a>}
        {configured.google && configured.password && <div className="mna-or"><span>эсвэл нууц үгээр (түр)</span></div>}
        {!configured.password ? null : <>
        <label className="mna-field">Админы нууц үг<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} autoFocus={!configured.google} required /></label>
        {error && <Notice kind="bad">{error}</Notice>}
        <button className="mna-btn primary" type="submit" disabled={busy || !password}>{busy ? 'Шалгаж байна…' : 'Нэвтрэх'}</button>
        <button className="mna-linkbtn" type="button" onClick={() => go('forgot')}>Нууц үгээ мартсан уу?</button>
        </>}
        {!configured.google && !configured.password && <Notice kind="warn">Нэвтрэх арга тохируулаагүй байна: MN_GOOGLE_CLIENT_ID, MN_GOOGLE_CLIENT_SECRET, MN_ADMIN_EMAILS эсвэл MN_ADMIN_PASSWORD.</Notice>}
      </>}
      {mode === 'forgot' && <>
        <p className="mna-muted mna-small" style={{ margin: 0 }}>Сайтын админы бүртгэлтэй имэйл рүү нууц үг шинэчлэх холбоос илгээнэ. Холбоос 30 минут хүчинтэй.</p>
        {configured.reset === false && <Notice kind="warn">Имэйлээр сэргээх тохиргоо дутуу байна: сервер дээр MN_ADMIN_EMAIL ба MN_RESEND_API_KEY тохируулна уу.</Notice>}
        {info && <Notice kind="ok">{info}</Notice>}
        {error && <Notice kind="bad">{error}</Notice>}
        <button className="mna-btn primary" type="submit" disabled={busy || configured.reset === false}>{busy ? 'Илгээж байна…' : info ? 'Дахин илгээх' : 'Холбоос илгээх'}</button>
        <button className="mna-linkbtn" type="button" onClick={() => go('login')}>← Нэвтрэх рүү буцах</button>
      </>}
      {mode === 'reset' && <>
        <label className="mna-field">Шинэ нууц үг (12+ тэмдэгт)<input type="password" autoComplete="new-password" minLength={12} maxLength={200} value={password} onChange={e => setPassword(e.target.value)} autoFocus required /></label>
        <label className="mna-field">Шинэ нууц үг дахин<input type="password" autoComplete="new-password" minLength={12} maxLength={200} value={confirm} onChange={e => setConfirm(e.target.value)} required /></label>
        {error && <Notice kind="bad">{error}</Notice>}
        <button className="mna-btn primary" type="submit" disabled={busy || password.length < 12 || !confirm}>{busy ? 'Хадгалж байна…' : 'Нууц үг хадгалах'}</button>
        <button className="mna-linkbtn" type="button" onClick={() => go('login')}>← Нэвтрэх рүү буцах</button>
      </>}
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

  // Once signed in, an expired session shows the login over the current screen (unsaved edits stay).
  const [expired, setExpired] = useState(false);
  const refresh = useCallback(async () => {
    try { const s = await api<Session & { ok: boolean }>('/api/cms-admin/session'); setSession({ authenticated: s.authenticated, user: s.user, configured: s.configured }); setLoadError(''); if (s.authenticated) setExpired(false); }
    catch (e) { setLoadError(e instanceof Error ? e.message : 'Сервертэй холбогдсонгүй.'); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session fetch
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    const onUnauthorized = () => setExpired(true);
    window.addEventListener('mna:unauthorized', onUnauthorized);
    const onBeforeUnload = (e: BeforeUnloadEvent) => { if (dirty.current.size) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => { window.removeEventListener('mna:unauthorized', onUnauthorized); window.removeEventListener('beforeunload', onBeforeUnload); };
  }, []);

  // Show the login again when the 8-hour session runs out, even without a request failing.
  const expiresAt = session?.user?.expires || 0;
  useEffect(() => {
    if (!expiresAt) return;
    const id = window.setTimeout(() => setExpired(true), Math.max(0, Math.min(expiresAt - Date.now(), 2 ** 31 - 1)));
    return () => window.clearTimeout(id);
  }, [expiresAt]);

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
    dirty.current.clear(); setDirtyCount(0); setExpired(false);
    setSession(s => s ? { ...s, authenticated: false, user: null } : s);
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
          {session.user && <span className="mna-user" title={session.user.method === 'google' ? 'Google бүртгэл' : 'Нууц үгээр нэвтэрсэн (түр арга)'}>{session.user.method === 'google' ? session.user.email : 'Нууц үгээр (түр)'}</span>}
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
    {expired && <Login configured={session.configured} expired onDone={() => void refresh()} />}
  </Ctx.Provider>;
}

/** Navigate inside the admin while respecting unsaved changes. */
export function useAdminNav() {
  const router = useRouter();
  const { confirmLeave } = useAdmin();
  return (href: string) => { if (confirmLeave()) router.push(href); };
}
