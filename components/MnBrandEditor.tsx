'use client';
import { useEffect, useState } from 'react';

const LOGO_IMAGE = '__MN_GLOBAL_HEADER_LOGO_V1__';
const LOGO_TEXT = '__MN_GLOBAL_HEADER_TEXT_V1__';
type Rec = {kind:string;source:string;value:string;updated_at?:string};

export default function MnBrandEditor({authenticated,onSaved}:{authenticated:boolean;onSaved:()=>void}){
  const [name,setName]=useState('MONGOL NAMSHIN');
  const [image,setImage]=useState('');
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [open,setOpen]=useState(true);
  useEffect(()=>{
    let active=true;
    fetch('/api/cms?route=%2F&lang=mn',{cache:'no-store'})
      .then(r=>r.json()).then(d=>{
        if(!active||!d.ok||!Array.isArray(d.records))return;
        const rows=d.records as Rec[];
        const title=rows.find(r=>r.kind==='text'&&r.source===LOGO_TEXT);
        const pic=rows.find(r=>r.kind==='image'&&r.source===LOGO_IMAGE);
        if(title?.value)setName(title.value);
        if(pic?.value?.startsWith('https://'))setImage(pic.value);
      }).catch(()=>{if(active)setNotice('Хадгалсан логоны мэдээллийг одоогоор уншиж чадсангүй.');});
    return()=>{active=false;};
  },[]);
  async function upload(file:File){
    if(!authenticated){setNotice('Эхлээд админд нэвтэрнэ үү.');return;}
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){setNotice('5MB хүртэлх PNG, JPG, WEBP зураг сонгоно.');return;}
    setBusy(true);setNotice('');
    try{
      const base64=await new Promise<string>((resolve,reject)=>{
        const fr=new FileReader();fr.onload=()=>resolve(String(fr.result).split(',')[1]||'');fr.onerror=()=>reject(new Error('Зураг уншигдсангүй.'));fr.readAsDataURL(file);
      });
      const resp=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'upload',name:file.name,base64})});
      const result=await resp.json();
      if(!resp.ok||!result.ok||typeof result.url!=='string')throw new Error(result.error||'Зураг байршуулж чадсангүй.');
      setImage(result.url);setNotice('Зураг байршууллаа. Одоо “Лого хадгалах” товчийг дарна.');
    }catch(e){setNotice(e instanceof Error?e.message:'Зургийн алдаа');}finally{setBusy(false);}
  }
  async function save(){
    if(!authenticated||busy)return;
    if(!name.trim()){setNotice('Логоны бичвэр хоосон байж болохгүй.');return;}
    setBusy(true);setNotice('');
    try{
      const records=[{kind:'text',source:LOGO_TEXT,value:name.trim()},...(image?[{kind:'image',source:LOGO_IMAGE,value:image}]:[])];
      for(const record of records){
        const resp=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',route:'/',lang:'mn',...record})});
        const result=await resp.json();
        if(!resp.ok||!result.ok)throw new Error(result.error||'Хадгалж чадсангүй.');
      }
      setNotice('✓ Логоны мэдээлэл хадгалагдлаа.');onSaved();
    }catch(e){setNotice(e instanceof Error?e.message:'Хадгалах үед алдаа гарлаа');}finally{setBusy(false);}
  }
  return <section className="mn-brand-editor" aria-label="Сайтын лого">
    <button type="button" className="mn-brand-editor-toggle" onClick={()=>setOpen(v=>!v)}>Сайтын лого — зураг ба бичвэр {open?'▴':'▾'}</button>
    {open&&<div className="mn-brand-editor-fields">
      <label htmlFor="mn-brand-name">Логоны бичвэр</label>
      <input id="mn-brand-name" value={name} onChange={e=>setName(e.target.value)} placeholder="MONGOL NAMSHIN"/>
      <label htmlFor="mn-brand-photo">Логоны зураг</label>
      <div className="mn-brand-editor-preview">{image?<img src={image} alt="Логоны зураг"/>:<span>MN</span>}<small>Header дээрх дугуй тэмдэг</small></div>
      <input id="mn-brand-photo" type="file" accept="image/png,image/jpeg,image/webp" disabled={!authenticated||busy} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file);}}/>
      <button className="mn-brand-editor-save" type="button" disabled={!authenticated||busy} onClick={()=>void save()}>{busy?'Боловсруулж байна…':'Лого хадгалах'}</button>
      {notice&&<p role="status" className="mn-brand-editor-notice">{notice}</p>}
    </div>}
  </section>;
}
