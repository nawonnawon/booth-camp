/* =========================================================================
 * TRANSLATOR BOOT CAMP — 게임 산업 뉴스
 * 정적 큐레이션 데이터. (브라우저에서 직접 외부 RSS를 부르면 CORS로 막히므로
 *  신뢰할 수 있는 출처 링크를 큐레이션해 둡니다. SOURCES의 링크에서 항상
 *  최신 헤드라인을 직접 확인하세요.)
 * ======================================================================= */

// 통역사가 매일 헤드라인을 확인하기 좋은 주요 게임 산업 매체
const NEWS_SOURCES = [
  { name: "GamesIndustry.biz", desc: "글로벌 게임 산업·비즈니스 분석 (영어)", url: "https://www.gamesindustry.biz/" },
  { name: "Game Developer",    desc: "개발자 관점의 심층 기사 (영어)",       url: "https://www.gamedeveloper.com/" },
  { name: "Polygon",           desc: "게임 문화·리뷰·업계 소식 (영어)",      url: "https://www.polygon.com/" },
  { name: "IGN",               desc: "신작·트레일러·업계 뉴스 (영어)",       url: "https://www.ign.com/" },
  { name: "인벤 (Inven)",      desc: "국내 게임 뉴스·커뮤니티 (한국어)",     url: "https://www.inven.co.kr/webzine/news/" },
  { name: "게임메카",          desc: "국내 게임 산업 뉴스 (한국어)",         url: "https://www.gamemeca.com/" },
  { name: "디스이즈게임",      desc: "국내 게임 개발·산업 심층 (한국어)",    url: "https://www.thisisgame.com/" },
];

// 통역 학습용으로 자주 등장하는 토픽을 정리한 큐레이션 카드.
// (실시간 기사가 아니라 '학습용 주제 + 핵심 표현' 묶음입니다.)
const NEWS_TOPICS = [
  {
    tag: "비즈니스",
    title: "퍼블리싱 & 라이브 서비스",
    summary: "글로벌 출시(global launch), 지역 퍼블리싱 계약, 라이브 운영(LiveOps) 이슈는 통역 자리에서 매우 자주 등장합니다.",
    phrases: [
      ["우리는 해당 지역 퍼블리싱 계약을 체결했습니다.", "We've signed a publishing deal for that region."],
      ["글로벌 출시는 다음 분기로 잡혀 있습니다.", "The global launch is scheduled for next quarter."],
    ],
    link: "https://www.gamesindustry.biz/",
  },
  {
    tag: "기술",
    title: "엔진 · 그래픽 · AI 도구",
    summary: "언리얼/유니티 엔진 업데이트, 실시간 렌더링, 생성형 AI 파이프라인 도입 등 기술 토픽은 아트·엔지니어링 통역의 단골 주제입니다.",
    phrases: [
      ["이번 빌드는 엔진 업그레이드 후 성능이 개선됐습니다.", "Performance improved after the engine upgrade in this build."],
      ["AI 도구를 에셋 제작 파이프라인에 도입하고 있습니다.", "We're integrating AI tools into the asset pipeline."],
    ],
    link: "https://www.gamedeveloper.com/",
  },
  {
    tag: "시장",
    title: "지표 · 매출 · 유저 동향",
    summary: "분기 실적 발표, DAU/리텐션 변화, 모바일·콘솔 시장 트렌드. 숫자를 정확히 옮기는 연습이 중요합니다.",
    phrases: [
      ["이번 분기 매출이 예상치를 웃돌았습니다.", "Revenue beat our forecast this quarter."],
      ["업데이트 이후 7일 리텐션이 소폭 하락했습니다.", "Day-7 retention dipped slightly after the update."],
    ],
    link: "https://www.polygon.com/",
  },
  {
    tag: "이스포츠",
    title: "이스포츠 & 대회 운영",
    summary: "PUBG·LoL 등 글로벌 대회는 실시간 통역 수요가 큽니다. 경기·중계 용어에 익숙해지면 큰 무기가 됩니다.",
    phrases: [
      ["다음 경기는 결승 진출을 가르는 한 판입니다.", "The next match decides who advances to the finals."],
      ["자기장이 좁혀지면서 교전이 잦아지고 있습니다.", "Fights are picking up as the blue zone closes in."],
    ],
    link: "https://www.ign.com/",
  },
  {
    tag: "현지화",
    title: "현지화(L10n) & 문화화",
    summary: "단순 번역을 넘어 문화에 맞춘 현지화는 통역사의 핵심 부가가치입니다. 톤·뉘앙스·문화 코드를 함께 옮기세요.",
    phrases: [
      ["9개 언어 현지화가 동시에 진행 중입니다.", "Localization for nine languages is underway."],
      ["이 표현은 문화적으로 다르게 받아들여질 수 있습니다.", "This phrase may land differently across cultures."],
    ],
    link: "https://www.thisisgame.com/",
  },
];
