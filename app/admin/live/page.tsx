// MN_CTA_SECTION_CONTROL_V2
'use client';
import MnItineraryEditor from '../../../components/MnItineraryEditor';
import MnBrandEditor from '../../../components/MnBrandEditor';
import { useState, useRef, useEffect } from 'react';
import './live.css';

type Item={kind:'text'|'image';source:string;value:string;description:string};
type StyleData={x:number;y:number;fontSize:number;align:'left'|'center'|'right';color:string;fontFamily:string;fontWeight:number;lineHeight:number};
const defaultStyle:StyleData={x:0,y:0,fontSize:0,align:'left',color:'',fontFamily:'inherit',fontWeight:0,lineHeight:0};
const LOGO_SOURCE='__MN_GLOBAL_HEADER_LOGO_V1__';
const globalImage=(source:string)=>source===LOGO_SOURCE;
const FONT_OPTIONS=['inherit','Arial','Georgia','Verdana','Tahoma','Trebuchet MS','system-ui','serif','sans-serif'];
const STYLE_PREFIX='__MN_STYLE_V2__:';
// Rich text is stored as sanitized HTML with an explicit version marker.
const RICH_PREFIX='__MN_RICH_HTML_V1__:';
const ALLOWED_RICH=new Set(['B','STRONG','I','EM','U','S','BR','P','DIV','UL','OL','LI','A']);
function safeRichMarkup(html:string):string{
  const parsed=new DOMParser().parseFromString(html,'text/html');
  const clean=(node:Node):string=>{
    if(node.nodeType===Node.TEXT_NODE)return (node.textContent||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    if(node.nodeType!==Node.ELEMENT_NODE)return '';
    const el=node as HTMLElement;
    if(['SCRIPT','STYLE','IFRAME','OBJECT','SVG','IMG','FORM','INPUT'].includes(el.tagName))return '';
    const content=Array.from(el.childNodes).map(clean).join('');
    if(el.tagName==='SPAN'){
      let body=content;
      if(/bold|[6-9]00/i.test(el.style.fontWeight))body=`<strong>${body}</strong>`;
      if(el.style.fontStyle==='italic')body=`<em>${body}</em>`;
      if(el.style.textDecoration.includes('underline'))body=`<u>${body}</u>`;
      return body;
    }
    if(!ALLOWED_RICH.has(el.tagName))return content;
    const tag=el.tagName.toLowerCase();
    if(tag==='br')return '<br>';
    if(tag==='a'){
      const href=el.getAttribute('href')||'';
      if(!/^https:\/\//i.test(href))return content;
      const safe=href.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
      return `<a href="${safe}" target="_blank" rel="noopener noreferrer">${content}</a>`;
    }
    return `<${tag}>${content}</${tag}>`;
  };
  return Array.from(parsed.body.childNodes).map(clean).join('');
}

function safeStyle(input:unknown):StyleData{
  if(!input||typeof input!=='object')return {...defaultStyle};
  const d=input as Record<string,unknown>;
  const num=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):0;
  return {x:num(d.x,-500,500),y:num(d.y,-500,500),fontSize:num(d.fontSize,0,150),align:d.align==='center'||d.align==='right'?d.align:'left',color:typeof d.color==='string'&&/^#[0-9a-fA-F]{6}$/.test(d.color)?d.color:'',fontFamily:typeof d.fontFamily==='string'&&FONT_OPTIONS.includes(d.fontFamily)?d.fontFamily:'inherit',fontWeight:typeof d.fontWeight==='number'&&[400,500,600,700,800,900].includes(d.fontWeight)?d.fontWeight:0,lineHeight:typeof d.lineHeight==='number'&&d.lineHeight>=0.8&&d.lineHeight<=2.5?d.lineHeight:0};
}
function styleSource(source:string){return STYLE_PREFIX+source;}

const pages=[['/','Нүүр'],['/tours','Аяллууд'],['/about','Бидний тухай'],['/services','Үйлчилгээ'],['/history','Түүх'],['/contact','Холбоо барих']] as const;
const clean=(s:string)=>s.replace(/\s+/g,' ').trim();
const HIDDEN='__MN_CMS_HIDDEN_V1__';
const CTA_SOURCE='__MN_SECTION_V1__:cta';
const CTA_REMOVED='__MN_SECTION_REMOVED_V1__';
const CTA_VISIBLE='__MN_SECTION_VISIBLE_V1__';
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
  const [style,setStyle]=useState<StyleData>({...defaultStyle});
  const [moveStep,setMoveStep]=useState<1|5|10>(10);
  // Only the selected element is moved in the iframe preview; the value is
  // persisted using the existing style save action.
  const movePreviewEl=useRef<HTMLElement|null>(null);
  const movePreviewOriginal=useRef('');
  const movePreviewStart=useRef({x:0,y:0});
  function moveSelectedText(dx:number,dy:number){
    setStyle(current=>({
      ...current,
      x:Math.max(-500,Math.min(500,current.x+dx)),
      y:Math.max(-500,Math.min(500,current.y+dy))
    }));
  }
  function resetSelectedPosition(){setStyle(current=>({...current,x:0,y:0}));}
  useEffect(()=>{
    const el=movePreviewEl.current;
    if(!el||selected?.kind!=='text')return;
    const dx=style.x-movePreviewStart.current.x;
    const dy=style.y-movePreviewStart.current.y;
    const base=movePreviewOriginal.current;
    el.style.transform=`${base} translate(${dx}px, ${dy}px)`.trim();
  },[style.x,style.y,selected]);

  const richRef=useRef<HTMLDivElement>(null);
  const [richReady,setRichReady]=useState(false);
  const [editorPreview,setEditorPreview]=useState(false);

  const [saving,setSaving]=useState(false);
  const [showHidden,setShowHidden]=useState(false);
  const frame=useRef<HTMLIFrameElement>(null);
  const [refresh,setRefresh]=useState(0);
  const [loaded,setLoaded]=useState(false);
  const [records,setRecords]=useState<Array<{kind:string;source:string;value:string}>>([]);
  useEffect(()=>{let cancelled=false;const fetchRows=async(route:string,language:string)=>{const r=await fetch(`/api/cms?${new URLSearchParams({route,lang:language})}`,{cache:'no-store'});const d=await r.json();return d.ok&&Array.isArray(d.records)?d.records:[];};void Promise.all([fetchRows(path,lang),fetchRows('/','mn')]).then(([local,global])=>{if(!cancelled)setRecords([...local,...global.filter((r:{kind:string;source:string})=>r.kind==='image'&&globalImage(r.source))]);}).catch(()=>{if(!cancelled)setRecords([]);});return()=>{cancelled=true;};},[path,lang,refresh]);
  function styleFor(source:string):StyleData{
    const record=records.find(r=>r.kind==='format'&&r.source===styleSource(source));
    if(!record)return {...defaultStyle};
    try{return safeStyle(JSON.parse(record.value));}catch{return {...defaultStyle};}
  }
  function selectItem(item:Item){movePreviewStart.current=styleFor(item.source);setSelected(item);setEditing(item.value);setStyle(styleFor(item.source));setEditorPreview(false);}
  useEffect(()=>{
    if(selected?.kind!=='text')return;
    const el=richRef.current;
    if(!el)return;
    if(selected.value.startsWith(RICH_PREFIX)){
      el.innerHTML=safeRichMarkup(selected.value.slice(RICH_PREFIX.length));
    }else{
      el.textContent=selected.value;
    }
    setRichReady(true);
  },[selected]);
  function richCommand(command:'bold'|'italic'|'underline'|'insertUnorderedList'|'insertOrderedList'|'createLink'){
    const el=richRef.current;
    if(!el)return;
    el.focus();
    if(command==='createLink'){
      const url=window.prompt('Холбоос (https://...)');
      if(!url||!/^https:\/\//i.test(url))return;
      document.execCommand('createLink',false,url);
    }else document.execCommand(command,false);
    setEditing(RICH_PREFIX+safeRichMarkup(el.innerHTML));
  }
  function selectAndStyle(item:Item){selectItem(item);}
  const ctaRecord=records.find(r=>r.kind==='text'&&r.source===CTA_SOURCE);
  const legacyCtaHidden=records.some(r=>r.kind==='text'&&r.value===HIDDEN&&
    ((path==='/tours'&&r.source.includes('Танд тохирсон аялал төлөвлөе'))||
     (path==='/services'&&r.source.includes('Үйлчилгээний талаар лавлах'))));
  const ctaStatus=ctaRecord?.value||(legacyCtaHidden?HIDDEN:CTA_VISIBLE);
  async function changeCta(state:'hide'|'remove'|'restore'){
    if(saving||!authenticated||!['/tours','/services'].includes(path))return;
    if(state==='remove'&&!window.confirm('Энэ CTA хайрцгийг сайтаас хасах уу? Код болон бусад мэдээлэл устахгүй, Сэргээх боломжтой.'))return;
    setSaving(true);
    try{
      const value=state==='hide'?HIDDEN:state==='remove'?CTA_REMOVED:CTA_VISIBLE;
      const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',route:path,lang,kind:'text',source:CTA_SOURCE,value})});
      const d=await r.json();if(!d.ok)throw new Error(d.error||'Хадгалж чадсангүй.');
      if(state==='restore'){
        // Restore legacy hidden CTA heading, otherwise the box may remain empty.
        const doc=frame.current?.contentDocument;
        const heading=doc?.querySelector('.nm-cta h2')?.textContent?.trim()||'';
        const legacy=records.filter(x=>x.kind==='text'&&x.value===HIDDEN&&x.source!==CTA_SOURCE&&
          (x.source===heading||x.source.includes('Танд тохирсон аялал төлөвлөе')||x.source.includes('Үйлчилгээний талаар лавлах')));
        for(const x of legacy){
          const rr=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'restore',route:path,lang,kind:'text',source:x.source})});
          const data=await rr.json();if(!data.ok)throw new Error(data.error||'Гарчгийг сэргээж чадсангүй.');
        }
      }
      setSelected(null);
      setMessage(state==='restore'?'✓ CTA хайрцгийг сэргэлээ.':state==='hide'?'✓ CTA хайрцгийг бүтнээр нь нуусан.':'✓ CTA хайрцгийг сайтаас хассан (сэргээх боломжтой).');
      setRefresh(v=>v+1);
    }catch(e){setMessage(e instanceof Error?e.message:'Алдаа');}
    finally{setSaving(false);}
  }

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
    if(movePreviewEl.current){
      movePreviewEl.current.style.transform=movePreviewOriginal.current;
    }
    movePreviewEl.current=target as HTMLElement;
    movePreviewOriginal.current=(target as HTMLElement).style.transform;
    movePreviewStart.current={x:0,y:0};

    if(target.closest('.nm-cta')){
      setSelected(null);
      setMessage('CTA хайрцгийг сонголоо. Баруун талын “Хайрцаг удирдах” хэсгээс Нуух / Устгах / Сэргээх дар.');
      return;
    }
    const rich=target.closest('[data-mn-cms-rendered]') as HTMLElement|null;
    if(rich?.dataset.mnCmsSource){
      const source=rich.dataset.mnCmsSource;
      const value=rich.dataset.mnCmsValue||'';
      selectAndStyle({kind:'text',source,value,description:'форматтай бичвэр'});
      return;
    }
    // MN_LIVE_TOUR_IMAGE_TARGET_V1
    // Tour cards contain an overlay and title on top of the image. Clicking those
    // layers should edit the actual photograph, not try to edit overlay text.
    const tourCard=target.closest('.nm-expedition-panel') as HTMLElement|null;
    const tourPhoto=tourCard?.querySelector('img') as HTMLImageElement|null;
    if(tourPhoto){
      const raw=tourPhoto.getAttribute('src')||'';
      selectAndStyle({kind:'image',source:actualSource('image',raw),value:raw,description:'Аяллын зураг'});
      setMessage('Аяллын зургийг сонголоо. Шинэ зураг оруулаад Хадгалах дар.');
      return;
    }
    // The full-width tours hero uses a CSS background-image instead of <img>.
    const tourBanner=target.closest('.nm-tours-banner') as HTMLElement|null;
    const bannerPhoto=tourBanner?.querySelector('.nm-tours-banner-image') as HTMLElement|null;
    if(bannerPhoto){
      const css=bannerPhoto.style.backgroundImage||'';
      const url=css.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
      if(url){
        selectAndStyle({kind:'image',source:actualSource('image',url),value:url,description:'Аяллын баннер зураг'});
        setMessage('Аяллын баннер зургийг сонголоо. Шинэ зураг оруулаад Хадгалах дар.');
        return;
      }
    }
    const img=target.closest('img') as HTMLImageElement|null;
    if(img){const s=img.getAttribute('src')||'';selectAndStyle({kind:'image',source:actualSource('image',s),value:s,description:img.alt||'Зураг'});return;}
    const node=target as HTMLElement;
    const bg=node.style?.backgroundImage || '';
    const match=bg.match(/url\(["']?([^"')]+)["']?\)/);
    if(match){selectAndStyle({kind:'image',source:actualSource('image',match[1]),value:match[1],description:'Background зураг'});return;}
    const t=pickText(target);
    if(!t){setMessage('Энэ элемент дээр засах текст олдсонгүй. Өөр бичвэр дээр дар.');return;}
    const key=target.closest('[data-mn-cms-key]')?.getAttribute('data-mn-cms-key');
    selectAndStyle({kind:'text',source:key||actualSource('text',t),value:t,description:target.tagName.toLowerCase()});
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
      const valueToSave=selected.kind==='text' ? RICH_PREFIX+safeRichMarkup(richRef.current?.innerHTML||'') : editing;
      const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',route:globalImage(selected.source)?'/':path,lang:globalImage(selected.source)?'mn':lang,kind:selected.kind,source:selected.source,value:valueToSave})});
      const d=await r.json();
      if(!d.ok)throw new Error(d.error||'Хадгалалт амжилтгүй.');
      if(selected.kind==='text'){
        const resp=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',route:path,lang,kind:'format',source:styleSource(selected.source),value:JSON.stringify(style)})});
        const data=await resp.json();
        if(!data.ok)throw new Error('Текст хадгалагдсан боловч байрлал/формат хадгалагдсангүй: '+(data.error||'Алдаа'));
      }
      setMessage('✓ Текст болон формат Supabase-д хадгалагдлаа. Preview шинэчлэгдэнэ.');
      setSelected(null);setRefresh(v=>v+1);
    }catch(e){setMessage(e instanceof Error?e.message:'Алдаа');}
    finally{setSaving(false);}
  }
  async function hideSelected(){
    if(!selected||saving||!authenticated)return;
    if(!window.confirm('Сонгосон мэдээллийг сайт дээрээс нуух уу? Дараа нь “Нуусан зүйлс”-ээс сэргээж болно.'))return;
    setSaving(true);
    try{
      const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',route:globalImage(selected.source)?'/':path,lang:globalImage(selected.source)?'mn':lang,kind:selected.kind,source:selected.source,value:HIDDEN})});
      const d=await r.json();if(!d.ok)throw new Error(d.error||'Нууж чадсангүй.');
      setSelected(null);setEditing('');setMessage('✓ Сайт дээрээс нуусан. “Нуусан зүйлс”-ээс сэргээх боломжтой.');setRefresh(v=>v+1);
    }catch(e){setMessage(e instanceof Error?e.message:'Алдаа');}
    finally{setSaving(false);}
  }
  async function restoreHidden(kind:string,source:string){
    if(saving||!authenticated)return;
    setSaving(true);
    try{
      const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'restore',route:globalImage(source)?'/':path,lang:globalImage(source)?'mn':lang,kind,source})});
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
  return <div className={`mnlive ${path === "/tours" ? "mn-tour-admin-mode" : ""}`}>
    <aside className="mnlive-sidebar">
      
      <h2>MONGOL NAMSHIN</h2><p>Бодит сайтыг засах</p>
{pages.map(([p,label])=><button key={p} className={path===p?'active':''} onClick={()=>{setPath(p);setSelected(null);}}>{label}</button>)}
      <label>Хэл</label><div className="mnlive-lang">{(['mn','en','ko'] as const).map(l=><button key={l} className={lang===l?'active':''} onClick={()=>setLang(l)}>{l.toUpperCase()}</button>)}</div>
    </aside>
    <main className="mnlive-content"><header><h1>Сайтын бодит харагдац</h1><button onClick={()=>setRefresh(v=>v+1)}>↻ Шинэчлэх</button></header>
      <div className="mnlive-message" role="status">{message}</div>
      {!authenticated&&<div className="mnlive-login"><strong>Нэвтрэх</strong><input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')void login();}} placeholder="Админы нууц үг"/><button onClick={()=>void login()}>Нэвтрэх</button></div>}
      <div className="mnlive-stage"><div className="mnlive-browser"><iframe key={`${path}-${lang}-${refresh}`} ref={frame} title="MONGOL NAMSHIN бодит сайт" src={`${path}?cms-preview=1`} onLoad={attach}/></div>
        
{/* MN_EMBEDDED_TOUR_CMS */}
{path === "/tours" && (
  <section className="mn-embedded-tour-cms">
    <div className="mn-tour-cms-heading">
      <h2>Аяллын хөтөлбөрийн удирдлага</h2>
      <p>Аялал нэмэх, сонгох, засах, устгах, хадгалах</p>
    </div>
    <iframe
      title="Аяллын хөтөлбөрийн удирдлага"
      src="/admin/tours"
      className="mn-tour-cms-frame"
    />
  </section>
)}
<div className="mnlive-edit"><h2>Засварлах</h2>
          {/* MN LIVE ITINERARY EDITOR V1 */}
          {path==="/tours"&&<MnItineraryEditor authenticated={authenticated} onSaved={()=>setRefresh(v=>v+1)}/>} 
          <MnBrandEditor authenticated={authenticated} onSaved={()=>setRefresh(v=>v+1)}/>
          {(['/tours','/services'] as string[]).includes(path)&&<section className="mnlive-cta-manager" aria-label="CTA хайрцгийн удирдлага">
            <strong>Холбоо барих хайрцаг</strong>
            <p>Аяллын/үйлчилгээний хөх CTA хайрцгийг бичвэр, товч, дэвсгэр болон хоосон зайтай нь удирдана.</p>
            <small>Төлөв: {ctaStatus===HIDDEN?'Нуусан':ctaStatus===CTA_REMOVED?'Устгасан':'Харагдаж байна'}</small>
            <div className="mnlive-cta-actions">
              <button type="button" disabled={saving||!authenticated||ctaStatus===HIDDEN} onClick={()=>void changeCta('hide')}>Нуух</button>
              <button type="button" disabled={saving||!authenticated||ctaStatus===CTA_REMOVED} className="mnlive-danger" onClick={()=>void changeCta('remove')}>Устгах</button>
              <button type="button" disabled={saving||!authenticated||ctaStatus===CTA_VISIBLE} onClick={()=>void changeCta('restore')}>Сэргээх</button>
            </div>
          </section>} {/* MN BRAND STANDALONE EDITOR */}<button type="button" data-mn-logo-action="editor" className="mnlive-logo-editor-button" onClick={()=>{
          const existing=records.find(r=>r.kind==='image'&&r.source===LOGO_SOURCE);
          selectItem({kind:'image',source:LOGO_SOURCE,value:existing?.value||'',description:'Header-ийн лого'});
          setMessage('Логоны зургаа оруулаад “Хадгалах” дарна.');
        }}>◉ Лого зураг оруулах / солих</button>{selected?<><p>Сонгосон: {selected.kind==='text'?'Бичвэр':'Зураг'} · {selected.description}</p>
          <label>Одоогийн мэдээлэл</label><div className="mnlive-original">{selected.source===LOGO_SOURCE?'Header-ийн үндсэн зураг (одоогийн MN тэмдэг)':selected.source}</div>
          <label>Шинэ утга</label>{selected.kind==='text'?<>
          <div className="mnlive-rich-toolbar" aria-label="Бичвэрийн хэрэгсэл">
            <button type="button" title="Тод" onMouseDown={e=>e.preventDefault()} onClick={()=>richCommand('bold')}><strong>B</strong></button>
            <button type="button" title="Налуу" onMouseDown={e=>e.preventDefault()} onClick={()=>richCommand('italic')}><em>I</em></button>
            <button type="button" title="Доогуур зураас" onMouseDown={e=>e.preventDefault()} onClick={()=>richCommand('underline')}><u>U</u></button>
            <button type="button" title="Жагсаалт" onMouseDown={e=>e.preventDefault()} onClick={()=>richCommand('insertUnorderedList')}>• ≡</button>
            <button type="button" title="Дугаартай жагсаалт" onMouseDown={e=>e.preventDefault()} onClick={()=>richCommand('insertOrderedList')}>1. ≡</button>
            <button type="button" title="Холбоос" onMouseDown={e=>e.preventDefault()} onClick={()=>richCommand('createLink')}>🔗</button>
          </div>
          <div ref={richRef} className="mnlive-wysiwyg" contentEditable suppressContentEditableWarning role="textbox" aria-label="Бичвэр засах" aria-multiline="true" onInput={e=>setEditing(RICH_PREFIX+safeRichMarkup(e.currentTarget.innerHTML))}/>
          <small>Тодруулах үгээ сонгоод B дарна. Шууд тод харагдаж, Хадгалах дарсны дараа сайт дээр ч тод хэвээр байна.</small>
          <div className="mnlive-position"><strong>Байрлал ба харагдац</strong>
            <div className="mnlive-direction-controls" aria-label="Бичвэрийн байрлалыг өөрчлөх">
              <div className="mnlive-direction-top">
                <span>Нэг дарахад шилжих хэмжээ</span>
                <div className="mnlive-step-options" role="group" aria-label="Шилжих зай">
                  {([1,5,10] as const).map(n=><button key={n} type="button" className={moveStep===n?'active':''} aria-pressed={moveStep===n} onClick={()=>setMoveStep(n)}>{n} px</button>)}
                </div>
              </div>
              <div className="mnlive-direction-pad">
                <button className="mnlive-direction-up" type="button" onClick={()=>moveSelectedText(0,-moveStep)} aria-label="Дээш шилжүүлэх">↑ &nbsp;Дээш</button>
                <div className="mnlive-direction-middle">
                  <button type="button" onClick={()=>moveSelectedText(-moveStep,0)} aria-label="Зүүн тийш шилжүүлэх">← &nbsp;Зүүн</button>
                  <div className="mnlive-direction-center" aria-hidden="true">✥</div>
                  <button type="button" onClick={()=>moveSelectedText(moveStep,0)} aria-label="Баруун тийш шилжүүлэх">Баруун &nbsp;→</button>
                </div>
                <button className="mnlive-direction-down" type="button" onClick={()=>moveSelectedText(0,moveStep)} aria-label="Доош шилжүүлэх">↓ &nbsp;Доош</button>
              </div>
              <div className="mnlive-direction-bottom">
                <button type="button" className="mnlive-reset-position" onClick={resetSelectedPosition}>Анхны байрлал руу ↺</button>
                <span className="mnlive-direction-values">X: {style.x}px · Y: {style.y}px</span>
              </div>
            </div>

            <div className="mnlive-position-grid">
              <label>X (px)<input type="number" min={-500} max={500} value={style.x} onChange={e=>setStyle(v=>({...v,x:Number(e.target.value)||0}))}/></label>
              <label>Y (px)<input type="number" min={-500} max={500} value={style.y} onChange={e=>setStyle(v=>({...v,y:Number(e.target.value)||0}))}/></label>
              <label>Үсгийн хэмжээ (px; 0 = хэвээр)<input type="number" min={0} max={150} value={style.fontSize} onChange={e=>setStyle(v=>({...v,fontSize:Number(e.target.value)||0}))}/></label>
              <label>Тэгшлэх<select value={style.align} onChange={e=>setStyle(v=>({...v,align:e.target.value as StyleData['align']}))}><option value="left">Зүүн</option><option value="center">Гол</option><option value="right">Баруун</option></select></label>
              <label>Үсгийн өнгө<input type="color" value={style.color||'#ffffff'} onChange={e=>setStyle(v=>({...v,color:e.target.value}))}/></label>
              <label>Font / Үсгийн хэлбэр<select value={style.fontFamily} onChange={e=>setStyle(v=>({...v,fontFamily:e.target.value}))}>{FONT_OPTIONS.map(f=><option value={f} key={f}>{f==='inherit'?'Одоогийн фонт':f}</option>)}</select></label>
              <label>Үсгийн бүдүүн<select value={style.fontWeight} onChange={e=>setStyle(v=>({...v,fontWeight:Number(e.target.value)}))}><option value={0}>Одоогийн</option>{[400,500,600,700,800,900].map(n=><option value={n} key={n}>{n}</option>)}</select></label>
              <label>Мөр хоорондын зай<select value={style.lineHeight} onChange={e=>setStyle(v=>({...v,lineHeight:Number(e.target.value)}))}><option value={0}>Одоогийн</option>{[1,1.2,1.4,1.6,1.8,2].map(n=><option value={n} key={n}>{n}</option>)}</select></label>
              <button type="button" onClick={()=>setStyle({...defaultStyle})}>Байрлал тэглэх</button>
            </div>
          </div>
          </>:<>{globalImage(selected.source)&&<div className="mnlive-logo-note">PNG, JPG эсвэл WEBP зураг оруулаад “Хадгалах” дарна. Сонгосон зураг хадгалагдана.</div>}<input value={editing} onChange={e=>setEditing(e.target.value)} placeholder="Зургийн URL"/><label className="mnlive-upload">Зураг оруулах<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)void upload(f);}}/></label></>}
          <button className="mnlive-primary" disabled={!authenticated||saving||(selected.kind==='image'&&!editing.trim())} onClick={()=>void save()}>{saving?'Хадгалж байна…':'Хадгалах'}</button>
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
