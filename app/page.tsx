"use client";
// MN_HOME_CORPORATE_V1 — corporate homepage: panoramic hero, group company cards, company intro and latest news.
// Header and footer are the shared site components (unchanged). Defaults live in lib/home-content.ts; every text,
// link and image has a stable CMS ID on route "/" and is edited in the existing admin page editor.
import { useSiteLanguage } from "../components/SiteLanguage";
import MnUnifiedFooter from "../components/MnUnifiedFooter";
import MnUnifiedHeader from "../components/MnUnifiedHeader";
import { CmsSubtree, CmsTree, useCmsData, useCmsImage } from "../components/MnCmsRender"; // MN_CMS_DECLARATIVE_V1
import { HOME_ABOUT, HOME_COMPANIES, HOME_COMPANIES_HEAD, HOME_HERO, HOME_NEWS, isHeroVideo, type HomeCompany } from "../lib/home-content";
import { latestPublished, mergePublicNews, tourSeedNews, type News } from "../lib/news-public";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MnIntro } from "../components/MnMotion"; // MN_MOTION_V1
import { LOGO_TEXT } from "../lib/cms-shared";
import "./home-corporate.css";

type Lang = "mn" | "en" | "ko";

function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function HomeHero({ lang }: { lang: Lang }) {
  const left = useCmsImage("home.hero.image.left", HOME_HERO.left);
  const right = useCmsImage("home.hero.image.right", HOME_HERO.right);
  // MN_HOME_HERO_CINEMA_V1: a background video (admin: Hero · дэвсгэр бичлэг) plays over the pictures when set.
  const videoRec = useCmsImage("home.hero.video", "");
  const video = !videoRec.hidden && isHeroVideo(videoRec.src) ? videoRec.src : "";
  const single = left.hidden !== right.hidden;
  return <CmsSubtree><section className={`mnh-hero is-cinema${single ? " is-single" : ""}${video ? " has-video" : ""}`} data-mn-section="home.hero" aria-labelledby="mnh-hero-title">
    {!left.hidden && <div className="mnh-hero-img mnh-hero-left" role="img" aria-label={HOME_HERO.leftAlt[lang]}
      data-mn-cms-image-key="home.hero.image.left" data-mn-cms-image-label="Hero · зүүн зураг (Монгол)" data-cms-ignore
      style={{ backgroundImage: `url("${left.src}")` }} />}
    {!right.hidden && <div className="mnh-hero-img mnh-hero-right" role="img" aria-label={HOME_HERO.rightAlt[lang]}
      data-mn-cms-image-key="home.hero.image.right" data-mn-cms-image-label="Hero · баруун зураг (Солонгос)" data-cms-ignore
      style={{ backgroundImage: `url("${right.src}")` }} />}
    <div className="mnh-hero-video" data-mn-cms-image-key="home.hero.video" data-mn-cms-image-label="Hero · дэвсгэр бичлэг (MP4)" data-mn-cms-video={video} data-cms-ignore>
      {video && <video key={video} src={video} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />}
    </div>
    <div className="mnh-hero-shade" aria-hidden="true" />
    <div className="mnh-wrap mnh-hero-copy">
      <p className="mnh-hero-eyebrow" data-mn-cms-key="home.hero.eyebrow">{HOME_HERO.eyebrow[lang]}</p>
      <h1 id="mnh-hero-title" data-mn-cms-key="home.hero.title" data-cms-ignore>{HOME_HERO.title[lang]}</h1>
      <p className="mnh-hero-text" data-mn-cms-key="home.hero.text">{HOME_ABOUT.text[lang]}</p>
      <div className="mnh-hero-actions">
        <Link className="mnh-hero-btn is-primary" href={HOME_HERO.primaryHref} data-mn-cms-key="home.hero.primary">{HOME_HERO.primary[lang]}<Arrow /></Link>
        <Link className="mnh-hero-btn is-ghost" href={HOME_HERO.secondaryHref} data-mn-cms-key="home.hero.secondary">{HOME_HERO.secondary[lang]}</Link>
      </div>
    </div>
  </section></CmsSubtree>;
}

// MN_HOME_COMPANIES_SHOWCASE_V1: names on the left (the chosen one opens with its type, text and link), its picture on
// the right. Turns to the next company every few seconds until the visitor picks one. Every text, link and image keeps
// its CMS ID (home.companies.<id>.*), so the admin page editor edits them as before.
const ROTATE_MS = 6000;

