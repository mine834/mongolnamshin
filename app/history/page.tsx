"use client";

import { Shell, SubHero, useLang, pick, type Lang } from "../../components/site";
import "./history.css";

type Trilingual = { mn: string; en: string; ko: string };
const t = (lang: Lang, item: Trilingual) => item[lang];

const units: {
  short: string;
  name: string;
  category: Trilingual;
  description: Trilingual;
  symbol: string;
}[] = [
  {
    short: "MN", name: "MONGOL NAMSHIN",
    category: { mn: "ҮНДСЭН КОМПАНИ", en: "PARENT COMPANY", ko: "모회사" },
    description: { mn: "Аялал жуулчлал · бизнесийн үйлчилгээ · зөвлөгөө", en: "Tourism · business services · consulting", ko: "관광 · 비즈니스 서비스 · 컨설팅" },
    symbol: "✧",
  },
  {
    short: "OGCT", name: "OGCT LLC",
    category: { mn: "ОХИН КОМПАНИ", en: "SUBSIDIARY", ko: "자회사" },
    description: { mn: "Хүний нөөцийн аутсорсинг · бизнес, худалдаа", en: "Workforce outsourcing · business and trade", ko: "인력 아웃소싱 · 비즈니스 및 무역" },
    symbol: "◇",
  },
  {
    short: "BALIDA", name: "BALIDA CASUAL PUB",
    category: { mn: "OGCT-ИЙН ХООЛ ҮЙЛЧИЛГЭЭ", en: "OGCT FOOD SERVICE", ko: "OGCT 외식 서비스" },
    description: { mn: "Хоол үйлдвэрлэл, зочлох үйлчилгээ", en: "Food and hospitality service", ko: "외식 및 접객 서비스" },
    symbol: "◈",
  },
  {
    short: "EZ", name: "EZ-VISA & TOUR",
    category: { mn: "ВИЗИЙН ҮЙЛЧИЛГЭЭ", en: "VISA SERVICE", ko: "비자 서비스" },
    description: { mn: "Визийн материал, зөвлөгөө, орчуулгын үйлчилгээ", en: "Visa documentation, consultation and translation", ko: "비자 서류, 상담 및 번역" },
    symbol: "✦",
  },
  {
    short: "GMT", name: "GOOD MORNING TOUR",
    category: { mn: "АЯЛЛЫН БРЭНД", en: "TRAVEL BRAND", ko: "여행 브랜드" },
    description: { mn: "Аялал жуулчлал, танилцах аяллын хөтөлбөр", en: "Tourism and educational travel programmes", ko: "관광 및 교육 탐방 프로그램" },
    symbol: "✈",
  },
];

