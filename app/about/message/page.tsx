"use client";
import "../about-clean.css";
import PageNav from "../../../components/PageNav";

import AboutSectionNav from "../../../components/AboutSectionNav";

import { CmsTree } from "../../../components/MnCmsRender";
import {Shell,SubHero,useLang,pick} from "../../../components/site";
import {CmsDirectorPortrait} from "../../../components/CmsSavedFields";
import {useLayoutOffset} from "../../../components/MnDesignStyle";
import type React from "react";

const greeting=[
"안녕하십니까",
"21세기에 이르러 빠르게 변화하는 라이프 스타일과 예측이 어려운 비즈니스 환경 및 4차 산업혁명이라는 거대한 도전을 눈 앞에 두고 있습니다. 무엇보다 창의적이고 혁신적인 능력이 요구되고 있으며 그 중심에는 사람이 있습니다.",
"몽골남신은세계를 호령했던 칭기스칸의 글로벌 도전정신을 바탕으로 세계로 나아가고자 합니다. 수준 높은 인적자원을 개발하고 관리하며, 관광 콘텐츠 및 서비스 개발로 삶의 질을 높이고, 한국과 몽골 나아가 세계 속의 비즈니스 네트워크를 구축하여 명실공히 글로벌 비즈니스 파트너로서의 역할을 담당하겠습니다.",
"많은 관심과 격려 부탁드립니다.","감사합니다."
];
export default function DirectorMessage(){const[lang,setLang]=useLang();const{x:sigX,y:sigY}=useLayoutOffset("director-signature");return <CmsTree route="/about" lang={lang}><Shell lang={lang} setLang={setLang} active={1}>
<SubHero section="message.hero" label="DIRECTOR’S MESSAGE" title={pick(lang,"Захирлын мэндчилгээ","Director’s message","대표 인사말")} description="MONGOL NAMSHIN · SINCE 2005"/>
 <PageNav lang={lang} /> {/* MN_ALL_PAGE_TABS_INTEGRATION_20261208 */}

<section className="nm-section nm-director-intro nm-director-greeting" data-mn-section="message.intro"><div className="nm-container nm-director-preview"><div><p className="nm-eyebrow">REPRESENTATIVE’S MESSAGE</p><h2>{pick(lang,"Хамтын ажиллагааны итгэлцэл","Building trust through cooperation","협력을 통한 신뢰")}</h2><div className="nm-director-sign-group" data-mn-layout="signature" style={sigX||sigY?{"--mn-sig-x":`${sigX}px`,"--mn-sig-y":`${sigY}px`} as React.CSSProperties:undefined}><p>{pick(lang,"Монгол Намшин ХХК · Захирлын мэндчилгээ","Mongol Namshin LLC · Director’s message","몽골남신 유한회사 · 대표 인사말")}</p><div className="nm-director-rule"/><span className="nm-director-role">MONGOL NAMSHIN</span></div></div><div className="nm-director-photo-wrap"><CmsDirectorPortrait lang={lang}/><span className="nm-director-photo-quote" aria-hidden="true">“</span></div></div></section>
<section className="nm-director-quote nm-director-quote-band" data-mn-section="message.quote"><div className="nm-container"><span aria-hidden="true">“</span><p>무엇보다 창의적이고 혁신적인 능력이 요구되고 있으며 그 중심에는 사람이 있습니다.</p></div></section>
<section className="nm-section nm-director-body nm-director-greeting-body" data-mn-section="message.body"><div className="nm-container"><div className="nm-director-text" lang="ko">{greeting.map((t,i)=><p key={i}>{t}</p>)}<div className="nm-director-signature">MONGOL NAMSHIN · 대표이사 박민규</div></div></div></section>
</Shell></CmsTree>}
