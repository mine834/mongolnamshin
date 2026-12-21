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
 <section className="mnp-section" data-mn-section="contact.details"><div className="mnp-wrap mnp-contact">
  {/* MN_CONTACT_MAP_V2: the original contact list (phone, e-mail, location, hours); the Google map replaces the form */}
  <div>
   <p className="mnp-eyebrow" data-mn-cms-key="contact.details.eyebrow">MONGOL NAMSHIN · CONTACT</p>
   <SectionHead titleKey="contact.details.title" title={pick(lang,"Хамтдаа илүү хол хүрнэ.","Let’s go further together.","함께 더 멀리 나아갑니다.")}/>
   <div className="mnp-contact-list">
    <div className="mnp-contact-item"><PhoneIcon className="nm-detail-icon"/><div><b>{pick(lang,"УТАС","PHONE","전화")}</b><a href={telHref(PHONE)} data-cms-ignore>{PHONE}</a></div></div>
    <div className="mnp-contact-item"><MailIcon className="nm-detail-icon"/><div><b>{pick(lang,"ИМЭЙЛ","EMAIL","이메일")}</b><a href={`mailto:${EMAIL}`} data-cms-ignore>{EMAIL}</a></div></div>
    <div className="mnp-contact-item"><PinIcon className="nm-detail-icon"/><div><b>{pick(lang,"БАЙРШИЛ","LOCATION","위치")}</b><CmsSavedAddress lang={lang} fallback={pick(lang,"Улаанбаатар, Монгол","Ulaanbaatar, Mongolia","몽골 울란바토르")}/></div></div>
    <div className="mnp-contact-item"><svg className="nm-detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><div><b data-mn-cms-key="contact.details.hoursLabel">{pick(lang,"ЦАГИЙН ХУВААРЬ","OPENING HOURS","영업 시간")}</b><span data-mn-cms-key="contact.details.hours">09:00 - 18:00</span></div></div>
   </div>
  </div>
  <a className="mnp-map" href={MAP_LINK} target="_blank" rel="noopener noreferrer" aria-label={pick(lang,"Google Maps дээр байршлыг нээх","Open the location in Google Maps","Google 지도에서 위치 열기")}>
   <iframe title={pick(lang,"Mongol Namshin байршил","Mongol Namshin location","Mongol Namshin 위치")} src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" tabIndex={-1}/>
   <span className="mnp-map-hint">{pick(lang,"Google Maps-ээр нээх","Open in Google Maps","Google 지도에서 열기")} ↗</span>
  </a>
 </div></section>
 </main>
 </Shell></CmsTree>}