// Years and descriptions follow the supplied company profile and the earlier site history.
// No awards or third-party certifications are implied by the decorative symbols.
const milestones: { year: string; title: Trilingual; detail: Trilingual }[] = [
  { year: "2005", title: {mn:"Үйл ажиллагааны эхлэл",en:"Operations begin",ko:"사업 시작"}, detail: {mn:"Монгол Намшин компанийн үйл ажиллагаа эхэлж, боловсрол, сургалтын чиглэлээр хамтын ажиллагаа өрнүүлэв.",en:"Mongol Namshin began operations with cooperation in education and training.",ko:"몽골남신이 사업을 시작하고 교육 및 훈련 분야에서 협력을 추진했습니다."}},
  { year: "2007–2012", title: {mn:"Сургалт, их сургуулийн хамтын ажиллагаа",en:"Education partnerships",ko:"교육·대학 협력"}, detail: {mn:"Мэргэжлийн сургалт, их сургуулиудтай хамтран ажиллах хүрээг өргөжүүлэв.",en:"Expanded professional training and university partnerships.",ko:"전문 교육 및 대학 협력의 범위를 확대했습니다."}},
  { year: "2013", title: {mn:"Солонгос хэлний боловсрол",en:"Korean language education",ko:"한국어 교육"}, detail: {mn:"Солонгос хэлний сургалтын төвийн үйл ажиллагааг эхлүүлэв.",en:"Started Korean-language education centre activities.",ko:"한국어 교육센터 운영을 시작했습니다."}},
  { year: "2014", title: {mn:"OGCT-ийн үйл ажиллагаа",en:"OGCT development",ko:"OGCT 사업 전개"}, detail: {mn:"OGCT болон бизнес, хүний нөөцийн үйлчилгээний чиглэлийг өргөжүүлэв.",en:"Expanded OGCT and related business and workforce services.",ko:"OGCT 및 관련 비즈니스·인력 서비스 영역을 확대했습니다."}},
  { year: "2015–2018", title: {mn:"Олон улсын төслүүд",en:"International projects",ko:"국제 프로젝트"}, detail: {mn:"Олон улсын төсөл, нисэх буудалтай холбоотой хамтын ажиллагаанд оролцов.",en:"Participated in international and airport-related projects.",ko:"국제 프로젝트 및 공항 관련 협력 사업에 참여했습니다."}},
  { year: "2016", title: {mn:"ASEM үеийн үйлчилгээ",en:"ASEM-related support",ko:"ASEM 관련 지원"}, detail: {mn:"ASEM арга хэмжээний үеийн зочны үйлчилгээ, зохион байгуулалтын дэмжлэг үзүүлэв.",en:"Supported hospitality and organisational services around ASEM.",ko:"ASEM 기간 중 방문객 응대 및 행사 운영을 지원했습니다."}},
  { year: "2016–2024", title: {mn:"Байгууллагын хамтын ажиллагаа",en:"Institutional cooperation",ko:"기관 협력"}, detail: {mn:"БНСУ-тай холбоотой байгууллагын хамтын ажиллагаа, орчуулгын үйлчилгээг үргэлжлүүлэв.",en:"Continued Korea-related institutional cooperation and translation services.",ko:"한국 관련 기관 협력과 번역 서비스를 지속했습니다."}},
  { year: "2019", title: {mn:"Албан айлчлал, арга хэмжээ",en:"Official visits and events",ko:"공식 방문 및 행사"}, detail: {mn:"Албан айлчлал болон арга хэмжээний зохион байгуулалтад дэмжлэг үзүүлэв.",en:"Provided support for official visits and events.",ko:"공식 방문과 행사 운영을 지원했습니다."}},
  { year: "2022–2024", title: {mn:"Бизнес, худалдааны хамтын ажиллагаа",en:"Trade and business cooperation",ko:"무역·비즈니스 협력"}, detail: {mn:"Монгол–Солонгосын хүнс, худалдаа, бизнесийн арга хэмжээнд хамтран ажиллав.",en:"Joined Mongolia–Korea food, trade and business activities.",ko:"한·몽 식품·무역·비즈니스 관련 행사에 참여했습니다."}},
  { year: "2025", title: {mn:"Экспорт, B2B уулзалт",en:"Exports and B2B meetings",ko:"수출 및 B2B 미팅"}, detail: {mn:"Экспортын сурталчилгаа, бизнесийн зөвлөгөө, B2B арга хэмжээний хамтын ажиллагааг өргөжүүлэв.",en:"Expanded export-promotion, consulting and B2B cooperation.",ko:"수출 홍보, 컨설팅 및 B2B 협력을 확대했습니다."}},
  { year: "2026", title: {mn:"Олон улсын хамтын ажиллагаа",en:"International collaboration",ko:"국제 협력"}, detail: {mn:"Эрүүл мэнд, бизнес, байгууллагын олон улсын хамтын ажиллагааны арга хэмжээнд оролцов.",en:"Participated in international health, business and institutional activities.",ko:"의료·비즈니스·기관 교류 관련 국제 행사에 참여했습니다."}},
];

