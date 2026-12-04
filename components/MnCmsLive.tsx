'use client';
import { useEffect } from 'react';

type Override = {kind:'text'|'image';source:string;value:string};
const normalize = (s:string) => s.replace(/\s+/g,' ').trim();
const HIDDEN = '__MN_CMS_HIDDEN_V1__';

// Non-destructive enhancement: the original Next.js content remains the fallback.
export default function MnCmsLive(){
  useEffect(()=>{
    if(location.pathname.startsWith('/admin'))return;
    let stopped=false, changes:Override[]=[], working=false;
    let currentLang='';
    const root=()=>document.querySelector('.nm-site') || document.querySelector('.mn') || document.body;
    function apply(){
      if(working||!changes.length)return;
      const area=root();if(!area)return;
      working=true;
      try {
        const texts=changes.filter(r=>r.kind==='text');
        const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);
        let node:Node|null;
        while((node=walker.nextNode())) {
          const el=node.parentElement;
          if(!el||el.closest('script,style,textarea,input,[data-cms-ignore],.mn-cms-unmanaged'))continue;
          const original=(node as Text).data;
          const matched=texts.find(r=>normalize(original)===normalize(r.source)||normalize(original)===normalize(r.value));
          if(!matched||normalize(original)===normalize(matched.value))continue;
          if(matched.value===HIDDEN){el.style.display='none';continue;}
          (node as Text).data=matched.value;
          if(matched.value.includes('\n'))el.style.whiteSpace='pre-line';
        }
        const imgs=changes.filter(r=>r.kind==='image');
        area.querySelectorAll('img').forEach(img=>{
          const src=img.getAttribute('src')||'';
          const match=imgs.find(r=>src===r.source||src===r.value);
          if(match && match.value===HIDDEN)img.style.display='none';
          else if(match && src!==match.value)img.setAttribute('src',match.value);
        });
        // The live visual editor can also replace CSS background-image URLs.
        area.querySelectorAll<HTMLElement>('[style*="background-image"]').forEach(el=>{
          const bg=el.style.backgroundImage;
          for(const record of imgs){
            if(bg.includes(record.source)&&record.value===HIDDEN){el.style.display='none';break;}
            if(bg.includes(record.source)&&record.source!==record.value){
              el.style.backgroundImage=bg.replace(record.source,record.value);
            }
          }
        });
      }finally{working=false;}
    }
    async function load(){
      const lang=localStorage.getItem('mn-lang')||'mn';
      if(lang===currentLang)return;
      currentLang=lang;
      try{
        const params=new URLSearchParams({route:location.pathname,lang});
        const response=await fetch(`/api/cms?${params}`,{cache:'no-store'});
        const data=await response.json();
        if(stopped)return;
        changes=data.ok&&Array.isArray(data.records)?data.records:[];
        apply();
      }catch{ /* Original site remains intact if database is unavailable. */ }
    }
    void load();
    let frame=0;
    const observer=new MutationObserver(()=>{
      if(working)return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{void load();apply();});
    });
    observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:false});
    const languageTimer=window.setInterval(()=>void load(),700);
    return ()=>{stopped=true;clearInterval(languageTimer);observer.disconnect();cancelAnimationFrame(frame);};
  },[]);
  return null;
}
