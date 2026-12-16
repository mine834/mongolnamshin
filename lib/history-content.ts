// Company history timeline (/history), one CMS record: route '/history', lang 'mn', kind 'text', source HISTORY,
// value = JSON HistoryData. Edited in Admin → Хуудсууд → Түүхэн замнал → “Он цагийн хэлхээс”; sanitized again on save.
//
// The default entries follow the company's “몽골 남신(유) 연혁” sheet (Dec 2026): Korean titles are the sheet's
// wording verbatim; Mongolian and English titles are translations of that wording.
// Only what the sheet says is stated: no budgets, staff numbers, contract status or results.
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
    entry('h2005', { period: '2005', unit: 'group', title: t('БНСУ-ын 100% хөрөнгө оруулалттай гадаадын хөрөнгө оруулалтын «Монгол Намшин» ХХК-ийг байгуулж, үнэт металлын мэргэжлийн сургалтын төвийг байгуулан ажиллуулав', 'Founded Mongol Namshin LLC as a 100% Korean-owned foreign investment and established and ran a specialised precious-metals training centre', '대한민국 자본 100% 외국인투자로 「몽골 남신」 유한책임회사 설립 및 귀금속 전문 교육센터 설립·운영') }),
    entry('h2007', { period: '2007–2012', title: t('Үнэт металлын технологийн чиглэлээр 2–3 жилийн сургалттай коллеж байгуулж, Монгол Улсын Боловсролын яамны зөвшөөрөл авав\nБНСУ-ын 6 их сургуультай харилцан хамтран ажиллах санамж бичиг (MOU) байгуулав', 'Established a 2–3-year college in precious-metals technology and obtained approval from Mongolia’s Ministry of Education\nSigned memoranda of understanding (MOU) on mutual cooperation with six Korean universities', '귀금속 기술 분야 2~3년제 전문대학 설립 및 몽골 교육부 승인 취득\n대한민국 6개 대학과 상호 협력을 위한 업무협약(MOU) 체결') }),
    entry('h2013', { period: '2013', title: t('Солонгос хэлний сургалтын төвийг байгуулж, үйл ажиллагаагаа эхлүүлэв', 'Established and opened a Korean-language education centre', '한국어 교육센터 설립 및 운영 개시') }),
    entry('h2014', { period: '2014', unit: 'ogct', title: t('Түргэн хоолны газар байгуулж ажиллуулах, түрээслүүлэх; Монгол дахь охин компани OGCT-г байгуулж, аялал жуулчлал болон дотоодын ажиллах хүчний зуучлалын үйл ажиллагаа эрхлэв', 'Opened, ran and leased out a fast-food restaurant; established OGCT as the local subsidiary in Mongolia; operated tourism and domestic staffing-agency businesses', '패스트푸드점 설립·운영 및 임대, OGCT 몽골 현지법인 설립, 관광사업 및 국내 인력 알선 사업 영위') }),
    entry('h2015', { period: '2015–2018', org: t('SAMSUNG', 'SAMSUNG', 'SAMSUNG'), title: t('«Чингис хаан» олон улсын нисэх буудлын бүтээн байгуулалтын төсөлд OGCT LLC нь SAMSUNG-ийн хамтрагч компаниар сонгогдож, төслийг амжилттай гүйцэтгэн дуусгав', 'OGCT LLC was selected as a SAMSUNG partner company for the Chinggis Khaan International Airport construction project and carried out and completed the project successfully', '「칭기즈칸」 국제공항 건설사업에 SAMSUNG 협력업체로 OGCT LLC 선정 및 프로젝트 성공적 수행·완료') }),
    entry('h2016-asem', { period: '2016', title: t('АСЕМ-ын 11 дүгээр дээд хэмжээний уулзалтын үеэр БНСУ-ын Ерөнхийлөгч Пак Гын Хэгийн Монгол Улсад хийсэн албан ёсны айлчлалд дэмжлэг үзүүлж, хамтран ажиллав', 'Support and cooperation for the official visit to Mongolia of President Park Geun-hye of the Republic of Korea on the occasion of the 11th ASEM Summit', '제11차 ASEM 정상회의 계기 박근혜 대한민국 대통령의 몽골 공식 방문 지원 및 협력') }),
    entry('h2019', { period: '2019', title: t('БНСУ-ын Ерөнхий сайд Ли Нак Ёны Монгол Улсад хийсэн албан ёсны айлчлалд дэмжлэг үзүүлж, хамтран ажиллав', 'Support and cooperation for the official visit to Mongolia of Prime Minister Lee Nak-yon of the Republic of Korea', '이낙연 대한민국 국무총리의 몽골 공식 방문 지원 및 협력') }),
    entry('h2016-embassy', { period: '2016–2024', featured: true, org: t('Монгол Улс дахь БНСУ-ын Элчин сайдын яам', 'Embassy of the Republic of Korea in Mongolia', '주몽골 대한민국 대사관'), title: t('Монгол Улс дахь БНСУ-ын Элчин сайдын яамнаас томилсон E ангиллын төлөөлөн гүйцэтгэгч байгууллагын хувьд холбогдох ажлыг гүйцэтгэв', 'Carried out related work as an “E-company” agency designated by the Embassy of the Republic of Korea in Mongolia', '주몽골 대한민국 대사관 지정 E업체 대행기관으로서 관련 업무 수행') }),
    entry('h2016-visa', { period: '2016–', unit: 'ezvisa', title: t('Визийн мэдүүлгийн материал болон төрөл бүрийн мэргэжлийн баталгаат орчуулгын үйлчилгээг шуурхай, үнэн зөв үзүүлж байна', 'Fast and accurate visa-application documents and certified professional translation services', '비자 신청 서류 및 각종 전문 공인 번역 서비스의 신속·정확한 제공') }),
    entry('h2016-booking', { period: '2016–', unit: 'ezvisa', title: t('Нислэгийн тийз, зочид буудлын захиалгын үйлчилгээ үзүүлж байна', 'Flight ticket and hotel booking services', '항공권 및 호텔 예약 서비스 제공') }),
    entry('h2022', { period: '2022–2024', title: t('Монгол Улс дахь БНСУ-ын Элчин сайдын яамны санаачилгаар, Монгол дахь Солонгосын худалдааны танхимын зохион байгуулсан «Хөдөө аж ахуй, хүнсний үйлдвэрлэлийн бүтээгдэхүүний үзэсгэлэн»-д дэмжлэг үзүүлж, хамтран ажиллав', 'Support and cooperation for the “Agriculture and Food Industry Products Exhibition”, led by the Embassy of the Republic of Korea in Mongolia and organised by the Korean Chamber of Commerce in Mongolia', '주몽골 대한민국 대사관 주도 및 몽골 한인상공회의소 주관 「농업·식품산업 제품 전시회」 지원 및 협력') }),
    entry('h2023', { period: '2023', title: t('Монголын бизнесийн худалдан авагчдыг урьж, чуулганд оролцов. Дэлхийн солонгос бизнес эрхлэгчдийн чуулганы (한상대회) дараа Сөүл хотын аяллын хөтөлбөртэй холбон аялал зохион байгуулав', 'Recruited Mongolian business buyers and attended the convention; after the World Korean Business Convention, ran a tour programme linked with Seoul city sightseeing', '몽골 비즈니스 바이어 섭외 및 대회 참석. 한상대회 참석후 서울 시내관광 프로그램 연계하여 투어 프로그램 진행') }),
    entry('h2024-visit', { period: '2024', title: t('БНСУ-ын Кёншан-Пукто мужийн Засаг дарга Ли Чхол Угийн Монгол Улсад хийсэн албан ёсны айлчлалд дэмжлэг үзүүлж, холбогдох ажилд хамтран ажиллав', 'Support for the official visit to Mongolia of Governor Lee Cheol-woo of Gyeongsangbuk-do, and cooperation on related work', '이철우 경상북도지사의 몽골 공식 방문 지원 및 관련 업무 협력') }),
    entry('h2024-medical', { period: '2024', title: t('Улаанбаатар дахь БНСУ-ын эмнэлгийн байгууллагын эрүүл мэндийн зөвлөгөө болон Сөүлийн эмнэлгийн аялал жуулчлалыг сурталчлах танилцуулга уулзалтыг хамтран зохион байгуулав', 'Co-organised health consultations by a Korean medical institution in Ulaanbaatar and a Seoul medical-tourism promotion briefing', '울란바토르 소재 대한민국 의료기관 건강상담 및 서울 의료관광 홍보 설명회 공동 주관') }),
    entry('h2024-forum', { period: '2024', title: t('Монгол Улс дахь БНСУ-ын Элчин сайдын яамны санаачилгаар, Монгол дахь Солонгосын худалдааны танхимын зохион байгуулсан «Солонгос–Монголын бизнес эрхлэгчдийн I бизнес форум»-д хамтран ажиллав', 'Cooperation on the “1st Korea–Mongolia Entrepreneurs Business Forum”, led by the Embassy of the Republic of Korea in Mongolia and organised by the Korean Chamber of Commerce in Mongolia', '주몽골 대한민국 대사관 주도 및 몽골 한인상공회의소 주관 「제1회 한·몽 기업인 비즈니스 포럼」 공동 협력') }),
    entry('h2025-export', { period: '2025', title: t('Кёншан-Пукто мужийн хүнсний экспортлогч компаниудын холбооны зохион байгуулдаг хүнсний экспорт, сурталчилгааны арга хэмжээг жил бүр зохион байгуулж, хэрэгжүүлдэг', 'Annually hosts and runs the food export and promotion event organised by the Gyeongsangbuk-do Food Exporters Association', '경상북도 식품 수출기업협회 주관 식품 수출·홍보 행사 매년 개최·운영') }),
    entry('h2025-b2b', { period: '2025', title: t('Кёншан-Намдо мужийн захиргааны зохион байгуулдаг B2B бизнес уулзалтыг жил бүр зохион байгуулж, хэрэгжүүлдэг', 'Annually hosts and runs the B2B business meetings organised by the Gyeongsangnam-do Provincial Government', '경상남도청 주관 B2B 비즈니스 상담회 매년 개최·운영') }),
    entry('h2026-medical', { period: '2026', org: t('Medical Korea 2026', 'Medical Korea 2026', 'Medical Korea 2026'), title: t('«Medical Korea 2026»-д Монголын төлөөлөгчдийн бүрэлдэхүүнд 5 байгууллагын удирдлага, эмч, мэргэжилтнүүдийг илгээв', 'Sent the heads, medical staff and officials of five institutions as the Mongolian delegation to Medical Korea 2026', '「Medical Korea 2026」 몽골 대표단으로 5개 기관의 기관장 의료진·관계자 파견') }),
    entry('h2026-inke', { period: '2026', org: t('INKE', 'INKE', 'INKE'), title: t('INTERNATIONAL NETWORK OF KOREAN ENTREPRENEURS (INKE)-ийн зохион байгуулсан олон улсын хурал болон B2B бизнес уулзалтыг зохион байгуулж, хэрэгжүүлэв', 'Hosted and ran the international conference and B2B business meetings held by the International Network of Korean Entrepreneurs (INKE)', 'INTERNATIONAL NETWORK OF KOREAN ENTREPRENEURS (INKE) 주최 국제회의 및 B2B 비즈니스 상담회 개최·운영') }),
    entry('h2026-visit', { period: '2026', title: t('БНСУ-ын Ерөнхийлөгч Ли Жэ Мёны Монгол Улсад хийсэн төрийн айлчлалын үеэр мэдээллийн технологи, захиргааны оффисын тоног төхөөрөмжөөр хангаж, хэвлэлийн төлөөлөгчид болон холбогдох яамдын төлөөлөгчдөд дэмжлэг үзүүлэх үйлчилгээг амжилттай гүйцэтгэв', 'During President Lee Jae-myung’s state visit to Mongolia, provided IT and administrative office equipment and successfully delivered support services for the press corps and ministry delegations', '대한민국 이재명 대통령 몽골 국빈 방문 기간 중 IT 및 행정관련 사무기기 지원 및 기자단 및 관계부처 대표단 지원 서비스 성공적 수행') }),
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
