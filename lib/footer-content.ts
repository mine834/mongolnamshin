// Footer content model, shared by the public footer and the "Footer & Social Links" admin screen.
// Nothing new is stored here: every field maps onto records the site already reads.
//  - Localized text: CMS text records with a stable ID (data-mn-cms-key), one per language,
//    saved on route "/" and shared by every page (the newest record wins on all pages).
//  - Global contact details and social URLs: the existing site-settings JSON (SITE), shared by all languages.
import { LINK, type Lang } from './cms-shared';

export const FOOTER_SCOPE = 'site:settings'; // same draft as Website Settings, so both screens never overwrite each other

export const FOOTER_TEXT: Record<Lang, { nav: readonly string[]; desc: string; address: string; navLabel: string }> = {
  mn: { nav: ['Нүүр', 'Бидний тухай', 'Хөтөлбөр, үйлчилгээ', 'Мэдээ'], desc: 'Монгол Намшин ХХК нь аялал жуулчлал, бизнесийн хамтын ажиллагаа, экспорт–импортын зөвлөгөө, үл хөдлөх хөрөнгийн хөгжүүлэлтийн чиглэлээр үйл ажиллагаа явуулдаг.', address: 'Улаанбаатар, Монгол', navLabel: 'Footer холбоос' },
  en: { nav: ['Home', 'About', 'Programs & Services', 'News'], desc: 'Mongol Namshin LLC works in tourism, business cooperation, import–export consulting and real estate development.', address: 'Ulaanbaatar, Mongolia', navLabel: 'Footer navigation' },
  ko: { nav: ['홈', '회사 소개', '프로그램·사업', '소식'], desc: '몽골남신 유한회사는 관광, 비즈니스 협력, 수출입 컨설팅, 부동산 개발 분야에서 활동합니다.', address: '몽골 울란바토르', navLabel: '하단 탐색' },
};
export const FOOTER_NAV_HREFS = ['/', '/about', '/services', '/news'] as const;
export const FOOTER_BRAND = 'MONGOL NAMSHIN';
export const FOOTER_TAGLINE = 'Travel · Culture · Business · Connection';
export const FOOTER_KAKAO_LABEL = 'KakaoTalk';

/** Stable field IDs (the footer's data-mn-cms-key values). Changing an ID would orphan saved content. */
export const FOOTER_IDS = {
  brand: 'footer.brand',
  tagline: 'footer.tagline',
  description: 'shared.footer.intro',
  address: 'shared.contact.address',
  kakaoLabel: 'footer.kakao',
  nav: (i: number) => `footer.nav.${i}`,
  navHref: (i: number) => `${LINK}footer.nav.${i}`,
} as const;

/** Original (code) text of each localized field, used when nothing has been saved. */
export function footerDefault(lang: Lang, id: string): string {
  const t = FOOTER_TEXT[lang];
  if (id === FOOTER_IDS.brand) return FOOTER_BRAND;
  if (id === FOOTER_IDS.tagline) return FOOTER_TAGLINE;
  if (id === FOOTER_IDS.description) return t.desc;
  if (id === FOOTER_IDS.address) return t.address;
  if (id === FOOTER_IDS.kakaoLabel) return FOOTER_KAKAO_LABEL;
  const m = /^footer\.nav\.(\d)$/.exec(id);
  return m ? t.nav[Number(m[1])] ?? '' : '';
}

export { SOCIAL_HOST_HINT, validSocialUrl, type SocialKind } from './cms-shared';
