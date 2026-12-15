// BALIDA Casual Pub digital menu: content model, defaults transcribed from the printed menu, and the sanitizer.
// Stored like the company pages: route '/services', lang 'mn', kind 'text', value = JSON.
//   MENU_INDEX            price note, alcohol notice, categories (order, names, group) and the original menu pages (order)
//   MENU + 'items:<cat>'  the items of one category (kept per category so each record stays well under the size limit)
// Defaults come only from the 14 supplied menu images (public/balida-menu/page-00…13.jpg): names exactly as printed
// (English and Korean; the printed menu has no Mongolian item names, so `name.mn` starts empty), prices as printed
// ("24k" = 24,000₮), and photos cropped from the same page only where the photo clearly belongs to that item.
// Nothing here is invented: no descriptions, ingredients, allergens or portion sizes beyond what the menu prints.
import { isSafeImage } from './cms-shared';
import type { CLang, Tri } from './company-content';

/** The dedicated menu page (the BALIDA detail page links to it with a “View Menu” button). */
export const BALIDA_MENU_PATH = '/services/balida/menu';
/** sessionStorage flag set when the menu is opened from the BALIDA page, so closing it can simply go back. */
export const BALIDA_MENU_BACK_KEY = 'mn-balida-menu-back';
export const MENU = '__MN_MENU_V1__:';
export const MENU_INDEX = MENU + 'index';
export const menuItemsSource = (categoryId: string) => `${MENU}items:${categoryId}`;

export type MenuGroup = 'food' | 'alcohol' | 'drinks';
export type MenuPrice = { label: string; amount: number }; // amount in MNT; label e.g. "50ml" (empty for a single price)
export type MenuItem = { id: string; name: Tri; desc: Tri; prices: MenuPrice[]; image: string; page: number; available: boolean };
export type MenuCategory = { id: string; group: MenuGroup; name: Tri; visible: boolean };
export type MenuPage = { id: string; image: string; title: Tri };
export type MenuIndex = { intro: Tri; notice: Tri; categories: MenuCategory[]; pages: MenuPage[] };

export const MENU_GROUPS: MenuGroup[] = ['food', 'alcohol', 'drinks'];
export const MAX_CATEGORIES = 40, MAX_ITEMS = 80, MAX_PAGES = 40, MAX_PRICES = 4, MAX_PRICE = 99_999_999;

const t = (mn: string, en: string, ko: string): Tri => ({ mn, en, ko });
const E: Tri = { mn: '', en: '', ko: '' };
const P = '/balida-menu/';
const k = (thousands: number) => Math.round(thousands * 1000);

/** One item. `prices`: a number (thousands, as printed) or [label, thousands] pairs. */
function i(id: string, en: string, ko: string, prices: number | [string, number][], page: number, image = '', desc: Tri = E): MenuItem {
  const list = typeof prices === 'number' ? [{ label: '', amount: k(prices) }] : prices.map(([label, v]) => ({ label, amount: k(v) }));
  return { id, name: { mn: '', en, ko }, desc, prices: list, image: image ? `${P}items/${image}.jpg` : '', page, available: true };
}
const cat = (id: string, group: MenuGroup, name: Tri): MenuCategory => ({ id, group, name, visible: true });
const shot = (ml: number, l07: number, l1?: number): [string, number][] => [['50ml', ml], ['0.7L', l07], ...(l1 ? [['1L', l1] as [string, number]] : [])];

