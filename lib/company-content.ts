// Company detail pages (/services/<slug>): content model, verified defaults and the sanitizer.
// One CMS record per company: route '/services', lang 'mn', kind 'text', source COMPANY + id, value = JSON.
// Facts come from the existing site and the company-profile history already published on it.
// Anything not confirmed there (capacity, hours, socials, some services) is empty or hidden until an admin fills it in.
import { isSafeHref, isSafeImage, validSocialUrl } from './cms-shared';

export type CLang = 'mn' | 'en' | 'ko';
export type Tri = Record<CLang, string>;
export const COMPANY = '__MN_COMPANY_V1__:';
export const COMPANY_ROUTE = '/services' as const;
export const COMPANY_IDS = ['ogct', 'balida', 'ezvisa', 'gmt'] as const;
export type CompanyId = (typeof COMPANY_IDS)[number];
export const isCompanyId = (v: unknown): v is CompanyId => typeof v === 'string' && (COMPANY_IDS as readonly string[]).includes(v);
export const COMPANY_SLUG: Record<CompanyId, string> = { ogct: 'ogct', balida: 'balida', ezvisa: 'ez-visa', gmt: 'good-morning-tour' };
export const companyPath = (id: CompanyId) => `/services/${COMPANY_SLUG[id]}`;

export const ICONS = ['people', 'dispatch', 'search', 'book', 'tools', 'briefcase', 'food', 'glass', 'calendar', 'doc', 'passport', 'translate', 'plane', 'map', 'school', 'culture', 'group', 'star', 'car', 'guide', 'hotel', 'chat', 'check'] as const;
export type IconName = (typeof ICONS)[number];

/** One card / timeline entry / photo / question. Unused fields stay empty. */
export type Item = { id: string; visible: boolean; title: Tri; text: Tri; image: string; date: string; doc: string; tag: Tri; icon: IconName | ''; active: boolean;
  /** Longer secondary text (visa cards: points to note). Optional in stored records. */
  note: Tri;
  /** Visa cards: extra explanation, ordered photos (shared by all languages) and whether the card's material is public. */
  extra: Tri; images: string[]; published: boolean };
export const MAX_ITEM_IMAGES = 12;
/** MN_VISA_ONE_TEXT_V1: a visa card has one free text. Older records split it in three (list, extra, points to note);
 *  those are read as one, in that order, and saved back into `text` on the next edit. */
export const visaText = (i: Item): Tri => {
  const join = (l: CLang) => [i.text[l], i.extra[l], i.note[l]].filter(x => x.trim()).join('\n\n');
  return { mn: join('mn'), en: join('en'), ko: join('ko') };
};
export const SECTION_IDS = ['about', 'venue', 'services', 'categories', 'tours', 'extras', 'process', 'timeline', 'gallery', 'faq', 'contact', 'visa', 'news'] as const;
export type SectionId = (typeof SECTION_IDS)[number];
/** Sections that hold an editable list of items. */
export const LIST_SECTIONS = ['about', 'services', 'categories', 'extras', 'process', 'timeline', 'gallery', 'faq', 'visa'] as const;
export type ListSection = (typeof LIST_SECTIONS)[number];
export type Section = { id: SectionId; visible: boolean; title: Tri; intro: Tri };
export type Venue = { capacity: string; privateCapacity: string; seating: Tri; hours: Tri; address: Tri; phone: string; reservation: string; mapUrl: string };
export type Social = { facebook: string; instagram: string; phone: string; email: string; inquiry: string };
export type Company = {
  name: string; logo: string; kicker: Tri; intro: Tri; heroImage: string; heroAlt: Tri;
  aboutText: Tri; aboutImage: string; notice: Tri; facts: Item[];
  sections: Section[]; items: Record<ListSection, Item[]>;
  venue: Venue; social: Social;
  /** Show the Mongol Namshin group phone, e-mail and Facebook (labelled as the group's) when the company has none of its own. */
  groupContact: boolean;
  /** Hero heading layout, same in every language. 0 = automatic. */
  hero: HeroStyle;
  /** Official-status line: under the name and as the first paragraph of the about text. Off until an admin has
   *  checked it against the official designation and switches it on. */
  status: Status;
  /** EZ-VISA: link to the official required-documents list, under the visa cards. Empty url = not shown. */
  visaLink: VisaLink;
};
export type Status = { on: boolean; text: Tri };
export type VisaLink = { url: string; label: Tri; text: Tri };
/** Pixels; 0 means the automatic size (logo sized to the name, name shrunk to fit beside it).
 *  offsetX is signed: negative moves the name left, positive right (older records only have 0…160). */
export type HeroStyle = { logoSize: number; titleSize: number; offsetX: number; gap: number };
export const HERO_AUTO: HeroStyle = { logoSize: 0, titleSize: 0, offsetX: 0, gap: 0 };
export const HERO_LIMITS: Record<keyof HeroStyle, [number, number]> = { logoSize: [24, 160], titleSize: [24, 72], offsetX: [-160, 160], gap: [8, 48] };
/** Info cards filled from the venue fields; they sit in the facts list so admins can retitle, hide and reorder them. */
export const VENUE_FACTS = ['venue-capacity', 'venue-hours', 'venue-location'] as const;
export type VenueFact = (typeof VENUE_FACTS)[number];
export const isVenueFact = (id: string): id is VenueFact => (VENUE_FACTS as readonly string[]).includes(id);

// ---------- builders ----------
/** Appends the venue info cards (capacity, hours, location) a facts list does not have yet, in their usual order. */
function withVenueFacts(facts: Item[]): Item[] {
  const have = new Set(facts.map(f => f.id));
  return [...facts, ...VENUE_FACTS.filter(id => !have.has(id)).map(id => item(id, { title: E }))];
}
type Base = Omit<Company, 'hero' | 'status' | 'visaLink'> & { status?: Status; visaLink?: VisaLink };
const finish = (c: Base): Company => ({ ...c, hero: HERO_AUTO, status: c.status || { on: false, text: E }, visaLink: c.visaLink || { url: '', label: E, text: E }, facts: withVenueFacts(c.facts) });
const t = (mn: string, en: string, ko: string): Tri => ({ mn, en, ko });
const E: Tri = t('', '', '');
const u = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
type ItemInit = Partial<Omit<Item, 'id'>> & { title: Tri };
const item = (id: string, init: ItemInit): Item => ({ id, visible: true, text: E, image: '', date: '', doc: '', tag: E, icon: '', active: false, note: E, extra: E, images: [], published: false, ...init });
const sec = (id: SectionId, title: Tri, intro: Tri = E, visible = true): Section => ({ id, visible, title, intro });
const NO_VENUE: Venue = { capacity: '', privateCapacity: '', seating: E, hours: E, address: E, phone: '', reservation: '', mapUrl: '' };
const NO_SOCIAL: Social = { facebook: '', instagram: '', phone: '', email: '', inquiry: '/contact' };
const emptyLists = (): Record<ListSection, Item[]> => ({ about: [], services: [], categories: [], extras: [], process: [], timeline: [], gallery: [], faq: [], visa: [] });

const T = {
  services: t('Үйлчилгээ', 'Our services', '서비스'),
  history: t('Түүх, үйл ажиллагаа', 'History & activities', '연혁 및 활동'),
  gallery: t('Зургийн цомог', 'Gallery', '갤러리'),
  contact: t('Холбоо барих', 'Contact', '문의하기'),
  pastNote: t('Компанийн танилцуулгад тэмдэглэгдсэн өнгөрсөн үйл ажиллагаа. Одоо үзүүлж буй үйлчилгээнээс ялгаатай.', 'Past activities recorded in the company profile — separate from the services offered today.', '회사 소개서에 기록된 과거 활동으로, 현재 제공 중인 서비스와는 구분됩니다.'),
  galleryIntro: t('Компанийн бодит зургууд.', 'Authentic company photos.', '회사의 실제 사진입니다.'),
};
const pastTag = t('Түүхэн үйл ажиллагаа', 'Past activity', '과거 활동');

