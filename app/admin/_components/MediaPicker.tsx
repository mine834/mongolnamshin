'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, fmtSize, uploadImage, type ApiResult } from './api';
import { useAdmin } from './AdminShell';
import { Notice, Spinner } from './ui';

export type MediaFile = { name: string; url: string; size: number; type: string; created_at: string };

export function useMedia(query: string) {
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setError('');
    try { const d = await api<ApiResult & { files: MediaFile[] }>(`/api/cms-admin/media?q=${encodeURIComponent(query)}`); setFiles(d.files); }
    catch (e) { setError(e instanceof Error ? e.message : 'Зургийн сан уншиж чадсангүй.'); setFiles([]); }
  }, [query]);
  useEffect(() => { const t = window.setTimeout(() => void load(), 200); return () => window.clearTimeout(t); }, [load]);
  return { files, error, load };
}

/** Modal to choose an existing image or upload a new one (Supabase Storage). */
export function MediaPicker({ onSelect, onClose }: { onSelect: (url: string) => void; onClose: () => void }) {
  const { notify } = useAdmin();
  const [query, setQuery] = useState('');
  const { files, error, load } = useMedia(query);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState('');
  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try { const r = await uploadImage(file); notify('ok', 'Зураг байршууллаа.'); await load(); onSelect(r.url); }
    catch (e) { notify('bad', e instanceof Error ? e.message : 'Байршуулж чадсангүй.'); }
    finally { setBusy(false); }
  }
  return <div className="mna-dialog-back" role="presentation" onClick={onClose}>
    <div className="mna-dialog wide" role="dialog" aria-modal="true" aria-label="Зургийн сан" onClick={e => e.stopPropagation()}>
      <div className="mna-row" style={{ justifyContent: 'space-between' }}><h2>Зургийн сан</h2><button type="button" className="mna-btn small" onClick={onClose}>Хаах</button></div>
      <div className="mna-row">
        <input type="search" placeholder="Файлын нэрээр хайх" value={query} onChange={e => setQuery(e.target.value)} style={{ flex: 1, minWidth: 180 }} />
        <label className="mna-btn primary" style={{ cursor: busy ? 'wait' : 'pointer' }}>{busy ? 'Байршуулж байна…' : 'Шинэ зураг оруулах'}
          <input type="file" accept="image/png,image/jpeg,image/webp" hidden disabled={busy} onChange={e => { void upload(e.target.files?.[0]); e.target.value = ''; }} /></label>
      </div>
      <div className="mna-row"><input type="url" placeholder="эсвэл https://... зургийн хаяг" value={url} onChange={e => setUrl(e.target.value)} style={{ flex: 1 }} /><button type="button" className="mna-btn" disabled={!/^https:\/\/\S+$/.test(url)} onClick={() => onSelect(url)}>Хаягаар сонгох</button></div>
      {error && <Notice kind="bad">{error}</Notice>}
      <div style={{ overflow: 'auto', minHeight: 200 }}>
        {!files ? <Spinner label="Ачааллаж байна…" /> : !files.length ? <p className="mna-empty">Зураг олдсонгүй.</p> :
          <div className="mna-media-grid">{files.map(f => <button key={f.name} type="button" className="mna-media" onClick={() => onSelect(f.url)} title={f.name}>
            <img src={f.url} alt={f.name} loading="lazy" /><div>{f.name} · {fmtSize(f.size)}</div></button>)}</div>}
      </div>
      <p className="mna-small mna-muted">JPG, PNG, WEBP · 5MB хүртэл. Файлын төрөл, хэмжээ серверт дахин шалгагдана.</p>
    </div>
  </div>;
}
