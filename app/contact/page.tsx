"use client";
import { CmsTree } from "../../components/MnCmsRender"; // MN_CMS_DECLARATIVE_V1
import { SectionHead } from "../../components/mn-ui";

import {Shell,SubHero,useLang,pick} from "../../components/site";
import {useSiteSettings} from "../../components/MnDesignStyle";
import {telHref} from "../../lib/cms-shared";
import {MailIcon,PhoneIcon,PinIcon} from "../../components/site-icons";
import {CmsSavedAddress} from "../../components/CmsSavedFields";
// The office as Google lists it ("Mongol namshin llc", Khan-Uul, Ulaanbaatar).
const MAP_QUERY="Mongol namshin llc, Ulaanbaatar";
const MAP_LINK=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;
const MAP_EMBED=`https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=16&output=embed`;
export default function Contact(){const[lang,setLang]=useLang();const site=useSiteSettings();const EMAIL=site.email,PHONE=site.phone;
 return <CmsTree route="/contact" lang={lang}><Shell lang={lang} setLang={setLang} active={4}>
 <SubHero section="contact.hero" label="CONTACT US" title={pick(lang,"Холбоо барих","Contact us","문의하기")} description={pick(lang,"Аялал, бизнес, үйлчилгээний талаар бидэнтэй холбогдоорой.","Get in touch about travel, business and services.","관광 및 비즈니스 서비스 문의를 환영합니다.")} photo="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2200&q=85"/>
 <main className="mnp">
 <section className="mnp-section" data-mn-section="contact.details"><div className="mnp-wrap">
  {/* MN_CONTACT_BAR_MAP_V1: one contact bar (phone, e-mail, Facebook, inquiry) and the office on Google Maps */}
  <div className="mnp-cbar">
   <div className="mnp-cbar-text">
    <p className="mnp-eyebrow" data-mn-cms-key="contact.details.eyebrow">MONGOL NAMSHIN · CONTACT</p>
    <SectionHead titleKey="contact.details.title" title={pick(lang,"Хамтдаа илүү хол хүрнэ.","Let’s go further together.","함께 더 멀리 나아갑니다.")}/>
    <p className="mnp-cbar-lead">{pick(lang,"Асуулт, хүсэлтээ бидэнд илгээнэ үү.","Send us your questions and requests.","궁금한 점이나 요청 사항을 보내 주세요.")}</p>
   </div>
   <div className="mnp-cbar-actions">
    {PHONE&&<a className="mnp-chip" href={telHref(PHONE)} data-cms-ignore><PhoneIcon/>{PHONE}</a>}
    {EMAIL&&<a className="mnp-chip" href={`mailto:${EMAIL}`} data-cms-ignore><MailIcon/>{EMAIL}</a>}
    {site.facebook&&<a className="mnp-chip-round" href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"/></svg></a>}
    {site.instagram&&<a className="mnp-chip-round" href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor"/></svg></a>}
    {EMAIL&&<a className="mnp-btn mnp-cbar-btn" href={`mailto:${EMAIL}?subject=${encodeURIComponent("[Mongol Namshin] "+pick(lang,"Хүсэлт","Inquiry","문의"))}`} data-cms-ignore>{pick(lang,"Хүсэлт илгээх","Send an inquiry","문의 보내기")} <span aria-hidden="true">→</span></a>}
   </div>
  </div>

  <div className="mnp-location">
   <div className="mnp-location-card">
    <PinIcon className="nm-detail-icon"/>
    <b>{pick(lang,"БАЙРШИЛ","LOCATION","위치")}</b>
    <CmsSavedAddress lang={lang} fallback={pick(lang,"Улаанбаатар, Монгол","Ulaanbaatar, Mongolia","몽골 울란바토르")}/>
    <div className="mnp-hours"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><div><b data-mn-cms-key="contact.details.hoursLabel">{pick(lang,"ЦАГИЙН ХУВААРЬ","OPENING HOURS","영업 시간")}</b><span data-mn-cms-key="contact.details.hours">09:00 - 18:00</span></div></div>
    <a className="mnp-btn mnp-location-btn" href={MAP_LINK} target="_blank" rel="noopener noreferrer">{pick(lang,"Google Maps-ээр нээх","Open in Google Maps","Google 지도에서 열기")} <span aria-hidden="true">↗</span></a>
   </div>
   <a className="mnp-map" href={MAP_LINK} target="_blank" rel="noopener noreferrer" aria-label={pick(lang,"Google Maps дээр байршлыг нээх","Open the location in Google Maps","Google 지도에서 위치 열기")}>
    <iframe title={pick(lang,"Mongol Namshin байршил","Mongol Namshin location","Mongol Namshin 위치")} src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" tabIndex={-1}/>
    <span className="mnp-map-hint">{pick(lang,"Дарж Google Maps-ээр харах","Tap to view in Google Maps","눌러서 Google 지도에서 보기")} ↗</span>
   </a>
  </div>
 </div></section>
 </main>
 </Shell></CmsTree>}