// ---------- EZ-VISA checklists ----------
/** MN_VISA_CHECKLISTS_V1: material lists supplied by the company (2026-12-22). `[mn, en, ko]` lines, shown as bullets. */
type Line = readonly [string, string, string];
const VL = {
  form: ['Виз мэдүүлгийн анкет', 'Visa application form', '비자 신청서'],
  passport: ['Гадаад паспорт (эх хувь)', 'Passport (original)', '여권 (원본)'],
  photo: ['Цээж зураг 1 хувь (3.5 × 4.5 см)', '1 passport-style photo (3.5 × 4.5 cm)', '증명사진 1매 (3.5 × 4.5cm)'],
  krVisa: ['БНСУ-ын виз, штамп', 'Republic of Korea visa and stamps', '대한민국 비자 및 출입국 도장'],
  marriage: ['Гэрлэлтийн лавлагаа эсвэл гэрлэлт бүртгэлгүйн лавлагаа (E-Mongolia-аас гадаад хэлээр авах)', 'Marriage certificate or certificate of no marriage record (from E-Mongolia, in a foreign language)', '혼인관계 증명서 또는 혼인 기록 없음 증명서 (E-Mongolia에서 외국어로 발급)'],
  statement: ['Дансны сүүлийн 6 сарын хураангуй хуулга', 'Summary bank statement for the last 6 months', '최근 6개월 계좌 거래 요약 내역서'],
  fee: ['KVAC үйлчилгээний төлбөр болох 57,000₮ тушаасан баримт', 'Receipt for the KVAC service fee of 57,000₮', 'KVAC 서비스 수수료 57,000₮ 납부 영수증'],
} as const satisfies Record<string, Line>;
const VISA_ACCOUNT: Line = ['Төлбөрийн данс: ХХБ — MN 020004000 404202900', 'Payment account: TDB (Trade and Development Bank) — MN 020004000 404202900', '납부 계좌: TDB(무역개발은행) — MN 020004000 404202900'];
function checklist(lines: Line[], criteria?: Line, extra?: Line): Tri {
  const label = ['Шалгуур', 'Eligibility', '대상'], heading = ['Бүрдүүлэх материал:', 'Required documents:', '구비서류:'];
  const [mn, en, ko] = [0, 1, 2].map(k => [
    criteria && `${label[k]}: ${criteria[k]}`, [heading[k], ...lines.map(l => `• ${l[k]}`)].join('\n'), extra?.[k], VISA_ACCOUNT[k],
  ].filter(Boolean).join('\n\n'));
  return t(mn, en, ko);
}
const VISA_TEXT = {
  selfEmployed: checklist([VL.form, VL.passport, VL.photo,
    ['Түрээслэгч компанийн тодорхойлолт (14 хоногийн хүчинтэй байх)', 'Reference letter from the rental company (valid for 14 days)', '임대 회사 확인서 (14일간 유효)'],
    ['Түрээсийн гэрээ (хүчинтэй хугацаа дуусаагүй байх)', 'Rental agreement (not expired)', '임대차 계약서 (유효기간 이내)'],
    ['Сүүлийн 6 сарын түрээс төлсөн баримт', 'Rent payment receipts for the last 6 months', '최근 6개월 임대료 납부 영수증'],
    ['Гэрлэлтийн лавлагаа эсвэл гэрлэлт бүртгэлгүйн лавлагаа (E-Mongolia-аас англи хэлээр авах)', 'Marriage certificate or certificate of no marriage record (from E-Mongolia, in English)', '혼인관계 증명서 또는 혼인 기록 없음 증명서 (E-Mongolia에서 영문으로 발급)'],
    VL.statement, VL.fee]),
  salary: checklist([VL.form, VL.passport, VL.photo, VL.krVisa,
    ['Ажлын газрын тодорхойлолт (14 хоногийн хүчинтэй байх)', 'Employment certificate (valid for 14 days)', '재직증명서 (14일간 유효)'],
    ['Нийгмийн даатгалын шимтгэл төлөлтийн лавлагаа (E-Mongolia-аас авах)', 'Social insurance contribution statement (from E-Mongolia)', '사회보험료 납부 확인서 (E-Mongolia에서 발급)'],
    VL.marriage, VL.fee],
    ['Сүүлийн 6 сарын дундаж цалин 4,460,000₮-өөс дээш иргэн.', 'Citizens whose average salary over the last 6 months is above 4,460,000₮.', '최근 6개월 평균 급여가 4,460,000₮를 초과하는 국민.']),
  assets: checklist([VL.form, VL.passport, VL.photo, VL.krVisa,
    ['Үл хөдлөх хөрөнгийн лавлагаа', 'Real estate reference', '부동산 확인서'],
    ['Үл хөдлөх хөрөнгийн гэрчилгээ', 'Real estate ownership certificate', '부동산 소유 증명서'],
    ['Үл хөдлөх хөрөнгийн үнэлгээний тайлан (дэлгэрэнгүй зөвлөгөө авах)', 'Real estate valuation report (ask us for details)', '부동산 감정평가서 (자세한 내용은 상담)'],
    VL.marriage, VL.statement, VL.fee],
    ['500 сая төгрөгөөс дээш үнэ бүхий үл хөдлөх хөрөнгө, мөнгөн хадгаламжтай иргэн.', 'Citizens with real estate or savings worth more than 500 million ₮.', '5억 투그릭을 초과하는 부동산 또는 예금을 보유한 국민.']),
  oecd: checklist([VL.form, VL.passport, VL.photo,
    ['OECD-ийн гишүүн орны виз, штамп', 'Visa and stamps of an OECD member country', 'OECD 회원국 비자 및 출입국 도장'],
    VL.marriage, VL.statement, VL.fee],
    ['OECD-ийн гишүүн оронд зорчсон иргэн.', 'Citizens who have travelled to an OECD member country.', 'OECD 회원국 방문 이력이 있는 국민.'],
    ['Нэмэлт: Эрхэлж буй ажил, бизнестэй холбоотой материалаа бүрдүүлнэ.', 'Additional: include documents related to your job or business.', '추가: 직업 또는 사업 관련 서류를 함께 준비해 주세요.']),
};
/** A saved visa card that was never filled in (no text, not published) takes the supplied checklist and goes public.
 *  A card with any text of its own, or already published, is left exactly as the admin saved it.
 *  The draft poster pictures repeat the same list, so they are not shown; the files stay in the media library. */
const fillVisa = (list: Item[], defaults: Item[]) => list.map(i => {
  const d = defaults.find(x => x.id === i.id);
  const own = visaText(i);
  return d?.published && !i.published && !own.mn.trim() && !own.en.trim() && !own.ko.trim() ? { ...i, text: d.text, date: d.date, images: [], published: true } : i;
});

