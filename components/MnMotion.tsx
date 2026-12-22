"use client";
// MN_MOTION_V1 — homepage opening animation and scroll reveals (styles: components/mn-motion.css).
// Patterns only (logo reveal, letter-by-letter brand, split curtain, staggered scroll reveals, light parallax);
// the content is Mongol Namshin's own: the official logo (/mn-header-logo.jpg), brand name and "SINCE 2005".
// Motion is skipped in the admin preview iframe, for prefers-reduced-motion, and after the first visit in a session.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import "./mn-motion.css";

const SEEN = "mn-intro-seen";
const SKIP_STYLE = "mn-intro-skip";

/** Runs while the HTML is parsed, before paint and before React hydrates. It never touches React-owned nodes:
 *  it only adds a <style> to <head> (React 19 tolerates extra head nodes), so a skipped intro never flashes. */
const DECIDE = `(function(){try{var s=0;try{s=sessionStorage.getItem('${SEEN}')}catch(e){}
if(s||window.self!==window.top||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches){
var st=document.createElement('style');st.id='${SKIP_STYLE}';st.textContent='.mn-intro{display:none!important}.mnh{--mn-intro-d:0s!important}';document.head.appendChild(st)}}catch(e){}})();`;

export function motionAllowed() {
  if (typeof window === "undefined") return false;
  try { if (window.self !== window.top) return false; } catch { return false; }
  return !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function MnIntro({ brand, tagline = "SINCE 2005" }: { brand: string; tagline?: string }) {
  const [state, setState] = useState<"play" | "leave" | "done">("play");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (document.getElementById(SKIP_STYLE)) { const t = window.setTimeout(() => setState("done"), 0); return () => window.clearTimeout(t); }
    try { sessionStorage.setItem(SEEN, "1"); } catch {}
    const main = ref.current?.closest(".mnh") as HTMLElement | null;
    let leaveT = 0, doneT = 0;
    const leave = (fast: boolean) => {
      window.clearTimeout(leaveT);
      if (fast) main?.style.setProperty("--mn-intro-d", "0.15s");
      setState(s => (s === "play" ? "leave" : s));
      doneT = window.setTimeout(() => setState("done"), fast ? 650 : 900);
    };
    leaveT = window.setTimeout(() => leave(false), 2050);
    const skip = () => leave(true);
    const opts = { once: true, passive: true } as const;
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(n => window.addEventListener(n, skip, opts));
    return () => {
      window.clearTimeout(leaveT); window.clearTimeout(doneT);
      ["wheel", "touchstart", "keydown", "pointerdown"].forEach(n => window.removeEventListener(n, skip));
    };
  }, []);
  if (state === "done") return null;
  const letters = Array.from(brand);
  return <div ref={ref} className={`mn-intro${state === "leave" ? " is-leaving" : ""}`} aria-hidden="true" data-cms-ignore>
    <script dangerouslySetInnerHTML={{ __html: DECIDE }} />
    <span className="mn-intro-half is-left" /><span className="mn-intro-half is-right" />
    <div className="mn-intro-inner">
      <span className="mn-intro-mark">
        <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" /></svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mn-header-logo.jpg" alt="" width="84" height="84" />
      </span>
      <span className="mn-intro-brand">{letters.map((ch, i) =>
        <span key={i} style={{ "--i": i } as React.CSSProperties}>{ch === " " ? "\u00a0" : ch}</span>)}</span>
      <span className="mn-intro-tag" style={{ "--i": letters.length } as React.CSSProperties}>{tagline}</span>
    </div>
  </div>;
}

export type RevealRule = [selector: string, effect: "up" | "left" | "right" | "zoom" | "wipe" | "rule" | "fade", stagger?: number];

