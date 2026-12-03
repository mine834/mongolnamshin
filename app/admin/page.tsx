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
 const [mode,setMode]=useState<'text'|'code'|'image'>('text');
 const [needle,setNeedle]=useState('');
 const [replacement,setReplacement]=useState('');
 const [imagePath,setImagePath]=useState('');
 const [repo,setRepo]=useState('');
 const selected=routes.find(r=>r[0]===file);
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
 <div className="admin-modes"><button className={mode==='text'?'active':''} onClick={()=>setMode('text')}>Бичвэр солих</button><button className={mode==='image'?'active':''} onClick={()=>setMode('image')}>Зураг нэмэх</button><button className={mode==='code'?'active':''} onClick={()=>setMode('code')}>Код редактор</button></div>
 <div className="admin-notice"><strong>Одоогийн сайттай шууд холбогдоно.</strong> Файлыг GitHub-оос уншаад, засварыг GitHub-д commit хийнэ. Өөрчлөлт нь Vercel deployment амжилттай болсны дараа сайт дээр харагдана. Кодны синтакс эвдэрвэл build амжилтгүй болно.</div>
 {mode==='text'&&<section className="admin-panel"><h2>Агуулгын бичвэр солих</h2><p>Тухайн хуудсанд байгаа текстийг яг хэвээр нь эхний талбарт хуулна. Нэг удаа таарсан тохиолдолд л солино.</p><label htmlFor="find-old">Одоогийн бичвэр</label><textarea id="find-old" rows={4} value={needle} onChange={e=>setNeedle(e.target.value)} placeholder="Солих гэж байгаа яг тэр бичвэр…"/><p className="admin-match">Таарсан тоо: {occurrences}</p><label htmlFor="find-new">Шинэ бичвэр</label><textarea id="find-new" rows={4} value={replacement} onChange={e=>setReplacement(e.target.value)} placeholder="Шинэ мэдээллээ бич…"/><button type="button" className="admin-secondary" disabled={working} onClick={applyReplace}>Өөрчлөлтийг бэлдэх</button>{changed&&<p className="admin-match">Өөрчлөлт бэлэн. “GitHub-д хадгалах” дарна уу.</p>}</section>}
 {mode==='image'&&<section className="admin-panel"><h2>Зураг нэмэх</h2><p>JPG, PNG, WEBP · 3 MB хүртэл. Зураг GitHub-ийн <code>public/uploads</code> хавтсанд хадгалагдана.</p><input aria-label="Upload image" type="file" accept="image/png,image/jpeg,image/webp" disabled={working} onChange={upload}/>{imagePath&&<div className="admin-image-path"><p>Зургийн шинэ зам:</p><code>{imagePath}</code><button onClick={()=>navigator.clipboard.writeText(imagePath)}>Хуулах</button><p>Дараа нь “Бичвэр солих” хэсэгт хуучин зургийн URL-г шинэ замаар солино.</p></div>}</section>}
 {mode==='code'&&<section className="admin-panel"><div className="admin-source-heading"><div><h2>Файлын код</h2><p>Техникийн засвар хийхэд зориулсан редактор. Болгоомжтой өөрчилнө.</p></div><span>{file}</span></div><textarea className="admin-code" spellCheck={false} value={draft} onChange={e=>setDraft(e.target.value)} aria-label="Source code editor" /></section>}
 <div className="admin-bottom"><div>{error&&<p role="alert" className="admin-error">{error}</p>}{message&&<p role="status" className="admin-success">{message}</p>}</div><div className="admin-actions"><button className="admin-secondary" onClick={()=>load(file)} disabled={working}>Дахин ачаалах</button><button className="admin-primary" onClick={save} disabled={!changed||working}>{working?'Ажиллаж байна…':'GitHub-д хадгалах →'}</button></div></div>
 <p className="admin-footnote">Аюулгүй байдал: токен болон нууц үг браузерт харагдахгүй. Файлын түүх GitHub commit-үүдэд үлдэнэ. Production-д strong password, repository-scoped fine-grained token ашиглаарай.</p>
 </main></div>
}