// ---------- verified defaults ----------
const ogct: Base = {
  name: 'OGCT LLC', logo: '',
  kicker: t('Монгол Намшин группийн охин компани', 'A Mongol Namshin Group subsidiary', '몽골남신 그룹 자회사'),
  intro: t('Ажиллах хүчний аутсорсинг, боловсон хүчний сонгон шалгаруулалт, хөгжүүлэлт болон бизнесийн холбогдох үйлчилгээ.', 'Workforce outsourcing, personnel recruitment and development, and related business services.', '인력 아웃소싱, 인재 채용·육성 및 관련 비즈니스 서비스.'),
  heroImage: u('1486406146926-c627a92ad1ab', 1800), heroAlt: t('Бизнесийн барилгууд', 'Business buildings', '비즈니스 빌딩'),
  aboutText: t(
    'OGCT ХХК нь компанийн танилцуулгын дагуу 2014 онд Монголд байгуулагдсан Монгол Намшин группийн охин компани юм. Ажиллах хүчний аутсорсинг, боловсон хүчний сонгон шалгаруулалт, хөгжүүлэлт, худалдаа болон бизнесийн холбогдох үйлчилгээг үзүүлдэг.',
    'According to the company profile, OGCT LLC was established in Mongolia in 2014 as a subsidiary of Mongol Namshin Group. It provides workforce outsourcing, personnel recruitment and development, trade and related business services.',
    '회사 소개서에 따르면 OGCT는 2014년 몽골 현지법인으로 설립된 몽골남신 그룹의 자회사입니다. 인력 아웃소싱, 인재 채용·육성, 무역 및 관련 비즈니스 서비스를 제공합니다.'),
  aboutImage: u('1672380135241-c024f7fbfa13', 1200), notice: E,
  facts: [
    item('founded', { title: t('Байгуулагдсан', 'Established', '설립'), text: t('2014', '2014', '2014년') }),
    item('type', { title: t('Төрөл', 'Type', '구분'), text: t('Охин компани', 'Subsidiary', '자회사') }),
    item('parent', { title: t('Толгой компани', 'Parent company', '모회사'), text: t('Монгол Намшин ХХК', 'Mongol Namshin LLC', '몽골남신 유한회사') }),
  ],
  sections: [
    sec('about', t('OGCT-ийн тухай', 'About OGCT', 'OGCT 소개')),
    sec('services', T.services, t('Одоо үзүүлж буй үйлчилгээ.', 'Services offered today.', '현재 제공 중인 서비스입니다.')),
    sec('timeline', T.history, T.pastNote),
    sec('gallery', t('Төсөл, зургийн цомог', 'Projects & gallery', '프로젝트 및 갤러리'), T.galleryIntro),
    sec('contact', T.contact),
    sec('venue', t('Мэдээлэл', 'Details', '정보'), E, false), sec('categories', t('Ангилал', 'Categories', '카테고리'), E, false), sec('tours', t('Аяллууд', 'Tours', '여행'), E, false),
    sec('extras', t('Нэмэлт үйлчилгээ', 'Additional services', '부가 서비스'), E, false), sec('process', t('Үйлчилгээний алхам', 'How it works', '진행 절차'), E, false), sec('faq', t('Түгээмэл асуулт', 'FAQ', '자주 묻는 질문'), E, false),
    sec('news', t('Мэдээ', 'News', '소식'), E, false), sec('visa', t('Визийн мэдээлэл', 'Visa information', '비자 안내'), E, false),
  ],
  items: {
    ...emptyLists(),
    about: [
      item('a1', { title: t('Ажиллах хүчний аутсорсинг', 'Workforce outsourcing', '인력 아웃소싱') }),
      item('a2', { title: t('Боловсон хүчний сонгон шалгаруулалт, хөгжүүлэлт', 'Personnel recruitment and development', '인재 채용 및 육성') }),
      item('a3', { title: t('Худалдаа, бизнесийн холбогдох үйлчилгээ', 'Trade and related business services', '무역 및 관련 비즈니스 서비스') }),
    ],
    services: [
      item('outsourcing', { icon: 'people', title: t('Ажиллах хүчний аутсорсинг', 'Workforce outsourcing', '인력 아웃소싱'), text: t('Байгууллагын хэрэгцээнд нийцсэн ажиллах хүчийг гэрээгээр хангах үйлчилгээ.', 'Contracted workforce supplied to match an organisation’s needs.', '기업의 수요에 맞춘 계약 인력 공급 서비스.') }),
      item('dispatch', { icon: 'dispatch', title: t('Боловсон хүчин томилон ажиллуулах', 'Personnel dispatch', '인력 파견'), text: t('Ажлын байранд шаардлагатай боловсон хүчнийг томилон ажиллуулах.', 'Dispatching staff to the workplaces that need them.', '필요한 현장에 인력을 파견합니다.') }),
      item('recruitment', { icon: 'search', title: t('Мэргэжлийн сонгон шалгаруулалт', 'Professional recruitment', '전문 인력 채용'), text: t('Мэргэжлийн боловсон хүчнийг хайх, сонгон шалгаруулах.', 'Finding and selecting qualified professionals.', '전문 인력의 발굴과 선발.') }),
      item('training', { icon: 'book', title: t('Хэл, техникийн сургалт', 'Language and technical training', '어학 및 기술 교육'), text: t('Ажилтнуудад зориулсан хэл болон техникийн сургалт.', 'Language and technical training for staff.', '인력을 위한 어학 및 기술 교육.') }),
      item('skills', { icon: 'tools', title: t('Ур чадвар хөгжүүлэх', 'Skills development', '역량 개발'), text: t('Ажилтны мэргэжлийн ур чадварыг дээшлүүлэх хөтөлбөр.', 'Programmes that build employees’ professional skills.', '직무 역량을 높이는 프로그램.') }),
      item('business', { icon: 'briefcase', title: t('Бизнесийн холбогдох үйлчилгээ', 'Business-related services', '비즈니스 관련 서비스'), text: t('Худалдаа болон бизнесийн холбогдох дэмжлэг үйлчилгээ.', 'Trade and related business support.', '무역 및 관련 비즈니스 지원.') }),
    ],
    timeline: [
      item('t2014', { date: '2014', tag: pastTag, title: t('OGCT ХХК байгуулагдсан', 'OGCT LLC established', 'OGCT 몽골 현지법인 설립'), text: t('Компанийн танилцуулгын дагуу OGCT Монголд хуулийн этгээдээр байгуулагдаж, аялал жуулчлал, хүний нөөцийн чиглэлээр үйл ажиллагаа явуулж эхэлсэн.', 'According to the company profile, OGCT was established as a local company in Mongolia and began tourism and workforce activities.', '회사 소개서에 따르면 OGCT는 몽골 현지법인으로 설립되어 관광·인력 사업을 시작했습니다.') }),
      item('t2015', { date: '2015–2018', tag: pastTag, title: t('Олон улсын нисэх буудлын бүтээн байгуулалт', 'International airport construction', '국제공항 건설사업'), text: t('Группийн танилцуулгад олон улсын нисэх буудлын барилгын төсөлд хамтрагч байгууллагаар сонгогдож, төсөл гүйцэтгэсэн тухай тэмдэглэгдсэн.', 'The group profile records selection as a partner company on an international airport construction project and carrying out project work.', '그룹 소개서에 국제공항 건설사업 협력업체로 선정되어 프로젝트를 수행한 이력이 기재되어 있습니다.') }),
    ],
  },
  venue: NO_VENUE, social: NO_SOCIAL, groupContact: true,
};

