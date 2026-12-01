"use client";

import { useState } from "react";

type Tour = {
  id: string;
  title: string;
  kicker: string;
  dates: string;
  duration: string;
  route: string;
  price: string;
  schools: string[];
  photo: string;
  source: string;
  detail: string;
  included: string[];
  excludes: string[];
};

const tours: Tour[] = [
  {
    id: "sky",
    title: "SKY 3 их сургуулийн аялал",
    kicker: "СӨҮЛ · ИХ СУРГУУЛИУД",
    dates: "2027.01.04—08",
    duration: "4 шөнө · 5 өдөр",
    route: "Инчон → Сөүл → Инчон",
    price: "₩1,500,000",
    schools: ["Сөүл Үндэсний их сургууль", "Корё их сургууль", "Ёнсэ их сургууль"],
    photo: "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1400&q=85",
    source: "https://k-gate.mn/tours/sky-3",
    detail: "Сөүлийн гурван том их сургуулийн орчин, мэргэжлийн сонголт болон технологи, соёлын үзвэрүүдтэй танилцах чиглэл.",
    included: ["Зочид буудал — 4 шөнө", "Хөтөлбөрийн хоол", "Солонгос дахь автобус, хөтөч", "Музей, үзвэр, сургуулийн айлчлал", "Визийн материал, хураамж, аяллын даатгал"],
    excludes: ["Улаанбаатар — Инчон хоёр талын нислэг", "Хувийн худалдан авалт"],
  },
  {
    id: "gangneung",
    title: "Канвон бүсийн аялал",
    kicker: "КАННЫЫН · КАМПУС · СОЁЛ",
    dates: "2027.01.04—08",
    duration: "4 шөнө · 5 өдөр",
    route: "Инчон → Канныын → Сөүл → Инчон",
    price: "₩1,500,000",
    schools: ["Канвон үндэсний их сургууль", "Католик Квандун их сургууль"],
    photo: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
    source: "https://k-gate.mn/tours/gangneung",
    detail: "Канвон мужийн их сургуулиудад зочилж, далайн эрэг болон Сөүлийн үзвэрүүдээр аялах чиглэл.",
    included: ["Зочид буудал — 4 шөнө", "Хөтөлбөрийн хоол", "Солонгос дахь тээвэр", "Их сургуулийн танилцах хөтөлбөр"],
    excludes: ["Нислэгийн тийз (тусдаа)", "Хувийн хэрэглээ"],
  },
  {
    id: "media",
    title: "Media Arts өвлийн сургалт",
    kicker: "СЭЖОН · МЕДИА УРЛАГ",
    dates: "2027.01.11—19",
    duration: "9 өдөр",
    route: "Инчон → Сэжон → Инчон",
    price: "₩2,000,000",
    schools: ["Солонгосын Медиа урлагийн их сургууль (한국영상대학교)"],
    photo: "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1400&q=85",
    source: "https://k-gate.mn/tours/media-arts",
    detail: "Медиа урлагийн чиглэлээр их сургуультай танилцах, өвлийн сургалтад хамрагдах хөтөлбөр.",
    included: ["Хөтөлбөрийн үйлчилгээний дэлгэрэнгүйг эх сурвалжаас шалгана"],
    excludes: ["Нислэгийн тийз (тусдаа)"],
  },
];

function Arrow({ light = false }: { light?: boolean }) {
  return <span aria-hidden="true" className={light ? "arrow light" : "arrow"}>↗</span>;
}

