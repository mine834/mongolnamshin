"use client";
import "../mn-numbers-khayah.css";
// MN_COMPANY_OVERVIEW_V1
import { CmsTree } from "../../components/MnCmsRender";
import PageNav from "../../components/PageNav";

import { Shell, SubHero, useLang, pick } from "../../components/site";
import "./company-overview.css";
import AboutSectionNav from "../../components/AboutSectionNav";

const directions = [
  {
    no: "01", tag: "DEFINITION",
    title: ["Тодорхойлолт", "Who we are", "기업 소개"],
    body: ["Монгол Намшин ХХК нь 2005 оноос Монгол, БНСУ-ын аялал жуулчлал, бизнес, үйлчилгээний хамтын ажиллагааны чиглэлээр ажиллаж ирсэн компани юм.", "Founded in 2005, Mongol Namshin LLC operates across tourism, business and service cooperation between Mongolia and South Korea.", "몽골남신은 2005년부터 몽골과 한국을 연결하는 관광, 비즈니스 및 서비스 협력 분야에서 활동해 온 기업입니다."],
  },
  {
    no: "02", tag: "VISION",
    title: ["Бидний чиг баримжаа", "Our direction", "지향점"],
    body: ["Монгол, Солонгосын байгууллага болон бизнесийн түншүүдийг холбож, урт хугацааны хамтын ажиллагааг хөгжүүлэхийг эрмэлздэг.", "Our direction is to connect organizations and business partners across Mongolia and Korea and develop lasting partnerships.", "몽골과 한국의 기관 및 비즈니스 파트너를 연결하고 지속적인 협력을 발전시키는 것을 지향합니다."],
  },
  {
    no: "03", tag: "MISSION",
    title: ["Үйл ажиллагааны зорилт", "Our focus", "사업 방향"],
    body: ["Аялал жуулчлал, визийн үйлчилгээ, экспорт–импортын зөвлөгөө, үл хөдлөх хөрөнгийн хөгжүүлэлтийн чиглэлээр хамтын ажиллагааны боломжийг өргөжүүлнэ.", "We work to expand cooperation in tourism, visa services, import–export consulting and real estate development.", "관광, 비자 서비스, 수출입 컨설팅, 부동산 개발 분야에서 협력 기회를 확대합니다."],
  },
] as const;

const values = [
  { symbol: "↔", text: ["Хамтын ажиллагаа", "Partnership", "협력"] },
  { symbol: "◎", text: ["Харилцан итгэлцэл", "Trust", "신뢰"] },
  { symbol: "✦", text: ["Үйлчилгээ", "Service", "서비스"] },
  { symbol: "↗", text: ["Хөгжил", "Growth", "성장"] },
  { symbol: "◇", text: ["Урт хугацааны холбоо", "Long-term ties", "지속적 관계"] },
] as const;