// Site-wide motion rules. Footer and header are never touched (the footer stays exactly as it is).
const COMMON: RevealRule[] = [
  // Inner page heroes (components/mn-ui PageHero, company pages)
  [".mnp-hero-copy > *", "up", 90], [".mnp-hero-media", "wipe"],
  [".mnc-hero-text > *", "up", 90], [".mnc-hero-media", "wipe"],
  // Section heads and content blocks
  [".mnp-head > *", "up", 80], [".mnc-section h2", "up"], [".mnc-lead", "up"],
  [".mnp-grid > *", "up", 90], [".mnp-stats > *", "up", 90], [".mnp-numbers > *", "up", 90],
  [".mnp-tours > *", "up", 100], [".mnp-tour-row", "up"], [".mnp-biz-list > *", "up", 80],
  [".mnp-contact-list > *", "left", 80], [".mnp-news-gallery > *", "zoom", 70], [".mnp-split > *", "up", 120],
  [".mnp-tl-group", "up"], [".mnp-form", "up"],
  [".mnc-cards > *", "up", 90], [".mnc-cats > *", "up", 60], [".mnc-tours > *", "up", 100],
  [".mnc-news > *", "up", 90], [".mnc-gallery > *", "zoom", 60], [".mnc-faq > *", "up", 60],
  [".mnc-visa > *", "up", 80], [".mnc-about > *", "up", 120], [".mnc-steps > *", "up", 90],
  [".mnc-timeline > *", "left", 70], [".mnc-points > *", "up", 70], [".mnc-shots", "zoom"],
];
const ROUTE: { test: (p: string) => boolean; rules: RevealRule[] }[] = [
  { test: p => p === "/", rules: [
    [".mnh-section-head .mnh-rule", "rule"], [".mnh-section-head h2", "up"], [".mnh-section-sub", "up"],
    [".mnh-mq", "fade"], [".mnh-accent", "left"],
    [".mnh-about-copy > p, .mnh-about-copy > .mnh-button", "up", 90], [".mnh-about-media", "wipe"],
    [".mnh-news-list > li", "right", 100],
  ] },
  { test: p => p === "/history", rules: [
    [".mnh-tl", "fade"], [".mnh-tl .mnh-media", "wipe"], [".mnh-tl .mnh-year", "zoom"], [".mnh-tl .mnh-card", "right"],
  ] },
];
const SCROLL_PARALLAX = ".mnh-about-media img";
const HERO_LAYERS = ".mnh-hero-img, .mnp-hero-media img, .mnc-hero-media img";
const TILT = ".mnh-card, .mnp-card, .mnc-card";
const MAGNET = ".mnh-button, .mnp-btn, .mnc-btn, .mnh-card-link";
const INTERACTIVE = "a, button, [role=button], summary, label, select";

function startReveal(rules: RevealRule[]) {
  const html = document.documentElement;
  html.dataset.mnMotion = "1";
  // Shown when it enters the view, or when the page is already past it (fast scroll, anchor jump, reload mid-page).
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting || e.boundingClientRect.bottom < 0) { (e.target as HTMLElement).dataset.mnIn = "1"; io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  // Safety net: anything still hidden above the bottom of the screen after a scroll is shown.
  let sweepT = 0;
  const sweep = () => { window.clearTimeout(sweepT); sweepT = window.setTimeout(() => {
    document.querySelectorAll<HTMLElement>("[data-mn-reveal]:not([data-mn-in])").forEach(n => {
      const r = n.getBoundingClientRect();
      if ((r.width || r.height) && r.top < innerHeight * 0.92) { n.dataset.mnIn = "1"; io.unobserve(n); }
    });
  }, 220); };
  window.addEventListener("scroll", sweep, { passive: true });
  const seen = new WeakSet<Element>();
  const tag = () => {
    for (const [sel, fx, step = 0] of rules) {
      const perParent = new Map<Element | null, number>();
      document.querySelectorAll<HTMLElement>(sel).forEach(node => {
        if (seen.has(node) || node.closest("footer, header, .mn-intro")) return;
        seen.add(node);
        if (node.dataset.mnIn || node.dataset.mnReveal) return;
        node.dataset.mnReveal = fx;
        if (step) { const n = perParent.get(node.parentElement) || 0; perParent.set(node.parentElement, n + 1); node.style.setProperty("--mn-ri", String(Math.min(n, 6) * step)); }
        io.observe(node);
      });
    }
  };
  tag();
  let t = 0;
  const mo = new MutationObserver(() => { window.clearTimeout(t); t = window.setTimeout(tag, 80); });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => { io.disconnect(); mo.disconnect(); window.clearTimeout(t); window.clearTimeout(sweepT); window.removeEventListener("scroll", sweep); };
}

/** Pointer motion (fine pointers only): a soft cursor ring, hero photos drifting against the pointer,
 *  a light tilt on cards and buttons that lean toward the pointer. Scroll parallax on selected photos. */
