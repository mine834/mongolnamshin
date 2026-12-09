"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "./site";
import "./page-nav.css";

const labels = {
 mn: { about:["Компанийн танилцуулга","Захирлын мэндчилгээ","Түүхэн замнал"], business:["Аяллын хөтөлбөрүүд","Үйл ажиллагаа"], news:["Мэдээ, зарлал","Аяллын хөтөлбөр","Үйл ажиллагаа"], contact:["Холбоо барих","Аялал асуух"] },
 en: { about:["Company overview","Director's message","History"], business:["Tour programmes","Business areas"], news:["News & notices","Tour programmes","Business areas"], contact:["Contact","Tour enquiry"] },
 ko: { about:["회사 소개","대표 인사말","연혁"], business:["여행 프로그램","사업 분야"], news:["소식 및 공지","여행 상품","사업 분야"], contact:["문의하기","여행 문의"] },
} as const;
export default function PageNav({lang}:{lang:Lang}) {
 const path = usePathname() || "/";
 const family = (path.startsWith("/about") || path==="/history") ? "about" : (path==="/tours" || path==="/services") ? "business" : path.startsWith("/news") ? "news" : path==="/contact" ? "contact" : null;
 if (!family) return null;
 const t=labels[lang][family];
 const links = family==="about" ? ["/about","/about/message","/history"] : family==="business" ? ["/tours","/services"] : family==="contact" ? ["/contact","/tours"] : ["/news","/tours","/services"];
 return <nav className="mn-page-tabs" aria-label={lang==="mn"?"Хуудасны дэд цэс":lang==="en"?"Section navigation":"페이지 하위 메뉴"}>
  <div className="mn-page-tabs__inner">
   {links.map((url,i)=><Link key={url} href={url} className={path===url?"is-active":""}>{t[i]}</Link>)}
  </div>
 </nav>;
}