export default function About() {
  const [lang, setLang] = useLang();
  return (
    <CmsTree route="/about" lang={lang}>
      <Shell lang={lang} setLang={setLang} active={1}>
        <SubHero
          section="about.hero"
          label="ABOUT US"
          title={pick(lang, "Компанийн танилцуулга", "Company overview", "회사 소개")}
          description={pick(lang, "Монгол–Солонгосын аялал, бизнес, үйлчилгээний хамтын ажиллагаа.", "Connecting Mongolia and Korea through travel, business and services.", "관광과 비즈니스, 서비스를 통해 몽골과 한국을 연결합니다.")}
          photo="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2200&q=85"
        />
 <PageNav lang={lang} /> {/* MN_ALL_PAGE_TABS_INTEGRATION_20261208 */}



        <section className="mn-overview-intro" data-mn-section="about.intro">
          <div className="nm-container mn-overview-intro__grid">
            <div className="mn-overview-intro__copy">
              <p className="mn-overview-kicker" data-mn-cms-key="about.intro.kicker">WHO WE ARE</p>
              <h2 data-mn-cms-key="about.intro.title">{pick(lang, "Монгол Намшин ХХК", "Mongol Namshin LLC", "몽골남신")}</h2>
              <p>{pick(lang,
                "Монгол Намшин ХХК нь Монгол, Солонгосын аялал жуулчлал, бизнес, үйлчилгээний хамтын ажиллагааг холбодог үндсэн компани юм.",
                "Mongol Namshin LLC is a parent company connecting Mongolia and Korea through tourism, business and services.",
                "몽골남신은 관광, 비즈니스 및 서비스를 통해 몽골과 한국을 연결하는 모회사입니다."
              )}</p>
              <p>{pick(lang,
                "Бид аялал жуулчлал, визийн үйлчилгээ, экспорт–импортын зөвлөгөө, үл хөдлөх хөрөнгийн хөгжүүлэлт зэрэг чиглэлээр үйл ажиллагаагаа өргөжүүлж ирсэн.",
                "Our activities include tourism, visa services, import–export consulting and real estate development.",
                "관광, 비자 서비스, 수출입 컨설팅, 부동산 개발 등의 분야에서 사업을 전개하고 있습니다."
              )}</p>

              <div className="mn-overview-intro__badges">
                <span>{pick(lang, "Толгой компани", "Parent company", "모회사")}</span>
                <span>{pick(lang, "Монгол–Солонгос", "Mongolia–Korea", "몽골–한국")}</span>
                <span>{pick(lang, "2005 оноос", "Since 2005", "2005년부터")}</span>
              </div>
</div>
            <div className="mn-overview-intro__media">
              <img src="/director.jpg" alt="Mongol Namshin" />
            </div>
          </div>
        </section>

        <section className="mn-overview-identity" aria-labelledby="mn-overview-identity-heading" data-mn-section="about.identity">
          <div className="nm-container mn-overview-identity__grid">
            <div className="mn-overview-section-label">
              <p className="mn-overview-kicker" data-mn-cms-key="about.identity.kicker">IDENTITY · DIRECTION</p>
              <h2 id="mn-overview-identity-heading">{pick(lang, "Бидний мөн чанар,", "Our identity", "우리의 정체성과")}<br/><span>{pick(lang, "чиг баримжаа", "and direction", "지향점")}</span></h2>
            </div>
            <div className="mn-overview-identity__items">
              {directions.map((item) => (
                <article className="mn-overview-identity__item" key={item.no}>
                  <span className="mn-overview-number">{item.no}</span>
                  <div>
                    <div className="mn-overview-eyebrow">{item.tag}</div>
                    <h3>{pick(lang, item.title[0], item.title[1], item.title[2])}</h3>
                    <p>{pick(lang, item.body[0], item.body[1], item.body[2])}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mn-overview-values" aria-labelledby="mn-overview-values-heading" data-mn-section="about.values">
          <div className="nm-container mn-overview-values__grid">
            <div className="mn-overview-section-label">
              <p className="mn-overview-kicker" data-mn-cms-key="about.values.kicker">OUR APPROACH · PRINCIPLES</p>
              <h2 id="mn-overview-values-heading">{pick(lang, "Бидний баримтлах", "Our guiding", "우리가 지키는")}<br/>{pick(lang, "Таван зарчим", "Five principles", "다섯 가지 원칙")}</h2>
              <p className="mn-overview-values__note">{pick(lang,
                "Эдгээр нь компанийн үйл ажиллагааны чиглэлд тулгуурласан ерөнхий зарчмууд юм.",
                "These principles summarize the approach behind our business activities.",
                "다음은 당사 사업 활동의 방향을 바탕으로 정리한 원칙입니다."
              )}</p>
            </div>
            <div className="mn-overview-orbit" aria-label={pick(lang,"Таван зарчим","Five principles","다섯 가지 원칙")}>
              <div className="mn-overview-orbit__center"><strong>05</strong><span>{pick(lang,"Зарчим","Principles","핵심 원칙")}</span></div>
              {values.map((value, index) => (
                <div className={`mn-overview-orbit__satellite mn-overview-orbit__satellite--${index+1}`} key={index}>
                  <span aria-hidden="true">{value.symbol}</span>
                  <strong>{pick(lang, value.text[0], value.text[1], value.text[2])}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="mn">
<section className="mn-numbers" id="about-numbers" aria-labelledby="about-numbers-heading" data-mn-section="about.numbers">
        <div className="mn-numbers__inner">
          <div className="mn-numbers__top">
            <div className="mn-numbers__heading">
              <span className="mn-numbers__eyebrow">MONGOL NAMSHIN IN NUMBERS</span>
              <h2 id="about-numbers-heading" data-mn-cms-key="about.numbers.title">{lang === "mn" ? "Хамтдаа бүтээсэн замнал" : lang === "en" ? "Our journey together" : "함께 걸어온 길"}</h2>
              <p>{lang === "mn" ? "2005 оноос хойш Монгол–Солонгосын аялал, бизнес, үйлчилгээний хамтын ажиллагааг хөгжүүлж байна." : lang === "en" ? "Connecting Mongolia and Korea through travel, business and services since 2005." : "2005년부터 관광, 비즈니스, 서비스를 통해 몽골과 한국을 연결해 왔습니다."}</p>
            </div>

          </div>
          <div className="mn-numbers__grid">
            <article className="mn-numbers__card">
              <p className="mn-numbers__label">{lang === "mn" ? "Үйл ажиллагаа эхэлсэн" : lang === "en" ? "Operating since" : "사업 시작"}</p>
              <strong className="mn-numbers__value">2005</strong>
              <p className="mn-numbers__caption">{lang === "mn" ? "Байгуулагдсан он" : lang === "en" ? "Year established" : "설립 연도"}</p>
            </article>
            <article className="mn-numbers__card">
              <p className="mn-numbers__label">{lang === "mn" ? "Хамтран ажилласан хүмүүс" : lang === "en" ? "People we've worked with" : "함께한 사람들"}</p>
              <strong className="mn-numbers__value">{"0"}</strong>

            </article>
            <article className="mn-numbers__card">
              <p className="mn-numbers__label">{lang === "mn" ? "Хамтран ажилласан улс" : lang === "en" ? "Countries reached" : "협력 국가"}</p>
              <strong className="mn-numbers__value">0</strong>

            </article>
            <article className="mn-numbers__card">
              <p className="mn-numbers__label">{lang === "mn" ? "Хамтран ажилладаг байгууллагууд" : lang === "en" ? "Partner organizations" : "협력 기관"}</p>
              <strong className="mn-numbers__value">{"0"}</strong>

            </article>
          </div>

        </div>
      </section>
</div>
      </Shell>
    </CmsTree>
  );
}
