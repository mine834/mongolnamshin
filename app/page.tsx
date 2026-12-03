"use client";

import { useEffect, useState } from "react";

type Lang = "mn" | "en" | "ko";
const LANGS: Lang[] = ["mn", "en", "ko"];
const companyEmail = "namshinmgl@gmail.com";

const companyPhone = "+97694620000";

const data = {
  mn: {
    nav: ["Аяллууд", "Бидний тухай", "Үйлчилгээ", "Түүх", "Холбоо барих"],
    action: "Аялал үзэх", heroTop: "MONGOL NAMSHIN · SINCE 2005", hero: ["Beyond", "Travel."],
    heroText: "Монгол–Солонгосын аялал жуулчлал, бизнес, үйлчилгээний хамтын ажиллагаа.", discover: "Дэлгэрэнгүй танилцах", scroll: "ДООШ ГҮЙЛГЭХ ↓",
    featured: "01 / ОНЦЛОХ АЯЛАЛ", featureTitle: "Аяллаас илүү туршлага.",
    featureDesc: "Доорх аяллын багцууд нь K-Gate-ийн нийтэлсэн жишиг хөтөлбөрүүд. MONGOL NAMSHIN-ийн өөрийн баталгаат санал, үнэ биш.",
    source: "K-Gate-ийн мэдээлэл", air: "Нислэгийн тийз тусдаа", view: "Хөтөлбөр үзэх", close: "Хаах", previous: "Өмнөх", next: "Дараагийн",
    trip: [
      { title:"SKY 3 их сургуулийн аялал", kind:"СӨҮЛ · ИХ СУРГУУЛИУД", date:"2027.01.04–08 · 5 өдөр", route:"Инчон → Сөүл → Инчон", detail:"Солонгосын тэргүүлэх их сургуулиудын орчинтой танилцах боловсрол, соёлын аялал." },
      { title:"Канвон бүсийн аялал", kind:"КАНВОН · СОЁЛ · КАМПУС", date:"2027.01.04–08 · 5 өдөр", route:"Инчон → Каннын → Сөүл → Инчон", detail:"Канвоны их сургуулиуд, далайн эрэг, хотын амьдралтай танилцах хөтөлбөр." },
      { title:"Media Arts өвлийн сургалт", kind:"СЭЖОН · МЕДИА УРЛАГ", date:"2027.01.11–19 · 9 өдөр", route:"Инчон → Сэжон → Инчон", detail:"Медиа урлагийн боловсрол, бүтээлч туршлагатай танилцах өвлийн хөтөлбөр." },
    ],
    aboutOverline: "02 / КОМПАНИЙН ТУХАЙ", aboutTitle: "Хил дамнасан итгэлцэл.", aboutCopy: "«Монгол Намшин» ХХК нь Монгол, БНСУ-ын хооронд аялал жуулчлал, бизнесийн хамтын ажиллагаа, экспорт–импортын зөвлөгөө, үл хөдлөх хөрөнгийн хөгжүүлэлт зэрэг чиглэлээр үйл ажиллагаа эрхэлдэг үндсэн компани юм. Компанийн танилцуулгад үйл ажиллагааны эхлэлийг 2005 он гэж тэмдэглэсэн. БНСУ-ын Элчин сайдын яам болон бусад байгууллагатай холбоотой үйлчилгээний хүрээ, эрх олголтыг албан ёсоор баталгаажуулж байж дэлгэрэнгүй нийтэлнэ.",
    years: "ҮЙЛ АЖИЛЛАГААНЫ ЭХЛЭЛ", bridge: "МОНГОЛ · БНСУ", quote: "Хүмүүс, соёл, боломжуудыг хооронд нь холбоно.",
    servicesOverline: "03 / ЧИГЛЭЛҮҮД", servicesTitle: "Монгол Намшин ХХК-ийн үйл ажиллагаа.", servicesIntro: "«Монгол Намшин» ХХК-ийн үндсэн үйл ажиллагааны чиглэлүүд.",
    services: [
      {title:"Аялал жуулчлал",desc:"Дотоод, гадаад аяллын зохион байгуулалт, аяллын хөтөлбөр, Монгол дахь жуулчны үйлчилгээ."},
      {title:"БНСУ-тай холбоотой байгууллагын үйлчилгээ",desc:"Монгол–БНСУ-ын байгууллагын хамтын ажиллагаа болон холбогдох үйлчилгээ. Элчин сайдын яамны албан ёсны эрх, төлөөллийг баталгаажаагүй тул тийм статусыг зарлахгүй."},
      {title:"Экспорт, импортын зөвлөгөө",desc:"Монгол–Солонгосын худалдаа, экспорт–импортын үйл ажиллагаатай холбоотой зөвлөх үйлчилгээ."},
      {title:"Үл хөдлөх хөрөнгийн хөгжүүлэлт",desc:"Үл хөдлөх хөрөнгийн төсөл, бүтээн байгуулалт, хөгжүүлэлтийн чиглэл."},
    ],
    groupOverline:"КОМПАНИЙН БҮТЭЦ", groupTitle:"Нэг компани. Тодорхой чиглэлүүд.", groupIntro:"Охин компани, бизнесийн нэгж, үйлчилгээний брэндийг ялган танилцуулж байна.",
    group: [
      {type:"ОХИН КОМПАНИ",name:"OGCT LLC · Өү Жи Си Ти ХХК",desc:"Ажиллах хүчний аутсорсинг, худалдаа болон холбогдох бизнесийн үйлчилгээ."},
      {type:"OGCT-ИЙН ХООЛ ҮЙЛЧИЛГЭЭ",name:"Balida Casual Pub",desc:"Хоол үйлдвэрлэл, нийтийн хоол, зочлох үйлчилгээний чиглэл."},
      {type:"ВИЗИЙН ҮЙЛЧИЛГЭЭНИЙ НЭГЖ",name:"EZ-VISA & TOUR",desc:"Визийн материалтай холбоотой зөвлөгөө, үйлчилгээ хариуцсан нэгж. Элчин сайдын яамны албан ёсны төлөөлөгч гэж ойлгож болохгүй."},
      {type:"АЯЛЛЫН БРЭНД",name:"Good Morning Tour",desc:"Аялал жуулчлалын хөтөлбөр, аяллын үйлчилгээг хариуцсан брэнд."},
    ],
    historyOverline: "04 / ТҮҮХЭН ЗАМНАЛ", historyTitle: "Өчигдөр эхэлсэн зам. Маргаашийн боломж.",
    history: [
      {year:"2005",text:"Компанийн үйл ажиллагааны эхлэл."},
      {year:"2012",text:"Монгол дахь аяллын чиглэлийн үйл ажиллагааг өргөжүүлсэн тухай танилцуулгад дурдсан."},
      {year:"2014",text:"Компанийн танилцуулгад OGCT-ийн бизнес, хүний нөөцийн үйл ажиллагааны тухай дурдсан."},
      {year:"2016",text:"ASEM-ийн үеийн зохион байгуулалт, зочны үйлчилгээтэй холбоотой туршлага."},
      {year:"2022–2026",text:"Үзэсгэлэн, бизнес арга хэмжээ, Монгол–БНСУ-ын хамтарсан үйл ажиллагаанд оролцсон тухай танилцуулгад тэмдэглэсэн."},
    ],
    leadershipOverline:"05 / УДИРДЛАГА", leadershipTitle:"Хүмүүсийн төлөөх түншлэл.", leadershipText:"Компанийн танилцуулгад төлөөлөн удирдах удирдлагын мэндчилгээ, Монгол ба Солонгосын хооронд тогтвортой түншлэл, хүний нөөцийн хөгжилд анхаарах зорилгыг онцолсон.", leader:"Пак Мин Гю (박민규)", leaderRole:"Танилцуулгад дурдсан компанийн төлөөлөгч", 
    contactOverline:"06 / ХОЛБОО БАРИХ", contactTitle:"Дараагийн алхмаа хамт эхлүүлье.", contactText:"Аялал, бизнесийн хамтын ажиллагаа болон үйлчилгээний талаар лавлана уу.", email:"Имэйл", phone:"Утас", companyDetails:"Холбоо барих мэдээлэл нь таны илгээсэн компанийн танилцуулгаас авагдсан.",
    footer: ["Аяллууд", "Компани", "Мэдээлэл"], footerDesc:"Travel · Culture · Business · Connection", rights:"Компанийн танилцуулгад үндэслэсэн веб загвар", note:"Аяллын үнэ, хугацаа нь гуравдагч эх сурвалжийн жишиг мэдээлэл бөгөөд өөрчлөгдөж болно.",
  },
  en: {
    nav:["Tours","About","Services","History","Contact"],action:"Explore tours",heroTop:"MONGOL NAMSHIN · SINCE 2005",hero:["Beyond","Travel."],heroText:"Connecting Mongolia and Korea through tourism, business and services.",discover:"Discover our company",scroll:"SCROLL TO EXPLORE ↓",
    featured:"01 / FEATURED TRAVEL",featureTitle:"More than a journey.",featureDesc:"These example programmes and prices are published by K-Gate. They are not confirmed MONGOL NAMSHIN offerings.",source:"K-Gate source",air:"Flights excluded",view:"View programme",close:"Close",previous:"Previous",next:"Next",
    trip:[
      {title:"SKY 3 University Tour",kind:"SEOUL · UNIVERSITIES",date:"Jan 4–8, 2027 · 5 days",route:"Incheon → Seoul → Incheon",detail:"An educational visit to major universities and cultural landmarks in Seoul."},
      {title:"Gangwon Region Tour",kind:"GANGWON · CULTURE · CAMPUS",date:"Jan 4–8, 2027 · 5 days",route:"Incheon → Gangneung → Seoul → Incheon",detail:"Universities, seaside destinations and cultural experiences in Gangwon."},
      {title:"Media Arts Winter Programme",kind:"SEJONG · MEDIA ARTS",date:"Jan 11–19, 2027 · 9 days",route:"Incheon → Sejong → Incheon",detail:"A winter programme exploring media arts and creative education."},
    ],
    aboutOverline:"02 / ABOUT THE COMPANY",aboutTitle:"Trust across borders.",aboutCopy:"Mongol Namshin LLC is the parent company, operating across tourism, Mongolia–Korea business cooperation, import–export consulting and real estate development. Its profile traces its history to 2005. Details of any services relating to the Embassy of the Republic of Korea or other institutions are subject to formal verification.",years:"PROFILE START YEAR",bridge:"MONGOLIA · KOREA",quote:"Connecting people, cultures and possibilities.",
    servicesOverline:"03 / WHAT WE DO",servicesTitle:"What Mongol Namshin LLC does.",servicesIntro:"Core business areas of the parent company, Mongol Namshin LLC.",
    services:[
      {title:"Tourism",desc:"Domestic and international tours, travel programmes and visitor services in Mongolia."},
      {title:"Korea-related institutional services",desc:"Mongolia–Korea institutional cooperation and related support. No embassy affiliation or authorization is claimed without verification."},
      {title:"Import–export consulting",desc:"Consulting for trade and import–export activities involving Mongolia and Korea."},
      {title:"Real estate development",desc:"Property development and related projects."},
    ],
    groupOverline:"COMPANY STRUCTURE",groupTitle:"One group. Clear roles.",groupIntro:"Distinguishing the subsidiary from service units and brands.",
    group:[
      {type:"SUBSIDIARY",name:"OGCT LLC",desc:"Workforce outsourcing, trade and related business services."},
      {type:"OGCT FOOD SERVICE",name:"Balida Casual Pub",desc:"Food production, dining and hospitality operations."},
      {type:"VISA SERVICE UNIT",name:"EZ-VISA & TOUR",desc:"Visa documentation advice and related services; not an official embassy representative."},
      {type:"TOURISM BRAND",name:"Good Morning Tour",desc:"Travel programme and tourism service brand."},
    ],
    historyOverline:"04 / OUR JOURNEY",historyTitle:"Built over time. Looking ahead.",history:[
      {year:"2005",text:"The company profile records the beginning of operations."},
      {year:"2012",text:"Development of Mongolia-focused travel activity noted in the profile."},
      {year:"2014",text:"The company profile describes OGCT-related business and staffing operations."},
      {year:"2016",text:"Experience supporting event and guest arrangements during ASEM in Mongolia."},
      {year:"2022–2026",text:"The profile records participation in exhibitions and Mongolia–Korea business activities."},
    ],
    leadershipOverline:"05 / LEADERSHIP",leadershipTitle:"Partnerships built around people.",leadershipText:"The company profile includes a leadership greeting emphasizing sustained Mongolian–Korean partnerships, service quality and human resource development.",leader:"Park Min-gyu (박민규)",leaderRole:"Representative named in the supplied profile",
    contactOverline:"06 / CONTACT",contactTitle:"Let's start the next chapter.",contactText:"Get in touch about tours, services and business opportunities.",email:"Email",phone:"Phone",companyDetails:"Contact details are taken from the company profile you provided.",
    footer:["Tours","Company","Information"],footerDesc:"Travel · Culture · Business · Connection",rights:"Website concept based on supplied company materials",note:"The sample tour prices and schedules are third-party information and may change.",
  },
  ko: {
    nav:["여행 상품","회사 소개","사업 분야","연혁","문의"],action:"여행 둘러보기",heroTop:"MONGOL NAMSHIN · SINCE 2005",hero:["Beyond","Travel."],heroText:"관광, 비즈니스, 서비스를 통해 몽골과 한국을 연결합니다.",discover:"회사 소개 보기",scroll:"아래로 스크롤 ↓",
    featured:"01 / 추천 여행",featureTitle:"여행 그 이상의 경험.",featureDesc:"아래 일정과 가격은 K-Gate에서 게시한 예시입니다. MONGOL NAMSHIN의 확정 상품이나 공식 가격이 아닙니다.",source:"K-Gate 원문",air:"항공권 별도",view:"일정 확인",close:"닫기",previous:"이전",next:"다음",
    trip:[
      {title:"SKY 3 대학 탐방",kind:"서울 · 대학교",date:"2027.01.04–08 · 5일",route:"인천 → 서울 → 인천",detail:"서울 주요 대학과 한국 문화를 살펴보는 교육 탐방 프로그램."},
      {title:"강원 지역 탐방",kind:"강원 · 문화 · 캠퍼스",date:"2027.01.04–08 · 5일",route:"인천 → 강릉 → 서울 → 인천",detail:"강원 지역 대학과 해변, 문화 명소를 탐방하는 프로그램."},
      {title:"미디어아트 겨울 교육",kind:"세종 · 미디어아트",date:"2027.01.11–19 · 9일",route:"인천 → 세종 → 인천",detail:"미디어아트와 창의 교육을 경험하는 겨울 프로그램."},
    ],
    aboutOverline:"02 / 회사 소개",aboutTitle:"국경을 넘어 이어지는 신뢰.",aboutCopy:"몽골남신 유한회사는 관광, 한·몽 비즈니스 협력, 수출입 컨설팅, 부동산 개발 사업을 운영하는 모회사입니다. 회사 소개자료에는 2005년부터의 활동 이력이 기재되어 있습니다. 대한민국 대사관 및 기타 기관 관련 업무의 구체적인 범위는 공식 확인 후 안내합니다.",years:"회사소개서상 시작 연도",bridge:"몽골 · 대한민국",quote:"사람과 문화, 새로운 기회를 연결합니다.",
    servicesOverline:"03 / 사업 분야",servicesTitle:"몽골남신 유한회사 사업 분야.",servicesIntro:"모회사 몽골남신 유한회사의 주요 사업 분야입니다.",
    services:[
      {title:"관광·여행",desc:"몽골 국내 및 해외여행 운영, 여행 프로그램과 방문객 지원 서비스."},
      {title:"한국 관련 기관 협력 서비스",desc:"한·몽 기관 협력 및 관련 지원 업무. 대사관 공식 지정 또는 권한은 확인 없이 표기하지 않습니다."},
      {title:"수출입 컨설팅",desc:"몽골과 한국 간 무역 및 수출입 관련 상담과 자문."},
      {title:"부동산 개발",desc:"부동산 개발 및 관련 프로젝트."},
    ],
    groupOverline:"기업 구조",groupTitle:"각 사업의 역할을 명확하게.",groupIntro:"자회사와 서비스 부서, 브랜드를 구분하여 소개합니다.",
    group:[
      {type:"자회사",name:"OGCT LLC · 오지씨티",desc:"인력 아웃소싱, 무역 및 관련 비즈니스 서비스."},
      {type:"OGCT 외식 사업",name:"Balida Casual Pub",desc:"식음료 제조, 외식 및 접객 서비스."},
      {type:"비자 서비스 부서",name:"EZ-VISA & TOUR",desc:"비자 서류 상담 및 관련 서비스. 대사관 공식 대리기관이라는 의미는 아닙니다."},
      {type:"관광 브랜드",name:"Good Morning Tour",desc:"관광 프로그램과 여행 서비스를 담당하는 브랜드."},
    ],
    historyOverline:"04 / 연혁",historyTitle:"쌓아온 경험, 이어갈 미래.",history:[
      {year:"2005",text:"회사소개서에 기재된 사업 시작 연도."},
      {year:"2012",text:"몽골 국내 관광 관련 사업 확대 내용 수록."},
      {year:"2014",text:"회사소개서에 OGCT 관련 비즈니스 및 인력 사업이 소개됨."},
      {year:"2016",text:"몽골 ASEM 기간 행사 및 방문객 지원 경험."},
      {year:"2022–2026",text:"각종 전시·행사 및 한·몽 비즈니스 활동 이력 수록."},
    ],
    leadershipOverline:"05 / 경영진",leadershipTitle:"사람을 중심에 둔 파트너십.",leadershipText:"회사소개서의 대표 인사말에서는 한·몽 간 지속 가능한 파트너십과 서비스 품질, 인재 개발의 중요성을 강조합니다.",leader:"박민규",leaderRole:"제공된 회사소개서에 기재된 대표",
    contactOverline:"06 / 문의",contactTitle:"다음 여정을 함께 시작하세요.",contactText:"관광, 서비스 및 비즈니스 협력 관련 문의를 남겨 주세요.",email:"이메일",phone:"전화",companyDetails:"연락처는 제공해 주신 회사소개서 기준입니다.",
    footer:["여행","회사","안내"],footerDesc:"Travel · Culture · Business · Connection",rights:"제공된 회사자료를 바탕으로 제작한 웹사이트 시안",note:"여행 상품 가격과 일정은 제3자 자료이며 변경될 수 있습니다.",
  },
} as const;