function JetArt() {
  return (
    <div className="jet-wrap" aria-hidden="true">
      <div className="jet-glow" />
      <svg className="jet-art" viewBox="0 0 900 475" role="presentation">
        <defs>
          <linearGradient id="aircraft" x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.55" stopColor="#dfe5e7" />
            <stop offset="1" stopColor="#aebbc2" />
          </linearGradient>
          <linearGradient id="wing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#eef3f5" />
            <stop offset="1" stopColor="#8999a2" />
          </linearGradient>
          <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%">
            <feDropShadow dx="0" dy="22" stdDeviation="18" floodOpacity="0.2" />
          </filter>
        </defs>
        <g filter="url(#shadow)" transform="translate(14 6) rotate(-9 430 232)">
          <path d="M85 215 L420 207 L615 37 Q625 28 644 35 L560 208 L779 219 Q838 222 849 245 Q842 266 783 269 L563 264 L650 415 Q633 427 618 409 L418 266 L86 258 Q53 257 47 241 Q50 222 85 215 Z" fill="url(#aircraft)" stroke="#aab6bc" strokeWidth="4" />
          <path d="M391 217 L615 37 L644 35 L522 230 Z" fill="url(#wing)" opacity=".94" />
          <path d="M390 257 L618 409 L650 415 L525 248 Z" fill="#acb9bf" />
          <path d="M78 216 L160 218 L192 170 L213 170 L205 220 L204 254 L213 307 L192 309 L160 258 L79 258 Q46 254 46 240 Q48 224 78 216" fill="#e3ebef" stroke="#aab6bc" strokeWidth="3" />
          <path d="M783 224 Q826 229 848 245 Q820 259 783 264 L748 262 L748 225 Z" fill="#263642" />
          <path d="M752 229 L795 233 L810 239 L751 239 Z" fill="#b4d9e7" />
          <path d="M751 245 L813 245 L791 253 L751 253 Z" fill="#b4d9e7" />
          <path d="M205 230 L744 237" stroke="#8e9ca5" strokeWidth="3" opacity=".7" />
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cx={248 + i * 35} cy={228 + i * 0.4} rx="8" ry="3.5" fill="#536f80" />
          ))}
          <path d="M153 239 L212 240" stroke="#bc7155" strokeWidth="6" />
          <path d="M584 190 L634 151" stroke="#fff" strokeWidth="9" opacity=".5" />
        </g>
      </svg>
    </div>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<Tour | null>(null);
  const [faq, setFaq] = useState<number | null>(0);

  return (
    <main className="mn-root">
      <style>{`
        .mn-root{--ink:#000d10;--muted:#73767d;--line:#d5d3d4;--clay:#bc7155;--dark:#0f0f1c;color:var(--ink);font-family:Arial,Helvetica,sans-serif;background:#fff;overflow:hidden}
        .mn-root *{box-sizing:border-box}.mn-root a{text-decoration:none;color:inherit}.mn-root button{font:inherit;cursor:pointer}.mn-root .container{width:min(1200px,calc(100% - 64px));margin:auto}
        .mn-root .pill{border-radius:999px;padding:15px 25px;background:var(--ink);color:#fff;display:inline-flex;gap:18px;align-items:center;border:1px solid var(--ink);font-weight:700;font-size:15px;transition:transform .2s,background .2s}.mn-root .pill:hover{transform:translateY(-3px);background:#263642}.mn-root .pill.outline{background:transparent;color:var(--ink)}.mn-root .pill.outline:hover{background:#fff}.mn-root .pill.white{background:#fff;color:var(--ink);border-color:#fff}
        .mn-root .arrow{display:inline-grid;place-items:center;width:26px;height:26px;border:1px solid currentColor;border-radius:50%;font-size:18px}.mn-root .eyebrow{font-size:12px;letter-spacing:.18em;font-weight:800;text-transform:uppercase}.mn-root .section-head{font-size:clamp(40px,5.5vw,77px);letter-spacing:-.075em;line-height:.98;font-weight:900;margin:16px 0 0}.mn-root p{line-height:1.6}
        .mn-root header{position:absolute;left:0;right:0;z-index:10;top:0}.mn-root .nav{display:flex;align-items:center;justify-content:space-between;padding:25px 0;gap:24px}.mn-root .brand{font-size:18px;font-weight:900;letter-spacing:-.055em;white-space:nowrap}.mn-root .navlinks{display:flex;gap:34px;align-items:center;font-size:15px;font-weight:700}.mn-root .navlinks a:hover{opacity:.65}.mn-root .menu-btn{display:none;border:1px solid #000d10;background:transparent;border-radius:100%;height:48px;width:48px;font-size:23px}
        .mn-root .hero{min-height:780px;background:linear-gradient(180deg,#c8d8e0 0%,#edf0eb 48%,#f6f1e8 82%,#fff 100%);position:relative;padding-top:120px;isolation:isolate}.mn-root .hero-grid{display:grid;grid-template-columns:1.08fr .92fr;position:relative;z-index:2}.mn-root .hero-name{font-size:clamp(70px,10.7vw,153px);font-weight:900;line-height:.77;letter-spacing:-.105em;margin:28px 0 0;position:relative;z-index:4}.mn-root .hero-name span{display:block}.mn-root .hero-side{padding:110px 0 0 30px;max-width:470px;justify-self:end}.mn-root .hero-side h1{font-size:clamp(52px,6vw,81px);font-weight:900;letter-spacing:-.085em;line-height:.94;margin:0}.mn-root .hero-side p{font-size:17px;max-width:360px;margin:24px 0 30px}.mn-root .hero-caption{position:relative;z-index:3;display:flex;justify-content:space-between;align-items:end;padding-top:250px;padding-bottom:45px;font-weight:700;font-size:13px;letter-spacing:.08em}.mn-root .jet-wrap{position:absolute;left:4%;right:4%;top:320px;z-index:1;animation:floatjet 6s ease-in-out infinite}.mn-root .jet-art{width:100%;height:auto;max-height:485px}.mn-root .jet-glow{position:absolute;left:15%;right:15%;top:30%;height:230px;border-radius:50%;background:#fff;filter:blur(95px);opacity:.45}@keyframes floatjet{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-16px) rotate(.4deg)}}
        .mn-root .intro{padding:115px 0 130px}.mn-root .intro-grid{display:grid;grid-template-columns:1fr 1fr;gap:80px}.mn-root .intro-text{grid-column:2}.mn-root .intro-text>p{font-size:18px;color:#5b5f64;margin:24px 0 30px}.mn-root .trip-list{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:65px}.mn-root .trip{min-width:0;border-top:1px solid #b8b8ba}.mn-root .trip-img{width:100%;height:236px;object-fit:cover;margin:22px 0 20px;background:#e0e0e0}.mn-root .trip .trip-title{font-size:29px;font-weight:800;letter-spacing:-.05em;line-height:1.08;margin:14px 0}.mn-root .trip .trip-meta{color:#686a70;font-size:15px;margin:5px 0}.mn-root .trip .trip-price{font-weight:900;font-size:29px;letter-spacing:-.05em;margin:19px 0}.mn-root .trip .trip-price small{display:block;font-size:12px;font-weight:500;color:#666;letter-spacing:0;margin-top:5px}.mn-root .trip button{border:none;background:none;padding:12px 0;font-weight:800;display:flex;align-items:center;gap:13px}.mn-root .trip button:hover{text-decoration:underline}.mn-root .source-note{font-size:13px;color:#62656a;margin:34px 0 0;border-left:3px solid var(--clay);padding-left:15px;max-width:850px}
        .mn-root .statement{background:var(--dark);color:#fff;padding:120px 0}.mn-root .statement-inner{display:grid;grid-template-columns:1fr 1fr;gap:70px}.mn-root .statement-inner>.stamp{font-size:clamp(70px,10vw,145px);letter-spacing:-.1em;font-weight:900;line-height:.8;opacity:.09}.mn-root .statement h2{font-size:clamp(38px,5vw,68px);font-weight:900;letter-spacing:-.07em;line-height:1;margin:0}.mn-root .statement p{color:#c5c5cc;font-size:18px;margin:25px 0 0}
        .mn-root .offering{padding:130px 0}.mn-root .offer-top{max-width:590px;margin-left:auto}.mn-root .offer-top>p{color:#666;font-size:18px}.mn-root .offer-grid{margin-top:75px;display:grid;grid-template-columns:1fr 1fr;gap:0 90px}.mn-root .offer{padding:28px 0 34px;border-top:1px solid #c9c9cd}.mn-root .offer h3{font-size:27px;letter-spacing:-.04em;margin:0}.mn-root .offer p{font-size:17px;color:#707177;max-width:430px;margin:14px 0 0}.mn-root .featured{background:var(--clay);color:#fff;padding:57px 55px;min-height:310px;display:flex;flex-direction:column;justify-content:space-between;margin-top:55px}.mn-root .featured h3{font-size:clamp(30px,3.5vw,47px);line-height:1.05;letter-spacing:-.065em;max-width:650px;margin:0}.mn-root .featured a{font-weight:700;display:inline-flex;align-items:center;gap:15px}
        .mn-root .group-section{background:#f6f5f2;padding:110px 0}.mn-root .group-layout{display:grid;grid-template-columns:1fr 1fr;gap:80px}.mn-root .group-layout p{color:#62666b;font-size:18px}.mn-root .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-top:50px}.mn-root .stat{border-top:1px solid #bdbfc2;padding-top:20px}.mn-root .stat strong{display:block;font-size:clamp(33px,4.5vw,64px);letter-spacing:-.07em}.mn-root .stat span{display:block;font-size:14px;line-height:1.5;color:#62666b}
        .mn-root .steps{padding:120px 0}.mn-root .steps-grid{display:grid;grid-template-columns:1fr 1fr;gap:80px}.mn-root .step{display:flex;gap:25px;padding:23px 0;border-top:1px solid #d5d3d4}.mn-root .step b{font-size:14px}.mn-root .step span{font-size:20px;font-weight:800;letter-spacing:-.03em}.mn-root .step p{margin:6px 0 0;color:#686a70;font-size:15px}
        .mn-root .faq{padding:95px 0;background:#151623;color:#fff}.mn-root .faq-grid{display:grid;grid-template-columns:1fr 1fr;gap:75px}.mn-root .faq-item{border-top:1px solid #50515b}.mn-root .faq-item button{border:none;background:none;color:#fff;width:100%;padding:24px 0;display:flex;justify-content:space-between;align-items:center;text-align:left;font-weight:700;font-size:18px;gap:20px}.mn-root .faq-item p{margin:0 0 23px;color:#d4d4dc;font-size:16px}
        .mn-root .contact{padding:100px 0 110px}.mn-root .contact h2{font-size:clamp(53px,8vw,112px);line-height:.92;font-weight:900;letter-spacing:-.09em;max-width:900px;margin:25px 0}.mn-root .contact p{font-size:17px;max-width:650px;color:#666}.mn-root .contact .pill{margin-top:24px}
        .mn-root footer{background:var(--ink);color:#fff;padding:75px 0 35px}.mn-root .foot-word{font-size:clamp(48px,9.8vw,137px);letter-spacing:-.095em;line-height:.85;font-weight:900;overflow-wrap:anywhere;margin:35px 0 90px}.mn-root .foot-row{display:flex;justify-content:space-between;gap:30px;flex-wrap:wrap;border-top:1px solid #405054;padding-top:24px;color:#c9cdd0;font-size:14px}.mn-root .foot-row a{text-decoration:underline}
        .mn-root .modal-back{position:fixed;inset:0;background:#000b;z-index:100;display:grid;place-items:center;padding:15px}.mn-root .modal{background:#fff;max-width:720px;width:100%;max-height:90vh;overflow-y:auto;padding:35px 40px;position:relative}.mn-root .close{position:absolute;right:22px;top:18px;border:0;background:none;font-size:30px}.mn-root .modal h2{font-size:clamp(33px,5vw,50px);line-height:1;letter-spacing:-.07em;margin:15px 0}.mn-root .modal h3{margin:26px 0 8px;font-size:21px}.mn-root .modal .price{font-size:33px;font-weight:900}.mn-root .modal ul{padding-left:20px;line-height:1.85}.mn-root .modal p{color:#50535a}
        @media(max-width:900px){.mn-root .container{width:min(100% - 38px,1200px)}.mn-root .navlinks{display:none;position:absolute;top:72px;left:18px;right:18px;background:#fff;padding:26px;flex-direction:column;align-items:start;border:1px solid #ddd;gap:22px}.mn-root .navlinks.open{display:flex}.mn-root .menu-btn{display:block}.mn-root .nav .pill{display:none}.mn-root .hero{min-height:780px}.mn-root .hero-grid{grid-template-columns:1fr}.mn-root .hero-name{font-size:clamp(65px,14vw,110px)}.mn-root .hero-side{padding:45px 0 0;justify-self:start;max-width:600px}.mn-root .hero-side h1{font-size:58px}.mn-root .jet-wrap{top:385px;left:-15%;right:-15%;}.mn-root .hero-caption{padding-top:300px}.mn-root .intro-grid,.mn-root .statement-inner,.mn-root .group-layout,.mn-root .steps-grid,.mn-root .faq-grid{grid-template-columns:1fr;gap:35px}.mn-root .intro-text{grid-column:auto}.mn-root .trip-list{grid-template-columns:1fr 1fr}.mn-root .offer-grid{gap:0 25px}}
        @media(max-width:590px){.mn-root .hero{min-height:780px;padding-top:100px}.mn-root .hero-name{font-size:clamp(55px,15vw,83px);margin-top:16px}.mn-root .hero-side{padding-top:42px}.mn-root .hero-side h1{font-size:54px}.mn-root .hero-side p{font-size:15px;margin:14px 0 20px}.mn-root .jet-wrap{top:410px;left:-37%;right:-37%}.mn-root .hero-caption{padding-top:280px;font-size:10px}.mn-root .intro,.mn-root .offering,.mn-root .steps{padding:75px 0}.mn-root .trip-list{grid-template-columns:1fr;gap:35px;margin-top:36px}.mn-root .trip-img{height:270px}.mn-root .offer-grid{grid-template-columns:1fr}.mn-root .featured{padding:35px 28px}.mn-root .group-section,.mn-root .statement,.mn-root .faq,.mn-root .contact{padding:75px 0}.mn-root .stats{gap:8px}.mn-root .stat span{font-size:12px}.mn-root .modal{padding:30px 20px}.mn-root .foot-word{margin-bottom:55px}}
        @media(prefers-reduced-motion:reduce){.mn-root .jet-wrap{animation:none}.mn-root .pill{transition:none}}
      `}</style>

      <header>
        <nav className="container nav" aria-label="Үндсэн цэс">
          <a className="brand" href="#home">MONGOL NAMSHIN<span style={{ color: "#bc7155" }}>®</span></a>
          <div className={`navlinks${menuOpen ? " open" : ""}`}>
            <a href="#tours" onClick={() => setMenuOpen(false)}>Аяллууд</a>
            <a href="#services" onClick={() => setMenuOpen(false)}>Үйлчилгээ</a>
            <a href="#process" onClick={() => setMenuOpen(false)}>Бүртгэлийн үе шат</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Холбоо барих</a>
          </div>
          <a className="pill" href="#tours">Аяллуудыг үзэх <Arrow light /></a>
          <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Цэс хаах" : "Цэс нээх"} aria-expanded={menuOpen}>{menuOpen ? "×" : "☰"}</button>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="container hero-grid">
          <div><p className="eyebrow">Travel · Education · Discovery</p><div className="hero-name"><span>MONGOL</span><span>NAMSHIN.</span></div></div>
          <div className="hero-side"><h1>Beyond<br />Travel.</h1><p>Хил хязгаараас цааш. Мэдлэг, соёл, шинэ туршлагад хүрэх аялал.</p><a href="#tours" className="pill">Аяллаа сонгох <Arrow light /></a></div>
        </div>
        <JetArt />
        <div className="container hero-caption"><span>DISCOVER THE WORLD DIFFERENTLY</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="intro" id="tours">
        <div className="container">
          <div className="intro-grid"><div className="eyebrow">01 / Featured travel</div><div className="intro-text"><h2 className="section-head">An education<br />in adventure.</h2><p>БНСУ-ын их сургуулийн орчин, соёл, шинэ технологитой танилцах гурван аяллын мэдээллийг нэг дор харьцуулаарай.</p><span className="eyebrow">2027 / WINTER PROGRAMMES</span></div></div>
          <div className="trip-list">{tours.map((tour) => <article className="trip" key={tour.id}><img className="trip-img" src={tour.photo} alt={`${tour.title} — аяллын уур амьсгалын жишээ зураг`} loading="lazy" /><div className="eyebrow">{tour.kicker}</div><h3 className="trip-title">{tour.title}</h3><p className="trip-meta">{tour.dates} · {tour.duration}</p><p className="trip-meta">{tour.route}</p><div className="trip-price">{tour.price}<small>Нэг сурагчийн үнэ · Нислэгийн тийз тусдаа</small></div><button type="button" onClick={() => setSelected(tour)}>Дэлгэрэнгүй үзэх <Arrow /></button></article>)}</div>
          <p className="source-note"><strong>Үнэ ба хөтөлбөрийн эх сурвалж:</strong> K-Gate.mn (2026.12.01-нд шалгасан). Энэ нь лавлах зорилготой танилцуулга бөгөөд MONGOL NAMSHIN-ийн өөрийн аяллын санал, бүртгэл, албан ёсны үнэ гэсэн үг биш. Бүртгэлийн эцсийн хугацаа: 2026.12.14. <a href="https://k-gate.mn/tours" target="_blank" rel="noopener noreferrer" style={{textDecoration:"underline"}}>Эх сурвалжийг үзэх ↗</a></p>
        </div>
      </section>

      <section className="statement"><div className="container statement-inner"><div className="stamp" aria-hidden="true">GO<br />BEYOND.</div><div><p className="eyebrow" style={{color:"#bc7155",marginTop:0}}>02 / Discover more</p><h2>Some journeys<br />change how<br />you see the world.</h2><p>Аялал бол зөвхөн очих газар биш. Сонголтоо өргөжүүлэх, шинэ боломжийг нээх, өөрийгөө таних туршлага.</p></div></div></section>

      <section className="offering" id="services"><div className="container"><div className="offer-top"><p className="eyebrow">03 / Our directions</p><h2 className="section-head">A journey<br />for every<br />curiosity.</h2><p>Суралцах, амрах, танин мэдэх болон байгууллагын хэрэгцээтэй аяллын төрөл бүрийн чиглэлийг танилцуулж байна.</p></div><div className="offer-grid"><div className="offer"><h3>Боловсролын аялал.</h3><p>Их сургуулийн кампус, боловсролын орчин, танин мэдэхүйн хөтөлбөр.</p></div><div className="offer"><h3>Гадаад аялал.</h3><p>Олон орны соёл, хот, байгальтай танилцах аяллын санаанууд.</p></div><div className="offer"><h3>Дотоод аялал.</h3><p>Монгол орны өв соёл, байгалийн онцгой маршрутууд.</p></div><div className="offer"><h3>Захиалгат аялал.</h3><p>Анги хамт олон, сургууль, байгууллагын зорилгод нийцсэн хувилбарууд.</p></div></div><div className="featured"><p className="eyebrow">Tailored experiences</p><h3>Өөрийн зорилгод тохирсон аяллын тухай ярилцъя.</h3><a href="#contact">Холбоо барих хэсэг <Arrow light /></a></div></div></section>

      <section className="group-section"><div className="container"><div className="group-layout"><div><p className="eyebrow">04 / Group reference</p><h2 className="section-head">Better<br />together.</h2></div><div><p>K-Gate-ийн зарласан сургуулийн багийн нөхцөлийн жишээ. Энэ нөхцөл MONGOL NAMSHIN-д автоматаар үйлчлэхгүй.</p><div className="stats"><div className="stat"><strong>15+1</strong><span>15 сурагч + 1 багш үнэ төлбөргүй</span></div><div className="stat"><strong>45+4</strong><span>45 сурагчтай гурван баг + 4 насанд хүрэгчийн хөнгөлөлт</span></div><div className="stat"><strong>100%</strong><span>Үнэгүй оролцогчдын нислэг, аяллыг K-Gate хариуцна</span></div></div><p style={{fontSize:13,marginTop:24}}>Эх сурвалж: <a href="https://k-gate.mn/tours" target="_blank" rel="noopener noreferrer" style={{textDecoration:"underline"}}>K-Gate-ийн багийн нөхцөл</a>.</p></div></div></div></section>

      <section className="steps" id="process"><div className="container steps-grid"><div><p className="eyebrow">05 / How it works</p><h2 className="section-head">From idea<br />to departure.</h2><p style={{maxWidth:440,fontSize:17,color:"#707177",marginTop:28}}>Доорх нь K-Gate-ийн сургуулийн багийн бүртгэлийн жишиг дараалал. MONGOL NAMSHIN-ийн өөрийн бүртгэлийн журам хараахан баталгаажаагүй.</p></div><div>{[["01","Сургуулийн хүсэлт","Сургуулийн удирдлага аяллын мэдээлэл авна."],["02","Танилцуулга","Хөтөлбөр, нөхцөлийг сургууль болон эцэг эхчүүдэд тайлбарлана."],["03","Гэрээ, төлбөр","Оролцогчийн нэрсийг бүрдүүлж, гэрээний дагуу төлнө."],["04","Визийн материал","Аяллын визийн материалыг нэгтгэн мэдүүлнэ."],["05","Аялал эхэлнэ","Явахын өмнөх мэдээлэл, нислэг, хөтөлбөрийн эхлэл."]].map(([n,t,d]) => <div className="step" key={n}><b>{n}</b><div><span>{t}</span><p>{d}</p></div></div>)}</div></div></section>

      <section className="faq"><div className="container faq-grid"><div><p className="eyebrow" style={{color:"#bc7155"}}>06 / Frequently asked</p><h2 className="section-head">Good<br />to know.</h2></div><div>{[["Эндэх үнэ хэнийх вэ?","K-Gate.mn-ийн 2026 оны 12-р сарын 1-нд нийтэд харагдсан үнийг жишиг мэдээлэл болгон үзүүлсэн. MONGOL NAMSHIN-ийн албан ёсны үнэ биш."],["Онгоцны тийз үнэд багтсан уу?","Үгүй. Энд харуулсан гурван аяллын үнэд нислэгийн тийз тусдаа гэж эх сурвалжид бичсэн."],["Хэнд зориулсан аяллууд вэ?","K-Gate-ийн эдгээр хөтөлбөр ЕБС-ийн 10–12-р ангийн сурагчдад чиглэсэн бөгөөд бүртгэл нь сургуулиар дамжина."],["Бүртгэлийн хугацаа хэдий хүртэл вэ?","K-Gate-ийн хуудсанд 2026 оны 12-р сарын 14-ний өдрийг нэрс, төлбөр хүлээн авах сүүлийн өдөр гэж заасан."],["Эндээс шууд захиалж болох уу?","Одоогоор болохгүй. Энэ бол загвар сайт; MONGOL NAMSHIN-ийн захиалгын систем, холбоо барих мэдээлэл хараахан холбогдоогүй."]].map(([q,a],i)=><div className="faq-item" key={q}><button onClick={()=>setFaq(faq===i?null:i)} aria-expanded={faq===i}>{q}<span>{faq===i?"−":"+"}</span></button>{faq===i&&<p>{a}</p>}</div>)}</div></div></section>

      <section className="contact" id="contact"><div className="container"><p className="eyebrow">07 / Next chapter</p><h2>Ready for what<br />comes next?</h2><p>Энэ нь MONGOL NAMSHIN-ийн сайтын эхний загвар хувилбар. Албан ёсны утас, имэйл, захиалгын сувгийг баталгаажуулсны дараа энд нэмж, хэрэглэгчийн хүсэлтийг хүлээн авах боломжтой болгоно.</p><a className="pill" href="#tours">Аяллын мэдээлэл үзэх <Arrow light /></a></div></section>

      <footer><div className="container"><div className="eyebrow">Explore / Learn / Experience</div><div className="foot-word">MONGOL<br />NAMSHIN.</div><div className="foot-row"><span>© {new Date().getFullYear()} MONGOL NAMSHIN · Загвар хувилбар</span><span><a href="#home">Дээш очих ↑</a> &nbsp; <a href="https://k-gate.mn/tours" target="_blank" rel="noopener noreferrer">Аяллын үнийн эх сурвалж ↗</a></span></div></div></footer>

      {selected&&<div className="modal-back" role="presentation" onClick={()=>setSelected(null)}><div className="modal" role="dialog" aria-modal="true" aria-label={selected.title} onClick={(e)=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)} aria-label="Хаах">×</button><div className="eyebrow">REFERENCE PROGRAMME · K-GATE</div><h2>{selected.title}</h2><p>{selected.detail}</p><div className="price">{selected.price}</div><p>Нэг сурагч · Нислэгийн тийз тусдаа</p><p><strong>Огноо:</strong> {selected.dates} · <strong>Хугацаа:</strong> {selected.duration}</p><p><strong>Маршрут:</strong> {selected.route}</p><p><strong>Нэрс, төлбөрийн эцсийн хугацаа (K-Gate):</strong> 2026.12.14</p><h3>Танилцах сургууль</h3><ul>{selected.schools.map((s)=><li key={s}>{s}</li>)}</ul><h3>Эх сурвалжид дурдсан үйлчилгээ</h3><ul>{selected.included.map((s)=><li key={s}>{s}</li>)}</ul><h3>Тусдаа зардал</h3><ul>{selected.excludes.map((s)=><li key={s}>{s}</li>)}</ul><p style={{fontSize:13}}>Энэ нь MONGOL NAMSHIN-ийн санал биш. Нарийвчилсан багц, нөхцөлийг эх сурвалжаас шалгана уу.</p><a className="pill" href={selected.source} target="_blank" rel="noopener noreferrer">K-Gate дээрээс шалгах <Arrow light /></a></div></div>}
    </main>
  );
}
