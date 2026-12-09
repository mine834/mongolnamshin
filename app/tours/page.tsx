"use client";

import { CmsTree, useCmsData } from "../../components/MnCmsRender"; // MN_CMS_DECLARATIVE_V1
import { ITINERARY } from "../../lib/cms-shared";
import { useEffect, useMemo, useState } from "react";
import PageNav from "../../components/PageNav";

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
  tags?: string[];
  published?: boolean;
};

const fallbackTours: Tour[] = [
  { id: 1, cat: "education", date: "2026.01.28–02.01", duration: "5 өдөр · 4 шөнө", route: "Инчон · Сөүл", mn: "БНСУ-ын боловсрол, мэргэжлийн танилцах хөтөлбөр", en: "Korea career exploration programme", ko: "한국 교육·진로 탐방 프로그램", desc: ["Life Design, Korea JobWorld, их сургуулийн орчинтой танилцах жишиг хөтөлбөр.", "Sample Life Design, Korea JobWorld and campus visits.", "라이프디자인, 잡월드, 대학 탐방 예시 일정"], source: "Ирүүлсэн 5 өдрийн жишиг хуваарь" },
  { id: 2, cat: "education", date: "12.28–01.04 (жишиг)", duration: "8 өдөр · 7 шөнө", route: "Сөүл · Кампус", mn: "Dream Seekers · Их сургуулийн кампустай танилцах", en: "Dream Seekers · University campus tour", ko: "Dream Seekers · 대학 캠퍼스 탐방", desc: ["Life Design Camp, K-pop, их сургууль, COEX, соёлын аялал.", "Life Design Camp, campus visits, K-pop and culture.", "라이프 디자인 캠프, 대학, K-pop, 문화 체험"], source: "Ирүүлсэн Dream Seekers жишиг хөтөлбөр" },
  { id: 3, cat: "education", date: "12.28–01.04 (жишиг)", duration: "8 өдөр · 7 шөнө", route: "Сөүл · Кёнги", mn: "Dream Seekers · Сөүл, Кёнгид мэргэжилтэй танилцах", en: "Dream Seekers · Career discovery in Seoul", ko: "Dream Seekers · 서울·경기 진로 탐방", desc: ["Life Design Camp, KBS, Korea JobWorld, HiKR Ground.", "Sample programme featuring KBS, Korea JobWorld and HiKR Ground.", "KBS, 한국잡월드, 하이커 그라운드 견학"], source: "Ирүүлсэн Dream Seekers жишиг хөтөлбөр" },
  { id: 4, cat: "education", date: "2027.01.04–08 (эх сурвалж)", duration: "5 өдөр", route: "Инчон → Сөүл → Инчон", mn: "SKY 3 их сургуулийн аялал", en: "SKY 3 University Tour", ko: "SKY 3 대학교 탐방", desc: ["Их сургуулиудын орчин, боловсрол, соёлын аялал.", "University visits, education and cultural activities.", "대학 탐방 및 문화 체험"], source: "K-Gate-ийн жишиг санал" },
  { id: 5, cat: "travel", date: "2027.01.04–08 (эх сурвалж)", duration: "5 өдөр", route: "Инчон → Каннын → Сөүл", mn: "Канвон бүсийн аялал", en: "Gangwon region tour", ko: "강원 지역 여행", desc: ["Кампус, эргийн бүс, соёлын аялал.", "Campus, coastal destinations and culture.", "캠퍼스, 해안 및 문화 관광"], source: "K-Gate-ийн жишиг санал" },
  { id: 6, cat: "education", date: "2027.01.11–19 (эх сурвалж)", duration: "9 өдөр", route: "Инчон → Сэжон → Инчон", mn: "Media Arts өвлийн сургалт", en: "Media Arts winter programme", ko: "미디어아트 겨울 프로그램", desc: ["Медиа урлаг, бүтээлч сургалтын аялал.", "Creative media arts educational programme.", "미디어아트 창작 교육 프로그램"], source: "K-Gate-ийн жишиг санал" },
];