const tourPhotos = [
  "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1400&q=85",
];
const tourPrices = ["₩1,500,000", "₩1,500,000", "₩2,000,000"];
const tourLinks = ["https://k-gate.mn/tours", "https://k-gate.mn/tours", "https://k-gate.mn/tours"];

const detailedHistory = [
  {year:"2005",mn:"Монгол Намшин ХХК байгуулагдаж, БНСУ-ын хөрөнгө оруулалттайгаар сургалт, мэргэжлийн боловсролын чиглэлээр үйл ажиллагаагаа эхлүүлэв.",en:"Mongol Namshin began operations with a focus on educational and vocational training.",ko:"몽골남신 유한책임회사 설립 및 교육센터 운영"},
  {year:"2007–2012",mn:"Мэргэжлийн сургалт, их сургуулиудтай хамтын ажиллагааны хүрээг өргөжүүлэв.",en:"Expanded training and cooperation with universities.",ko:"기능·기술 전문대학 설립 및 대한민국 6개 대학과 업무협약 체결"},
  {year:"2013",mn:"Солонгос хэлний сургалтын төв байгуулж, үйл ажиллагаа явуулж эхлэв.",en:"Established a Korean-language education center.",ko:"한국어 교육센터 설립 및 운영 개시"},
  {year:"2014",mn:"OGCT компани болон үйлчилгээ, хүний нөөцийн бизнесийн чиглэлүүдийг өргөжүүлэв.",en:"Expanded activities through OGCT and service businesses.",ko:"OGCT 몽골 현지법인 설립 및 관광·인력 사업 영위"},
  {year:"2015–2018",mn:"Олон улсын нисэх буудлын бүтээн байгуулалттай холбоотой төслүүдэд хамтран ажиллав.",en:"Participated in airport-related projects and cooperation.",ko:"국제공항 건설사업에 협력업체로 선정 및 프로젝트 수행"},
  {year:"2016",mn:"Монголд болсон ASEM арга хэмжээний үеэр БНСУ-ын албан ёсны айлчлалын дэмжлэг, үйлчилгээний ажилд оролцов.",en:"Supported official-visit logistics during ASEM in Mongolia.",ko:"ASEM 정상회의 계기 대한민국 대통령 공식 방문 지원 및 협력"},
  {year:"2016–2024",mn:"БНСУ-ын Элчин сайдын яамны холбогдох захиргааны ажлын дэмжлэг үзүүлсэн тухай компанийн танилцуулгад тэмдэглэсэн.",en:"The company profile records support for embassy-related administrative processes.",ko:"주몽골 대한민국 대사관 관련 업무 수행"},
  {year:"2016 оноос",mn:"Бичиг баримтын орчуулга болон визийн материалтай холбоотой үйлчилгээг өргөжүүлэв.",en:"Expanded document translation and visa-related support.",ko:"비자 신청 서류 및 각종 전문 공인 번역 서비스 제공"},
  {year:"2016 оноос",mn:"Нислэг, зочид буудлын захиалгын үйлчилгээг хөгжүүлэв.",en:"Developed flight and hotel booking services.",ko:"항공권 및 호텔 예약 서비스 제공"},
  {year:"2019",mn:"БНСУ-ын албан ёсны айлчлалын зохион байгуулалт, дэмжлэгт оролцсон тухай танилцуулгад дурдсан.",en:"The company profile records official-visit support.",ko:"이낙연 대한민국 국무총리 몽골 공식 방문 지원 및 협력"},
  {year:"2022–2024",mn:"Монгол–Солонгосын бизнес, хүнс, худалдааны үзэсгэлэн болон хамтын ажиллагааны арга хэмжээнүүдэд оролцов.",en:"Participated in business, food and trade exhibitions.",ko:"농업·식품산업 제품 전시회 지원 및 협력"},
  {year:"2023",mn:"Бизнес уулзалт, худалдааны төлөөлөгчид, солилцооны хөтөлбөрт дэмжлэг үзүүлэв.",en:"Supported business delegation and exchange programmes.",ko:"비즈니스 바이어 섭외 및 서울 시내관광 프로그램 연계"},
  {year:"2024",mn:"Хоёр улсын байгууллага хоорондын албан ёсны айлчлал, хамтын ажиллагаанд дэмжлэг үзүүлэв.",en:"Supported official visits and cross-border institutional events.",ko:"공식 방문 지원 및 관련 업무 협력"},
  {year:"2024",mn:"Эмнэлгийн аялал, бизнес форум болон бусад салбарын арга хэмжээнүүдэд хамтран ажиллав.",en:"Cooperated on medical tourism and business forums.",ko:"의료관광 홍보 설명회 및 국제 비즈니스 포럼 협력"},
  {year:"2025",mn:"Хүнс, экспорт, худалдааны чиглэлийн үзэсгэлэн болон B2B уулзалтуудын зохион байгуулалтад оролцов.",en:"Participated in food export promotion and B2B meetings.",ko:"식품 수출·홍보 행사 및 B2B 비즈니스 상담회 개최·운영"},
  {year:"2026",mn:"Medical Korea болон олон улсын бизнесийн уулзалт, байгууллагын айлчлалд дэмжлэг үзүүлэв.",en:"Supported Medical Korea and international business events.",ko:"Medical Korea 2026 및 국제 B2B 비즈니스 상담회 관련 업무 수행"},
];