function startPointer() {
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cleanups: (() => void)[] = [];
  let mx = innerWidth / 2, my = innerHeight / 2, nx = 0, ny = 0;
  let raf = 0;
  // Cursor ring + dot
  let ring: HTMLDivElement | null = null, dot: HTMLDivElement | null = null;
  let rx = mx, ry = my;
  // MN_NATIVE_CURSOR_V1: the custom green cursor ring is off; the normal system mouse pointer is used.
  if (false as boolean) {
    ring = document.createElement("div"); ring.className = "mn-cursor"; ring.setAttribute("aria-hidden", "true");
    dot = document.createElement("div"); dot.className = "mn-cursor-dot"; dot.setAttribute("aria-hidden", "true");
    document.body.append(ring, dot);
    cleanups.push(() => { ring?.remove(); dot?.remove(); });
  }
  let hx = 0, hy = 0; // eased hero drift
  const frame = () => {
    raf = 0;
    let again = false;
    if (ring && dot) {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
      if (Math.abs(mx - rx) > 0.3 || Math.abs(my - ry) > 0.3) again = true;
    }
    if (fine) {
      const k = scrollY < innerHeight ? 1 : 0;
      hx += (nx * k - hx) * 0.07; hy += (ny * k - hy) * 0.07;
      if (Math.abs(nx * k - hx) > 0.002 || Math.abs(ny * k - hy) > 0.002) again = true;
      document.querySelectorAll<HTMLElement>(HERO_LAYERS).forEach(l => {
        const sign = l.classList.contains("mnh-hero-right") ? 1.25 : 1;
        l.style.transform = `translate3d(${(-hx * 14 * sign).toFixed(2)}px,${(-hy * 9).toFixed(2)}px,0)`;
      });
    }
    // Scroll parallax
    const vh = innerHeight;
    document.querySelectorAll<HTMLElement>(SCROLL_PARALLAX).forEach(l => {
      const r = l.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      l.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * -0.05).toFixed(1)}px`;
    });
    if (again) raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const on = <K extends keyof WindowEventMap>(n: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
    window.addEventListener(n, f, o); cleanups.push(() => window.removeEventListener(n, f));
  };
  on("scroll", go, { passive: true });
  on("resize", go);
  if (fine) {
    let tilted: HTMLElement | null = null, magnet: HTMLElement | null = null;
    on("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY; nx = mx / innerWidth * 2 - 1; ny = my / innerHeight * 2 - 1;
      const t = e.target as Element | null;
      const hot = t?.closest?.(INTERACTIVE);
      ring?.classList.toggle("is-hot", !!hot);
      ring?.classList.toggle("is-text", !hot && !!t?.closest?.("input, textarea, [contenteditable]"));
      // Card tilt
      const card = t?.closest?.(TILT) as HTMLElement | null;
      if (tilted && tilted !== card) { tilted.style.transform = ""; tilted.style.removeProperty("--mn-gx"); tilted.style.removeProperty("--mn-gy"); tilted.classList.remove("mn-tilting"); }
      tilted = card;
      if (card && card.dataset.mnReveal !== undefined && !card.dataset.mnIn) tilted = null;
      if (tilted) {
        const r = tilted.getBoundingClientRect();
        const px = (mx - r.left) / r.width, py = (my - r.top) / r.height;
        tilted.classList.add("mn-tilting");
        tilted.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 5).toFixed(2)}deg) rotateY(${((px - 0.5) * 6).toFixed(2)}deg) translateY(-3px)`;
        tilted.style.setProperty("--mn-gx", `${(px * 100).toFixed(1)}%`);
        tilted.style.setProperty("--mn-gy", `${(py * 100).toFixed(1)}%`);
      }
      // Magnetic buttons
      const btn = t?.closest?.(MAGNET) as HTMLElement | null;
      if (magnet && magnet !== btn) magnet.style.translate = "";
      magnet = btn;
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        magnet.style.translate = `${((mx - r.left - r.width / 2) * 0.18).toFixed(1)}px ${((my - r.top - r.height / 2) * 0.28).toFixed(1)}px`;
      }
      go();
    }, { passive: true });
    const leave = () => { nx = ny = 0; ring?.classList.add("is-away"); dot?.classList.add("is-away"); go(); };
    const enter = () => { ring?.classList.remove("is-away"); dot?.classList.remove("is-away"); };
    document.documentElement.addEventListener("pointerleave", leave);
    document.documentElement.addEventListener("pointerenter", enter);
    const down = () => ring?.classList.add("is-down"), up = () => ring?.classList.remove("is-down");
    on("pointerdown", down); on("pointerup", up);
    cleanups.push(() => {
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.removeEventListener("pointerenter", enter);
      if (tilted) tilted.style.transform = ""; if (magnet) magnet.style.translate = "";
    });
  }
  go();
  return () => {
    cancelAnimationFrame(raf); cleanups.forEach(f => f());
    document.querySelectorAll<HTMLElement>(HERO_LAYERS).forEach(l => { l.style.transform = ""; });
    document.querySelectorAll<HTMLElement>(SCROLL_PARALLAX).forEach(l => { l.style.translate = ""; });
  };
}

/** Mounted once in the root layout. Re-runs on every route change; never on /admin or inside the admin preview. */
export function MnSiteMotion() {
  const pathname = usePathname() || "/";
  useEffect(() => {
    if (pathname.startsWith("/admin") || !motionAllowed() || !("IntersectionObserver" in window)) return;
    const rules = [...COMMON, ...ROUTE.filter(r => r.test(pathname)).flatMap(r => r.rules)];
    let stopReveal = () => {};
    const t = window.setTimeout(() => { stopReveal = startReveal(rules); }, 30);
    const stopPointer = startPointer();
    return () => { window.clearTimeout(t); stopReveal(); stopPointer(); delete document.documentElement.dataset.mnMotion; };
  }, [pathname]);
  return null;
}
