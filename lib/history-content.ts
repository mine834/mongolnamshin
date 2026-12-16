// Company history timeline (/history), one CMS record: route '/history', lang 'mn', kind 'text', source HISTORY,
// value = JSON HistoryData. Edited in Admin → Хуудсууд → Түүхэн замнал → “Он цагийн хэлхээс”; sanitized again on save.
//
// The default entries follow the history list the company supplied (Dec 2026, Mongolian summary of the
// “몽골 남신(유) 연혁” sheet). Only what that list says is stated: no budgets, staff numbers, contract status or results.
import { isSafeImage } from './cms-shared';

export type HLang = 'mn' | 'en' | 'ko';
export type HTri = Record<HLang, string>;
export const HISTORY = '__MN_HISTORY_V1__';
export const HISTORY_ROUTE = '/history';

export const HISTORY_UNITS = ['', 'group', 'ogct', 'balida', 'ezvisa', 'gmt'] as const;
export type HistoryUnit = (typeof HISTORY_UNITS)[number];
export const HISTORY_UNIT_LABEL: Record<Exclude<HistoryUnit, ''>, HTri> = {
  group: { mn: 'Монгол Намшин ХХК', en: 'Mongol Namshin LLC', ko: '몽골남신 유한회사' },
  ogct: { mn: 'OGCT LLC', en: 'OGCT LLC', ko: 'OGCT LLC' },
  balida: { mn: 'BALIDA Casual Pub', en: 'BALIDA Casual Pub', ko: 'BALIDA Casual Pub' },
  ezvisa: { mn: 'EZ-VISA & TOUR', en: 'EZ-VISA & TOUR', ko: 'EZ-VISA & TOUR' },
  gmt: { mn: 'Good Morning Tour', en: 'Good Morning Tour', ko: 'Good Morning Tour' },
};

export type HistoryEntry = {
  id: string;
  /** Shown on the site; drafts stay in the editor only. */
  published: boolean;
  /** Highlighted with a soft background. */
  featured: boolean;
  /** Year or period as written, e.g. 2016, 2016–2024, 2016–. Entries with the same period next to each other share one year block. */
  period: string;
  title: HTri; summary: HTri; detail: HTri;
  /** Photos, the same in every language; the first one is the year block's picture. */
  images: string[];
  org: HTri; unit: HistoryUnit;
};
/** A highlighted stretch of the timeline (e.g. the 2016–2024 period marked on the history sheet). */
export type HistoryBand = { on: boolean; from: number; to: number; label: HTri };
export type HistoryData = { entries: HistoryEntry[]; band: HistoryBand };

export const MAX_HISTORY_ENTRIES = 80;
export const MAX_HISTORY_IMAGES = 12;

const E: HTri = { mn: '', en: '', ko: '' };
const t = (mn: string, en: string, ko: string): HTri => ({ mn, en, ko });
type Init = Partial<HistoryEntry> & Pick<HistoryEntry, 'period' | 'title'>;
const entry = (id: string, init: Init): HistoryEntry => ({ id, published: true, featured: false, summary: E, detail: E, images: [], org: E, unit: '', ...init });

