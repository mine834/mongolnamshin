'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { api } from './api';
import { PAGES } from '../../../lib/cms-shared';
import { Icon, Notice, Spinner } from './ui';
import './admin.css';

type Toast = { id: number; kind: 'ok' | 'bad' | 'warn' | 'info'; text: string };
type Session = { authenticated: boolean; user?: { expires: number } | null; configured: { auth: boolean; supabase: boolean; github: boolean; reset?: boolean } };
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

type NavChild = { key: string; label: string; href: string; child?: boolean };
type NavItem = { href: string; label: string; en: string; hint: string; icon: ReactNode; children?: NavChild[] };
/** Opens a page in the page editor without reloading it (PageEditor listens; it asks first if there are unsaved changes). */
export const OPEN_PAGE_EVENT = 'mna:open-page';
/** Sent by the page editor whenever the open page changes, so the sidebar can mark it. */
export const PAGE_SHOWN_EVENT = 'mna:page-shown';
/** Sent by the company editor: the parts of the open company page, listed under it in the sidebar. A part is opened
 *  with OPEN_PAGE_EVENT, detail "<page>/<part>". */
export const PAGE_PARTS_EVENT = 'mna:page-parts';
export type PageParts = { page: string; open: string; parts: { key: string; label: string; hidden: boolean }[] };
type NavGroup = { id: string; label: string; icon: ReactNode; items: NavItem[] };
/** Sidebar, grouped by what the editor wants to do. Every admin screen appears exactly once. */
export const NAV_GROUPS: NavGroup[] = [
  { id: 'content', label: 'Агуулга', icon: Icon.pages, items: [
    { href: '/admin/pages', label: 'Хуудсууд', en: 'Pages', hint: 'Нүүр, Бидний тухай, Холбоо барих… хуудасны бичвэр, зураг', icon: Icon.pages,
      children: PAGES.map(p => ({ key: p.path, label: p.label, href: `/admin/pages?path=${encodeURIComponent(p.path)}`, child: !!p.parent })) },
    { href: '/admin/news', label: 'Мэдээ', en: 'News', hint: 'Мэдээ нэмэх, засах, нийтлэх', icon: Icon.news },
    { href: '/admin/tours', label: 'Аялал, хөтөлбөр', en: 'Tours & Programmes', hint: 'Аяллын жагсаалт, өдрийн хөтөлбөр', icon: Icon.tours },
    { href: '/admin/media', label: 'Зургийн сан', en: 'Media Library', hint: 'Байршуулсан бүх зураг', icon: Icon.media },
  ] },
  { id: 'companies', label: 'Компаниуд', icon: Icon.dashboard, items: [
    { href: '/admin/companies', label: 'Компанийн хуудсууд', en: 'Company pages', hint: 'OGCT, BALIDA, EZ-VISA, Good Morning Tour, Монгол Намшин', icon: Icon.pages,
      children: [['ogct', 'OGCT LLC'], ['balida', 'BALIDA Casual Pub'], ['ezvisa', 'EZ-VISA & TOUR'], ['gmt', 'Good Morning Tour'], ['group', 'Монгол Намшин ХХК']]
        .map(([key, label]) => ({ key, label, href: `/admin/companies?company=${key}` })) },
  ] },
  { id: 'site', label: 'Сайтын бүтэц', icon: Icon.nav, items: [
    { href: '/admin/navigation', label: 'Толгой цэс', en: 'Header navigation', hint: 'Дээд цэсний холбоосууд', icon: Icon.nav },
    { href: '/admin/footer', label: 'Footer, сошиал', en: 'Footer & Social Links', hint: 'Доод хэсэг, холбоо барих, сошиал холбоос', icon: Icon.footer },
  ] },
];
const HOME: NavItem = { href: '/admin', label: 'Нүүр', en: 'Dashboard', hint: 'Тойм, ноорог, сүүлийн нийтлэлт', icon: Icon.dashboard };
const BOTTOM: NavItem[] = [
  { href: '/admin/design', label: 'Дизайны тохиргоо', en: 'Design Settings', hint: 'Өнгө, фонт', icon: Icon.design },
  { href: '/admin/settings', label: 'Сайтын тохиргоо', en: 'Website Settings', hint: 'Сайтын нэр, SEO, нийтлэлтийн түүх', icon: Icon.settings },
];
export const NAV: NavItem[] = [HOME, ...NAV_GROUPS.flatMap(g => g.items), ...BOTTOM];
const groupOf = (item: NavItem) => NAV_GROUPS.find(g => g.items.includes(item));
const FLUSH = ['/admin/pages', '/admin/companies', '/admin/navigation', '/admin/design', '/admin/footer'];

function readResetToken() {
  if (typeof window === 'undefined') return '';
  const t = new URLSearchParams(window.location.search).get('reset') || '';
  return /^[A-Za-z0-9_-]{40,60}$/.test(t) ? t : '';
}

