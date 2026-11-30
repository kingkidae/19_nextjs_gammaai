export type Format = "presentation" | "document" | "carousel" | "webpage";

export type Slide = {
  layout: "cover" | "bullets" | "stats" | "quote" | "closing";
  title: string;
  subtitle?: string;
  bullets?: string[];
  stats?: { value: string; label: string }[];
  image?: boolean; // true면 템플릿의 imageQuery로 받은 사진을 순서대로 사용
  imageQuery?: string; // AI 생성 슬라이드: 슬라이드별 사진 검색어
};

export type Theme = { bg: string; fg: string; muted: string; accent: string; accentFg: string; serif?: boolean };

export type Template = {
  slug: string;
  name: string;
  format: Format;
  categories: string[];
  topics: string[];
  imageQuery: string;
  theme: Theme;
  slides: Slide[];
};

export const FORMATS: { value: Format | "all"; label: string }[] = [
  { value: "all", label: "모든 형식" },
  { value: "presentation", label: "프레젠테이션" },
  { value: "document", label: "문서" },
  { value: "carousel", label: "소셜 캐러셀" },
  { value: "webpage", label: "웹 페이지" },
];
export const CATEGORIES = ["수업", "제안서", "마케팅 자료", "보고서", "피치덱", "트레이닝", "이벤트", "비즈니스 계획"];
export const TOPICS = ["비즈니스", "교육", "예술", "과학", "데이터 및 분석", "자연", "재무"];

