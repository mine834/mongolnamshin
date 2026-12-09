"use client";
import {useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {CmsTree, useCmsData} from "./MnCmsRender";
import {LOGO_TEXT, recordRouteFor} from "../lib/cms-shared";
import "./mn-unified-header.css";

type Lang = "mn" | "en" | "ko";
type Labels = {home:string; about:string; company:string; director:string; history:string; programmes:string; tours:string; services:string; news:string; contact:string};
const labels:Record<Lang,Labels>={
 mn:{home:"Нүүр",about:"Бидний тухай",company:"Компанийн танилцуулга",director:"Захирлын мэндчилгээ",history:"Түүхэн замнал",programmes:"Хөтөлбөр, үйлчилгээ",tours:"Аяллын хөтөлбөр",services:"Үйл ажиллагаа",news:"Мэдээ",contact:"Холбоо барих"},
 en:{home:"Home",about:"About us",company:"Company overview",director:"Director's message",history:"History",programmes:"Programmes & services",tours:"Tours",services:"Business areas",news:"News",contact:"Contact"},
 ko:{home:"홈",about:"회사 소개",company:"회사 소개",director:"대표 인사말",history:"연혁",programmes:"프로그램·서비스",tours:"여행 상품",services:"사업 분야",news:"소식",contact:"문의"}
};
export default function MnUnifiedHeader({lang,setLang}:{lang:Lang;setLang:(lang:Lang)=>void}){
 const [mobile,setMobile]=useState(false);
 const pathname=usePathname() || "/";
 const t=labels[lang];
 const about=pathname.startsWith("/about")||pathname==="/history";
 const services=pathname==="/services"||pathname.startsWith("/tours");
 const close=()=>setMobile(false);
 // Brand name (Website Settings). The span is required by the brand CSS that draws the logo icon in every language.
 const cms=useCmsData();
 const brand=(cms.mn||[]).filter(r=>r.kind==="text"&&r.source===LOGO_TEXT&&r.value.trim()).sort((a,b)=>(b.updated_at||"").localeCompare(a.updated_at||""))[0]?.value||"MONGOL NAMSHIN";
 return <CmsTree route={recordRouteFor(pathname)} lang={lang}><header className="mn-unified-header nm-nav" data-mn-cms-shared="1" data-mn-section="site.header">
  <div className="mn-unified-header-inner">
   <Link className="mn-unified-logo nm-logo" href="/" onClick={close}><span data-cms-ignore>{brand}</span><small data-mn-cms-key="nav.logo.tagline">SINCE 2005</small></Link>
   <nav className={`mn-unified-menu${mobile?" is-open":""}`} aria-label="Main navigation" data-cms-ignore>
    <Link href="/" className={pathname==="/"?"is-current":""} onClick={close} data-mn-cms-key="nav.home">{t.home}</Link>
    <div className={`mn-unified-group${about?" is-current":""}`}>
     <Link href="/about" onClick={close} data-mn-cms-key="nav.about">{t.about} <span aria-hidden="true">⌄</span></Link>
     <div className="mn-unified-dropdown">
      <Link href="/about" onClick={close} data-mn-cms-key="nav.company">{t.company}</Link>
      <Link href="/about/message" onClick={close} data-mn-cms-key="nav.director">{t.director}</Link>
      <Link href="/history" onClick={close} data-mn-cms-key="nav.history">{t.history}</Link>
     </div>
    </div>
    <div className={`mn-unified-group${services?" is-current":""}`}>
     <Link href="/services" onClick={close} data-mn-cms-key="nav.programmes">{t.programmes} <span aria-hidden="true">⌄</span></Link>
     <div className="mn-unified-dropdown">
      <Link href="/services" onClick={close} data-mn-cms-key="nav.services">{t.services}</Link>
      <Link href="/tours" onClick={close} data-mn-cms-key="nav.tours">{t.tours}</Link>
     </div>
    </div>
    <Link href="/news" className={pathname.startsWith("/news")?"is-current":""} onClick={close} data-mn-cms-key="nav.news">{t.news}</Link>
    <Link href="/contact" className={pathname==="/contact"?"is-current":""} onClick={close} data-mn-cms-key="nav.contact">{t.contact}</Link>
   </nav>
   <div className="mn-unified-tools"><div className="mn-unified-languages" aria-label="Language">
    {(["mn","en","ko"] as Lang[]).map(l=><button key={l} type="button" className={lang===l?"selected":""} aria-pressed={lang===l} onClick={()=>{setLang(l);try{localStorage.setItem("mn-lang",l)}catch{}}}>{l.toUpperCase()}</button>)}
   </div><button type="button" className="mn-unified-mobile-button" aria-label="Toggle navigation" aria-expanded={mobile} onClick={()=>setMobile(x=>!x)}>{mobile?"×":"☰"}</button></div>
  </div>
 </header></CmsTree>
}
