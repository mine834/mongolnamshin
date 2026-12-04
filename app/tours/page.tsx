"use client";

import { useEffect, useMemo, useState } from "react";
import { Shell, SubHero, useLang, pick, type Lang } from "../../components/site";

const photos = [
  "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1200&q=85",
];

type Tour = {
  id: number;
  cat: "education" | "travel";
  date: string;
  duration: string;
  route: string;
  mn: string;
  en: string;
  ko: string;
  desc: [string, string, string];
  source: string;
  image?: string;
  price?: string;
  itinerary?: string[];
};

const fallbackTours: Tour[] = [
  { id: 1, cat: "education", date: "2026.01.28–02.01", duration: "5 өдөр · 4 шөнө", route: "Инчон · Сөүл", mn: "БНСУ-ын боловсрол, мэргэжлийн танилцах хөтөлбөр", en: "Korea career exploration programme", ko: "한국 교육·진로 탐방 프로그램", desc: ["Life Design, Korea JobWorld, их сургуулийн орчинтой танилцах жишиг хөтөлбөр.", "Sample Life Design, Korea JobWorld and campus visits.", "라이프디자인, 잡월드, 대학 탐방 예시 일정"], source: "Ирүүлсэн 5 өдрийн жишиг хуваарь" },
  { id: 2, cat: "education", date: "12.28–01.04 (жишиг)", duration: "8 өдөр · 7 шөнө", route: "Сөүл · Кампус", mn: "Dream Seekers · Их сургуулийн кампустай танилцах", en: "Dream Seekers · University campus tour", ko: "Dream Seekers · 대학 캠퍼스 탐방", desc: ["Life Design Camp, K-pop, их сургууль, COEX, соёлын аялал.", "Life Design Camp, campus visits, K-pop and culture.", "라이프 디자인 캠프, 대학, K-pop, 문화 체험"], source: "Ирүүлсэн Dream Seekers жишиг хөтөлбөр" },
  { id: 3, cat: "education", date: "12.28–01.04 (жишиг)", duration: "8 өдөр · 7 шөнө", route: "Сөүл · Кёнги", mn: "Dream Seekers · Сөүл, Кёнгид мэргэжилтэй танилцах", en: "Dream Seekers · Career discovery in Seoul", ko: "Dream Seekers · 서울·경기 진로 탐방", desc: ["Life Design Camp, KBS, Korea JobWorld, HiKR Ground.", "Sample programme featuring KBS, Korea JobWorld and HiKR Ground.", "KBS, 한국잡월드, 하이커 그라운드 견학"], source: "Ирүүлсэн Dream Seekers жишиг хөтөлбөр" },
  { id: 4, cat: "education", date: "2027.01.04–08 (эх сурвалж)", duration: "5 өдөр", route: "Инчон → Сөүл → Инчон", mn: "SKY 3 их сургуулийн аялал", en: "SKY 3 University Tour", ko: "SKY 3 대학교 탐방", desc: ["Их сургуулиудын орчин, боловсрол, соёлын аялал.", "University visits, education and cultural activities.", "대학 탐방 및 문화 체험"], source: "K-Gate-ийн жишиг санал" },
  { id: 5, cat: "travel", date: "2027.01.04–08 (эх сурвалж)", duration: "5 өдөр", route: "Инчон → Каннын → Сөүл", mn: "Канвон бүсийн аялал", en: "Gangwon region tour", ko: "강원 지역 여행", desc: ["Кампус, эргийн бүс, соёлын аялал.", "Campus, coastal destinations and culture.", "캠퍼스, 해안 및 문화 관광"], source: "K-Gate-ийн жишиг санал" },
  { id: 6, cat: "education", date: "2027.01.11–19 (эх сурвалж)", duration: "9 өдөр", route: "Инчон → Сэжон → Инчон", mn: "Media Arts өвлийн сургалт", en: "Media Arts winter programme", ko: "미디어아트 겨울 프로그램", desc: ["Медиа урлаг, бүтээлч сургалтын аялал.", "Creative media arts educational programme.", "미디어아트 창작 교육 프로그램"], source: "K-Gate-ийн жишиг санал" },
];

function name(t: Tour, lang: Lang) { return lang === "mn" ? t.mn : lang === "en" ? t.en : t.ko; }
function description(t: Tour, lang: Lang) { return t.desc[lang === "mn" ? 0 : lang === "en" ? 1 : 2]; }

