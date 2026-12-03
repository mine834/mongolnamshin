"use client";
import { useState } from "react";
import { Shell,SubHero,useLang,pick, type Lang } from "../../components/site";
const photos=[
 "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1000&q=85",
 "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1000&q=85",
 "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=85",
 "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1000&q=85",
 "https://images.unsplash.com/photo-1538485399081-7c897b6075b7?auto=format&fit=crop&w=1000&q=85",
 "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1000&q=85",
];
type T={id:number,cat:"education"|"travel",date:string,duration:string,route:string,mn:string,en:string,ko:string,desc:[string,string,string],source:string};
const tours:T[]=[
 {id:1,cat:"education",date:"2026.01.28–02.01",duration:"5 өдөр · 4 шөнө",route:"Инчон · Сөүл",mn:"БНСУ-ын боловсрол, мэргэжлийн танилцах хөтөлбөр",en:"Korea career exploration programme",ko:"한국 교육·진로 탐방 프로그램",desc:["Life Design, Korea JobWorld, их сургуулийн орчинтой танилцах жишиг хөтөлбөр.","Sample Life Design, Korea JobWorld and campus visits.","라이프디자인, 잡월드, 대학 탐방 예시 일정"],source:"Ирүүлсэн 5 өдрийн жишиг хуваарь"},
 {id:2,cat:"education",date:"12.28–01.04 (жишиг)",duration:"8 өдөр · 7 шөнө",route:"Сөүл · Кампус",mn:"Dream Seekers · Их сургуулийн кампустай танилцах",en:"Dream Seekers · University campus tour",ko:"Dream Seekers · 대학 캠퍼스 탐방",desc:["Life Design Camp, K-pop, их сургууль, COEX, соёлын аялал.","Life Design Camp, campus visits, K-pop and culture.","라이프 디자인 캠프, 대학, K-pop, 문화 체험"],source:"Ирүүлсэн Dream Seekers жишиг хөтөлбөр"},
 {id:3,cat:"education",date:"12.28–01.04 (жишиг)",duration:"8 өдөр · 7 шөнө",route:"Сөүл · Кёнги",mn:"Dream Seekers · Сөүл, Кёнгид мэргэжилтэй танилцах",en:"Dream Seekers · Career discovery in Seoul",ko:"Dream Seekers · 서울·경기 진로 탐방",desc:["Life Design Camp, KBS, Korea JobWorld, HiKR Ground.","Sample programme featuring KBS, Korea JobWorld and HiKR Ground.","KBS, 한국잡월드, 하이커 그라운드 견학"],source:"Ирүүлсэн Dream Seekers жишиг хөтөлбөр"},
 {id:4,cat:"education",date:"2027.01.04–08 (эх сурвалж)",duration:"5 өдөр",route:"Инчон → Сөүл → Инчон",mn:"SKY 3 их сургуулийн аялал",en:"SKY 3 University Tour",ko:"SKY 3 대학교 탐방",desc:["Их сургуулиудын орчин, боловсрол, соёлын аялал.","University visits, education and cultural activities.","대학 탐방 및 문화 체험"],source:"K-Gate-ийн жишиг санал"},
 {id:5,cat:"travel",date:"2027.01.04–08 (эх сурвалж)",duration:"5 өдөр",route:"Инчон → Каннын → Сөүл",mn:"Канвон бүсийн аялал",en:"Gangwon region tour",ko:"강원 지역 여행",desc:["Кампус, эргийн бүс, соёлын аялал.","Campus, coastal destinations and culture.","캠퍼스, 해안 및 문화 관광"],source:"K-Gate-ийн жишиг санал"},
 {id:6,cat:"education",date:"2027.01.11–19 (эх сурвалж)",duration:"9 өдөр",route:"Инчон → Сэжон → Инчон",mn:"Media Arts өвлийн сургалт",en:"Media Arts winter programme",ko:"미디어아트 겨울 프로그램",desc:["Медиа урлаг, бүтээлч сургалтын аялал.","Creative media arts educational programme.","미디어아트 창작 교육 프로그램"],source:"K-Gate-ийн жишиг санал"},
];
export default function ToursPage(){
 const [lang,setLang]=useLang();const [cat,setCat]=useState("all");const [term,setTerm]=useState("");const [open,setOpen]=useState<number|null>(null);
 const filtered=tours.filter(t=>(cat==="all"||t.cat===cat)&&([t.mn,t.en,t.ko,t.route].join(" ").toLowerCase().includes(term.toLowerCase())));
 return <Shell lang={lang} setLang={setLang} active={0}>
  <SubHero label="TRAVEL PROGRAMMES" title={pick(lang,"Аяллууд","Tours","여행 상품")} description={pick(lang,"Боловсрол, аялал жуулчлал, соёлын жишиг хөтөлбөрүүд.","Sample education, travel and cultural itineraries.","교육·관광·문화 체험 예시 일정입니다.")} photo="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2200&q=85"/>
  <section className="nm-section nm-night"><div className="nm-container">
   <div className="nm-section-header"><div><div className="nm-eyebrow">GOOD MORNING TOUR / EDUCATIONAL TRAVEL</div><h2 className="nm-section-title">{pick(lang,"Хөтөлбөрүүд","Travel programmes","여행 프로그램")}</h2></div><p>{pick(lang,"Эдгээр нь танилцуулга, жишиг хөтөлбөрүүд. Шинэ захиалгын үнэ болон баталгаат тов биш.","Illustrative itineraries, not confirmed current departures or prices.","일정 예시이며 현재 확정된 출발일이나 가격이 아닙니다.")}</p></div>
   <div className="nm-tags" style={{marginBottom:22}}>{[["all",pick(lang,"Бүх аялал","All tours","전체")],["education",pick(lang,"Сургууль, боловсрол","Education","교육")],["travel",pick(lang,"Аялал жуулчлал","Travel","관광")]].map(([id,label])=><button type="button" className={`nm-pill ${cat===id?"selected":""}`} onClick={()=>setCat(id)} key={id}>{label}</button>)}</div>
   <input type="search" value={term} onChange={e=>setTerm(e.target.value)} placeholder={pick(lang,"Аяллын нэрээр хайх...","Search tours...","여행 검색...")} aria-label="Search tours" style={{padding:"14px 18px",marginBottom:26,width:"min(100%,450px)",borderRadius:12,border:"1px solid #c4d0dc",color:"#182b37"}}/>
   <div className="nm-grid nm-grid-3">{filtered.map(t=><article className="nm-card nm-tourcard" key={t.id} style={{color:"#132331"}}><img className="nm-tourcard-photo" src={photos[t.id-1]} alt="Korea travel destination"/><div className="nm-tourcard-body"><span className="nm-tourcard-type">{t.cat==="education"?"EDUCATIONAL TRAVEL":"TRAVEL"} · {t.source}</span><h3>{t[lang]}</h3><p>{t.desc[lang==="mn"?0:lang==="en"?1:2]}</p><p>{t.date} · {t.duration}</p><button className="nm-btn" type="button" aria-expanded={open===t.id} onClick={()=>setOpen(open===t.id?null:t.id)}>{pick(lang,"Хөтөлбөр үзэх","View details","자세히 보기")} ↗</button>{open===t.id&&<div className="nm-detail"><p><b>{pick(lang,"Маршрут","Route","경로")}:</b> {t.route}</p><p>{t.desc[lang==="mn"?0:lang==="en"?1:2]}</p><p>{pick(lang,"Баталгаат үнэ, бүртгэл болон шинэ огноог лавлана уу.","Please confirm dates and pricing before booking.","예약 전 날짜와 요금을 확인해 주세요.")}</p><a href="/contact" style={{textDecoration:"underline"}}>{NAVLABEL(lang)} ↗</a></div>}</div></article>)}</div>
   {filtered.length===0&&<p>{pick(lang,"Илэрц олдсонгүй.","No programmes found.","검색 결과가 없습니다.")}</p>}
  </div></section><section className="nm-section nm-cream"><div className="nm-container nm-cta"><h2>{pick(lang,"Танд тохирсон аялал төлөвлөе.","Plan a journey that fits you.","원하는 여행을 함께 기획해요.")}</h2><a href="/contact">{pick(lang,"Холбоо барих","Contact us","문의하기")} ↗</a></div></section>
 </Shell>
}
function NAVLABEL(lang:Lang){return pick(lang,"Холбоо барих","Contact us","문의하기")}
