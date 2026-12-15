"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CmsTree } from "../../components/MnCmsRender";
import { Shell, useLang, pick, type Lang } from "../../components/site";
import { PageHero, SectionHead } from "../../components/mn-ui";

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
  more?: { href: string; label: Localized };
};

// Facts and service types are based on the existing Mongol Namshin site.
// No invented outcome numbers, programme dates or stock photos are used as evidence.
const businessList: Business[] = [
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
    link: "/services/good-morning-tour",
    more: { href: "/tours", label: { mn: "Аяллын хөтөлбөр үзэх", en: "View tour programmes", ko: "여행 상품 보기" } }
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
  },
  {
    id: "balida", code: "OGCT · FOOD SERVICE", brand: "BALIDA CASUAL PUB",
    photo: "https://images.unsplash.com/photo-1675419092955-3dfff1351e01?auto=format&fit=crop&w=1400&q=85",
    title: { mn: "Balida Casual Pub", en: "Balida Casual Pub", ko: "Balida Casual Pub" },
    description: {
      mn: "OGCT-ийн хоол үйлчилгээний нэгж. Хоол үйлдвэрлэл, нийтийн хоол, зочлох үйлчилгээний чиглэлээр ажилладаг.",
      en: "OGCT's food service unit, working in food production, dining and hospitality.",
      ko: "OGCT의 외식 서비스 부문으로, 식음료 제조·외식·접객 서비스를 운영합니다."
    },
    tags: { mn: ["OGCT", "Нийтийн хоол", "Зочлох үйлчилгээ"], en: ["OGCT", "Dining", "Hospitality"], ko: ["OGCT", "외식", "접객 서비스"] },
    stages: { mn: ["Нийтийн хоол", "Хоол үйлдвэрлэл", "Зочлох үйлчилгээ"], en: ["Dining", "Food production", "Hospitality"], ko: ["외식", "식음료 제조", "접객 서비스"] },
    link: "/services/balida"
  }
];

// Group order: parent company, OGCT and its food service, then the visa and travel brands.
const ORDER = ["company", "ogct", "balida", "visa", "travel"];
const businesses = ORDER.map(id => businessList.find(b => b.id === id)!).filter(Boolean);
// Hash aliases so homepage cards and old links (/services#ezvisa, #gmt …) open the right company.
const ALIAS: Record<string, string> = { ezvisa: "visa", "ez-visa": "visa", gmt: "travel", "good-morning-tour": "travel", mongolnamshin: "company" };

export default function Services() {
  const [lang, setLang] = useLang();
  const [selected, setSelected] = useState("all");
  // Homepage company cards link here as /services?company=<id> (older links: /services#<id>).
  // Read after hydration so the first HTML is the same on server and client. A query, not a hash, is used
  // because Next's router cache keeps a page's hash: a plain /services link (header) would reopen the filter.
  useEffect(() => {
    const read = () => {
      const raw = (new URLSearchParams(location.search).get("company") || decodeURIComponent(location.hash.slice(1))).toLowerCase();
      const id = ALIAS[raw] || raw;
      setSelected(businesses.some(b => b.id === id) ? id : "all");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const choose = (id: string) => {
    setSelected(id);
    // Keep the address shareable without adding history entries or jumping the page.
    history.replaceState(history.state, "", id === "all" ? location.pathname : `${location.pathname}?company=${id}`);
  };
  const shown = selected === "all" ? businesses : businesses.filter(item => item.id === selected);
  const linkLabel = (item: Business) => item.id === "company" ? pick(lang, "Компанийн танилцуулга", "Company overview", "회사 소개") : pick(lang, "Дэлгэрэнгүй", "Learn more", "자세히 보기");
  return (
    <CmsTree route="/services" lang={lang}>
      <Shell lang={lang} setLang={setLang} active={2}>
        <main className="mnp mnp-biz">
          <PageHero lang={lang} section="services.hero"
            crumbs={[{ label: pick(lang, "Үйл ажиллагаа", "Business areas", "사업 분야") }]}
            kickerKey="services.hero.kicker" kicker="MONGOL NAMSHIN · BUSINESS"
            titleKey="services.hero.title" title={pick(lang, "Үйл ажиллагаа", "Our business", "주요 사업")}
            intro={pick(lang,
              "Монгол Намшин группийн компаниуд болон тэдгээрийн үйлчилгээний чиглэлүүд.",
              "The Mongol Namshin group companies and the services each of them provides.",
              "몽골남신 그룹 계열사와 각 사의 서비스 분야를 소개합니다.")}
          />
          <section id="mn-programs-list" className="mnp-section" data-mn-section="services.list">
            <div className="mnp-wrap">
              <div className="mnp-biz-bar">
                <SectionHead title={pick(lang, "Үйлчилгээ ба бизнесийн чиглэлүүд", "Services and business units", "서비스 및 사업 분야")} />
                <div className="mnp-filters" role="group" aria-label={pick(lang, "Компаниар шүүх", "Filter by company", "회사별 보기")}>
                  <button type="button" className={selected === "all" ? "is-active" : ""} aria-pressed={selected === "all"} onClick={() => choose("all")}>{pick(lang, "Бүгд", "All", "전체")}</button>
                  {businesses.map(b => <button type="button" key={b.id} className={selected === b.id ? "is-active" : ""} aria-pressed={selected === b.id} onClick={() => choose(b.id)}>{b.brand}</button>)}
                </div>
              </div>
              <div className="mnp-biz-list">
                {shown.map((item, index) => (
                  <article key={item.id} className="mnp-biz-item" data-biz={item.id}>
                    <figure className="mnp-media mnp-biz-media"><img src={item.photo} alt={item.title[lang]} loading={index === 0 ? "eager" : "lazy"} /></figure>
                    <div className="mnp-biz-copy">
                      <p className="mnp-eyebrow">{item.code} · {item.brand}</p>
                      <h2>{item.title[lang]}</h2>
                      {item.year && <p className="mnp-meta">{pick(lang, `${item.year} оноос`, `Since ${item.year}`, `${item.year}년부터`)}</p>}
                      <p className="mnp-text">{item.description[lang]}</p>
                      <div className="mnp-tags">{item.tags[lang].map(tag => <span key={tag}>{tag}</span>)}</div>
                      <ol className="mnp-biz-steps" aria-label={pick(lang, "Үйлчилгээний чиглэл", "Service areas", "사업 내용")}>
                        {item.stages[lang].map((stage, n) => <li key={stage}><span>0{n + 1}</span>{stage}</li>)}
                      </ol>
                      <div className="mnp-actions">
                        {item.link && <Link className="mnp-btn" href={item.link}>{linkLabel(item)} <span aria-hidden="true">→</span></Link>}
                        {item.more && <Link className="mnp-btn is-ghost" href={item.more.href}>{item.more.label[lang]}</Link>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </main>
      </Shell>
    </CmsTree>
  );
}