const balida: Base = {
  name: 'BALIDA Casual Pub', logo: '',
  kicker: t('OGCT-ийн хоол үйлчилгээ', 'OGCT food service', 'OGCT 외식 서비스'),
  intro: t('Хоол үйлдвэрлэл, нийтийн хоол, зочлох үйлчилгээ.', 'Food production, dining and hospitality.', '식음료 제조, 외식 및 접객 서비스.'),
  heroImage: u('1675419092955-3dfff1351e01', 1800), heroAlt: t('Пабын дотоод орчин', 'Pub interior', '펍 내부'),
  aboutText: t(
    'BALIDA Casual Pub нь Монгол Намшин группийн охин компани OGCT ХХК-ийн хоол үйлдвэрлэл, нийтийн хоол, зочлох үйлчилгээний чиглэл юм.',
    'BALIDA Casual Pub is the food production, dining and hospitality business of OGCT LLC, a Mongol Namshin Group subsidiary.',
    'BALIDA Casual Pub은 몽골남신 그룹의 자회사 OGCT의 식음료 제조·외식·접객 사업 부문입니다.'),
  aboutImage: '', notice: E,
  facts: [
    item('type', { title: t('Төрөл', 'Type', '구분'), text: t('Casual Pub', 'Casual Pub', '캐주얼 펍') }),
    item('operator', { title: t('Харьяалал', 'Operated by', '운영'), text: t('OGCT ХХК', 'OGCT LLC', 'OGCT') }),
  ],
  sections: [
    sec('about', t('BALIDA-гийн тухай', 'About BALIDA', 'BALIDA 소개')),
    sec('venue', t('Байршил, цагийн хуваарь', 'Venue information', '매장 정보')),
    sec('services', T.services),
    sec('news', t('Мэдээ, урамшуулал', 'News & offers', '소식 및 이벤트'), t('Шинэ хоол, урамшуулал, тусгай эвент, ажиллах цагийн мэдээлэл.', 'New dishes, promotions, special events and opening-hour updates.', '신메뉴, 프로모션, 특별 이벤트, 영업시간 안내.')),
    sec('gallery', T.gallery, t('Дотоод орчин, хоол, суудал, арга хэмжээ.', 'Interior, food, seating and events.', '인테리어, 음식, 좌석, 행사.')),
    sec('contact', t('Захиалга, холбоо барих', 'Reservations & contact', '예약 및 문의')),
    sec('categories', t('Ангилал', 'Categories', '카테고리'), E, false), sec('tours', t('Аяллууд', 'Tours', '여행'), E, false), sec('extras', t('Нэмэлт үйлчилгээ', 'Additional services', '부가 서비스'), E, false),
    sec('process', t('Үйлчилгээний алхам', 'How it works', '진행 절차'), E, false), sec('timeline', T.history, E, false), sec('faq', t('Түгээмэл асуулт', 'FAQ', '자주 묻는 질문'), E, false),
    sec('visa', t('Визийн мэдээлэл', 'Visa information', '비자 안내'), E, false),
  ],
  items: {
    ...emptyLists(),
    about: [
      item('a1', { title: t('Хоол үйлдвэрлэл', 'Food production', '식음료 제조') }),
      item('a2', { title: t('Нийтийн хоол', 'Dining', '외식') }),
      item('a3', { title: t('Зочлох үйлчилгээ', 'Hospitality', '접객 서비스') }),
      item('a4', { visible: false, title: t('Орчин, тохижилт (админ бөглөнө)', 'Atmosphere and facilities (to be added)', '분위기 및 시설 (추가 예정)') }),
    ],
    services: [
      item('dining', { icon: 'food', title: t('Нийтийн хоол', 'Dining', '외식'), text: t('Зочдод зориулсан хоол, ундааны үйлчилгээ.', 'Food and drinks for guests.', '방문객을 위한 식음료 서비스.') }),
      item('production', { icon: 'star', title: t('Хоол үйлдвэрлэл', 'Food production', '식음료 제조'), text: t('Хоол бэлтгэл, үйлдвэрлэл.', 'Food preparation and production.', '음식 조리 및 생산.') }),
      item('hospitality', { icon: 'glass', title: t('Зочлох үйлчилгээ', 'Hospitality', '접객 서비스'), text: t('Зочдыг хүлээн авах, үйлчлэх.', 'Welcoming and serving guests.', '손님 응대 및 서비스.') }),
      item('groups', { visible: false, icon: 'group', title: t('Бүлгийн захиалга', 'Group reservations', '단체 예약'), text: t('Баталгаажуулсны дараа харуулна.', 'Shown once confirmed.', '확인 후 표시됩니다.') }),
      item('events', { visible: false, icon: 'calendar', title: t('Арга хэмжээ, уулзалт', 'Events and gatherings', '행사 및 모임'), text: t('Баталгаажуулсны дараа харуулна.', 'Shown once confirmed.', '확인 후 표시됩니다.') }),
    ],
  },
  venue: { ...NO_VENUE, capacity: '50–60', hours: t('15:00–03:00', '15:00–03:00', '15:00–03:00'), mapUrl: 'https://maps.app.goo.gl/VLAy1yPFwi3j1w5g8?g_st=ic' },
  social: NO_SOCIAL, groupContact: true,
};