export const MENU_DEFAULT_INDEX: MenuIndex = {
  intro: t('Үнэ төгрөгөөр (₮).', 'Prices in Mongolian tögrög (₮).', '가격은 몽골 투그릭(₮) 기준입니다.'),
  // From the menu's own notice page (page 13). The printed menu has no Korean version of this line.
  notice: t(
    '21 нас хүрээгүй иргэнд согтууруулах ундаа худалдахгүй / үйлчлэхгүй. (Иргэний үнэмлэх шалгах эрхтэй.)',
    'No sale or service of alcoholic beverages to guests under 21. (ID verification may be required.)',
    '',
  ),
  categories: [
    cat('chicken', 'food', t('Тахианы мах', 'Chicken', '치킨')),
    cat('ramen', 'food', t('Рамен, шөл', 'Ramen & Stews', '라면 · 탕')),
    cat('tteokbokki', 'food', t('Тэокбокки', 'Tteokbokki', '떡볶이')),
    cat('korean', 'food', t('Солонгос хоол', 'Korean Dishes', '한식')),
    cat('pizza', 'food', t('Пицца', 'Pizza', '피자')),
    cat('dessert', 'food', t('Амттан, зууш', 'Desserts & Snacks', '디저트 · 안주')),
    cat('highball', 'alcohol', t('Хайболл', 'Highball', '하이볼')),
    cat('cognac', 'alcohol', t('Коньяк', 'Cognac', '코냑')),
    cat('beer', 'alcohol', t('Шар айраг', 'Beer', '맥주')),
    cat('soju', 'alcohol', t('Соджу', 'Soju', '소주')),
    cat('gin', 'alcohol', t('Жин', 'Gin', '진')),
    cat('tequila', 'alcohol', t('Текила', 'Tequila', '데킬라')),
    cat('whisky', 'alcohol', t('Виски', 'Whisky', '위스키')),
    cat('vodka', 'alcohol', t('Архи', 'Vodka', '보드카')),
    cat('wine', 'alcohol', t('Дарс', 'Wine', '와인')),
    cat('drinks', 'drinks', t('Ундаа', 'Soft Drinks', '음료')),
  ],
  pages: [
    t('Нүүр', 'Cover', '표지'),
    t('Үндсэн хоол 1', 'Main dishes 1', '메인 요리 1'), t('Үндсэн хоол 2', 'Main dishes 2', '메인 요리 2'), t('Үндсэн хоол 3', 'Main dishes 3', '메인 요리 3'),
    t('Үндсэн хоол 4', 'Main dishes 4', '메인 요리 4'), t('Үндсэн хоол 5', 'Main dishes 5', '메인 요리 5'), t('Үндсэн хоол 6', 'Main dishes 6', '메인 요리 6'),
    t('Амттан', 'Desserts', '디저트'), t('Хайболл, коньяк', 'Highball & Cognac', '하이볼 · 코냑'),
    t('Шар айраг, соджу, жин, текила', 'Beer, Soju, Gin & Tequila', '맥주 · 소주 · 진 · 데킬라'),
    t('Виски, архи', 'Whisky & Vodka', '위스키 · 보드카'), t('Дарс', 'Wine', '와인'), t('Ундаа', 'Drinks', '음료'),
    t('Санамж, төлбөр', 'Notice & fees', '안내 · 요금'),
  ].map((title, n) => ({ id: `page-${String(n).padStart(2, '0')}`, image: `${P}page-${String(n).padStart(2, '0')}.jpg`, title })),
};

const WINE = { rose: t('Розе дарс', 'Rosé wine', '로제 와인'), white: t('Цагаан дарс', 'White wine', '화이트 와인'), sparkling: t('Оргилуун дарс', 'Sparkling wine', '스파클링 와인'), red: t('Улаан дарс', 'Red wine', '레드 와인') };

