"use client";
import PageNav from "../../../components/PageNav";

import { SectionHead } from "../../../components/mn-ui";

import { CmsTree } from "../../../components/MnCmsRender";
import {Shell,SubHero,useLang,pick} from "../../../components/site";
import {CmsDirectorPortrait} from "../../../components/CmsSavedFields";
import {useLayoutOffset} from "../../../components/MnDesignStyle";
import type React from "react";

// Original Korean text from the company profile (unchanged).
const greeting=[
"안녕하십니까",
"21세기에 이르러 빠르게 변화하는 라이프 스타일과 예측이 어려운 비즈니스 환경 및 4차 산업혁명이라는 거대한 도전을 눈 앞에 두고 있습니다. 무엇보다 창의적이고 혁신적인 능력이 요구되고 있으며 그 중심에는 사람이 있습니다.",
"몽골남신은세계를 호령했던 칭기스칸의 글로벌 도전정신을 바탕으로 세계로 나아가고자 합니다. 수준 높은 인적자원을 개발하고 관리하며, 관광 콘텐츠 및 서비스 개발로 삶의 질을 높이고, 한국과 몽골 나아가 세계 속의 비즈니스 네트워크를 구축하여 명실공히 글로벌 비즈니스 파트너로서의 역할을 담당하겠습니다.",
"많은 관심과 격려 부탁드립니다.","감사합니다."
];
// Faithful MN/EN translations of the Korean original, paragraph for paragraph.
const greetingMn=[
"Сайн байна уу?",
"XXI зуунд бид хурдацтай өөрчлөгдөж буй амьдралын хэв маяг, урьдчилан таамаглахад бэрх бизнесийн орчин, Дөрөвдүгээр аж үйлдвэрийн хувьсгал хэмээх асар том сорилтын өмнө тулгараад байна. Юуны өмнө бүтээлч, шинийг санаачлах чадвар шаардагдаж байгаа бөгөөд түүний төвд хүн байдаг.",
"Монгол Намшин нь дэлхийг захирч байсан Чингис хааны дэлхий дахинд тэмүүлсэн эрэлхэг сүнсийг үндэс болгон дэлхийн тавцанд гарахыг зорьж байна. Бид өндөр ур чадвартай хүний нөөцийг хөгжүүлж, удирдан зохион байгуулах, аялал жуулчлалын контент, үйлчилгээг хөгжүүлж амьдралын чанарыг дээшлүүлэх, Солонгос, Монгол, цаашлаад дэлхий дахины бизнесийн сүлжээг бий болгох замаар нэрээрээ ч, үйлсээрээ ч олон улсын бизнесийн түнш байх үүргээ биелүүлэх болно.",
"Та бүхнээс бидэнд анхаарал хандуулж, урам зориг өгөхийг хүсье.","Баярлалаа."
];
const greetingEn=[
"Greetings.",
"In the 21st century, we face rapidly changing lifestyles, a business environment that is hard to predict, and the enormous challenge of the Fourth Industrial Revolution. Above all, creative and innovative capabilities are in demand, and at the heart of them are people.",
"Mongol Namshin aims to go out into the world, building on the global pioneering spirit of Chinggis Khaan, who once commanded the world. By developing and managing highly skilled human resources, improving quality of life through tourism content and services, and building a business network between Korea and Mongolia and further across the world, we will fulfil our role as a true global business partner in both name and substance.",
"We kindly ask for your continued interest and encouragement.","Thank you."
];
export default function DirectorMessage(){const[lang,setLang]=useLang();const{x:sigX,y:sigY}=useLayoutOffset("director-signature");return <CmsTree route="/about" lang={lang}><Shell lang={lang} setLang={setLang} active={1}>
<SubHero section="message.hero" label="DIRECTOR’S MESSAGE" parent={{label:pick(lang,"Бидний тухай","About us","회사 소개"),href:"/about"}} title={pick(lang,"Захирлын мэндчилгээ","Director’s message","대표 인사말")} description="MONGOL NAMSHIN · SINCE 2005"/>
<PageNav lang={lang} />
<main className="mnp">
<section className="mnp-section" data-mn-section="message.intro"><div className="mnp-wrap mnp-split mnp-dir-intro">
 <div>
  <p className="mnp-eyebrow">REPRESENTATIVE’S MESSAGE</p>
  <SectionHead title={pick(lang,"Хамтын ажиллагааны итгэлцэл","Building trust through cooperation","협력을 통한 신뢰")}/>
  <div className="mnp-dir-sign" data-mn-layout="signature" style={sigX||sigY?{"--mn-sig-x":`${sigX}px`,"--mn-sig-y":`${sigY}px`} as React.CSSProperties:undefined}>
   <p>{pick(lang,"Монгол Намшин ХХК · Захирлын мэндчилгээ","Mongol Namshin LLC · Director’s message","몽골남신 유한회사 · 대표 인사말")}</p>
   <span>MONGOL NAMSHIN</span>
  </div>
 </div>
 <div className="mnp-dir-photo"><CmsDirectorPortrait lang={lang}/></div>
</div></section>
<section className="mnp-section is-soft is-tight" data-mn-section="message.quote"><div className="mnp-wrap"><blockquote className="mnp-quote"><span aria-hidden="true">“</span><p data-mn-cms-key="무엇보다 창의적이고 혁신적인 능력이 요구되고 있으며 그 중심에는 사람이 있습니다.">{pick(lang,"Юуны өмнө бүтээлч, шинийг санаачлах чадвар шаардагдаж байгаа бөгөөд түүний төвд хүн байдаг.","Above all, creative and innovative capabilities are in demand, and at the heart of them are people.","무엇보다 창의적이고 혁신적인 능력이 요구되고 있으며 그 중심에는 사람이 있습니다.")}</p></blockquote></div></section>
<section className="mnp-section" data-mn-section="message.body"><div className="mnp-wrap"><div className="mnp-letter" lang={lang}>{pick(lang,greetingMn,greetingEn,greeting).map((t,i)=><p key={i} data-mn-cms-key={`message.greeting.${i+1}`}>{t}</p>)}<div className="mnp-signature" data-mn-cms-key="message.signature">{pick(lang,"MONGOL NAMSHIN · Захирал Пак Мингю","MONGOL NAMSHIN · Representative Director Park Min-gyu","MONGOL NAMSHIN · 대표이사 박민규")}</div></div></div></section>
</main>
</Shell></CmsTree>}
