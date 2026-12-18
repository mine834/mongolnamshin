"use client";
// Business Areas overview. Filters: All + the parent company + the four group companies.
// - All: every company as a BALIDA-style hero row (no boxed cards), each with one “Details” link.
// - A group company (OGCT, BALIDA, EZ-VISA, GMT) has exactly one page, /services/<slug> (components/CompanyDetail):
//   its filter button and “Details” link go there. Older /services?company=<id> links are redirected there by
//   next.config.ts, and older /services#<id> links are sent there below, so a company is never shown twice.
// - The parent company has no page of its own, so its filter still shows it here (?company=company).
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CmsSubtree, CmsTree, useCmsData } from "../../components/MnCmsRender";
import { Shell, useLang, pick, type Lang } from "../../components/site";
import { PageHero } from "../../components/mn-ui";
import { useSiteSettings } from "../../components/MnDesignStyle";
import { CompanyView, CIcon, useCompany } from "../../components/CompanyDetail";

import { COMPANY, COMPANY_ROUTE, GROUP_COMPANY, GROUP_HERO, companyPath, readGroupHero, type Company, type CompanyId } from "../../lib/company-content";
import "./company.css";

// Filter ids are the existing query values; homepage cards, header and filters all lead to /services/<slug>.
const FILTERS = [
  { id: "company", label: "MONGOL NAMSHIN LLC" },
  { id: "ogct", label: "OGCT LLC", cid: "ogct" },
  { id: "balida", label: "BALIDA CASUAL PUB", cid: "balida" },
  { id: "visa", label: "EZ-VISA & TOUR", cid: "ezvisa" },
  { id: "travel", label: "GOOD MORNING TOUR", cid: "gmt" },
] as const satisfies readonly { id: string; label: string; cid?: CompanyId }[];
type FilterId = (typeof FILTERS)[number]["id"];
// Aliases so older links (/services#ezvisa, ?company=gmt, company slugs …) open the right company.
const ALIAS: Record<string, FilterId> = { ezvisa: "visa", "ez-visa": "visa", gmt: "travel", "good-morning-tour": "travel", mongolnamshin: "company", "mongol-namshin": "company" };
const resolve = (raw: string): FilterId | "all" => {
  const id = ALIAS[raw] || raw;
  return FILTERS.some(f => f.id === id) ? id as FilterId : "all";
};

const ARROW = <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const L = (lang: Lang, v: { mn: string; en: string; ko: string }) => v[lang] || v.mn;

function useCompanies(lang: Lang): Record<FilterId, Company> {
  const ogct = useCompany("ogct"), balida = useCompany("balida"), visa = useCompany("ezvisa"), travel = useCompany("gmt");
  // Parent company name per language (same wording as the OGCT "Parent company" fact).
  // Its social links are the group's own (Admin → Сайтын тохиргоо); phone and e-mail stay in the footer only.
  const site = useSiteSettings();
  // Its hero heading settings (title size, horizontal position) are edited in Admin → Компаниуд → Монгол Намшин ХХК.
  const cms = useCmsData();
  const heroRaw = (cms.mn || []).filter(r => r.route === COMPANY_ROUTE && r.kind === "text" && r.source === COMPANY + GROUP_HERO)
    .sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""))[0]?.value;
  const company = { ...GROUP_COMPANY, hero: readGroupHero(heroRaw), name: pick(lang, GROUP_COMPANY.name, "Mongol Namshin LLC", "몽골남신 유한회사"),
    social: { ...GROUP_COMPANY.social, facebook: site.facebook, instagram: site.instagram } };
  return { company, ogct, balida, visa, travel };
}
/** Where a filter's company lives: its own page, or (parent company) this overview filtered to it. */
const detailHref = (f: (typeof FILTERS)[number]) => ("cid" in f ? companyPath(f.cid) : "/services?company=company");