const ezvisa: Base = {
  name: 'EZ-VISA & TOUR', logo: '',
  kicker: t('Визийн үйлчилгээний нэгж', 'Visa service unit', '비자 서비스 부서'),
  intro: t('Визийн материалын зөвлөгөө, бичиг баримт бүрдүүлэлт, орчуулга болон аяллын зөвлөгөө.', 'Visa-document consultation, document preparation support, translation and travel consultation.', '비자 서류 상담, 서류 준비 지원, 번역 및 여행 상담.'),
  heroImage: u('1436491865332-7a61a109cc05', 1800), heroAlt: t('Нисэх онгоц', 'Aircraft in flight', '비행 중인 항공기'),
  aboutText: t(
    'EZ-VISA & TOUR нь Монгол Намшин группийн визийн үйлчилгээний нэгж юм. 2016 оноос бичиг баримтын орчуулга, визийн материалтай холбоотой үйлчилгээ болон нислэг, зочид буудлын захиалгын үйлчилгээг үзүүлж байна.',
    'EZ-VISA & TOUR is the visa service unit of Mongol Namshin Group. Since 2016 it has provided document translation, visa-document support and flight and hotel booking.',
    'EZ-VISA & TOUR는 몽골남신 그룹의 비자 서비스 부서입니다. 2016년부터 각종 서류 번역, 비자 신청 서류 지원, 항공권 및 호텔 예약 서비스를 제공하고 있습니다.'),
  aboutImage: u('1655722725332-9925c96dd627', 1200),
  notice: E,
  facts: [
    item('since', { title: t('Үйлчилгээ', 'Services since', '서비스 시작'), text: t('2016 оноос', '2016', '2016년부터') }),
    item('type', { title: t('Төрөл', 'Type', '구분'), text: t('Визийн үйлчилгээний нэгж', 'Visa service unit', '비자 서비스 부서') }),
  ],
  sections: [
    sec('about', t('EZ-VISA-гийн тухай', 'About EZ-VISA', 'EZ-VISA 소개')),
    sec('visa', t('Виз мэдүүлэхэд хэрэгтэй мэдээлэл', 'Visa application information', '비자 신청 안내'), t('Картыг дарж материалын жагсаалт, анхаарах зүйлсийг үзнэ үү. Шаардлага өөрчлөгдөж болох тул мэдүүлэхээс өмнө зөвлөхөөр баталгаажуулна уу.', 'Open a card for the document checklist and points to note. Requirements can change, so confirm with a consultant before applying.', '카드를 눌러 서류 목록과 유의사항을 확인하세요. 요건은 변경될 수 있으므로 신청 전 상담으로 확인해 주세요.')),
    sec('services', T.services),
    sec('process', t('Үйлчилгээний алхам', 'How it works', '진행 절차'), t('Мэдүүлгийг өргөдөл гаргагч өөрөө холбогдох байгууллагад өгнө.', 'Applicants submit their own application to the relevant authority.', '신청은 신청인이 해당 기관에 직접 제출합니다.')),
    sec('faq', t('Түгээмэл асуулт', 'Frequently asked questions', '자주 묻는 질문')),
    sec('news', t('Мэдэгдэл, заавар', 'Notices & guides', '공지 및 안내')),
    sec('timeline', T.history, T.pastNote),
    sec('contact', t('Зөвлөгөө авах', 'Get advice', '상담 문의')),
    sec('venue', t('Ажиллах цаг, байршил', 'Hours & location', '영업시간 및 위치')), sec('categories', t('Ангилал', 'Categories', '카테고리'), E, false), sec('tours', t('Аяллууд', 'Tours', '여행'), E, false),
    sec('extras', t('Нэмэлт үйлчилгээ', 'Additional services', '부가 서비스'), E, false), sec('gallery', T.gallery, E, false),
  ],
  items: {
    ...emptyLists(),
    // Checklists supplied by the company: MN_VISA_CHECKLISTS_V1 above.
    visa: [
      item('v-self-employed', { icon: 'briefcase', active: true, published: true, date: '2026-12-22', text: VISA_TEXT.selfEmployed, title: t('Хувиараа бизнес эрхлэгч, түрээслэгч', 'Self-employed and rental-income applicants', '개인사업자 및 임대사업자') }),
      item('v-oecd', { icon: 'plane', active: true, published: true, date: '2026-12-22', text: VISA_TEXT.oecd, title: t('OECD-ийн гишүүн орнуудад зорчсон иргэний олон удаагийн виз', 'Multiple-entry visa for travellers to OECD countries', 'OECD 회원국 방문 이력자 복수비자') }),
      item('v-assets', { icon: 'hotel', active: true, published: true, date: '2026-12-22', text: VISA_TEXT.assets, title: t('Үл хөдлөх хөрөнгө, хадгаламжийн нөхцөлтэй олон удаагийн виз', 'Multiple-entry visa based on real estate or savings', '부동산·예금 요건 복수비자') }),
      item('v-salary', { icon: 'doc', active: true, published: true, date: '2026-12-22', text: VISA_TEXT.salary, title: t('Цалингийн орлогын нөхцөлтэй олон удаагийн виз', 'Multiple-entry visa based on salary income', '급여 소득 요건 복수비자') }),
    ],
    about: [
      item('a1', { title: t('Визийн материалын зөвлөгөө', 'Visa-related consultation', '비자 관련 상담') }),
      item('a2', { title: t('Бичиг баримт бүрдүүлэхэд дэмжлэг', 'Document preparation support', '서류 준비 지원') }),
      item('a3', { title: t('Аяллын зөвлөгөө', 'Travel consultation', '여행 상담') }),
    ],
    services: [
      item('consult', { icon: 'passport', title: t('Визийн материалын зөвлөгөө', 'Visa documentation consultation', '비자 서류 상담'), text: t('Шаардлагатай материалын талаар зөвлөгөө өгнө.', 'Advice on the documents an application requires.', '신청에 필요한 서류를 안내합니다.') }),
      item('prepare', { icon: 'doc', title: t('Материал бүрдүүлэлт', 'Application material preparation', '신청 서류 준비'), text: t('Мэдүүлгийн материалыг бүрдүүлэхэд дэмжлэг үзүүлнэ.', 'Support in preparing application materials.', '신청 서류 준비를 지원합니다.') }),
      item('translate', { icon: 'translate', title: t('Бичиг баримтын орчуулга', 'Document translation', '서류 번역'), text: t('Визийн болон бусад бичиг баримтын орчуулга.', 'Translation of visa and other documents.', '비자 신청 서류 및 각종 번역.') }),
      item('booking', { icon: 'plane', title: t('Нислэг, буудлын захиалга', 'Flight and hotel booking', '항공권·호텔 예약'), text: t('Нислэг, зочид буудлын захиалга.', 'Flight and hotel reservations.', '항공권 및 호텔 예약.') }),
      item('planning', { visible: false, icon: 'map', title: t('Аяллын төлөвлөлт', 'Travel planning', '여행 계획'), text: t('Баталгаажуулсны дараа харуулна.', 'Shown once confirmed.', '확인 후 표시됩니다.') }),
    ],
    process: [
      item('p1', { icon: 'chat', title: t('Зөвлөгөө', 'Consultation', '상담'), text: t('Аяллын зорилго, визийн төрлөө бидэнд танилцуулна.', 'Tell us your travel purpose and visa type.', '여행 목적과 비자 종류를 알려 주세요.') }),
      item('p2', { icon: 'doc', title: t('Материалын жагсаалт', 'Document checklist', '서류 안내'), text: t('Холбогдох байгууллагын шаардлагын дагуу материалыг тодорхойлно.', 'We go through the documents the authority requires.', '해당 기관의 요구 서류를 안내합니다.') }),
      item('p3', { icon: 'translate', title: t('Бүрдүүлэлт, орчуулга', 'Preparation and translation', '준비 및 번역'), text: t('Материал бэлтгэх, орчуулахад дэмжлэг үзүүлнэ.', 'We support preparation and translation.', '서류 준비와 번역을 지원합니다.') }),
      item('p4', { icon: 'check', title: t('Мэдүүлэг өгөх', 'Submission', '신청'), text: t('Өргөдөл гаргагч мэдүүлгээ өгч, шийдвэрийг холбогдох байгууллага гаргана.', 'The applicant submits; the authority decides.', '신청인이 제출하며 결정은 해당 기관이 내립니다.') }),
    ],
    faq: [
      item('q1', { title: t('Та нар элчин сайдын яамны төлөөлөгч мөн үү?', 'Are you an embassy representative?', '대사관 대행기관인가요?'), text: t('Үгүй. EZ-VISA & TOUR нь элчин сайдын яам, засгийн газрын албан ёсны төлөөлөгч биш, бичиг баримтын зөвлөгөө, дэмжлэг үзүүлдэг.', 'No. EZ-VISA & TOUR is not an official embassy or government representative; we provide document advice and support.', '아닙니다. EZ-VISA & TOUR는 대사관이나 정부의 공식 대행기관이 아니며 서류 상담과 지원을 제공합니다.') }),
      item('q2', { title: t('Виз гарахыг баталгаажуулах уу?', 'Do you guarantee approval?', '비자 발급을 보장하나요?'), text: t('Үгүй. Визийн шийдвэрийг зөвхөн холбогдох элчин сайдын яам, консулын газар гаргана.', 'No. Only the relevant embassy or consulate decides on a visa.', '아닙니다. 비자 결정은 해당 대사관·영사관만 내립니다.') }),
      item('q3', { title: t('Үнэ, хугацааг хэрхэн мэдэх вэ?', 'How do I find out fees and timing?', '비용과 소요 기간은 어떻게 알 수 있나요?'), text: t('Хүсэлт тус бүрээр ялгаатай тул бидэнтэй холбогдож лавлана уу.', 'They differ by request, so please contact us.', '요청마다 다르므로 문의해 주세요.') }),
    ],
    timeline: [
      item('t2016a', { date: '2016', tag: pastTag, title: t('Орчуулга, визийн материал', 'Translation and visa documents', '비자 서류 및 번역'), text: t('Бичиг баримтын орчуулга, визийн материалтай холбоотой үйлчилгээг өргөжүүлсэн.', 'Expanded document translation and visa-document services.', '비자 신청 서류 및 각종 전문 번역 서비스를 제공했습니다.') }),
      item('t2016b', { date: '2016', tag: pastTag, title: t('Нислэг, буудлын захиалга', 'Flight and hotel booking', '항공권·호텔 예약'), text: t('Нислэг, зочид буудлын захиалгын үйлчилгээг хөгжүүлсэн.', 'Developed flight and hotel booking services.', '항공권 및 호텔 예약 서비스를 제공했습니다.') }),
    ],
  },
  venue: { ...NO_VENUE, hours: t('09:00–18:00', '09:00–18:00', '09:00–18:00'), mapUrl: 'https://maps.app.goo.gl/eXi9grLjCc34KJfZ6?g_st=ic' },
  social: NO_SOCIAL, groupContact: true,
  // Wording supplied by the company (Dec 2026). Off: the official KVAC list of authorised agencies checked on
  // 2026-12-18 did not name EZ-VISA / Mongol Namshin, so an admin switches it on only once it is confirmed.
  status: { on: false, text: t('БНСУ-аас Монгол Улсад суугаа Элчин сайдын яамнаас тогтоосон визийн мэдүүлэг хүлээн авах төлөөлөн гүйцэтгэх байгууллага', 'Visa application agency designated by the Embassy of the Republic of Korea in Mongolia', '주몽골 대한민국 대사관 지정 비자 신청 접수 대행기관') },
  visaLink: {
    url: 'https://www.visaforkorea.mn/mn/visa-categories-and-required-documents',
    label: t('Бүрдүүлэх материалын албан ёсны жагсаалт', 'Official list of required documents', '공식 구비서류 목록'),
    text: t('Визийн төрөл тус бүрээр бүрдүүлэх шаардлагатай материалын жагсаалт болон холбогдох мэдээллийг албан ёсны эх сурвалжаас харна уу.', 'For the documents each visa type requires and related information, please see the official source.', '비자 종류별 구비서류 목록과 관련 정보는 공식 안내에서 확인해 주세요.'),
  },
};

