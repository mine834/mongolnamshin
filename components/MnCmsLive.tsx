'use client';
import { useEffect } from 'react';

type Override = {kind:'text'|'image'|'format';source:string;value:string};
const STYLE_PREFIX='__MN_STYLE_V2__:';
const RICH_PREFIX='__MN_RICH_HTML_V1__:';
const RICH_ALLOWED=new Set(['B','STRONG','I','EM','U','S','BR','P','DIV','UL','OL','LI','A']);
// Never put database HTML into the page using innerHTML. Build nodes from a strict allowlist.
function safeRichNodes(markup:string):DocumentFragment{
  const parsed=new DOMParser().parseFromString(markup,'text/html');
  const frag=document.createDocumentFragment();
  const append=(n:Node,host:Node)=>{
    if(n.nodeType===Node.TEXT_NODE){host.appendChild(document.createTextNode(n.textContent||''));return;}
    if(n.nodeType!==Node.ELEMENT_NODE)return;
    const element=n as HTMLElement;
    if(['SCRIPT','STYLE','IFRAME','OBJECT','SVG','IMG','FORM','INPUT'].includes(element.tagName))return;
    const tag=RICH_ALLOWED.has(element.tagName)?element.tagName.toLowerCase():'span';
    const child=document.createElement(tag);
    if(element.tagName==='SPAN'){
      if(/bold|[6-9]00/i.test(element.style.fontWeight))child.style.fontWeight='bold';
      if(element.style.fontStyle==='italic')child.style.fontStyle='italic';
      if(element.style.textDecoration.includes('underline'))child.style.textDecoration='underline';
    }
    if(tag==='a'){
      const href=element.getAttribute('href')||'';
      if(/^https:\/\//i.test(href)){(child as HTMLAnchorElement).href=href;(child as HTMLAnchorElement).rel='noopener noreferrer';(child as HTMLAnchorElement).target='_blank';}
      else {Array.from(element.childNodes).forEach(c=>append(c,host));return;}
    }
    Array.from(element.childNodes).forEach(c=>append(c,child));
    host.appendChild(child);
  };
  Array.from(parsed.body.childNodes).forEach(n=>append(n,frag));
  return frag;
}

type StyleData={x:number;y:number;fontSize:number;align:'left'|'center'|'right';color:string;fontFamily:string;fontWeight:number;lineHeight:number};
const LOGO_SOURCE='__MN_GLOBAL_HEADER_LOGO_V1__';
const ICON_PREFIX='__MN_GLOBAL_ICON_V1__:';
const ICON_MARKERS:Record<string,string>={'contact-email':'✉','contact-phone':'☎','contact-location':'⌖'};
function setImageIcon(el:HTMLElement,src:string,description:string){
  let image=el.querySelector<HTMLImageElement>(':scope > img[data-mn-cms-icon]');
  if(!image){
    image=document.createElement('img');image.dataset.mnCmsIcon='1';image.alt=description;
    image.className='mn-cms-icon-image';el.insertBefore(image,el.firstChild);
  }
  if(image.getAttribute('src')!==src)image.setAttribute('src',src);
}
function applyGlobalIcon(id:string,src:string,area:Element){
  if(id.startsWith('why-')){
    const index=Number(id.slice(4))-1;
    const icons=area.querySelectorAll<HTMLElement>('.mn .why-floating-cards .why-symbol');
    const el=icons[index];if(!el)return;
    if(!el.dataset.mnCmsOriginalIcon)el.dataset.mnCmsOriginalIcon=el.textContent||'•';
    Array.from(el.childNodes).forEach(n=>{if(n.nodeType===Node.TEXT_NODE)n.textContent='';});
    setImageIcon(el,src,'Онцлох хэсгийн icon');return;
  }
  const symbol=ICON_MARKERS[id];if(!symbol)return;
  const candidates=id==='contact-email'?area.querySelectorAll<HTMLElement>('a[href^="mailto:"]'):
    id==='contact-phone'?area.querySelectorAll<HTMLElement>('a[href^="tel:"]'):
    area.querySelectorAll<HTMLElement>('.nm-footer-contact span, .nm-contact-info span, .nm-contact-details span, .nm-contact-card span');
  candidates.forEach(el=>{
    // Replace only original icon marker; preserve the contact text and link.
    const node=Array.from(el.childNodes).find(n=>n.nodeType===Node.TEXT_NODE&&(n.textContent||'').trimStart().startsWith(symbol));
    if(!node)return;
    node.textContent=(node.textContent||'').replace(symbol,'');
    setImageIcon(el,src,`${id} icon`);
  });
}

const FONT_OPTIONS=['inherit','Arial','Georgia','Verdana','Tahoma','Trebuchet MS','system-ui','serif','sans-serif'];
function readStyle(raw:string):StyleData|null{
  try{
    const d=JSON.parse(raw) as Record<string,unknown>;
    const val=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):0;
    return {x:val(d.x,-500,500),y:val(d.y,-500,500),fontSize:val(d.fontSize,0,150),align:d.align==='right'||d.align==='center'?d.align:'left',color:typeof d.color==='string'&&/^#[a-fA-F0-9]{6}$/.test(d.color)?d.color:'',fontFamily:typeof d.fontFamily==='string'&&FONT_OPTIONS.includes(d.fontFamily)?d.fontFamily:'inherit',fontWeight:typeof d.fontWeight==='number'&&[400,500,600,700,800,900].includes(d.fontWeight)?d.fontWeight:0,lineHeight:typeof d.lineHeight==='number'&&d.lineHeight>=0.8&&d.lineHeight<=2.5?d.lineHeight:0};
  }catch{return null;}
}
// No HTML is interpreted from CMS input. Only a small markup subset is converted into DOM nodes.
function renderSafeMarkdown(value:string):DocumentFragment{
  const out=document.createDocumentFragment();
  const inline=(input:string,host:Node)=>{
    const regex=/(\*\*([^*\n]+)\*\*|__([^_\n]+)__|\*([^*\n]+)\*|\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\))/g;
    let from=0,m:RegExpExecArray|null;
    while((m=regex.exec(input))!==null){
      if(m.index>from)host.appendChild(document.createTextNode(input.slice(from,m.index)));
      if(m[2]){const b=document.createElement('strong');b.textContent=m[2];host.appendChild(b);}
      else if(m[3]){const u=document.createElement('u');u.textContent=m[3];host.appendChild(u);}
      else if(m[4]){const e=document.createElement('em');e.textContent=m[4];host.appendChild(e);}
      else if(m[5]){const a=document.createElement('a');a.textContent=m[5];a.href=m[6];a.rel='noopener noreferrer';a.target='_blank';host.appendChild(a);}
      from=regex.lastIndex;
    }
    if(from<input.length)host.appendChild(document.createTextNode(input.slice(from)));
  };
  let list:HTMLOListElement|HTMLUListElement|null=null;
  for(const line of value.split('\n')){
    const bullet=line.match(/^\s*([-*] |\d+\. )(.*)$/);
    if(bullet){
      const ordered=/^\d/.test(bullet[1]);
      if(!list||list.tagName!==(ordered?'OL':'UL')){list=document.createElement(ordered?'ol':'ul');list.style.paddingLeft='1.4em';list.style.margin='0.25em 0';out.appendChild(list);}
      const li=document.createElement('li');inline(bullet[2],li);list.appendChild(li);
    }else{
      list=null;
      const lineEl=document.createElement('span');inline(line,lineEl);out.appendChild(lineEl);out.appendChild(document.createElement('br'));
    }
  }
  return out;
}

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
        const formats=changes.filter(r=>r.kind==='format'&&r.source.startsWith(STYLE_PREFIX));
        for(const entry of formats){
          const origin=entry.source.slice(STYLE_PREFIX.length);
          const cfg=readStyle(entry.value);if(!cfg)continue;
          const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);
          let n:Node|null;
          while((n=walker.nextNode())){
            if(n.parentElement?.closest('[data-mn-cms-rendered]')||normalize((n as Text).data)!==normalize(origin))continue;
            const el=n.parentElement as HTMLElement|null;
            if(!el||el.closest('script,style,textarea,input'))continue;
            el.style.transform=`translate(${cfg.x}px, ${cfg.y}px)`;
            el.style.position='relative';
            if(cfg.fontSize>0)el.style.fontSize=`${cfg.fontSize}px`;
            el.style.textAlign=cfg.align;
            if(cfg.color)el.style.color=cfg.color;
            if(cfg.fontFamily!=='inherit')el.style.fontFamily=cfg.fontFamily;
            if(cfg.fontWeight>0)el.style.fontWeight=String(cfg.fontWeight);
            if(cfg.lineHeight>0)el.style.lineHeight=String(cfg.lineHeight);
            break;
          }
        }
        // Shared image logo: one Supabase record, all public page headers.
        const logo=changes.find(r=>r.kind==='image'&&r.source===LOGO_SOURCE);
        if(logo&&logo.value!==HIDDEN){
          if(!document.getElementById('mn-cms-logo-style')){
            const tag=document.createElement('style');tag.id='mn-cms-logo-style';
            tag.textContent='.mn .navrow a.brand.mn-cms-logo::before{display:none!important}.mn .navrow a.brand.mn-cms-logo,.nm-site a.nm-logo.mn-cms-logo{display:inline-flex!important;align-items:center;gap:10px}.mn-cms-logo img.mn-cms-logo-image{width:38px!important;height:38px!important;object-fit:contain!important;flex-shrink:0!important;display:block!important;border-radius:50%!important}';
            document.head.appendChild(tag);
          }
          area.querySelectorAll<HTMLElement>('.mn .navrow a.brand, .nm-site a.nm-logo').forEach(link=>{
            link.classList.add('mn-cms-logo');
            let img=link.querySelector<HTMLImageElement>('img.mn-cms-logo-image');
            if(!img){img=document.createElement('img');img.className='mn-cms-logo-image';img.alt='MONGOL NAMSHIN logo';img.dataset.mnCmsLogo='1';link.insertBefore(img,link.firstChild);}
            if(img.getAttribute('src')!==logo.value)img.setAttribute('src',logo.value);
          });
        }
        if(!document.getElementById('mn-cms-icon-style')){
          const rule=document.createElement('style');rule.id='mn-cms-icon-style';
          rule.textContent='img.mn-cms-icon-image{display:inline-block!important;width:1.3em!important;height:1.3em!important;max-width:36px!important;max-height:36px!important;object-fit:contain!important;vertical-align:middle!important;margin-right:7px!important}.why-symbol img.mn-cms-icon-image{margin:0!important;width:75%!important;height:75%!important}';
          document.head.appendChild(rule);
        }
        changes.filter(r=>r.kind==='image'&&r.source.startsWith(ICON_PREFIX)&&r.value!==HIDDEN).forEach(r=>{
          applyGlobalIcon(r.source.slice(ICON_PREFIX.length),r.value,area);
        });
        const texts=changes.filter(r=>r.kind==='text');
        const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);
        let node:Node|null;
        while((node=walker.nextNode())) {
          const el=node.parentElement;
          if(!el||el.closest('script,style,textarea,input,[data-cms-ignore],.mn-cms-unmanaged,[data-mn-cms-rendered]'))continue;
          const original=(node as Text).data;
          const matched=texts.find(r=>normalize(original)===normalize(r.source)||normalize(original)===normalize(r.value));
          if(!matched||normalize(original)===normalize(matched.value))continue;
          if(matched.value===HIDDEN){el.style.display='none';continue;}
          if(matched.value.startsWith(RICH_PREFIX)){
            const wrapper=document.createElement('span');
            wrapper.dataset.mnCmsRendered='1';
            wrapper.dataset.mnCmsSource=matched.source;
            wrapper.dataset.mnCmsValue=matched.value;
            wrapper.appendChild(safeRichNodes(matched.value.slice(RICH_PREFIX.length)));
            node.parentNode?.replaceChild(wrapper,node);
          }else if(!/[\n*]|__|\[.+\]\(https:\/\//.test(matched.value)){
            (node as Text).data=matched.value;
          }else{
            const wrapper=document.createElement('span');
            wrapper.dataset.mnCmsRendered='1';
            wrapper.dataset.mnCmsSource=matched.source;
            wrapper.dataset.mnCmsValue=matched.value;
            wrapper.appendChild(renderSafeMarkdown(matched.value));
            node.parentNode?.replaceChild(wrapper,node);
          }
          el.style.whiteSpace='normal';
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
        if(location.pathname!=='/' || lang!=='mn'){
          try{
            const globalResp=await fetch(`/api/cms?${new URLSearchParams({route:'/',lang:'mn'})}`,{cache:'no-store'});
            const globalData=await globalResp.json();
            if(globalData.ok&&Array.isArray(globalData.records)){
              const globalIcons=(globalData.records as Override[]).filter(r=>r.kind==='image'&&(r.source===LOGO_SOURCE||r.source.startsWith(ICON_PREFIX)));
              changes.push(...globalIcons);
            }
          }catch{/* Leave existing logo untouched. */}
        }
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
