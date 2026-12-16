"use client";

import {Suspense, useEffect, useState} from "react";
import {useParams} from "next/navigation";
import Link from "next/link";
import {Shell, useLang, pick} from "../../../components/site";
import {Breadcrumbs} from "../../../components/mn-ui";
import {tourSeedNews, type News} from "../../../lib/news-public";
import {NEWS_COMPANY_LABEL, newsCategoryLabel, newsCompanyOf, tourLink, type NewsCompany} from "../../../lib/news-shared";
import {companyPath} from "../../../lib/company-content";

/** Company detail page of a news item's company (group news goes back to /news only). */
const COMPANY_PAGE: Partial<Record<NewsCompany, string>> = { balida: companyPath("balida"), ezvisa: companyPath("ezvisa"), gmt: companyPath("gmt") };

function NewsDetailContent() {
  const {id} = useParams<{id:string}>();
  const [lang,setLang] = useLang();
  const seed = tourSeedNews.find(n => n.id === id) || null;
  const [fetched,setNews] = useState<News|null>(null);
  const [loaded,setLoaded] = useState(false);
  const news = seed || fetched;

  useEffect(() => {
    if (seed) return; // built-in article, shown without a fetch
    let off = false;
    fetch("/api/news")
      .then(r => r.json())
      .then(d => {
        const found = Array.isArray(d.news) ? (d.news as News[]).find(n => n.id === id && n.published !== false) : null;
        if (!off) { setNews(found || null); setLoaded(true); }
      })
      .catch(() => { if (!off) { setNews(null); setLoaded(true); } });
    return () => { off = true; };
  }, [id, seed]);

  const company = news ? newsCompanyOf(news) : "group";
  const companyPage = COMPANY_PAGE[company];
  const category = news ? newsCategoryLabel(news.category, lang) : "";
  const gallery = news?.gallery?.filter(Boolean) || [];

  return (
    <Shell lang={lang} setLang={setLang} active={-1}>
      <main className="mnp">
        <section className="mnp-section is-tight">
          <div className="mnp-wrap">
            <article className="mnp-article">
              <Breadcrumbs lang={lang} items={[{ label: pick(lang,"Мэдээ, зарлал","News & notices","소식 및 공지"), href: "/news" }, ...(news ? [{ label: news.title[lang] || news.title.mn }] : [])]} />
              {news ? <>
                <div className="mnp-news-meta">
                  <span className="mnp-chip">{[NEWS_COMPANY_LABEL[company][lang], category].filter(Boolean).join(" · ")}</span>
                  <time dateTime={news.date}>{news.date}</time>
                  {news.updated && news.updated !== news.date && <span className="mnp-news-updated">{pick(lang,"Шинэчилсэн","Updated","수정")}: <time dateTime={news.updated}>{news.updated}</time></span>}
                </div>
                <h1>{news.title[lang] || news.title.mn}</h1>
                {(news.summary[lang] || news.summary.mn) && <p className="mnp-article-lead">{news.summary[lang] || news.summary.mn}</p>}
                <div className="mnp-article-body">{news.body[lang] || news.body.mn}</div>
                {news.image && <figure><img src={news.image} alt={news.title[lang] || news.title.mn} /></figure>}
                {gallery.length > 0 && <div className="mnp-news-gallery">{gallery.map((g, i) => <figure key={`${g}-${i}`}><img src={g} alt="" loading="lazy" /></figure>)}</div>}
                {(news.pdf || news.source) && <ul className="mnp-news-links">
                  {news.pdf && <li><a href={news.pdf} target="_blank" rel="noopener noreferrer">{pick(lang,"PDF файл нээх","Open PDF","PDF 열기")} ↗</a></li>}
                  {news.source && <li>{pick(lang,"Эх сурвалж","Source","출처")}: <a href={news.source} target="_blank" rel="noopener noreferrer">{news.source.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a></li>}
                </ul>}
                <div className="mnp-actions">
                  {typeof news.tourId === "number"
                    ? <Link href={tourLink(news.tourId)} className="mnp-btn">{pick(lang,"Аяллын хөтөлбөр үзэх","View the tour programme","여행 프로그램 보기")} <span aria-hidden="true">→</span></Link>
                    : news.id.startsWith("tour-program-") && <Link href="/tours" className="mnp-btn">{pick(lang,"Хөтөлбөр үзэх","View programmes","프로그램 보기")} <span aria-hidden="true">→</span></Link>}
                  {companyPage && <Link href={companyPage} className="mnp-btn is-ghost">{NEWS_COMPANY_LABEL[company][lang]} <span aria-hidden="true">→</span></Link>}
                  <Link href="/news" className="mnp-btn is-ghost">← {pick(lang,"Мэдээ рүү буцах","Back to news","소식 목록")}</Link>
                </div>
              </> : (seed || loaded) && <p className="mnp-empty">{pick(lang,"Мэдээлэл олдсонгүй.","Article not found.","게시물을 찾을 수 없습니다.")} <Link className="mnp-link" href="/news">{pick(lang,"Мэдээ рүү буцах","Back to news","소식 목록")}</Link></p>}
            </article>
          </div>
        </section>
      </main>
    </Shell>
  );
}


export default function NewsDetailPage() {
  return (
    <Suspense fallback={null}>
      <NewsDetailContent />
    </Suspense>
  );
}
