"use client";
// MN_MOTION_V1 — homepage opening animation and scroll reveals (styles: components/mn-motion.css).
// Patterns only (logo reveal, letter-by-letter brand, split curtain, staggered scroll reveals, light parallax);
// the content is Mongol Namshin's own: the official logo (/mn-header-logo.jpg), brand name and "SINCE 2005".
// Motion is skipped in the admin preview iframe, for prefers-reduced-motion, and after the first visit in a session.
import { useEffect, useRef, useState } from "react";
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

/** Tags elements under `root` that match the rules and reveals them as they scroll into view.
 *  Hidden states apply only while html[data-mn-motion] is set, so content stays visible without JS. */
export function useMnReveal(root: React.RefObject<HTMLElement | null>, rules: RevealRule[], parallax?: string) {
  useEffect(() => {
    const el = root.current;
    if (!el || !motionAllowed() || !("IntersectionObserver" in window)) return;
    const html = document.documentElement;
    html.dataset.mnMotion = "1";
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).dataset.mnIn = "1"; io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    const seen = new WeakSet<Element>();
    const tag = () => {
      for (const [sel, fx, step = 0] of rules) {
        let n = 0;
        el.querySelectorAll<HTMLElement>(sel).forEach(node => {
          if (seen.has(node)) return;
          seen.add(node);
          if (!node.dataset.mnIn) node.dataset.mnReveal = fx;
          else return;
          if (step) node.style.setProperty("--mn-ri", String(n++ * step));
          io.observe(node);
        });
      }
    };
    tag();
    let t = 0;
    const mo = new MutationObserver(() => { window.clearTimeout(t); t = window.setTimeout(tag, 60); });
    mo.observe(el, { childList: true, subtree: true });

    let raf = 0;
    const layers = parallax ? Array.from(el.querySelectorAll<HTMLElement>(parallax)) : [];
    const move = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const l of layers) {
        const r = l.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue;
        const speed = Number(l.dataset.mnSpeed || 0.05);
        const off = (r.top + r.height / 2 - vh / 2) * -speed;
        l.style.translate = `0 ${off.toFixed(1)}px`;
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(move); };
    if (layers.length) { move(); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll); }
    return () => {
      io.disconnect(); mo.disconnect(); window.clearTimeout(t); cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll);
      layers.forEach(l => { l.style.translate = ""; });
      delete html.dataset.mnMotion;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
