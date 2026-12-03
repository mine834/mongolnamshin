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
  useEffect(() => {
    let cancelled = false;
    fetch('/api/tours', { cache: 'no-store' })
      .then(async res => { if (!res.ok) throw new Error('CMS unavailable'); return res.json(); })
      .then(data => { if (!cancelled && data.ok && Array.isArray(data.tours)) setTours(data.tours); })
      .catch(() => { /* Keep the previously published tour data on network errors. */ });
    return () => { cancelled = true; };
  }, []);
  const [cat, setCat] = useState("all");
  const [term, setTerm] = useState("");
  const [activeId, setActiveId] = useState(1);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const filtered = useMemo(() => tours.filter(t =>
    (cat === "all" || t.cat === cat) &&
    [t.mn, t.en, t.ko, t.route].join(" ").toLowerCase().includes(term.toLowerCase())
  ), [cat, term, tours]);

  const activeIndex = Math.max(0, filtered.findIndex(t => t.id === activeId));
  const active = filtered[activeIndex];

  useEffect(() => {
    if (filtered.length && !filtered.some(t => t.id === activeId)) {
      setActiveId(filtered[0].id);
      setDetailsOpen(false);
    }
  }, [filtered, activeId]);

  function select(id: number) { setActiveId(id); setDetailsOpen(false); }
  function step(direction: number) {
    if (!filtered.length) return;
    select(filtered[(activeIndex + direction + filtered.length) % filtered.length].id);
  }

  return <Shell lang={lang} setLang={setLang} active={0}>
    <ToursFullwidthHero lang={lang} />

    <section className="nm-section nm-night nm-expedition-section" id="programmes">
      <div className="nm-container">
        <div className="nm-section-header nm-expedition-heading">
          <div><div className="nm-eyebrow">GOOD MORNING TOUR / EDUCATIONAL TRAVEL</div><h2 className="nm-section-title">{pick(lang, "Хөтөлбөрүүд", "Travel programmes", "여행 프로그램")}</h2></div>
        </div>

        <div className="nm-tags nm-expedition-filters" role="group" aria-label={pick(lang,"Аяллын ангилал","Tour categories","여행 종류")}>
          {([
            ["all",pick(lang,"Бүх аялал","All tours","전체")],
            ["education",pick(lang,"Сургууль, боловсрол","Education","교육")],
            ["travel",pick(lang,"Аялал жуулчлал","Travel","관광")]
          ] as [string,string][]).map(([id,label]) => <button key={id} type="button" className={`nm-pill ${cat===id?"selected":""}`} aria-pressed={cat===id} onClick={() => setCat(id)}>{label}</button>)}
        </div>

        <div className="nm-expedition-topline">
          <label className="nm-expedition-search">
            <span className="nm-sr-only">{pick(lang,"Аяллын нэрээр хайх","Search tours","여행 검색")}</span>
            <input type="search" value={term} onChange={e=>setTerm(e.target.value)} placeholder={pick(lang,"Аяллын нэрээр хайх...","Search programmes...","여행 검색...")} />
          </label>
          <div className="nm-expedition-controls">
            <span aria-live="polite">{filtered.length ? `${String(activeIndex+1).padStart(2,"0")} / ${String(filtered.length).padStart(2,"0")}` : "00 / 00"}</span>
            <button type="button" aria-label={pick(lang,"Өмнөх аялал","Previous tour","이전 여행")} disabled={!filtered.length} onClick={()=>step(-1)}>←</button>
            <button type="button" aria-label={pick(lang,"Дараагийн аялал","Next tour","다음 여행")} disabled={!filtered.length} onClick={()=>step(1)}>→</button>
          </div>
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
          {active && <div className="nm-expedition-detail" key={active.id}>
            <div className="nm-expedition-detailtext">
              <div className="nm-eyebrow">{active.cat==="education"?"EDUCATIONAL TRAVEL":"TRAVEL"} · {String(active.id).padStart(2,"0")}</div>
              <h3>{name(active,lang)}</h3>
              <p>{description(active,lang)}</p>
              <div className="nm-expedition-meta"><span>{active.date}</span><span>{active.duration}</span><span>{active.route}</span>{active.price && <span>{active.price}</span>}</div>
            </div>
            <button className="nm-btn nm-expedition-detailbutton" type="button" onClick={()=>setDetailsOpen(!detailsOpen)} aria-expanded={detailsOpen}>
              {pick(lang,"Хөтөлбөр үзэх","View details","자세히 보기")} {detailsOpen?"−":"↗"}
            </button>
          </div>}
          {active && detailsOpen && <div className="nm-expedition-expanded">
            <h4>{pick(lang,"Хөтөлбөрийн мэдээлэл","Programme information","프로그램 안내")}</h4>
            <p>{description(active,lang)}</p>
            <p><b>{pick(lang,"Маршрут","Route","경로")}:</b> {active.route}</p>
            {active.itinerary?.length ? <ul>{active.itinerary.filter(Boolean).map((day,i)=><li key={i}>{day}</li>)}</ul> : null}
            <p>{pick(lang,"Эх сурвалжийн жишиг хөтөлбөр. Үнэ, шинэ гарах өдөр болон бүртгэлийн нөхцөлийг тусад нь баталгаажуулна.","This is an illustrative itinerary. Confirm current dates, price and registration separately.","예시 일정입니다. 날짜, 요금, 접수 조건은 별도 확인이 필요합니다.")}</p>
            <a href="/contact" className="nm-expedition-contact">{pick(lang,"Холбоо барих","Contact us","문의하기")} ↗</a>
          </div>}
        </> : <p className="nm-expedition-empty">{pick(lang,"Илэрц олдсонгүй.","No programmes found.","검색 결과가 없습니다.")}</p>}
      </div>
    </section>

    <section className="nm-section nm-cream"><div className="nm-container nm-cta"><h2>{pick(lang,"Танд тохирсон аялал төлөвлөе.","Plan a journey that fits you.","원하는 여행을 함께 기획해요.")}</h2><a href="/contact">{pick(lang,"Холбоо барих","Contact us","문의하기")} ↗</a></div></section>
  </Shell>;
}