export const MENU_DEFAULT_ITEMS: Record<string, MenuItem[]> = {
  chicken: [
    i('half-fried-chicken', 'Half Fried Chicken', '순살치킨 반마리', 24, 1, 'p1-fried'),
    i('fried-chicken', 'Fried Chicken', '순살치킨 한마리', 46, 1, 'p1-fried'),
    i('half-sweet-chicken', 'Half Sweet Chicken', '양념 순살치킨 반마리', 26, 1, 'p1-sweet'),
    i('sweet-chicken', 'Sweet Chicken', '양념 순살치킨 한마리', 49, 1, 'p1-sweet'),
    i('half-and-half-chicken', 'Half & Half Chicken', '반반 순살치킨', 49, 1), // mixed dish: no photo of its own
    i('wing-half-fried-chicken', 'Wing Half Fried Chicken', '치킨봉 반마리', 25, 1, 'p1-wing-fried'),
    i('wing-fried-chicken', 'Wing Fried Chicken', '치킨봉 한마리', 48, 1, 'p1-wing-fried'),
    i('wing-half-sweet-chicken', 'Wing Half Sweet Chicken', '양념 치킨봉 반마리', 29, 1, 'p1-wing-sweet'),
    i('wing-sweet-chicken', 'Wing Sweet Chicken', '양념 치킨봉 한마리', 52, 1, 'p1-wing-sweet'),
    i('wing-half-and-half-chicken', 'Wing Half & Half Chicken', '반반 치킨봉', 52, 1), // mixed dish: no photo of its own
    i('garlic-soy-chicken-half', 'Garlic Soy Chicken (Half)', '마늘간장치킨 반마리', 28, 2, 'p2-garlic-soy'),
    i('garlic-soy-chicken', 'Garlic Soy Chicken', '마늘간장치킨 한마리', 54, 2, 'p2-garlic-soy'),
    i('combo', 'Combo (Half & Half Chicken + Wing Half & Half)', '콤보 (반반 순살치킨 + 반반 치킨봉)', 99, 2, 'p2-combo',
      t('', 'Fries + Salad + radish', '감자튀김 + 샐러드 + 무')),
  ],
  ramen: [
    i('jjajang-ramen', 'Jjajang Ramen', '짜장라면', 21, 3, 'p3-jjajang'),
    i('samgyeopsal-ramen', 'Samgyeopsal Ramen', '삼겹살 라면', 23, 3, 'p3-samgyeopsal'),
    i('udentan', 'Udentan', '오뎅탕', 31, 3, 'p3-udentan'),
    i('meat-jjamppongtan', 'Meat Jjamppongtan', '고기짬뽕탕', 35, 3, 'p3-jjamppong'),
  ],
  tteokbokki: [
    i('tteokbokki', 'Tteokbokki', '떡볶이', 19, 4, 'p4-tteokbokki'),
    i('cheese-tteokbokki', 'Cheese Tteokbokki', '치즈떡볶이', 22, 4, 'p4-cheese-tteokbokki'),
    i('rose-tteokbokki', 'Rose Tteokbokki', '로제떡볶이', 20, 4, 'p4-rose-tteokbokki'),
    i('cheese-rose-tteokbokki', 'Cheese Rose Tteokbokki', '치즈 로제 떡볶이', 23, 4, 'p4-cheese-rose'),
  ],
  korean: [
    i('jjimdak-mild', 'Jjimdak Mild', '찜닭 순한맛', 52, 5, 'p5-jjimdak'),
    i('jjimdak-spicy', 'Jjimdak Spicy', '찜닭 매운맛', 54, 5, 'p5-jjimdak'),
    i('bulgogi', 'Bulgogi', '불고기', 30, 5, 'p5-bulgogi'),
    i('jeyuk-bokkeum', 'Jeyuk Bokkeum', '제육볶음', 30, 5, 'p5-jeyuk'),
    i('cheese-jeyuk-bokkeum', 'Cheese Jeyuk Bokkeum', '치즈제육볶음', 35, 5, 'p5-cheese-jeyuk'),
  ],
  pizza: [
    i('cheese-pizza', 'Cheese Pizza (12 inch)', '치즈피자', 40, 6, 'p6-cheese-pizza'),
    i('pepperoni-pizza', 'Pepperoni Pizza (12 inch)', '페페로니', 45, 6, 'p6-pepperoni'),
    i('hawaiian-pizza', 'Hawaiian Pizza (12 inch)', '하와이안 피자', 45, 6, 'p6-hawaiian'),
    i('bacon-pizza', 'Bacon Pizza (12 inch)', '베이컨 피자', 45, 6, 'p6-bacon'),
  ],
  dessert: [
    i('mixed-fruit-bowl', 'Mixed Fruit Bowl', '황도', 27, 7, 'p7-fruit'),
    i('meoktae', 'Meoktae (Grilled Dried Pollock)', '먹태', 32, 7, 'p7-meoktae'),
    i('corn-cheese', 'Corn Cheese', '콘치즈', 15, 7, 'p7-corn-cheese'),
    i('french-fries', 'French Fries (500g)', '감자튀김', 15, 7, 'p7-fries'),
    i('chips', 'Chips Paprika / Tortilla', '칩 파프리카 / 또띠아', 19, 7, 'p7-chips'),
    i('popcorn', 'Popcorn', '팝콘', 14, 7, 'p7-popcorn'),
    i('assorted-nuts', 'Assorted Nuts', '견과류', 13, 7, 'p7-nuts'),
  ],
  highball: [
    i('vodka-highball', 'Vodka Highball', '', 18, 8, 'p8-vodka-highball'),
    i('jameson-highball', 'Jameson Highball', '', 24, 8, 'p8-jameson-highball'),
    i('jack-coke-highball', 'Jack Coke Highball', '', 24, 8, 'p8-jack-coke-highball'),
    i('jimbeam-highball', 'Jimbeam Highball', '', 28, 8, 'p8-jimbeam-highball'),
    i('tenjaku-highball', 'Tenjaku Highball', '', 32, 8, 'p8-tenjaku-highball'),
  ],
  cognac: [
    i('hennessy-vs', 'Hennessy V.S', '', 470, 8, 'p8-hennessy-vs'),
    i('hennessy-vsop', 'Hennessy V.S.O.P', '', 540, 8, 'p8-hennessy-vsop'),
    i('remy-martin-vsop', 'Remy Martin V.S.O.P', '', 560, 8, 'p8-remy-vsop'),
  ],
  beer: [
    i('bia-saigon-special-can', 'Bia Saigon Special 330ml', '', 12, 9),
    i('bia-saigon-333', 'Bia Saigon 333 330ml', '', 12, 9),
    i('cass-fresh', 'Cass Fresh', '', 13, 9),
    i('cass-light', 'Cass Light', '', 13, 9),
    i('kloud', 'Kloud', '', 13, 9),
    i('terra', 'Terra', '', 13, 9),
    i('sengur', 'Sengur', '', 13, 9),
    i('yanjing', 'Yanjing', '', 13, 9),
    i('tsingtao', 'Tsingtao', '', 14, 9),
    i('sapporo', 'Sapporo', '', 15, 9),
    i('kaltenberg', 'Kaltenberg', '', 16, 9),
    i('chinggis-beer', 'Chinggis', '', 16, 9),
    i('singha', 'Singha', '', 16, 9),
    i('orion', 'Orion', '', 21, 9),
    i('guinness', 'Guinness', '', 25, 9),
    i('altan-gobi', 'Altan Gobi', '', 11, 9),
    i('bia-saigon-special-bottle', 'Bia Saigon Special 330ml (bottle)', '', 15, 9),
    i('heineken', 'Heineken', '', 16, 9),
    i('asahi', 'Asahi', '', 17, 9),
    i('corona', 'Corona', '', 18, 9),
    i('sengur-draft', 'Sengur (Draft Beer)', '', 12, 9),
  ],
  soju: [
    i('soju', 'Soju', '', 22, 9),
    i('fruit-soju', 'Fruit Soju', '', 24, 9),
  ],
  gin: [
    i('bialowieski', 'Bialowieski', '', shot(17, 210), 9),
    i('bialowieski-malina', 'Bialowieski Malina', '', shot(17, 210), 9),
    i('tenjaku-gin', 'Tenjaku', '', shot(20, 270), 9),
    i('bombay', 'Bombay', '', shot(22, 280), 9),
  ],
  tequila: [
    i('olmeca', 'Olmeca', '', 210, 9),
    i('sierra', 'Sierra', '', 240, 9),
  ],
  whisky: [
    i('baileys', "Bailey's", '', shot(15, 190), 10),
    i('jagermeister', 'Jägermeister', '', shot(16, 210), 10),
    i('ballantines', "Ballantine's", '', shot(19, 250), 10),
    i('jim-beam', 'Jim Beam', '', shot(21, 260), 10),
    i('jack-daniels', 'Jack Daniels', '', shot(22, 280, 310), 10),
    i('jameson', 'Jameson', '', shot(23, 299, 340), 10),
    i('chivas-regal-12', 'Chivas Regal 12 years', '', shot(24, 310, 350), 10),
    i('johnnie-walker-black', 'Johnnie Walker Black', '', shot(23, 310), 10),
    i('tenjaku-whisky', 'Tenjaku', '', shot(27, 339), 10),
  ],
  vodka: [
    i('chinggis-gold', 'Chinggis Gold', '', shot(10, 140, 160), 10),
    i('eden', 'Eden', '', shot(10, 140, 180), 10),
    i('evok', 'Evok', '', shot(11, 160), 10),
    i('velvet', 'Velvet', '', shot(12, 170, 190), 10),
    i('soyombo', 'Soyombo', '', shot(15, 190, 220), 10),
    i('finlandia', 'Finlandia', '', shot(15, 190, 220), 10),
    i('beluga', 'Beluga', '', shot(29, 380, 399), 10),
    i('belvedere', 'Belvedere', '', shot(29, 380), 10),
  ],
  wine: [
    i('castel-merlot-rose', 'Maison Castel – Merlot Rose', '', 99, 11, '', WINE.rose),
    i('la-baume-pinot-noir-rose', 'Domain de La Baume – Pinot Noir Rosé', '', 139, 11, '', WINE.rose),
    i('castel-sauvignon-blanc', 'Maison Castel – Sauvignon Blanc', '', 99, 11, '', WINE.white),
    i('la-baume-sauvignon-blanc', 'Domain de La Baume – Sauvignon Blanc', '', 139, 11, '', WINE.white),
    i('poesie-chardonnay', 'Le Poesie – Chardonnay', '', 89, 11, '', WINE.white),
    i('prima-cuvee-albis', 'Prima Cuvee – ALBIS', '', 99, 11, '', WINE.sparkling),
    i('fratelli-cosmo-prosecco', 'Fratelli Cosmo – Prosecco doc', '', 110, 11, '', WINE.sparkling),
    i('toso-sprintoso-moscato', 'Toso – Sprintoso Moscato spumante', '', 89, 11, '', WINE.sparkling),
    i('castel-cabernet-sauvignon', 'Maison Castel – Cabernet Sauvignon', '', 99, 11, '', WINE.red),
    i('la-baume-cabernet-sauvignon', 'Domain de La Baume – Cabernet Sauvignon', '', 139, 11, '', WINE.red),
    i('calvet-merlot', 'Calvet – Varietals Merlot', '', 89, 11, '', WINE.red),
    i('toso-barbera', 'Toso – Piemonte Barbera', '', 89, 11, '', WINE.red),
  ],
  drinks: [
    i('water', 'Water', '', 4, 12),
    i('orgiluun-lemon', 'Orgiluun Lemon', '', 5, 12),
    i('orgiluun-berry', 'Orgiluun Berry', '', 5, 12),
    i('minute-maid', 'Minute Maid', '', 6, 12),
    i('fuze-tea', 'Fuze tea', '', 6, 12),
    i('zero-cola', 'Zero Cola', '', 6, 12),
    i('coca-cola', 'Coca cola', '', 7, 12),
    i('sprite', 'Sprite', '', 7, 12),
    i('fanta-orange', 'Fanta Orange', '', 7, 12),
    i('fanta-grape', 'Fanta Grape', '', 7, 12),
    i('chilsung', 'Chilsung', '', 7, 12),
    i('dayao', 'Dayao', '', 7, 12),
    i('orgiluun-tonic', 'Orgiluun tonic water', '', 7, 12),
    i('redbull', 'Redbull', '', 9.9, 12),
    i('green-tea', 'Green tea', '', 2, 12),
    i('lipton-tea', 'Lipton tea', '', 2, 12),
  ],
};