const gmt: Base = {
  name: 'Good Morning Tour', logo: '',
  kicker: t('Аяллын брэнд', 'Tourism brand', '관광 브랜드'),
  intro: t('Монгол, Солонгосыг холбосон аялал жуулчлал, боловсролын танилцах аяллын хөтөлбөрүүд.', 'Travel and educational programmes connecting Mongolia and Korea.', '몽골과 한국을 잇는 관광 및 교육 탐방 프로그램.'),
  heroImage: u('1575415868394-e3b78f3e9b3f', 1800), heroAlt: t('Хээр талын гэр бааз', 'Ger camp on the steppe', '초원의 게르 캠프'),
  // Company-supplied description (Dec 2026); paragraphs are separated by a blank line.
  aboutText: t(
    'Good Morning Tour нь Монгол Намшин группийн аялал жуулчлалын брэнд бөгөөд Монгол, Солонгосын хооронд аялал жуулчлал, боловсрол, соёлын солилцоог дэмжих чиглэлээр үйл ажиллагаа явуулдаг.\n\nТус компани нь байгууллага, хамт олон болон хувь хүмүүст зориулсан групп аялал, танилцах аялал, боловсролын аялал, соёлын хөтөлбөрүүдийг зохион байгуулдаг.',
    'Good Morning Tour is the tourism brand of Mongol Namshin Group, working to support tourism, educational and cultural exchange between Mongolia and Korea.\n\nThe company organises group tours, study visits, educational trips and cultural programmes for organisations, teams and individuals.',
    'Good Morning Tour는 몽골남신 그룹의 관광 브랜드로, 몽골과 한국 간 관광·교육·문화 교류를 지원하는 활동을 하고 있습니다.\n\n기관, 단체 및 개인을 위한 단체 여행, 탐방 여행, 교육 여행, 문화 프로그램을 운영합니다.'),
  aboutImage: '', notice: E,
  facts: [
    item('type', { title: t('Төрөл', 'Type', '구분'), text: t('Аяллын брэнд', 'Tourism brand', '관광 브랜드') }),
    item('focus', { title: t('Чиглэл', 'Focus', '분야'), text: t('Монгол – Солонгос', 'Mongolia – Korea', '몽골 – 한국') }),
  ],
  sections: [
    sec('about', t('Good Morning Tour-ийн тухай', 'About Good Morning Tour', 'Good Morning Tour 소개')),
    sec('categories', t('Аяллын төрлүүд', 'Tour categories', '여행 카테고리')),
    sec('tours', t('Бүртгэл явагдаж буй аяллууд', 'Current tours', '모집 중인 여행'), t('Аяллын хөтөлбөрийн мэдээллээс автоматаар харуулна.', 'Shown automatically from the tour programme list.', '여행 프로그램 목록에서 자동으로 표시됩니다.')),
    sec('news', t('Аяллын мэдээ, зөвлөгөө', 'Travel news & tips', '여행 소식 및 팁'), t('Аялалд бэлтгэх зөвлөгөө, шинэ аяллын зар, их сургуулийн танилцах хөтөлбөр.', 'Trip preparation, new tours and university visit programmes.', '여행 준비, 새 여행 안내, 대학 탐방 프로그램.')),
    sec('extras', t('Нэмэлт үйлчилгээ', 'Additional services', '부가 서비스')),
    sec('timeline', t('Өмнөх үйл ажиллагаа', 'Previous activities', '주요 활동'), T.pastNote),
    sec('gallery', t('Аяллын зургууд', 'Travel gallery', '여행 갤러리'), T.galleryIntro),
    sec('contact', T.contact),
    sec('venue', t('Мэдээлэл', 'Details', '정보'), E, false), sec('services', T.services, E, false), sec('process', t('Үйлчилгээний алхам', 'How it works', '진행 절차'), E, false), sec('faq', t('Түгээмэл асуулт', 'FAQ', '자주 묻는 질문'), E, false),
    sec('visa', t('Визийн мэдээлэл', 'Visa information', '비자 안내'), E, false),
  ],
  items: {
    ...emptyLists(),
    about: [
      item('g-group', { title: t('Групп аяллын зохион байгуулалт', 'Group tour organisation', '단체 여행 운영') }),
      item('g-mnkr', { title: t('Монгол–Солонгосын аялал', 'Mongolia–Korea travel', '몽골–한국 여행') }),
      item('g-campus', { title: t('Их сургуулийн танилцах аялал', 'University visit tours', '대학 탐방 여행') }),
      item('g-edu', { title: t('Боловсрол, соёлын хөтөлбөр', 'Educational and cultural programmes', '교육·문화 프로그램') }),
      item('g-corp', { title: t('Байгууллагын захиалгат аялал', 'Custom tours for organisations', '기관 맞춤형 여행') }),
    ],
    categories: [
      item('mongolia', { icon: 'map', title: t('Монголын аялал', 'Mongolia travel', '몽골 여행'), text: t('Дотоодын аялал.', 'Domestic travel in Mongolia.', '몽골 국내 여행.') }),
      item('korea-edu', { icon: 'school', active: true, title: t('Солонгос дахь боловсролын аялал', 'Korea educational tours', '한국 교육 탐방'), text: t('Сурагчдад зориулсан танилцах аялал.', 'Educational visits for students.', '학생 대상 교육 탐방.') }),
      item('campus', { icon: 'book', active: true, title: t('Их сургуулийн кампусын аялал', 'University campus tours', '대학 캠퍼스 탐방'), text: t('Их сургуулиудын орчинтой танилцах.', 'Visiting university campuses.', '대학 캠퍼스 방문.') }),
      item('culture', { icon: 'culture', title: t('Соёлын аялал', 'Cultural tours', '문화 탐방'), text: t('Соёлтой танилцах аялал.', 'Cultural visits.', '문화 체험 여행.') }),
      item('group', { icon: 'group', title: t('Групп хөтөлбөр', 'Group programmes', '단체 프로그램'), text: t('Байгууллага, бүлгийн аялал.', 'Programmes for organisations and groups.', '기관·단체 여행.') }),
      item('custom', { icon: 'star', title: t('Захиалгат аялал', 'Custom / private tours', '맞춤형 여행'), text: t('Хэрэгцээнд тань нийцүүлсэн хөтөлбөр.', 'Itineraries tailored to your needs.', '요청에 맞춘 일정.') }),
    ],
    extras: [
      item('custom', { icon: 'star', title: t('Захиалгат аяллын зохион байгуулалт', 'Private and custom arrangements', '맞춤형 여행 준비'), text: t('Байгууллагын хэрэгцээнд нийцсэн хөтөлбөр.', 'Itineraries tailored for organisations.', '기관 맞춤형 일정.') }),
      item('flights', { icon: 'hotel', title: t('Нислэг, буудлын захиалга', 'Flight and accommodation', '항공권·숙소 예약'), text: t('Нислэг, зочид буудлын захиалгад туслах.', 'Help with flights and hotels.', '항공권 및 호텔 예약 지원.') }),
      item('guide', { visible: false, icon: 'guide', title: t('Мэргэжлийн хөтөч', 'Professional tour guides', '전문 가이드'), text: t('Баталгаажуулсны дараа харуулна.', 'Shown once confirmed.', '확인 후 표시됩니다.') }),
      item('vehicle', { visible: false, icon: 'car', title: t('Тээврийн хэрэгсэл түрээс', 'Vehicle rental', '차량 대여'), text: t('Баталгаажуулсны дараа харуулна.', 'Shown once confirmed.', '확인 후 표시됩니다.') }),
      item('events', { visible: false, icon: 'calendar', title: t('Арга хэмжээний зохион байгуулалт', 'Event logistics', '행사 운영 지원'), text: t('Баталгаажуулсны дараа харуулна.', 'Shown once confirmed.', '확인 후 표시됩니다.') }),
    ],
    timeline: [
      item('t2012', { date: '2012', tag: pastTag, title: t('Монгол дахь аяллын үйл ажиллагаа', 'Travel activity in Mongolia', '몽골 국내 관광 사업'), text: t('Монгол дахь аяллын чиглэлийн үйл ажиллагааг өргөжүүлсэн тухай компанийн танилцуулгад дурдсан.', 'The company profile notes the expansion of travel activity in Mongolia.', '회사 소개서에 몽골 국내 관광 관련 사업 확대가 기재되어 있습니다.') }),
      item('t2023', { date: '2023', tag: pastTag, title: t('Бизнес төлөөлөгчид, Сөүл хотын аялал', 'Business delegation and Seoul city tour', '비즈니스 바이어 및 서울 시내관광'), text: t('Бизнес уулзалт, худалдааны төлөөлөгчид болон Сөүл хотын аяллын хөтөлбөрт дэмжлэг үзүүлсэн.', 'Supported business meetings, a trade delegation and a Seoul city tour programme.', '비즈니스 바이어 섭외 및 서울 시내관광 프로그램을 연계했습니다.') }),
      item('t2024', { date: '2024', tag: pastTag, title: t('Эмнэлгийн аяллын танилцуулга', 'Medical tourism promotion', '의료관광 홍보 설명회'), text: t('Эмнэлгийн аяллын сурталчилгааны танилцуулга, олон улсын бизнес форумд хамтран ажилласан.', 'Cooperated on a medical tourism briefing and an international business forum.', '의료관광 홍보 설명회 및 국제 비즈니스 포럼에 협력했습니다.') }),
    ],
  },
  venue: NO_VENUE, social: NO_SOCIAL, groupContact: true,
  // Company-supplied wording (Dec 2026); off until the official designation is confirmed by an admin.
  status: { on: false, text: t('БНСУ-аас Монгол Улсад суугаа Элчин сайдын яамнаас томилсон аялал жуулчлалын компани', 'Travel company designated by the Embassy of the Republic of Korea in Mongolia', '주몽골 대한민국 대사관 지정 여행사') },
};

