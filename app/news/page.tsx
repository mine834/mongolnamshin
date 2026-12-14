"use client";
import "./tour-news.css";
import {useEffect,useMemo,useState} from 'react';
import PageNav from "../../components/PageNav";

import Link from 'next/link';
import {Shell,SubHero,useLang,pick,type Lang} from '../../components/site';
import { tourSeedNews, type News } from '../../lib/news-public';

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
