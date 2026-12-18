'use client';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CmsInitialData, PublicCmsRecord } from '../../cms-initial';
import { changeKey, type Change, type CmsRoute, type Kind, type Lang } from '../../../lib/cms-shared';
import { api, type ApiResult } from './api';
import { useAdmin, useDirty } from './AdminShell';
import { Icon } from './ui';

type Row = PublicCmsRecord & { lang: Lang };
type Ref = Pick<Change, 'route' | 'lang' | 'kind' | 'source'>;
const serialize = (m: Map<string, Change>) => JSON.stringify([...m.values()].sort((a, b) => changeKey(a).localeCompare(changeKey(b))));

/**
 * Draft model for one editing scope: published rows + pending changes.
 * Nothing touches the live site until publish(); drafts persist server-side.
 */
export function useCmsDraft(scope: string) {
  const { notify } = useAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [changes, setChanges] = useState<Map<string, Change>>(new Map());
  const [saved, setSaved] = useState('[]');
  const [draftAt, setDraftAt] = useState('');
  const [busy, setBusy] = useState<'' | 'load' | 'draft' | 'publish' | 'discard'>('load');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setBusy('load'); setError('');
    try {
      const data = await api<ApiResult & { rows: Row[]; draft: { changes: Change[]; updated_at: string } | null }>(`/api/cms-admin/content?scope=${encodeURIComponent(scope)}`);
      setRows(data.rows);
      const m = new Map<string, Change>();
      for (const c of data.draft?.changes || []) m.set(changeKey(c), c);
      setChanges(m); setSaved(serialize(m)); setDraftAt(data.draft?.updated_at || '');
    } catch (e) { setError(e instanceof Error ? e.message : 'Уншиж чадсангүй.'); }
    finally { setBusy(''); }
  }, [scope]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- (re)load from the server when the scope changes
  useEffect(() => { void load(); }, [load]);

  const published = useMemo(() => {
    const m = new Map<string, Row>();
    for (const r of rows || []) { const k = changeKey(r as unknown as Ref); const prior = m.get(k); if (!prior || (r.updated_at || '') >= (prior.updated_at || '')) m.set(k, r); }
    return m;
  }, [rows]);
  const dirty = serialize(changes) !== saved;
  useDirty(`cms:${scope}`, dirty);

  /** Value the visitor would see after publishing (undefined = original code text). */
  const value = useCallback((ref: Ref): string | undefined => {
    const k = changeKey(ref);
    if (changes.has(k)) { const v = changes.get(k)!.value; return v === null ? undefined : v; }
    return published.get(k)?.value;
  }, [changes, published]);
  const isChanged = useCallback((ref: Ref) => changes.has(changeKey(ref)), [changes]);
  const isPublished = useCallback((ref: Ref) => published.has(changeKey(ref)), [published]);
  const set = useCallback((ref: Ref, v: string | null) => {
    setChanges(prev => {
      const next = new Map(prev); const k = changeKey(ref);
      const live = published.get(k)?.value ?? null;
      if (v === live) next.delete(k); else next.set(k, { ...ref, value: v });
      return next;
    });
  }, [published]);
  const undo = useCallback((ref: Ref) => setChanges(prev => { const next = new Map(prev); next.delete(changeKey(ref)); return next; }), []);

  const preview: CmsInitialData = useMemo(() => {
    const out: CmsInitialData = { mn: [], en: [], ko: [] };
    const stamp = new Date().toISOString();
    const merged = new Map<string, Row>(published);
    for (const [k, c] of changes) {
      if (c.value === null) merged.delete(k);
      else merged.set(k, { route: c.route, lang: c.lang, kind: c.kind, source: c.source, value: c.value, updated_at: stamp });
    }
    for (const r of merged.values()) out[r.lang]!.push({ route: r.route, kind: r.kind as Kind, source: r.source, value: r.value, updated_at: r.updated_at });
    return out;
  }, [published, changes]);

  async function saveDraft() {
    setBusy('draft');
    try { const d = await api<ApiResult & { draft: { updated_at: string } }>('/api/cms-admin/content', { action: 'draft', scope, changes: [...changes.values()] }); setSaved(serialize(changes)); setDraftAt(d.draft.updated_at); notify('ok', d.message || 'Ноорог хадгалагдлаа.'); return true; }
    catch (e) { notify('bad', e instanceof Error ? e.message : 'Ноорог хадгалж чадсангүй.'); return false; }
    finally { setBusy(''); }
  }
  /** Returns true on success, otherwise the error message. `quiet` leaves messaging to the caller. */
  async function publish(label: string, quiet = false): Promise<true | string> {
    setBusy('publish');
    try {
      const d = await api('/api/cms-admin/content', { action: 'publish', scope, label, changes: [...changes.values()] });
      if (!quiet) notify('ok', d.message || 'Нийтлэгдлээ.');
      await load();
      return true;
    } catch (e) { const msg = e instanceof Error ? e.message : 'Нийтэлж чадсангүй.'; if (!quiet) notify('bad', msg); setBusy(''); return msg; }
  }
  async function discard() {
    setBusy('discard');
    try { await api('/api/cms-admin/content', { action: 'discard', scope }); await load(); notify('ok', 'Ноорог цуцлагдлаа. Нийтлэгдсэн хувилбар хэвээр.'); }
    catch (e) { notify('bad', e instanceof Error ? e.message : 'Цуцалж чадсангүй.'); setBusy(''); }
  }
  const langChanged = (lang: Lang) => [...changes.values()].some(c => c.lang === lang);
  return { rows, published, changes, value, set, undo, isChanged, isPublished, preview, dirty, draftAt, busy, error, load, saveDraft, publish, discard, langChanged, count: changes.size };
}
export type CmsDraft = ReturnType<typeof useCmsDraft>;