// ---------- display helpers ----------
const LANG_ORDER: Record<CLang, CLang[]> = { mn: ['mn', 'en', 'ko'], en: ['en', 'mn', 'ko'], ko: ['ko', 'en', 'mn'] };
/** Text in the visitor's language, falling back to the other languages (never empty if any language is filled). */
export const pickTri = (lang: CLang, v: Tri) => LANG_ORDER[lang].map(l => v[l]).find(s => s && s.trim()) || '';
/** 24000 → "24,000₮". */
export const formatMnt = (amount: number) => `${Math.round(amount).toLocaleString('en-US')}₮`;

// ---------- sanitizer (runs on the server for every saved change, and when reading) ----------
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {});
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[<>]/g, '').slice(0, max).trim() : '');
const tri = (v: unknown, max: number): Tri => { const o = obj(v); return { mn: str(o.mn, max), en: str(o.en, max), ko: str(o.ko, max) }; };
const isId = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9][a-z0-9-]{0,59}$/.test(v);
const uniqueId = (v: unknown, n: number, seen: Set<string>, prefix: string) => {
  let id = isId(v) ? v : `${prefix}${n + 1}`;
  while (seen.has(id)) id = `${id}-${n + 1}`.slice(0, 60);
  seen.add(id); return id;
};

function sanitizePrice(v: unknown): MenuPrice | null {
  const o = obj(v);
  const amount = typeof o.amount === 'number' ? o.amount : Number(o.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_PRICE) return null; // a missing or invalid price is dropped, never shown
  return { label: str(o.label, 24), amount: Math.round(amount) };
}

