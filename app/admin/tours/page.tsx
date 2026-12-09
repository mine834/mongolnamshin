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
  tags?: string[];
  published?: boolean;
};
type Api = { ok: boolean; error?: string; content?: string; sha?: string; path?: string; message?: string };
const fresh = (): Tour => ({ id: Date.now(), cat: 'travel', date: '', duration: '', route: '', mn: '', en: '', ko: '', desc: ['', '', ''], source: '', image: '', price: '', itinerary: [], tags: [], published: true });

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
  function updateItinerary(index: number, text: string) {
    if (!active) return;
    const days = [...(active.itinerary || [])];
    days[index] = text;
    update({ itinerary: days });
  }
  function addDay() { if (active) update({ itinerary: [...(active.itinerary || []), ''] }); }
  function removeDay(index: number) { if (active) update({ itinerary: (active.itinerary || []).filter((_, i) => i !== index) }); }
  function updateDesc(index: number, text: string) { if (!active) return; const next: [string,string,string] = [...active.desc]; next[index] = text; update({ desc: next }); }
  function add() { const next = fresh(); setTours(t => [...t, next]); setSelected(next.id); setMessage('Аялал нэмэгдлээ. GitHub-д хадгалсны дараа сайт дээр гарна.'); }

  // MN_SAMPLE_PROGRAMMES
  function addSampleProgrammes() {
    const base = Date.now();

    const programmes: Tour[] = [
      {
        ...fresh(),
        id: base,
        cat: 'education',
        mn: 'Сөүл, Кёнгид мэргэжилтэй танилцах аялал',
        en: 'Seoul & Gyeonggi Career Exploration',
        ko: '서울·경기 진로 탐방',
        date: '12/28–01/04 · Жишиг хуваарь',
        duration: '8 өдөр / 7 шөнө',
        route: 'Улаанбаатар → Инчон → Сөүл, Кёнги → Инчон',
        price: '',
        image: '',
        source: 'Dream Seekers · Жишиг хөтөлбөр. Огноо, үнэ, зохион байгуулалтыг баталгаажуулах шаардлагатай.',
        desc: [
          'Мэргэжил сонголт, Life Design Camp, Korea JobWorld, соёлын байгууллага болон их сургуулийн орчинтой танилцах боловсролын аялал.',
          'An example educational programme exploring careers, universities, and Korean culture.',
          '진로 탐색, 대학 탐방 및 한국 문화 체험을 포함한 예시 교육 여행입니다.'
        ],
        itinerary: [
          '1 дэх өдөр (12/28) — Улаанбаатараас хөдөлнө. Инчонд хүрэлцэн ирж, Ырванни далайн эргээр аялах, байрлах газартаа очих, танилцуулга болон багийн хуваарилалт.',
          '2 дахь өдөр (12/29) — Life Design Camp: өглөөний танилцуулга, үдээс хойш мэргэжлүүдтэй танилцах, зорилго тодорхойлох сургалт, оройн багийн үйл ажиллагаа.',
          '3 дахь өдөр (12/30) — Их сургуулийн кампустай танилцах, элсэлтийн мэдээлэл авах. KBS телевизтэй танилцах, Хан мөрний аяллын хөтөлбөр.',
          '4 дэх өдөр (12/31) — COEX Starfield номын сан, Боннынса сүм. Korea JobWorld-ийн мэргэжил танилцуулах хөтөлбөр.',
          '5 дахь өдөр (01/01) — Сувоны Хвасон цайз, Хвасон Хэнгүн ордны талбайгаар соёлын аялал хийх.',
          '6 дахь өдөр (01/02) — HiKR Ground-д Солонгосын соёл, контенттой танилцах. Кванхвамүн талбай, Бүгчон ханок тосгоноор аялах.',
          '7 дахь өдөр (01/03) — Солонгосын Үндэсний төв музейтэй танилцах. Худалдаа, соёлын аялал болон хаалтын үйл ажиллагаа.',
          '8 дахь өдөр (01/04) — Байрлах газраас гарах, Инчоны нисэх буудал руу шилжих, буцах нислэг.'
        ]
      },
      {
        ...fresh(),
        id: base + 1,
        cat: 'education',
        mn: 'Life Design Camp — Кэмпийн үйл ажиллагаа',
        en: 'Life Design Camp Programme',
        ko: '라이프 디자인 캠프',
        date: '2026.01.28–02.01 · Жишиг хуваарь',
        duration: '5 өдөр',
        route: 'Инчон → Сөүл → Инчон',
        price: '',
        image: '',
        source: 'Dream Seekers · Кэмпийн жишиг хуваарь. 2026 оны огноо нь өнгөрсөн хөтөлбөрийн мэдээлэл.',
        desc: [
          'Life Design сургалт, Korea JobWorld, их сургуулийн кампус, соёлын аяллыг хослуулсан 5 өдрийн жишиг хөтөлбөр.',
          'A five-day example programme combining life design, career education and cultural visits.',
          '라이프 디자인 교육, 직업 체험 및 문화 탐방을 포함한 5일 예시 프로그램입니다.'
        ],
        itinerary: [
          '1 дэх өдөр (01/28) — 12:05 Инчоны нисэх буудалд ирэх. 13:00–14:00 автобусаар зорчих. 14:00–15:20 өдрийн хоол. 15:20–16:20 HiKR Ground, 17:00–18:00 Үндэсний Ассамблейн ордонтой танилцах. Оройн хоол, байрлах газарт очих.',
          '2 дахь өдөр (01/29) — 09:00–10:00 танилцуулга. 10:00–12:00 Life Design лекц. 13:30–17:30 Life Design сургалтын үргэлжлэл. Оройн хоол, нийтийн тээврээр хоттой танилцах.',
          '3 дахь өдөр (01/30) — 09:30–12:00 Korea JobWorld мэргэжил танилцуулах хөтөлбөр. 13:00–15:30 үргэлжлэл. Орой COEX аквариум, Starfield номын сангаар зочлох.',
          '4 дэх өдөр (01/31) — 10:00–12:00 Сөүлийн Үндэсний Их Сургуулийн кампустай танилцах. Үдээс хойш ажиглалтын цамхаг, Бангмэори далайн эргийн аялал. Орой хооллох, супермаркетаар үйлчлүүлэх.',
          '5 дахь өдөр (02/01) — 09:00–09:30 хаалтын ёслол. 09:30–10:30 нисэх буудал руу зорчих. Буцах нислэгийн бэлтгэл. 13:20 OM302 нислэгээр буцах.'
        ]
      },
      {
        ...fresh(),
        id: base + 2,
        cat: 'education',
        mn: 'Их сургуулийн кампустай танилцах аялал',
        en: 'University Campus Exploration',
        ko: '대학교 캠퍼스 탐방',
        date: '12/28–01/04 · Жишиг хуваарь',
        duration: '8 өдөр / 7 шөнө',
        route: 'Улаанбаатар → Инчон → Сөүл → Инчон',
        price: '',
        image: '',
        source: 'Dream Seekers · Их сургуулийн жишиг хөтөлбөр. Огноо, үнэ, зохион байгуулалтыг баталгаажуулах шаардлагатай.',
        desc: [
          'Солонгосын их сургуулийн кампус, оюутны амьдрал, Life Design Camp, K-pop болон мэргэжил танилцуулах үйл ажиллагаа.',
          'An example university exploration programme combining campus experiences, career activities and Korean culture.',
          '대학 캠퍼스, 진로 체험, K-pop 및 한국 문화 활동을 포함한 예시 프로그램입니다.'
        ],
        itinerary: [
          '1 дэх өдөр (12/28) — Улаанбаатараас хөдлөх, Инчонд ирэх. Ырванни далайн эргээр аялах, байрлах газартаа очиж багийн хуваарилалт хийх.',
          '2 дахь өдөр (12/29) — Life Design Camp өглөөний танилцуулга. Үдээс хойш мэргэжил, хувь хүний зорилго тодорхойлох сургалт.',
          '3 дахь өдөр (12/30) — Их сургуулийн кампус, музейтэй танилцах. Элсэлт, гадаадад суралцах талаарх мэдээлэл авах.',
          '4 дэх өдөр (12/31) — K-pop бүжгийн хичээл. Оюутнуудтай хамт кампусын амьдралтай танилцах, номын сан, дотуур байр үзэх.',
          '5 дахь өдөр (01/01) — Нийтийн тээврээр хоттой танилцах. Кванхвамүн талбай болон Бүгчон ханок тосгоноор аялах.',
          '6 дахь өдөр (01/02) — COEX Starfield номын сан, Боннынса сүм. Korea JobWorld мэргэжил танилцуулах хөтөлбөр.',
          '7 дахь өдөр (01/03) — Солонгосын Үндэсний төв музейтэй танилцах. Соёл, худалдааны аялал, хаалтын үйл ажиллагаа.',
          '8 дахь өдөр (01/04) — Байрлах газраас гарах, Инчоны нисэх буудалд очих, буцах нислэг.'
        ]
      }
    ];

    const existing = new Set(tours.map(t => t.mn));
    const additions = programmes.filter(t => !existing.has(t.mn));

    if (!additions.length) {
      setMessage('Эдгээр 3 хөтөлбөр аль хэдийн жагсаалтад байна.');
      return;
    }

    setTours(previous => [...previous, ...additions]);
    setSelected(additions[0].id);
    setMessage(
      `${additions.length} жишиг хөтөлбөр нэмэгдлээ. Мэдээллээ шалгаад GitHub-д хадгална уу.`
    );
  }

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
    <div style={styles.layout}><aside style={styles.list}><div style={styles.listHead}><strong>Аяллууд ({tours.length})</strong><button style={styles.smallBtn} onClick={add} disabled={!loaded}>+ Нэмэх</button></div>
      <button
        type="button"
        style={{
          ...styles.smallBtn,
          width: '100%',
          marginBottom: 12,
          background: '#24358B'
        }}
        onClick={addSampleProgrammes}
        disabled={!loaded || busy}
      >
        ＋ 3 жишиг хөтөлбөр оруулах
      </button>
      {tours.map((t, index) => <button key={t.id} style={{...styles.item, ...(selected===t.id ? styles.active : {})}} onClick={() => setSelected(t.id)}><span style={styles.index}>{String(index+1).padStart(2, '0')}</span><span>{t.mn || 'Нэргүй аялал'}<small style={styles.muted}>{t.date || 'Огноо оруулаагүй'}</small></span></button>)}{!loaded && <p style={styles.muted}>Ачаалж байна…</p>}</aside>
      <section style={styles.editor}>{active ? <><div style={styles.sectionHead}><h2 style={styles.h2}>Аяллын мэдээлэл</h2><button style={styles.delete} onClick={remove}>Аялал устгах</button></div><div style={styles.grid}>{field('Аяллын нэр · Монгол', 'mn')}{field('Tour name · English', 'en')}{field('여행 이름 · 한국어', 'ko')}<label style={styles.field}>Ангилал<select style={styles.input} value={active.cat} onChange={e => update({ cat: e.target.value as Tour['cat'] })}><option value="education">Боловсрол</option><option value="travel">Аялал</option></select></label>{field('Огноо', 'date')}{field('Хугацаа', 'duration')}{field('Маршрут', 'route')}{field('Үнэ (баталгаатай үед)', 'price')}</div>
        <div style={{background:'#f0f6f4',border:'1px solid #cce3db',borderRadius:12,padding:'14px 16px',marginTop:18,marginBottom:10}}>
          <label style={{display:'flex',alignItems:'center',gap:12,fontWeight:700,fontSize:14,cursor:'pointer'}}>
            <input type="checkbox" checked={active.published ?? active.id === 2} onChange={e=>update({published:e.target.checked})} />
            Сайт дээр нийтлэх
          </label>
          <p style={{...styles.muted,margin:'8px 0 0'}}>Нийтэлсэн аялал зураг + тайлбар хэлбэрээр /tours хуудсанд гарна. Хадгалсны дараа GitHub-ийн өгөгдөл шинэчлэгдэнэ.</p>
        </div>
        <h3 style={styles.h3}>Тайлбар</h3><div style={styles.grid}><label style={styles.field}>Монгол тайлбар<textarea style={styles.input} rows={3} value={active.desc?.[0] || ''} onChange={e => updateDesc(0,e.target.value)} /></label><label style={styles.field}>English description<textarea style={styles.input} rows={3} value={active.desc?.[1] || ''} onChange={e => updateDesc(1,e.target.value)} /></label><label style={styles.field}>한국어 설명<textarea style={styles.input} rows={3} value={active.desc?.[2] || ''} onChange={e => updateDesc(2,e.target.value)} /></label>{field('Эх сурвалж / тэмдэглэл', 'source', true)}</div>
        <h3 style={styles.h3}>Богино мэдээллийн шошго (Tags)</h3>
        <label style={styles.field}>Таслалаар тусгаарлаж бичнэ
          <input style={styles.input} placeholder="Сургууль, Соёлын аялал, Кампус" value={(active.tags || []).join(', ')} onChange={e => update({tags:e.target.value.split(',').map(x=>x.trim()).filter(Boolean)})} />
        </label>
        <h3 style={styles.h3}>Зураг</h3><div style={styles.picture}>{active.image ? <img src={active.image} alt={active.mn} style={styles.img} /> : <div style={styles.placeholder}>Зураг сонгоогүй</div>}<div style={{flex:1}}>{field('Зургийн URL эсвэл /uploads/ зам', 'image')}<label style={styles.field}>Компьютероос зураг оруулах (3MB хүртэл)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={busy}/></label></div></div>
        <div style={{...styles.sectionHead,marginTop:30,marginBottom:14}}>
          <h3 style={{...styles.h3,margin:0}}>Өдөр бүрийн дэлгэрэнгүй хөтөлбөр</h3>
          <button type="button" style={styles.smallBtn} onClick={addDay}>+ Өдөр нэмэх</button>
        </div>
        {(active.itinerary || []).length ? (active.itinerary || []).map((day,i) => <div key={`${active.id}-day-${i}`} style={{border:'1px solid #dce5e7',borderRadius:12,padding:14,marginBottom:12,background:'#fafcfb'}}>
          <div style={{...styles.sectionHead,marginBottom:10}}><strong>{i+1}-р өдөр</strong><button type="button" style={styles.delete} onClick={()=>removeDay(i)}>Өдөр устгах</button></div>
          <textarea style={styles.input} rows={3} placeholder={`${i+1}-р өдөр — Аяллын хөтөлбөр`} value={day} onChange={e=>updateItinerary(i,e.target.value)} />
        </div>) : <p style={styles.muted}>Хөтөлбөр нэмээгүй байна. “+ Өдөр нэмэх” дарна уу.</p>}
        <p style={styles.muted}>Үнэ, гарах огноо баталгаагүй бол хоосон үлдээ. Хадгалах үйлдэл GitHub-д commit хийдэг; сайт шинэчлэгдэх хүртэл бага зэрэг хугацаа шаардагдаж болно.</p>
      </> : <p>Зүүн талаас аялал сонгох эсвэл “+ Нэмэх” дээр дарна уу.</p>}</section></div>
  </main>;
}
const styles: Record<string, CSSProperties> = {
  shell:{minHeight:'100vh',background:'#f5f5f2',color:'#142a38',padding:'32px clamp(14px,3vw,48px)',fontFamily:'Arial,sans-serif'}, header:{display:'flex',justifyContent:'space-between',gap:20,flexWrap:'wrap',alignItems:'center',marginBottom:26},back:{color:'#244a5b',fontSize:13},eyebrow:{letterSpacing:2,fontSize:11,color:'#788896',marginTop:20},h1:{fontSize:34,margin:'9px 0'},h2:{fontSize:21,margin:0},h3:{fontSize:18,margin:'28px 0 15px'},muted:{display:'block',fontSize:12,color:'#687783',lineHeight:1.6},actions:{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap'},link:{color:'#173e52',fontSize:13},button:{background:'#092b3e',border:0,borderRadius:9,padding:'15px 20px',fontWeight:700,color:'#fff',cursor:'pointer'},smallBtn:{background:'#092b3e',border:0,borderRadius:6,padding:'8px 10px',color:'#fff',cursor:'pointer'},layout:{display:'grid',gridTemplateColumns:'minmax(210px,280px) minmax(0,1fr)',gap:22},list:{background:'#fff',border:'1px solid #e2e6e7',borderRadius:12,padding:12,alignSelf:'start'},listHead:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 8px 18px'},item:{width:'100%',display:'flex',textAlign:'left',gap:12,padding:14,border:'1px solid transparent',borderRadius:8,background:'#fff',color:'#203644',cursor:'pointer',marginBottom:4},active:{background:'#ecf3f7',borderColor:'#c7d9e4'},index:{fontSize:11,color:'#8a989f',paddingTop:3},editor:{background:'#fff',borderRadius:12,border:'1px solid #e2e6e7',padding:'clamp(16px,3vw,32px)',minWidth:0},sectionHead:{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center'},delete:{background:'transparent',border:'1px solid #e9c7c7',color:'#a23d3d',padding:'9px 12px',borderRadius:7,cursor:'pointer'},grid:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:14},field:{display:'flex',flexDirection:'column',gap:8,fontSize:12,fontWeight:600,marginBottom:13},input:{width:'100%',boxSizing:'border-box',border:'1px solid #d4dee1',borderRadius:7,background:'#fff',color:'#132936',padding:11,fontSize:14,fontFamily:'inherit'},picture:{display:'flex',flexWrap:'wrap',gap:18,marginBottom:14},img:{width:270,height:165,objectFit:'cover',borderRadius:9},placeholder:{width:270,height:165,background:'#eef3f5',display:'grid',placeItems:'center',borderRadius:9,fontSize:12},error:{background:'#fff0ef',color:'#a11d1d',padding:14,borderRadius:8},success:{background:'#eaf6ed',color:'#1b6132',padding:14,borderRadius:8}
};