function CompanyItem({ c, lang, on, onPick }: { c: HomeCompany; lang: Lang; on: boolean; onPick: () => void }) {
  const k = `home.companies.${c.id}`;
  return <CmsSubtree><li className={`mnh-sc-item${on ? " is-on" : ""}`} data-mn-cms-card={c.id} data-mn-cms-card-label={c.name}>
    <button type="button" className="mnh-sc-name" aria-expanded={on} aria-controls={`mnh-sc-${c.id}`} onClick={onPick} onFocus={onPick}>
      <h3 data-mn-cms-key={`${k}.name`} data-cms-ignore>{c.name}</h3>
    </button>
    <div className="mnh-sc-detail" id={`mnh-sc-${c.id}`}>
      <div>
        <p className="mnh-card-type" data-mn-cms-key={`${k}.type`} data-cms-ignore>{c.type[lang]}</p>
        <p className="mnh-sc-desc" data-mn-cms-key={`${k}.desc`} data-cms-ignore>{c.desc[lang]}</p>
        <a className="mnh-sc-link" href={c.href} tabIndex={on ? 0 : -1} data-mn-cms-key={`${k}.link`} data-cms-ignore>{`${HOME_COMPANIES_HEAD.details[lang]}: ${c.name}`}<Arrow /></a>
      </div>
    </div>
    <span className="mnh-sc-bar" aria-hidden="true"><i /></span>
  </li></CmsSubtree>;
}

function CompanyPicture({ c, lang, on }: { c: HomeCompany; lang: Lang; on: boolean }) {
  const k = `home.companies.${c.id}`;
  const image = useCmsImage(`${k}.image`, c.image);
  const logo = useCmsImage(`${k}.logo`, "");
  return <CmsSubtree><a className={`mnh-sc-pic${on ? " is-on" : ""}`} href={c.href} tabIndex={-1} aria-hidden={!on} data-mn-cms-card={c.id} data-mn-cms-card-label={c.name}>
    {!image.hidden && <img src={image.src} alt={c.imageAlt[lang]} loading="lazy" decoding="async"
      data-mn-cms-image-key={`${k}.image`} data-mn-cms-image-label={`${c.name} · зураг`} data-cms-ignore />}
    {/* Official logo only when one has been added in the CMS; otherwise nothing (no invented logo). */}
    {logo.src && !logo.hidden
      ? <img className="mnh-sc-logo" src={logo.src} alt="" data-mn-cms-image-key={`${k}.logo`} data-mn-cms-image-label={`${c.name} · лого`} data-cms-ignore />
      : <span className="mnh-card-logo-slot" data-mn-cms-image-key={`${k}.logo`} data-mn-cms-image-label={`${c.name} · лого (хоосон)`} hidden />}
  </a></CmsSubtree>;
}

function HomeCompanies({ lang }: { lang: Lang }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!auto || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.self !== window.top) return;
    const t = window.setTimeout(() => setActive(a => (a + 1) % HOME_COMPANIES.length), ROTATE_MS);
    return () => window.clearTimeout(t);
  }, [active, auto, paused]);
  const pick = (i: number) => { setAuto(false); setActive(i); };
  return <CmsSubtree><section className="mnh-companies" id="companies" data-mn-section="home.companies" aria-labelledby="mnh-companies-title">
    <div className="mnh-wrap">
      <div className="mnh-section-head">
        <span className="mnh-rule" aria-hidden="true" />
        <h2 id="mnh-companies-title" data-mn-cms-key="home.companies.title" data-cms-ignore>{HOME_COMPANIES_HEAD.title[lang]}</h2>
        <span className="mnh-rule" aria-hidden="true" />
      </div>
      <p className="mnh-section-sub" data-mn-cms-key="home.companies.subtitle" data-cms-ignore>{HOME_COMPANIES_HEAD.subtitle[lang]}</p>
      <div className={`mnh-sc${auto && !paused ? " is-auto" : ""}`} style={{ ["--mnh-sc-ms" as string]: `${ROTATE_MS}ms` }}
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <ol className="mnh-sc-list">{HOME_COMPANIES.map((c, i) => <CompanyItem key={c.id} c={c} lang={lang} on={i === active} onPick={() => pick(i)} />)}</ol>
        <div className="mnh-sc-stage">{HOME_COMPANIES.map((c, i) => <CompanyPicture key={c.id} c={c} lang={lang} on={i === active} />)}</div>
      </div>
    </div>
  </section></CmsSubtree>;
}

