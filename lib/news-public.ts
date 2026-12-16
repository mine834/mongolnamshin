// Public news list shared by /news and the homepage: the code-defined tour article plus published items
// from data/news.json (via /api/news). Unpublished drafts are never shown.
export type Text3 = { mn: string; en: string; ko: string };
import type { NewsExtras } from './news-shared';
export type News = { id: string; category: string; date: string; image: string; published: boolean; title: Text3; summary: Text3; body: Text3 } & NewsExtras;

// MN_TOUR_NEWS_20261208 — нэг аяллын мэдээ
export const tourSeedNews: News[] = [
  {
    id: 'tour-program-university-8days', category: 'tour', company: 'gmt', date: '2026-12-08',
    image: '/news/dream-seekers.jpg', published: true,
    title: { mn: 'Dream Seekers — Их сургуулийн кампустай танилцах аялал', en: 'Dream Seekers — University campus exploration', ko: '드림 시커스 — 대학교 캠퍼스 탐방' },
    summary: { mn: 'Сөүл, Кёнги бүсийн их сургуулийн кампус, мэргэжил, соёлтой танилцах 7 шөнө, 8 өдрийн жишиг хөтөлбөр.', en: 'A sample 7-night, 8-day itinerary exploring university campuses, careers and culture around Seoul and Gyeonggi.', ko: '서울·경기 지역의 대학 캠퍼스, 진로 및 문화를 체험하는 7박 8일 예시 일정입니다.' },
    body: { mn: 'Dream Seekers аяллын танилцуулгын жишиг хөтөлбөр. Life Design Camp, их сургуулийн кампус, мэргэжил болон соёлын танилцах үйл ажиллагааг багтаана. Хавсаргасан зурагт өдрийн хуваарийн жишээг харуулав. Огноо, үнэ, бүртгэлийн нөхцөлийг тусад нь баталгаажуулна.', en: 'An illustrative Dream Seekers travel programme featuring Life Design Camp, campus visits, career exploration and cultural activities. The image shows a sample daily itinerary. Confirm dates, prices and booking conditions separately.', ko: '라이프 디자인 캠프, 대학 캠퍼스 방문, 진로 및 문화 체험을 포함하는 드림 시커스 예시 프로그램입니다. 이미지는 일정표 예시이며 날짜, 비용 및 신청 조건은 별도 확인이 필요합니다.' }
  }
];


/** Seed + published API items, de-duplicated by id. Order: as /news shows them. */
export function mergePublicNews(apiNews: unknown): News[] {
  const extra = Array.isArray(apiNews) ? (apiNews as News[]).filter(n => n && typeof n.id === 'string' && !tourSeedNews.some(t => t.id === n.id)) : [];
  return [...tourSeedNews, ...extra];
}
/** Newest first by date (items without a date keep their order after dated ones); published only. */
export function latestPublished(items: News[], count: number): News[] {
  return items.map((n, i) => ({ n, i })).filter(x => x.n.published === true)
    .sort((a, b) => (b.n.date || '').localeCompare(a.n.date || '') || a.i - b.i).slice(0, count).map(x => x.n);
}
