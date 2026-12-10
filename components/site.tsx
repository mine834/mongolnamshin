"use client";
import { useSiteLanguage } from "./SiteLanguage";
import MnUnifiedFooter from "./MnUnifiedFooter";
import MnFooterQuickLinks from "./MnFooterQuickLinks";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import MnUnifiedHeader from "./MnUnifiedHeader";
import Link from "next/link"; // MN_ABOUT_STABLE_NAV_V1
import "./site.css";
import { CmsSubtree, CmsTree } from "./MnCmsRender"; // MN_CMS_DECLARATIVE_V1
import { usePathname } from "next/navigation";
import { recordRouteFor } from "../lib/cms-shared";
import {CmsSavedAddress} from "./CmsSavedFields";
import { useLayoutOffset } from "./MnDesignStyle";
import {MailIcon,PhoneIcon,PinIcon} from "./site-icons";
export type Lang = "mn" | "en" | "ko";
export const NAV: Record<Lang,string[]> = {
 mn:["Аяллууд","Бидний тухай","Үйлчилгээ","Түүх","Холбоо барих"],
 en:["Tours","About us","Services","History","Contact"],
 ko:["여행 상품","회사 소개","사업 분야","연혁","문의"],
};
const paths=["/tours","/about","/services","/history","/contact"];
export function useLang(): [
  Lang,
  (x: Lang) => void
] {
  const [lang, change] = useSiteLanguage();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return [lang, change];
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
 const pathname = usePathname() || "/";
 // Records route: the page's own route (news → /news, director message → /about).
 const route = active >= 0 ? (["/tours","/about","/services","/history","/contact"][active] || "/") : recordRouteFor(pathname);
 return <CmsTree route={route} lang={lang}><div className="nm-site" lang={lang}>
  <MnUnifiedHeader lang={lang} setLang={setLang} /> {/* MN_SHARED_HEADER_COMPONENT_20261208 */}
  {children}
  <MnUnifiedFooter lang={lang} /> {/* MN_UNIFIED_FOOTER_REPLACE_V1 */}
 </div></CmsTree>
}
export function SubHero({label,title,description,photo,section="hero"}:{label:string,title:string,description:string,photo?:string,section?:string}) {const crumbX=useLayoutOffset("breadcrumb").x;return <CmsSubtree><section data-mn-section={section} className="nm-subhero" style={photo?{backgroundImage:`linear-gradient(90deg,rgba(3,22,40,.92),rgba(7,31,51,.65) 45%,rgba(8,31,53,.06)),url('${photo}')`}:undefined}><div className="nm-container nm-subhero-inner"><div className="nm-breadcrumb" data-mn-layout="breadcrumb" data-cms-ignore="1" style={crumbX?{"--mn-crumb-x":`${crumbX}px`} as CSSProperties:undefined}><Link href="/">MONGOL NAMSHIN</Link><span aria-hidden="true">›</span><span>{title}</span></div><div className="nm-overline" data-mn-cms-key={`${section}.label`} data-cms-ignore>{label}</div><h1 data-mn-cms-key={`${section}.title`} data-cms-ignore>{title}</h1><p data-mn-cms-key={`${section}.description`} data-cms-ignore>{description}</p></div></section></CmsSubtree>}
