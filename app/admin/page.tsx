'use client';
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ChangeEvent } from 'react';
import './admin.css';

type ResponseData={ok:boolean;error?:string;message?:string;files?:string[];file?:string;content?:string;sha?:string;commit?:string;path?:string;repository?:string};
const routes=[
 ['app/page.tsx','Нүүр хуудас','Hero · Онцлох аялал · Танилцуулга'],
 ['app/tours/page.tsx','Аяллууд','Хөтөлбөр · Тайлбар · Зураг'],
 ['app/about/page.tsx','Бидний тухай','Захирлын мэндчилгээ · Танилцуулга'],
 ['app/services/page.tsx','Үйлчилгээ','OGCT · Balida · EZ-VISA · Good Morning Tour'],
 ['app/history/page.tsx','Түүх','Он жил · Компанийн замнал'],
 ['app/contact/page.tsx','Холбоо барих','Имэйл · Утас · Байршил'],
 ['components/site.tsx','Цэс болон Footer','Лого · Цэс · Холбоо барих'],
 ['components/site.css','Нэгдсэн загвар','CSS · Өнгө · Зай · Typography'],
 ['app/globals.css','Үндсэн CSS','Нүүр болон бусад stylesheet'],
 ['app/layout.tsx','Сайтын тохиргоо','Root layout · Metadata'],
 ['app/history/history.css','Түүхийн CSS','History page style'],
] as const;

