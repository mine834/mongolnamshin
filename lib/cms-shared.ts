// Shared CMS contract used by the public renderer, the admin UI and the API.
// Pure data + validation only: safe to import from client and server code.

import { COMPANY, COMPANY_ROUTE, sanitizeCompanyValue } from './company-content';
import { MENU, sanitizeMenuValue } from './menu-content';
import { HISTORY, HISTORY_ROUTE, sanitizeHistoryValue } from './history-content';
export type Lang = 'mn' | 'en' | 'ko';
export type Kind = 'text' | 'image' | 'format';
export const LANGS: Lang[] = ['mn', 'en', 'ko'];
export const LANG_LABEL: Record<Lang, string> = { mn: 'MN', en: 'EN', ko: 'KO' };

// Existing record markers (kept byte-identical for backwards compatibility).
export const HIDDEN = '__MN_CMS_HIDDEN_V1__';
export const STYLE = '__MN_STYLE_V2__:';
export const RICH = '__MN_RICH_HTML_V1__:';
export const LOGO = '__MN_GLOBAL_HEADER_LOGO_V1__';
export const LOGO_TEXT = '__MN_GLOBAL_HEADER_TEXT_V1__';
export const SECTION = '__MN_SECTION_V1__:';
export const SECTION_VISIBLE = '__MN_SECTION_VISIBLE_V1__';
export const SECTION_REMOVED = '__MN_SECTION_REMOVED_V1__';
export const ITINERARY = '__MN_TOUR_ITINERARY_V1__:';

// New record markers (dashboard v1). All are additive rows in mn_content_overrides.
export const SECTION_STYLE = `${STYLE}__section__:`; // kind=format, per section, stored in MN
export const SECTION_ORDER = '__MN_SECTION_ORDER_V1__'; // kind=text, JSON string[], stored in MN
export const LINK = '__MN_LINK_V1__:'; // kind=text, href for a keyed link, per language
export const DESIGN = `${STYLE}__design_v1__`; // kind=format, route '/', lang 'mn'
export const SITE = '__MN_SITE_V1__'; // kind=text, route '/', lang 'mn', JSON site settings
// Image framing (Admin → Хуудсууд → image → “Зургийн байрлал”), stored apart from the image URL:
// kind=format, source = IMAGE_POS + the image's CMS source (its original URL or stable ID), same route and language
// as the image record. No record = the image looks exactly as the site's CSS draws it.
export const IMAGE_POS = '__MN_IMAGE_POS_V1__:';
export type ImageFit = 'cover' | 'contain';
export type ImagePos = { imagePositionX: number; imagePositionY: number; imageScale: number; imageFit: ImageFit };
export const IMAGE_SCALE: readonly [number, number] = [1, 3];
export const IMAGE_POS_CLASS = 'mn-imgpos';
const clampNum = (v: unknown, lo: number, hi: number, fb: number, digits: number) => {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return fb;
  const f = 10 ** digits;
  return Math.round(Math.min(hi, Math.max(lo, n)) * f) / f;
};
export function sanitizeImagePos(input: unknown): ImagePos {
  const o = input && typeof input === 'object' ? input as Record<string, unknown> : {};
  return {
    imagePositionX: clampNum(o.imagePositionX, 0, 100, 50, 1),
    imagePositionY: clampNum(o.imagePositionY, 0, 100, 50, 1),
    imageScale: clampNum(o.imageScale, IMAGE_SCALE[0], IMAGE_SCALE[1], 1, 2),
    imageFit: o.imageFit === 'contain' ? 'contain' : 'cover',
  };
}
export function readImagePos(raw: string | null | undefined): ImagePos | null {
  if (!raw) return null;
  try { return sanitizeImagePos(JSON.parse(raw)); } catch { return null; }
}
/**
 * CSS for a framed image: object-fit / object-position, zoom as a scale around the focus point, and a clip-path that
 * undoes the scale so the image never paints outside its own box (no wrapper needed, the frame keeps its size).
 */