export const HISTORY_DEFAULT: HistoryData = {
  band: { on: true, from: 2016, to: 2024, label: t('Онцлох үе', 'Highlighted period', '주요 활동 기간') },
  entries: [
    entry('h2005', { period: '2005', unit: 'group', title: t('Монгол Намшин компанийн үүсгэн байгуулалт, солонгос хэлний сургалтын үйл ажиллагаа', 'Mongol Namshin founded; Korean-language training activities', '몽골남신 설립 및 한국어 교육 활동') }),
    entry('h2007', { period: '2007–2012', title: t('Солонгос хэлний мэргэжлийн сургалт, Монголын боловсролын байгууллагуудтай хамтын ажиллагаа', 'Professional Korean-language training and cooperation with Mongolian educational institutions', '전문 한국어 교육 및 몽골 교육기관과의 협력') }),
    entry('h2013', { period: '2013', title: t('Солонгос хэлний сургалтын төв байгуулах, үйл ажиллагаа эхлүүлэх', 'Korean-language training centre established and opened', '한국어 교육센터 설립 및 운영 시작') }),
    entry('h2014', { period: '2014', unit: 'ogct', title: t('Хоол үйлчилгээ, OGCT охин компани байгуулах, аялал болон хүний нөөцийн чиглэлээр өргөжих', 'Food service and the OGCT subsidiary established; expansion into travel and human resources', '외식 서비스 및 자회사 OGCT 설립, 여행·인력 분야로 확대') }),
    entry('h2015', { period: '2015–2018', org: t('SAMSUNG', 'SAMSUNG', '삼성'), title: t('Олон улсын нисэх буудлын бүтээн байгуулалтын төсөлд SAMSUNG компанитай хамтран ажиллах', 'Worked with SAMSUNG on an international airport construction project', '국제공항 건설 프로젝트에서 삼성과 협업') }),
    entry('h2016-asem', { period: '2016', title: t('ASEM дээд хэмжээний уулзалтын үеийн БНСУ-ын төрийн айлчлалын дэмжлэг, хамтын ажиллагаа', 'Support and cooperation for the Republic of Korea state visit during the ASEM Summit', 'ASEM 정상회의 기간 대한민국 국빈 방문 지원 및 협력') }),
    entry('h2019', { period: '2019', title: t('БНСУ-ын Ерөнхий сайдын Монгол Улсад хийсэн албан ёсны айлчлалтай холбоотой үйл ажиллагааны дэмжлэг', 'Support for activities related to the Korean Prime Minister’s official visit to Mongolia', '대한민국 국무총리 몽골 공식 방문 관련 활동 지원') }),
    entry('h2016-embassy', { period: '2016–2024', featured: true, org: t('БНСУ-ын Элчин сайдын яам', 'Embassy of the Republic of Korea', '대한민국 대사관'), title: t('БНСУ-ын Элчин сайдын яамтай холбоотой үйлчилгээ, зохион байгуулалтын ажил', 'Services and event organisation related to the Embassy of the Republic of Korea', '대한민국 대사관 관련 서비스 및 행사 운영') }),
    entry('h2016-visa', { period: '2016–', unit: 'ezvisa', title: t('Визийн материал, мэргэжлийн орчуулгын үйлчилгээ', 'Visa-document and professional translation services', '비자 서류 및 전문 번역 서비스') }),
    entry('h2016-booking', { period: '2016–', unit: 'ezvisa', title: t('Нислэгийн тийз, зочид буудлын захиалгын үйлчилгээ', 'Flight ticket and hotel booking services', '항공권 및 호텔 예약 서비스') }),
    entry('h2022', { period: '2022–2024', title: t('Монгол, БНСУ-ын худалдаа, хүнсний салбарын үзэсгэлэн, арга хэмжээнд хамтран ажиллах', 'Cooperation on Mongolia–Korea trade and food-industry exhibitions and events', '한·몽 무역 및 식품 분야 박람회·행사 협력') }),
    entry('h2023', { period: '2023', title: t('Монгол–Солонгосын бизнесийн болон соёлын солилцооны хөтөлбөрүүд', 'Mongolia–Korea business and cultural exchange programmes', '한·몽 비즈니스 및 문화 교류 프로그램') }),
    entry('h2024-visit', { period: '2024', title: t('БНСУ-ын орон нутгийн албан ёсны айлчлалын дэмжлэг', 'Support for official visits from Korean local governments', '대한민국 지방자치단체 공식 방문 지원') }),
    entry('h2024-medical', { period: '2024', title: t('Эрүүл мэнд, эмнэлгийн аялал жуулчлалын танилцуулга арга хэмжээ', 'Health and medical tourism information event', '의료관광 설명회') }),
    entry('h2024-forum', { period: '2024', title: t('Монгол–Солонгосын бизнес форум', 'Mongolia–Korea Business Forum', '한·몽 비즈니스 포럼') }),
    entry('h2025-export', { period: '2025', title: t('Солонгосын хүнсний бүтээгдэхүүний экспорт, сурталчилгааны арга хэмжээ', 'Korean food export and promotion events', '한국 식품 수출 및 홍보 행사') }),
    entry('h2025-b2b', { period: '2025', title: t('B2B бизнес уулзалт, худалдааны хамтын ажиллагаа', 'B2B business meetings and trade cooperation', 'B2B 비즈니스 상담회 및 무역 협력') }),
    entry('h2026-medical', { period: '2026', org: t('Medical Korea 2026', 'Medical Korea 2026', '메디컬 코리아 2026'), title: t('Medical Korea 2026 арга хэмжээтэй холбоотой Монголын төлөөлөгчдийн оролцоо', 'Mongolian delegation’s participation related to Medical Korea 2026', '메디컬 코리아 2026 관련 몽골 대표단 참가') }),
    entry('h2026-inke', { period: '2026', org: t('INKE', 'INKE', 'INKE'), title: t('INKE-ийн олон улсын B2B уулзалт', 'INKE international B2B meeting', 'INKE 국제 B2B 상담회') }),
    entry('h2026-visit', { period: '2026', title: t('БНСУ-ын төрийн айлчлалтай холбоотой зохион байгуулалтын дэмжлэг', 'Organisational support related to a Republic of Korea state visit', '대한민국 국빈 방문 관련 행사 운영 지원') }),
  ],
};