export const templates: Template[] = [
  {
    slug: "seochon",
    name: "Seochon",
    format: "presentation",
    categories: ["수업", "이벤트"],
    topics: ["예술", "교육"],
    imageQuery: "korean traditional house",
    theme: { bg: "#f4efe6", fg: "#2b2a26", muted: "#6f6a5e", accent: "#b5452b", accentFg: "#ffffff", serif: true },
    slides: [
      { layout: "cover", title: "변화, 소속, 그리고 머무름", subtitle: "서촌 골목에서 만나는 한옥과 사람들의 이야기", image: true },
      { layout: "bullets", title: "오늘 함께 걸을 길", bullets: ["통인시장에서 시작하는 아침", "한옥 골목의 지붕선 읽기", "작은 책방과 공방 둘러보기", "인왕산 자락에서 마무리"], image: true },
      { layout: "stats", title: "숫자로 보는 서촌", stats: [{ value: "600+", label: "보존된 한옥" }, { value: "1.2km", label: "산책 코스" }, { value: "40곳", label: "독립 공방" }] },
      { layout: "quote", title: "“골목은 천천히 걸을 때 비로소 말을 건다.”", subtitle: "서촌 주민 인터뷰 중", image: true },
      { layout: "closing", title: "다음 주에 다시 만나요", subtitle: "질문은 언제든 편하게 남겨 주세요" },
    ],
  },
  {
    slug: "rally",
    name: "Rally",
    format: "presentation",
    categories: ["피치덱", "제안서", "비즈니스 계획"],
    topics: ["비즈니스", "재무"],
    imageQuery: "startup team office",
    theme: { bg: "#0d1133", fg: "#ffffff", muted: "#a8b0d8", accent: "#f5d90a", accentFg: "#0d1133" },
    slides: [
      { layout: "cover", title: "첫 30일을 장악하라", subtitle: "2027 시리즈 A 투자 제안서", image: true },
      { layout: "bullets", title: "우리가 푸는 문제", bullets: ["중소 팀의 70%가 온보딩에 한 달 이상 소요", "흩어진 문서와 반복되는 질문", "신규 입사자의 조기 이탈 증가"], image: true },
      { layout: "stats", title: "트랙션", stats: [{ value: "320%", label: "전년 대비 매출 성장" }, { value: "1,400", label: "유료 고객사" }, { value: "96%", label: "고객 유지율" }] },
      { layout: "bullets", title: "투자금 사용 계획", bullets: ["제품 개발 45%", "영업 및 마케팅 35%", "인재 채용 20%"] },
      { layout: "closing", title: "함께 성장할 파트너를 찾습니다", subtitle: "invest@rally.example" },
    ],
  },
  {
    slug: "jeju",
    name: "Jeju",
    format: "document",
    categories: ["보고서", "이벤트"],
    topics: ["자연"],
    imageQuery: "jeju island",
    theme: { bg: "#0f3b47", fg: "#f2fbfb", muted: "#a5cfd3", accent: "#ff8a5b", accentFg: "#0f3b47" },
    slides: [
      { layout: "cover", title: "불이 만든 섬 제주", subtitle: "화산이 빚은 풍경을 따라가는 3박 4일 여행 가이드", image: true },
      { layout: "bullets", title: "꼭 가봐야 할 곳", bullets: ["성산일출봉의 해돋이", "만장굴 용암 동굴 탐험", "사려니숲길 산책", "협재 해변의 노을"], image: true },
      { layout: "stats", title: "제주 한눈에 보기", stats: [{ value: "1,950m", label: "한라산 높이" }, { value: "368개", label: "오름" }, { value: "4계절", label: "여행하기 좋은 섬" }] },
      { layout: "quote", title: "“바람, 돌, 그리고 바다. 제주는 그 셋으로 충분하다.”", subtitle: "여행자 노트", image: true },
      { layout: "closing", title: "즐거운 여행 되세요", subtitle: "안전 수칙과 날씨를 꼭 확인하세요" },
    ],
  },
  {
    slug: "mulgyeol",
    name: "Mulgyeol",
    format: "presentation",
    categories: ["수업", "트레이닝"],
    topics: ["교육", "예술"],
    imageQuery: "latte art coffee",
    theme: { bg: "#e9d3bf", fg: "#3b2216", muted: "#7a5544", accent: "#7b3f22", accentFg: "#ffffff", serif: true },
    slides: [
      { layout: "cover", title: "홈 카페 기초반", subtitle: "집에서 시작하는 첫 라떼 아트", image: true },
      { layout: "bullets", title: "준비물", bullets: ["에스프레소 머신 또는 모카포트", "우유 스티밍 피처", "신선한 원두 18g", "우유 200ml"], image: true },
      { layout: "bullets", title: "하트 그리기 3단계", bullets: ["우유를 높이에서 천천히 붓기", "피처를 내려 하얀 원 만들기", "위로 끌어올리며 마무리"] },
      { layout: "quote", title: "“완벽한 한 잔보다 즐거운 백 잔이 중요해요.”", subtitle: "바리스타 강사", image: true },
      { layout: "closing", title: "수고하셨습니다", subtitle: "다음 시간: 로제타 패턴" },
    ],
  },
  {
    slug: "science-class",
    name: "가족 과학교실",
    format: "carousel",
    categories: ["수업", "이벤트"],
    topics: ["과학", "교육"],
    imageQuery: "science experiment kids",
    theme: { bg: "#ece8fb", fg: "#2a2457", muted: "#625c94", accent: "#7a5af5", accentFg: "#ffffff" },
    slides: [
      { layout: "cover", title: "손으로 만지며 배우는 과학", subtitle: "주말 가족 과학교실 안내", image: true },
      { layout: "bullets", title: "이번 주 실험", bullets: ["화산 폭발 만들기", "무지개 밀도탑 쌓기", "풍선 로켓 발사"], image: true },
      { layout: "stats", title: "프로그램 정보", stats: [{ value: "90분", label: "수업 시간" }, { value: "8가족", label: "회차당 정원" }, { value: "무료", label: "참가비" }] },
      { layout: "quote", title: "“왜?라고 묻는 순간 과학이 시작돼요.”", subtitle: "과학교실 선생님", image: true },
      { layout: "closing", title: "지금 신청하세요", subtitle: "매주 토요일 오전 10시" },
    ],
  },
  {
    slug: "ttalba",
    name: "Ttalba",
    format: "webpage",
    categories: ["마케팅 자료", "제안서"],
    topics: ["비즈니스", "데이터 및 분석"],
    imageQuery: "milk product",
    theme: { bg: "#ffe14d", fg: "#1a1a1a", muted: "#5b4f12", accent: "#e8336d", accentFg: "#ffffff" },
    slides: [
      { layout: "cover", title: "신상품 몽글몽글 우유", subtitle: "2027 봄 런칭 캠페인 기획안", image: true },
      { layout: "bullets", title: "타깃 고객", bullets: ["20~30대 1인 가구", "건강한 아침을 찾는 직장인", "SNS로 정보를 얻는 소비자"], image: true },
      { layout: "stats", title: "캠페인 목표", stats: [{ value: "2배", label: "브랜드 인지도" }, { value: "50만", label: "SNS 도달" }, { value: "15%", label: "시장 점유율" }] },
      { layout: "bullets", title: "채널 전략", bullets: ["인스타그램 릴스 챌린지", "편의점 1+1 프로모션", "인플루언서 협업"] },
      { layout: "closing", title: "몽글몽글한 아침을 함께", subtitle: "마케팅팀 · 2027.03" },
    ],
  },
];

export function getTemplate(slug: string) {
  return templates.find((t) => t.slug === slug);
}