// MN_TOURS_FULLWIDTH_HERO_V1 — Tours hero only; CMS tour data remains untouched.
function ToursFullwidthHero({ lang }: { lang: Lang }) {
  const slides = [
    {
      image: "https://images.unsplash.com/photo-1535189043414-47a3c49a0bed?auto=format&fit=crop&w=2400&q=85",
      title: pick(lang, "Аялал бүр шинэ нээлт", "Every journey, a new discovery", "모든 여행은 새로운 발견"),
      subtitle: pick(lang, "Монгол–Солонгосын аялал, боловсрол, соёлын хөтөлбөрүүд", "Travel, education and culture between Mongolia and Korea", "몽골과 한국을 잇는 여행·교육·문화 프로그램"),
    },
    {
      image: "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=2400&q=85",
      title: pick(lang, "Солонгосыг шинээр нээ", "Discover Korea", "새로운 한국을 만나다"),
      subtitle: pick(lang, "Боловсрол, танилцах аялал, соёлын туршлага", "Educational journeys and cultural experiences", "교육 탐방과 문화 체험"),
    },
    {
      image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2400&q=85",
      title: pick(lang, "Танд тохирсон аялал", "A journey made for you", "당신에게 맞는 여행"),
      subtitle: pick(lang, "Хөтөлбөрүүдтэй танилцаж, бидэнтэй холбогдоорой", "Explore the programmes and get in touch", "프로그램을 둘러보고 문의해 주세요"),
    },
  ];
  const [index, setIndex] = useState(0);
  const current = slides[index];
  const change = (delta: number) => setIndex(i => (i + delta + slides.length) % slides.length);
  return <section className="nm-tours-banner" aria-label={pick(lang, "Аяллын танилцуулга", "Tours banner", "여행 소개")}>
    <div className="nm-tours-banner-image" style={{backgroundImage: `url("${current.image}")`}} role="img" aria-label={current.title}/>
    <div className="nm-tours-banner-overlay" aria-hidden="true"/>
    <div className="nm-tours-banner-copy" aria-live="polite">
      <span className="nm-tours-banner-overline">GOOD MORNING TOUR · MONGOL NAMSHIN</span>
      <h1>{current.title}</h1>
      <p>{current.subtitle}</p>
      <a href="#programmes" className="nm-tours-banner-link">{pick(lang,"Аяллуудыг үзэх","Explore tours","여행 둘러보기")} <span aria-hidden="true">↗</span></a>
    </div>
    <button type="button" className="nm-tours-banner-arrow nm-tours-banner-prev" aria-label={pick(lang,"Өмнөх зураг","Previous slide","이전 이미지")} onClick={()=>change(-1)}>‹</button>
    <button type="button" className="nm-tours-banner-arrow nm-tours-banner-next" aria-label={pick(lang,"Дараагийн зураг","Next slide","다음 이미지")} onClick={()=>change(1)}>›</button>
    <div className="nm-tours-banner-dots" aria-label={pick(lang,"Зургийн сонголт","Choose slide","슬라이드 선택")}>
      {slides.map((s,i)=><button key={i} type="button" aria-label={`${i+1} / ${slides.length}`} aria-current={i===index?"true":undefined} onClick={()=>setIndex(i)}/>)}
    </div>
  </section>;
}

