'use client';
import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { api, type ApiResult, checkImageFile, fileToBase64, fmtDate, fmtSize, uploadImage } from '../api';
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
  const [picked, setPicked] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [dupes, setDupes] = useState<DupeResult | null>(null);
  const shown = files?.filter(f => !removed.includes(f.name)) ?? null;
  const toggle = (name: string) => setPicked(p => p.includes(name) ? p.filter(n => n !== name) : [...p, name]);

  async function remove(targets: MediaFile[]) {
    if (!targets.length) return;
    setBusy('delete');
    let report: UsageResult;
    try { report = await api<UsageResult>('/api/cms-admin/media', { action: 'usage', names: targets.map(t => t.name) }); }
    catch (err) { setBusy(''); notify('bad', err instanceof Error ? err.message : 'Ашиглалтыг шалгаж чадсангүй.'); return; }
    setBusy('');
    if (!report.complete) {
      await ask('Ашиглалтыг бүрэн шалгаж чадсангүй', <><p>Аюулгүй байдлын үүднээс юу ч устгахгүй. Доорх үйлчилгээг засаад дахин оролдоно уу.</p><ul className="mna-small mna-del-errors">{report.errors.map(e => <li key={e}>{e}</li>)}</ul></>, 'Ойлголоо');
      return;
    }
    const free = targets.filter(t => !report.usage[t.name]?.length);
    const used = targets.filter(t => report.usage[t.name]?.length);
    const row = (t: MediaFile, extra?: ReactNode) => <li key={t.name} className="mna-del-item">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={t.url} alt="" /><div><strong>{t.name}</strong><span>{fmtSize(t.size)}</span>{extra}</div></li>;
    const body = <div className="mna-del-list">
      {report.warnings?.length > 0 && <div className="mna-del-note">{report.warnings.map(w => <p key={w}>{w}</p>)}</div>}
      {free.length > 0 && <><p><strong>{free.length}</strong> зураг Supabase Storage-оос <strong>бүрмөсөн устгагдана</strong>. Энэ үйлдлийг буцаах боломжгүй.</p><ul>{free.map(t => row(t))}</ul></>}
      {used.length > 0 && <><p className="mna-del-warn">{used.length} зураг сайтад ашиглагдаж байгаа тул <strong>устгахгүй</strong>:</p>
        <ul>{used.map(t => row(t, <ul className="mna-del-where">{report.usage[t.name].map(w => <li key={w}>{w}</li>)}</ul>))}</ul></>}
    </div>;
    if (!free.length) { await ask('Устгах боломжгүй', body, 'Ойлголоо'); return; }
    const okay = await ask(free.length === 1 ? 'Зургийг бүрмөсөн устгах уу?' : `${free.length} зургийг бүрмөсөн устгах уу?`, body, free.length === 1 ? 'Устгах' : `${free.length} зураг устгах`, true);
    if (!okay) return;
    setBusy('delete');
    try {
      const res = await api<DeleteResult>('/api/cms-admin/media', { action: 'delete', confirm: true, names: free.map(t => t.name) });
      if (res.deleted.length) {
        setRemoved(r => [...r, ...res.deleted]);
        setPicked(p => p.filter(n => !res.deleted.includes(n)));
        if (active && res.deleted.includes(active.name)) setActive(null);
        setDupes(d => d && { ...d, groups: d.groups.map(g => ({ ...g, files: g.files.filter(f => !res.deleted.includes(f.name)) })).filter(g => g.files.length > 1) });
      }
      const blocked = Object.keys(res.blocked);
      notify(res.failed.length || blocked.length ? 'bad' : 'ok', res.message + (blocked.length ? ` Ашиглагдаж буй: ${blocked.join(', ')}.` : '') + (res.failed.length ? ` Устгагдаагүй: ${res.failed.map(n => `${n} (${res.errors?.[n] || 'алдаа'})`).join(', ')}.` : ''));
    } catch (err) { notify('bad', `Юу ч устгагдсангүй: ${err instanceof Error ? err.message : 'алдаа'}`); }
    finally { setBusy(''); }
  }
  async function findDupes() {
    setBusy('dupes');
    try { setDupes(await api<DupeResult>('/api/cms-admin/media', { action: 'duplicates' })); }
    catch (err) { notify('bad', err instanceof Error ? err.message : 'Давхардлыг шалгаж чадсангүй.'); }
    finally { setBusy(''); }
  }
  const byName = (name: string) => shown?.find(f => f.name === name);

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
      <button type="button" className="mna-btn" onClick={() => { setRemoved([]); void load(); }} aria-label="Шинэчлэх">{Icon.refresh}</button>
      <button type="button" className="mna-btn" disabled={busy !== ''} onClick={() => void findDupes()}>{busy === 'dupes' ? 'Шалгаж байна…' : 'Давхардсан зураг шалгах'}</button>
      <button type="button" className="mna-btn primary" disabled={busy !== ''} onClick={() => upload.current?.click()}>{Icon.plus}{busy === 'upload' ? 'Байршуулж байна…' : 'Зураг байршуулах'}</button>
      <input ref={upload} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={e => void onUpload(e)} />
    </PageHead>
    {error && <Notice kind="bad">{error}</Notice>}
    {picked.length > 0 && <div className="mna-card mna-card-pad mna-del-bar" data-mna-selection>
      <span><strong>{picked.length}</strong> зураг сонгосон</span>
      <button type="button" className="mna-btn" onClick={() => setPicked(shown?.map(f => f.name) ?? [])}>Бүгдийг сонгох</button>
      <button type="button" className="mna-btn" onClick={() => setPicked([])}>Сонголт цуцлах</button>
      <button type="button" className="mna-btn danger" disabled={busy !== ''} onClick={() => void remove(picked.map(byName).filter((f): f is MediaFile => Boolean(f)))}>{Icon.trash}{busy === 'delete' ? 'Шалгаж байна…' : 'Сонгосныг устгах'}</button>
    </div>}
    {dupes && <section className="mna-card mna-card-pad mna-stack" data-mna-dupes>
      <div className="mna-del-bar"><strong>Давхардсан зураг</strong><span className="mna-small mna-muted">{dupes.checked} файлыг агуулгаар (SHA-256) харьцуулсан{dupes.skipped ? `, ${dupes.skipped} шалгагдаагүй` : ''}. Автоматаар юу ч устгахгүй.</span><button type="button" className="mna-btn" onClick={() => setDupes(null)}>Хаах</button></div>
      {!dupes.groups.length ? <p className="mna-muted">Ижил агуулгатай зураг олдсонгүй.</p> : dupes.groups.map(g => <div key={g.hash} className="mna-dupe-group">
        <span className="mna-small mna-muted">{g.files.length} ижил файл · {fmtSize(g.files[0].size)}</span>
        <div className="mna-dupe-row">{g.files.map(f => <label key={f.name} className="mna-dupe">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.url} alt="" /><span><input type="checkbox" checked={picked.includes(f.name)} onChange={() => toggle(f.name)} /> {f.name}</span></label>)}</div>
      </div>)}
    </section>}
    <div className="mna-split" style={{ gridTemplateColumns: 'minmax(0,1fr) 300px' }}>
      <section className="mna-card mna-card-pad">
        {!shown ? <Spinner label="Ачааллаж байна…" /> : !shown.length ? <p className="mna-empty">{query ? 'Хайлтад тохирох зураг алга.' : 'Зураг алга. “Зураг байршуулах” дарна уу.'}</p> :
          <div className="mna-media-grid">{shown!.map(f => <div key={f.name} className={`mna-media mna-media-card${active?.name === f.name ? ' is-active' : ''}${picked.includes(f.name) ? ' is-picked' : ''}`} data-mna-media={f.name}>
            <button type="button" className="mna-media-open" onClick={() => setActive(f)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt={f.name} loading="lazy" /><div title={f.name}>{f.name}</div></button>
            <input type="checkbox" className="mna-media-pick" checked={picked.includes(f.name)} onChange={() => toggle(f.name)} aria-label={`${f.name} сонгох`} />
            <button type="button" className="mna-media-del" disabled={busy !== ''} onClick={() => void remove([f])} aria-label={`${f.name} устгах`} title="Устгах">{Icon.trash}</button>
          </div>)}</div>}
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
          <button type="button" className="mna-btn danger" disabled={busy !== ''} onClick={() => void remove([active])}>{Icon.trash}Устгах</button>
          <p className="mna-small mna-muted">Сайт, CMS, аялал, мэдээнд ашиглагдаж буй зургийг устгахгүй — хаана ашиглагдаж байгааг харуулна.</p>
        </>}
      </aside>
    </div>
  </div>;
}

type UsageResult = ApiResult & { usage: Record<string, string[]>; complete: boolean; errors: string[]; warnings: string[] };
type DeleteResult = ApiResult & { deleted: string[]; blocked: Record<string, string[]>; failed: string[]; errors?: Record<string, string>; message: string };
type DupeResult = ApiResult & { checked: number; skipped: number; groups: { hash: string; files: { name: string; url: string; size: number }[] }[] };
