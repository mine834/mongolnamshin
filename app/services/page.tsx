"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { useLayoutOffset } from "../../components/MnDesignStyle";
import Link from "next/link";
import { CmsTree } from "../../components/MnCmsRender";
import { Shell, useLang, pick, type Lang } from "../../components/site";
import "./programs.css";

type Localized = Record<Lang, string>;
type Business = {
  id: string;
  code: string;
  brand: string;
  year?: string;
  photo: string;
  title: Localized;
  description: Localized;
  tags: Record<Lang, string[]>;
  stages: Record<Lang, string[]>;
  link?: string;
};

// Facts and service types are based on the existing Mongol Namshin site.
// No invented outcome numbers, programme dates or stock photos are used as evidence.
const businesses: Business[] = [
  {
    id: "company", code: "COMPANY", brand: "MONGOL NAMSHIN LLC", year: "2005",
    photo: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85",
    title: { mn: "Монгол Намшин ХХК", en: "Mongol Namshin LLC", ko: "몽골남신 유한회사" },
    description: {
      mn: "2005 оноос аялал жуулчлал, Монгол–Солонгосын хамтын ажиллагаа, экспорт–импортын зөвлөгөө, үл хөдлөх хөрөнгийн хөгжүүлэлтийн чиглэлээр ажиллаж буй үндсэн компани.",
      en: "Established in 2005, our parent company works in tourism, Mongolia–Korea cooperation, import–export consulting and real estate development.",
      ko: "2005년부터 관광, 한·몽 협력, 수출입 컨설팅 및 부동산 개발 분야에서 활동해 온 모회사입니다."
    },
    tags: { mn: ["2005 оноос", "Монгол–Солонгос", "Бизнесийн зөвлөгөө"], en: ["Since 2005", "Mongolia–Korea", "Consulting"], ko: ["2005년부터", "한·몽 협력", "컨설팅"] },
    stages: { mn: ["Хамтын ажиллагаа", "Бизнесийн зөвлөгөө", "Төслийн хөгжүүлэлт"], en: ["Cooperation", "Business consulting", "Project development"], ko: ["협력", "사업 컨설팅", "프로젝트 개발"] },
    link: "/about"
  },
  {
    id: "travel", code: "TRAVEL", brand: "GOOD MORNING TOUR",
    photo: "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1400&q=85",
    title: { mn: "Аялал жуулчлал, боловсролын аялал", en: "Travel & educational visits", ko: "관광 및 교육 탐방" },
    description: {
      mn: "Дотоод, гадаад аялал, сурагчдын их сургууль болон соёлтой танилцах аялал, байгууллагын хэрэгцээнд нийцсэн групп хөтөлбөрүүд.",
      en: "Domestic and international travel, student campus and cultural visits, and group itineraries tailored for organizations.",
      ko: "국내외 여행, 학생 대상 대학·문화 탐방 및 기관의 수요에 맞춘 단체 여행 프로그램을 제공합니다."
    },
    tags: { mn: ["Сурагчдын аялал", "Байгууллагын аялал", "Солонгос"], en: ["Student visits", "Group travel", "Korea"], ko: ["학생 탐방", "단체 여행", "한국"] },
    stages: { mn: ["Хөтөлбөр сонгох", "Чиглэл, хугацаа", "Аяллын дэлгэрэнгүй"], en: ["Choose a tour", "Route & duration", "Detailed itinerary"], ko: ["상품 선택", "일정·경로", "상세 일정"] },
    link: "/tours"
  },
  {
    id: "visa", code: "VISA", brand: "EZ-VISA & TOUR",
    photo: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1400&q=85",
    title: { mn: "Виз, бичиг баримтын үйлчилгээ", en: "Visa & document support", ko: "비자 및 서류 지원" },
    description: {
      mn: "Виз мэдүүлгийн материалын зөвлөгөө, орчуулга, бичиг баримт бүрдүүлэхэд дэмжлэг үзүүлнэ. Элчин сайдын яамны албан ёсны төлөөлөгч гэсэн утга агуулахгүй.",
      en: "Visa-document consultation, translation and application preparation support. No official embassy representation is implied.",
      ko: "비자 서류 상담, 번역 및 신청 서류 준비를 지원합니다. 대사관 공식 대행기관을 의미하지 않습니다."
    },
    tags: { mn: ["Зөвлөгөө", "Орчуулга", "Баримт бүрдүүлэлт"], en: ["Consultation", "Translation", "Documents"], ko: ["상담", "번역", "서류 준비"] },
    stages: { mn: ["Материалын зөвлөгөө", "Орчуулга", "Бичиг баримт"], en: ["Document guidance", "Translation", "Preparation"], ko: ["서류 안내", "번역", "서류 준비"] },
    link: "/services/ez-visa"
  },
  {
    id: "ogct", code: "SUBSIDIARY", brand: "OGCT LLC",
    photo: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85",
    title: { mn: "OGCT охин компани", en: "OGCT subsidiary", ko: "OGCT 자회사" },
    description: {
      mn: "Ажиллах хүчний аутсорсинг, худалдаа болон холбогдох үйлчилгээ. Balida Casual Pub нь хоол үйлдвэрлэл, үйлчилгээний чиглэлийн нэгж.",
      en: "Workforce outsourcing, trade and related services. Balida Casual Pub operates in food and hospitality.",
      ko: "인력 아웃소싱, 무역 및 관련 서비스를 제공합니다. Balida Casual Pub은 외식·서비스 사업 부문입니다."
    },
    tags: { mn: ["Аутсорсинг", "Худалдаа", "Balida Pub"], en: ["Outsourcing", "Trade", "Balida Pub"], ko: ["아웃소싱", "무역", "Balida Pub"] },
    stages: { mn: ["Ажиллах хүчний үйлчилгээ", "Худалдаа", "Хоол үйлчилгээ"], en: ["Workforce services", "Trade", "Hospitality"], ko: ["인력 서비스", "무역", "외식 서비스"] },
    link: "/services/ogct"
  }
];