export function imagePosCss(p: ImagePos) {
  const x = p.imagePositionX, y = p.imagePositionY, s = p.imageScale, k = 1 - 1 / s;
  const r = (n: number) => `${Math.round(n * 100) / 100}%`;
  return {
    objectFit: p.imageFit, objectPosition: `${x}% ${y}%`,
    transform: s > 1 ? `scale(${s})` : 'none', transformOrigin: `${x}% ${y}%`,
    clipPath: s > 1 ? `inset(${r(y * k)} ${r((100 - x) * k)} ${r((100 - y) * k)} ${r(x * k)})` : 'none',
  };
}
/** The same as CSS variables, for public images whose stylesheet uses !important (see .mn-imgpos in globals.css). */
export function imagePosVars(p: ImagePos): Record<string, string> {
  const c = imagePosCss(p);
  return { '--mn-img-fit': c.objectFit, '--mn-img-pos': c.objectPosition, '--mn-img-transform': c.transform, '--mn-img-clip': c.clipPath };
}

export const LAYOUT = '__MN_LAYOUT_V1__:'; // + layout id; kind=text, route '/', lang 'mn', JSON {x,y} shared by all languages

export const CMS_ROUTES = ['/', '/tours', '/about', '/services', '/history', '/contact', '/news'] as const;
export type CmsRoute = (typeof CMS_ROUTES)[number];
export const isCmsRoute = (v: unknown): v is CmsRoute => typeof v === 'string' && (CMS_ROUTES as readonly string[]).includes(v);
export const isLang = (v: unknown): v is Lang => v === 'mn' || v === 'en' || v === 'ko';

/** Map a public pathname to the route its CMS records are stored under. */
export function recordRouteFor(pathname: string): CmsRoute {
  if (pathname === '/about/message' || pathname.startsWith('/about')) return '/about';
  if (pathname.startsWith('/news')) return '/news';
  return isCmsRoute(pathname) ? pathname : '/';
}

export type SectionDef = { id: string; label: string; reorder?: boolean };
export type PageDef = { path: string; record: CmsRoute; label: string; parent?: string; sections: SectionDef[] };

// Public pages in navigation order. Section ids match `data-mn-section` in the page code.
export const PAGES: PageDef[] = [
  { path: '/', record: '/', label: 'Нүүр хуудас', sections: [
    { id: 'home.hero', label: 'Hero / нүүр баннер' },
    { id: 'home.companies', label: 'Группийн компаниуд' },
    { id: 'home.about', label: 'Монгол Намшин ХХК' },
    { id: 'home.news', label: 'Мэдээ, мэдээлэл' },
  ] },
  { path: '/about', record: '/about', label: 'Бидний тухай', sections: [
    { id: 'about.hero', label: 'Хуудасны толгой' },
    { id: 'about.intro', label: 'Танилцуулга', reorder: true },
    { id: 'about.identity', label: 'Компанийн бүтэц', reorder: true },
    { id: 'about.values', label: 'Гол чадавх', reorder: true },
    { id: 'about.numbers', label: 'Тоон үзүүлэлт', reorder: true },
  ] },
  { path: '/about/message', record: '/about', label: 'Захирлын мэндчилгээ', parent: '/about', sections: [
    { id: 'message.hero', label: 'Хуудасны толгой' },
    { id: 'message.intro', label: 'Мэндчилгээ', reorder: true },
    { id: 'message.quote', label: 'Ишлэл', reorder: true },
    { id: 'message.body', label: 'Мэндчилгээний бичвэр', reorder: true },
  ] },
  { path: '/history', record: '/history', label: 'Түүхэн замнал', parent: '/about', sections: [
    { id: 'history.hero', label: 'Хуудасны толгой' },
    { id: 'history.timeline', label: 'Он цагийн хэлхээс' },
  ] },
  { path: '/services', record: '/services', label: 'Үйл ажиллагаа', sections: [
    { id: 'services.hero', label: 'Хуудасны толгой' },
    { id: 'services.list', label: 'Үйл ажиллагааны чиглэлүүд' },
  ] },
  { path: '/tours', record: '/tours', label: 'Аяллын хөтөлбөр', parent: '/services', sections: [
    { id: 'tours.hero', label: 'Аяллын баннер' },
    { id: 'tours.programmes', label: 'Хөтөлбөрүүд' },
  ] },
  { path: '/news', record: '/news', label: 'Мэдээ', sections: [
    { id: 'news.hero', label: 'Хуудасны толгой' },
    { id: 'news.list', label: 'Мэдээний жагсаалт' },
  ] },
  { path: '/contact', record: '/contact', label: 'Холбоо барих', sections: [
    { id: 'contact.hero', label: 'Хуудасны толгой' },
    { id: 'contact.details', label: 'Холбоо барих мэдээлэл' },
  ] },
];
export const pageByPath = (path: string) => PAGES.find(p => p.path === path);

