// Tours page hero banner: the three slides and their stable CMS IDs.
// The values below are the original slides; CMS records (route /tours) override them per slide and language.
// Shared by the public page (components/ToursHero.tsx) and the admin slide editor.

export type HeroLang = 'mn' | 'en' | 'ko';
type Tri = Record<HeroLang, string>;
export type HeroSlide = { id: string; image: string; title: Tri; subtitle: Tri; button: Tri; href: string };

export const TOURS_HERO_ROUTE = '/tours' as const;
export const TOURS_HERO_SECTION = 'tours.hero';
export const TOURS_HERO_INTERVAL_MS = 5000;

const BUTTON: Tri = { mn: 'Аяллуудыг үзэх', en: 'Explore tours', ko: '여행 둘러보기' };

export const TOURS_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide1',
    image: 'https://images.unsplash.com/photo-1535189043414-47a3c49a0bed?auto=format&fit=crop&w=2400&q=85',
    title: { mn: 'Аялал бүр шинэ нээлт', en: 'Every journey, a new discovery', ko: '모든 여행은 새로운 발견' },
    subtitle: { mn: 'Монгол–Солонгосын аялал, боловсрол, соёлын хөтөлбөрүүд', en: 'Travel, education and culture between Mongolia and Korea', ko: '몽골과 한국을 잇는 여행·교육·문화 프로그램' },
    button: BUTTON, href: '#programmes',
  },
  {
    id: 'slide2',
    image: 'https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=2400&q=85',
    title: { mn: 'Солонгосыг шинээр нээ', en: 'Discover Korea', ko: '새로운 한국을 만나다' },
    subtitle: { mn: 'Боловсрол, танилцах аялал, соёлын туршлага', en: 'Educational journeys and cultural experiences', ko: '교육 탐방과 문화 체험' },
    button: BUTTON, href: '#programmes',
  },
  {
    id: 'slide3',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2400&q=85',
    title: { mn: 'Танд тохирсон аялал', en: 'A journey made for you', ko: '당신에게 맞는 여행' },
    subtitle: { mn: 'Хөтөлбөрүүдтэй танилцаж, бидэнтэй холбогдоорой', en: 'Explore the programmes and get in touch', ko: '프로그램을 둘러보고 문의해 주세요' },
    button: BUTTON, href: '#programmes',
  },
];

/** Stable CMS source IDs for one slide. Text keys are rendered through data-mn-cms-key; the link uses LINK + button key. */
export const heroKeys = (slideId: string) => ({
  title: `${TOURS_HERO_SECTION}.${slideId}.title`,
  subtitle: `${TOURS_HERO_SECTION}.${slideId}.subtitle`,
  button: `${TOURS_HERO_SECTION}.${slideId}.button`,
  image: `${TOURS_HERO_SECTION}.${slideId}.image`,
});

/** Event names used between the admin editor and the preview iframe (same origin). */
export const HERO_GOTO_EVENT = 'mn-tours-hero-goto';