/** Draft / preview / publish controls shared by every CMS editor. */
export function PublishBar({ draft, label, onHistory }: { draft: CmsDraft; label: string; onHistory?: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const busy = draft.busy !== '';
  return <>
    {draft.dirty ? <span className="mna-dirty">Хадгалаагүй</span> : draft.count > 0 ? <span className="mna-pill warn" title={draft.draftAt}>Ноорог · {draft.count}</span> : <span className="mna-pill ok">Нийтлэгдсэн</span>}
    {onHistory && <button type="button" className="mna-btn small ghost" onClick={onHistory} title="Хувилбарын түүх">{Icon.history}Түүх</button>}
    <button type="button" className="mna-btn small" disabled={busy || draft.count === 0} onClick={() => { if (window.confirm('Нийтлээгүй бүх өөрчлөлтийг цуцлах уу? Нийтлэгдсэн сайт өөрчлөгдөхгүй.')) void draft.discard(); }}>Цуцлах</button>
    <button type="button" className="mna-btn small" disabled={busy || !draft.dirty} onClick={() => void draft.saveDraft()}>{draft.busy === 'draft' ? 'Хадгалж байна…' : 'Ноорог хадгалах'}</button>
    <button type="button" className="mna-btn small success" disabled={busy || draft.count === 0} onClick={() => setConfirming(true)}>{draft.busy === 'publish' ? 'Нийтэлж байна…' : 'Нийтлэх'}</button>
    {confirming && <div className="mna-dialog-back" role="presentation" onClick={() => setConfirming(false)}>
      <div className="mna-dialog" role="alertdialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <h2>Сайт дээр нийтлэх үү?</h2>
        <p>{draft.count} өөрчлөлт бодит сайт дээр шууд харагдана. Өмнөх утгууд “Түүх”-д хадгалагдах тул дараа нь сэргээх боломжтой.</p>
        <ul className="mna-small mna-muted" style={{ maxHeight: 180, overflow: 'auto', margin: 0, paddingLeft: 18 }}>
          {[...draft.changes.values()].slice(0, 40).map(c => <li key={changeKey(c)}>{c.lang.toUpperCase()} · {c.route} · {describeSource(c.source)}{c.value === null ? ' → анхны утга' : ''}</li>)}
        </ul>
        <div className="mna-actions" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="mna-btn" onClick={() => setConfirming(false)} autoFocus>Болих</button>
          <button type="button" className="mna-btn success" onClick={() => { setConfirming(false); void draft.publish(label); }}>Нийтлэх</button>
        </div>
      </div>
    </div>}
  </>;
}
export function describeSource(source: string) {
  if (source.startsWith('__MN_SECTION_ORDER')) return 'Хэсгийн дараалал';
  if (source.startsWith('__MN_STYLE_V2__:__section__:')) return `Хэсгийн загвар: ${source.slice(28)}`;
  if (source.startsWith('__MN_STYLE_V2__:__design')) return 'Дизайны тохиргоо';
  if (source.startsWith('__MN_STYLE_V2__:')) return `Формат: ${source.slice(16, 60)}`;
  if (source.startsWith('__MN_SECTION_V1__:')) return `Хэсэг харуулах/нуух: ${source.slice(18)}`;
  if (source.startsWith('__MN_LINK_V1__:')) return `Холбоос: ${source.slice(15)}`;
  if (source.startsWith('__MN_TOUR_ITINERARY_V1__:')) return `Аяллын өдрийн хөтөлбөр #${source.slice(25)}`;
  if (source === '__MN_SITE_V1__') return 'Холбоо барих / сошиал тохиргоо';
  if (source.startsWith('__MN_COMPANY_V1__:')) return `Компанийн хуудас · ${source.slice(18)}`;
  if (source === '__MN_LAYOUT_V1__:breadcrumb') return 'Байрлал: Breadcrumb — бүх хуудас';
  if (source === '__MN_LAYOUT_V1__:director-signature') return 'Байрлал: Захирлын мэндчилгээ — доод бичвэрийн бүлэг';
  if (source === '__MN_GLOBAL_HEADER_LOGO_V1__') return 'Логоны зураг';
  if (source === '__MN_GLOBAL_HEADER_TEXT_V1__') return 'Логоны бичвэр';
  return source.length > 60 ? source.slice(0, 57) + '…' : source;
}

/** Version history for a scope with confirmed restore. */
export function HistoryDialog({ scope, onClose, onRestored }: { scope?: string; onClose: () => void; onRestored: () => void }) {
  const { notify } = useAdmin();
  const [items, setItems] = useState<{ id: string; scope: string; at: string; label: string; count: number }[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  useEffect(() => {
    api<ApiResult & { versions: typeof items }>(`/api/cms-admin/versions${scope ? `?scope=${encodeURIComponent(scope)}` : ''}`).then(d => setItems(d.versions || [])).catch(e => setError(e instanceof Error ? e.message : 'Уншиж чадсангүй.'));
  }, [scope]);
  async function restore(id: string, label: string) {
    if (!window.confirm(`“${label}” нийтлэлтийн ӨМНӨХ төлөв рүү сэргээх үү?\nЭнэ нь сайт дээр шууд нөлөөлнө. Сэргээлт өөрөө шинэ хувилбар болж хадгалагдана.`)) return;
    setBusy(id);
    try { const d = await api('/api/cms-admin/versions', { action: 'restore', id }); notify('ok', d.message || 'Сэргээгдлээ.'); onRestored(); onClose(); }
    catch (e) { notify('bad', e instanceof Error ? e.message : 'Сэргээж чадсангүй.'); }
    finally { setBusy(''); }
  }
  return <div className="mna-dialog-back" role="presentation" onClick={onClose}>
    <div className="mna-dialog" role="dialog" aria-modal="true" aria-label="Хувилбарын түүх" onClick={e => e.stopPropagation()} style={{ maxWidth: 620 }}>
      <h2>Нийтлэлтийн түүх</h2>
      <p className="mna-small">Нийтлэх бүрт өмнөх утгууд хадгалагдана. “Сэргээх” нь тухайн нийтлэлтийг буцаана.</p>
      <div style={{ maxHeight: '55vh', overflow: 'auto' }}>
        {error ? <p className="mna-notice bad">{error}</p> : !items ? <p className="mna-muted">Ачааллаж байна…</p> : !items.length ? <p className="mna-empty">Нийтэлсэн түүх алга.</p> :
          <table className="mna-table"><thead><tr><th>Огноо</th><th>Тайлбар</th><th>Тоо</th><th /></tr></thead><tbody>
            {items.map(v => <tr key={v.id}><td style={{ whiteSpace: 'nowrap' }}>{new Date(v.at).toLocaleString('mn-MN')}</td><td>{v.label}<div className="mna-small mna-muted">{v.scope}</div></td><td>{v.count}</td>
              <td><button type="button" className="mna-btn small" disabled={Boolean(busy) || !v.count} onClick={() => void restore(v.id, v.label)}>{busy === v.id ? '…' : 'Сэргээх'}</button></td></tr>)}
          </tbody></table>}
      </div>
      <div className="mna-actions" style={{ justifyContent: 'flex-end' }}><button type="button" className="mna-btn" onClick={onClose}>Хаах</button></div>
    </div>
  </div>;
}

/**
 * Live preview of a public page. Draft rows are sent over same-origin postMessage,
 * so the preview updates instantly without touching the published site.
 */
export function PreviewFrame({ path, lang, data, extra, device, onDocument, onPick, reloadKey = 0 }: {
  path: string; lang: Lang; data?: CmsInitialData; extra?: Record<string, unknown>; device: 'desktop' | 'mobile';
  onDocument?: (doc: Document | null) => void; onPick?: (target: Element, doc: Document) => void; reloadKey?: number;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const latest = useRef({ data, extra, onPick, onDocument });
  useLayoutEffect(() => { latest.current = { data, extra, onPick, onDocument }; });
  const [loading, setLoading] = useState(true);
  const [src, setSrc] = useState('');

  // The site language comes from the mn-lang cookie (rendered on the server, no flash).
  useEffect(() => {
    const before = document.cookie.match(/(?:^|; )mn-lang=([^;]+)/)?.[1];
    return () => { document.cookie = `mn-lang=${before || 'mn'}; Path=/; Max-Age=31536000; SameSite=Lax`; };
  }, []);
  // The cookie must be written before the iframe requests the page, so the src is set from this effect.
  useEffect(() => {
    document.cookie = `mn-lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sequenced after the cookie write above
    ready.current = false; setLoading(true);
    setSrc(`${path}${path.includes('?') ? '&' : '?'}cms-preview=1&l=${lang}&r=${reloadKey}`);
  }, [path, lang, reloadKey]);

  const post = useCallback(() => {
    const win = frame.current?.contentWindow;
    if (!win || !ready.current) return;
    if (latest.current.data) win.postMessage({ type: 'mn-cms-preview', data: latest.current.data }, location.origin);
    if (latest.current.extra) win.postMessage(latest.current.extra, location.origin);
  }, []);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      if ((e.data as { type?: string })?.type === 'mn-cms-preview-ready') { ready.current = true; post(); }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [post]);
  useEffect(() => { post(); }, [data, extra, post]);

  function onLoad() {
    setLoading(false);
    const doc = frame.current?.contentDocument;
    if (!doc) { latest.current.onDocument?.(null); return; }
    // Keep the editor inside the preview: links select instead of navigating.
    doc.addEventListener('click', ev => {
      const target = ev.target as Element | null;
      if (!target || !latest.current.onPick) return; // select mode off: the page stays interactive
      if (target.closest('[data-mn-hero-nav]')) return; // banner arrows and dots keep working in select mode
      ev.preventDefault(); ev.stopPropagation();
      latest.current.onPick(target, doc);
    }, true);
    latest.current.onDocument?.(doc);
  }
  return <div className={`mna-frame-wrap${device === 'mobile' ? ' is-mobile' : ''}`} style={{ position: 'relative' }}>
    {loading && <div className="mna-skeleton" style={{ position: 'absolute', inset: 12, zIndex: 1 }} aria-label="Ачааллаж байна" />}
    {src && <iframe ref={frame} key={src} src={src} title="Сайтын урьдчилсан харагдац" onLoad={onLoad} />}
  </div>;
}
export type { Row as CmsRow, Ref as CmsRef, CmsRoute };
