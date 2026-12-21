"use client";

import { CmsTree } from "../../components/MnCmsRender"; // MN_CMS_DECLARATIVE_V1
import { Shell, SubHero, useLang, pick, type Lang } from "../../components/site";
import PageNav from "../../components/PageNav";

import { SectionHead } from "../../components/mn-ui";
import HistoryTimeline from "../../components/HistoryTimeline";
import { useRef } from "react";
import { useMnReveal, type RevealRule } from "../../components/MnMotion"; // MN_MOTION_V1

const REVEAL: RevealRule[] = [
  [".mnh-tl", "fade"],
  [".mnh-tl .mnh-media", "wipe"],
  [".mnh-tl .mnh-year", "zoom"],
  [".mnh-tl .mnh-card", "right"],
];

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

export default function HistoryPage() {
  const [lang, setLang] = useLang();
  const mainRef = useRef<HTMLElement>(null);
  useMnReveal(mainRef, REVEAL);
  return (
    <CmsTree route="/history" lang={lang}><Shell lang={lang} setLang={setLang} active={3}>
      <SubHero section="history.hero"
        label="MONGOL NAMSHIN · SINCE 2005"
        parent={{ label: pick(lang, "Бидний тухай", "About us", "회사 소개"), href: "/about" }}
        title={pick(lang, "Түүхэн замнал", "Our history", "회사 연혁")}
        description={pick(lang, "Өчигдөр эхэлсэн зам. Маргаашийн боломж.", "A journey of experience, a future of opportunity.", "경험으로 이어온 길, 가능성으로 열어갈 내일.")}
        photo="https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=2200&q=85"
      />
      <PageNav lang={lang} />
      <main className="mnp" ref={mainRef}>
      <section className="mnp-section is-soft" data-mn-section="history.timeline" aria-label={pick(lang, "Түүхэн замнал", "Company history", "회사 연혁")}>
        <div className="mnp-wrap">
          <SectionHead title={pick(lang, "Гол үе шатууд", "Key milestones", "주요 연혁")} intro={pick(lang,
            "2005 оноос өнөөдрийг хүртэлх Монгол Намшины үйл ажиллагааны гол үе шатууд.",
            "Key stages of Mongol Namshin’s activities since 2005.",
            "2005년부터 이어온 몽골남신의 주요 활동 기록입니다.")} />
          <HistoryTimeline lang={lang} />
        </div>
      </section>
      </main>
    </Shell></CmsTree>
  );
}