// ---------- sanitize ----------
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {});
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').slice(0, max) : '');
const tri = (v: unknown, max: number): HTri => { const o = obj(v); return { mn: str(o.mn, max), en: str(o.en, max), ko: str(o.ko, max) }; };
const ID_RE = /^[\w-]{1,40}$/;
/** A period starts with a year: 2016, 2016–2024, 2016–, 2015-2018. */
export const PERIOD_RE = /^(19|20)\d{2}(\s*[–—-]\s*((19|20)\d{2})?)?$/;
export const periodStart = (p: string) => Number(p.slice(0, 4)) || 0;

function sanitizeEntry(v: unknown, i: number, seen: Set<string>): HistoryEntry {
  const o = obj(v);
  let id = typeof o.id === 'string' && ID_RE.test(o.id) ? o.id : `h-${i + 1}`;
  while (seen.has(id)) id = `${id}-x`;
  seen.add(id);
  const period = str(o.period, 20).trim().replace(/\s*[-—]\s*/g, '–');
  return {
    id, published: o.published !== false, featured: o.featured === true,
    period: PERIOD_RE.test(period) ? period : '',
    title: tri(o.title, 300), summary: tri(o.summary, 600), detail: tri(o.detail, 4000),
    images: Array.isArray(o.images) ? o.images.filter(isSafeImage).slice(0, MAX_HISTORY_IMAGES) : [],
    org: tri(o.org, 200), unit: (HISTORY_UNITS as readonly string[]).includes(o.unit as string) ? o.unit as HistoryUnit : '',
  };
}

export function sanitizeHistory(input: unknown): HistoryData {
  const o = obj(input), b = obj(o.band), d = HISTORY_DEFAULT.band;
  const seen = new Set<string>();
  const entries = Array.isArray(o.entries) ? o.entries.slice(0, MAX_HISTORY_ENTRIES).map((x, i) => sanitizeEntry(x, i, seen)) : HISTORY_DEFAULT.entries;
  const year = (v: unknown, fb: number) => { const n = Math.round(Number(v)); return n >= 1900 && n <= 2100 ? n : fb; };
  const from = year(b.from, d.from), to = year(b.to, d.to);
  return { entries, band: { on: o.band === undefined ? d.on : b.on === true, from: Math.min(from, to), to: Math.max(from, to), label: b.label === undefined ? d.label : tri(b.label, 80) } };
}

/** Server-side check for a saved record: the cleaned JSON, or null when it is not valid JSON. */
export function sanitizeHistoryValue(value: string): string | null {
  try { return JSON.stringify(sanitizeHistory(JSON.parse(value))); } catch { return null; }
}

export function readHistory(raw: string | undefined | null): HistoryData {
  if (!raw) return HISTORY_DEFAULT;
  try { return sanitizeHistory(JSON.parse(raw)); } catch { return HISTORY_DEFAULT; }
}
