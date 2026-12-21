// Homepage (corporate layout) default content. Every value has a stable CMS ID on route "/";
// records in the CMS override these per language. Company facts follow the existing site
// (/services, /history): OGCT LLC is the subsidiary; Balida Casual Pub is OGCT's food service;
// EZ-VISA & TOUR is a visa service unit; Good Morning Tour is a tourism brand.
// Photos: Unsplash licence (free, not Unsplash+). No company logos are bundled: logo slots stay
// empty (brand name shown as text) until an official logo is added in the CMS.

export type L3 = { mn: string; en: string; ko: string };
const u = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const HOME_HERO = {
  // Left: Sükhbaatar statue, Sükhbaatar Square, Ulaanbaatar. Right: N Seoul Tower on Namsan, Seoul.
  left: u('1695556811731-90e533fb4e66', 1800),
  right: u('1685761341534-b155d516eb80', 1800),
  leftAlt: { mn: 'Сүхбаатарын талбай, Улаанбаатар', en: 'Sükhbaatar Square, Ulaanbaatar', ko: '울란바토르 수흐바타르 광장' },
  rightAlt: { mn: 'Намсан цамхаг, Сөүл', en: 'N Seoul Tower, Seoul', ko: '서울 남산타워' },
  title: {
    mn: 'Монгол, Солонгосыг бизнес, аялал жуулчлалаар холбох нь',
    en: 'Connecting Mongolia and Korea through Business & Tourism',
    ko: '비즈니스와 관광으로 몽골과 한국을 연결합니다',
  } as L3,
  // MN_HOME_HERO_CINEMA_V1: eyebrow, intro and two buttons. The intro is the existing /about wording (HOME_ABOUT.text).
  eyebrow: { mn: 'MONGOL NAMSHIN GROUP', en: 'MONGOL NAMSHIN GROUP', ko: 'MONGOL NAMSHIN GROUP' } as L3,
  primary: { mn: 'Бидний үйлчилгээ', en: 'Our services', ko: '서비스 안내' } as L3,
  primaryHref: '/services',
  secondary: { mn: 'Холбоо барих', en: 'Contact us', ko: '문의하기' } as L3,
  secondaryHref: '/contact',
};

