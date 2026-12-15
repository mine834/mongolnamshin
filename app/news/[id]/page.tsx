"use client";

import {Suspense, useEffect, useState} from "react";
import {useParams} from "next/navigation";
import Link from "next/link";
import {Shell, useLang, pick} from "../../../components/site";
import {Breadcrumbs} from "../../../components/mn-ui";

type Text3 = {mn:string;en:string;ko:string};
type News = {
  id:string;
  category:string;
  date:string;
  image:string;
  title:Text3;
  summary:Text3;
  body:Text3;
};

const dreamSeekers: News = {
  id: "tour-program-university-8days",
  category: "tour",
  date: "2026-12-08",
  image: "/news/dream-seekers.jpg",
  title: {
    mn: "Dream Seekers — Их сургуулийн кампустай танилцах аялал",
    en: "Dream Seekers — University campus exploration",
    ko: "드림 시커스 — 대학교 캠퍼스 탐방"
  },
  summary: {
    mn: "Сөүл, Кёнги бүсийн их сургуулийн кампус, мэргэжил, соёлтой танилцах 7 шөнө, 8 өдрийн жишиг хөтөлбөр.",
    en: "A sample 7-night, 8-day university and cultural programme.",
    ko: "서울·경기 지역 대학 및 문화 체험 7박 8일 예시 일정."
  },
  body: {
    mn: "Dream Seekers аяллын жишиг хөтөлбөрт Life Design Camp, их сургуулийн кампус, мэргэжил болон соёлын танилцах үйл ажиллагаа багтана.\n\nДоорх зурагт 8 өдрийн аяллын хуваарийг харуулав. Огноо, үнэ, бүртгэлийн нөхцөлийг тусад нь баталгаажуулна.",
    en: "This sample Dream Seekers itinerary includes Life Design Camp, university campus visits, career exploration and cultural activities.\n\nThe programme image below presents the eight-day itinerary. Dates, prices and registration conditions require separate confirmation.",
    ko: "드림 시커스 예시 일정에는 라이프 디자인 캠프, 대학 캠퍼스 방문, 진로 및 문화 체험이 포함됩니다.\n\n아래 이미지는 8일간의 예시 일정입니다. 날짜, 비용 및 신청 조건은 별도 확인이 필요합니다."
  }
};

function NewsDetailContent() {
  const {id} = useParams<{id:string}>();
  const [lang,setLang] = useLang();
  const [fetched,setNews] = useState<News|null>(null);
  const news = id === dreamSeekers.id ? dreamSeekers : fetched;

  useEffect(() => {
    if (id === dreamSeekers.id) return; // built-in article, shown without a fetch

    fetch("/api/news")
      .then(r => r.json())
      .then(d => {
        const found = Array.isArray(d.news)
          ? d.news.find((n:News) => n.id === id && (n as News & { published?: boolean }).published !== false)
          : null;
        setNews(found || null);
      })
      .catch(() => setNews(null));
  }, [id]);

  return (
    <Shell lang={lang} setLang={setLang} active={-1}>
      <main className="mnp">
        <section className="mnp-section is-tight">
          <div className="mnp-wrap">
            <article className="mnp-article">
              <Breadcrumbs lang={lang} items={[{ label: pick(lang,"Мэдээ, зарлал","News & notices","소식 및 공지"), href: "/news" }, ...(news ? [{ label: news.title[lang] }] : [])]} />
              {news ? <>
                <div className="mnp-news-meta">
                  <span className="mnp-chip">{news.category === "tour"
                    ? pick(lang,"Аялал","Travel","여행")
                    : pick(lang,"Мэдээ","News","소식")}</span>
                  <time dateTime={news.date}>{news.date}</time>
                </div>
                <h1>{news.title[lang]}</h1>
                <p className="mnp-article-lead">{news.summary[lang]}</p>
                <div className="mnp-article-body">{news.body[lang]}</div>
                {news.image && <figure><img src={news.image} alt={news.title[lang]} /></figure>}
                <div className="mnp-actions">
                  {news.id === dreamSeekers.id && <Link href="/tours" className="mnp-btn">{pick(lang,"Хөтөлбөр үзэх","View programmes","프로그램 보기")} <span aria-hidden="true">→</span></Link>}
                  <Link href="/news" className="mnp-btn is-ghost">← {pick(lang,"Мэдээ рүү буцах","Back to news","소식 목록")}</Link>
                </div>
              </> : <p className="mnp-empty">{pick(lang,"Мэдээлэл олдсонгүй.","Article not found.","게시물을 찾을 수 없습니다.")} <Link className="mnp-link" href="/news">{pick(lang,"Мэдээ рүү буцах","Back to news","소식 목록")}</Link></p>}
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
