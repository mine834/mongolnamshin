'use client';

import { useEffect, useState, type ChangeEvent, type CSSProperties } from 'react';

const FILE = 'data/tours.json';
type Tour = {
  id: number;
  cat: 'education' | 'travel';
  date: string;
  duration: string;
  route: string;
  mn: string;
  en: string;
  ko: string;
  desc: [string, string, string];
  source: string;
  image?: string;
  price?: string;
  itinerary?: string[];
};
type Api = { ok: boolean; error?: string; content?: string; sha?: string; path?: string; message?: string };
const fresh = (): Tour => ({ id: Date.now(), cat: 'travel', date: '', duration: '', route: '', mn: '', en: '', ko: '', desc: ['', '', ''], source: '', image: '', price: '', itinerary: [] });

export default function TourCmsPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [sha, setSha] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const active = tours.find(t => t.id === selected);
  const api = '/api/admin';
  async function request(method: 'GET' | 'POST', body?: unknown) {
    const response = await fetch(method === 'GET' ? `${api}?file=${encodeURIComponent(FILE)}` : api, {
      method, credentials: 'same-origin', cache: 'no-store',
      ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})
    });
    const data: Api = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || 'Серверийн алдаа');
    return data;
  }
  async function load() {
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await request('GET');
      const items: Tour[] = JSON.parse(result.content || '[]');
      if (!Array.isArray(items)) throw new Error('Аяллын өгөгдөл буруу.');
      setTours(items); setSha(result.sha || ''); setSelected(items[0]?.id ?? null); setLoaded(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Унших алдаа'); }
    finally { setBusy(false); }
  }
  useEffect(() => { void load(); }, []);
  function update(patch: Partial<Tour>) { setTours(prev => prev.map(t => t.id === selected ? { ...t, ...patch } : t)); }
  function updateDesc(index: number, text: string) { if (!active) return; const next: [string,string,string] = [...active.desc]; next[index] = text; update({ desc: next }); }
  function add() { const next = fresh(); setTours(t => [...t, next]); setSelected(next.id); setMessage('Аялал нэмэгдлээ. GitHub-д хадгалсны дараа сайт дээр гарна.'); }
  function remove() { if (!active || !confirm(`“${active.mn || 'Шинэ аялал'}” аяллыг устгах уу?`)) return; setTours(t => t.filter(x => x.id !== active.id)); setSelected(tours.find(t => t.id !== active.id)?.id ?? null); }
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file || !active) return;
    if (file.size > 3_000_000) { setError('Зураг 3MB-аас бага байх ёстой.'); return; }
    setBusy(true); setError('');
    try {
      const base64 = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1] || ''); reader.onerror = () => reject(new Error('Зураг уншиж чадсангүй')); reader.readAsDataURL(file); });
      const response = await request('POST', { action: 'upload', name: file.name, base64 });
      update({ image: response.path || '' }); setMessage('Зураг байршууллаа. “Хадгалах” дарж аялалтай холбоно.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Зургийн алдаа'); }
    finally { setBusy(false); event.target.value = ''; }
  }
  async function save() {
    if (!sha) { setError('Файлын SHA алга. Дахин ачаалж үзнэ үү.'); return; }
    if (tours.some(t => !t.mn.trim())) { setError('Бүх аялал Монгол нэртэй байх ёстой.'); return; }
    if (new Set(tours.map(t => t.id)).size !== tours.length) { setError('Аяллын ID давхардсан байна.'); return; }
    setBusy(true); setError('');
    try {
      const content = JSON.stringify(tours, null, 2) + '\n';
      const result = await request('POST', { action: 'save', file: FILE, sha, content });
      setSha(result.sha || ''); setMessage('GitHub-д хадгаллаа. /tours хуудсыг шинэчилж шалгаарай.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Хадгалах алдаа'); }
    finally { setBusy(false); }
  }
  const field = (label: string, key: keyof Tour, area = false) => <label style={styles.field}>{label}{area ? <textarea rows={3} style={styles.input} value={String(active?.[key] ?? '')} onChange={e => update({ [key]: e.target.value })} /> : <input style={styles.input} value={String(active?.[key] ?? '')} onChange={e => update({ [key]: e.target.value })} />}</label>;
  return <main style={styles.shell}>
    <header style={styles.header}><div><a href="/admin" style={styles.back}>← Админ руу буцах</a><p style={styles.eyebrow}>MONGOL NAMSHIN / CMS</p><h1 style={styles.h1}>Аяллын удирдлага</h1><p style={styles.muted}>Аялал нэмэх, үнэ, зураг, хөтөлбөр, MN / EN / KO тайлбар засах</p></div><div style={styles.actions}><a href="/tours" target="_blank" style={styles.link}>Сайт дээр харах ↗</a><button style={styles.button} disabled={busy || !loaded} onClick={save}>{busy ? 'Ажиллаж байна…' : 'GitHub-д хадгалах'}</button></div></header>
    {error && <p role="alert" style={styles.error}>{error}</p>}{message && <p role="status" style={styles.success}>{message}</p>}
    <div style={styles.layout}><aside style={styles.list}><div style={styles.listHead}><strong>Аяллууд ({tours.length})</strong><button style={styles.smallBtn} onClick={add} disabled={!loaded}>+ Нэмэх</button></div>{tours.map((t, index) => <button key={t.id} style={{...styles.item, ...(selected===t.id ? styles.active : {})}} onClick={() => setSelected(t.id)}><span style={styles.index}>{String(index+1).padStart(2, '0')}</span><span>{t.mn || 'Нэргүй аялал'}<small style={styles.muted}>{t.date || 'Огноо оруулаагүй'}</small></span></button>)}{!loaded && <p style={styles.muted}>Ачаалж байна…</p>}</aside>
      <section style={styles.editor}>{active ? <><div style={styles.sectionHead}><h2 style={styles.h2}>Аяллын мэдээлэл</h2><button style={styles.delete} onClick={remove}>Аялал устгах</button></div><div style={styles.grid}>{field('Аяллын нэр · Монгол', 'mn')}{field('Tour name · English', 'en')}{field('여행 이름 · 한국어', 'ko')}<label style={styles.field}>Ангилал<select style={styles.input} value={active.cat} onChange={e => update({ cat: e.target.value as Tour['cat'] })}><option value="education">Боловсрол</option><option value="travel">Аялал</option></select></label>{field('Огноо', 'date')}{field('Хугацаа', 'duration')}{field('Маршрут', 'route')}{field('Үнэ (баталгаатай үед)', 'price')}</div>
        <h3 style={styles.h3}>Тайлбар</h3><div style={styles.grid}><label style={styles.field}>Монгол тайлбар<textarea style={styles.input} rows={3} value={active.desc?.[0] || ''} onChange={e => updateDesc(0,e.target.value)} /></label><label style={styles.field}>English description<textarea style={styles.input} rows={3} value={active.desc?.[1] || ''} onChange={e => updateDesc(1,e.target.value)} /></label><label style={styles.field}>한국어 설명<textarea style={styles.input} rows={3} value={active.desc?.[2] || ''} onChange={e => updateDesc(2,e.target.value)} /></label>{field('Эх сурвалж / тэмдэглэл', 'source', true)}</div>
        <h3 style={styles.h3}>Зураг</h3><div style={styles.picture}>{active.image ? <img src={active.image} alt={active.mn} style={styles.img} /> : <div style={styles.placeholder}>Зураг сонгоогүй</div>}<div style={{flex:1}}>{field('Зургийн URL эсвэл /uploads/ зам', 'image')}<label style={styles.field}>Компьютероос зураг оруулах (3MB хүртэл)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={busy}/></label></div></div>
        <h3 style={styles.h3}>Хөтөлбөр (өдөр бүр нэг мөр)</h3><textarea style={styles.input} rows={7} value={(active.itinerary || []).join('\n')} placeholder={'1 дэх өдөр — ...\n2 дахь өдөр — ...'} onChange={e => update({ itinerary: e.target.value.split('\n') })}/>
        <p style={styles.muted}>Үнэ, гарах огноо баталгаагүй бол хоосон үлдээ. Хадгалах үйлдэл GitHub-д commit хийдэг; сайт шинэчлэгдэх хүртэл бага зэрэг хугацаа шаардагдаж болно.</p>
      </> : <p>Зүүн талаас аялал сонгох эсвэл “+ Нэмэх” дээр дарна уу.</p>}</section></div>
  </main>;
}
const styles: Record<string, CSSProperties> = {
  shell:{minHeight:'100vh',background:'#f5f5f2',color:'#142a38',padding:'32px clamp(14px,3vw,48px)',fontFamily:'Arial,sans-serif'}, header:{display:'flex',justifyContent:'space-between',gap:20,flexWrap:'wrap',alignItems:'center',marginBottom:26},back:{color:'#244a5b',fontSize:13},eyebrow:{letterSpacing:2,fontSize:11,color:'#788896',marginTop:20},h1:{fontSize:34,margin:'9px 0'},h2:{fontSize:21,margin:0},h3:{fontSize:18,margin:'28px 0 15px'},muted:{display:'block',fontSize:12,color:'#687783',lineHeight:1.6},actions:{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap'},link:{color:'#173e52',fontSize:13},button:{background:'#092b3e',border:0,borderRadius:9,padding:'15px 20px',fontWeight:700,color:'#fff',cursor:'pointer'},smallBtn:{background:'#092b3e',border:0,borderRadius:6,padding:'8px 10px',color:'#fff',cursor:'pointer'},layout:{display:'grid',gridTemplateColumns:'minmax(210px,280px) minmax(0,1fr)',gap:22},list:{background:'#fff',border:'1px solid #e2e6e7',borderRadius:12,padding:12,alignSelf:'start'},listHead:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 8px 18px'},item:{width:'100%',display:'flex',textAlign:'left',gap:12,padding:14,border:'1px solid transparent',borderRadius:8,background:'#fff',color:'#203644',cursor:'pointer',marginBottom:4},active:{background:'#ecf3f7',borderColor:'#c7d9e4'},index:{fontSize:11,color:'#8a989f',paddingTop:3},editor:{background:'#fff',borderRadius:12,border:'1px solid #e2e6e7',padding:'clamp(16px,3vw,32px)',minWidth:0},sectionHead:{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center'},delete:{background:'transparent',border:'1px solid #e9c7c7',color:'#a23d3d',padding:'9px 12px',borderRadius:7,cursor:'pointer'},grid:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:14},field:{display:'flex',flexDirection:'column',gap:8,fontSize:12,fontWeight:600,marginBottom:13},input:{width:'100%',boxSizing:'border-box',border:'1px solid #d4dee1',borderRadius:7,background:'#fff',color:'#132936',padding:11,fontSize:14,fontFamily:'inherit'},picture:{display:'flex',flexWrap:'wrap',gap:18,marginBottom:14},img:{width:270,height:165,objectFit:'cover',borderRadius:9},placeholder:{width:270,height:165,background:'#eef3f5',display:'grid',placeItems:'center',borderRadius:9,fontSize:12},error:{background:'#fff0ef',color:'#a11d1d',padding:14,borderRadius:8},success:{background:'#eaf6ed',color:'#1b6132',padding:14,borderRadius:8}
};
