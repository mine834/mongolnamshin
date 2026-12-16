// News ↔ company: which company a news item belongs to and the categories each company uses.
// Stored in the same data/news.json records (Admin → Мэдээ). All fields added here are optional, so older records
// (no `company`) stay valid and count as group news.
import { isSafeHref, isSafeImage } from './cms-shared';

export type NewsText = { mn: string; en: string; ko: string };
const t = (mn: string, en: string, ko: string): NewsText => ({ mn, en, ko });

export const NEWS_COMPANIES = ['group', 'balida', 'ezvisa', 'gmt'] as const;
export type NewsCompany = (typeof NEWS_COMPANIES)[number];
export const isNewsCompany = (v: unknown): v is NewsCompany => (NEWS_COMPANIES as readonly unknown[]).includes(v);

export const NEWS_COMPANY_LABEL: Record<NewsCompany, NewsText> = {
  group: t('Монгол Намшин', 'Mongol Namshin', '몽골남신'),
  balida: t('BALIDA', 'BALIDA', 'BALIDA'),
  ezvisa: t('EZ-VISA & TOUR', 'EZ-VISA & TOUR', 'EZ-VISA & TOUR'),
  gmt: t('Good Morning Tour', 'Good Morning Tour', 'Good Morning Tour'),
};

/** Categories offered for each company. 'tour', 'company' and 'notice' are the original group categories. */
export const NEWS_CATEGORIES: Record<NewsCompany, { id: string; label: NewsText }[]> = {
  group: [
    { id: 'company', label: t('Группийн мэдээ', 'Group news', '그룹 소식') },
    { id: 'notice', label: t('Зарлал', 'Notice', '공지') },
    { id: 'tour', label: t('Аялал', 'Travel', '여행') },
  ],
  balida: [
    { id: 'menu', label: t('Шинэ хоол, меню', 'New menu', '신메뉴') },
    { id: 'promo', label: t('Урамшуулал', 'Promotion', '프로모션') },
    { id: 'event', label: t('Тусгай эвент', 'Special event', '특별 이벤트') },
    { id: 'hours', label: t('Ажиллах цагийн өөрчлөлт', 'Opening hours update', '영업시간 변경') },
  ],
  ezvisa: [
    { id: 'visa-docs', label: t('Визийн материал', 'Visa documents', '비자 서류') },
    { id: 'guide', label: t('Заавар', 'Guide', '안내') },
    { id: 'visa-notice', label: t('Мэдэгдэл', 'Notice', '공지') },
  ],
  gmt: [
    { id: 'tour-prep', label: t('Аялалд бэлтгэх зөвлөгөө', 'Trip preparation', '여행 준비') },
    { id: 'new-tour', label: t('Шинэ аяллын зар', 'New tour', '새 여행 안내') },
    { id: 'campus', label: t('Их сургуулийн танилцах хөтөлбөр', 'University visit programme', '대학 탐방 프로그램') },
    { id: 'past-tour', label: t('Өмнөх аяллын мэдээ', 'Past tour news', '지난 여행 소식') },
    { id: 'travel-tips', label: t('Аяллын үеийн анхаарах зүйлс', 'On-trip tips', '여행 중 유의사항') },
  ],
};
const ALL_CATEGORIES = Object.values(NEWS_CATEGORIES).flat();
export const newsCategoryLabel = (id: string, lang: keyof NewsText) => ALL_CATEGORIES.find(c => c.id === id)?.label[lang] || '';

/** Fields added to a news record (all optional). */
export type NewsExtras = {
  company?: NewsCompany;
  /** Last updated, YYYY-MM-DD. */
  updated?: string;
  /** Extra photos shown under the article. */
  gallery?: string[];
  /** Attached PDF (link). */
  pdf?: string;
  /** Source link (https). */
  source?: string;
  /** Good Morning Tour: related tour id in data/tours.json. */
  tourId?: number;
};
export const newsCompanyOf = (n: { company?: unknown }): NewsCompany => (isNewsCompany(n.company) ? n.company : 'group');

export const MAX_NEWS_GALLERY = 12;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isPdfHref = (v: string) => isSafeHref(v) && !v.startsWith('#') && !v.startsWith('mailto:') && !v.startsWith('tel:');
export const isSourceHref = (v: string) => isSafeHref(v) && v.startsWith('https://');

/** Problem with the optional fields of a stored record, or '' when they are fine (server and admin share this). */
export function newsExtrasProblem(x: Record<string, unknown>): string {
  if (x.company !== undefined && !isNewsCompany(x.company)) return 'Компани буруу.';
  if (x.updated !== undefined && (typeof x.updated !== 'string' || (x.updated !== '' && !DATE_RE.test(x.updated)))) return 'Шинэчилсэн огноо буруу.';
  if (x.gallery !== undefined && (!Array.isArray(x.gallery) || x.gallery.length > MAX_NEWS_GALLERY || x.gallery.some(g => !isSafeImage(g)))) return 'Нэмэлт зургийн хаяг зөвшөөрөгдөөгүй.';
  if (x.pdf !== undefined && (typeof x.pdf !== 'string' || (x.pdf !== '' && !isPdfHref(x.pdf)))) return 'PDF холбоос буруу.';
  if (x.source !== undefined && (typeof x.source !== 'string' || (x.source !== '' && !isSourceHref(x.source)))) return 'Эх сурвалжийн холбоос https://… байх ёстой.';
  if (x.tourId !== undefined && x.tourId !== null && !(typeof x.tourId === 'number' && Number.isSafeInteger(x.tourId))) return 'Аяллын холбоос буруу.';
  return '';
}

/** Link from a news item to the related Good Morning Tour programme (opens it on /tours). */
export const tourLink = (tourId: number) => `/tours?tour=${tourId}#programmes`;
