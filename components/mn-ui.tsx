"use client";
// MN_PAGE_DESIGN_SYSTEM_V1 — shared building blocks for the public inner pages (styles: components/mn-pages.css).
// Same visual language as the homepage (app/home-corporate.css) and the company pages (app/services/company.css).
// Each block wraps its output in CmsSubtree, so CMS text edits and stable keys keep working inside it.
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { CmsSubtree } from "./MnCmsRender";
import { useSiteLanguage } from "./SiteLanguage";
import { useLayoutOffset } from "./MnDesignStyle";

type Lang = "mn" | "en" | "ko";
const HOME: Record<Lang, string> = { mn: "Нүүр", en: "Home", ko: "홈" };

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ lang, items }: { lang: Lang; items: Crumb[] }) {
  const crumbX = useLayoutOffset("breadcrumb").x;
  return <nav className="mnp-crumb" aria-label="Breadcrumb" data-mn-layout="breadcrumb" data-cms-ignore="1"
    style={crumbX ? { "--mn-crumb-x": `${crumbX}px` } as CSSProperties : undefined}>
    <Link href="/">{HOME[lang]}</Link>
    {items.map((c, i) => <span key={i} className="mnp-crumb-item"><span aria-hidden="true">›</span>{c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</span>)}
  </nav>;
}

/** Compact light hero: breadcrumb, gold kicker, serif title, intro and an optional rounded image. */
export function PageHero({ lang: langProp, section, crumbs, kicker, kickerKey, title, titleKey, intro, introKey, photo, photoAlt = "", aside, children }: {
  lang?: Lang; section: string; crumbs: Crumb[];
  kicker?: string; kickerKey?: string; title: string; titleKey?: string; intro?: string; introKey?: string;
  photo?: string; photoAlt?: string; aside?: ReactNode; children?: ReactNode;
}) {
  const [siteLang] = useSiteLanguage();
  const lang = langProp || siteLang;
  const media = photo
    ? <figure className="mnp-hero-media"><img src={photo} alt={photoAlt} fetchPriority="high" /></figure>
    : aside || null;
  return <CmsSubtree><section className={`mnp-hero${media ? "" : " is-plain"}`} data-mn-section={section}>
    <div className="mnp-wrap mnp-hero-inner">
      <div className="mnp-hero-copy">
        <Breadcrumbs lang={lang} items={crumbs} />
        {kicker && <p className="mnp-kicker" data-mn-cms-key={kickerKey} data-cms-ignore={kickerKey ? true : undefined}>{kicker}</p>}
        <h1 data-mn-cms-key={titleKey} data-cms-ignore={titleKey ? true : undefined}>{title}</h1>
        {intro && <p className="mnp-hero-intro" data-mn-cms-key={introKey} data-cms-ignore={introKey ? true : undefined}>{intro}</p>}
        {children}
      </div>
      {media}
    </div>
  </section></CmsSubtree>;
}

/** Section heading with the gold accent bar (same as the company pages). */
export function SectionHead({ kicker, kickerKey, title, titleKey, intro, introKey, id, center }: {
  kicker?: string; kickerKey?: string; title: ReactNode; titleKey?: string; intro?: string; introKey?: string; id?: string; center?: boolean;
}) {
  return <CmsSubtree><div className={`mnp-head${center ? " is-center" : ""}`}>
    {kicker && <p className="mnp-eyebrow" data-mn-cms-key={kickerKey}>{kicker}</p>}
    <h2 id={id} data-mn-cms-key={titleKey}>{title}</h2>
    {intro && <p data-mn-cms-key={introKey}>{intro}</p>}
  </div></CmsSubtree>;
}