export default function HistoryPage() {
  const [lang, setLang] = useLang();
  return (
    <Shell lang={lang} setLang={setLang} active={3}>
      <SubHero
        label="MONGOL NAMSHIN · SINCE 2005"
        title={pick(lang, "Түүхэн замнал", "Our history", "회사 연혁")}
        description={pick(lang, "Өчигдөр эхэлсэн зам. Маргаашийн боломж.", "A journey of experience, a future of opportunity.", "경험으로 이어온 길, 가능성으로 열어갈 내일.")}
        photo="https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=2200&q=85"
      />

      <section className="mnh-corporate" aria-labelledby="mnh-corporate-title">
        <div className="nm-container">
          <div className="mnh-intro">
            <p className="mnh-kicker">MONGOL NAMSHIN GROUP</p>
            <h2 id="mnh-corporate-title">{pick(lang, "Нэг зорилго. Олон чиглэл.", "One vision. Multiple fields.", "하나의 비전, 다양한 사업.")}</h2>
            <p>{pick(lang,
              "Монгол Намшин ХХК, OGCT охин компани болон үйлчилгээний брэндүүдийн нэгдсэн бүтэц.",
              "Mongol Namshin LLC, its subsidiary OGCT and its service brands.",
              "몽골남신 유한회사와 자회사 OGCT, 그리고 서비스 브랜드를 소개합니다."
            )}</p>
          </div>
          <div className="mnh-unit-grid">
            {units.map((unit) => (
              <article className="mnh-unit" key={unit.name}>
                <div className="mnh-unit-emblem" aria-hidden="true"><span className="mnh-leaf">❧</span><span>{unit.short}</span><span className="mnh-leaf flip">❧</span></div>
                <p className="mnh-unit-category">{t(lang, unit.category)}</p>
                <h3>{unit.name}</h3>
                <p className="mnh-unit-description">{t(lang, unit.description)}</p>
              </article>
            ))}
          </div>
          <p className="mnh-structure-note">{pick(lang,
            "OGCT нь охин компани. Balida, EZ-VISA & TOUR, Good Morning Tour нь үйлчилгээний нэгж, брэндүүд болохоос тус тусдаа охин компани гэж тэмдэглээгүй.",
            "OGCT is the subsidiary; Balida, EZ-VISA & TOUR and Good Morning Tour are presented as service units or brands, not separate subsidiaries.",
            "OGCT는 자회사이며 Balida, EZ-VISA & TOUR, Good Morning Tour는 별도 자회사가 아닌 서비스·브랜드로 표기했습니다."
          )}</p>
        </div>
      </section>

      <section className="mnh-history" aria-labelledby="mnh-history-title">
        <div className="nm-container mnh-history-inner">
          <div className="mnh-history-top">
            <p className="mnh-kicker">HISTORY · 2005—2026</p>
            <h2 id="mnh-history-title">{pick(lang,"Өчигдөр эхэлсэн зам.\nМаргаашийн боломж.","A journey from yesterday.\nPossibilities for tomorrow.","어제 시작된 여정.\n내일의 가능성.")}</h2>
            <p>{pick(lang,
              "2005 оноос эхэлсэн компанийн үйл ажиллагаа, төсөл, хамтын ажиллагааны гол үе шатууд.",
              "Milestones in the company's operations, projects and partnerships since 2005.",
              "2005년부터 이어온 사업, 프로젝트 및 협력의 주요 연혁입니다."
            )}</p>
          </div>
          <div className="mnh-milestones">
            {milestones.map((m, i) => (
              <article className="mnh-milestone" key={`${m.year}-${i}`}>
                <span className="mnh-milestone-index">{String(i + 1).padStart(2,"0")}</span>
                <time className="mnh-milestone-year">{m.year}</time>
                <div className="mnh-milestone-copy"><h3>{t(lang, m.title)}</h3><p>{t(lang, m.detail)}</p></div>
              </article>
            ))}
          </div>
          <div className="mnh-history-outro"><span>MONGOL NAMSHIN · SINCE 2005</span><a href="/about">{pick(lang,"Бидний тухай дэлгэрэнгүй","Learn more about us","회사 소개 보기")} <span aria-hidden="true">↗</span></a></div>
        </div>
      </section>
    </Shell>
  );
}