function HomeAbout({ lang }: { lang: Lang }) {
  const image = useCmsImage("home.about.image", HOME_ABOUT.image);
  return <CmsSubtree><section className="mnh-about" data-mn-section="home.about" aria-labelledby="mnh-about-title">
    <div className="mnh-about-copy">
      <h2 className="mnh-accent" id="mnh-about-title" data-mn-cms-key="home.about.title" data-cms-ignore>{HOME_ABOUT.title[lang]}</h2>
      <p data-mn-cms-key="home.about.text" data-cms-ignore>{HOME_ABOUT.text[lang]}</p>
      <a className="mnh-button" href={HOME_ABOUT.href} data-mn-cms-key="home.about.button" data-cms-ignore>{HOME_ABOUT.button[lang]} <Arrow /></a>
    </div>
    <div className="mnh-about-media">
      {!image.hidden && <img src={image.src} alt={HOME_ABOUT.imageAlt[lang]} loading="lazy" decoding="async"
        data-mn-cms-image-key="home.about.image" data-mn-cms-image-label="Компанийн танилцуулгын зураг" data-cms-ignore />}
    </div>
  </section></CmsSubtree>;
}

function HomeNews({ lang }: { lang: Lang }) {
  // Same list as /news: the published code article first, then published items from data/news.json.
  const [items, setItems] = useState<News[]>(tourSeedNews);
  useEffect(() => {
    let alive = true;
    fetch("/api/news", { cache: "no-store" }).then(r => r.json()).then(d => { if (alive) setItems(mergePublicNews(d?.news)); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const latest = latestPublished(items, HOME_NEWS.count);
  return <CmsSubtree><section className="mnh-news" data-mn-section="home.news" aria-labelledby="mnh-news-title">
    <div className="mnh-news-head">
      <h2 className="mnh-accent" id="mnh-news-title" data-mn-cms-key="home.news.title" data-cms-ignore>{HOME_NEWS.title[lang]}</h2>
      <Link className="mnh-news-all" href="/news" data-mn-cms-key="home.news.all" data-cms-ignore>{HOME_NEWS.all[lang]}<Arrow /></Link>
    </div>
    {latest.length ? <ul className="mnh-news-list" data-mn-cms-no-image-edit>{latest.map(n => <li key={n.id}>
      <Link href={`/news/${encodeURIComponent(n.id)}`} className="mnh-news-item" data-cms-ignore>
        {n.image ? <img src={n.image} alt="" loading="lazy" decoding="async" /> : <span className="mnh-news-thumb" aria-hidden="true" />}
        <span className="mnh-news-title">{n.title[lang] || n.title.mn}</span>
      </Link>
    </li>)}</ul> : <p className="mnh-news-empty" data-mn-cms-key="home.news.empty" data-cms-ignore>{HOME_NEWS.empty[lang]}</p>}
  </section></CmsSubtree>;
}


export default function Home() {
  const [lang, setLang] = useSiteLanguage();
  const cms = useCmsData();
  const brand = (cms.mn || []).filter(r => r.kind === "text" && r.source === LOGO_TEXT && r.value.trim())
    .sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""))[0]?.value || "MONGOL NAMSHIN";
  // MN_REACT_HYDRATED_GATE_V1: CMS DOM edits must wait for React hydration.
  useEffect(() => {
    document.documentElement.dataset.mnReactReady = location.pathname;
    window.dispatchEvent(new Event("mn:react-ready"));
    return () => { delete document.documentElement.dataset.mnReactReady; };
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return (
    <CmsTree route="/" lang={lang}><main className="mn mnh" id="top">
      <MnIntro brand={brand} />
      <MnUnifiedHeader lang={lang} setLang={setLang} /> {/* MN_SHARED_HEADER_COMPONENT_20261208 */}
      <HomeHero lang={lang} />
      <HomeCompanies lang={lang} />
      <div className="mnh-wrap mnh-lower">
        <HomeAbout lang={lang} />
        <HomeNews lang={lang} />
      </div>
      <MnUnifiedFooter lang={lang} /> {/* MN_UNIFIED_FOOTER_REPLACE_V1 */}
    </main></CmsTree>
  );
}
