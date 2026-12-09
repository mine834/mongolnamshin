"use client";

import "./mn-history-year-fixed.css";

import { CmsTree } from "../../components/MnCmsRender"; // MN_CMS_DECLARATIVE_V1
import { Shell, SubHero, useLang, pick, type Lang } from "../../components/site";
import "./mn-history-reference.css";
import PageNav from "../../components/PageNav";

import AboutSectionNav from "../../components/AboutSectionNav";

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


// Preserve the supplied company history, grouping entries by their actual year labels.
const timelineGroups = Object.values(milestones.reduce<Record<string, {year:string;events:typeof milestones}>>((acc, item) => {
  (acc[item.year] ??= {year:item.year,events:[]}).events.push(item);
  return acc;
}, {})).sort((a,b) => Number(b.year.slice(0,4))-Number(a.year.slice(0,4)));

export default function HistoryPage() {
  const [lang, setLang] = useLang();
  return (
    <CmsTree route="/history" lang={lang}><Shell lang={lang} setLang={setLang} active={3}>
      <SubHero section="history.hero"
        label="MONGOL NAMSHIN · SINCE 2005"
        title={pick(lang, "Түүхэн замнал", "Our history", "회사 연혁")}
        description={pick(lang, "Өчигдөр эхэлсэн зам. Маргаашийн боломж.", "A journey of experience, a future of opportunity.", "경험으로 이어온 길, 가능성으로 열어갈 내일.")}
        photo="https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=2200&q=85"
      />
 <PageNav lang={lang} /> {/* MN_ALL_PAGE_TABS_INTEGRATION_20261208 */}


      <section className="mn-year-timeline" data-mn-section="history.timeline" aria-label={pick(lang, "Түүхэн замнал", "Company history", "회사 연혁")}> {/* MN_YEAR_TIMELINE_20261208 */}
        <div className="nm-container mn-year-timeline__container">
          <p className="mn-year-timeline__intro">{pick(lang,
            "2005 оноос өнөөдрийг хүртэлх Монгол Намшины үйл ажиллагааны гол үе шатууд.",
            "Key stages of Mongol Namshin’s activities since 2005.",
            "2005년부터 이어온 몽골남신의 주요 활동 기록입니다.")}</p>
          <div className="mn-year-timeline__groups">
            {timelineGroups.map(group => (
              <section className="mn-year-timeline__group" key={group.year}>
                <div className="mn-year-timeline__year">{group.year}</div>
                <div className="mn-year-timeline__events">
                  {group.events.map((event, i) => (
                    <article className="mn-year-timeline__event" key={`${group.year}-${i}`}>
                      <span className="mn-year-timeline__dot" aria-hidden="true" />
                      <div className="mn-year-timeline__copy">
                        <strong>{t(lang, event.title)}</strong>
                        <p>{t(lang, event.detail)}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </Shell></CmsTree>
  );
}