// ---------- element style ----------
export type ElementStyle = { x: number; y: number; fontSize: number; align: '' | 'left' | 'center' | 'right'; color: string; fontWeight: number; lineHeight: number; fontFamily?: string; /** Stored only when on. */ italic?: true; underline?: true };
export const EMPTY_STYLE: ElementStyle = { x: 0, y: 0, fontSize: 0, align: '', color: '', fontWeight: 0, lineHeight: 0 };
const HEX = /^#[0-9a-f]{6}$/i;
const clampInt = (v: unknown, lo: number, hi: number) => typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : 0;
export function sanitizeElementStyle(input: unknown): ElementStyle {
  const d = input && typeof input === 'object' ? input as Record<string, unknown> : {};
  const lh = typeof d.lineHeight === 'number' && d.lineHeight >= 0.8 && d.lineHeight <= 2.5 ? Math.round(d.lineHeight * 100) / 100 : 0;
  const out: ElementStyle = {
    x: clampInt(d.x, -300, 300), y: clampInt(d.y, -300, 300), fontSize: clampInt(d.fontSize, 0, 150),
    align: d.align === 'left' || d.align === 'center' || d.align === 'right' ? d.align : '',
    color: typeof d.color === 'string' && HEX.test(d.color) ? d.color : '',
    fontWeight: typeof d.fontWeight === 'number' && [300, 400, 500, 600, 700, 800, 900].includes(d.fontWeight) ? d.fontWeight : 0,
    lineHeight: lh,
    ...(d.italic === true && { italic: true as const }), ...(d.underline === true && { underline: true as const }),
  };
  return out;
}
export const isEmptyStyle = (s: ElementStyle) => !s.x && !s.y && !s.fontSize && !s.align && !s.color && !s.fontWeight && !s.lineHeight && !s.italic && !s.underline;

// ---------- section style ----------
export type SectionStyle = { bg: string; color: string; pt: number | null; pb: number | null; align: '' | 'left' | 'center' | 'right' };
export const EMPTY_SECTION_STYLE: SectionStyle = { bg: '', color: '', pt: null, pb: null, align: '' };
export function sanitizeSectionStyle(input: unknown): SectionStyle {
  const d = input && typeof input === 'object' ? input as Record<string, unknown> : {};
  const pad = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(240, Math.round(v))) : null;
  return {
    bg: typeof d.bg === 'string' && HEX.test(d.bg) ? d.bg : '',
    color: typeof d.color === 'string' && HEX.test(d.color) ? d.color : '',
    pt: pad(d.pt), pb: pad(d.pb),
    align: d.align === 'left' || d.align === 'center' || d.align === 'right' ? d.align : '',
  };
}