export default function ToursPage() {
  const [lang, setLang] = useLang();
  const [tours, setTours] = useState<Tour[]>(fallbackTours);
  // MN LIVE ITINERARY EDITOR V1: the admin itinerary overrides tour CMS data.
  useEffect(() => {
    let cancelled=false;
    void Promise.allSettled([
      fetch('/api/tours',{cache:'no-store'}).then(r=>r.json()),
      fetch('/api/cms?route=%2Ftours&lang=mn',{cache:'no-store'}).then(r=>r.json())
    ]).then(([tourResult,cmsResult])=>{
      if(cancelled)return;
      const published=tourResult.status==='fulfilled' && tourResult.value?.ok && Array.isArray(tourResult.value.tours)
        ? tourResult.value.tours as Tour[] : fallbackTours;
      const rows=cmsResult.status==='fulfilled' && cmsResult.value?.ok && Array.isArray(cmsResult.value.records)
        ? cmsResult.value.records as Array<{kind:string;source:string;value:string}> : [];
      const overrides=new Map<number,string[]>();
      for(const row of rows){
        if(row.kind!=='text'||!row.source.startsWith('__MN_TOUR_ITINERARY_V1__:'))continue;
        const id=Number(row.source.slice('__MN_TOUR_ITINERARY_V1__:'.length));
        if(!Number.isSafeInteger(id))continue;
        try{const parsed:unknown=JSON.parse(row.value);if(Array.isArray(parsed)&&parsed.every(v=>typeof v==='string'))overrides.set(id,parsed as string[]);}catch{}
      }
      setTours(published.map(t=>overrides.has(t.id)?{...t,itinerary:overrides.get(t.id)}:t));
    });
    return()=>{cancelled=true;};
  }, []);
  const [activeId, setActiveId] = useState(1);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Only the confirmed public programme is currently shown. All six stay in CMS.
  const filtered = useMemo(() => tours.filter(t => t.id === 2), [tours]);

  const activeIndex = Math.max(0, filtered.findIndex(t => t.id === activeId));
  const active = filtered[activeIndex];

  useEffect(() => {
    if (filtered.length && !filtered.some(t => t.id === activeId)) {
      setActiveId(filtered[0].id);
      setDetailsOpen(false);
    }
  }, [filtered, activeId]);

  function select(id: number) { setActiveId(id); setDetailsOpen(false); }

  return <Shell lang={lang} setLang={setLang} active={0}>
    <ToursFullwidthHero lang={lang} />

    <section className="nm-section nm-night nm-expedition-section" id="programmes">
      <div className="nm-container">
        <div className="nm-section-header nm-expedition-heading">
          <div><div className="nm-eyebrow">GOOD MORNING TOUR / EDUCATIONAL TRAVEL</div><h2 className="nm-section-title">{pick(lang, "Хөтөлбөрүүд", "Travel programmes", "여행 프로그램")}</h2></div>
        </div>

        {filtered.length ? <>
          <div className="nm-expedition-deck" aria-label={pick(lang,"Аяллын зураг сонгох","Select a tour","여행 선택")}>
            {filtered.map((t,index) => {
              const expanded = active?.id === t.id;
              return <button key={t.id} type="button" className={`nm-expedition-panel ${expanded?"is-active":""}`} onClick={()=>select(t.id)} aria-pressed={expanded} aria-label={name(t,lang)}>
                <img src={t.image || photos[(t.id-1) % photos.length]} alt="" loading={index>2?"lazy":"eager"} onError={e=>{const image=e.currentTarget;if(!image.dataset.fallback){image.dataset.fallback="true";image.src=photos[0];}}}/>
                <span className="nm-expedition-shade" aria-hidden="true"/>
                <span className="nm-expedition-number">{String(t.id).padStart(2,"0")}</span>
                <span className="nm-expedition-mini">{name(t,lang)}</span>
                {expanded && <span className="nm-expedition-feature">
                  <span className="nm-expedition-kicker">{t.cat==="education"?"EDUCATIONAL TRAVEL":"TRAVEL"}</span>
                  <strong>{name(t,lang)}</strong>
                  <small>{t.date} · {t.duration}</small>
                </span>}
              </button>;
            })}
          </div>
          {active && <div className="nm-expedition-detail nm-programme-card" key={active.id}>
            <div className="nm-expedition-detailtext">
              <div className="nm-eyebrow nm-programme-label">{active.cat==="education"?"EDUCATIONAL TRAVEL":"TRAVEL"} · {String(active.id).padStart(2,"0")}</div>
              <h3>{name(active,lang)}</h3>
              <p>{description(active,lang)}</p>
              <div className="nm-expedition-meta"><span>{active.date}</span><span>{active.duration}</span><span>{active.route}</span>{active.price && <span>{active.price}</span>}</div>
            </div>
            <button className="nm-btn nm-expedition-detailbutton" type="button" onClick={()=>setDetailsOpen(v=>!v)} aria-expanded={detailsOpen} aria-controls={`nm-programme-itinerary-${active.id}`}>
              {pick(lang,"Хөтөлбөр үзэх","View programme","일정 보기")} {detailsOpen?"−":"↗"}
            </button>
            {detailsOpen && <div className="nm-programme-itinerary" id={`nm-programme-itinerary-${active.id}`}>
              <h4>{pick(lang,"Өдрийн хөтөлбөр","Day-by-day programme","일자별 일정")}</h4>
              {active.itinerary?.some(day=>day.trim()) ? (
                <ol className="nm-programme-days">
                  {active.itinerary.filter(day=>day.trim()).map((day,i)=><li key={`${active.id}-${i}`}><span className="nm-programme-day-number">{String(i+1).padStart(2,"0")}</span><span>{day}</span></li>)}
                </ol>
              ) : <p>{pick(lang,"Энэ аяллын өдрийн дэлгэрэнгүй хөтөлбөр хараахан нийтлэгдээгүй байна.","The detailed day-by-day itinerary has not been published yet.","상세 일정은 아직 게시되지 않았습니다.")}</p>}
            </div>}
          </div>}
        </> : <p className="nm-expedition-empty">{pick(lang,"Илэрц олдсонгүй.","No programmes found.","검색 결과가 없습니다.")}</p>}
      </div>
    </section>

    <section className="nm-section nm-cream"><div className="nm-container nm-cta"><h2>{pick(lang,"Танд тохирсон аялал төлөвлөе.","Plan a journey that fits you.","원하는 여행을 함께 기획해요.")}</h2><a href="/contact">{pick(lang,"Холбоо барих","Contact us","문의하기")} ↗</a></div></section>
  </Shell>;
}