export default function Services() {
  const [lang, setLang] = useLang();
  const [selected, setSelected] = useState("all");
  // Homepage company cards link here as /services#<id>; open that company after hydration (same first HTML).
  useEffect(() => {
    const pickHash = () => { const id = decodeURIComponent(location.hash.slice(1)); if (businesses.some(b => b.id === id)) setSelected(id); };
    pickHash();
    window.addEventListener("hashchange", pickHash);
    return () => window.removeEventListener("hashchange", pickHash);
  }, []);
  const crumbX = useLayoutOffset("breadcrumb").x;
  const shown = selected === "all" ? businesses : businesses.filter(item => item.id === selected);
  return (
    <CmsTree route="/services" lang={lang}>
      <Shell lang={lang} setLang={setLang} active={2}>
        <div className="mn-programs">
          <section className="mn-programs-hero" data-mn-section="services.hero">
            <div className="mn-programs-container">
              <div className="mn-programs-crumb" data-mn-layout="breadcrumb" data-cms-ignore="1" style={crumbX?{"--mn-crumb-x":`${crumbX}px`} as CSSProperties:undefined}><Link href="/">{pick(lang,"Нүүр","Home","홈")}</Link> <span>›</span> {pick(lang,"Үйл ажиллагаа","Business","사업 분야")}</div>
              <p className="mn-programs-kicker" data-mn-cms-key="services.hero.kicker">MONGOL NAMSHIN · BUSINESS</p>
              <h1 data-mn-cms-key="services.hero.title">{pick(lang,"Үйл ажиллагаа","Our business","주요 사업")}</h1>
            </div>
          </section>
          <div className="mn-programs-subnav">
            <div className="mn-programs-container mn-programs-subnav-inner">
              <a href="#mn-programs-list" aria-current="page">{pick(lang,"Үйл ажиллагааны чиглэлүүд","Business areas","사업 분야")}</a>
              <Link href="/tours">{pick(lang,"Аяллын хөтөлбөр","Tour programs","여행 상품")}</Link>

            </div>
          </div>
          <main id="mn-programs-list" className="mn-programs-main mn-programs-container" data-mn-section="services.list">
            <div className="mn-programs-head">
              <div>
                <p className="mn-programs-eyebrow">PROGRAMS · MONGOL NAMSHIN</p>
                <h2>{pick(lang,"Бидний үйл ажиллагаа","Our business areas","주요 사업 분야")}</h2>
              </div>
              <div className="mn-programs-filters" aria-label={pick(lang,"Ангиллаар шүүх","Filter by category","분야별 보기")}>
                <button type="button" className={selected === "all" ? "is-active" : ""} aria-pressed={selected === "all"} onClick={() => setSelected("all")}>{pick(lang,"Бүгд","All","전체")}</button>
                {businesses.map((b) => <button type="button" key={b.id} className={selected === b.id ? "is-active" : ""} aria-pressed={selected === b.id} onClick={() => setSelected(b.id)}>{b.brand}</button>)}
              </div>
            </div>
            <div className="mn-programs-group-heading">
              <h3>{pick(lang,"Үйлчилгээ ба бизнесийн чиглэлүүд","Services and business units","서비스 및 사업 분야")}</h3>
            </div>
            <div className="mn-programs-list">
              {shown.map((item, index) => (
                <article key={item.id} className="mn-programs-item">
                  <div className="mn-programs-row">
                    <div className="mn-programs-copy">
                      <p className="mn-programs-eyebrow">{item.code} · {item.brand}</p>
                      <h4>{item.title[lang]}</h4>
                      <p className="mn-programs-meta">{item.year ? pick(lang,`${item.year} оноос`,`Since ${item.year}`,`${item.year}년부터`) : item.brand}</p>
                      <p className="mn-programs-description">{item.description[lang]}</p>
                      <div className="mn-programs-tags">{item.tags[lang].map(tag => <span key={tag}>{tag}</span>)}</div>
                      {item.link && <Link className="mn-programs-link" href={item.link}>{item.id === "travel" ? pick(lang,"Аяллын хөтөлбөр үзэх","View tour programs","여행 상품 보기") : item.id === "company" ? pick(lang,"Компанийн танилцуулга","Company overview","회사 소개") : pick(lang,"Дэлгэрэнгүй","Learn more","자세히 보기")} <span aria-hidden="true">↗</span></Link>}
                    </div>
                    <div className="mn-programs-photo"><img src={item.photo} alt={item.title[lang]} loading={index === 0 ? "eager" : "lazy"}/></div>
                  </div>
                  <div className="mn-programs-steps" aria-label={pick(lang,"Үйл ажиллагааны чиглэлүүд","Service areas","사업 내용")}>
                    {item.stages[lang].map((stage, stepIndex) => <div className="mn-programs-step" key={stage}>
                      <span>0{stepIndex + 1}</span><strong>{stage}</strong>
                    </div>)}
                  </div>
                </article>
              ))}
            </div>
          </main>
        </div>
      </Shell>
    </CmsTree>
  );
}
