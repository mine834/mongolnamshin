'use client';
import { useState, useRef, useEffect } from 'react';
import './live.css';

type Item={kind:'text'|'image';source:string;value:string;description:string};
const pages=[['/','Нүүр'],['/tours','Аяллууд'],['/about','Бидний тухай'],['/services','Үйлчилгээ'],['/history','Түүх'],['/contact','Холбоо барих']] as const;
const clean=(s:string)=>s.replace(/\s+/g,' ').trim();
const HIDDEN='__MN_CMS_HIDDEN_V1__';
function pickText(target:Element):string{
  if(target.closest('select,input,textarea,script,style'))return '';
  const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);
  let node:Node|null;
  while((node=walker.nextNode())){
    const s=(node as Text).data;
    if(clean(s).length>1 && clean(s).length<5000)return s;
  }
  return '';
}
export default function LiveAdmin(){
  const [path,setPath]=useState<string>('/');
  const [lang,setLang]=useState<'mn'|'en'|'ko'>('mn');
  const [password,setPassword]=useState('');
  const [authenticated,setAuthenticated]=useState(false);
  const [message,setMessage]=useState('Сайт доторх текст эсвэл зураг дээр дарж сонгоно.');
  const [selected,setSelected]=useState<Item|null>(null);
  const [editing,setEditing]=useState('');
  const [saving,setSaving]=useState(false);
  const [showHidden,setShowHidden]=useState(false);
  const frame=useRef<HTMLIFrameElement>(null);
  const [refresh,setRefresh]=useState(0);
  const [loaded,setLoaded]=useState(false);
  const [records,setRecords]=useState<Array<{kind:string;source:string;value:string}>>([]);
  useEffect(()=>{let cancelled=false;void fetch(`/api/cms?${new URLSearchParams({route:path,lang})}`,{cache:'no-store'}).then(r=>r.json()).then(d=>{if(!cancelled)setRecords(d.ok&&Array.isArray(d.records)?d.records:[]);}).catch(()=>{if(!cancelled)setRecords([]);});return()=>{cancelled=true;};},[path,lang,refresh]);
  function actualSource(kind:'text'|'image',value:string){return records.find(r=>r.kind===kind && (kind==='text'?clean(r.value)===clean(value):r.value===value))?.source||value;}
  useEffect(()=>{localStorage.setItem('mn-lang',lang);setLoaded(false);setRefresh(v=>v+1);},[lang,path]);
  async function login(){
    const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'login',password})});
    const d=await r.json();if(d.ok){setAuthenticated(true);setPassword('');setMessage('Нэвтэрлээ. Сайтаас засах зүйлээ сонго.');}else setMessage(d.error||'Нэвтэрч чадсангүй.');
  }
  function inspect(ev:MouseEvent){
    ev.preventDefault();ev.stopPropagation();
    const target=ev.target as Element | null;
    if(!target || target.nodeType !== 1)return;
    const img=target.closest('img') as HTMLImageElement|null;
    if(img){const s=img.getAttribute('src')||'';setSelected({kind:'image',source:actualSource('image',s),value:s,description:img.alt||'Зураг'});setEditing(s);return;}
    const node=target as HTMLElement;
    const bg=node.style?.backgroundImage || '';
    const match=bg.match(/url\(["']?([^"')]+)["']?\)/);
    if(match){setSelected({kind:'image',source:actualSource('image',match[1]),value:match[1],description:'Background зураг'});setEditing(match[1]);return;}
    const t=pickText(target);
    if(!t){setMessage('Энэ элемент дээр засах текст олдсонгүй. Өөр бичвэр дээр дар.');return;}
    setSelected({kind:'text',source:actualSource('text',t),value:t,description:target.tagName.toLowerCase()});setEditing(t);
  }
  function attach(){
    const doc=frame.current?.contentDocument;
    if(!doc){setMessage('Preview ачаалагдсангүй.');return;}
    doc.addEventListener('click',inspect,true);
    setLoaded(true);
    setMessage('Preview бэлэн. Текст/зураг дээр дарж сонгоно.');
  }
  async function save(){
    if(!selected)return;
    setSaving(true);
    try{
      const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',route:path,lang,kind:selected.kind,source:selected.source,value:editing})});
      const d=await r.json();
      if(!d.ok)throw new Error(d.error||'Хадгалалт амжилтгүй.');
      setMessage('✓ Мэдээллийн санд хадгалсан. Preview-г шинэчилж шалга.');
      setSelected(null);setRefresh(v=>v+1);
    }catch(e){setMessage(e instanceof Error?e.message:'Алдаа');}
    finally{setSaving(false);}
  }
  async function hideSelected(){
    if(!selected||saving||!authenticated)return;
    if(!window.confirm('Сонгосон мэдээллийг сайт дээрээс нуух уу? Дараа нь “Нуусан зүйлс”-ээс сэргээж болно.'))return;
    setSaving(true);
    try{
      const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',route:path,lang,kind:selected.kind,source:selected.source,value:HIDDEN})});
      const d=await r.json();if(!d.ok)throw new Error(d.error||'Нууж чадсангүй.');
      setSelected(null);setEditing('');setMessage('✓ Сайт дээрээс нуусан. “Нуусан зүйлс”-ээс сэргээх боломжтой.');setRefresh(v=>v+1);
    }catch(e){setMessage(e instanceof Error?e.message:'Алдаа');}
    finally{setSaving(false);}
  }
  async function restoreHidden(kind:string,source:string){
    if(saving||!authenticated)return;
    setSaving(true);
    try{
      const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'restore',route:path,lang,kind,source})});
      const d=await r.json();if(!d.ok)throw new Error(d.error||'Сэргээж чадсангүй.');
      setMessage('✓ Буцааж сэргэлээ. Preview-г шинэчилж шалга.');setRefresh(v=>v+1);
    }catch(e){setMessage(e instanceof Error?e.message:'Алдаа');}
    finally{setSaving(false);}
  }
  async function upload(file:File){
    setSaving(true);
    try{
      if(file.size>5*1024*1024)throw new Error('Зураг 5MB-аас бага байх ёстой.');
      const base64=await new Promise<string>((resolve,reject)=>{
        const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]||'');reader.onerror=()=>reject(new Error('Зургийг уншиж чадсангүй.'));reader.readAsDataURL(file);
      });
      const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'upload',name:file.name,base64})});
      const d=await r.json();if(!d.ok)throw new Error(d.error||'Зураг оруулж чадсангүй.');
      setEditing(d.url);setMessage('Зураг байршууллаа. Одоо "Хадгалах" дарж сонгосон зургийг солино.');
    }catch(e){setMessage(e instanceof Error?e.message:'Алдаа');}
    finally{setSaving(false);}
  }
  return <div className="mnlive">
    <aside className="mnlive-sidebar">
      <a href="/admin">← Үндсэн админ</a>
      <h2>MONGOL NAMSHIN</h2><p>Бодит сайтыг засах</p>
      {pages.map(([p,label])=><button key={p} className={path===p?'active':''} onClick={()=>{setPath(p);setSelected(null);}}>{label}</button>)}
      <label>Хэл</label><div className="mnlive-lang">{(['mn','en','ko'] as const).map(l=><button key={l} className={lang===l?'active':''} onClick={()=>setLang(l)}>{l.toUpperCase()}</button>)}</div>
    </aside>
    <main className="mnlive-content"><header><h1>Сайтын бодит харагдац</h1><button onClick={()=>setRefresh(v=>v+1)}>↻ Шинэчлэх</button></header>
      <div className="mnlive-message" role="status">{message}</div>
      {!authenticated&&<div className="mnlive-login"><strong>Нэвтрэх</strong><input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')void login();}} placeholder="Админы нууц үг"/><button onClick={()=>void login()}>Нэвтрэх</button></div>}
      <div className="mnlive-stage"><div className="mnlive-browser"><iframe key={`${path}-${lang}-${refresh}`} ref={frame} title="MONGOL NAMSHIN бодит сайт" src={`${path}?cms-preview=1`} onLoad={attach}/></div>
        <div className="mnlive-edit"><h2>Засварлах</h2>{selected?<><p>Сонгосон: {selected.kind==='text'?'Бичвэр':'Зураг'} · {selected.description}</p>
          <label>Одоогийн мэдээлэл</label><div className="mnlive-original">{selected.source}</div>
          <label>Шинэ утга</label>{selected.kind==='text'?<textarea rows={12} value={editing} onChange={e=>setEditing(e.target.value)} placeholder="Олон мөртэй бичвэр бичиж болно"/>:<><input value={editing} onChange={e=>setEditing(e.target.value)} placeholder="Зургийн URL"/><label className="mnlive-upload">Зураг оруулах<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)void upload(f);}}/></label></>}
          <button className="mnlive-primary" disabled={!authenticated||saving||!editing.trim()} onClick={()=>void save()}>{saving?'Хадгалж байна…':'Хадгалах'}</button>
          <button onClick={()=>{setSelected(null);setEditing('');}}>Болих</button>
          <button className="mnlive-danger" disabled={!authenticated||saving} onClick={()=>void hideSelected()}>Устгах (нуух)</button>
          </>:<p>Зүүн талын бодит сайт дээр текст эсвэл зураг дээр дарж сонгоно. Сайтын одоогийн мэдээлэл хэвээр үлдэнэ.</p>}
          <button className="mnlive-hidden-toggle" onClick={()=>setShowHidden(v=>!v)}>Нуусан зүйлс ({records.filter(r=>r.value===HIDDEN).length}) {showHidden?'▴':'▾'}</button>
          {showHidden&&<div className="mnlive-hidden-list">{records.filter(r=>r.value===HIDDEN).length===0?<p>Нуусан зүйл алга.</p>:records.filter(r=>r.value===HIDDEN).map((r,i)=><div className="mnlive-hidden-row" key={`${r.kind}-${r.source}-${i}`}><span title={r.source}>{r.kind==='image'?'Зураг: ':'Бичвэр: '}{r.source}</span><button disabled={saving||!authenticated} onClick={()=>void restoreHidden(r.kind,r.source)}>Сэргээх</button></div>)}</div>}
          <small>Одоо байгаа эх кодыг устгахгүй. Зөвхөн сонгосон агуулгын өөрчлөлтийг Supabase-д хадгална. Загвар, үнэ, аялал нэмэх/устгах зэрэг бүтэцтэй өөрчлөлт тусдаа удирдлага шаарддаг.</small>
        </div></div>
      {!loaded&&<p>Сайтын preview-г ачаалж байна…</p>}
    </main>
  </div>;
}