export function sanitizeMenuItems(input: unknown): MenuItem[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  return input.slice(0, MAX_ITEMS).map((x, n) => {
    const o = obj(x);
    const page = Number(o.page);
    return {
      id: uniqueId(o.id, n, seen, 'item-'),
      name: tri(o.name, 140), desc: tri(o.desc, 400),
      prices: (Array.isArray(o.prices) ? o.prices : []).slice(0, MAX_PRICES).map(sanitizePrice).filter((p): p is MenuPrice => !!p),
      image: isSafeImage(o.image) ? o.image : '',
      page: Number.isInteger(page) && page >= 0 && page < MAX_PAGES ? page : -1,
      available: o.available !== false,
    };
  });
}

export function sanitizeMenuIndex(input: unknown): MenuIndex {
  const o = obj(input);
  const seenC = new Set<string>(), seenP = new Set<string>();
  return {
    intro: tri(o.intro, 400), notice: tri(o.notice, 600),
    categories: (Array.isArray(o.categories) ? o.categories : []).slice(0, MAX_CATEGORIES).map((x, n) => {
      const c = obj(x);
      return { id: uniqueId(c.id, n, seenC, 'cat-'), group: (MENU_GROUPS as unknown[]).includes(c.group) ? c.group as MenuGroup : 'food', name: tri(c.name, 60), visible: c.visible !== false };
    }),
    pages: (Array.isArray(o.pages) ? o.pages : []).slice(0, MAX_PAGES).map((x, n) => {
      const p = obj(x);
      return { id: uniqueId(p.id, n, seenP, 'page-'), image: isSafeImage(p.image) ? p.image : '', title: tri(p.title, 80) };
    }).filter(p => p.image),
  };
}

