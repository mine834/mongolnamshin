"use client";
import "./tour-news.css";
import {useEffect,useMemo,useState} from 'react';
import PageNav from "../../components/PageNav";

import Link from 'next/link';
import {Shell,SubHero,useLang,pick,type Lang} from '../../components/site';
type Text3={mn:string;en:string;ko:string};
type News={id:string;category:string;date:string;image:string;published:boolean;title:Text3;summary:Text3;body:Text3};

// MN_TOUR_NEWS_20261208 — нэг аяллын мэдээ
const tourSeedNews: News[] = [
  {
    id: 'tour-program-university-8days', category: 'tour', date: '2026-12-08',
    image: '/news/dream-seekers.jpg', published: true,
    title: { mn: 'Dream Seekers — Их сургуулийн кампустай танилцах аялал', en: 'Dream Seekers — University campus exploration', ko: '드림 시커스 — 대학교 캠퍼스 탐방' },
    summary: { mn: 'Сөүл, Кёнги бүсийн их сургуулийн кампус, мэргэжил, соёлтой танилцах 7 шөнө, 8 өдрийн жишиг хөтөлбөр.', en: 'A sample 7-night, 8-day itinerary exploring university campuses, careers and culture around Seoul and Gyeonggi.', ko: '서울·경기 지역의 대학 캠퍼스, 진로 및 문화를 체험하는 7박 8일 예시 일정입니다.' },
    body: { mn: 'Dream Seekers аяллын танилцуулгын жишиг хөтөлбөр. Life Design Camp, их сургуулийн кампус, мэргэжил болон соёлын танилцах үйл ажиллагааг багтаана. Хавсаргасан зурагт өдрийн хуваарийн жишээг харуулав. Огноо, үнэ, бүртгэлийн нөхцөлийг тусад нь баталгаажуулна.', en: 'An illustrative Dream Seekers travel programme featuring Life Design Camp, campus visits, career exploration and cultural activities. The image shows a sample daily itinerary. Confirm dates, prices and booking conditions separately.', ko: '라이프 디자인 캠프, 대학 캠퍼스 방문, 진로 및 문화 체험을 포함하는 드림 시커스 예시 프로그램입니다. 이미지는 일정표 예시이며 날짜, 비용 및 신청 조건은 별도 확인이 필요합니다.' }
  }
];

const categories={all:{mn:'Бүгд',en:'All',ko:'전체'},tour:{mn:'Аялал',en:'Travel',ko:'여행'},company:{mn:'Компанийн мэдээ',en:'Company',ko:'회사 소식'},notice:{mn:'Зарлал',en:'Notice',ko:'공지'}} as const;
export default function NewsPage(){const[lang,setLang]=useLang();const[items,setItems]=useState<News[]>(tourSeedNews);const[filter,setFilter]=useState('all');const[opened,setOpened]=useState<string|null>(null);
useEffect(()=>{let ok=true;fetch('/api/news',{cache:'no-store'}).then(r=>r.json()).then(d=>{if(ok&&Array.isArray(d.news))setItems([...tourSeedNews,...d.news.filter((n:News)=>!tourSeedNews.some(t=>t.id===n.id))])}).catch(()=>{});
// Admin live preview: the editor's unsaved news list replaces the published one inside the preview frame only.
const preview=window.parent!==window&&new URLSearchParams(location.search).has('cms-preview');
const onMessage=(e:MessageEvent)=>{if(e.origin!==location.origin||e.source!==window.parent)return;const m=e.data as {type?:string;news?:unknown;open?:unknown}|null;if(m?.type==='mn-news-preview'&&Array.isArray(m.news)){ok=false;setItems([...tourSeedNews,...(m.news as News[]).filter(n=>!tourSeedNews.some(t=>t.id===n.id))]);if(typeof m.open==='string')setOpened(m.open);}};
if(preview){window.addEventListener('message',onMessage);window.parent.postMessage({type:'mn-cms-preview-ready',path:location.pathname},location.origin);}
return()=>{ok=false;if(preview)window.removeEventListener('message',onMessage)}},[]);
const visible=useMemo(()=>items.filter(n=>n.published&&(!filter||filter==='all'||n.category===filter)),[items,filter]);
const selected=visible.find(n=>n.id===opened);
return <Shell lang={lang} setLang={setLang} active={-1}><SubHero section="news.hero" label="NEWS · MONGOL NAMSHIN" title={pick(lang,'Мэдээ, зарлал','News & notices','소식 및 공지')} description={pick(lang,'Аялал, байгууллагын үйл ажиллагаа, шинэ мэдээлэл.','Travel updates, company news and announcements.','여행 및 회사의 최신 소식과 공지사항.')}/>
 <div className="nm-news-page-nav">
  <PageNav lang={lang} />
</div> {/* MN_ALL_PAGE_TABS_INTEGRATION_20261208 */}
<section className="nm-section nm-news-section" data-mn-section="news.list"><div className="nm-container"><div className="nm-news-intro"><div><p className="nm-eyebrow" data-mn-cms-key="news.list.eyebrow">MONGOL NAMSHIN · NEWS</p><h2 data-mn-cms-key="news.list.title">{pick(lang,'Сүүлийн үеийн мэдээлэл','Latest updates','최신 소식')}</h2></div><div className="nm-news-filters">{Object.entries(categories).map(([k,v])=><button key={k} type="button" className={filter===k?'is-active':''} onClick={()=>setFilter(k)}>{v[lang]}</button>)}</div></div>
{visible.length?<><div className="nm-news-grid">{visible.map(n=><article key={n.id} className="nm-news-card">{n.image?<img src={n.image} alt="" loading="lazy"/>:<div className="nm-news-placeholder" aria-hidden="true">MN</div>}<div className="nm-news-card-body"><span className="nm-news-category">{categories[n.category as keyof typeof categories]?.[lang]||n.category}</span><h3>{n.title[lang]}</h3><p>{n.summary[lang]}</p><div className="nm-news-card-bottom"><time>{n.date}</time><Link href={`/news/${encodeURIComponent(n.id)}`}>{pick(lang,'Дэлгэрэнгүй','Read more','자세히 보기')} ↗</Link></div></div></article>)}</div>{selected&&<article className="mn-tour-news-article" id="news-detail">
  <div className="mn-tour-news-article__top"><span>{categories[selected.category as keyof typeof categories]?.[lang]||selected.category}</span><time>{selected.date}</time></div>
  <h2>{selected.title[lang]}</h2>
  <p>{selected.body[lang]}</p>
  {selected.image&&<img src={selected.image} alt={selected.title[lang]} />}
  {selected.id.startsWith('tour-program-')&&<Link href="/tours" className="mn-tour-news-article__link">{pick(lang,'Хөтөлбөр үзэх','View programmes','프로그램 보기')} ↗</Link>}
</article>}</>:<div className="nm-news-empty">{pick(lang,'Одоогоор нийтлэгдсэн мэдээ алга.','No published updates yet.','현재 게시된 소식이 없습니다.')}</div>}
</div></section></Shell>}