/** A background video URL the hero can play: https, an .mp4 or .webm file. */
export function isHeroVideo(v: string): boolean {
  return /^https:\/\/[\w.-]+\/[^\s"'<>`()]*\.(?:mp4|webm)(?:\?[^\s"'<>`()]*)?$/i.test(v);
}

export const HOME_COMPANIES_HEAD = {
  title: { mn: 'Группийн компаниуд', en: 'Our Group Companies', ko: '계열사 소개' } as L3,
  subtitle: {
    mn: 'Монгол Намшин групп нь дараах компаниудыг нэгтгэн үйл ажиллагаа явуулж байна.',
    en: 'Mongol Namshin Group operates through the following companies and brands.',
    ko: '몽골남신 그룹은 다음 회사와 브랜드를 통해 사업을 운영합니다.',
  } as L3,
  details: { mn: 'Дэлгэрэнгүй', en: 'Details', ko: '자세히 보기' } as L3,
};

export type HomeCompany = { id: string; name: string; type: L3; desc: L3; image: string; imageAlt: L3; href: string };
export const HOME_COMPANIES: HomeCompany[] = [
  {
    id: 'ogct', name: 'OGCT LLC',
    type: { mn: 'Охин компани', en: 'Subsidiary', ko: '자회사' },
    desc: { mn: 'Ажиллах хүчний аутсорсинг, худалдаа болон холбогдох бизнесийн үйлчилгээ.', en: 'Workforce outsourcing, trade and related business services.', ko: '인력 아웃소싱, 무역 및 관련 비즈니스 서비스.' },
    image: u('1672380135241-c024f7fbfa13', 800), imageAlt: { mn: 'Бизнесийн уулзалт', en: 'Business meeting', ko: '비즈니스 미팅' },
    href: '/services/ogct',
  },
  {
    id: 'balida', name: 'BALIDA',
    type: { mn: 'OGCT-ийн хоол үйлчилгээ', en: 'OGCT food service', ko: 'OGCT 외식 사업' },
    desc: { mn: 'Хоол үйлдвэрлэл, нийтийн хоол, зочлох үйлчилгээний чиглэл.', en: 'Food production, dining and hospitality operations.', ko: '식음료 제조, 외식 및 접객 서비스.' },
    image: u('1675419092955-3dfff1351e01', 800), imageAlt: { mn: 'Пабын дотоод орчин', en: 'Pub interior', ko: '펍 내부' },
    href: '/services/balida',
  },
  {
    id: 'ezvisa', name: 'EZ-VISA & TOUR',
    type: { mn: 'Визийн үйлчилгээний нэгж', en: 'Visa service unit', ko: '비자 서비스 부서' },
    desc: { mn: 'Визийн материалтай холбоотой зөвлөгөө, үйлчилгээ хариуцсан нэгж. Элчин сайдын яамны албан ёсны төлөөлөгч гэж ойлгож болохгүй.', en: 'Visa documentation advice and related services; not an official embassy representative.', ko: '비자 서류 상담 및 관련 서비스. 대사관 공식 대리기관이라는 의미는 아닙니다.' },
    image: u('1655722725332-9925c96dd627', 800), imageAlt: { mn: 'Паспорт ба виз', en: 'Passport and visas', ko: '여권과 비자' },
    href: '/services/ez-visa',
  },
  {
    id: 'gmt', name: 'Good Morning Tour',
    type: { mn: 'Аяллын брэнд', en: 'Tourism brand', ko: '관광 브랜드' },
    desc: { mn: 'Аялал жуулчлалын хөтөлбөр, аяллын үйлчилгээг хариуцсан брэнд.', en: 'Travel programme and tourism service brand.', ko: '관광 프로그램과 여행 서비스를 담당하는 브랜드.' },
    image: u('1575415868394-e3b78f3e9b3f', 800), imageAlt: { mn: 'Хээр талын гэр бааз', en: 'Ger camp on the steppe', ko: '초원의 게르 캠프' },
    href: '/services/good-morning-tour',
  },
];

export const HOME_ABOUT = {
  title: { mn: 'Монгол Намшин ХХК', en: 'Mongol Namshin LLC', ko: '몽골남신' } as L3,
  // Same wording as the /about introduction. Card descriptions above are the existing homepage wording.
  text: {
    mn: 'Монгол Намшин ХХК нь Монгол, Солонгосын аялал жуулчлал, бизнес, үйлчилгээний хамтын ажиллагааг холбодог үндсэн компани юм.',
    en: 'Mongol Namshin LLC is a parent company connecting Mongolia and Korea through tourism, business and services.',
    ko: '몽골남신은 관광, 비즈니스 및 서비스를 통해 몽골과 한국을 연결하는 모회사입니다.',
  } as L3,
  button: { mn: 'Дэлгэрэнгүй', en: 'Learn more', ko: '자세히 보기' } as L3,
  href: '/about',
  image: u('1579445505461-acecf2596190', 900),
  imageAlt: { mn: 'Орчин үеийн оффисын барилга', en: 'Modern office building', ko: '현대식 오피스 빌딩' } as L3,
};

export const HOME_NEWS = {
  title: { mn: 'Мэдээ, мэдээлэл', en: 'News & Updates', ko: '뉴스 및 소식' } as L3,
  all: { mn: 'Бүх мэдээ', en: 'All news', ko: '전체 소식' } as L3,
  empty: { mn: 'Одоогоор нийтлэгдсэн мэдээ алга.', en: 'No published updates yet.', ko: '현재 게시된 소식이 없습니다.' } as L3,
  count: 3,
};
