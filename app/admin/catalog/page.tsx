'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import './catalog.css';

type RecordFile={ok:boolean;content?:string;sha?:string;error?:string};
type Entry={id:string;text:string;kind:'text'|'image';at:number;end:number;wrap:'double'|'single'|'jsx'|'url';file:string};
type Page={name:string;url:string;files:string[];tour?:boolean};
const PAGES:Page[]=[
 {name:'Нүүр хуудас',url:'/',files:['app/page.tsx','app/globals.css']},
 {name:'Аяллууд',url:'/tours',files:['data/tours.json','app/tours/page.tsx','components/site.css'],tour:true},
 {name:'Бидний тухай',url:'/about',files:['app/about/page.tsx','components/site.css']},
 {name:'Үйлчилгээ',url:'/services',files:['app/services/page.tsx','components/site.css']},
 {name:'Түүх',url:'/history',files:['app/history/page.tsx','app/history/history.css','components/site.css']},
 {name:'Холбоо барих',url:'/contact',files:['app/contact/page.tsx','components/site.css']},
 {name:'Цэс болон Footer',url:'/',files:['components/site.tsx','app/page.tsx','components/site.css']},
];
const IMG=/(?:https?:\/\/[^\s'"`<>)}]+|\/(?:uploads\/|images\/|[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|svg|avif)(?:\?[^\s'"`<>)}]*)?)/g;
const LANG=/[\p{L}]/u;
function extract(src:string,file:string):Entry[]{
 const hits:Entry[]=[];
 const push=(text:string,at:number,end:number,wrap:Entry['wrap'],kind:Entry['kind'])=>{
  if(text.length<2||text.length>8000||!LANG.test(text)&&kind==='text')return;
  if(kind==='text'&&/^(?:className|onClick|const |function |import |https?:|\.\/|@media)/.test(text))return;
  hits.push({id:`${file}:${at}`,text,at,end,wrap,kind,file});
 };
 let m:RegExpExecArray|null;
 const image= new RegExp(IMG.source,'g');
 while((m=image.exec(src))){push(m[0],m.index,m.index+m[0].length,'url','image');}
 if(file.endsWith('.css'))return hits;
 const pair=/(?:\b[\w]+\s*:\s*|\b(?:alt|title|aria-label|placeholder)\s*=\s*)(["'])([^"'\n]{2,8000})\1/g;
 while((m=pair.exec(src))){const val=m[2],at=m.index+m[0].lastIndexOf(val);
  if(!val.includes('/')&& !/^[-\w. ]+$/.test(val) || /[А-Яа-яӨөҮүЁё가-힣 ]/.test(val))push(val,at,at+val.length,m[1]==='"'?'double':'single','text');
 }
 const jsx=/>\s*([^<>{}\n][^<>{}\n]*?)\s*</g;
 while((m=jsx.exec(src))){const t=m[1].trim();if(t.length<3||/[;=]/.test(t))continue;const at=m.index+m[0].indexOf(t);push(t,at,at+t.length,'jsx','text');}
 const quoted=/(["'])([^"'\n]{4,8000})\1/g;
 while((m=quoted.exec(src))){const t=m[2];if(!/[А-Яа-яӨөҮүЁё가-힣]/.test(t)||/[{}<>]/.test(t))continue;const at=m.index+1;push(t,at,at+t.length,m[1]==='"'?'double':'single','text');}
 return hits.filter((v,i,all)=>all.findIndex(w=>w.at===v.at&&w.file===v.file)===i).sort((a,b)=>a.at-b.at).slice(0,1000);
}
function imageUrl(v:string){return /^https?:\/\//.test(v)||v.startsWith('/')?v:'';}
export default function Catalog(){
 const [page,setPage]=useState(0),[loaded,setLoaded]=useState<Record<string,{content:string;sha:string}>>({}),[error,setError]=useState(''),[busy,setBusy]=useState(false),[query,setQuery]=useState(''),[tab,setTab]=useState<'text'|'image'>('text'),[edit,setEdit]=useState<Entry|null>(null),[input,setInput]=useState(''),[notice,setNotice]=useState('');
 const current=PAGES[page];
 const load=useCallback(async(idx:number)=>{
  setBusy(true);setError('');setNotice('');setEdit(null);
  const found:Record<string,{content:string;sha:string}>={};const issues:string[]=[];
  await Promise.all(PAGES[idx].files.map(async path=>{
   try{const response=await fetch(`/api/admin?file=${encodeURIComponent(path)}`,{credentials:'same-origin',cache:'no-store'});const obj=await response.json() as RecordFile;
    if(!response.ok||!obj.ok){issues.push(`${path}: ${obj.error||response.status}`);return;}
    found[path]={content:obj.content||'',sha:obj.sha||''};
   }catch{issues.push(`${path}: уншихад алдаа`);}
  }));
  setLoaded(found);setError(issues.join(' | '));setBusy(false);
 },[]);
 useEffect(()=>{void load(page);},[load,page]);
 const entries=useMemo(()=>Object.entries(loaded).flatMap(([p,v])=>p==='data/tours.json'?[]:extract(v.content,p)),[loaded]);
 const list=useMemo(()=>entries.filter(e=>e.kind===tab&&(!query||e.text.toLocaleLowerCase().includes(query.toLocaleLowerCase()))),[entries,tab,query]);
 const tours=useMemo(()=>{try{return JSON.parse(loaded['data/tours.json']?.content||'[]') as {id:number;mn:string;en:string;ko:string;image?:string;date?:string;duration?:string;route?:string;desc?:string[];price?:string}[];}catch{return [];}},[loaded]);
 async function save(){if(!edit)return;const file=loaded[edit.file];if(!file){setError('Файлыг дахин ачаална уу.');return;}
  if(input===(edit.wrap==='jsx'?edit.text:edit.text.replaceAll('\\n','\n'))){setEdit(null);return;}if(!input.trim()){setError('Хоосон бичвэр хадгалахгүй.');return;}
  if(edit.kind==='image'&&!imageUrl(input)){setError('Зургийн бүрэн URL эсвэл /uploads/... зам оруулна уу.');return;}
  if(edit.kind==='text' && /[<>]/.test(input)){setError('HTML tag ашиглахгүй; энгийн бичвэр оруулна уу.');return;}
  if(edit.kind==='text' && (edit.wrap==='double'&&input.includes('"') || edit.wrap==='single'&&input.includes("'"))){setError('Энэ талбарт гадна хашилттай ижил хашилт оруулахгүй.');return;}
  if(file.content.slice(edit.at,edit.end)!==edit.text){setError('Бичвэрийн байрлал өөрчлөгдсөн. Дахин ачаална уу.');return;}
  let replacement=input;
  if(edit.kind==='text' && edit.wrap==='double') replacement=input.replaceAll('\\','\\\\').replaceAll('\n','\\n');
  if(edit.kind==='text' && edit.wrap==='single') replacement=input.replaceAll('\\','\\\\').replaceAll('\n','\\n');
  if(edit.kind==='text' && edit.wrap==='jsx' && input.includes('\n')) replacement='<span style={{ whiteSpace: "pre-wrap" }}>{'+JSON.stringify(input)+'}</span>';
  const content=file.content.slice(0,edit.at)+replacement+file.content.slice(edit.end);
  if(!window.confirm(`${edit.file} файлд энэ өөрчлөлтийг GitHub рүү хадгалах уу?`))return;
  setBusy(true);setError('');
  try{const res=await fetch('/api/admin',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',file:edit.file,sha:file.sha,content})});const obj=await res.json() as RecordFile;
   if(!res.ok||!obj.ok)throw Error(obj.error||'Хадгалалт амжилтгүй');
   setEdit(null);setNotice('GitHub-д хадгаллаа. Vercel deployment амжилттай болсны дараа сайт шинэчлэгдэнэ.');await load(page);
  }catch(e){setError(e instanceof Error?e.message:'Алдаа');}finally{setBusy(false);}
 }
 return <main className="mn-catalog">
  <header><a href="/admin">← Админ</a><div><span>CONTENT LIBRARY</span><h1>Сайтын одоогийн агуулга</h1><p>GitHub дахь бодит файлуудаас уншина. Шинэ зохиомол мэдээлэл оруулахгүй.</p></div><a href={current.url} target="_blank" rel="noreferrer">Сайтыг нээх ↗</a></header>
  <nav aria-label="Хуудас сонгох">{PAGES.map((p,i)=><button key={p.name} className={page===i?'selected':''} onClick={()=>{setPage(i);setQuery('');setTab('text');}}>{p.name}</button>)}</nav>
  <div className="mn-catalog-grid"><section className="mn-catalog-preview"><h2>{current.name} · Бодит харагдац</h2><iframe title={`${current.name} урьдчилан харах`} src={current.url} loading="lazy"/><p>Preview нь нийтлэгдсэн сайтыг харуулна. Доорх бичвэрүүд GitHub-ын хамгийн сүүлийн хувилбараас уншигдана.</p></section>
  <section className="mn-catalog-content"><div className="heading"><h2>Мэдээллийн сан</h2><button onClick={()=>void load(page)} disabled={busy}>↻ Шинэчлэх</button></div>
   {error&&<p className="error" role="alert">{error}</p>}{notice&&<p className="notice">{notice}</p>}
   {current.tour&&<><h3>Аяллын мэдээлэл ({tours.length})</h3><div className="tour-list">{tours.map(t=><article key={t.id}>{t.image&&<img src={t.image} alt=""/>}<div><strong>{t.mn}</strong><small>{t.en} · {t.ko}</small><p>{t.desc?.[0]||''}</p><small>{t.date} · {t.duration} · {t.route}</small></div></article>)}</div><a className="edit-link" href="/admin/tours">Аялал нэмэх, үнэ, хөтөлбөр засах ↗</a></>}
   <div className="tabs"><button className={tab==='text'?'active':''} onClick={()=>setTab('text')}>Бичвэр ({entries.filter(e=>e.kind==='text').length})</button><button className={tab==='image'?'active':''} onClick={()=>setTab('image')}>Зураг ({entries.filter(e=>e.kind==='image').length})</button></div>
   <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Мэдээлэл хайх" aria-label="Мэдээлэл хайх"/>
   {busy&&<p>GitHub-аас уншиж байна…</p>}
   <div className="entry-list">{list.map(e=><article key={e.id}>{e.kind==='image'&&imageUrl(e.text)&&<img loading="lazy" src={e.text} alt="Сайтын зураг"/>}<div><small>{e.file}</small><p>{e.text}</p></div><button onClick={()=>{setEdit(e);setInput(e.wrap==='jsx'?e.text:e.text.replaceAll('\\n','\n'));setError('');}}>Засах</button></article>)}{!busy&&list.length===0&&<p>Энэ хэсгийн илэрсэн мэдээлэл алга. Зарим runtime/CSS динамик өгөгдөл автоматаар танигдахгүй.</p>}</div>
  </section></div>
  {edit&&<div className="modal-back"><section className="modal" role="dialog" aria-modal="true" aria-label="Мэдээлэл засах"><h2>Мэдээлэл засах</h2><small>{edit.file}</small><textarea rows={12} value={input} onChange={e=>setInput(e.target.value)}/><p>Хадгалах нь GitHub файлд өөрчлөлт хийнэ. Зөвхөн сонгосон утгыг солино. Enter дарж шинэ мөр, хоосон мөр оруулж болно.</p><div><button onClick={()=>setEdit(null)}>Болих</button><button className="primary" onClick={()=>void save()} disabled={busy}>{busy?'Хадгалж байна…':'GitHub-д хадгалах'}</button></div></section></div>}
 </main>;
}
