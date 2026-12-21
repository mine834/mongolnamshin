"use client";
// MN_HOME_HISTORY_TABS_V1 — homepage "History" section: one period at a time in a large panel, a rail of period
// tabs with an autoplay progress bar (pattern only). Data is the same CMS history record as /history
// (components/HistoryTimeline → lib/history-content), so nothing new is written here; headings are CMS keys.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { CmsSubtree } from "./MnCmsRender";
import { useHistoryData } from "./HistoryTimeline";
import { motionAllowed } from "./MnMotion";
import type { HistoryEntry, HTri } from "../lib/history-content";
import "./home-history-tabs.css";

type Lang = "mn" | "en" | "ko";
type L3 = Record<Lang, string>;
const L = (lang: Lang, v: HTri) => (v[lang] || v.mn || "").trim();
const DELAY = 6500;

// Same wording as the /history page and the header navigation.
const HEAD = {
  title: { mn: "Түүхэн замнал", en: "Our history", ko: "회사 연혁" } as L3,
  subtitle: {
    mn: "2005 оноос өнөөдрийг хүртэлх Монгол Намшины үйл ажиллагааны гол үе шатууд.",
    en: "Key stages of Mongol Namshin’s activities since 2005.",
    ko: "2005년부터 이어온 몽골남신의 주요 활동 기록입니다.",
  } as L3,
  more: { mn: "Түүхэн замналыг бүтнээр нь үзэх", en: "See the full history", ko: "전체 연혁 보기" } as L3,
};

type Group = { period: string; entries: HistoryEntry[]; photo?: string };

export default function HomeHistoryTabs({ lang }: { lang: Lang }) {
  const data = useHistoryData();
  const groups = useMemo(() => {
    const out: Group[] = [];
    for (const e of data.entries) {
      if (!e.published || !e.period || !L(lang, e.title)) continue;
      const last = out[out.length - 1];
      if (last && last.period === e.period) last.entries.push(e); else out.push({ period: e.period, entries: [e] });
    }
    for (const g of out) g.photo = g.entries.find(e => e.images.length)?.images[0];
    return out;
  }, [data, lang]);

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(true);
  const [auto, setAuto] = useState(false);
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const hold = useRef({ view: false, hover: false, focus: false, hidden: false });
  const idx = Math.min(active, Math.max(0, groups.length - 1));

  // Autoplay only with motion allowed; pause while out of view, hovered, focused or in a hidden tab.
  useEffect(() => {
    const el = root.current;
    if (!el || groups.length < 2 || !motionAllowed()) return;
    setAuto(true);
    const sync = () => { const h = hold.current; setPaused(!h.view || h.hover || h.focus || h.hidden); };
    const io = new IntersectionObserver(([e]) => { hold.current.view = e.isIntersecting; sync(); }, { threshold: 0.25 });
    io.observe(el);
    const vis = () => { hold.current.hidden = document.hidden; sync(); };
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [groups.length]);

  useEffect(() => {
    if (!auto || paused || groups.length < 2) return;
    const t = window.setTimeout(() => setActive(i => (i + 1) % groups.length), DELAY);
    return () => window.clearTimeout(t);
  }, [auto, paused, idx, groups.length]);

  // Keep the active period tab in view inside the rail (never scrolls the page itself).
  useEffect(() => {
    const r = rail.current, b = r?.querySelectorAll<HTMLElement>("button")[idx];
    if (!r || !b || r.scrollWidth <= r.clientWidth) return;
    r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.clientWidth) / 2, behavior: motionAllowed() ? "smooth" : "auto" });
  }, [idx]);

  if (!groups.length) return null;
  const g = groups[idx];
  const year = lang === "ko" ? g.period.replace(/–/g, "~") : g.period;
  const shown = g.entries.slice(0, 3);
  const setHold = (k: "hover" | "focus", v: boolean) => { hold.current[k] = v; const h = hold.current; setPaused(!h.view || h.hover || h.focus || h.hidden); };
  const key = (e: React.KeyboardEvent) => {
    const n = groups.length;
    const to = e.key === "ArrowRight" ? (idx + 1) % n : e.key === "ArrowLeft" ? (idx - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault(); setActive(to);
    rail.current?.querySelectorAll<HTMLElement>("button")[to]?.focus();
  };

  return <CmsSubtree><section ref={root} className="mnh-history" data-mn-section="home.history" aria-labelledby="mnh-history-title">
    <div className="mnh-wrap">
      <div className="mnh-section-head">
        <span className="mnh-rule" aria-hidden="true" />
        <h2 id="mnh-history-title" data-mn-cms-key="home.history.title" data-cms-ignore>{HEAD.title[lang]}</h2>
        <span className="mnh-rule" aria-hidden="true" />
      </div>
      <p className="mnh-section-sub" data-mn-cms-key="home.history.subtitle" data-cms-ignore>{HEAD.subtitle[lang]}</p>

      <div className={`mnh-hx${auto ? " is-auto" : ""}${paused ? " is-paused" : ""}`} style={{ "--hx-d": `${DELAY}ms` } as CSSProperties} data-cms-ignore>
        <div className="mnh-hx-stage" aria-live="polite">
          <div className="mnh-hx-visual" key={`v-${idx}`}>
            {g.photo
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={g.photo} alt="" loading="lazy" decoding="async" />
              : <span className="mnh-hx-grid" aria-hidden="true" />}
            <span className="mnh-hx-year" aria-hidden="true">{year}</span>
            <span className="mnh-hx-count" aria-hidden="true">{String(idx + 1).padStart(2, "0")} / {String(groups.length).padStart(2, "0")}</span>
          </div>
          <div className="mnh-hx-copy" key={`c-${idx}`} lang={lang}>
            <p className="mnh-hx-period">{year}</p>
            <ul>{shown.map(e => {
              const org = L(lang, e.org);
              return <li key={e.id}>{org && <span className="mnh-hx-org">{org}</span>}<span className="mnh-hx-title">{L(lang, e.title)}</span></li>;
            })}</ul>
            {g.entries.length > shown.length && <p className="mnh-hx-more-n">+{g.entries.length - shown.length}</p>}
          </div>
        </div>

        <div className="mnh-hx-rail" ref={rail} role="group" aria-label={HEAD.title[lang]} onKeyDown={key}
          onPointerEnter={e => { if (e.pointerType === "mouse") setHold("hover", true); }}
          onPointerLeave={e => { if (e.pointerType === "mouse") setHold("hover", false); }}
          onFocus={e => { if ((e.target as HTMLElement).matches(":focus-visible")) setHold("focus", true); }}
          onBlur={e => { if (!rail.current?.contains(e.relatedTarget as Node)) setHold("focus", false); }}>
          {groups.map((x, i) => <button key={`${x.period}-${x.entries[0].id}`} type="button" aria-pressed={i === idx}
            className={i === idx ? "is-active" : ""} tabIndex={i === idx ? 0 : -1} onClick={() => setActive(i)}>
            <span>{lang === "ko" ? x.period.replace(/–/g, "~") : x.period}</span>
          </button>)}
        </div>
      </div>

      <div className="mnh-hx-foot">
        <Link className="mnh-button" href="/history" data-mn-cms-key="home.history.link" data-cms-ignore>{HEAD.more[lang]}
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
      </div>
    </div>
  </section></CmsSubtree>;
}