function Login({ configured, onDone, expired = false }: { configured: Session['configured']; onDone: () => void; expired?: boolean }) {
  const [token] = useState(readResetToken);
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>(token ? 'reset' : 'login');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  // Keep the one-time token out of the address bar / history once it has been read.
  useEffect(() => { if (token) window.history.replaceState(null, '', window.location.pathname); }, [token]);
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
      {!configured.auth && <Notice kind="warn">Сервер дээр MN_ADMIN_PASSWORD (16+) ба MN_ADMIN_SESSION_SECRET (32+) тохиргоо дутуу байна.</Notice>}
      {mode === 'login' && <>
        {expired && <Notice kind="warn">Нэвтрэлтийн хугацаа дууссан. Үргэлжлүүлэхийн тулд дахин нэвтэрнэ үү.</Notice>}
        <label className="mna-field">Админы нууц үг<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} autoFocus required /></label>
        {error && <Notice kind="bad">{error}</Notice>}
        <button className="mna-btn primary" type="submit" disabled={busy || !password}>{busy ? 'Шалгаж байна…' : 'Нэвтрэх'}</button>
        <button className="mna-linkbtn" type="button" onClick={() => go('forgot')}>Нууц үгээ мартсан уу?</button>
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
  const [query, setQuery] = useState('');
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  // The page open in the page editor (its sub-item in the sidebar is marked).
  const [shownPage, setShownPage] = useState('');
  const [parts, setParts] = useState<PageParts | null>(null);
  // A click on the company that is already open folds its parts away, and back.
  const [folded, setFolded] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setShownPage(String((e as CustomEvent).detail || ''));
    const onParts = (e: Event) => setParts((e as CustomEvent<PageParts>).detail);
    window.addEventListener(PAGE_SHOWN_EVENT, on);
    window.addEventListener(PAGE_PARTS_EVENT, onParts);
    return () => { window.removeEventListener(PAGE_SHOWN_EVENT, on); window.removeEventListener(PAGE_PARTS_EVENT, onParts); };
  }, []);
  const searchRef = useRef<HTMLInputElement>(null);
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
    // ⌘K / Ctrl+K focuses the menu search.
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setMenu(true); searchRef.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('mna:unauthorized', onUnauthorized); window.removeEventListener('beforeunload', onBeforeUnload); window.removeEventListener('keydown', onKey); };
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
  const currentGroup = groupOf(current);
  const q = query.trim().toLowerCase();
  const match = (n: NavItem) => !q || `${n.label} ${n.en} ${n.hint} ${(n.children || []).map(c => c.label).join(' ')}`.toLowerCase().includes(q);
  const go = (item: NavItem) => (e: React.MouseEvent) => {
    if (item.href !== pathname && !confirmLeave()) { e.preventDefault(); return; }
    if (item.href !== pathname) { dirty.current.clear(); setDirtyCount(0); }
    setMenu(false); setQuery('');
  };
  const openChild = (item: NavItem, c: NavChild) => (e: React.MouseEvent) => {
    const hasParts = item.href === '/admin/companies' && c.key !== 'group';
    if (hasParts && pathname === item.href && shownPage === c.key) { e.preventDefault(); setFolded(v => !v); return; }
    setFolded(false); setQuery('');
    // On a phone the menu stays open here, so a part can be picked next.
    if (!hasParts || pathname !== item.href) setMenu(false);
    // Already in the page editor: switch pages in place (the editor asks about unsaved changes itself).
    if (pathname === item.href) { e.preventDefault(); window.dispatchEvent(new CustomEvent(OPEN_PAGE_EVENT, { detail: c.key })); return; }
    if (!confirmLeave()) { e.preventDefault(); return; }
    dirty.current.clear(); setDirtyCount(0);
  };
  const link = (item: NavItem) => {
    const active = item === current;
    const a = <Link key={item.href} href={item.href} className={active && !item.children ? 'is-active' : active ? 'is-open-parent' : ''} title={item.hint} aria-current={active ? 'page' : undefined} onClick={go(item)}>
      {item.icon}<span>{item.label}</span>
    </Link>;
    if (!item.children) return a;
    const kids = item.children.filter(c => !q || active || c.label.toLowerCase().includes(q));
    const open = active || (!!q && kids.length > 0);
    return <div key={item.href} className="mna-nav-tree">
      {a}
      {open && <div className="mna-nav-kids">{kids.map(c => {
        const on = active && (shownPage ? shownPage === c.key : c === item.children![0]);
        const own = on && parts?.page === c.key && item.href === '/admin/companies' ? parts.parts : [];
        const row = <Link key={c.key} href={c.href} className={`${on ? (own.length ? 'is-open-co' : 'is-active') : ''}${c.child ? ' is-child' : ''}`} aria-current={on && !own.length ? 'page' : undefined} aria-expanded={own.length ? !folded : undefined} onClick={openChild(item, c)}>{c.label}</Link>;
        if (!own.length) return row;
        return <div key={c.key} className="mna-nav-co">{row}
          {!folded && <div className="mna-nav-parts">{own.map(x => <button key={x.key} type="button" className={`${parts?.open === x.key ? 'is-active' : ''}${x.hidden ? ' is-off' : ''}`} aria-current={parts?.open === x.key ? 'page' : undefined} title={x.hidden ? 'Сайтад нуусан' : undefined}
            onClick={() => { setMenu(false); setQuery(''); window.dispatchEvent(new CustomEvent(OPEN_PAGE_EVENT, { detail: `${c.key}/${x.key}` })); }}>{x.label}</button>)}</div>}
        </div>;
      })}</div>}
    </div>;
  };
  const visibleGroups = NAV_GROUPS.map(g => ({ ...g, items: g.items.filter(match) })).filter(g => g.items.length);
  const nothing = q && !match(HOME) && !visibleGroups.length && !BOTTOM.some(match);
  return <Ctx.Provider value={{ session, notify, setDirty, confirmLeave }}>
    <div className={`mna${menu ? ' menu-open' : ''}`}>
      <aside className="mna-side" aria-label="Админ цэс">
        <div className="mna-brand"><span className="mna-brand-mark">MN</span><div><strong>MONGOL NAMSHIN</strong><small>CMS удирдлага</small></div></div>
        <label className="mna-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <input ref={searchRef} type="search" placeholder="Цэс хайх" value={query} onChange={e => setQuery(e.target.value)} aria-label="Цэс хайх"
            onKeyDown={e => { if (e.key === 'Escape') { setQuery(''); e.currentTarget.blur(); } }} />
          <kbd aria-hidden="true">⌘K</kbd>
        </label>
        <nav className="mna-nav">
          {match(HOME) && link(HOME)}
          {visibleGroups.map(g => {
            // Only the group of the current screen starts open; the others open on click (or while searching).
            const open = !!q || (opened[g.id] ?? g.id === currentGroup?.id);
            return <div key={g.id} className={`mna-nav-group${open ? ' is-open' : ''}`}>
              <button type="button" className={`mna-nav-head${g.id === currentGroup?.id ? ' has-active' : ''}`} aria-expanded={open} onClick={() => setOpened(o => ({ ...o, [g.id]: !open }))}>
                {g.icon}<span>{g.label}</span>
                <svg className="mna-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
              </button>
              {open && <div className="mna-nav-sub">{g.items.map(link)}</div>}
            </div>;
          })}
          {nothing && <p className="mna-nav-empty">“{query}” олдсонгүй</p>}
        </nav>
        <div className="mna-nav mna-nav-bottom">{BOTTOM.filter(match).map(link)}</div>
      </aside>
      <div className="mna-main">
        <header className="mna-top">
          <button type="button" className="mna-menu-btn" aria-label="Цэс" onClick={() => setMenu(v => !v)}>☰</button>
          <div className="mna-top-head">
            <nav className="mna-crumbs" aria-label="Байршил">
              {currentGroup && <><span>{currentGroup.label}</span><span aria-hidden="true">/</span></>}
              <strong>{current.label}</strong>
            </nav>
            <TodayLabel />
          </div>
          <span className="mna-top-spacer" />
          {dirtyCount > 0 && <span className="mna-dirty">Хадгалаагүй өөрчлөлт</span>}
          {!session.configured.supabase && <span className="mna-pill bad" title="MN_SUPABASE_URL / MN_SUPABASE_SERVICE_ROLE_KEY">Supabase тохируулаагүй</span>}
          {!session.configured.github && <span className="mna-pill warn" title="MN_GITHUB_TOKEN">GitHub тохируулаагүй</span>}
          <a className="mna-top-visit" href="/" target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>
            <span>Вэбсайт луу зочлох</span>
          </a>
          <button type="button" className="mna-top-logout" onClick={() => void logout()} title="Админаас гарах">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" /></svg>
            <span>Гарах</span>
          </button>
        </header>
        <main className={`mna-body${flush ? ' is-flush' : ''}`} onClick={() => menu && setMenu(false)}>{children}</main>
      </div>
      <div className="mna-backdrop" aria-hidden="true" onClick={() => setMenu(false)} />
      <div className="mna-toasts" aria-live="polite">{toasts.map(t => <Notice key={t.id} kind={t.kind}>{t.text}</Notice>)}</div>
    </div>
    {expired && <Login configured={session.configured} expired onDone={() => void refresh()} />}
  </Ctx.Provider>;
}

const WEEKDAYS = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];
/** "Даваа · 2026.12.21" under the page name; rendered after mount so server and client HTML match. */
function TodayLabel() {
  const [now, setNow] = useState<Date | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- client clock only
  useEffect(() => { setNow(new Date()); }, []);
  if (!now) return null;
  const p = (n: number) => String(n).padStart(2, '0');
  return <span className="mna-today"><b>{WEEKDAYS[now.getDay()]}</b> · {now.getFullYear()}.{p(now.getMonth() + 1)}.{p(now.getDate())}</span>;
}

/** Navigate inside the admin while respecting unsaved changes. */
export function useAdminNav() {
  const router = useRouter();
  const { confirmLeave } = useAdmin();
  return (href: string) => { if (confirmLeave()) router.push(href); };
}
