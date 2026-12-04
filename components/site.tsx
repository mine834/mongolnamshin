"use client";
import { useEffect, useState, type ReactNode } from "react";
import "./site.css";
import {CmsSavedAddress} from "./CmsSavedFields";
import {MailIcon,PhoneIcon,PinIcon} from "./site-icons";
export type Lang = "mn" | "en" | "ko";
export const NAV: Record<Lang,string[]> = {
 mn:["Аяллууд","Бидний тухай","Үйлчилгээ","Түүх","Холбоо барих"],
 en:["Tours","About us","Services","History","Contact"],
 ko:["여행 상품","회사 소개","사업 분야","연혁","문의"],
};
const paths=["/tours","/about","/services","/history","/contact"];
export function useLang():[Lang,(x:Lang)=>void] {
 const [lang,setLang]=useState<Lang>("mn");
 useEffect(()=>{try{const l=localStorage.getItem("mn-lang");if(l==="mn"||l==="en"||l==="ko")setLang(l);}catch{}},[]);
 const change=(l:Lang)=>{setLang(l);try{localStorage.setItem("mn-lang",l)}catch{}};
 return [lang,change];
}
export const pick=<T,>(lang:Lang, mn:T,en:T,ko:T):T=>({mn,en,ko}[lang]);
export const EMAIL="namshinmgl@gmail.com";
export const PHONE="+976 9462-0000";
export function Shell({lang,setLang,active,children}:{lang:Lang,setLang:(x:Lang)=>void,active:number,children:ReactNode}) {
 const [mobile,setMobile]=useState(false);
 return <div className="nm-site" lang={lang}>
  <header className="nm-nav"><div className="nm-container nm-nav-inner"><a href="/" className="nm-logo">MONGOL NAMSHIN <small>SINCE 2005</small></a>
    <nav data-cms-ignore className={mobile?"nm-menu open":"nm-menu"} aria-label="Main navigation">
      <a href="/" onClick={()=>setMobile(false)}>{pick(lang,"Нүүр","Home","홈")}</a>
      <a href="/tours" className={active===0?"active":""} onClick={()=>setMobile(false)}>{NAV[lang][0]}</a>
      <details className="nm-about-dropdown">
        <summary className={active===1||active===3?"active":""}>{NAV[lang][1]} <span aria-hidden="true">⌄</span></summary>
        <div className="nm-about-submenu">
          <a href="/about" className={active===1?"active":""} onClick={()=>setMobile(false)}>{NAV[lang][1]}</a>
          <a href="/history" className={active===3?"active":""} onClick={()=>setMobile(false)}>{NAV[lang][3]}</a>
        </div>
      </details>
      <a href="/services" className={active===2?"active":""} onClick={()=>setMobile(false)}>{NAV[lang][2]}</a>
      <a href="/contact" className={active===4?"active":""} onClick={()=>setMobile(false)}>{NAV[lang][4]}</a>
    </nav>
    <div className="nm-nav-right"><div className="nm-lang" aria-label="Language">{(["mn","en","ko"] as Lang[]).map(l=><button key={l} type="button" aria-pressed={l===lang} className={l===lang?"selected":""} onClick={()=>setLang(l)}>{l.toUpperCase()}</button>)}</div><button type="button" className="nm-mobile-button" onClick={()=>setMobile(!mobile)} aria-label="Toggle navigation">{mobile?"×":"☰"}</button></div>
  </div></header>
  {children}
  <footer className="nm-footer"><div className="nm-container"><div className="nm-footer-main"><div><a href="/" className="nm-footer-logo">MONGOL NAMSHIN</a><p data-mn-cms-key="shared.footer.intro" data-mn-cms-shared="1">{pick(lang,"2005 оноос · Монгол–Солонгосын аялал, бизнес, үйлчилгээний хамтын ажиллагаа.","Since 2005 · Mongolia–Korea tourism, business and services.","2005년부터 · 몽골과 한국을 잇는 관광·비즈니스·서비스.")}</p></div><div className="nm-footer-pages"><strong>{pick(lang,"Хуудас","Pages","페이지")}</strong>{NAV[lang].map((n,i)=><a key={i} href={paths[i]}>{n}</a>)}</div><div className="nm-footer-contact"><strong data-mn-cms-key="shared.footer.contactTitle" data-mn-cms-shared="1">{NAV[lang][4]}</strong><a href={`mailto:${EMAIL}`}><MailIcon className="nm-shared-icon"/>{EMAIL}</a><a href="tel:+97694620000"><PhoneIcon className="nm-shared-icon"/>{PHONE}</a><span><PinIcon className="nm-shared-icon"/><CmsSavedAddress lang={lang} fallback={pick(lang,"Улаанбаатар, Монгол","Ulaanbaatar, Mongolia","몽골 울란바토르")}/></span></div></div><div className="nm-footer-bottom"><span>© 2026 MONGOL NAMSHIN</span><div className="nm-footer-social" aria-label="Social media"><a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a><a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M13.8 21v-8.1h2.7l.4-3.2h-3.1V7.65c0-.93.26-1.56 1.6-1.56h1.69V3.23A22 22 0 0 0 14.62 3C12.19 3 10.52 4.48 10.52 7.2v2.5H7.8v3.2h2.72V21z"/></svg></a></div></div></div></footer>
 </div>
}
export function SubHero({label,title,description,photo}:{label:string,title:string,description:string,photo?:string}) {return <section className="nm-subhero" style={photo?{backgroundImage:`linear-gradient(90deg,rgba(3,22,40,.92),rgba(7,31,51,.65) 45%,rgba(8,31,53,.06)),url('${photo}')`}:undefined}><div className="nm-container nm-subhero-inner"><div className="nm-overline">{label}</div><h1>{title}</h1><p>{description}</p></div></section>}