export const COMPANY_DEFAULTS: Record<CompanyId, Company> = { ogct: finish(ogct), balida: finish(balida), ezvisa: finish(ezvisa), gmt: finish(gmt) };

// Parent company, shown in the Business Areas overview in the same layout as the four companies above.
// Not a CMS company record (Admin → Компаниуд lists only the four companies): every text below is existing site
// wording — the former /services overview, /about and the director's message — so the Pages editor's
// text editing on /services applies to it. No new facts.
const GROUP_BASE: Base = {
  name: 'Монгол Намшин ХХК', logo: '',
  kicker: t('Толгой компани · 2005 оноос', 'Parent company · Since 2005', '모회사 · 2005년부터'),
  intro: t('Монгол–Солонгосын аялал, бизнес, үйлчилгээний хамтын ажиллагаа.', 'Connecting Mongolia and Korea through travel, business and services.', '관광과 비즈니스, 서비스를 통해 몽골과 한국을 연결합니다.'),
  heroImage: u('1579445505461-acecf2596190', 1800), heroAlt: t('Орчин үеийн оффисын барилга', 'Modern office building', '현대식 오피스 빌딩'),
  aboutText: t(
    '2005 оноос аялал жуулчлал, Монгол–Солонгосын хамтын ажиллагаа, экспорт–импортын зөвлөгөө, үл хөдлөх хөрөнгийн хөгжүүлэлтийн чиглэлээр ажиллаж буй үндсэн компани.',
    'Established in 2005, our parent company works in tourism, Mongolia–Korea cooperation, import–export consulting and real estate development.',
    '2005년부터 관광, 한·몽 협력, 수출입 컨설팅 및 부동산 개발 분야에서 활동해 온 모회사입니다.'),
  aboutImage: '', notice: E,
  facts: [
    item('founded', { title: t('Байгуулагдсан', 'Established', '설립'), text: t('2005', '2005', '2005년') }),
    item('type', { title: t('Төрөл', 'Type', '구분'), text: t('Толгой компани', 'Parent company', '모회사') }),
  ],
  sections: [
    sec('about', t('Монгол Намшины тухай', 'About Mongol Namshin', '몽골남신 소개')),
    sec('services', t('Бидний гол чадавх', 'Our Core Competencies', '핵심 역량')),
    sec('extras', t('Үйл ажиллагааны чиглэлүүд', 'Business areas', '사업 분야')),
    sec('contact', T.contact),
  ],
  items: {
    ...emptyLists(),
    about: [
      item('a1', { title: t('Хамтын ажиллагаа', 'Cooperation', '협력') }),
      item('a2', { title: t('Бизнесийн зөвлөгөө', 'Business consulting', '사업 컨설팅') }),
      item('a3', { title: t('Төслийн хөгжүүлэлт', 'Project development', '프로젝트 개발') }),
    ],
    services: [
      item('pro', { icon: 'briefcase', title: t('Мэргэжлийн бизнесийн үйлчилгээ', 'Professional business services', '전문 비즈니스 서비스'),
        text: t('Монгол, БНСУ-ын хооронд бизнес, үйлчилгээг дэмжинэ.', 'Supporting business and services between Mongolia and Korea.', '몽골과 대한민국 사이의 비즈니스와 서비스를 지원합니다.') }),
      item('hr', { icon: 'people', title: t('Хүний нөөцийн хөгжил', 'Human resource development', '인적자원 개발'),
        text: t('Өндөр ур чадвартай хүний нөөцийг хөгжүүлж, удирдан зохион байгуулна.', 'Developing and managing highly skilled human resources.', '수준 높은 인적자원을 개발하고 관리합니다.') }),
      item('net', { icon: 'map', title: t('Олон улсын түншлэлийн сүлжээ', 'Global partnership network', '글로벌 파트너십 네트워크'),
        text: t('Солонгос, Монгол, цаашлаад дэлхийн бизнесийн сүлжээг бий болгоно.', 'Building a business network between Korea and Mongolia and across the world.', '한국과 몽골, 나아가 세계 속의 비즈니스 네트워크를 구축합니다.') }),
    ],
    extras: [
      item('tour', { icon: 'plane', title: t('Аялал жуулчлал', 'Tourism', '관광') }),
      item('visa', { icon: 'passport', title: t('Визийн үйлчилгээ', 'Visa services', '비자 서비스') }),
      item('trade', { icon: 'dispatch', title: t('Экспорт–импортын зөвлөгөө', 'Import–export consulting', '수출입 컨설팅') }),
      item('estate', { icon: 'hotel', title: t('Үл хөдлөх хөрөнгийн хөгжүүлэлт', 'Real estate development', '부동산 개발') }),
    ],
  },
  venue: NO_VENUE, social: NO_SOCIAL, groupContact: true,
};
export const GROUP_COMPANY: Company = finish(GROUP_BASE);

// ---------- sanitizer (server validation and every read) ----------
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : {});
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[<>]/g, '').slice(0, max).trim() : '');
const tri = (v: unknown, max: number, fb: Tri = E): Tri => { const o = obj(v); return v === undefined ? fb : { mn: str(o.mn, max), en: str(o.en, max), ko: str(o.ko, max) }; };
const img = (v: unknown) => (isSafeImage(v) ? v : '');
const href = (v: unknown) => (typeof v === 'string' && isSafeHref(v.trim()) ? v.trim() : '');
const ID_RE = /^[\w-]{1,40}$/;
const MAX_ITEMS = 40;

/** The EZ-VISA disclaimer banner was removed from the site (Dec 2026); a record saved before keeps the text but it is not shown. */
const retiredNotice = (v: unknown) => { const m = obj(v).mn; return typeof m === 'string' && m.trim().startsWith('EZ-VISA & TOUR нь элчин сайдын яам'); };