// The card photo chosen for the live site; legacy Unsplash placeholders in the data keep showing it.
const DEFAULT_TOUR_IMAGE = "https://wteewpjlvjfyfjwvqjhe.supabase.co/storage/v1/object/public/mn-cms-media/1796371706475-ccdfe518aaef.jpeg";
function tourImage(t: Tour) { return t.image && !/^https:\/\/images\.unsplash\.com\//.test(t.image) ? t.image : DEFAULT_TOUR_IMAGE; }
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
  return <section className="nm-tours-banner" data-mn-section="tours.hero" aria-label={pick(lang, "Аяллын танилцуулга", "Tours banner", "여행 소개")}>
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


// Language-specific tour labels; original CMS values remain unchanged.
function tourMeta(value: string, lang: Lang): string {
  if (lang === "mn") return value;

  const translations: Record<string, [string, string]> = {
    "8 өдөр · 7 шөнө": ["8 days · 7 nights", "8일 · 7박"],
    "Сөүл · Кампус": ["Seoul · Campus", "서울 · 캠퍼스"],
    "Сөүл · Кёнги": ["Seoul · Gyeonggi", "서울 · 경기"],
  };

  const known = translations[value.trim()];
  if (known) return known[lang === "en" ? 0 : 1];

  let result = value
    .replace(/(\d+)\s*өдөр/g, (_, n) =>
      lang === "en" ? `${n} days` : `${n}일`)
    .replace(/(\d+)\s*шөнө/g, (_, n) =>
      lang === "en" ? `${n} nights` : `${n}박`)
    .replace(/\(жишиг\)/g,
      lang === "en" ? "(sample)" : "(예시)")
    .replace(/\(эх сурвалж\)/g,
      lang === "en" ? "(source)" : "(출처)");

  const places: Record<string, [string, string]> = {
    "Сөүл": ["Seoul", "서울"],
    "Инчон": ["Incheon", "인천"],
    "Кампус": ["Campus", "캠퍼스"],
    "Кёнги": ["Gyeonggi", "경기"],
    "Каннын": ["Gangneung", "강릉"],
    "Сэжон": ["Sejong", "세종"],
  };

  result = result.replace(
    /Сөүл|Инчон|Кампус|Кёнги|Каннын|Сэжон/g,
    place => places[place][lang === "en" ? 0 : 1]
  );

  return result;
}

export default function ToursPage() {
  const [lang, setLang] = useLang();
  const [tours, setTours] = useState<Tour[]>(fallbackTours);
  const cms = useCmsData();
  // Published tour list (GitHub data). In the admin preview the editor's draft list is used instead.
  useEffect(() => {
    let cancelled=false;
    fetch('/api/tours',{cache:'no-store'}).then(r=>r.json()).then(result=>{
      if(!cancelled && result?.ok && Array.isArray(result.tours)) setTours(result.tours as Tour[]);
    }).catch(()=>{});
    const preview = window.parent !== window && new URLSearchParams(location.search).has('cms-preview');
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== window.parent) return;
      const msg = event.data as { type?: string; tours?: unknown } | null;
      if (msg?.type === 'mn-tours-preview' && Array.isArray(msg.tours)) { cancelled = true; setTours(msg.tours as Tour[]); }
    };
    // The page can hydrate after the layout announced itself, so ask the editor to (re)send the draft list.
    if (preview) { window.addEventListener('message', onMessage); window.parent.postMessage({ type: 'mn-cms-preview-ready', path: location.pathname }, location.origin); }
    return()=>{cancelled=true; if (preview) window.removeEventListener('message', onMessage);};
  }, []);
  // MN LIVE ITINERARY EDITOR V1: day-by-day overrides saved in the CMS, per language.
  // A language without its own itinerary keeps showing the MN itinerary (existing behaviour).
  const itineraries = useMemo(() => {
    const collect = (l: Lang) => {
      const map = new Map<number, string[]>();
      for (const row of (cms[l] || [])) {
        if (row.route !== '/tours' || row.kind !== 'text' || !row.source.startsWith(ITINERARY)) continue;
        const id = Number(row.source.slice(ITINERARY.length));
        try { const parsed: unknown = JSON.parse(row.value); if (Number.isSafeInteger(id) && Array.isArray(parsed) && parsed.every(v => typeof v === 'string')) map.set(id, parsed as string[]); } catch {}
      }
      return map;
    };
    return { own: collect(lang), mn: collect('mn') };
  }, [cms, lang]);
  const [openId, setOpenId] = useState<number | null>(null);

  // Existing sample tours remain unpublished; editors can explicitly publish them.
  // The previously public Dream Seekers tour remains visible without migration.
  const filtered = useMemo(
    () => tours.filter(t => t.published === true || (t.published === undefined && t.id === 2)),
    [tours]
  );

  return <CmsTree route="/tours" lang={lang}><Shell lang={lang} setLang={setLang} active={0}>
    <ToursFullwidthHero lang={lang} />
 <PageNav lang={lang} /> {/* MN_ALL_PAGE_TABS_INTEGRATION_20261208 */}

    <section className="nm-section nm-night nm-expedition-section" id="programmes" data-mn-section="tours.programmes">
      <div className="nm-container">
        <div className="nm-section-header nm-expedition-heading">
          <div>
            <div className="nm-eyebrow" data-mn-cms-key="tours.programmes.eyebrow">GOOD MORNING TOUR / EDUCATIONAL TRAVEL</div>
            <h2 className="nm-section-title" data-mn-cms-key="tours.programmes.title">{pick(lang, "Аялал бүр шинэ боломж", "Every journey opens new possibilities", "모든 여행이 새로운 가능성을 엽니다")}</h2>
            <p className="nm-reference-intro" data-mn-cms-key="tours.programmes.intro">{pick(lang,
              "Их сургуулийн танилцах аялал, боловсрол, соёлын хөтөлбөрүүдтэй танилцаарай.",
              "Explore university visits, educational journeys and cultural travel programmes.",
              "대학 탐방과 교육·문화 여행 프로그램을 소개합니다.")}</p>
          </div>
        </div>

        {filtered.length ? <div className="nm-tour-features">
          {filtered.map((t, index) => {
            const expanded = openId === t.id;
            const itinerary = (itineraries.own.get(t.id) ?? itineraries.mn.get(t.id) ?? t.itinerary ?? []).filter(day => typeof day === "string" && day.trim());
            const tags = t.tags?.filter(tag => tag.trim()) || [];
            return <article className="nm-tour-feature" key={t.id}>
              <div className="nm-tour-feature-layout">
                <div className="nm-tour-feature-media">
                  <img
                    data-cms-ignore src={tourImage(t)}
                    alt={name(t,lang)}
                    loading={index === 0 ? "eager" : "lazy"}
                    onError={e => { const image=e.currentTarget; if (!image.dataset.fallback) { image.dataset.fallback="true"; image.src=photos[0]; } }}
                  />
                </div>
                <div className="nm-tour-feature-copy">
                  <h3>{name(t,lang)}</h3>
                  <div className="nm-tour-feature-tags" aria-label={pick(lang,"Аяллын мэдээлэл","Tour details","여행 정보")}>
                    {tags.map((tag,i) => <span className="nm-tour-feature-tag" key={`${t.id}-tag-${i}`}>{tag}</span>)}
                    {t.duration && <span data-cms-ignore className="nm-tour-feature-tag">{tourMeta(t.duration, lang)}</span>}
                    {t.route && <span data-cms-ignore className="nm-tour-feature-tag">{tourMeta(t.route, lang)}</span>}
                    {t.date && <span data-cms-ignore className="nm-tour-feature-tag">{tourMeta(t.date, lang)}</span>}
                    {t.price && <span className="nm-tour-feature-tag">{t.price}</span>}
                  </div>
                  <p className="nm-tour-feature-description">{description(t,lang)}</p>
                  <button
                    type="button"
                    className="nm-tour-feature-action"
                    onClick={() => setOpenId(expanded ? null : t.id)}
                    aria-expanded={expanded}
                    aria-controls={`nm-programme-itinerary-${t.id}`}
                  >{pick(lang,"Дэлгэрэнгүй хөтөлбөр","Detailed itinerary","상세 일정")} <span aria-hidden="true">{expanded ? "−" : "↗"}</span></button>
                </div>
              </div>
              {expanded && <div className="nm-tour-feature-itinerary" id={`nm-programme-itinerary-${t.id}`}>
                <h4>{pick(lang,"Өдрийн дэлгэрэнгүй хөтөлбөр","Day-by-day itinerary","일자별 상세 일정")}</h4>
                {itinerary.length ? <ol>
                  {itinerary.map((day,i) => <li key={`${t.id}-day-${i}`}>
                    <span className="nm-tour-feature-day-number">{String(i+1).padStart(2,"0")}</span>
                    <p>{day}</p>
                  </li>)}
                </ol> : <p>{pick(lang,"Энэ аяллын өдрийн дэлгэрэнгүй хөтөлбөр хараахан нийтлэгдээгүй байна.","The detailed day-by-day itinerary has not been published yet.","상세 일정은 아직 게시되지 않았습니다.")}</p>}
              </div>}
            </article>;
          })}
        </div> : <p className="nm-expedition-empty">{pick(lang,"Илэрц олдсонгүй.","No programmes found.","검색 결과가 없습니다.")}</p>}
      </div>
    </section>


  </Shell></CmsTree>;
}
