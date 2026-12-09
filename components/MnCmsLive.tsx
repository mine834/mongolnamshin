// MN-CMS-STABLE-SAVED-20261204: preserve newest Supabase records across site routes.
'use client';
import { useLayoutEffect } from 'react';
import type { CmsInitialData } from '../app/cms-initial';

// CMS display layer. The original React content is the fallback; saved edits win.
// Database records are NEVER deleted or rewritten by this component.
type Kind = 'text' | 'image' | 'format';
type RecordItem = { kind: Kind; source: string; value: string; updated_at?: string; route?: string };
type Entry = RecordItem & { route: string; stamp: number };
const ROUTES = ['/', '/tours', '/about', '/services', '/history', '/contact'];
const HIDDEN = '__MN_CMS_HIDDEN_V1__';
const RICH = '__MN_RICH_HTML_V1__:';
const STYLE = '__MN_STYLE_V2__:';
const LOGO = '__MN_GLOBAL_HEADER_LOGO_V1__';
const CTA_SOURCE = '__MN_SECTION_V1__:cta';
const CTA_REMOVED = '__MN_SECTION_REMOVED_V1__';
const CTA_VISIBLE = '__MN_SECTION_VISIBLE_V1__';
const norm = (s:string) => s.replace(/\s+/g,' ').trim();
const allowedTags = new Set(['B','STRONG','I','EM','U','S','BR','P','DIV','UL','OL','LI','A']);

