"use client";
import { CmsTree } from "../../components/MnCmsRender"; // MN_CMS_DECLARATIVE_V1
import { useState } from "react";
import PageNav from "../../components/PageNav";

import {Shell,SubHero,useLang,pick} from "../../components/site";
import {useSiteSettings} from "../../components/MnDesignStyle";
import {telHref} from "../../lib/cms-shared";
import {MailIcon,PhoneIcon,PinIcon} from "../../components/site-icons";
import {CmsSavedAddress} from "../../components/CmsSavedFields";
export default function Contact(){const[lang,setLang]=useLang();const site=useSiteSettings();const EMAIL=site.email,PHONE=site.phone;const[name,setName]=useState("");const[email,setEmail]=useState("");const[message,setMessage]=useState("");const[type,setType]=useState("travel");
 function compose(){const subject=encodeURIComponent(`[Mongol Namshin] ${type} — ${name}`);const body=encodeURIComponent(`${pick(lang,"Нэр","Name","이름")}: ${name}\nEmail: ${email}\n\n${message}`);window.location.href=`mailto:${EMAIL}?subject=${subject}&body=${body}`}
 return <CmsTree route="/contact" lang={lang}><Shell lang={lang} setLang={setLang} active={4}>
 <SubHero section="contact.hero" label="CONTACT US" title={pick(lang,"Холбоо барих","Contact us","문의하기")} description={pick(lang,"Аялал, бизнес, үйлчилгээний талаар бидэнтэй холбогдоорой.","Get in touch about travel, business and services.","관광 및 비즈니스 서비스 문의를 환영합니다.")} photo="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2200&q=85"/>
 <div className="mn-contact-page-nav">
  <PageNav lang={lang} />
  <style>{`
    .mn-contact-page-nav a[href="/tours"] {
      display: none !important;
    }
  `}</style>
</div> {/* MN_ALL_PAGE_TABS_INTEGRATION_20261208 */}
 <section className="nm-section nm-cream" data-mn-section="contact.details"><div className="nm-container nm-contact-layout"><div><div className="nm-eyebrow" data-mn-cms-key="contact.details.eyebrow">MONGOL NAMSHIN · CONTACT</div><h2 className="nm-section-title" data-mn-cms-key="contact.details.title">{pick(lang,"Хамтдаа илүү хол хүрнэ.","Let’s go further together.","함께 더 멀리 나아갑니다.")}</h2><div className="nm-contact-detail"><PhoneIcon className="nm-detail-icon"/><b>{pick(lang,"УТАС","PHONE","전화")}</b><a href={telHref(PHONE)} data-cms-ignore>{PHONE}</a></div><div className="nm-contact-detail"><MailIcon className="nm-detail-icon"/><b>{pick(lang,"ИМЭЙЛ","EMAIL","이메일")}</b><a href={`mailto:${EMAIL}`} data-cms-ignore>{EMAIL}</a></div><div className="nm-contact-detail"><PinIcon className="nm-detail-icon"/><b>{pick(lang,"БАЙРШИЛ","LOCATION","위치")}</b><CmsSavedAddress lang={lang} fallback={pick(lang,"Улаанбаатар, Монгол","Ulaanbaatar, Mongolia","몽골 울란바토르")}/></div></div>
 <form className="nm-form" onSubmit={e=>{e.preventDefault();compose()}}><h2>{pick(lang,"Хүсэлт бичих","Write an inquiry","문의 작성")}</h2><label htmlFor="nm-name">{pick(lang,"Нэр","Name","이름")}</label><input id="nm-name" required value={name} onChange={e=>setName(e.target.value)}/><label htmlFor="nm-email">Email</label><input type="email" id="nm-email" required value={email} onChange={e=>setEmail(e.target.value)}/><label htmlFor="nm-type">{pick(lang,"Хүсэлтийн төрөл","Type of inquiry","문의 유형")}</label><select id="nm-type" value={type} onChange={e=>setType(e.target.value)}><option value="travel">{pick(lang,"Аялал","Travel","여행")}</option><option value="visa">EZ-VISA</option><option value="business">{pick(lang,"Бизнес","Business","비즈니스")}</option><option value="other">{pick(lang,"Бусад","Other","기타")}</option></select><label htmlFor="nm-message">{pick(lang,"Мессеж","Message","메시지")}</label><textarea id="nm-message" required value={message} onChange={e=>setMessage(e.target.value)}/><button className="nm-btn" type="submit" style={{marginTop:20}}>{pick(lang,"Имэйлээр илгээх","Open email app","이메일 앱 열기")} ↗</button></form></div></section>
 </Shell></CmsTree>}
