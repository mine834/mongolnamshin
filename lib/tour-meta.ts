// Shared by /tours and the Good Morning Tour page (/services/good-morning-tour).
export type TourLang = 'mn' | 'en' | 'ko';

// Language-specific tour labels; original CMS values remain unchanged.
export function tourMeta(value: string, lang: TourLang): string {
  if (lang === "mn") return value;

  const translations: Record<string, [string, string]> = {
    "8 өдөр · 7 шөнө": ["8 days · 7 nights", "8일 · 7박"],
    "Сөүл · Кампус": ["Seoul · Campus", "서울 · 캠퍼스"],
    "Сөүл · Кёнги": ["Seoul · Gyeonggi", "서울 · 경기"],
  };

  const known = translations[value.trim()];
  if (known) return known[lang === "en" ? 0 : 1];

  let result = value
    .replace(/(\d+)\s*өдөр/g, (_, n) =>
      lang === "en" ? `${n} days` : `${n}일`)
    .replace(/(\d+)\s*шөнө/g, (_, n) =>
      lang === "en" ? `${n} nights` : `${n}박`)
    .replace(/\(жишиг\)/g,
      lang === "en" ? "(sample)" : "(예시)")
    .replace(/\(эх сурвалж\)/g,
      lang === "en" ? "(source)" : "(출처)");

  const places: Record<string, [string, string]> = {
    "Сөүл": ["Seoul", "서울"],
    "Инчон": ["Incheon", "인천"],
    "Кампус": ["Campus", "캠퍼스"],
    "Кёнги": ["Gyeonggi", "경기"],
    "Каннын": ["Gangneung", "강릉"],
    "Сэжон": ["Sejong", "세종"],
  };

  result = result.replace(
    /Сөүл|Инчон|Кампус|Кёнги|Каннын|Сэжон/g,
    place => places[place][lang === "en" ? 0 : 1]
  );

  return result;
}