function safeMarkup(raw:string):DocumentFragment {
  const parsed = new DOMParser().parseFromString(raw,'text/html');
  const out=document.createDocumentFragment();
  function append(from:Node,to:Node):void {
    if(from.nodeType===Node.TEXT_NODE){to.appendChild(document.createTextNode(from.textContent||''));return;}
    if(from.nodeType!==Node.ELEMENT_NODE)return;
    const el=from as HTMLElement;
    if(['SCRIPT','STYLE','IFRAME','OBJECT','SVG','IMG','FORM','INPUT','BUTTON'].includes(el.tagName))return;
    if(!allowedTags.has(el.tagName)){
      const span=document.createElement('span');
      const weight=el.style.fontWeight;
      if(weight==='bold'||/^[6-9]00$/.test(weight))span.style.fontWeight='bold';
      if(el.style.fontStyle==='italic')span.style.fontStyle='italic';
      if(el.style.textDecoration.includes('underline'))span.style.textDecoration='underline';
      Array.from(el.childNodes).forEach(n=>append(n,span));to.appendChild(span);return;
    }
    const child=document.createElement(el.tagName.toLowerCase());
    if(el.tagName==='A'){
      const href=el.getAttribute('href')||'';
      if(!/^https:\/\//i.test(href)){
        Array.from(el.childNodes).forEach(n=>append(n,to));return;
      }
      (child as HTMLAnchorElement).href=href;
      (child as HTMLAnchorElement).rel='noopener noreferrer';
      (child as HTMLAnchorElement).target='_blank';
    }
    Array.from(el.childNodes).forEach(n=>append(n,child));to.appendChild(child);
  }
  Array.from(parsed.body.childNodes).forEach(n=>append(n,out));
  return out;
}
function plainContent(value:string):DocumentFragment {
  const frag=document.createDocumentFragment();
  // Plain legacy text can contain <br>; interpret only that literal tag, never other HTML.
  const chunks=value.split(/(<br\s*\/?\s*>|\n)/gi);
  for(const part of chunks){
    if(/^<br\s*\/?\s*>$/i.test(part)||part==='\n')frag.appendChild(document.createElement('br'));
    else if(part)frag.appendChild(document.createTextNode(part));
  }
  return frag;
}
function safeMarkdown(value:string):DocumentFragment {
  // Old editor saved **bold**, __underline__, *italic*, bullet syntax.
  const out=document.createDocumentFragment();
  const inline=(line:string,host:Node)=>{
    const pat=/(\*\*([^*\n]+)\*\*|__([^_\n]+)__|\*([^*\n]+)\*|\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\))/g;
    let at=0,m:RegExpExecArray|null;
    while((m=pat.exec(line))){
      if(m.index>at)host.appendChild(document.createTextNode(line.slice(at,m.index)));
      const tag=m[2]?'strong':m[3]?'u':m[4]?'em':'a';
      const item=document.createElement(tag);
      item.textContent=m[2]||m[3]||m[4]||m[5]||'';
      if(tag==='a'){
        (item as HTMLAnchorElement).href=m[6];
        (item as HTMLAnchorElement).rel='noopener noreferrer';
        (item as HTMLAnchorElement).target='_blank';
      }
      host.appendChild(item);at=pat.lastIndex;
    }
    if(at<line.length)host.appendChild(document.createTextNode(line.slice(at)));
  };
  let list:HTMLOListElement|HTMLUListElement|null=null;
  for(const line of value.split('\n')){
    const bullet=line.match(/^\s*([-*] |\d+\. )(.*)$/);
    if(bullet){
      const ordered=/^\d/.test(bullet[1]);
      const type=ordered?'OL':'UL';
      if(!list||list.tagName!==type){list=document.createElement(ordered?'ol':'ul');list.style.paddingLeft='1.4em';out.appendChild(list);}
      const item=document.createElement('li');inline(bullet[2],item);list.appendChild(item);
    }else{
      list=null;
      const lineNode=document.createElement('span');inline(line,lineNode);out.appendChild(lineNode);out.appendChild(document.createElement('br'));
    }
  }
  return out;
}
function styleFor(source:string,formats:Map<string,Entry>):Record<string,string> {
  const record=formats.get(norm(source));if(!record)return {};
  try {
    const d=JSON.parse(record.value) as Record<string,unknown>;
    const result:Record<string,string>={};
    const num=(key:string,min:number,max:number)=>typeof d[key]==='number'&&Number.isFinite(d[key])&&d[key]>=min&&d[key]<=max ? d[key] as number : 0;
    // Style ONLY the generated text span, never a layout column or image parent.
    const x=num('x',-500,500),y=num('y',-500,500);
    if(x||y){result.position='relative';result.transform=`translate(${x}px, ${y}px)`;result.display='inline-block';}
    const size=num('fontSize',1,150);if(size)result.fontSize=`${size}px`;
    const lh=num('lineHeight',0.8,2.5);if(lh)result.lineHeight=String(lh);
    if(d.align==='left'||d.align==='center'||d.align==='right')result.textAlign=d.align;
    if(typeof d.color==='string'&&/^#[0-9a-f]{6}$/i.test(d.color))result.color=d.color;
    if(typeof d.fontWeight==='number'&&[400,500,600,700,800,900].includes(d.fontWeight))result.fontWeight=String(d.fontWeight);
    const fonts=['inherit','Arial','Georgia','Verdana','Tahoma','Trebuchet MS','system-ui','serif','sans-serif'];
    if(typeof d.fontFamily==='string'&&fonts.includes(d.fontFamily)&&d.fontFamily!=='inherit')result.fontFamily=d.fontFamily;
    return result;
  }catch{return {};}
}
function useLatest(entries:Entry[]):Map<string,Entry>{
  const map=new Map<string,Entry>();
  for(const e of entries){const k=`${e.kind}:${e.source}`;const prior=map.get(k);if(!prior||e.stamp>=prior.stamp)map.set(k,e);}
  return map;
}

export default function MnCmsLive({initialData}: {initialData: CmsInitialData}){
  useLayoutEffect(()=>{
    if(location.pathname.startsWith('/admin')){document.documentElement.removeAttribute('data-mn-cms-pending');return;}
    let dead=false,loadingSeq=0,currentKey='',currentRecords:Entry[]=[],sharedRecords:Entry[]=[],busy=false;
    // MN_CMS_PERFORMANCE_BATCH_V1 — client-side one-language cache; refreshed on full reload.
    const pageCache=new Map<string,Entry[]>();
    for (const language of ['mn', 'en', 'ko'] as const) {
      const rows = initialData[language];
      if (rows) pageCache.set(language, rows.map((r, i) => ({
        ...r, stamp: r.updated_at ? Date.parse(r.updated_at) || i : i,
      })));
    }
    const pending=new Map<string,Promise<Entry[]>>();
    let observer:MutationObserver|null=null;
    const sourceNodes=new WeakMap<Text,{original:string;applied:string}>();
    const touchedTexts=new Set<Text>();
    const touchedImages=new Map<HTMLImageElement,{original:string;applied:string;srcSet:string|null}>();
    const touchedBackgrounds=new Map<HTMLElement,{original:string;applied:string}>();
    const touchedWrappers=new Set<HTMLElement>();
    const touchedStyles=new Map<HTMLElement,string>();
    let lastLoadedAt=0;
    const root=()=>document.querySelector('.nm-site')||document.querySelector('.mn')||document.body;
    const path=()=>ROUTES.includes(location.pathname)?location.pathname:'/';
    const lang=()=>{const l=localStorage.getItem('mn-lang');return l==='en'||l==='ko'?l:'mn';};
    const isShared=(el:Element)=>Boolean(el.closest('header,nav,footer,.nm-nav,.nm-footer,.mn-footer,.navrow,[role="navigation"],[data-mn-cms-shared]'));

    function restore():void{
      busy=true;
      for(const el of touchedWrappers){if(el.isConnected){const original=el.dataset.mnCmsOriginal;if(original!==undefined)el.replaceWith(document.createTextNode(original));}}
      touchedWrappers.clear();
      for(const node of touchedTexts){const rec=sourceNodes.get(node);if(node.isConnected&&rec&&node.data===rec.applied)node.data=rec.original;}
      touchedTexts.clear();
      for(const [img,rec] of touchedImages){if(img.isConnected&&img.getAttribute('src')===rec.applied){img.setAttribute('src',rec.original);if(rec.srcSet!==null)img.setAttribute('srcset',rec.srcSet);}}
      touchedImages.clear();
      for(const [el,rec] of touchedBackgrounds){if(el.isConnected&&el.style.backgroundImage===rec.applied)el.style.backgroundImage=rec.original;}
      touchedBackgrounds.clear();
      for(const [el,before] of touchedStyles){if(el.isConnected)el.setAttribute('style',before);}
      touchedStyles.clear();
      busy=false;
    }
    const specialLogo=()=>{
      const logo=[...currentRecords,...sharedRecords].filter(r=>r.kind==='image'&&r.source===LOGO)
        .sort((a,b)=>b.stamp-a.stamp)[0];
      if(!logo||!/^https:\/\//.test(logo.value))return;
      // Never duplicate the same image when MutationObserver fires.
      document.querySelectorAll<HTMLElement>('.mn .navrow a.brand,.nm-site a.nm-logo').forEach(link=>{
        link.classList.add('mn-cms-logo');
        let img=link.querySelector<HTMLImageElement>('img.mn-cms-logo-image');
        if(!img){img=document.createElement('img');img.className='mn-cms-logo-image';img.alt='MONGOL NAMSHIN logo';img.style.cssText='width:36px;height:36px;object-fit:contain;border-radius:50%;flex-shrink:0;';link.insertBefore(img,link.firstChild);}
        if(img.getAttribute('src')!==logo.value)img.setAttribute('src',logo.value);
      });
      if(!document.getElementById('mn-cms-logo-style')){
        const sheet=document.createElement('style');sheet.id='mn-cms-logo-style';
        sheet.textContent='.mn .navrow a.brand.mn-cms-logo::before{display:none!important}';document.head.appendChild(sheet);
      }
    };
    // MN_REACT_HYDRATED_GATE_V1
    function apply():void {
      if (document.documentElement.dataset.mnReactReady !== location.pathname) return;
      if(dead||busy||!currentRecords.length&&!sharedRecords.length)return;
      const area=root();busy=true;
      observer?.disconnect(); // Do not observe DOM mutations performed by this renderer.
      try {
        const local=useLatest(currentRecords);
        const shared=useLatest(sharedRecords);
        const lookup=(kind:Kind,source:string,el:Element):Entry|undefined=>{
          const key=`${kind}:${source}`;
          if(isShared(el)){
            // Shared site chrome: latest saved edit from any page, not old JSX.
            const one=local.get(key),two=shared.get(key);
            if(!one)return two;
            if(!two)return one;
            return one.stamp>=two.stamp?one:two;
          }
          return local.get(key);
        };
        // Format data must not leak from /about to /services, etc.
        // Only header/footer may reuse a format saved on another route.
        const localFormats=new Map<string,Entry>();
        const globalFormats=new Map<string,Entry>();
        for(const r of [...currentRecords].sort((a,b)=>a.stamp-b.stamp)){
          if(r.kind==='format'&&r.source.startsWith(STYLE))localFormats.set(norm(r.source.slice(STYLE.length)),r);
        }
        for(const r of [...sharedRecords,...currentRecords].sort((a,b)=>a.stamp-b.stamp)){
          if(r.kind==='format'&&r.source.startsWith(STYLE)){
            const key=norm(r.source.slice(STYLE.length));
            const prior=globalFormats.get(key);
            if(!prior||r.stamp>=prior.stamp)globalFormats.set(key,r);
          }
        }
        // CTA section is a structural element: hide the entire section, not a text node.
        // Older saved heading-only hide records also hide the whole CTA, preventing empty boxes.
        const ctaRecord=local.get(`text:${CTA_SOURCE}`);
        area.querySelectorAll<HTMLElement>('.nm-cta').forEach(cta=>{
          const section=cta.closest<HTMLElement>('section.nm-section')||cta;
          const legacyHidden=[...local.values()].some(r=>r.kind==='text'&&r.value===HIDDEN&&
            ((r.source.includes('Танд тохирсон аялал төлөвлөе')&&location.pathname==='/tours')||
             (r.source.includes('Үйлчилгээний талаар лавлах')&&location.pathname==='/services')));
          const explicitlyHidden=ctaRecord?.value===HIDDEN||ctaRecord?.value===CTA_REMOVED;
          const visible=ctaRecord?.value===CTA_VISIBLE;
          if(explicitlyHidden||(!visible&&legacyHidden)){
            if(!touchedStyles.has(section))touchedStyles.set(section,section.getAttribute('style')||'');
            section.style.display='none';
          }
        });
        const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);
        const nodes:Text[]=[];let n:Node|null;
        while((n=walker.nextNode()))nodes.push(n as Text);
        for(const node of nodes){
          const parent=node.parentElement;
          if(!parent||parent.closest('script,style,noscript,textarea,input,select,[data-cms-ignore],.mn-cms-unmanaged,[data-mn-cms-rendered]'))continue;
          const actual=node.data;
          const remembered=sourceNodes.get(node);
          const original=remembered&&actual===remembered.applied?remembered.original:actual;
          if(!norm(original))continue;
          const slot=parent.closest('[data-mn-cms-key]')?.getAttribute('data-mn-cms-key') || '';
          const keyed=slot?lookup('text',slot,parent):undefined;
          const matched=keyed||lookup('text',original,parent);
          const fmt=(slot?lookup('format',STYLE+slot,parent):undefined)||lookup('format',STYLE+original,parent);
          if(!matched&&!fmt)continue;
          const current=matched?.value??original;
          if(remembered&&remembered.applied===current&&current===actual&&!fmt)continue;
          // Hide only selected copy. Never hide an entire heading/card/nav/footer container.
          if(current===HIDDEN){
            // Keep navigation and footer headings unless their keyed record hides them.
            if(parent.closest('header,nav,.nm-nav,.navrow,[role="navigation"]'))continue;
            if(!keyed&&parent.matches('.nm-footer-contact > strong,.footer-contact > strong'))continue;
            const wrapper=document.createElement('span');wrapper.dataset.mnCmsRendered='1';wrapper.dataset.mnCmsOriginal=original;wrapper.dataset.mnCmsSource=original;wrapper.dataset.mnCmsValue=current;wrapper.hidden=true;
            node.replaceWith(wrapper);touchedWrappers.add(wrapper);continue;
          }
          const availableFormats=isShared(parent)?globalFormats:localFormats;
          const styleSource=slot&&availableFormats.has(norm(slot))?slot:original;
          const style=styleFor(styleSource,availableFormats);
          const hasStyle=Object.keys(style).length>0;
          const rich=current.startsWith(RICH);
          const legacy=/\*\*|__|\[[^\]]+\]\(https:\/\/|^\s*[-*] /m.test(current);
          const markup=rich||legacy||current.includes('\n')||/<br\s*\/?\s*>/i.test(current);
          if(!markup&&!hasStyle){
            if(node.data!==current){node.data=current;sourceNodes.set(node,{original,applied:current});touchedTexts.add(node);}
            continue;
          }
          const wrapper=document.createElement('span');wrapper.dataset.mnCmsRendered='1';wrapper.dataset.mnCmsOriginal=original;
          wrapper.dataset.mnCmsSource=original;wrapper.dataset.mnCmsValue=current;
          wrapper.style.whiteSpace='pre-wrap';
          for(const [k,v] of Object.entries(style))wrapper.style.setProperty(k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),v);
          wrapper.appendChild(rich?safeMarkup(current.slice(RICH.length)):legacy?safeMarkdown(current):plainContent(current));
          node.replaceWith(wrapper);touchedWrappers.add(wrapper);
        }
        area.querySelectorAll<HTMLImageElement>('img:not([data-mn-cms-logo="1"])').forEach(img=>{
          if(img.classList.contains('mn-cms-logo-image'))return;
          const original=touchedImages.get(img)?.original||img.getAttribute('src')||'';
          let source=original;
          // Next/Image may wrap /director.jpg in /_next/image?url=%2Fdirector.jpg.
          try{const u=new URL(original,location.origin);if(u.pathname==='/_next/image')source=u.searchParams.get('url')||original;}catch{}
          const rec=lookup('image',source,img)||lookup('image',original,img);
          if(!rec)return;
          if(rec.value===HIDDEN){if(!touchedStyles.has(img))touchedStyles.set(img,img.getAttribute('style')||'');img.style.display='none';return;}
          if(img.getAttribute('src')!==rec.value){
            const previous=touchedImages.get(img);
            touchedImages.set(img,{original,applied:rec.value,srcSet:previous?.srcSet??img.getAttribute('srcset')});
            img.removeAttribute('srcset'); // Otherwise Next/Image can keep showing the old source.
            img.setAttribute('src',rec.value);
          }
        });
        area.querySelectorAll<HTMLElement>('[style*="background-image"]').forEach(el=>{
          const original=touchedBackgrounds.get(el)?.original||el.style.backgroundImage;
          const candidates=(isShared(el)?[...local.values(),...shared.values()]:[...local.values()]).filter(r=>r.kind==='image'&&r.source!==LOGO&&original.includes(r.source));
          const matched=candidates.map(r=>lookup('image',r.source,el)).find((r):r is Entry=>Boolean(r&&r.source&&original.includes(r.source)));
          if(!matched)return;
          if(matched.value===HIDDEN){if(!touchedStyles.has(el))touchedStyles.set(el,el.getAttribute('style')||'');el.style.display='none';return;}
          const updated=original.replace(matched.source,matched.value);
          if(el.style.backgroundImage!==updated){touchedBackgrounds.set(el,{original,applied:updated});el.style.backgroundImage=updated;}
        });
        specialLogo();
      }finally{
        busy=false;
        if(!dead)observer?.observe(document.body,{childList:true,characterData:true,subtree:true});
      }
    }
    async function readAll(l:string):Promise<Entry[]> {
      const cached=pageCache.get(l);
      if(cached)return cached;
      const ongoing=pending.get(l);
      if(ongoing)return ongoing;
      const work=(async()=>{
        const response=await fetch(`/api/cms?${new URLSearchParams({route:'all',lang:l})}`,{cache:'no-store'});
        if(!response.ok)throw new Error(`CMS HTTP ${response.status}`);
        const data=await response.json();
        if(!data.ok||!Array.isArray(data.records))throw new Error('CMS returned no records');
        const items=(data.records as RecordItem[]).filter(r=>typeof r.route==='string'&&ROUTES.includes(r.route)&&typeof r.source==='string'&&typeof r.value==='string'&&['text','image','format'].includes(r.kind))
          .map((r,i)=>({...r,route:r.route as string,stamp:r.updated_at?Date.parse(r.updated_at)||i:i}));
        pageCache.set(l,items);
        return items;
      })();
      pending.set(l,work);
      try{return await work;}finally{pending.delete(l);}
    }
    async function refresh(force=false):Promise<void> {
      const route=path(),language=lang(),key=`${route}|${language}`;
      if(!force&&key===currentKey)return;
      const request=++loadingSeq;currentKey=key;
      // Restore only the previous CMS overlay when route/language changes.
      restore();currentRecords=[];sharedRecords=[];
      try {
        if(force)pageCache.delete(language);
        const all=await readAll(language);
        if(dead||request!==loadingSeq||currentKey!==`${path()}|${lang()}`)return;
        currentRecords=all.filter(r=>r.route===route);
        sharedRecords=all.filter(r=>r.route!==route);
        // Keep the legacy global logo override saved under the MN homepage.
        if(!all.some(r=>r.kind==='image'&&r.source===LOGO)&&language!=='mn'){
          try{sharedRecords.push(...(await readAll('mn')).filter(r=>r.kind==='image'&&r.source===LOGO));}catch{}
        }
        apply();
      }catch{ /* On API error, keep original page; do not erase saved database records. */ }
    }
    // Apply preloaded edits synchronously during hydration, before the first React paint.
    // No browser-side CMS network round-trip is required on the initial load.
    const onReactReady = () => {
      apply();
      document.documentElement.removeAttribute('data-mn-cms-pending');
    };
    window.addEventListener('mn:react-ready', onReactReady);
    const initialLanguage = lang();
    const initialRows = pageCache.get(initialLanguage);
    if (initialRows) {
      currentKey = `${path()}|${initialLanguage}`;
      currentRecords = initialRows.filter(r => r.route === path());
      sharedRecords = initialRows.filter(r => r.route !== path());
      if (!initialRows.some(r => r.kind === 'image' && r.source === LOGO) && initialLanguage !== 'mn') {
        sharedRecords.push(...(pageCache.get('mn') || []).filter(r => r.kind === 'image' && r.source === LOGO));
      }
      apply();
      if (document.documentElement.dataset.mnReactReady === location.pathname) document.documentElement.removeAttribute('data-mn-cms-pending');
    } else {
      void refresh().finally(() => document.documentElement.removeAttribute('data-mn-cms-pending'));
    }
    let frame=0;
    observer=new MutationObserver(()=>{
      if(dead||busy)return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        if(`${path()}|${lang()}`!==currentKey)void refresh();else apply();
      });
    });
    observer.observe(document.body,{childList:true,characterData:true,subtree:true});
    // Only detect route/language changes; do not re-fetch six pages every minute.
    const timer=window.setInterval(()=>{
      if(`${path()}|${lang()}`!==currentKey)void refresh();
    },1500);
    return ()=>{window.removeEventListener('mn:react-ready',onReactReady);dead=true;window.clearInterval(timer);cancelAnimationFrame(frame);observer?.disconnect();restore();};
  },[]);
  return null;
}