/** One company in the "All" view: the BALIDA hero layout, with an h2 and the company's checkmark points. */
function CompanyRow({ c, f, lang, index }: { c: Company; f: (typeof FILTERS)[number]; lang: Lang; index: number }) {
  const points = c.items.about.filter(i => i.visible);
  const row = <section className={`mnc-hero mnp-biz-row${index % 2 ? " is-flip" : ""}`} data-biz={f.id} aria-labelledby={`mnp-biz-${f.id}`}>
    <div className="mnc-wrap mnc-hero-inner">
      <div className="mnc-hero-text">
        <p className="mnc-kicker">{L(lang, c.kicker)}</p>
        <h2 id={`mnp-biz-${f.id}`} className="mnp-biz-name">{c.name}</h2>
        <p className="mnc-intro">{L(lang, c.intro)}</p>
        {points.length > 0 && <ul className="mnc-points">{points.map(i => <li key={i.id}><span aria-hidden="true"><CIcon name="check" size={15} /></span>{L(lang, i.title)}</li>)}</ul>}
        <div className="mnc-hero-actions">
          <Link className="mnc-btn" href={detailHref(f)}>{pick(lang, "Дэлгэрэнгүй", "Learn more", "자세히 보기")}{ARROW}</Link>
          {f.id === "company" && <Link className="mnc-btn is-ghost" href="/about">{pick(lang, "Компанийн танилцуулга", "Company overview", "회사 소개")}</Link>}
        </div>
      </div>
      {c.heroImage && <figure className="mnc-hero-media">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.heroImage} alt={L(lang, c.heroAlt)} loading={index === 0 ? "eager" : "lazy"} /></figure>}
    </div>
  </section>;
  // The parent company's texts live in code, so the Pages editor (route /services) can edit them; the four
  // companies are edited in Admin → Компаниуд.
  return f.id === "company" ? <CmsSubtree>{row}</CmsSubtree> : row;
}

export default function ServicesOverview({ initial }: { initial: string }) {
  const [lang, setLang] = useLang();
  const router = useRouter();
  // Only "all" or the parent company is shown here; a group company id means its own page.
  const [selected, setSelected] = useState<"all" | "company">(() => resolve(initial) === "company" ? "company" : "all");
  const companies = useCompanies(lang);
  // Older links used a hash (/services#visa); a hash never reaches the server, so read it after hydration.
  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
      if (!h) return;
      const f = FILTERS.find(x => x.id === resolve(h));
      if (f && "cid" in f) router.replace(companyPath(f.cid));
      else if (f) setSelected("company");
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [router]);
  const choose = (id: "all" | "company") => {
    setSelected(id);
    // Shareable address without a new history entry; the page itself does not jump.
    history.replaceState(history.state, "", id === "all" ? location.pathname : `${location.pathname}?company=${id}`);
    if (id !== "all") document.getElementById("mnp-biz-filters")?.scrollIntoView({ block: "start" });
  };
  const current = selected === "company" ? FILTERS[0] : null;

  const filters = <div className="mnp-biz-filterbar" id="mnp-biz-filters">
    <div className="mnp-wrap mnp-biz-filterbar-inner">
      <p className="mnp-eyebrow">{pick(lang, "Үйл ажиллагаа", "Business Areas", "사업 분야")}</p>
      <div className="mnp-filters" role="group" aria-label={pick(lang, "Компаниар шүүх", "Filter by company", "회사별 보기")}>
        <button type="button" className={selected === "all" ? "is-active" : ""} aria-pressed={selected === "all"} onClick={() => choose("all")}>{pick(lang, "Бүгд", "All", "전체")}</button>
        {FILTERS.map(f => "cid" in f
          ? <Link key={f.id} href={companyPath(f.cid)}>{f.label}</Link>
          : <button type="button" key={f.id} className={selected === f.id ? "is-active" : ""} aria-pressed={selected === f.id} onClick={() => choose("company")}>{f.label}</button>)}
      </div>
    </div>
  </div>;

  return (
    <CmsTree route="/services" lang={lang}>
      <Shell lang={lang} setLang={setLang} active={2}>
        <main className="mnp mnp-biz">
          {!current && <PageHero lang={lang} section="services.hero"
            crumbs={[{ label: pick(lang, "Үйл ажиллагаа", "Business Areas", "사업 분야") }]}
            kickerKey="services.hero.kicker" kicker="MONGOL NAMSHIN · BUSINESS"
            titleKey="services.hero.title" title={pick(lang, "Үйл ажиллагаа", "Our business", "주요 사업")}
            intro={pick(lang,
              "Монгол Намшин группийн компаниуд болон тэдгээрийн үйлчилгээний чиглэлүүд.",
              "The Mongol Namshin group companies and the services each of them provides.",
              "몽골남신 그룹 계열사와 각 사의 서비스 분야를 소개합니다.")}
          />}
          {filters}
          <div id="mn-programs-list" className="mnc mnp-biz-content" data-mn-section="services.list" data-company={current?.id || "all"}>
            {current
              ? <CmsSubtree><CompanyView c={companies.company} lang={lang} crumbCurrent actions={[{ href: "/about", label: pick(lang, "Компанийн танилцуулга", "Company overview", "회사 소개") }, { href: "#mnc-contact", label: pick(lang, "Холбоо барих", "Contact us", "문의하기"), ghost: true }]} /></CmsSubtree>
              : FILTERS.map((f, i) => <CompanyRow key={f.id} c={companies[f.id]} f={f} lang={lang} index={i} />)}
          </div>
        </main>
      </Shell>
    </CmsTree>
  );
}