function sanitizeHero(v: unknown): HeroStyle {
  const o = obj(v), out = { ...HERO_AUTO };
  for (const k of Object.keys(HERO_LIMITS) as (keyof HeroStyle)[]) {
    const n = Math.round(Number(o[k])), [lo, hi] = HERO_LIMITS[k];
    // Sizes: 0 = automatic. The offset is signed (0 = original place).
    out[k] = Number.isFinite(n) && (k === 'offsetX' ? n !== 0 : n > 0) ? Math.min(hi, Math.max(lo, n)) : 0;
  }
  return out;
}
const sanitizeStatus = (v: unknown, d: Status): Status => (v === undefined ? d : { on: obj(v).on === true, text: tri(obj(v).text, 300, d.text) });
/** https:// links only (an official page in a new tab). */
const httpsUrl = (v: unknown) => { const s = str(v, 500); return /^https:\/\/[^\s<>"']+$/.test(s) && isSafeHref(s) ? s : ''; };
const sanitizeVisaLink = (v: unknown, d: VisaLink): VisaLink => {
  if (v === undefined) return d;
  const o = obj(v);
  return { url: httpsUrl(o.url), label: tri(o.label, 120, d.label), text: tri(o.text, 500, d.text) };
};

function sanitizeItem(v: unknown, i: number, seen: Set<string>): Item {
  const o = obj(v);
  let id = typeof o.id === 'string' && ID_RE.test(o.id) ? o.id : `item-${i + 1}`;
  while (seen.has(id)) id = `${id}-x`;
  seen.add(id);
  return {
    id, visible: o.visible !== false, title: tri(o.title, 200), text: tri(o.text, 6000), image: img(o.image),
    date: str(o.date, 40), doc: href(o.doc), tag: tri(o.tag, 200),
    icon: (ICONS as readonly string[]).includes(o.icon as string) ? o.icon as IconName : '', active: o.active === true, note: tri(o.note, 2000),
    extra: tri(o.extra, 2000), images: Array.isArray(o.images) ? o.images.filter(isSafeImage).slice(0, MAX_ITEM_IMAGES) : [], published: o.published === true,
  };
}
const items = (v: unknown, fb: Item[]): Item[] => { if (!Array.isArray(v)) return fb; const seen = new Set<string>(); return v.slice(0, MAX_ITEMS).map((x, i) => sanitizeItem(x, i, seen)); };

export function sanitizeCompany(id: CompanyId, input: unknown): Company {
  const d = COMPANY_DEFAULTS[id];
  const o = obj(input);
  // Section order and visibility: known ids only, each once.
  const seen = new Set<SectionId>();
  const sections: Section[] = [];
  for (const s of Array.isArray(o.sections) ? o.sections : d.sections) {
    const so = obj(s);
    const sid = so.id as SectionId;
    if (!(SECTION_IDS as readonly string[]).includes(sid) || seen.has(sid)) continue;
    const def = d.sections.find(x => x.id === sid);
    if (!def) continue; // a section this company does not have
    seen.add(sid);
    sections.push({ id: sid, visible: so.visible !== false, title: tri(so.title, 120, def.title), intro: tri(so.intro, 500, def.intro) });
  }
  // A saved record lists every section it knew, so a missing one was added to the site later (e.g. 'news', 'visa'):
  // it gets its default visibility and default place (after the nearest earlier default section).
  d.sections.forEach((def, k) => {
    if (seen.has(def.id)) return;
    let at = 0;
    for (let j = k - 1; j >= 0; j--) { const p = sections.findIndex(x => x.id === d.sections[j].id); if (p >= 0) { at = p + 1; break; } }
    sections.splice(at, 0, { ...def });
    seen.add(def.id);
  });
  const io = obj(o.items);
  const lists = emptyLists();
  for (const k of LIST_SECTIONS) lists[k] = items(io[k], d.items[k]);
  lists.visa = fillVisa(lists.visa, d.items.visa);
  const v = obj(o.venue), so = obj(o.social);
  const num = (x: unknown) => { const s = str(x, 12); return /^\d{1,6}$/.test(s) ? s : ''; };
  const phone = (x: unknown) => { const s = str(x, 40); return /^\+?[\d\s()-]{5,30}$/.test(s) ? s : ''; };
  const social = (k: 'facebook' | 'instagram') => { const s = str(so[k], 300); return s && isSafeHref(s) && validSocialUrl(k, s) ? s : ''; };
  const email = str(so.email, 120);
  return {
    name: str(o.name, 80) || d.name, logo: img(o.logo), kicker: tri(o.kicker, 120, d.kicker), intro: tri(o.intro, 600, d.intro),
    heroImage: o.heroImage === undefined ? d.heroImage : img(o.heroImage), heroAlt: tri(o.heroAlt, 160, d.heroAlt),
    aboutText: tri(o.aboutText, 3000, d.aboutText), aboutImage: o.aboutImage === undefined ? d.aboutImage : img(o.aboutImage),
    notice: retiredNotice(o.notice) ? E : tri(o.notice, 600, d.notice), facts: withVenueFacts(items(o.facts, d.facts)),
    sections, items: lists,
    venue: { capacity: normalizeCapacity(str(v.capacity, 20)), privateCapacity: num(v.privateCapacity), seating: tri(v.seating, 300), hours: tri(v.hours, 300), address: tri(v.address, 300), phone: phone(v.phone), reservation: str(v.reservation, 200), mapUrl: validMapUrl(str(v.mapUrl, 300)) ? str(v.mapUrl, 300) : '' },
    social: { facebook: social('facebook'), instagram: social('instagram'), phone: phone(so.phone), email: /^[^@\s<>"']+@[^@\s<>"']+\.[a-z]{2,}$/i.test(email) ? email : '', inquiry: so.inquiry === undefined ? '/contact' : href(so.inquiry) },
    groupContact: o.groupContact === undefined ? d.groupContact : o.groupContact === true,
    hero: sanitizeHero(o.hero),
    status: sanitizeStatus(o.status, d.status), visaLink: sanitizeVisaLink(o.visaLink, d.visaLink),
  };
}

/** “50”, “50-60”, “50 – 60” → “50”, “50–60”; anything else → ''. */
export function normalizeCapacity(s: string): string {
  const m = /^(\d{1,6})(?:\s*[–—-]\s*(\d{1,6}))?$/.exec(s.trim());
  return m ? (m[2] ? `${m[1]}–${m[2]}` : m[1]) : '';
}
/** Google Maps links only (maps.app.goo.gl, goo.gl/maps, google.com/maps, maps.google.com), https. */
export function validMapUrl(s: string): boolean {
  let u: URL;
  try { u = new URL(s); } catch { return false; }
  if (u.protocol !== 'https:' || u.username || u.password) return false;
  const h = u.hostname.toLowerCase();
  return h === 'maps.app.goo.gl' || h === 'maps.google.com' || (h === 'goo.gl' && u.pathname.startsWith('/maps'))
    || ((h === 'google.com' || h === 'www.google.com') && u.pathname.startsWith('/maps'));
}

/** Parse a stored record; falls back to the defaults when missing or unreadable. */
export function readCompany(id: CompanyId, raw: string | undefined | null): Company {
  if (!raw) return COMPANY_DEFAULTS[id];
  try { return sanitizeCompany(id, JSON.parse(raw)); } catch { return COMPANY_DEFAULTS[id]; }
}

/** The parent company (Business Areas → MONGOL NAMSHIN LLC) keeps only its hero heading settings in the CMS. */
export const GROUP_HERO = 'group';
export function readGroupHero(raw: string | undefined | null): HeroStyle {
  if (!raw) return HERO_AUTO;
  try { return sanitizeHero(obj(JSON.parse(raw)).hero); } catch { return HERO_AUTO; }
}

/** Server-side check for validateChange: returns the cleaned JSON or null. */
export function sanitizeCompanyValue(source: string, value: string): string | null {
  const id = source.slice(COMPANY.length);
  if (id === GROUP_HERO) { try { return JSON.stringify({ hero: readGroupHero(value) }); } catch { return null; } }
  if (!isCompanyId(id)) return null;
  try { return JSON.stringify(sanitizeCompany(id, JSON.parse(value))); } catch { return null; }
}

/** First calendar date in a tour's free-text date ("2026/12/28–01/04", "2027.01.04–08"), or null. */
export function tourStartDate(date: string): Date | null {
  const m = /(20\d{2})[./-](\d{1,2})[./-](\d{1,2})/.exec(date || '');
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}
