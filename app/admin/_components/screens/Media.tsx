'use client';
import { useRef, useState, type ChangeEvent } from 'react';
import { api, checkImageFile, fileToBase64, fmtDate, fmtSize, uploadImage } from '../api';
import { useAdmin } from '../AdminShell';
import { useMedia, type MediaFile } from '../MediaPicker';
import { Icon, Notice, PageHead, Spinner, useConfirm } from '../ui';

export default function MediaAdmin() {
  const { notify } = useAdmin();
  const [query, setQuery] = useState('');
  const { files, error, load } = useMedia(query);
  const [active, setActive] = useState<MediaFile | null>(null);
  const [busy, setBusy] = useState('');
  const upload = useRef<HTMLInputElement>(null);
  const replace = useRef<HTMLInputElement>(null);
  const { ask, dialog } = useConfirm();

  async function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const list = [...(e.target.files || [])]; e.target.value = '';
    if (!list.length) return;
    setBusy('upload');
    let done = 0;
    for (const f of list) {
      try { await uploadImage(f); done++; } catch (err) { notify('bad', `${f.name}: ${err instanceof Error ? err.message : 'алдаа'}`); }
    }
    setBusy('');
    if (done) { notify('ok', `${done} зураг байршууллаа.`); await load(); }
  }
  async function onReplace(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f || !active) return;
    const problem = checkImageFile(f);
    if (problem) { notify('bad', problem); return; }
    const okay = await ask('Зургийг солих уу?', <>“{active.name}” файлыг шинэ зургаар солино. Энэ зургийг ашиглаж буй бүх хуудас шинэ зургийг харуулна. Хуучин зураг нөөцөд (_replaced/) хадгалагдана.</>, 'Солих', true);
    if (!okay) return;
    setBusy('replace');
    try {
      await api('/api/cms-admin/media', { action: 'replace', target: active.name, name: f.name, base64: await fileToBase64(f) });
      notify('ok', 'Зураг солигдлоо. Браузерын кэшээс болж хуучин зураг түр харагдаж магадгүй.');
      await load();
    } catch (err) { notify('bad', err instanceof Error ? err.message : 'Солиж чадсангүй.'); }
    finally { setBusy(''); }
  }
  async function copy(url: string) {
    try { await navigator.clipboard.writeText(url); notify('ok', 'URL хуулагдлаа.'); } catch { window.prompt('URL хуулах:', url); }
  }

  return <div className="mna-stack">
    {dialog}
    <PageHead title="Зургийн сан" description="Supabase Storage (mn-cms-media). JPG, PNG, WEBP · 5MB хүртэл. Сервер дээр файлын төрөл, хэмжээг шалгана.">
      <input type="search" placeholder="Файлын нэрээр хайх…" value={query} onChange={e => setQuery(e.target.value)} style={{ width: 220 }} aria-label="Хайх" />
      <button type="button" className="mna-btn" onClick={() => void load()}>{Icon.refresh}</button>
      <button type="button" className="mna-btn primary" disabled={busy !== ''} onClick={() => upload.current?.click()}>{Icon.plus}{busy === 'upload' ? 'Байршуулж байна…' : 'Зураг байршуулах'}</button>
      <input ref={upload} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={e => void onUpload(e)} />
    </PageHead>
    {error && <Notice kind="bad">{error}</Notice>}
    <div className="mna-split" style={{ gridTemplateColumns: 'minmax(0,1fr) 300px' }}>
      <section className="mna-card mna-card-pad">
        {!files ? <Spinner label="Ачааллаж байна…" /> : !files.length ? <p className="mna-empty">{query ? 'Хайлтад тохирох зураг алга.' : 'Зураг алга. “Зураг байршуулах” дарна уу.'}</p> :
          <div className="mna-media-grid">{files.map(f => <button key={f.name} type="button" className={`mna-media${active?.name === f.name ? ' is-active' : ''}`} onClick={() => setActive(f)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.url} alt={f.name} loading="lazy" /><div title={f.name}>{f.name}</div></button>)}</div>}
      </section>
      <aside className="mna-card mna-card-pad mna-stack" style={{ position: 'sticky', top: 0 }}>
        {!active ? <p className="mna-muted mna-small">Дэлгэрэнгүй харах, URL хуулах, солихын тулд зураг сонгоно уу.</p> : <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={active.url} alt={active.name} style={{ width: '100%', borderRadius: 8, background: '#f2f4f7' }} />
          <div className="mna-small" style={{ wordBreak: 'break-all' }}><strong>{active.name}</strong><br />{active.type} · {fmtSize(active.size)}<br />{fmtDate(active.created_at)}</div>
          <button type="button" className="mna-btn" onClick={() => void copy(active.url)}>URL хуулах</button>
          <a className="mna-btn" href={active.url} target="_blank" rel="noreferrer">{Icon.external}Шинэ цонхонд нээх</a>
          <button type="button" className="mna-btn" disabled={busy !== ''} onClick={() => replace.current?.click()}>{busy === 'replace' ? 'Сольж байна…' : 'Ижил төрлийн зургаар солих'}</button>
          <input ref={replace} type="file" accept={active.type || 'image/*'} hidden onChange={e => void onReplace(e)} />
          <p className="mna-small mna-muted">Устгах үйлдэл санаатайгаар байхгүй: сайтад ашиглагдаж буй зураг алдагдахаас хамгаална.</p>
        </>}
      </aside>
    </div>
  </div>;
}
