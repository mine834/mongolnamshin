"use client";
import Link from "next/link";
import type { Lang } from "./site";
import "./about-section-nav.css";

const items = [
  {href:"/about", text:{mn:"Компанийн танилцуулга",en:"Company overview",ko:"회사 소개·CI"}},
  {href:"/about/message",text:{mn:"Захирлын мэндчилгээ",en:"Director’s message",ko:"대표 인사말"}},
  {href:"/history",text:{mn:"Түүхэн замнал",en:"History",ko:"연혁"}},
];
export default function AboutSectionNav({lang, current}:{lang:Lang; current:"/about"|"/about/message"|"/history"}) {
  return <nav className="mn-about-strip" aria-label={lang==="ko"?"회사 소개 하위 메뉴":lang==="en"?"About navigation":"Бидний тухай дэд цэс"}>
    <div className="mn-about-strip__inner">
      {items.map(item=><Link key={item.href} href={item.href} aria-current={current===item.href?"page":undefined} className={current===item.href?"mn-about-strip__link is-current":"mn-about-strip__link"}>{item.text[lang]}</Link>)}
    </div>
  </nav>;
}
