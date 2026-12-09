'use client';
import { useLayoutEffect } from 'react';
import type { PublicCmsRecord } from '../app/cms-initial';
const IMAGE='__MN_GLOBAL_HEADER_LOGO_V1__';
const TEXT='__MN_GLOBAL_HEADER_TEXT_V1__';
type Row={kind:string;source:string;value:string};
export default function MnBrandRuntime({initialRecords}: {initialRecords?: PublicCmsRecord[]}){
  useLayoutEffect(()=>{
    let alive=true;
    let image='',name='';
    // MN_REACT_HYDRATED_GATE_V1
    const apply=()=>{
      if(!alive || document.documentElement.dataset.mnReactReady !== location.pathname)return;
      document.querySelectorAll<HTMLAnchorElement>('.mn .navrow a.brand,.nm-site a.nm-logo').forEach(link=>{
        if(name){
          // Original headings are plain text plus optional <em>/<small>. Never erase those elements.
          const child=Array.from(link.childNodes).find(n=>n.nodeType===Node.TEXT_NODE && (n.textContent||'').trim());
          if(child && child.textContent!==name+' ')child.textContent=name+' ';
        }
        if(image.startsWith('https://')){
          let img=link.querySelector<HTMLImageElement>('img.mn-cms-logo-image');
          if(!img){img=document.createElement('img');img.className='mn-cms-logo-image';img.style.cssText='width:36px;height:36px;object-fit:contain;border-radius:50%;vertical-align:middle;margin-right:10px;flex-shrink:0';img.alt='MONGOL NAMSHIN logo';link.prepend(img);}
          if(img.getAttribute('src')!==image)img.setAttribute('src',image);
          link.classList.add('mn-cms-logo');
        }
      });
    };
    if (initialRecords) {
      const rows = initialRecords.filter(r => r.route === '/');
      name = rows.find(r => r.kind === 'text' && r.source === TEXT)?.value || '';
      image = rows.find(r => r.kind === 'image' && r.source === IMAGE)?.value || '';
      apply();
    } else {
      fetch('/api/cms?route=%2F&lang=mn',{cache:'no-store'})
        .then(r=>r.json()).then(d=>{
          if(!alive||!d.ok||!Array.isArray(d.records))return;
          const rows=d.records as Row[];
          name=rows.find(r=>r.kind==='text'&&r.source===TEXT)?.value||'';
          image=rows.find(r=>r.kind==='image'&&r.source===IMAGE)?.value||'';
          apply();
        }).catch(()=>{});
    }
    const onReactReady=()=>apply();
    window.addEventListener('mn:react-ready',onReactReady);
    apply();
    const observer=new MutationObserver(()=>apply());
    observer.observe(document.body,{childList:true,subtree:true});
    return()=>{alive=false;window.removeEventListener('mn:react-ready',onReactReady);observer.disconnect();};
  },[]);
  return null;
}