const PUBLIC_PAGES: Record<string,string> = {
 'app/page.tsx':'/', 'app/tours/page.tsx':'/tours',
 'app/about/page.tsx':'/about', 'app/services/page.tsx':'/services',
 'app/history/page.tsx':'/history', 'app/contact/page.tsx':'/contact'
};
function extractContent(src:string){
 const entries:{text:string;at:number}[]=[];
 // TSX content in quoted literals and direct JSX text; only show human-readable strings.
 const re = /(["'`])((?:(?!\1)[^\\]|\\.){3,240})\1|>([^<>]{4,220})</g;
 let match: RegExpExecArray|null;
 while((match=re.exec(src))!==null){
  const value=(match[2]||match[3]||'').trim();
  if(!/[А-Яа-яӨөҮүЁё가-힣]/.test(value) || /[{};$]|\\n|className|https?:/.test(value))continue;
  if(value.length>200 || value.length<4 || /^(?:import|export|const|function|return|class|display|background)/.test(value))continue;
  if(!entries.some(e=>e.text===value)) entries.push({text:value,at:match.index});
 }
 return entries.slice(0,250);
}
function extractImages(src:string){
 const items:string[]=[];
 const re=/(?:https?:\/\/[^\s"'`<>\\)]+?\.(?:jpg|jpeg|png|webp)(?:\?[^\s"'`<>\\)]*)?|https?:\/\/images\.unsplash\.com\/photo-[^\s"'`<>\\)]+|\/(?:uploads\/)?[\w-]+\.(?:jpg|jpeg|png|webp))/gi;
 for(const m of src.matchAll(re)){
  const url=m[0].replace(/[;,]+$/,'');
  if(!items.includes(url))items.push(url);
 }
 return items;
}

const api='/api/admin';
async function request(data:Record<string,unknown>):Promise<ResponseData>{
 const res=await fetch(api,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store'});
 const json=await res.json() as ResponseData;
 if(!res.ok||!json.ok)throw new Error(json.error||`HTTP ${res.status}`);
 return json;
}
export default function AdminPage(){
 const [authorized,setAuthorized]=useState(false);
 const [password,setPassword]=useState('');
 const [working,setWorking]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 const [file,setFile]=useState<string>(routes[0][0]);
 const [sha,setSha]=useState('');
 const [source,setSource]=useState('');
 const [draft,setDraft]=useState('');
 const [mode,setMode]=useState<'overview'|'gallery'|'preview'|'text'|'code'|'image'>('overview');
 const [needle,setNeedle]=useState('');
 const [replacement,setReplacement]=useState('');
 const [imagePath,setImagePath]=useState('');
 const [repo,setRepo]=useState('');
 const selected=routes.find(r=>r[0]===file);
 const entries=useMemo(()=>extractContent(source),[source]);
 const imageItems=useMemo(()=>extractImages(source),[source]);
 const changed=draft!==source;
 const occurrences=useMemo(()=>needle?source.split(needle).length-1:0,[needle,source]);
 const load=useCallback(async (path:string)=>{
  setWorking(true);setMessage('');setError('');setNeedle('');setReplacement('');setImagePath('');
  try{const res=await fetch(`${api}?file=${encodeURIComponent(path)}`,{credentials:'same-origin',cache:'no-store'});
   const data=await res.json() as ResponseData;
   if(!res.ok||!data.ok)throw new Error(data.error||'Файл уншиж чадсангүй.');
   setAuthorized(true);setFile(path);setSha(data.sha||'');setSource(data.content||'');setDraft(data.content||'');
  }catch(e){const text=e instanceof Error?e.message:'Алдаа';if(text.includes('Нэвтэр'))setAuthorized(false);setError(text);}finally{setWorking(false);}
 },[]);
 useEffect(()=>{
  let alive=true;
  (async()=>{try{const r=await fetch(api,{credentials:'same-origin',cache:'no-store'});
  const d=await r.json() as ResponseData;
  if(!alive)return;
  if(r.ok&&d.ok){setAuthorized(true);setRepo(d.repository||'');await load(routes[0][0]);}
  else if(r.status!==401)setError(d.error||'Тохиргооны алдаа');
  }catch{if(alive)setError('Серверт холбогдож чадсангүй.');}})();
  return()=>{alive=false};
 },[load]);
 async function login(e:FormEvent){e.preventDefault();setWorking(true);setError('');
  try{await request({action:'login',password});setPassword('');setAuthorized(true);const r=await fetch(api);const d=await r.json() as ResponseData;setRepo(d.repository||'');await load(routes[0][0]);}
  catch(e){setError(e instanceof Error?e.message:'Нэвтрэх алдаа');}finally{setWorking(false);}
 }
 async function save(){if(!changed)return; if(!window.confirm(`${file} файлын өөрчлөлтийг GitHub-д commit хийх үү?`))return;
  setWorking(true);setError('');setMessage('');try{const r=await request({action:'save',file,sha,content:draft});setSha(r.sha||'');setSource(draft);setMessage(r.message||'Хадгалсан.');}
  catch(e){setError(e instanceof Error?e.message:'Хадгалах алдаа');}finally{setWorking(false);}
 }
 function applyReplace(){if(!needle.trim()){setError('Солих эх бичвэрээ оруулна уу.');return;}
  if(occurrences!==1){setError(`Хайсан текст ${occurrences} удаа олдлоо. Зөвхөн 1 удаа таарах текст сонгоно уу.`);return;}
  setDraft(source.replace(needle,replacement));setError('');setMessage('Өөрчлөлтийг урьдчилан бэлдлээ. Доорх “GitHub-д хадгалах” товч дарсны дараа нийтлэгдэнэ.');
 }
 async function upload(event:ChangeEvent<HTMLInputElement>){
  const f=event.target.files?.[0];if(!f)return;if(f.size>3_000_000){setError('Зураг 3MB-аас бага байх ёстой.');return;}
  setWorking(true);setError('');setMessage('');try{
   const base64=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]||'');reader.onerror=()=>reject(new Error('Зураг уншихад алдаа.'));reader.readAsDataURL(f);});
   const r=await request({action:'upload',name:f.name,base64});setImagePath(r.path||'');setMessage('Зураг GitHub-д хадгалагдлаа. Доорх замыг ашиглаж тухайн хуудасны зургийг солино.');
  }catch(e){setError(e instanceof Error?e.message:'Зургийн алдаа');}finally{setWorking(false);event.target.value='';}
 }
 async function logout(){await request({action:'logout'});setAuthorized(false);setSource('');setDraft('');setSha('');setMessage('');}
 if(!authorized){return <main className="admin-login"><div className="admin-login-card"><div className="admin-brand">MN <span>MONGOL NAMSHIN</span></div><p className="admin-kicker">CONTENT MANAGEMENT</p><h1>Сайтын удирдлага</h1><p>GitHub-тэй холбогдсон агуулгын редактор. Зөвхөн эрхтэй ажилтан нэвтэрнэ.</p><form onSubmit={login}><label htmlFor="admin-pass">Админ нууц үг</label><input id="admin-pass" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /><button disabled={working} type="submit">{working?'Нэвтэрч байна…':'Нэвтрэх →'}</button></form>{error&&<p role="alert" className="admin-error">{error}</p>}</div></main>}
 return <div className="admin-app"><aside className="admin-sidebar"><div className="admin-brand">MN <span>MONGOL NAMSHIN</span></div><div className="admin-sidebar-sub">SITE CONTENT · {repo}</div><p className="admin-sidebar-heading">ХУУДСУУД</p><nav aria-label="Manage site pages">{routes.map(r=><button key={r[0]} onClick={()=>{if(changed&&!window.confirm('Хадгалаагүй өөрчлөлт байна. Хуудсаа солих уу?'))return;load(r[0]);}} className={file===r[0]?'active':''}><strong>{r[1]}</strong><small>{r[2]}</small></button>)}</nav><div className="admin-sidebar-bottom"><a href="/" target="_blank" rel="noreferrer">Сайтыг нээх ↗</a><button type="button" onClick={logout}>Гарах</button></div></aside>
 <main className="admin-main"><header className="admin-top"><div><span className="admin-kicker">ADMIN / CONTENT EDITOR</span><h1>{selected?.[1]||file}</h1><p>{selected?.[2]}</p></div><span className="admin-status">{changed?'● Хадгалаагүй өөрчлөлт':'✓ GitHub хувилбар'}</span></header>
 <div className="admin-modes"><button className={mode==='overview'?'active':''} onClick={()=>setMode('overview')}>Агуулга ({entries.length})</button><button className={mode==='gallery'?'active':''} onClick={()=>setMode('gallery')}>Зургууд ({imageItems.length})</button><button className={mode==='preview'?'active':''} onClick={()=>setMode('preview')}>Сайтыг харах</button><button className={mode==='text'?'active':''} onClick={()=>setMode('text')}>Бичвэр солих</button><button className={mode==='image'?'active':''} onClick={()=>setMode('image')}>Зураг нэмэх</button><button className={mode==='code'?'active':''} onClick={()=>setMode('code')}>Код редактор</button></div>
 <div style={{padding:"16px 22px",margin:"16px 0",background:"#e9f3f6",borderRadius:12}}><a href="/admin/tours" style={{color:"#08364b",fontWeight:700,fontSize:16}}>✈ Аяллын CMS — аялал нэмэх, үнэ, зураг, хөтөлбөр засах →</a></div>
 <div className="admin-notice"><strong>Одоогийн сайттай шууд холбогдоно.</strong> Файлыг GitHub-оос уншаад, засварыг GitHub-д commit хийнэ. Өөрчлөлт нь Vercel deployment амжилттай болсны дараа сайт дээр харагдана. Кодны синтакс эвдэрвэл build амжилтгүй болно.</div>
 {mode==='overview'&&<section className="admin-panel"><h2>Одоогийн сайтын агуулга</h2><p>Эдгээр нь сонгосон хуудасны GitHub кодоос олдсон бичвэрүүд. Дараад засварлах боломжтой. Нэг хэллэг олон газар давтагдвал яг аль хэсэгт байгааг шалгаарай.</p><div className="admin-inventory"><div className="admin-summary-count"><strong>{entries.length}</strong><span>Илэрсэн бичвэр</span></div><div className="admin-summary-count"><strong>{imageItems.length}</strong><span>Илэрсэн зураг</span></div><div className="admin-summary-count"><strong>{PUBLIC_PAGES[file]?'●':'—'}</strong><span>Нийтлэгдсэн хуудас</span></div></div>{entries.length===0?<p>Энэ файлд монгол/солонгос уншигдах текст илрээгүй. Код редактороор үзээрэй.</p>:<div className="admin-text-items">{entries.map((entry,i)=><div key={`${i}-${entry.at}`} className="admin-text-item"><span>{entry.text}</span><button type="button" onClick={()=>{setNeedle(entry.text);setReplacement(entry.text);setMode('text');setError('');}}>Засах</button></div>)}</div>}</section>}
 {mode==='gallery'&&<section className="admin-panel"><h2>Одоогийн зураг ба холбоосууд</h2><p>Сонгосон хуудасны кодонд шууд бичсэн зураг бүрийг энд харуулна. Олон хуудастай зураг тус бүрийн хуудсыг зүүн цэснээс сонгоно уу. CSS болон import-оор орсон зураг тусдаа файлд байж болно.</p>{imageItems.length===0?<p>Энэ хуудасны код дотроос зургийн холбоос олдсонгүй. Нэгдсэн CSS эсвэл бусад файлыг шалгана уу.</p>:<div className="admin-picture-grid">{imageItems.map((url,i)=><div key={`${i}-${url}`} className="admin-picture"><img src={url} alt={`Сайтын зураг ${i+1}`} loading="lazy" onError={e=>{e.currentTarget.style.opacity='0.2';}}/><code title={url}>{url}</code><button type="button" onClick={()=>{setNeedle(url);setReplacement(url);setMode('text');setError('');}}>Зураг солих</button></div>)}</div>}<p className="admin-gallery-note">Шинэ зураг оруулахын тулд “Зураг нэмэх” хэсэгт upload хийнэ. Дараа нь энэ зурагт харгалзах хуучин замыг шинэ замаар солино.</p></section>}
 {mode==='preview'&&<section className="admin-panel"><h2>Нийтлэгдсэн сайтын харагдац</h2>{PUBLIC_PAGES[file]?<><p>Доорх нь одоо нийтлэгдсэн хувилбар. GitHub-д шинэчлэлт хадгалсны дараа Vercel deployment амжилттай болсон үед шинэчлэгдэнэ.</p><div className="admin-frame-wrap"><iframe title="Сайтын харагдац" src={PUBLIC_PAGES[file]}/></div><a href={PUBLIC_PAGES[file]} target="_blank" rel="noreferrer">Шинэ цонхонд нээх ↗</a></>:<p>Энэ файл нь тусдаа нийтлэгдсэн хуудас биш.</p>}</section>}
 {mode==='text'&&<section className="admin-panel"><h2>Агуулгын бичвэр солих</h2><p>Тухайн хуудсанд байгаа текстийг яг хэвээр нь эхний талбарт хуулна. Нэг удаа таарсан тохиолдолд л солино.</p><label htmlFor="find-old">Одоогийн бичвэр</label><textarea id="find-old" rows={4} value={needle} onChange={e=>setNeedle(e.target.value)} placeholder="Солих гэж байгаа яг тэр бичвэр…"/><p className="admin-match">Таарсан тоо: {occurrences}</p><label htmlFor="find-new">Шинэ бичвэр</label><textarea id="find-new" rows={4} value={replacement} onChange={e=>setReplacement(e.target.value)} placeholder="Шинэ мэдээллээ бич…"/><button type="button" className="admin-secondary" disabled={working} onClick={applyReplace}>Өөрчлөлтийг бэлдэх</button>{changed&&<p className="admin-match">Өөрчлөлт бэлэн. “GitHub-д хадгалах” дарна уу.</p>}</section>}
 {mode==='image'&&<section className="admin-panel"><h2>Зураг нэмэх</h2><p>JPG, PNG, WEBP · 3 MB хүртэл. Зураг GitHub-ийн <code>public/uploads</code> хавтсанд хадгалагдана.</p><input aria-label="Upload image" type="file" accept="image/png,image/jpeg,image/webp" disabled={working} onChange={upload}/>{imagePath&&<div className="admin-image-path"><p>Зургийн шинэ зам:</p><code>{imagePath}</code><button onClick={()=>navigator.clipboard.writeText(imagePath)}>Хуулах</button><p>Дараа нь “Бичвэр солих” хэсэгт хуучин зургийн URL-г шинэ замаар солино.</p></div>}</section>}
 {mode==='code'&&<section className="admin-panel"><div className="admin-source-heading"><div><h2>Файлын код</h2><p>Техникийн засвар хийхэд зориулсан редактор. Болгоомжтой өөрчилнө.</p></div><span>{file}</span></div><textarea className="admin-code" spellCheck={false} value={draft} onChange={e=>setDraft(e.target.value)} aria-label="Source code editor" /></section>}
 <div className="admin-bottom"><div>{error&&<p role="alert" className="admin-error">{error}</p>}{message&&<p role="status" className="admin-success">{message}</p>}</div><div className="admin-actions"><button className="admin-secondary" onClick={()=>load(file)} disabled={working}>Дахин ачаалах</button><button className="admin-primary" onClick={save} disabled={!changed||working}>{working?'Ажиллаж байна…':'GitHub-д хадгалах →'}</button></div></div>
 <p className="admin-footnote">Аюулгүй байдал: токен болон нууц үг браузерт харагдахгүй. Файлын түүх GitHub commit-үүдэд үлдэнэ. Production-д strong password, repository-scoped fine-grained token ашиглаарай.</p>
 </main></div>
}
