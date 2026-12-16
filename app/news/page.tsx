"use client";
import {useEffect,useMemo,useState} from 'react';
import { SectionHead } from "../../components/mn-ui";

import Link from 'next/link';
import {Shell,SubHero,useLang,pick,type Lang} from '../../components/site';
import { tourSeedNews, type News } from '../../lib/news-public';
import { NEWS_COMPANIES, NEWS_COMPANY_LABEL, isNewsCompany, newsCategoryLabel, newsCompanyOf } from '../../lib/news-shared';

// Filter by company (Admin → Мэдээ, “Холбогдох компани”); each card shows its company and category.
const ALL={mn:'Бүгд',en:'All',ko:'전체'} as const;
const chip=(n:News,lang:Lang)=>[NEWS_COMPANY_LABEL[newsCompanyOf(n)][lang],newsCategoryLabel(n.category,lang)].filter(Boolean).join(' · ');
export default function NewsPage(){const[lang,setLang]=useLang();const[items,setItems]=useState<News[]>(tourSeedNews);const[filter,setFilter]=useState('all');const[opened,setOpened]=useState<string|null>(null);
// ?company=balida (from a company page's “All news”) preselects that company.
// eslint-disable-next-line react-hooks/set-state-in-effect
useEffect(()=>{const c=new URLSearchParams(location.search).get('company');if(isNewsCompany(c))setFilter(c);},[]);
useEffect(()=>{let ok=true;fetch('/api/news',{cache:'no-store'}).then(r=>r.json()).then(d=>{if(ok&&Array.isArray(d.news))setItems([...tourSeedNews,...d.news.filter((n:News)=>!tourSeedNews.some(t=>t.id===n.id))])}).catch(()=>{});
// Admin live preview: the editor's unsaved news list replaces the published one inside the preview frame only.
const preview=window.parent!==window&&new URLSearchParams(location.search).has('cms-preview');
const onMessage=(e:MessageEvent)=>{if(e.origin!==location.origin||e.source!==window.parent)return;const m=e.data as {type?:string;news?:unknown;open?:unknown}|null;if(m?.type==='mn-news-preview'&&Array.isArray(m.news)){ok=false;setItems([...tourSeedNews,...(m.news as News[]).filter(n=>!tourSeedNews.some(t=>t.id===n.id))]);if(typeof m.open==='string')setOpened(m.open);}};
if(preview){window.addEventListener('message',onMessage);window.parent.postMessage({type:'mn-cms-preview-ready',path:location.pathname},location.origin);}
return()=>{ok=false;if(preview)window.removeEventListener('message',onMessage)}},[]);
const visible=useMemo(()=>items.filter(n=>n.published&&(!filter||filter==='all'||newsCompanyOf(n)===filter)).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),[items,filter]);
const selected=visible.find(n=>n.id===opened);
return <Shell lang={lang} setLang={setLang} active={-1}><SubHero section="news.hero" label="NEWS · MONGOL NAMSHIN" title={pick(lang,'Мэдээ, зарлал','News & notices','소식 및 공지')} description={pick(lang,'Аялал, байгууллагын үйл ажиллагаа, шинэ мэдээлэл.','Travel updates, company news and announcements.','여행 및 회사의 최신 소식과 공지사항.')}/>
<main className="mnp"><section className="mnp-section" data-mn-section="news.list"><div className="mnp-wrap">
 <div className="mnp-news-bar"><div><p className="mnp-eyebrow" data-mn-cms-key="news.list.eyebrow">MONGOL NAMSHIN · NEWS</p><SectionHead titleKey="news.list.title" title={pick(lang,'Сүүлийн үеийн мэдээлэл','Latest updates','최신 소식')}/></div>
  <div className="mnp-filters" role="group" aria-label={pick(lang,'Компаниар шүүх','Filter by company','회사별 보기')}>{(['all',...NEWS_COMPANIES] as const).map(k=><button key={k} type="button" className={filter===k?'is-active':''} aria-pressed={filter===k} onClick={()=>setFilter(k)}>{k==='all'?ALL[lang]:NEWS_COMPANY_LABEL[k][lang]}</button>)}</div></div>
{visible.length?<><div className="mnp-grid mnp-news-grid">{visible.map(n=><article key={n.id} className="mnp-card mnp-news-card">
  <div className="mnp-news-media">{n.image?<img src={n.image} alt="" loading="lazy"/>:<b aria-hidden="true">MN</b>}</div>
  <div className="mnp-news-body">
   <div className="mnp-news-meta"><span className="mnp-chip">{chip(n,lang)}</span><time dateTime={n.date}>{n.date}</time></div>
   <h3><Link href={`/news/${encodeURIComponent(n.id)}`}>{n.title[lang]}</Link></h3>
   <p>{n.summary[lang]}</p>
   <span className="mnp-link" aria-hidden="true">{pick(lang,'Дэлгэрэнгүй','Read more','자세히 보기')} →</span>
  </div></article>)}</div>
{selected&&<article className="mnp-article mnp-article-inline" id="news-detail">
  <div className="mnp-news-meta"><span className="mnp-chip">{chip(selected,lang)}</span><time dateTime={selected.date}>{selected.date}</time></div>
  <h2 className="mnp-article-title">{selected.title[lang]}</h2>
  <div className="mnp-article-body">{selected.body[lang]}</div>
  {selected.image&&<figure><img src={selected.image} alt={selected.title[lang]} /></figure>}
  {selected.id.startsWith('tour-program-')&&<Link href="/tours" className="mnp-btn">{pick(lang,'Хөтөлбөр үзэх','View programmes','프로그램 보기')} →</Link>}
</article>}</>:<p className="mnp-empty">{pick(lang,'Одоогоор нийтлэгдсэн мэдээ алга.','No published updates yet.','현재 게시된 소식이 없습니다.')}</p>}
</div></section></main></Shell>}