// ---------- links & images ----------
export function isSafeHref(v: unknown): v is string {
  if (typeof v !== 'string' || v.length > 500 || /[\s"'<>`]/.test(v)) return false;
  return /^\/(?!\/)[\w\-./?=&#%~]*$/.test(v) || /^#[\w-]*$/.test(v) || /^https:\/\/[\w.-]+(?::\d+)?(\/[^\s]*)?$/.test(v) || /^mailto:[^@\s]+@[^@\s]+$/.test(v) || /^tel:\+?[\d-]{5,20}$/.test(v);
}
export function isSafeImage(v: unknown): v is string {
  return typeof v === 'string' && v.length <= 2000 && !/[\s"'<>`()]/.test(v) && (/^https:\/\/[\w.-]+\//.test(v) || /^\/(?!\/)[\w\-./]+\.(?:jpe?g|png|webp|svg|avif)$/i.test(v));
}

// ---------- rich text ----------
const RICH_TAGS = new Set(['b', 'strong', 'i', 'em', 'u', 's', 'br', 'p', 'div', 'ul', 'ol', 'li', 'a']);
/** Allow-list sanitizer for the stored rich-text subset. The renderer never uses innerHTML. */
export function sanitizeRich(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|svg|template)[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (tag, name: string, attrs: string) => {
      const n = name.toLowerCase();
      if (!RICH_TAGS.has(n)) return '';
      if (tag.startsWith('</')) return `</${n}>`;
      if (n === 'a') {
        const href = /href\s*=\s*"([^"]*)"/i.exec(attrs)?.[1] || '';
        return isSafeHref(href) && href.startsWith('https://') ? `<a href="${href}">` : '<a>';
      }
      return n === 'br' ? '<br>' : `<${n}>`;
    });
}

// ---------- design settings ----------
export type FontOption = { id: string; label: string; stack: string; google?: string };
export const FONT_OPTIONS: FontOption[] = [
  { id: 'montserrat', label: 'Montserrat', stack: '"Montserrat", "Noto Sans KR", Arial, sans-serif', google: 'Montserrat:wght@400;500;600;700;800' },
  { id: 'inter', label: 'Inter', stack: 'Inter, "Noto Sans KR", Arial, sans-serif', google: 'Inter:wght@400;500;600;700;800' },
  { id: 'noto-sans', label: 'Noto Sans', stack: '"Noto Sans", "Noto Sans KR", Arial, sans-serif', google: 'Noto+Sans:wght@400;500;600;700;800' },
  { id: 'noto-sans-kr', label: 'Noto Sans KR', stack: '"Noto Sans KR", "Noto Sans", Arial, sans-serif', google: 'Noto+Sans+KR:wght@400;500;600;700;800' },
  { id: 'nunito-sans', label: 'Nunito Sans', stack: '"Nunito Sans", "Noto Sans KR", Arial, sans-serif', google: 'Nunito+Sans:wght@400;600;700;800' },
  { id: 'roboto', label: 'Roboto', stack: 'Roboto, "Noto Sans KR", Arial, sans-serif', google: 'Roboto:wght@400;500;700;900' },
  { id: 'open-sans', label: 'Open Sans', stack: '"Open Sans", "Noto Sans KR", Arial, sans-serif', google: 'Open+Sans:wght@400;600;700;800' },
  { id: 'playfair', label: 'Playfair Display', stack: '"Playfair Display", "Noto Serif KR", Georgia, serif', google: 'Playfair+Display:wght@400;600;700;800' },
  { id: 'noto-serif', label: 'Noto Serif', stack: '"Noto Serif", "Noto Serif KR", Georgia, serif', google: 'Noto+Serif:wght@400;600;700' },
  { id: 'arial', label: 'Arial (system)', stack: 'Arial, "Noto Sans KR", Helvetica, sans-serif' },
  { id: 'georgia', label: 'Georgia (system)', stack: 'Georgia, "Noto Serif KR", "Times New Roman", serif' },
];
export const fontById = (id: string) => FONT_OPTIONS.find(f => f.id === id);

export type DesignSettings = {
  displayFont: string; headingFont: string; bodyFont: string;
  primary: string; secondary: string; accent: string;
  heading: string; text: string; muted: string;
  background: string; surface: string;
  buttonBg: string; buttonText: string;
  radius: number | null; sectionSpacing: number | null;
};
// Empty string / null = keep the site's current value. Hints show the current identity.
export const EMPTY_DESIGN: DesignSettings = { displayFont: '', headingFont: '', bodyFont: '', primary: '', secondary: '', accent: '', heading: '', text: '', muted: '', background: '', surface: '', buttonBg: '', buttonText: '', radius: null, sectionSpacing: null };
export const DESIGN_HINTS: Record<keyof DesignSettings, string> = {
  displayFont: 'Georgia', headingFont: 'Arial', bodyFont: 'Nunito Sans',
  primary: '#20347f', secondary: '#168b73', accent: '#38ad90',
  heading: '#14264b', text: '#334155', muted: '#526174',
  background: '#ffffff', surface: '#fbf9f5',
  buttonBg: '#20347f', buttonText: '#ffffff', radius: 'одоогийн', sectionSpacing: 'одоогийн',
};
const COLOR_KEYS = ['primary', 'secondary', 'accent', 'heading', 'text', 'muted', 'background', 'surface', 'buttonBg', 'buttonText'] as const;
export function sanitizeDesign(input: unknown): DesignSettings {
  const d = input && typeof input === 'object' ? input as Record<string, unknown> : {};
  const out: DesignSettings = { ...EMPTY_DESIGN };
  out.displayFont = typeof d.displayFont === 'string' && fontById(d.displayFont) ? d.displayFont : '';
  out.headingFont = typeof d.headingFont === 'string' && fontById(d.headingFont) ? d.headingFont : '';
  out.bodyFont = typeof d.bodyFont === 'string' && fontById(d.bodyFont) ? d.bodyFont : '';
  for (const k of COLOR_KEYS) out[k] = typeof d[k] === 'string' && HEX.test(d[k] as string) ? (d[k] as string).toLowerCase() : '';
  out.radius = typeof d.radius === 'number' && Number.isFinite(d.radius) ? Math.max(0, Math.min(40, Math.round(d.radius))) : null;
  out.sectionSpacing = typeof d.sectionSpacing === 'number' && Number.isFinite(d.sectionSpacing) ? Math.max(24, Math.min(200, Math.round(d.sectionSpacing))) : null;
  return out;
}

// High-specificity scope (the `#mn-ds` id inside :is raises specificity so the
// tokens win over the many existing `!important` theme layers, but only when set).
const SCOPE = ':is(.mn,.nm-site,.mnuf-footer,.mn-unified-header,#mn-ds)';
const HEADINGS = ':is(h1,h2,h3,h4,h5,h6,.heading,.nm-section-title,.mn-editorial-hero-title,#mn-ds-h)';
const BUTTONS = ':is(.nm-btn,.pill,.mn-cinema-button,.nm-tours-banner-link,.nm-tour-feature-action,.mn-numbers__link,#mn-ds-b)';
const SECTIONS = ':is(section.nm-section,section.content,section.mn-numbers,[data-mn-section]:not([data-mn-section$=".hero"]):not([data-mn-section^="site."]),#mn-ds-s)';

/** Build the global design CSS. Only tokens the admin changed emit rules. */
export function designCss(design: DesignSettings): { css: string; fonts: string[] } {
  const d = sanitizeDesign(design);
  const rules: string[] = [];
  const vars: string[] = [];
  if (d.primary) vars.push(`--mn-brand-blue:${d.primary}`, `--mn-logo-blue:${d.primary}`, `--mn-brand-navy:${d.primary}`, `--mn-navy:${d.primary}`, `--mnu-navy:${d.primary}`);
  if (d.secondary) vars.push(`--mn-brand-green:${d.secondary}`, `--mn-logo-green:${d.secondary}`, `--mn-green:${d.secondary}`, `--mnu-green:${d.secondary}`);
  if (d.accent) vars.push(`--mn-gold:${d.accent}`, `--clay:${d.accent}`, `--mn-accent:${d.accent}`);
  if (d.heading) vars.push(`--mn-heading:${d.heading}`, `--mn-brand-ink:${d.heading}`);
  if (d.text) vars.push(`--mn-text:${d.text}`, `--mn-body:${d.text}`);
  if (d.muted) vars.push(`--mn-muted:${d.muted}`, `--muted:${d.muted}`);
  if (d.surface) vars.push(`--mn-surface:${d.surface}`, `--mn-cream:${d.surface}`);
  if (vars.length) rules.push(`:root,html body ${SCOPE}{${vars.map(v => v + '!important').join(';')}}`);
  const body = d.bodyFont ? fontById(d.bodyFont) : undefined;
  const head = d.headingFont ? fontById(d.headingFont) : undefined;
  const display = d.displayFont ? fontById(d.displayFont) : undefined;
  // The three font roles: the public typography system (app/globals.css, MN TYPOGRAPHY SYSTEM) reads these variables.
  const fontVars = [display && `--font-display:${display.stack}`, head && `--font-heading:${head.stack}`, body && `--font-body:${body.stack}`].filter(Boolean);
  if (fontVars.length) rules.push(`:root:root{${fontVars.join(';')}}`);
  if (d.heading) rules.push(`html body ${SCOPE} ${HEADINGS}:not([style*="color"]){color:${d.heading}}`);
  if (d.text) rules.push(`html body ${SCOPE} :is(p,li):not([style*="color"]){color:${d.text}}`);
  if (d.background) rules.push(`html body,html body :is(.mn,.nm-site,#mn-ds){background-color:${d.background}!important}`);
  if (d.buttonBg || d.buttonText || d.radius !== null) {
    const b: string[] = [];
    if (d.buttonBg) b.push(`background:${d.buttonBg}!important`, `border-color:${d.buttonBg}!important`);
    if (d.buttonText) b.push(`color:${d.buttonText}!important`);
    if (d.radius !== null) b.push(`border-radius:${d.radius}px!important`);
    rules.push(`html body ${SCOPE} ${BUTTONS}{${b.join(';')}}`);
  }
  if (d.sectionSpacing !== null) rules.push(`html body ${SCOPE} ${SECTIONS}{padding-top:${d.sectionSpacing}px!important;padding-bottom:${d.sectionSpacing}px!important}`);
  const fonts = [display, head, body].filter((f): f is FontOption => Boolean(f?.google)).map(f => f.google as string);
  return { css: rules.join('\n'), fonts: [...new Set(fonts)] };
}

// ---------- social / contact URLs (footer) ----------
const HOSTS = {
  instagram: ['instagram.com', 'www.instagram.com', 'instagr.am'],
  facebook: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.com', 'www.fb.com', 'fb.me'],
  kakao: ['open.kakao.com', 'pf.kakao.com', 'qr.kakao.com'],
} as const;
export type SocialKind = keyof typeof HOSTS;
export const SOCIAL_HOST_HINT: Record<SocialKind, string> = {
  instagram: 'https://www.instagram.com/…',
  facebook: 'https://www.facebook.com/…',
  kakao: 'https://open.kakao.com/… эсвэл https://pf.kakao.com/…',
};
/** A usable social URL: https, the network's own domain, and a path (not just the home page). */
export function validSocialUrl(kind: SocialKind, value: string): boolean {
  if (!value || value.length > 300 || /[\s"'<>`\\]/.test(value)) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password && !u.port &&
      (HOSTS[kind] as readonly string[]).includes(u.hostname.toLowerCase()) && u.pathname.replace(/\/+$/, '').length > 1;
  } catch { return false; }
}

// ---------- site settings ----------
export type SiteSettings = { email: string; phone: string; kakao: string; instagram: string; facebook: string; copyright: string; logo: string };
export const DEFAULT_SITE: SiteSettings = { email: 'namshinmgl@gmail.com', phone: '+976 9462-0000', kakao: '', instagram: '', facebook: '', copyright: '© 2026 MONGOL NAMSHIN', logo: '' };
export function sanitizeSite(input: unknown): SiteSettings {
  const d = input && typeof input === 'object' ? input as Record<string, unknown> : {};
  const str = (k: keyof SiteSettings, max: number) => typeof d[k] === 'string' ? (d[k] as string).trim().slice(0, max) : '';
  const email = str('email', 120), phone = str('phone', 40);
  // Only https links on the network's own domain are kept; anything else is dropped, never guessed.
  const url = (k: SocialKind) => { const v = str(k, 300); return v && isSafeHref(v) && validSocialUrl(k, v) ? v : ''; };
  return {
    email: /^[^@\s<>"']+@[^@\s<>"']+\.[a-z]{2,}$/i.test(email) ? email : DEFAULT_SITE.email,
    phone: /^\+?[\d\s()-]{5,30}$/.test(phone) ? phone : DEFAULT_SITE.phone,
    kakao: url('kakao'), instagram: url('instagram'), facebook: url('facebook'),
    copyright: str('copyright', 120).replace(/[<>]/g, '') || DEFAULT_SITE.copyright,
    // Header logo icon (replaces /mn-header-logo.jpg); https images only so it is safe inside CSS url("").
    logo: (() => { const v = str('logo', 2000); return isSafeImage(v) && v.startsWith('https://') ? v : ''; })(),
  };
}
// ---------- layout offsets ----------
// One record per movable block, so moving one never touches the other:
// - breadcrumb: the inner-page breadcrumb, all pages and languages, horizontal only (y is always 0).
// - director-signature: the /about/message group (company line, divider, MONGOL NAMSHIN) moved as one block.
export const LAYOUT_ITEMS = { breadcrumb: { x: 300, y: 0 }, 'director-signature': { x: 300, y: 200 } } as const;
export type LayoutId = keyof typeof LAYOUT_ITEMS;
export type Offset = { x: number; y: number };
export const isLayoutId = (v: string): v is LayoutId => Object.prototype.hasOwnProperty.call(LAYOUT_ITEMS, v);
export function sanitizeOffset(id: LayoutId, input: unknown): Offset {
  const d = input && typeof input === 'object' ? input as Record<string, unknown> : {};
  const n = (k: 'x' | 'y') => { const lim = LAYOUT_ITEMS[id][k]; return typeof d[k] === 'number' && Number.isFinite(d[k]) ? Math.max(-lim, Math.min(lim, Math.round(d[k] as number))) || 0 : 0; };
  return { x: n('x'), y: n('y') };
}

export const telHref = (phone: string) => 'tel:' + phone.replace(/[^\d+]/g, '');

// ---------- change validation ----------
export type Change = { route: CmsRoute; lang: Lang; kind: Kind; source: string; value: string | null };
export const changeKey = (c: Pick<Change, 'route' | 'lang' | 'kind' | 'source'>) => `${c.route}|${c.lang}|${c.kind}|${c.source}`;

/** Validate and normalise one change. `null` value = remove the override (revert to original). */
export function validateChange(input: unknown): { ok: true; change: Change } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') return { ok: false, error: 'Өөрчлөлтийн бүтэц буруу.' };
  const c = input as Record<string, unknown>;
  if (!isCmsRoute(c.route)) return { ok: false, error: 'Хуудасны зам буруу.' };
  if (!isLang(c.lang)) return { ok: false, error: 'Хэл буруу.' };
  if (c.kind !== 'text' && c.kind !== 'image' && c.kind !== 'format') return { ok: false, error: 'Төрөл буруу.' };
  if (typeof c.source !== 'string' || !c.source.trim() || c.source.length > 5000) return { ok: false, error: 'Агуулгын ID буруу.' };
  const base = { route: c.route, lang: c.lang, kind: c.kind, source: c.source } as const;
  if (c.value === null) return { ok: true, change: { ...base, value: null } };
  // The history timeline keeps every entry's MN/EN/KO text in one record, so it may be longer.
  if (typeof c.value !== 'string' || c.value.length > (c.source === HISTORY ? 200000 : c.source.startsWith(COMPANY) ? 100000 : 30000)) return { ok: false, error: 'Утга хэт урт эсвэл буруу.' };
  let value = c.value;
  const src = c.source;
  if (c.kind === 'format') {
    if (!src.startsWith(STYLE) && !src.startsWith(IMAGE_POS)) return { ok: false, error: 'Форматын ID буруу.' };
    let parsed: unknown;
    try { parsed = JSON.parse(value); } catch { return { ok: false, error: 'Форматын JSON буруу.' }; }
    if (src.startsWith(IMAGE_POS)) value = JSON.stringify(sanitizeImagePos(parsed));
    else if (src === DESIGN) { if (c.route !== '/' || c.lang !== 'mn') return { ok: false, error: 'Дизайны тохиргоо зөвхөн нийтийн түвшинд.' }; value = JSON.stringify(sanitizeDesign(parsed)); }
    else if (src.startsWith(SECTION_STYLE)) value = JSON.stringify(sanitizeSectionStyle(parsed));
    else value = JSON.stringify(sanitizeElementStyle(parsed));
  } else if (c.kind === 'image') {
    if (value !== HIDDEN && !isSafeImage(value)) return { ok: false, error: 'Зургийн хаяг зөвшөөрөгдөөгүй.' };
  } else {
    if (src === SITE) {
      if (c.route !== '/' || c.lang !== 'mn') return { ok: false, error: 'Сайтын тохиргоо зөвхөн нийтийн түвшинд.' };
      try { value = JSON.stringify(sanitizeSite(JSON.parse(value))); } catch { return { ok: false, error: 'Сайтын тохиргоо буруу.' }; }
    } else if (src.startsWith(LAYOUT)) {
      const id = src.slice(LAYOUT.length);
      if (!isLayoutId(id)) return { ok: false, error: 'Байрлалын ID буруу.' };
      if (c.route !== '/' || c.lang !== 'mn') return { ok: false, error: 'Байрлалын тохиргоо зөвхөн нийтийн түвшинд.' };
      try { value = JSON.stringify(sanitizeOffset(id, JSON.parse(value))); } catch { return { ok: false, error: 'Байрлалын тохиргоо буруу.' }; }
    } else if (src === SECTION_ORDER) {
      try {
        const ids: unknown = JSON.parse(value);
        if (!Array.isArray(ids) || ids.length > 40 || ids.some(x => typeof x !== 'string' || !/^[\w.-]{1,60}$/.test(x))) throw new Error();
        value = JSON.stringify(ids);
      } catch { return { ok: false, error: 'Хэсгийн дараалал буруу.' }; }
    } else if (src.startsWith(COMPANY)) {
      if (c.route !== COMPANY_ROUTE || c.lang !== 'mn') return { ok: false, error: 'Компанийн мэдээлэл зөвхөн /services, MN түвшинд хадгалагдана.' };
      const clean = sanitizeCompanyValue(src, value);
      if (clean === null) return { ok: false, error: 'Компанийн мэдээлэл буруу.' };
      value = clean;
    } else if (src === HISTORY) {
      if (c.route !== HISTORY_ROUTE || c.lang !== 'mn') return { ok: false, error: 'Түүхэн замнал зөвхөн /history, MN түвшинд хадгалагдана.' };
      const clean = sanitizeHistoryValue(value);
      if (clean === null) return { ok: false, error: 'Түүхэн замналын мэдээлэл буруу.' };
      value = clean;
    } else if (src.startsWith(MENU)) {
      if (c.route !== COMPANY_ROUTE || c.lang !== 'mn') return { ok: false, error: 'Цэсний мэдээлэл зөвхөн /services, MN түвшинд хадгалагдана.' };
      const clean = sanitizeMenuValue(src, value);
      if (clean === null) return { ok: false, error: 'Цэсний мэдээлэл буруу.' };
      value = clean;
    } else if (src.startsWith(LINK)) {
      if (!isSafeHref(value)) return { ok: false, error: 'Холбоосын хаяг зөвшөөрөгдөөгүй (/, #, https://, mailto:, tel:).' };
    } else if (src.startsWith(SECTION)) {
      if (![HIDDEN, SECTION_VISIBLE, SECTION_REMOVED].includes(value)) return { ok: false, error: 'Хэсгийн төлөв буруу.' };
    } else if (src.startsWith(ITINERARY)) {
      try { const days: unknown = JSON.parse(value); if (!Array.isArray(days) || days.length > 40 || days.some(x => typeof x !== 'string' || x.length > 3000)) throw new Error(); }
      catch { return { ok: false, error: 'Өдрийн хөтөлбөр буруу.' }; }
    } else if (value.startsWith(RICH)) {
      value = RICH + sanitizeRich(value.slice(RICH.length));
    } else if (value !== HIDDEN && /<(?!br\s*\/?>)[a-z/!]/i.test(value)) {
      return { ok: false, error: 'Энгийн бичвэрт HTML tag оруулахгүй.' };
    }
  }
  return { ok: true, change: { ...base, value } };
}