export default function Home() {
  const [lang, setLang] = useState<Lang>("mn");
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [modal, setModal] = useState<number | null>(null);
  const d = data[lang];
  const navIds = ["/tours", "/about", "/services", "/history", "/contact"];
  const historyLead = lang === "mn"
    ? "2005 оноос эхэлсэн энэ замнал нь аялал жуулчлал, Монгол–БНСУ-ын бизнесийн хамтын ажиллагаа, OGCT охин компани болон үйлчилгээний брэндүүдийн өсөлтөөр үргэлжилж байна."
    : lang === "en"
      ? "Since 2005, the group has continued to grow through tourism, Mongolia–Korea business collaboration, its OGCT subsidiary and service brands."
      : "2005년부터 시작된 이 여정은 관광, 한·몽 비즈니스 협력, OGCT 자회사와 각 서비스 브랜드의 성장으로 이어지고 있습니다.";
  const historyHighlights = lang === "mn"
    ? [
        { label: "ҮЙЛ АЖИЛЛАГААНЫ ЭХЛЭЛ", value: "2005 оноос" },
        { label: "ҮНДСЭН КОМПАНИ", value: "Монгол Намшин ХХК" },
        { label: "ОХИН КОМПАНИ", value: "OGCT LLC" },
        { label: "БРЭНДҮҮД", value: "EZ-VISA · Good Morning Tour" },
      ]
    : lang === "en"
      ? [
          { label: "START OF OPERATIONS", value: "Since 2005" },
          { label: "PARENT COMPANY", value: "Mongol Namshin LLC" },
          { label: "SUBSIDIARY", value: "OGCT LLC" },
          { label: "BRANDS", value: "EZ-VISA · Good Morning Tour" },
        ]
      : [
          { label: "사업 시작", value: "2005년부터" },
          { label: "모회사", value: "몽골남신 유한회사" },
          { label: "자회사", value: "OGCT LLC" },
          { label: "브랜드", value: "EZ-VISA · Good Morning Tour" },
        ];

  useEffect(() => {
    document.documentElement.lang = lang;
    try { const saved = localStorage.getItem("mn-lang"); if (saved === "mn" || saved === "en" || saved === "ko") setLang(saved); } catch {}
  }, []);

  useEffect(() => {
    if (paused || modal !== null) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setActive((x) => (x + 1) % 3);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, modal]);

  return (
    <main className="mn" id="top">
      <style>{`
        .mn{--ink:#000d10;--muted:#6c7276;--line:#d8dcdd;--clay:#bc7155;--navy:#0f0f1c;font-family:Arial,"Noto Sans",sans-serif;color:var(--ink);background:#fff;overflow-x:clip}
        .mn *{box-sizing:border-box}.mn a{color:inherit;text-decoration:none}.mn button{font:inherit;cursor:pointer}.mn .wrap{width:min(1200px,calc(100% - 72px));margin:auto}
        .mn .eyebrow{letter-spacing:.18em;font-size:12px;font-weight:750;text-transform:uppercase}.mn .heading{font-size:clamp(42px,6vw,78px);letter-spacing:-.065em;line-height:1.03;margin:18px 0 26px;font-weight:800}.mn p{line-height:1.7}.mn .subtle{color:var(--muted)}
        .mn .pill{display:inline-flex;gap:16px;align-items:center;justify-content:center;background:var(--ink);color:#fff;border:1px solid var(--ink);border-radius:999px;padding:14px 23px;font-weight:750;font-size:14px;transition:transform .2s}.mn .pill:hover{transform:translateY(-2px)}.mn .pill.ghost{background:transparent;color:var(--ink)}
        .mn .navbox{position:absolute;left:0;right:0;top:0;z-index:20}.mn .navrow{height:94px;display:flex;align-items:center;justify-content:space-between;gap:20px}.mn .brand{font-size:19px;letter-spacing:-.045em;font-weight:900;white-space:nowrap}.mn .brand em{color:var(--clay);font-style:normal}.mn .navlinks{display:flex;align-items:center;gap:23px;font-size:13px;font-weight:700}.mn .navlinks a:hover{text-decoration:underline;text-underline-offset:6px}.mn .lang{display:flex;align-items:center;border:1px solid #aab5b7;border-radius:999px;padding:3px;gap:1px;background:#ffffffba}.mn .lang button{background:transparent;border:0;padding:8px 10px;border-radius:999px;font-size:12px;font-weight:750;color:#344}.mn .lang button.selected{color:#fff;background:var(--ink)}.mn .mobileMenu{display:none;border:1px solid var(--ink);background:#fff;border-radius:50%;height:43px;width:43px;font-size:22px}
        .mn .hero{min-height:850px;position:relative;background:linear-gradient(116deg,#cadce5 0%,#f8efe6 65%,#f6e7d8 100%);padding-top:146px;overflow:hidden}.mn .hero-inner{position:relative;z-index:3;display:grid;grid-template-columns:1fr .56fr;gap:40px}.mn .hero-brand{font-size:clamp(65px,10vw,152px);font-weight:900;line-height:.84;letter-spacing:-.095em;margin:22px 0 0}.mn .hero-brand span{display:block}.mn .hero-right{padding-top:14px}.mn .hero-right h1{font-size:clamp(52px,5.6vw,81px);line-height:.93;letter-spacing:-.075em;margin:0;font-weight:850}.mn .hero-right p{max-width:340px;font-size:18px;margin:28px 0 26px}.mn .hero-image{position:absolute;inset:200px 0 0;background-image:linear-gradient(180deg,rgba(242,245,241,.04) 0%,transparent 32%,rgba(8,23,26,.18) 100%),url("https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2200&q=85");background-size:cover;background-position:center 52%;z-index:1}.mn .hero-image:before{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,#e3e9e8 0%,transparent 22%)}.mn .hero-bottom{position:absolute;bottom:28px;left:0;right:0;z-index:3;display:flex;justify-content:space-between;color:#fff;font-size:12px;font-weight:750;letter-spacing:.16em;text-shadow:0 1px 8px #0007}
        .mn section.content{padding:108px 0}.mn .section-top{display:grid;grid-template-columns:1fr 1fr;gap:70px;margin-bottom:49px}.mn .section-top p{max-width:470px;color:var(--muted);font-size:17px}.mn .tourbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.mn .tourbar strong{font-size:28px}.mn .tourbuttons{display:flex;gap:9px}.mn .tourbuttons button{width:46px;height:46px;border-radius:50%;background:#fff;border:1px solid var(--ink);font-size:25px}.mn .tourbuttons button:hover{background:var(--ink);color:white}
        .mn .gallery{display:flex;height:590px;gap:9px;overflow:hidden}.mn .panel{position:relative;flex:0 0 14%;min-width:0;background:#233;border:0;transition:flex-basis .65s cubic-bezier(.23,1,.32,1);overflow:hidden}.mn .panel.current{flex:1 1 auto}.mn .panel img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.88)}.mn .panel:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0014 0%,transparent 38%,#001c 100%);pointer-events:none}.mn .panel-preview{position:absolute;inset:0;z-index:2;border:0;background:transparent;color:white;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:22px 2px}.mn .panel-preview span:last-child{writing-mode:vertical-rl;transform:rotate(180deg);font-size:13px;white-space:nowrap;max-height:380px;overflow:hidden}.mn .panel-preview b{font-size:16px}.mn .panel-content{position:absolute;left:0;bottom:0;z-index:2;color:white;padding:35px 40px;max-width:740px}.mn .panel-content h3{font-size:clamp(30px,4vw,54px);letter-spacing:-.05em;margin:13px 0}.mn .panel-content p{margin:7px 0;font-size:15px}.mn .panel-content .price{font-size:31px;font-weight:850;margin:17px 0}.mn .panel-content button{display:inline-flex;align-items:center;border:0;border-radius:999px;background:white;color:var(--ink);padding:13px 20px;font-size:14px;font-weight:750}.mn .fineprint{font-size:13px;color:#777;margin-top:15px}
        .mn .about{background:#f7f7f6}.mn .about-grid{display:grid;grid-template-columns:1fr 1fr;gap:70px;align-items:center}.mn .about-visual{min-height:570px;background-image:url("https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1400&q=85");background-position:center;background-size:cover;position:relative}.mn .about-label{position:absolute;left:-25px;bottom:25px;background:var(--clay);color:#fff;padding:27px 35px;min-width:230px}.mn .about-label strong{display:block;font-size:66px;line-height:.9;letter-spacing:-.06em}.mn .about-label span{font-size:11px;letter-spacing:.15em}.mn .about-copy{font-size:18px;color:#4e5558}.mn .quote{font-size:23px;letter-spacing:-.03em;font-weight:800;margin:30px 0}
        .mn .business-intro{max-width:680px;font-size:17px;color:var(--muted)}.mn .business-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:45px 35px;margin-top:55px}.mn .business-card{padding-top:24px;border-top:1px solid #b8bfc0}.mn .business-card small{color:var(--clay);letter-spacing:.15em;font-weight:800}.mn .business-card h3{font-size:24px;letter-spacing:-.045em;margin:18px 0 10px}.mn .business-card p{color:#676d70;font-size:15px}
        .mn .services-showcase{background:#0a0b0f;color:#fff;overflow:hidden}
        .mn .services-head{margin-bottom:52px}.mn .services-head .eyebrow{color:#d5a38e}.mn .services-head .heading{max-width:950px}.mn .services-head .business-intro{color:#b4b7bd}
        .mn .services-marquee{width:100%;overflow:hidden;mask-image:linear-gradient(to right,transparent 0%,black 5%,black 95%,transparent 100%);-webkit-mask-image:linear-gradient(to right,transparent 0%,black 5%,black 95%,transparent 100%)}
        .mn .services-track{display:flex;align-items:stretch;gap:18px;width:max-content;animation:mnServicesScroll 32s linear infinite;will-change:transform;padding:6px 0 18px}
        .mn .services-marquee:hover .services-track,.mn .services-marquee:focus-within .services-track{animation-play-state:paused}
        .mn .services-set{display:flex;gap:18px;flex:none}
        .mn .service-slide{width:clamp(280px,26vw,375px);min-height:475px;flex:none;border:1px solid #25272e;border-radius:19px;background:linear-gradient(160deg,#17181d,#101115);padding:18px 18px 27px;display:flex;flex-direction:column}
        .mn .service-visual{height:245px;display:grid;place-items:center;border-radius:12px;background:radial-gradient(circle at 65% 20%,#25445b 0%,transparent 49%),linear-gradient(145deg,#171d2a,#101319);overflow:hidden}
        .mn .visual-1{background:radial-gradient(circle at 25% 15%,#273b55 0%,transparent 54%),linear-gradient(150deg,#171b23,#11151d)}
        .mn .visual-2{background:radial-gradient(circle at 73% 20%,#325046 0%,transparent 52%),linear-gradient(145deg,#151f20,#101619)}
        .mn .visual-3{background:radial-gradient(circle at 22% 24%,#554039 0%,transparent 58%),linear-gradient(145deg,#222024,#13151a)}
        .mn .service-widget{width:79%;height:82%;background:rgba(17,19,25,.88);border:1px solid #36404b;border-radius:14px;box-shadow:0 16px 40px #0009;padding:15px 18px;display:flex;flex-direction:column;align-items:center}
        .mn .service-widget-top{width:100%;display:flex;align-items:center;gap:5px;color:#8d9aa5;font-size:8px;letter-spacing:.11em}.mn .widget-dot{width:5px;height:5px;background:#63717f;border-radius:50%}.mn .widget-label{margin-left:auto}
        .mn .service-symbol{font-family:Arial,sans-serif;font-size:84px;font-weight:400;line-height:1;color:#c9d8de;margin:auto;text-shadow:0 0 28px #75b6e644}
        .mn .visual-1 .service-symbol{color:#bccce7}.mn .visual-2 .service-symbol{color:#9dd8be}.mn .visual-3 .service-symbol{color:#e4c6a8}
        .mn .service-meter{width:88%;display:flex;gap:5px;margin-bottom:14px}.mn .service-meter span{height:4px;border-radius:8px;background:#355c71;flex:1}.mn .service-meter span:first-child{background:#86b6cd;flex:2}
        .mn .service-widget-caption{font-size:9px;letter-spacing:.18em;color:#aab8c1}
        .mn .service-card-caption{display:flex;justify-content:space-between;margin:24px 0 11px;font-size:11px;letter-spacing:.18em;color:#9097a1}
        .mn .service-slide h3{font-size:23px;letter-spacing:-.035em;line-height:1.16;margin:0 0 12px;max-width:320px}
        .mn .service-slide p{font-size:14px;line-height:1.65;color:#969aa5;margin:0}
        @keyframes mnServicesScroll{from{transform:translateX(0)}to{transform:translateX(calc(-50% - 9px))}}
        @media(max-width:650px){.mn .services-head{margin-bottom:32px}.mn .service-slide{width:280px;min-height:425px}.mn .service-visual{height:205px}.mn .service-symbol{font-size:70px}.mn .services-track{animation-duration:25s}}

        .mn{scroll-behavior:smooth}.mn .hero-actions{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
        .mn .career-history{margin-top:68px;border-top:1px solid rgba(255,255,255,.26);padding-top:42px}.mn .career-title{font-size:clamp(26px,3vw,38px);font-weight:750}.mn .career-caption{color:#b7b9c1;font-size:14px;margin:12px 0 26px}.mn .career-list{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}.mn .career-row{display:grid;grid-template-columns:110px 1fr;gap:16px;padding:15px 0;border-top:1px solid rgba(255,255,255,.15)}.mn .career-row strong{font-size:14px;white-space:nowrap;color:#fff}.mn .career-row span{font-size:14px;line-height:1.55;color:#d4d6df}.mn .career-quote{margin-top:30px;padding:18px 0;border-top:1px solid rgba(255,255,255,.24);font-size:16px;color:#eee}.mn .career-quote span{display:block;color:#a9acbb;font-size:12px;margin-top:9px}
        @media(max-width:550px){.mn .director-title{margin-bottom:25px}.mn .director-letter{font-size:16px}.mn .director-portrait img{height:390px}.mn .career-row{grid-template-columns:95px 1fr;gap:9px}.mn .career-row strong,.mn .career-row span{font-size:12px}}
        @media(prefers-reduced-motion:reduce){.mn .services-track{animation:none}.mn .services-marquee{overflow-x:auto;mask-image:none;-webkit-mask-image:none}}
        .mn .group-structure{background:#f7f7f6;padding:76px 0 90px}.mn .group-structure .heading{max-width:800px}.mn .group-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:38px}.mn .group-card{border-top:2px solid var(--ink);background:#fff;padding:23px 20px;min-height:220px}.mn .group-card small{color:#9b604a;font-size:11px;font-weight:800;letter-spacing:.09em}.mn .group-card h3{font-size:22px;line-height:1.14;letter-spacing:-.04em;margin:17px 0 9px}.mn .group-card p{font-size:14px;color:var(--muted);line-height:1.6}
        .mn .history{padding:120px 0;background:#f4f4f2}.mn .history-wrap{max-width:1380px}.mn .history-shell{border-radius:38px;padding:42px 42px 48px;color:#f7f7f4;background:radial-gradient(circle at 18% 100%, rgba(37,128,212,.58), transparent 28%),radial-gradient(circle at 84% 100%, rgba(111,122,246,.46), transparent 32%),linear-gradient(180deg,#050608 0%,#0b0f14 58%,#1c242e 100%);box-shadow:0 24px 80px rgba(14,16,28,.24);overflow:hidden}.mn .history .eyebrow{color:rgba(255,255,255,.72);margin-bottom:24px}.mn .history-head{text-align:center;max-width:860px;margin:0 auto 54px}.mn .history-head .heading{margin:0;font-family:Georgia,"Times New Roman",serif;font-size:clamp(46px,6vw,78px);line-height:.98;letter-spacing:-.04em;font-weight:500}.mn .history-head p{max-width:740px;margin:22px auto 0;font-size:22px;line-height:1.55;color:rgba(255,255,255,.72)}.mn .history-highlightRow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:30px}.mn .history-highlight{border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);border-radius:18px;padding:18px 18px 20px;backdrop-filter:blur(6px)}.mn .history-highlight span{display:block;font-size:12px;letter-spacing:.16em;color:rgba(255,255,255,.58);margin-bottom:12px}.mn .history-highlight strong{display:block;font-size:20px;line-height:1.35;color:#fff}.mn .history-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}.mn .history-card{min-height:235px;border-radius:22px;padding:24px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(180deg, rgba(255,255,255,.09) 0%, rgba(255,255,255,.03) 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}.mn .history-year{display:inline-flex;align-items:center;justify-content:center;min-width:74px;height:34px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.1);font-size:13px;letter-spacing:.12em;font-weight:700;margin-bottom:18px}.mn .history-card p{margin:0;font-size:16px;line-height:1.72;color:rgba(255,255,255,.74)}
        .mn .leader{background:#f7f7f6}.mn .leader-grid{display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:center}.mn .leader-card{padding:56px;background:#fff;border-left:8px solid var(--clay)}.mn .leader-card strong{display:block;font-size:27px}.mn .leader-card span{display:block;color:#777;margin-top:12px;font-size:14px}
        .mn .contact{background:#fff}
        .mn .contact-grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(36px,8vw,120px);align-items:start}
        .mn .contact-copy .heading{font-size:clamp(54px,6.2vw,92px);max-width:620px;line-height:1.02}
        .mn .contact-copy .about-copy{max-width:510px;margin-top:34px;font-size:17px}
        .mn .contact-side{padding-top:32px}
        .mn .contact-photo{height:195px;width:100%;object-fit:cover;display:block;margin:24px 0 30px}
        .mn .contact-info{display:grid;grid-template-columns:1fr 1fr;gap:22px;border-top:1px solid #b6bec2;padding-top:20px}
        .mn .contact-info a{display:flex;flex-direction:column;gap:9px;font-size:clamp(15px,1.3vw,19px);font-weight:750;overflow-wrap:anywhere;transition:opacity .2s}
        .mn .contact-info a:hover{opacity:.6}.mn .contact-info small{font-size:10px;font-weight:750;letter-spacing:.16em;color:#697b82}
        .mn .contact-disclaimer{grid-column:1/-1;color:#737c80;font-size:12px;margin:12px 0 0}
        .mn .footer{background:#fff;padding:82px 0 30px;border-top:1px solid #ececec}
        .mn .footer-cols{display:grid;grid-template-columns:minmax(275px,2.2fr) repeat(3,minmax(120px,1fr));gap:40px;padding-bottom:72px}
        .mn .footer-brandline{display:flex;align-items:center;gap:17px}
        .mn .footer-mark{width:62px;height:62px;flex:none;border:3px solid #1b548d;border-top-color:#39b994;border-right-color:#39b994;border-radius:50%;display:grid;place-items:center;font-size:24px;letter-spacing:-.13em;font-weight:950;color:#19548f}
        .mn .footbrand{font-size:clamp(20px,2.2vw,29px);letter-spacing:-.055em;font-weight:950;line-height:1.1}
        .mn .footbrand small{display:block;font-size:12px;letter-spacing:.015em;font-weight:400;color:#555;margin-top:8px}
        .mn .footer-col{display:flex;flex-direction:column;gap:15px}.mn .footer-col strong{font-size:16px;margin-bottom:8px}
        .mn .footer-col a{font-size:15px;color:#555;line-height:1.4}.mn .footer-col a:hover{color:#000;text-decoration:underline;text-underline-offset:4px}
        .mn .footbottom{border-top:1px solid #1b2226;display:flex;justify-content:space-between;align-items:center;gap:20px;padding-top:25px;color:#777;font-size:12px;flex-wrap:wrap}
        .mn .social-links{display:flex;gap:14px}.mn .social-links a{color:#000;font-size:13px;font-weight:800;text-decoration:underline;text-underline-offset:3px}
        .mn .modal-backdrop{position:fixed;inset:0;background:#000b;z-index:100;display:grid;place-items:center;padding:16px}.mn .modal-body{max-width:620px;width:100%;max-height:85vh;overflow:auto;background:#fff;padding:42px;position:relative}.mn .modal-body h3{font-size:39px;line-height:1.1;letter-spacing:-.05em;margin:20px 0}.mn .modal-body p{font-size:17px}.mn .modal-close{position:absolute;top:17px;right:19px;border:0;background:transparent;font-size:32px}.mn .modal-body .price{font-weight:850;font-size:28px}.mn .modal-body a{display:inline-flex;margin-top:12px;text-decoration:underline}
        @media(max-width:1100px){.mn .navlinks{gap:12px;font-size:12px}.mn .footer-cols{grid-template-columns:1.5fr repeat(3,minmax(0,1fr));gap:24px}}
        @media(max-width:850px){.mn .wrap{width:min(100% - 36px,1200px)}.mn .navlinks{display:none;position:absolute;left:18px;right:18px;top:78px;background:#fff;padding:23px;flex-direction:column;align-items:flex-start;border:1px solid #ddd}.mn .navlinks.open{display:flex}.mn .mobileMenu{display:block}.mn .navrow{height:78px}.mn .hero{min-height:800px;padding-top:110px}.mn .hero-inner{display:block}.mn .hero-brand{font-size:clamp(65px,13vw,112px)}.mn .hero-right{padding-top:30px}.mn .hero-right h1{font-size:60px}.mn .hero-right p{font-size:16px;max-width:450px;margin:14px 0}.mn .hero-image{top:340px;background-position:50% 50%}.mn .section-top,.mn .about-grid,.mn .leader-grid,.mn .contact-grid{grid-template-columns:1fr;gap:30px}.mn .business-grid{grid-template-columns:repeat(2,1fr)}.mn .about-visual{min-height:430px}.mn .gallery{height:525px}.mn .panel-content{padding:24px}.mn .footer-cols{grid-template-columns:repeat(2,minmax(0,1fr))}.mn .footer-brandline{grid-column:1/-1}.mn .contact-side{padding-top:0}.mn .history-highlightRow{grid-template-columns:repeat(2,minmax(0,1fr))}.mn .history-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mn .history-shell{padding:32px 28px 36px}}
        @media(max-width:550px){.mn .brand{font-size:15px}.mn .lang button{font-size:11px;padding:7px}.mn .hero-brand{font-size:clamp(56px,14.5vw,83px)}.mn .hero-right h1{font-size:53px}.mn .hero{min-height:740px}.mn .hero-image{top:365px}.mn .hero-bottom{font-size:9px}.mn section.content{padding:74px 0}.mn .heading{font-size:clamp(38px,11vw,57px)}.mn .gallery{height:495px;gap:5px}.mn .panel{flex-basis:11%}.mn .panel-preview{padding:16px 0}.mn .panel-preview span:last-child{font-size:10px;max-height:300px}.mn .panel-content{padding:18px 12px}.mn .panel-content h3{font-size:26px}.mn .panel-content p{font-size:12px}.mn .panel-content .price{font-size:24px}.mn .panel-content button{font-size:12px;padding:10px 12px}.mn .about-label{left:0;bottom:0;padding:20px}.mn .about-label strong{font-size:50px}.mn .business-grid{grid-template-columns:1fr}.mn .history-shell{padding:28px 18px 24px;border-radius:28px}.mn .history .eyebrow{margin-bottom:20px}.mn .history-head{text-align:left;margin-bottom:28px}.mn .history-head .heading{font-size:clamp(38px,11vw,56px)}.mn .history-head p{margin:16px 0 0;font-size:17px}.mn .history-highlightRow,.mn .history-grid{grid-template-columns:1fr}.mn .history-card{min-height:auto}.mn .leader-card{padding:28px}.mn .footer-cols{grid-template-columns:repeat(2,minmax(0,1fr));gap:32px 18px;padding-bottom:45px}.mn .footer-col a{font-size:13px}.mn .footer-brandline{grid-column:1/-1}.mn .footer-mark{width:48px;height:48px;font-size:19px}.mn .contact-info{grid-template-columns:1fr}.mn .contact-disclaimer{grid-column:1}.mn .contact-photo{height:175px}.mn .contact-copy .heading{font-size:clamp(46px,12vw,64px)}}
        @media(max-width:900px){.mn .group-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:550px){.mn .group-grid{grid-template-columns:1fr}.mn .group-card{min-height:0}}
        @media(prefers-reduced-motion:reduce){.mn .panel,.mn .pill{transition:none}}
        /* Hero refinement: elegant single-line company wordmark, balanced editorial headline */
        .mn .hero-inner{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(30px,5vw,85px);align-items:start}
        .mn .hero-brand{font-size:clamp(35px,4.4vw,70px);line-height:1.05;letter-spacing:-.062em;font-weight:850;white-space:nowrap;margin-top:30px}
        .mn .hero-dot{color:var(--clay)}
        .mn .hero-right{padding-top:22px}
        .mn .hero-right h1{font-size:clamp(54px,5.1vw,76px);letter-spacing:-.062em;line-height:.98}
        .mn .hero-right p{max-width:390px;font-size:17px;line-height:1.65;margin:28px 0}
        .mn .hero-image{top:245px}
        @media(max-width:1000px){.mn .hero-brand{font-size:clamp(32px,4.1vw,54px)}}
        @media(max-width:850px){.mn .hero-inner{display:block}.mn .hero-brand{font-size:clamp(34px,7vw,60px);white-space:normal;margin-top:20px}.mn .hero-right{padding-top:32px}.mn .hero-right h1{font-size:clamp(52px,10vw,72px)}.mn .hero-image{top:390px}}
        @media(max-width:550px){.mn .hero{min-height:760px}.mn .hero-brand{font-size:clamp(32px,8.6vw,48px)}.mn .hero-right{padding-top:24px}.mn .hero-right h1{font-size:clamp(51px,12vw,64px)}.mn .hero-right p{font-size:15px;max-width:310px}.mn .hero-image{top:392px}}

        .mn .social-links{display:flex;align-items:center;gap:18px;color:#050e11}.mn .social-links .social-icon{width:23px;height:23px;display:inline-flex;align-items:center;justify-content:center}.mn .social-links svg{width:23px;height:23px;display:block}.mn .footbottom{min-height:57px}
        /* Final three-column company footer */
        .mn .footer{background:#fff;padding:78px 0 26px;border-top:1px solid #e9e9e9}
        .mn .footer-cols{display:grid;grid-template-columns:minmax(340px,1.6fr) minmax(185px,.8fr) minmax(260px,1fr);gap:clamp(30px,5vw,92px);align-items:start;padding-bottom:58px}
        .mn .footer-brand-area{min-width:0}
        .mn .footer-brandline{display:flex;align-items:center;gap:18px}
        .mn .footer-summary{font-size:15px;line-height:1.85;color:#596165;max-width:450px;margin:24px 0 18px}
        .mn .footer-affiliates{font-weight:750;font-size:13px;letter-spacing:.02em;margin-bottom:9px}
        .mn .footer-affiliate-list{display:flex;flex-direction:column;gap:7px;color:#636b6d;font-size:14px;line-height:1.55}
        .mn .footer-col{gap:16px}.mn .footer-col strong{font-size:18px;margin-bottom:8px}
        .mn .footer-contact a,.mn .footer-location{display:flex;align-items:flex-start;gap:12px;color:#49535a;font-size:15px;line-height:1.55;overflow-wrap:anywhere}
        .mn .footer-contact-icon{width:21px;height:21px;flex:0 0 21px;color:#0b2b46;margin-top:1px}
        .mn .footer-contact-icon svg{width:100%;height:100%;display:block}
        .mn .footer-contact a:hover{color:#0b2b46}
        .mn .footbottom{padding-top:19px;min-height:45px}
        @media(max-width:950px){.mn .footer-cols{grid-template-columns:1.4fr 1fr;gap:35px 40px}.mn .footer-contact{grid-column:2}.mn .footer-brand-area{grid-row:1 / span 2}}
        @media(max-width:650px){.mn .footer{padding-top:50px}.mn .footer-cols{grid-template-columns:1fr 1fr;gap:34px 20px;padding-bottom:36px}.mn .footer-brand-area{grid-column:1 / -1;grid-row:auto}.mn .footer-contact{grid-column:1 / -1}.mn .footer-brandline{gap:12px}.mn .footer-summary{margin-top:17px}.mn .footer-col strong{font-size:16px}.mn .footer-contact a,.mn .footer-location{font-size:14px}}

        @media(max-width:900px){.mn .programme-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mn .programme-head{grid-template-columns:1fr}.mn .programme-modal{padding:23px 19px}}


        /* Floating company highlights: intentionally distinct from the history timeline */
        .mn .why-section{padding:92px 0 112px;background:#fff}
        .mn .why-scene{position:relative;isolation:isolate;overflow:hidden;min-height:700px;background:radial-gradient(ellipse at 10% 85%,#fdecd9 0%,transparent 46%),radial-gradient(ellipse at 90% 75%,#e2d9ff 0%,transparent 46%),linear-gradient(135deg,#faf4f8 0%,#f5effb 60%,#f8f7ff 100%);border-radius:42px;width:min(1480px,calc(100% - 38px));margin:auto}
        .mn .why-orbit{position:absolute;border-radius:50%;pointer-events:none;border:2px solid rgba(152,140,204,.10);transform:rotate(-25deg);z-index:-1}
        .mn .why-orbit-one{width:880px;height:530px;top:-300px;left:-170px;box-shadow:0 0 0 45px rgba(255,255,255,.13),0 0 0 100px rgba(255,255,255,.09)}
        .mn .why-orbit-two{width:950px;height:590px;right:-350px;bottom:-365px;box-shadow:0 0 0 55px rgba(255,255,255,.16)}
        .mn .why-content{position:relative;padding:84px 0 82px}
        .mn .why-intro{max-width:760px;margin:0 auto;text-align:center}
        .mn .why-intro .eyebrow{color:#76669e;font-size:11px}
        .mn .why-intro h2{font-size:clamp(34px,4.7vw,62px);line-height:1.1;letter-spacing:-.065em;margin:20px 0 22px;font-weight:800}
        .mn .why-intro p{color:#656073;font-size:17px;margin:0 auto;max-width:570px}
        .mn .why-floating-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-top:76px;padding:16px 2px 20px}
        .mn .why-float{position:relative;min-height:246px;background:rgba(255,255,255,.94);border:1px solid rgba(255,255,255,.84);border-radius:26px;padding:25px 22px 23px;display:flex;flex-direction:column;align-items:flex-start;box-shadow:0 24px 60px rgba(71,56,111,.09),0 3px 14px rgba(71,56,111,.04);animation:mn-why-float 7s ease-in-out infinite;will-change:transform}
        .mn .why-float-two{animation-delay:-1.7s}.mn .why-float-three{animation-delay:-3.2s}.mn .why-float-four{animation-delay:-4.8s}
        .mn .why-symbol{height:43px;width:43px;border-radius:15px;background:#f3eeff;color:#7867aa;display:grid;place-items:center;font-size:27px;margin-bottom:22px}
        .mn .why-card-label{font-size:10px;font-weight:750;letter-spacing:.13em;color:#8a819a;margin-bottom:9px}
        .mn .why-float strong{font-size:clamp(20px,1.75vw,27px);line-height:1.15;letter-spacing:-.045em;color:#161126;overflow-wrap:anywhere}
        .mn .why-float .why-large{font-size:clamp(40px,4vw,56px)}
        .mn .why-card-caption{color:#777080;font-size:13px;line-height:1.4;margin-top:auto;padding-top:15px}
        @keyframes mn-why-float{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,-19px,0)}}
        @media(max-width:1020px){.mn .why-floating-cards{grid-template-columns:repeat(2,minmax(0,1fr));max-width:700px;margin:55px auto 0}.mn .why-scene{min-height:0}.mn .why-float{min-height:215px}}
        @media(max-width:580px){.mn .why-section{padding:58px 0}.mn .why-scene{width:calc(100% - 20px);border-radius:26px}.mn .why-content{padding:60px 0 45px}.mn .why-intro{text-align:left}.mn .why-intro h2{font-size:clamp(32px,8.7vw,44px)}.mn .why-intro p{font-size:15px}.mn .why-floating-cards{gap:13px;margin-top:36px}.mn .why-float{border-radius:20px;padding:17px 14px;min-height:200px}.mn .why-symbol{height:35px;width:35px;font-size:20px;border-radius:11px;margin-bottom:14px}.mn .why-float strong{font-size:18px}.mn .why-float .why-large{font-size:39px}.mn .why-card-label{font-size:9px}.mn .why-card-caption{font-size:11px}}
        @media(prefers-reduced-motion:reduce){.mn .why-float{animation:none;will-change:auto}}

        .mn .company-history-list{margin-top:45px;border-top:1px solid rgba(255,255,255,.25)}
        .mn .company-history-row{display:grid;grid-template-columns:55px 180px minmax(0,1fr);gap:22px;align-items:start;padding:22px 0;border-bottom:1px solid rgba(255,255,255,.17)}
        .mn .company-history-index{color:rgba(255,255,255,.35);font-size:12px;letter-spacing:.16em;padding-top:7px}
        .mn .company-history-row strong{font-size:22px;line-height:1.3;color:white}
        .mn .company-history-row p{margin:0;color:rgba(255,255,255,.74);font-size:16px;line-height:1.65}
        @media(max-width:720px){.mn .company-history-row{grid-template-columns:35px minmax(0,1fr);gap:10px 12px}.mn .company-history-row strong{font-size:19px}.mn .company-history-row p{grid-column:2;font-size:14px}}

/* About Us → History dropdown (homepage) */
.mn .mn-about-dropdown{position:relative;font:inherit}
.mn .mn-about-dropdown summary{display:flex;gap:7px;align-items:center;cursor:pointer;list-style:none;white-space:nowrap}
.mn .mn-about-dropdown summary::-webkit-details-marker{display:none}
.mn .mn-about-dropdown summary span{font-size:16px}
.mn .mn-about-submenu{position:absolute;top:calc(100% + 14px);left:0;z-index:70;min-width:178px;padding:9px;background:#fff;border:1px solid #dae0e2;border-radius:12px;box-shadow:0 12px 35px #061c2730;display:flex;flex-direction:column;gap:3px}
.mn .mn-about-submenu a{display:block;padding:10px 12px;border-radius:7px;white-space:nowrap;color:#091c24}
.mn .mn-about-submenu a:hover{background:#f0f3f4;text-decoration:none}
@media(max-width:850px){.mn .mn-about-submenu{position:static;box-shadow:none;border:none;padding:8px 0 5px 15px;background:transparent}}

      `}
        /* HISTORY_HOME_QUICK: compact teaser; detailed timeline lives at /history */
        .mn .homeHistoryQuick{padding:clamp(28px,4.2vw,58px);}
        .mn .homeHistoryQuick .history-head{margin-bottom:32px;}
        .mn .homeHistoryQuick .history-head .heading{font-size:clamp(38px,5vw,76px);}
        .mn .homeHistoryQuick .history-highlightRow{margin-bottom:28px;}
        .mn .homeHistoryQuickAction{text-align:center;}
        .mn .homeHistoryQuickAction a{display:inline-flex;gap:10px;align-items:center;background:#fff;color:#09131b;font-size:15px;font-weight:700;text-decoration:none;border-radius:999px;padding:15px 24px;transition:transform .2s ease,background .2s ease;}
        .mn .homeHistoryQuickAction a:hover{transform:translateY(-2px);background:#e5f0fc;}
        .mn .homeHistoryQuickAction a:focus-visible{outline:3px solid #8fbfff;outline-offset:4px;}
        @media(max-width:720px){.mn .homeHistoryQuick .history-highlightRow{grid-template-columns:1fr 1fr;gap:9px;}.mn .homeHistoryQuick .history-highlight{padding:16px 12px;}.mn .homeHistoryQuick .history-highlight strong{font-size:16px;}}
        @media(max-width:420px){.mn .homeHistoryQuick .history-highlightRow{grid-template-columns:1fr;}}
      </style>

      <header className="navbox">
        <div className="wrap navrow">
          <a href="/" className="brand" onClick={() => setMenuOpen(false)}>MONGOL NAMSHIN<em>.</em></a>
          <nav className={`navlinks${menuOpen ? " open" : ""}`} aria-label="Main navigation">
            <a href="/" onClick={() => setMenuOpen(false)}>{lang === "mn" ? "Нүүр" : lang === "en" ? "Home" : "홈"}</a>
            <a href="/tours" onClick={() => setMenuOpen(false)}>{d.nav[0]}</a>
            <details className="mn-about-dropdown">
              <summary>{d.nav[1]} <span aria-hidden="true">⌄</span></summary>
              <div className="mn-about-submenu">
                <a href="/about" onClick={() => setMenuOpen(false)}>{d.nav[1]}</a>
                <a href="/history" onClick={() => setMenuOpen(false)}>{d.nav[3]}</a>
              </div>
            </details>
            <a href="/services" onClick={() => setMenuOpen(false)}>{d.nav[2]}</a>
            <a href="/contact" onClick={() => setMenuOpen(false)}>{d.nav[4]}</a>
          </nav>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div className="lang" role="group" aria-label="Language">
              {LANGS.map((l) => <button key={l} type="button" className={lang===l?"selected":""} onClick={() => {setLang(l); try{localStorage.setItem("mn-lang",l)}catch{}}} aria-pressed={lang===l}>{l === "mn" ? "MN" : l === "en" ? "EN" : "한국어"}</button>)}
            </div>
            <button className="mobileMenu" type="button" aria-expanded={menuOpen} aria-label="Menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen?"×":"☰"}</button>
          </div>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap hero-inner">
          <div><div className="eyebrow">{d.heroTop}</div><div className="hero-brand">MONGOL NAMSHIN<span className="hero-dot">.</span></div></div>
          <div className="hero-right"><h1 id="hero-title">{d.hero[0]}<br/>{d.hero[1]}</h1><p>{d.heroText}</p></div>
        </div>
        <div className="hero-image" role="img" aria-label="Aircraft wing above the clouds"/>
        
      </section>

      <section className="content" id="tours">
        <div className="wrap">
          <div className="section-top"><div className="eyebrow">{d.featured}</div><div><h2 className="heading">{d.featureTitle}</h2></div></div>
          <div className="tourbar"><div className="eyebrow"><strong>0{active+1}</strong> / 03</div><div className="tourbuttons"><button type="button" aria-label={d.previous} onClick={()=>{setPaused(true);setActive((active+2)%3)}}>←</button><button type="button" aria-label={d.next} onClick={()=>{setPaused(true);setActive((active+1)%3)}}>→</button></div></div>
          <div className="gallery" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocusCapture={()=>setPaused(true)} onBlurCapture={(e)=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false)}}>
            {d.trip.map((t,i)=><div key={i} className={`panel${active===i?" current":""}`}>
              <img src={tourPhotos[i]} alt={t.title} loading="lazy"/>
              {active===i ? <div className="panel-content"><div className="eyebrow">{t.kind}</div><h3>{t.title}</h3><p>{t.date}</p><p>{t.route}</p><div className="price">{tourPrices[i]}</div><button type="button" onClick={()=>setModal(i)}>{d.view} ↗</button></div>
                : <button className="panel-preview" type="button" onClick={()=>{setPaused(true);setActive(i)}} aria-label={`${d.view}: ${t.title}`}><b>0{i+1}</b><span>{t.title}</span></button>}
            </div>)}
          </div>
        </div>
      </section>

      <section className="content services-showcase" id="services">
        <div className="wrap services-head">
          <div className="eyebrow">{d.servicesOverline}</div>
          <h2 className="heading">{d.servicesTitle}</h2>
          <p className="business-intro">{d.servicesIntro}</p>
        </div>
        <div className="services-marquee" aria-label={d.servicesTitle}>
          <div className="services-track">
            {[0, 1].map((copy) => (
              <div className="services-set" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                {d.services.map((service, i) => (
                  <article className="service-slide" key={`${copy}-${i}`}>
                    <div className={`service-visual visual-${i}`} aria-hidden="true">
                      <div className="service-widget">
                        <div className="service-widget-top"><span className="widget-dot"/><span className="widget-dot"/><span className="widget-dot"/><span className="widget-label">MONGOL NAMSHIN</span></div>
                        <div className="service-symbol">{["✈", "◇", "↗", "▥"][i]}</div>
                        <div className="service-meter"><span/><span/><span/></div>
                        <div className="service-widget-caption">{["TRAVEL & TOURISM", "KOREA PARTNERSHIP", "GLOBAL TRADE", "PROPERTY DEVELOPMENT"][i]}</div>
                      </div>
                    </div>
                    <div className="service-card-caption"><span>0{i+1} / 04</span><span>↗</span></div>
                    <h3>{service.title}</h3>
                    <p>{service.desc}</p>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="why-section" id="why-namshin" aria-labelledby="why-heading">
        <div className="why-scene">
          <div className="why-orbit why-orbit-one" aria-hidden="true" />
          <div className="why-orbit why-orbit-two" aria-hidden="true" />
          <div className="wrap why-content">
            <div className="why-intro">
              <div className="eyebrow">{lang === "mn" ? "ЯАГААД MONGOL NAMSHIN" : lang === "en" ? "WHY MONGOL NAMSHIN" : "몽골남신의 강점"}</div>
              <h2 id="why-heading">{lang === "mn" ? <>Хил дамнасан хамтын ажиллагаа.<br/>Олон жилийн туршлага.</> : lang === "en" ? <>Working across borders.<br/>Experience that connects.</> : <>국경을 잇는 협력.<br/>축적된 경험.</>}</h2>
              <p>{lang === "mn" ? "Аялал, үйлчилгээ, Монгол–Солонгосын хамтын ажиллагааг нэг дор." : lang === "en" ? "Bringing travel, services and Mongolia–Korea cooperation together." : "여행과 서비스, 한·몽 협력을 연결합니다."}</p>
            </div>
            <div className="why-floating-cards">
              <article className="why-float why-float-one">
                <span className="why-symbol" aria-hidden="true">✳</span>
                <span className="why-card-label">{lang === "mn" ? "ҮЙЛ АЖИЛЛАГААНЫ ЭХЛЭЛ" : lang === "en" ? "START OF OPERATIONS" : "사업 시작"}</span>
                <strong className="why-large">2005</strong>
                <span className="why-card-caption">{lang === "mn" ? "оноос" : lang === "en" ? "Since" : "년부터"}</span>
              </article>
              <article className="why-float why-float-two">
                <span className="why-symbol" aria-hidden="true">↗</span>
                <span className="why-card-label">{lang === "mn" ? "ХАМТЫН АЖИЛЛАГАА" : lang === "en" ? "COOPERATION" : "협력"}</span>
                <strong>{lang === "mn" ? "Монгол · БНСУ" : lang === "en" ? "Mongolia · Korea" : "몽골 · 한국"}</strong>
                <span className="why-card-caption">{lang === "mn" ? "Хил дамнасан түншлэл" : lang === "en" ? "Cross-border partnerships" : "국경을 잇는 파트너십"}</span>
              </article>
              <article className="why-float why-float-three">
                <span className="why-symbol" aria-hidden="true">✈</span>
                <span className="why-card-label">{lang === "mn" ? "АЯЛЛЫН БРЭНД" : lang === "en" ? "TRAVEL BRAND" : "여행 브랜드"}</span>
                <strong>Good Morning Tour</strong>
                <span className="why-card-caption">{lang === "mn" ? "Аялал жуулчлал" : lang === "en" ? "Travel & tourism" : "관광 서비스"}</span>
              </article>
              <article className="why-float why-float-four">
                <span className="why-symbol" aria-hidden="true">◇</span>
                <span className="why-card-label">{lang === "mn" ? "ОХИН КОМПАНИ" : lang === "en" ? "SUBSIDIARY" : "자회사"}</span>
                <strong>OGCT LLC</strong>
                <span className="why-card-caption">{lang === "mn" ? "Бизнес, хүний нөөцийн үйлчилгээ" : lang === "en" ? "Business & workforce services" : "비즈니스 · 인력 서비스"}</span>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="content history" id="history"><div className="wrap history-wrap">
        <div className="history-shell homeHistoryQuick">
          <div className="eyebrow">{d.historyOverline}</div>
          <div className="history-head">
            <h2 className="heading">{d.historyTitle}</h2>
            <p>{historyLead}</p>
          </div>
          <div className="history-highlightRow">
            {historyHighlights.map((item) => (
              <div className="history-highlight" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
          <div className="homeHistoryQuickAction">
            <a href="/history">{lang === "mn" ? "Түүхийг дэлгэрэнгүй үзэх" : lang === "en" ? "Explore our history" : "회사 연혁 자세히 보기"} <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div></section>

      <footer className="footer" id="contact"><div className="wrap">
        <div className="footer-cols">
          <div className="footer-brand-area">
            <div className="footer-brandline"><div className="footer-mark" aria-hidden="true">MN</div><div className="footbrand">MONGOL NAMSHIN<small>{d.footerDesc}</small></div></div>
            <p className="footer-summary">{lang === "mn" ? "Монгол Намшин ХХК нь аялал жуулчлал, бизнесийн хамтын ажиллагаа, экспорт–импортын зөвлөгөө, үл хөдлөх хөрөнгийн хөгжүүлэлтийн чиглэлээр үйл ажиллагаа явуулдаг." : lang === "en" ? "Mongol Namshin LLC works across tourism, business cooperation, import–export consulting and real estate development." : "몽골남신 유한회사는 관광, 비즈니스 협력, 수출입 컨설팅, 부동산 개발 분야에서 활동하고 있습니다."}</p>
            <p className="footer-affiliates">{lang === "mn" ? "Харьяа компани ба үйлчилгээ" : lang === "en" ? "Subsidiary & services" : "자회사 및 서비스"}</p>
            <div className="footer-affiliate-list"><span>OGCT LLC · Balida Casual Pub</span><span>EZ-VISA & TOUR · Good Morning Tour</span></div>
          </div>
          <div className="footer-col footer-pages"><strong>{lang === "mn" ? "Хуудас" : lang === "en" ? "Pages" : "바로가기"}</strong>
            <a href="/tours">{d.nav[0]}</a>
            <a href="/about">{d.nav[1]}</a>
            <a href="/services">{d.nav[2]}</a>
            <a href="/history">{d.nav[3]}</a>
            <a href="/contact">{lang === "mn" ? "Захиалгат аялал / Холбоо барих" : lang === "en" ? "Custom travel / Contact" : "맞춤여행 / 문의"}</a>
          </div>
          <div className="footer-col footer-contact"><strong>{d.nav[4]}</strong>
            <a href={`mailto:${companyEmail}`}><span className="footer-contact-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg></span><span>{companyEmail}</span></a>
            <a href={`tel:${companyPhone}`}><span className="footer-contact-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3.09 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72l.45 2.81a2 2 0 0 1-.57 1.74L8.1 11.13a16 16 0 0 0 4.77 4.77l1.86-1.86a2 2 0 0 1 1.74-.57l2.81.45A2 2 0 0 1 22 16.92Z"/></svg></span><span>+976 9462-0000</span></a>
            <div className="footer-location"><span className="footer-contact-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg></span><span>{lang === "mn" ? "Улаанбаатар, Монгол" : lang === "en" ? "Ulaanbaatar, Mongolia" : "몽골 울란바토르"}</span></div>
          </div>
        </div>
        <div className="footbottom"><span>© 2026 MONGOL NAMSHIN</span><div className="social-links" aria-label="Social media profiles"><span className="social-icon" title="Instagram — link pending" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="18" cy="6" r="1" fill="currentColor" stroke="none"/></svg></span><span className="social-icon" title="Facebook — link pending" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.9 3.77-3.9 1.1 0 2.25.2 2.25.2v2.47H15.2c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z"/></svg></span></div></div>
      </div></footer>

      {modal !== null && <div className="modal-backdrop" role="presentation" onClick={()=>setModal(null)}><div className="modal-body" role="dialog" aria-modal="true" aria-label={d.trip[modal].title} onClick={e=>e.stopPropagation()}><button className="modal-close" type="button" onClick={()=>setModal(null)} aria-label={d.close}>×</button><div className="eyebrow">{d.trip[modal].kind}</div><h3>{d.trip[modal].title}</h3><p>{d.trip[modal].detail}</p><p>{d.trip[modal].date}</p><p>{d.trip[modal].route}</p><div className="price">{tourPrices[modal]}</div><p style={{color:"#777"}}>{d.air}</p><p style={{fontSize:13}}>{d.featureDesc}</p><a href={tourLinks[modal]} target="_blank" rel="noreferrer">{d.source} ↗</a></div></div>}
    </main>
  );
}
