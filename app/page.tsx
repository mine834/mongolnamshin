"use client";

import { useEffect, useState } from "react";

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

function HeroVisual() {
  return (
    <div className="hero-photo" role="img" aria-label="Онгоцны цонхоор харагдах тэнгэр, үүлс — аяллын гэрэл зураг">
      <div className="hero-photo-credit">TRAVEL · CULTURE · DISCOVERY</div>
    </div>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<Tour | null>(null);
  const [faq, setFaq] = useState<number | null>(0);
  const [activeTour, setActiveTour] = useState(0);
  const [galleryPaused, setGalleryPaused] = useState(false);

  function showTour(index: number) {
    setActiveTour((index + tours.length) % tours.length);
  }

  useEffect(() => {
    if (galleryPaused || selected) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setActiveTour((current) => (current + 1) % tours.length);
      }
    }, 6000);
    return () => window.clearInterval(timer);
  }, [galleryPaused, selected]);

  return (
    <main className="mn-root">
      <style>{`
        .mn-root{--ink:#000d10;--muted:#73767d;--line:#d5d3d4;--clay:#bc7155;--dark:#0f0f1c;color:var(--ink);font-family:Arial,Helvetica,sans-serif;background:#fff;overflow:hidden}
        .mn-root *{box-sizing:border-box}.mn-root a{text-decoration:none;color:inherit}.mn-root button{font:inherit;cursor:pointer}.mn-root .container{width:min(1200px,calc(100% - 64px));margin:auto}
        .mn-root .pill{border-radius:999px;padding:15px 25px;background:var(--ink);color:#fff;display:inline-flex;gap:18px;align-items:center;border:1px solid var(--ink);font-weight:700;font-size:15px;transition:transform .2s,background .2s}.mn-root .pill:hover{transform:translateY(-3px);background:#263642}.mn-root .pill.outline{background:transparent;color:var(--ink)}.mn-root .pill.outline:hover{background:#fff}.mn-root .pill.white{background:#fff;color:var(--ink);border-color:#fff}
        .mn-root .arrow{display:inline-grid;place-items:center;width:26px;height:26px;border:1px solid currentColor;border-radius:50%;font-size:18px}.mn-root .eyebrow{font-size:12px;letter-spacing:.18em;font-weight:800;text-transform:uppercase}.mn-root .section-head{font-size:clamp(40px,5.5vw,77px);letter-spacing:-.075em;line-height:.98;font-weight:900;margin:16px 0 0}.mn-root p{line-height:1.6}
        .mn-root header{position:absolute;left:0;right:0;z-index:10;top:0}.mn-root .nav{display:flex;align-items:center;justify-content:space-between;padding:25px 0;gap:24px}.mn-root .brand{font-size:18px;font-weight:900;letter-spacing:-.055em;white-space:nowrap}.mn-root .navlinks{display:flex;gap:34px;align-items:center;font-size:15px;font-weight:700}.mn-root .navlinks a:hover{opacity:.65}.mn-root .menu-btn{display:none;border:1px solid #000d10;background:transparent;border-radius:100%;height:48px;width:48px;font-size:23px}
        .mn-root .hero{min-height:820px;background:linear-gradient(180deg,#c8d8e0 0%,#edf0eb 55%,#f6f1e8 85%,#fff 100%);position:relative;padding-top:120px;isolation:isolate}.mn-root .hero-grid{display:grid;grid-template-columns:1.08fr .92fr;position:relative;z-index:2}.mn-root .hero-name{font-size:clamp(78px,11.6vw,170px);font-weight:900;line-height:.77;letter-spacing:-.105em;margin:28px 0 0;position:relative;z-index:4}.mn-root .hero-name span{display:block}.mn-root .hero-side{padding:110px 0 0 30px;max-width:470px;justify-self:end}.mn-root .hero-side h1{font-size:clamp(52px,6vw,81px);font-weight:900;letter-spacing:-.085em;line-height:.94;margin:0}.mn-root .hero-side p{font-size:17px;max-width:360px;margin:24px 0 30px}.mn-root .hero-caption{position:relative;z-index:3;display:flex;justify-content:space-between;align-items:end;padding-top:250px;padding-bottom:45px;font-weight:700;font-size:13px;letter-spacing:.08em}.mn-root .hero-photo{position:absolute;left:0;right:0;top:345px;height:460px;z-index:1;background-image:linear-gradient(180deg,rgba(236,242,246,.10),rgba(5,20,32,.06)),url("https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2200&q=90");background-position:center 48%;background-size:cover;box-shadow:none;filter:saturate(.72)}.mn-root .hero-photo:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#ecf0eb 0%,transparent 22%,transparent 80%,rgba(0,13,16,.16) 100%);pointer-events:none}.mn-root .hero-photo-credit{position:absolute;bottom:22px;right:max(4%,calc((100% - 1200px)/2));z-index:2;font-size:11px;letter-spacing:.23em;font-weight:700;color:#fff;text-shadow:0 1px 8px #0009}
        .mn-root .intro{padding:115px 0 130px}.mn-root .intro-grid{display:grid;grid-template-columns:1fr 1fr;gap:80px}.mn-root .intro-text{grid-column:2}.mn-root .intro-text>p{font-size:18px;color:#5b5f64;margin:24px 0 30px}.mn-root .trip-list{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:65px}.mn-root .trip{min-width:0;border-top:1px solid #b8b8ba}.mn-root .trip-img{width:100%;height:236px;object-fit:cover;margin:22px 0 20px;background:#e0e0e0}.mn-root .trip .trip-title{font-size:29px;font-weight:800;letter-spacing:-.05em;line-height:1.08;margin:14px 0}.mn-root .trip .trip-meta{color:#686a70;font-size:15px;margin:5px 0}.mn-root .trip .trip-price{font-weight:900;font-size:29px;letter-spacing:-.05em;margin:19px 0}.mn-root .trip .trip-price small{display:block;font-size:12px;font-weight:500;color:#666;letter-spacing:0;margin-top:5px}.mn-root .trip button{border:none;background:none;padding:12px 0;font-weight:800;display:flex;align-items:center;gap:13px}.mn-root .trip button:hover{text-decoration:underline}.mn-root .source-note{font-size:13px;color:#62656a;margin:34px 0 0;border-left:3px solid var(--clay);padding-left:15px;max-width:850px}
        .mn-root .statement{background:var(--dark);color:#fff;padding:120px 0}.mn-root .statement-inner{display:grid;grid-template-columns:1fr 1fr;gap:70px}.mn-root .statement-inner>.stamp{font-size:clamp(70px,10vw,145px);letter-spacing:-.1em;font-weight:900;line-height:.8;opacity:.09}.mn-root .statement h2{font-size:clamp(38px,5vw,68px);font-weight:900;letter-spacing:-.07em;line-height:1;margin:0}.mn-root .statement p{color:#c5c5cc;font-size:18px;margin:25px 0 0}
        .mn-root .offering{padding:130px 0}.mn-root .offer-top{max-width:590px;margin-left:auto}.mn-root .offer-top>p{color:#666;font-size:18px}.mn-root .offer-grid{margin-top:75px;display:grid;grid-template-columns:1fr 1fr;gap:0 90px}.mn-root .offer{padding:28px 0 34px;border-top:1px solid #c9c9cd}.mn-root .offer h3{font-size:27px;letter-spacing:-.04em;margin:0}.mn-root .offer p{font-size:17px;color:#707177;max-width:430px;margin:14px 0 0}.mn-root .featured{background:var(--clay);color:#fff;padding:57px 55px;min-height:310px;display:flex;flex-direction:column;justify-content:space-between;margin-top:55px}.mn-root .featured h3{font-size:clamp(30px,3.5vw,47px);line-height:1.05;letter-spacing:-.065em;max-width:650px;margin:0}.mn-root .featured a{font-weight:700;display:inline-flex;align-items:center;gap:15px}
        .mn-root .group-section{background:#f6f5f2;padding:110px 0}.mn-root .group-layout{display:grid;grid-template-columns:1fr 1fr;gap:80px}.mn-root .group-layout p{color:#62666b;font-size:18px}.mn-root .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-top:50px}.mn-root .stat{border-top:1px solid #bdbfc2;padding-top:20px}.mn-root .stat strong{display:block;font-size:clamp(33px,4.5vw,64px);letter-spacing:-.07em}.mn-root .stat span{display:block;font-size:14px;line-height:1.5;color:#62666b}
        .mn-root .steps{padding:120px 0}.mn-root .steps-grid{display:grid;grid-template-columns:1fr 1fr;gap:80px}.mn-root .step{display:flex;gap:25px;padding:23px 0;border-top:1px solid #d5d3d4}.mn-root .step b{font-size:14px}.mn-root .step span{font-size:20px;font-weight:800;letter-spacing:-.03em}.mn-root .step p{margin:6px 0 0;color:#686a70;font-size:15px}
        .mn-root .faq{padding:95px 0;background:#151623;color:#fff}.mn-root .faq-grid{display:grid;grid-template-columns:1fr 1fr;gap:75px}.mn-root .faq-item{border-top:1px solid #50515b}.mn-root .faq-item button{border:none;background:none;color:#fff;width:100%;padding:24px 0;display:flex;justify-content:space-between;align-items:center;text-align:left;font-weight:700;font-size:18px;gap:20px}.mn-root .faq-item p{margin:0 0 23px;color:#d4d4dc;font-size:16px}
        .mn-root .contact{padding:100px 0 110px}.mn-root .contact h2{font-size:clamp(53px,8vw,112px);line-height:.92;font-weight:900;letter-spacing:-.09em;max-width:900px;margin:25px 0}.mn-root .contact p{font-size:17px;max-width:650px;color:#666}.mn-root .contact .pill{margin-top:24px}
        .mn-root footer{background:var(--ink);color:#fff;padding:75px 0 35px}.mn-root .foot-word{font-size:clamp(48px,9.8vw,137px);letter-spacing:-.095em;line-height:.85;font-weight:900;overflow-wrap:anywhere;margin:35px 0 90px}.mn-root .foot-row{display:flex;justify-content:space-between;gap:30px;flex-wrap:wrap;border-top:1px solid #405054;padding-top:24px;color:#c9cdd0;font-size:14px}.mn-root .foot-row a{text-decoration:underline}
        .mn-root .modal-back{position:fixed;inset:0;background:#000b;z-index:100;display:grid;place-items:center;padding:15px}.mn-root .modal{background:#fff;max-width:720px;width:100%;max-height:90vh;overflow-y:auto;padding:35px 40px;position:relative}.mn-root .close{position:absolute;right:22px;top:18px;border:0;background:none;font-size:30px}.mn-root .modal h2{font-size:clamp(33px,5vw,50px);line-height:1;letter-spacing:-.07em;margin:15px 0}.mn-root .modal h3{margin:26px 0 8px;font-size:21px}.mn-root .modal .price{font-size:33px;font-weight:900}.mn-root .modal ul{padding-left:20px;line-height:1.85}.mn-root .modal p{color:#50535a}
        @media(max-width:900px){.mn-root .container{width:min(100% - 38px,1200px)}.mn-root .navlinks{display:none;position:absolute;top:72px;left:18px;right:18px;background:#fff;padding:26px;flex-direction:column;align-items:start;border:1px solid #ddd;gap:22px}.mn-root .navlinks.open{display:flex}.mn-root .menu-btn{display:block}.mn-root .nav .pill{display:none}.mn-root .hero{min-height:780px}.mn-root .hero-grid{grid-template-columns:1fr}.mn-root .hero-name{font-size:clamp(65px,14vw,110px)}.mn-root .hero-side{padding:45px 0 0;justify-self:start;max-width:600px}.mn-root .hero-side h1{font-size:58px}.mn-root .hero-photo{position:absolute;left:0;right:0;top:345px;height:440px;z-index:1;background-image:linear-gradient(180deg,rgba(240,244,245,.03),rgba(5,20,32,.08)),url("https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2200&q=90");background-position:center 45%;background-size:cover;filter:saturate(.72)}.mn-root .hero-photo:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#edf0eb 0%,transparent 22%,transparent 90%,rgba(0,13,16,.12) 100%)}.mn-root .hero-photo-credit{position:absolute;bottom:18px;right:3%;z-index:2;font-size:11px;letter-spacing:.2em;font-weight:700;color:#fff;text-shadow:0 1px 5px #0009}
        } /* Close the tablet breakpoint before declaring mobile/global styles */
        @media(max-width:590px){.mn-root .hero{min-height:780px;padding-top:100px}.mn-root .hero-name{font-size:clamp(55px,15vw,83px);margin-top:16px}.mn-root .hero-side{padding-top:42px}.mn-root .hero-side h1{font-size:54px}.mn-root .hero-side p{font-size:15px;margin:14px 0 20px}.mn-root .hero-photo{top:425px;height:355px;background-position:50% center}.mn-root .hero-caption{padding-top:280px;font-size:10px}.mn-root .intro,.mn-root .offering,.mn-root .steps{padding:75px 0}.mn-root .trip-list{grid-template-columns:1fr;gap:35px;margin-top:36px}.mn-root .trip-img{height:270px}.mn-root .offer-grid{grid-template-columns:1fr}.mn-root .featured{padding:35px 28px}.mn-root .group-section,.mn-root .statement,.mn-root .faq,.mn-root .contact{padding:75px 0}.mn-root .stats{gap:8px}.mn-root .stat span{font-size:12px}.mn-root .modal{padding:30px 20px}.mn-root .foot-word{margin-bottom:55px}}
        @media(prefers-reduced-motion:reduce){.mn-root .hero-photo{animation:none}.mn-root .pill{transition:none}}
        /* Refined layout: image, caption and following section align cleanly. */
        .mn-root .hero{min-height:900px;padding-top:136px;background:#dbe6e8;overflow:hidden}
        .mn-root .hero-grid{grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:48px}
        .mn-root .hero-grid>div{min-width:0}
        .mn-root .hero-name{font-size:clamp(68px,7.65vw,130px);line-height:.84;letter-spacing:-.085em;margin-top:30px}
        .mn-root .hero-side{padding:85px 0 0;max-width:430px}
        .mn-root .hero-side h1{font-size:clamp(52px,5vw,78px)}
        .mn-root .hero-photo{top:355px;bottom:0;height:auto;filter:saturate(.78);background-position:center 50%}
        .mn-root .hero-photo:after{background:linear-gradient(180deg,rgba(219,230,232,.78) 0%,transparent 24%,transparent 63%,rgba(0,13,16,.45) 100%)}
        .mn-root .hero-caption{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);width:min(1200px,calc(100% - 64px));padding:0;align-items:center;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.45)}
        .mn-root .hero-photo-credit{bottom:78px}
        .mn-root .intro{padding:86px 0 118px}
        @media(max-width:900px){
          .mn-root .hero{min-height:1020px;padding-top:110px}
          .mn-root .hero-grid{grid-template-columns:1fr;gap:0}
          .mn-root .hero-name{font-size:clamp(70px,12vw,112px);margin-top:22px}
          .mn-root .hero-side{padding:33px 0 0;justify-self:start}
          .mn-root .hero-side h1{font-size:clamp(46px,7vw,66px)}
          .mn-root .hero-photo{top:515px;bottom:0;height:auto;background-position:50% 50%}
          .mn-root .hero-caption{width:calc(100% - 38px);bottom:26px}
          .mn-root .hero-photo-credit{bottom:76px}
          .mn-root .intro{padding:75px 0 100px}
        }
        @media(max-width:590px){
          .mn-root .hero{min-height:880px;padding-top:106px}
          .mn-root .hero-name{font-size:clamp(54px,13.9vw,82px);line-height:.88;letter-spacing:-.09em}
          .mn-root .hero-side{padding-top:28px}
          .mn-root .hero-side h1{font-size:clamp(45px,11vw,59px)}
          .mn-root .hero-side p{max-width:310px;font-size:15px;margin:16px 0 20px}
          .mn-root .hero-photo{top:490px;bottom:0;height:auto;background-position:55% 50%}
          .mn-root .hero-photo:after{background:linear-gradient(180deg,rgba(219,230,232,.75),transparent 24%,transparent 55%,rgba(0,13,16,.55))}
          .mn-root .hero-caption{font-size:9px;letter-spacing:.025em;bottom:22px;gap:15px}
          .mn-root .hero-photo-credit{font-size:9px;bottom:65px}
          .mn-root .intro{padding:67px 0 85px}
        }

        /* Interactive expanding photographic gallery */
        .mn-root .travel-showcase{margin-top:54px}
        .mn-root .travel-toolbar{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:20px}
        .mn-root .travel-counter{display:flex;align-items:baseline;gap:4px;color:#85888d;font-size:16px}
        .mn-root .travel-counter strong{font-size:30px;letter-spacing:-.06em;color:var(--ink)}
        .mn-root .travel-counter-text{margin-left:17px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#777}
        .mn-root .travel-controls{display:flex;gap:8px}
        .mn-root .travel-controls button{display:grid;place-items:center;width:48px;height:48px;border:1px solid #000d10;border-radius:50%;background:#fff;color:#000d10;font-size:25px;transition:background .2s,color .2s}
        .mn-root .travel-controls button:hover{background:#000d10;color:#fff}
        .mn-root .expanding-gallery{display:flex;gap:12px;height:590px;min-width:0;overflow:hidden}
        .mn-root .expanding-panel{position:relative;flex:0 0 14%;min-width:0;overflow:hidden;background:#27353a;transition:flex-basis .7s cubic-bezier(.22,1,.36,1)}
        .mn-root .expanding-panel.is-active{flex:1 1 auto}
        .mn-root .expanding-panel:before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(0,0,0,.18),transparent 32%,rgba(0,0,0,.74) 100%);pointer-events:none}
        .mn-root .expanding-photo{width:100%;height:100%;object-fit:cover;display:block;transition:transform .9s cubic-bezier(.22,1,.36,1);filter:saturate(.84)}
        .mn-root .expanding-panel.is-active .expanding-photo{transform:scale(1.025);filter:saturate(.95)}
        .mn-root .expanding-preview{position:absolute;inset:0;width:100%;border:0;background:transparent;color:#fff;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:24px 7px;cursor:pointer}
        .mn-root .expanding-preview span:first-child{font-weight:800;font-size:14px;letter-spacing:.1em}
        .mn-root .expanding-preview span:last-child{writing-mode:vertical-rl;transform:rotate(180deg);font-size:14px;letter-spacing:.06em;font-weight:700;white-space:nowrap;max-height:360px;overflow:hidden}
        .mn-root .expanding-panel.is-active .expanding-preview{display:none}
        .mn-root .expanding-content{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:50px 44px 37px;color:#fff;max-width:720px}
        .mn-root .expanding-content .eyebrow{color:#e6e9e8;font-size:12px}
        .mn-root .expanding-content h3{font-size:clamp(30px,3.7vw,57px);letter-spacing:-.065em;line-height:1.02;margin:13px 0 14px;font-weight:900}
        .mn-root .expanding-content .expanding-meta{font-size:15px;color:#f2f2f2;margin:3px 0}
        .mn-root .expanding-details{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:20px;margin-top:19px}
        .mn-root .expanding-price{font-size:clamp(25px,2.7vw,38px);font-weight:800;letter-spacing:-.04em;line-height:1}
        .mn-root .expanding-price small{display:block;font-size:12px;letter-spacing:0;font-weight:400;margin-top:10px;color:#e5e5e5}
        .mn-root .expanding-action{border:1px solid #fff;border-radius:999px;color:#000d10;background:#fff;padding:14px 19px;font-size:14px;font-weight:800;white-space:nowrap;display:inline-flex;align-items:center;gap:14px}
        .mn-root .expanding-action:hover{background:#eaeaea}
        .mn-root .gallery-note{margin-top:14px;font-size:13px;color:#797b81}
        .mn-root .travel-progress{display:flex;gap:9px;margin-top:21px;max-width:350px}
        .mn-root .travel-progress button{flex:1;height:20px;border:0;background:none;padding:8px 0}
        .mn-root .travel-progress span{display:block;width:100%;height:2px;background:#c4c4c4;transition:background .2s}
        .mn-root .travel-progress .active span{height:3px;background:#000d10}
        /* Four-column clean footer, intentionally separate from dark statement section */
        .mn-root footer.mn-footer{background:#f9f9f8;color:#000d10;padding:80px 0 31px}
        .mn-root .footer-grid{display:grid;grid-template-columns:1.35fr 1fr 1fr 1fr;gap:50px;padding-bottom:84px}
        .mn-root .footer-mark{width:62px;height:62px;border-radius:16px;background:#000d10;color:#fff;display:grid;place-items:center;font-size:29px;font-weight:900;letter-spacing:-.09em}
        .mn-root .footer-brand-title{margin-top:22px;font-size:18px;font-weight:900;letter-spacing:-.055em}
        .mn-root .footer-brand-copy{font-size:14px;color:#7c7d7e;max-width:235px;margin:10px 0 0}
        .mn-root .footer-column{display:flex;flex-direction:column;align-items:flex-start;gap:16px}
        .mn-root .footer-column h3{font-size:18px;margin:0 0 8px;font-weight:800;letter-spacing:-.02em}
        .mn-root .footer-column a,.mn-root .footer-column .footer-muted{font-size:17px;color:#858585;transition:color .2s}
        .mn-root .footer-column a:hover{color:#000d10}
        .mn-root .footer-social{display:flex;gap:13px;margin-top:12px;color:#2a3030;font-size:18px}
        .mn-root .footer-rule{border-top:1px solid #dedede;padding-top:20px;display:flex;align-items:center;justify-content:space-between;gap:15px;flex-wrap:wrap;color:#848484;font-size:12px}
        .mn-root .footer-rule a{text-decoration:underline}
        @media(max-width:900px){.mn-root .expanding-gallery{height:540px;gap:8px}.mn-root .expanding-panel{flex-basis:13%}.mn-root .expanding-content{padding:30px 26px 28px}.mn-root .expanding-details{align-items:start}.mn-root .footer-grid{gap:28px;grid-template-columns:1.2fr 1fr 1fr 1fr}}
        @media(max-width:590px){
          .mn-root .travel-showcase{margin-top:35px}.mn-root .expanding-gallery{height:490px;gap:5px}
          .mn-root .expanding-panel{flex-basis:12%;transition:flex-basis .55s cubic-bezier(.22,1,.36,1)}
          .mn-root .expanding-preview{padding:17px 2px}.mn-root .expanding-preview span:first-child{font-size:10px}.mn-root .expanding-preview span:last-child{font-size:11px;max-height:300px}
          .mn-root .expanding-content{padding:23px 15px 21px}
          .mn-root .expanding-content h3{font-size:clamp(23px,6vw,32px);letter-spacing:-.05em}
          .mn-root .expanding-content .eyebrow{font-size:9px;letter-spacing:.1em}
          .mn-root .expanding-content .expanding-meta{font-size:12px;line-height:1.35}
          .mn-root .expanding-details{gap:12px;margin-top:14px}.mn-root .expanding-price{font-size:22px}.mn-root .expanding-price small{font-size:10px;line-height:1.4}
          .mn-root .expanding-action{font-size:12px;padding:10px 13px}
          .mn-root .travel-counter-text{display:none}.mn-root .travel-controls button{height:40px;width:40px;font-size:22px}
          .mn-root footer.mn-footer{padding:54px 0 26px}.mn-root .footer-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:37px 22px;padding-bottom:55px}
          .mn-root .footer-column{gap:13px}.mn-root .footer-column a,.mn-root .footer-column .footer-muted{font-size:14px}.mn-root .footer-column h3{font-size:16px}
          .mn-root .footer-mark{height:51px;width:51px;font-size:23px}.mn-root .footer-brand-copy{font-size:12px}
        }
        @media(prefers-reduced-motion:reduce){.mn-root .expanding-panel,.mn-root .expanding-photo{transition:none}}
      `}</style>

      <header>
        <nav className="container nav" aria-label="Үндсэн цэс">
          <a className="brand" href="#home">MONGOL NAMSHIN<span style={{ color: "#bc7155" }}>.</span></a>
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
        <HeroVisual />
        <div className="container hero-caption"><span>DISCOVER THE WORLD DIFFERENTLY</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="intro" id="tours">
        <div className="container">
          <div className="intro-grid"><div className="eyebrow">01 / Featured travel</div><div className="intro-text"><h2 className="section-head">An education<br />in adventure.</h2><p>БНСУ-ын их сургуулийн орчин, соёл, шинэ технологитой танилцах гурван аяллын мэдээллийг нэг дор харьцуулаарай.</p><span className="eyebrow">2027 / WINTER PROGRAMMES</span></div></div>
          <div className="travel-showcase" onMouseEnter={() => setGalleryPaused(true)} onMouseLeave={() => setGalleryPaused(false)} onFocusCapture={() => setGalleryPaused(true)} onBlurCapture={(event) => {if (!event.currentTarget.contains(event.relatedTarget)) setGalleryPaused(false);}} onTouchStart={() => setGalleryPaused(true)}>
            <div className="travel-toolbar">
              <div className="travel-counter"><strong>0{activeTour + 1}</strong><span> / 0{tours.length}</span><span className="travel-counter-text">Онцлох аяллууд</span></div>
              <div className="travel-controls" aria-label="Аялал солих">
                <button type="button" aria-label="Өмнөх аялал" onClick={() => {setGalleryPaused(true);showTour(activeTour - 1);}}>←</button>
                <button type="button" aria-label="Дараагийн аялал" onClick={() => {setGalleryPaused(true);showTour(activeTour + 1);}}>→</button>
              </div>
            </div>
            <div className="expanding-gallery" aria-label="Онцлох аяллууд">
              {tours.map((tour,index) => (
                <article key={tour.id} className={`expanding-panel${index === activeTour ? " is-active" : ""}`}>
                  <img className="expanding-photo" src={tour.photo} alt={`${tour.title} — аяллын уур амьсгалын жишээ зураг`} loading="lazy" />
                  {index === activeTour ? (
                    <div className="expanding-content">
                      <div className="eyebrow">0{index + 1} / 0{tours.length} &nbsp;·&nbsp; {tour.kicker}</div>
                      <h3>{tour.title}</h3>
                      <p className="expanding-meta">{tour.dates} · {tour.duration}</p>
                      <p className="expanding-meta">{tour.route}</p>
                      <div className="expanding-details">
                        <div className="expanding-price">{tour.price}<small>Нэг сурагч · Нислэгийн тийз тусдаа</small></div>
                        <button type="button" className="expanding-action" onClick={() => setSelected(tour)}>Дэлгэрэнгүй үзэх <span aria-hidden="true">↗</span></button>
                      </div>
                    </div>
                  ) : (
                    <button className="expanding-preview" type="button" aria-label={`${tour.title} аяллыг дэлгэх`} onClick={() => {setGalleryPaused(true);showTour(index);}}>
                      <span>0{index + 1}</span><span>{tour.title}</span>
                    </button>
                  )}
                </article>
              ))}
            </div>
            <div className="travel-progress" aria-label="Аяллын сонголт">
              {tours.map((tour,i) => <button key={tour.id} type="button" className={i === activeTour ? "active" : ""} onClick={() => {setGalleryPaused(true);showTour(i);}} aria-label={`${tour.title} сонгох`} aria-current={i === activeTour ? "true" : undefined}><span /></button>)}
            </div>
            <p className="gallery-note">Карт дээр дарж аялал солино. Зургууд нь хөтөлбөрийн албан ёсны зураг биш, загварын жишээ юм.</p>
          </div>
          <p className="source-note"><strong>Үнэ ба хөтөлбөрийн эх сурвалж:</strong> K-Gate.mn (2026.12.01-нд шалгасан). Энэ нь лавлах зорилготой танилцуулга бөгөөд MONGOL NAMSHIN-ийн өөрийн аяллын санал, бүртгэл, албан ёсны үнэ гэсэн үг биш. Бүртгэлийн эцсийн хугацаа: 2026.12.14. <a href="https://k-gate.mn/tours" target="_blank" rel="noopener noreferrer" style={{textDecoration:"underline"}}>Эх сурвалжийг үзэх ↗</a></p>
        </div>
      </section>

      <section className="statement"><div className="container statement-inner"><div className="stamp" aria-hidden="true">GO<br />BEYOND.</div><div><p className="eyebrow" style={{color:"#bc7155",marginTop:0}}>02 / Discover more</p><h2>Some journeys<br />change how<br />you see the world.</h2><p>Аялал бол зөвхөн очих газар биш. Сонголтоо өргөжүүлэх, шинэ боломжийг нээх, өөрийгөө таних туршлага.</p></div></div></section>

      <section className="offering" id="services"><div className="container"><div className="offer-top"><p className="eyebrow">03 / Our directions</p><h2 className="section-head">A journey<br />for every<br />curiosity.</h2><p>Суралцах, амрах, танин мэдэх болон байгууллагын хэрэгцээтэй аяллын төрөл бүрийн чиглэлийг танилцуулж байна.</p></div><div className="offer-grid"><div className="offer"><h3>Боловсролын аялал.</h3><p>Их сургуулийн кампус, боловсролын орчин, танин мэдэхүйн хөтөлбөр.</p></div><div className="offer"><h3>Гадаад аялал.</h3><p>Олон орны соёл, хот, байгальтай танилцах аяллын санаанууд.</p></div><div className="offer"><h3>Дотоод аялал.</h3><p>Монгол орны өв соёл, байгалийн онцгой маршрутууд.</p></div><div className="offer"><h3>Захиалгат аялал.</h3><p>Анги хамт олон, сургууль, байгууллагын зорилгод нийцсэн хувилбарууд.</p></div></div><div className="featured"><p className="eyebrow">Tailored experiences</p><h3>Өөрийн зорилгод тохирсон аяллын тухай ярилцъя.</h3><a href="#contact">Холбоо барих хэсэг <Arrow light /></a></div></div></section>

      <section className="group-section"><div className="container"><div className="group-layout"><div><p className="eyebrow">04 / Group reference</p><h2 className="section-head">Better<br />together.</h2></div><div><p>K-Gate-ийн зарласан сургуулийн багийн нөхцөлийн жишээ. Энэ нөхцөл MONGOL NAMSHIN-д автоматаар үйлчлэхгүй.</p><div className="stats"><div className="stat"><strong>15+1</strong><span>15 сурагч + 1 багш үнэ төлбөргүй</span></div><div className="stat"><strong>45+4</strong><span>45 сурагчтай гурван баг + 4 насанд хүрэгчийн хөнгөлөлт</span></div><div className="stat"><strong>100%</strong><span>Үнэгүй оролцогчдын нислэг, аяллыг K-Gate хариуцна</span></div></div><p style={{fontSize:13,marginTop:24}}>Эх сурвалж: <a href="https://k-gate.mn/tours" target="_blank" rel="noopener noreferrer" style={{textDecoration:"underline"}}>K-Gate-ийн багийн нөхцөл</a>.</p></div></div></div></section>

      <section className="steps" id="process"><div className="container steps-grid"><div><p className="eyebrow">05 / How it works</p><h2 className="section-head">From idea<br />to departure.</h2><p style={{maxWidth:440,fontSize:17,color:"#707177",marginTop:28}}>Доорх нь K-Gate-ийн сургуулийн багийн бүртгэлийн жишиг дараалал. MONGOL NAMSHIN-ийн өөрийн бүртгэлийн журам хараахан баталгаажаагүй.</p></div><div>{[["01","Сургуулийн хүсэлт","Сургуулийн удирдлага аяллын мэдээлэл авна."],["02","Танилцуулга","Хөтөлбөр, нөхцөлийг сургууль болон эцэг эхчүүдэд тайлбарлана."],["03","Гэрээ, төлбөр","Оролцогчийн нэрсийг бүрдүүлж, гэрээний дагуу төлнө."],["04","Визийн материал","Аяллын визийн материалыг нэгтгэн мэдүүлнэ."],["05","Аялал эхэлнэ","Явахын өмнөх мэдээлэл, нислэг, хөтөлбөрийн эхлэл."]].map(([n,t,d]) => <div className="step" key={n}><b>{n}</b><div><span>{t}</span><p>{d}</p></div></div>)}</div></div></section>

      <section className="faq" id="faq"><div className="container faq-grid"><div><p className="eyebrow" style={{color:"#bc7155"}}>06 / Frequently asked</p><h2 className="section-head">Good<br />to know.</h2></div><div>{[["Эндэх үнэ хэнийх вэ?","K-Gate.mn-ийн 2026 оны 12-р сарын 1-нд нийтэд харагдсан үнийг жишиг мэдээлэл болгон үзүүлсэн. MONGOL NAMSHIN-ийн албан ёсны үнэ биш."],["Онгоцны тийз үнэд багтсан уу?","Үгүй. Энд харуулсан гурван аяллын үнэд нислэгийн тийз тусдаа гэж эх сурвалжид бичсэн."],["Хэнд зориулсан аяллууд вэ?","K-Gate-ийн эдгээр хөтөлбөр ЕБС-ийн 10–12-р ангийн сурагчдад чиглэсэн бөгөөд бүртгэл нь сургуулиар дамжина."],["Бүртгэлийн хугацаа хэдий хүртэл вэ?","K-Gate-ийн хуудсанд 2026 оны 12-р сарын 14-ний өдрийг нэрс, төлбөр хүлээн авах сүүлийн өдөр гэж заасан."],["Эндээс шууд захиалж болох уу?","Одоогоор болохгүй. Энэ бол загвар сайт; MONGOL NAMSHIN-ийн захиалгын систем, холбоо барих мэдээлэл хараахан холбогдоогүй."]].map(([q,a],i)=><div className="faq-item" key={q}><button onClick={()=>setFaq(faq===i?null:i)} aria-expanded={faq===i}>{q}<span>{faq===i?"−":"+"}</span></button>{faq===i&&<p>{a}</p>}</div>)}</div></div></section>

      <section className="contact" id="contact"><div className="container"><p className="eyebrow">07 / Next chapter</p><h2>Ready for what<br />comes next?</h2><p>Энэ нь MONGOL NAMSHIN-ийн сайтын эхний загвар хувилбар. Албан ёсны утас, имэйл, захиалгын сувгийг баталгаажуулсны дараа энд нэмж, хэрэглэгчийн хүсэлтийг хүлээн авах боломжтой болгоно.</p><a className="pill" href="#tours">Аяллын мэдээлэл үзэх <Arrow light /></a></div></section>

      <footer className="mn-footer" id="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <a className="footer-mark" href="#home" aria-label="MONGOL NAMSHIN нүүр хуудас">MN</a>
              <div className="footer-brand-title">MONGOL NAMSHIN</div>
              <p className="footer-brand-copy">Travel · Culture · Discovery<br />Шинэ газар, шинэ туршлага.</p>
            </div>
            <div className="footer-column">
              <h3>Аяллууд</h3>
              <a href="#tours">Онцлох аяллууд</a>
              <a href="#services">Дотоод аялал</a>
              <a href="#services">Гадаад аялал</a>
              <a href="#services">Боловсролын аялал</a>
              <a href="#services">Захиалгат аялал</a>
            </div>
            <div className="footer-column">
              <h3>Компани</h3>
              <a href="#services">Бидний чиглэл</a>
              <a href="#process">Бүртгэлийн үе шат</a>
              <a href="#contact">Холбоо барих</a>
              <a href="#home">Нүүр хуудас</a>
            </div>
            <div className="footer-column">
              <h3>Мэдээлэл</h3>
              <a href="#faq">Түгээмэл асуулт</a>
              <a href="https://k-gate.mn/tours" target="_blank" rel="noopener noreferrer">Аяллын мэдээллийн эх сурвалж ↗</a>
              <span className="footer-muted">Сошиал холбоос нэмэгдэнэ</span>
              <span className="footer-muted">Албан ёсны холбоо барих мэдээлэл баталгаажаагүй</span>
            </div>
          </div>
          <div className="footer-rule"><span>© 2026 MONGOL NAMSHIN · Загвар хувилбар</span><a href="#home">Дээш очих ↑</a></div>
        </div>
      </footer>

      {selected&&<div className="modal-back" role="presentation" onClick={()=>setSelected(null)}><div className="modal" role="dialog" aria-modal="true" aria-label={selected.title} onClick={(e)=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)} aria-label="Хаах">×</button><div className="eyebrow">REFERENCE PROGRAMME · K-GATE</div><h2>{selected.title}</h2><p>{selected.detail}</p><div className="price">{selected.price}</div><p>Нэг сурагч · Нислэгийн тийз тусдаа</p><p><strong>Огноо:</strong> {selected.dates} · <strong>Хугацаа:</strong> {selected.duration}</p><p><strong>Маршрут:</strong> {selected.route}</p><p><strong>Нэрс, төлбөрийн эцсийн хугацаа (K-Gate):</strong> 2026.12.14</p><h3>Танилцах сургууль</h3><ul>{selected.schools.map((s)=><li key={s}>{s}</li>)}</ul><h3>Эх сурвалжид дурдсан үйлчилгээ</h3><ul>{selected.included.map((s)=><li key={s}>{s}</li>)}</ul><h3>Тусдаа зардал</h3><ul>{selected.excludes.map((s)=><li key={s}>{s}</li>)}</ul><p style={{fontSize:13}}>Энэ нь MONGOL NAMSHIN-ийн санал биш. Нарийвчилсан багц, нөхцөлийг эх сурвалжаас шалгана уу.</p><a className="pill" href={selected.source} target="_blank" rel="noopener noreferrer">K-Gate дээрээс шалгах <Arrow light /></a></div></div>}
    </main>
  );
}