/** Server-side check for a saved menu record: returns the cleaned JSON, or null when the source or JSON is invalid. */
export function sanitizeMenuValue(source: string, value: string): string | null {
  let parsed: unknown;
  try { parsed = JSON.parse(value); } catch { return null; }
  if (source === MENU_INDEX) return JSON.stringify(sanitizeMenuIndex(parsed));
  const cat = source.startsWith(`${MENU}items:`) ? source.slice(`${MENU}items:`.length) : '';
  if (!isId(cat) || !Array.isArray(parsed)) return null;
  return JSON.stringify(sanitizeMenuItems(parsed));
}

/** Saved record (or the defaults when there is none, or it cannot be read). */
export function readMenuIndex(raw: string | null | undefined): MenuIndex {
  if (!raw) return MENU_DEFAULT_INDEX;
  try { return sanitizeMenuIndex(JSON.parse(raw)); } catch { return MENU_DEFAULT_INDEX; }
}
export function readMenuItems(categoryId: string, raw: string | null | undefined): MenuItem[] {
  if (!raw) return MENU_DEFAULT_ITEMS[categoryId] ?? [];
  try { return sanitizeMenuItems(JSON.parse(raw)); } catch { return MENU_DEFAULT_ITEMS[categoryId] ?? []; }
}
