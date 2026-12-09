"use client";
import MnUnifiedFooter from "./MnUnifiedFooter";
import MnFooterQuickLinks from "./MnFooterQuickLinks";
import { useEffect, useState, type ReactNode } from "react";
import MnUnifiedHeader from "./MnUnifiedHeader";
import Link from "next/link"; // MN_ABOUT_STABLE_NAV_V1
import "./site.css";
import { CmsTree } from "./MnCmsRender"; // MN_CMS_DECLARATIVE_V1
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
 useEffect(()=>{
   document.documentElement.lang = lang;
   if (document.documentElement.dataset.mnLangPending === lang) {
     delete document.documentElement.dataset.mnLangPending;
   }
 },[lang]);
 return [lang,change];
}
export const pick=<T,>(lang:Lang, mn:T,en:T,ko:T):T=>({mn,en,ko}[lang]);
export const EMAIL="namshinmgl@gmail.com";
export const PHONE="+976 9462-0000";
export function Shell({lang,setLang,active,children}:{lang:Lang,setLang:(x:Lang)=>void,active:number,children:ReactNode}) {
   const [mobile,setMobile]=useState(false);
   // MN_REACT_HYDRATED_GATE_V1: Signal that the inner page has hydrated.
   useEffect(()=>{
     document.documentElement.dataset.mnReactReady=location.pathname;
     window.dispatchEvent(new Event('mn:react-ready'));
     return ()=>{delete document.documentElement.dataset.mnReactReady;};
   },[]);
 return <CmsTree route={(["/tours","/about","/services","/history","/contact"][active] || "/")} lang={lang}><div className="nm-site" lang={lang}>
  <MnUnifiedHeader lang={lang} setLang={setLang} /> {/* MN_SHARED_HEADER_COMPONENT_20261208 */}
  {children}
  <MnUnifiedFooter lang={lang} /> {/* MN_UNIFIED_FOOTER_REPLACE_V1 */}
 </div></CmsTree>
}
export function SubHero({label,title,description,photo}:{label:string,title:string,description:string,photo?:string}) {return <section className="nm-subhero" style={photo?{backgroundImage:`linear-gradient(90deg,rgba(3,22,40,.92),rgba(7,31,51,.65) 45%,rgba(8,31,53,.06)),url('${photo}')`}:undefined}><div className="nm-container nm-subhero-inner"><div className="nm-breadcrumb"><Link href="/">MONGOL NAMSHIN</Link><span aria-hidden="true">›</span><span>{title}</span></div><div className="nm-overline">{label}</div><h1>{title}</h1><p>{description}</p></div></section>}
