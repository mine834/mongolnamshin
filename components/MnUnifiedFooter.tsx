"use client";
import type React from "react";
import Link from "next/link";
import { CmsSavedAddress } from "./CmsSavedFields";
import { CmsSubtree } from "./MnCmsRender";
import { useSiteSettings } from "./MnDesignStyle";
import { telHref, validSocialUrl, type SocialKind } from "../lib/cms-shared";
import { FOOTER_BRAND, FOOTER_IDS, FOOTER_KAKAO_LABEL, FOOTER_NAV_HREFS, FOOTER_TAGLINE, FOOTER_TEXT } from "../lib/footer-content";
import "./MnUnifiedFooter.css";

type Lang = "mn" | "en" | "ko";
const newTab = {mn:"шинэ цонхонд нээгдэнэ",en:"opens in a new tab",ko:"새 창에서 열림"} as const;

export function Symbol({kind}:{kind:"mail"|"phone"|"pin"|"kakao"}) {
  if (kind==="kakao") return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3c-5.5 0-10 3.3-10 7.5 0 2.5 1.6 4.7 4.2 6.1L5 20.5l4.7-2.7c.7.1 1.5.2 2.3.2 5.5 0 10-3.3 10-7.5S17.5 3 12 3Z"/></svg>;
  if (kind==="mail") return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 7 9 7 9-7"/></svg>;
  if (kind==="phone") return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M21 16.7v3.1a2 2 0 0 1-2.2 2 19 19 0 0 1-16.6-16.6A2 2 0 0 1 4.2 3h3.1a2 2 0 0 1 2 1.7l.5 2.9a2 2 0 0 1-.6 1.7l-1.6 1.6a15 15 0 0 0 5.5 5.5l1.6-1.6a2 2 0 0 1 1.7-.6l2.9.5a2 2 0 0 1 1.7 1.5Z"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>;
}

/** A real link only when a valid URL is configured; otherwise a decorative, non-interactive icon. */
function SocialLink({kind,url,name,lang,children}:{kind:SocialKind;url:string;name:string;lang:Lang;children:React.ReactNode}){
  if (url && validSocialUrl(kind,url)) return <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${name} (${newTab[lang]})`} title={name} data-mnuf-social={kind}>{children}</a>;
  return <span aria-hidden="true" data-mnuf-social={kind} data-mnuf-placeholder="1">{children}</span>;
}

/** Single footer used on Home and all Shell pages; all styles are locally scoped. */
export default function MnUnifiedFooter({lang}:{lang:Lang}) {
  const t=FOOTER_TEXT[lang];
  const site=useSiteSettings();
  return <CmsSubtree><footer className="mnuf-footer" id="contact" data-mn-section="site.footer">
    <nav className="mnuf-nav" aria-label={t.navLabel}>
      <div className="mnuf-nav-inner">
        {t.nav.map((name, index)=><span className="mnuf-nav-item" key={FOOTER_NAV_HREFS[index]}>
          {index>0&&<span className="mnuf-sep" aria-hidden="true">|</span>}
          <Link href={FOOTER_NAV_HREFS[index]} data-mn-cms-key={FOOTER_IDS.nav(index)}>{name}</Link>
        </span>)}
      </div>
    </nav>
    <div className="mnuf-inner">
      <div className="mnuf-columns">
        <div className="mnuf-brand">
          <Link className="mnuf-brand-name" href="/" data-mn-cms-key={FOOTER_IDS.brand}>{FOOTER_BRAND}</Link>
          <div className="mnuf-tagline" data-mn-cms-key={FOOTER_IDS.tagline}>{FOOTER_TAGLINE}</div>
          <p data-mn-cms-key={FOOTER_IDS.description} data-mn-cms-shared="1">{t.desc}</p>
        </div>
        <div className="mnuf-contacts">
          <a href={`mailto:${site.email}`}><Symbol kind="mail"/><span data-cms-ignore>{site.email}</span></a>
          <a href={telHref(site.phone)}><Symbol kind="phone"/><span data-cms-ignore>{site.phone}</span></a>
          <div className="mnuf-contact-row" data-mn-cms-key={FOOTER_IDS.address} data-mn-cms-shared="1"><Symbol kind="pin"/><CmsSavedAddress lang={lang} fallback={t.address}/></div>
          {site.kakao&&validSocialUrl("kakao",site.kakao)
            ?<a className="mnuf-contact-row" href={site.kakao} target="_blank" rel="noopener noreferrer" aria-label={`KakaoTalk (${newTab[lang]})`}><Symbol kind="kakao"/><span data-mn-cms-key={FOOTER_IDS.kakaoLabel}>{FOOTER_KAKAO_LABEL}</span></a>
            :<div className="mnuf-contact-row" data-mnuf-placeholder="1"><Symbol kind="kakao"/><span data-mn-cms-key={FOOTER_IDS.kakaoLabel}>{FOOTER_KAKAO_LABEL}</span></div>}
        </div>
      </div>
      <div className="mnuf-bottom">
        <span data-cms-ignore>{site.copyright}</span>
        <div className="mnuf-social">
          <SocialLink kind="instagram" url={site.instagram} name="Instagram" lang={lang}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg></SocialLink>
          <SocialLink kind="facebook" url={site.facebook} name="Facebook" lang={lang}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M13.8 21v-8.1h2.7l.4-3.2h-3.1V7.65c0-.93.26-1.56 1.6-1.56h1.69V3.23A22 22 0 0 0 14.62 3C12.19 3 10.52 4.48 10.52 7.2v2.5H7.8v3.2h2.72V21z"/></svg></SocialLink>
        </div>
      </div>
    </div>
  </footer></CmsSubtree>;
}
