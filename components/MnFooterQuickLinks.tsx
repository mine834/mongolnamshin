"use client";
import Link from "next/link";
// MN_FOOTER_CLEAN_V2
const items = {
  mn: [{href:"/",label:"Нүүр"},{href:"/about",label:"Бидний тухай"},{href:"/services",label:"Хөтөлбөр, үйлчилгээ"},{href:"/news",label:"Мэдээ"}],
  en: [{href:"/",label:"Home"},{href:"/about",label:"About"},{href:"/services",label:"Programs & Services"},{href:"/news",label:"News"}],
  ko: [{href:"/",label:"홈"},{href:"/about",label:"회사 소개"},{href:"/services",label:"프로그램·사업"},{href:"/news",label:"소식"}],
} as const;
export default function MnFooterQuickLinks({lang}:{lang:"mn"|"en"|"ko"}) {
  return <nav className="mn-footer-quicklinks" aria-label="Footer navigation"><div className="mn-footer-quicklinks__inner">
    {items[lang].map((item,index)=><span key={item.href} className="mn-footer-quicklinks__item">{index>0&&<span className="mn-footer-quicklinks__sep" aria-hidden="true">|</span>}<Link href={item.href}>{item.label}</Link></span>)}
  </div></nav>;
}
