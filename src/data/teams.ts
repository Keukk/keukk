// 협상 시뮬레이터: 6팀 아티스트 데이터 모델
// hiddenInterests, strategyHint, twist, sampleAgreement은 학생에게 직접 노출되지 않고
// 서버(functions/api/chat, functions/api/session/complete)의 시스템 프롬프트/채점 근거로만 사용된다.

export interface BudgetItem {
  id: string;
  label: string;
  cost: number; // 포인트. 음수는 출연료 절감(할인) 효과.
  note?: string;
}

export interface TwistEvent {
  trigger: string; // 학생에게 보여지는 발생 조건 설명
  description: string; // 돌발 상황 안내 문구
  newOptions: string[]; // 돌발 상황 이후 열리는 새로운 협상 가능성
}

export interface TeamTheme {
  primary: string;
  secondary: string;
  bg: string;
  bgSoft: string;
  text: string;
}

export interface TeamConfig {
  id: string;
  name: string;
  category: string; // 카드에 노출되는 짧은 콘셉트 (성별 구분 문구 없이)
  tagline: string;
  description: string;
  managerTitle: string; // 상대 역할
  tone: string; // 상대 말투/태도 (시스템 프롬프트용)
  theme: TeamTheme;
  negotiationItems: string[]; // 학생에게 보이는 협상 항목
  hiddenInterests: string[]; // 숨은 관심사 (AI 상대만 인지)
  strategyHint: string; // 효과적인 협상 전략 (교사 참고용)
  twist: TwistEvent;
  baseFeeRange: [number, number];
  budgetItems: BudgetItem[];
  sampleAgreement: string;
}

export const TOTAL_BUDGET = 300;

// 학생 발화(user turn) 기준. 이 턴 수 이후 돌발 상황이 발생한다.
export const NEGOTIATION_TWIST_AT_TURN = 3;

// 학생 발화 기준 최대 대화 턴 수. Claude API 비용이 무한정 늘어나는 것을 막기 위한 상한선으로,
// 이 턴을 넘기면 서버가 API를 호출하지 않고 최종 제안 제출을 안내하는 문구만 돌려준다.
export const NEGOTIATION_MAX_TURNS = 15;

export const TEAMS: TeamConfig[] = [
  {
    id: "promise-five",
    name: "프로미스파이브",
    category: "청량 5인조",
    tagline: "청량 에너지로 축제를 채운다!",
    description:
      "신곡 챌린지와 팬서비스로 인기 상승 중인 5인조 그룹. 학생 참여형 무대를 좋아하고 밝고 친근한 이미지가 강점.",
    managerTitle: "프로미스파이브 담당 매니저",
    tone: "친근하고 상냥하지만, 홍보 효과와 조건은 꼼꼼히 계산해서 확인한다.",
    theme: {
      primary: "#ff6fa5",
      secondary: "#4fd1c5",
      bg: "#fff5f9",
      bgSoft: "#ffe3ee",
      text: "#7a1f47",
    },
    negotiationItems: [
      "출연료",
      "공연 곡 수",
      "신곡 챌린지 촬영",
      "학생 사진 촬영",
      "학교 공식 계정 홍보",
      "공연 영상 공개 범위",
    ],
    hiddenInterests: [
      "출연료뿐 아니라 신곡 홍보가 매우 중요하다",
      "전교생 사진 촬영은 부담스럽지만 대표 학생 촬영(15명 내외)은 가능하다",
      "학교 공식 계정에서 챌린지 영상을 홍보해주면 출연료를 양보할 수 있다",
    ],
    strategyHint: "홍보와 팬 참여를 출연료와 교환한다",
    twist: {
      trigger: "협상이 어느 정도 진행되면 발생",
      description: "프로미스파이브의 신곡 챌린지가 갑자기 온라인에서 유행하기 시작했습니다.",
      newOptions: [
        "출연료 대신 챌린지 홍보 확대",
        "전체 사진 대신 대표 학생 사진",
        "신곡 공식 영상 제작",
      ],
    },
    baseFeeRange: [200, 280],
    budgetItems: [
      { id: "base_fee", label: "기본 출연료", cost: 240, note: "200~280 사이 협상 가능" },
      { id: "extra_song", label: "공연 곡 수 추가 (곡당)", cost: 10 },
      { id: "challenge_shoot", label: "신곡 챌린지 촬영", cost: 20, note: "학교 공식 계정 홍보 제공 시 무료로 절충 가능" },
      { id: "photo_all", label: "전교생 사진 촬영", cost: 40 },
      { id: "photo_rep", label: "대표 학생 사진 촬영(15명)", cost: 15 },
      { id: "video_release", label: "공연 영상 공개 범위 확대", cost: 10 },
      { id: "school_promo", label: "학교 공식 계정 홍보 제공", cost: 0, note: "학교가 제공, 출연료 절감 카드로 활용 가능" },
    ],
    sampleAgreement:
      "출연료 280만 포인트 상당(약 240~280포인트), 네 곡 공연, 대표 학생 15명과 사진 촬영, 신곡 챌린지 영상 제작 및 학교 공식 계정 게시",
  },
  {
    id: "corti-soo",
    name: "코르티수",
    category: "퍼포먼스 5인조",
    tagline: "완벽한 칼군무에는 완벽한 무대가 필요하다!",
    description: "강렬한 퍼포먼스와 화려한 무대 연출로 주목받는 5인조 그룹. 공연 영상 조회 수가 높다.",
    managerTitle: "코르티수 소속사 공연기획실장",
    tone: "전문적이고 계약 조건과 시설 기준에 엄격하다.",
    theme: {
      primary: "#2b2e6b",
      secondary: "#7c3aed",
      bg: "#f4f3fb",
      bgSoft: "#e3ddf7",
      text: "#1f1a4d",
    },
    negotiationItems: [
      "출연료",
      "무대 크기",
      "조명과 LED 화면",
      "리허설 시간",
      "경호 인력",
      "공식 공연 영상",
    ],
    hiddenInterests: [
      "출연료보다 무대 완성도와 공연 영상의 품질을 훨씬 중요하게 생각한다",
      "리허설 시간이 충분히 확보되면 출연료를 일부 양보할 수 있다",
      "팬 사인회는 어렵지만 공연 후 학생회 인터뷰는 가능하다",
    ],
    strategyHint: "장비·리허설·안전을 묶어 제안한다",
    twist: {
      trigger: "협상이 어느 정도 진행되면 발생",
      description: "신곡 무대를 공연하려면 학교에 없는 대형 LED 화면이 추가로 필요하다는 연락이 왔습니다.",
      newOptions: [
        "공연 곡 수를 줄이고 무대 장비 강화",
        "출연료 일부를 장비 대여비로 전환",
        "방송반이 공식 퍼포먼스 영상 제작",
      ],
    },
    baseFeeRange: [220, 300],
    budgetItems: [
      { id: "base_fee", label: "기본 출연료", cost: 260, note: "220~300 사이 협상 가능" },
      { id: "stage_size", label: "무대 크기 확대", cost: 30 },
      { id: "led_screen", label: "대형 LED 화면", cost: 40 },
      { id: "rehearsal", label: "리허설 시간 연장(90분)", cost: 20, note: "충분히 보장하면 출연료 절감 여지" },
      { id: "security", label: "경호 인력 추가", cost: 20 },
      { id: "official_video", label: "공식 공연 영상 촬영", cost: 0, note: "학교 방송반이 제공 가능" },
    ],
    sampleAgreement:
      "출연료 290포인트 상당, 30분 공연, 리허설 90분 보장, 방송반의 공식 공연 영상 제작, 학생회 인터뷰 진행",
  },
  {
    id: "asdf",
    name: "ASDF",
    category: "라이브 4인조 밴드",
    tagline: "우리가 원하는 건 화려한 립싱크가 아니라 진짜 라이브!",
    description: "학교 축제 무대에서 인기를 얻고 있는 신예 4인조 밴드. 라이브 실력에 자부심이 크다.",
    managerTitle: "ASDF 밴드 매니저",
    tone: "자유롭고 편안하게 대화하지만 음악적 조건(음향, 라이브 품질)에는 단호하다.",
    theme: {
      primary: "#ff7849",
      secondary: "#ffb347",
      bg: "#fff8f2",
      bgSoft: "#ffe4cc",
      text: "#7a3400",
    },
    negotiationItems: [
      "출연료",
      "음향 장비",
      "악기 운송",
      "사운드 체크 시간",
      "공연 곡 수",
      "라이브 영상 촬영권",
    ],
    hiddenInterests: [
      "출연료보다 좋은 품질의 라이브 영상을 확보하는 것이 더 중요하다",
      "학교 방송반의 촬영·음향 실력이 좋다면 출연료를 양보할 수 있다",
      "정해진 세트리스트에 학교 신청곡을 한 곡 추가하는 것은 가능하다",
    ],
    strategyHint: "음향과 라이브 영상 품질을 보장한다",
    twist: {
      trigger: "협상이 어느 정도 진행되면 발생",
      description: "학교 주변 소음 문제로 야외 무대의 음량을 낮춰야 한다는 요청이 들어왔습니다.",
      newOptions: [
        "체육관 실내 무대로 변경",
        "어쿠스틱 공연 추가",
        "공연 시간을 앞당겨 음량 제한 해결",
      ],
    },
    baseFeeRange: [180, 250],
    budgetItems: [
      { id: "base_fee", label: "기본 출연료", cost: 210, note: "180~250 사이 협상 가능" },
      { id: "sound_gear", label: "음향 장비 고급화", cost: 30 },
      { id: "instrument_transport", label: "악기 운송 지원", cost: 15 },
      { id: "soundcheck", label: "사운드 체크 시간 연장", cost: 10 },
      { id: "extra_song", label: "공연 곡 수 추가(곡당)", cost: 10 },
      { id: "live_video_rights", label: "라이브 영상 촬영권(방송반)", cost: 0, note: "영상 품질이 핵심 관심사" },
    ],
    sampleAgreement:
      "출연료 210포인트 상당, 체육관 실내 무대, 방송반 라이브 영상 촬영, 신청곡 1곡 추가",
  },
  {
    id: "day4",
    name: "데이포",
    category: "감성 4인조 밴드",
    tagline: "축제의 마지막은 모두가 함께 부르는 떼창으로!",
    description: "감성적인 노래와 라이브 공연으로 유명한 4인조 밴드. 관객과 함께 만드는 무대를 선호한다.",
    managerTitle: "데이포 매니저",
    tone: "예의 바르고 차분하지만 공연 시간이 축소되는 것을 싫어한다.",
    theme: {
      primary: "#4a7c59",
      secondary: "#d4a373",
      bg: "#f6faf5",
      bgSoft: "#e2eeda",
      text: "#2f4a37",
    },
    negotiationItems: [
      "공연 시간",
      "공연 순서",
      "사운드 체크",
      "학생 떼창곡",
      "앙코르 공연",
      "어쿠스틱 무대 여부",
    ],
    hiddenInterests: [
      "출연료보다 공연 시간을 충분히 확보하는 것이 훨씬 중요하다",
      "마지막 순서와 앙코르 공연을 선호한다",
      "어쿠스틱 공연으로 전환하면 비용(출연료)을 낮출 수 있다",
    ],
    strategyHint: "공연 시간과 공연 형태를 조정한다",
    twist: {
      trigger: "협상이 어느 정도 진행되면 발생",
      description: "학교 사정으로 축제 종료 시간이 30분 앞당겨졌습니다.",
      newOptions: [
        "공연 곡 수 조정",
        "점심시간 어쿠스틱 공연 추가",
        "앙코르 대신 학생 합창 무대 진행",
      ],
    },
    baseFeeRange: [190, 260],
    budgetItems: [
      { id: "base_fee", label: "기본 출연료", cost: 220, note: "190~260 사이 협상 가능" },
      { id: "extra_time", label: "공연 시간 연장(10분당)", cost: 15 },
      { id: "encore", label: "앙코르 공연 추가", cost: 20 },
      { id: "last_order", label: "마지막 순서 보장", cost: 10 },
      { id: "acoustic_switch", label: "어쿠스틱 공연으로 전환", cost: -20, note: "비용 절감 카드" },
    ],
    sampleAgreement:
      "출연료 200포인트 상당, 마지막 순서 보장, 공연 시간 30분, 학생 떼창곡 2곡, 앙코르 대신 학생 합창 무대",
  },
  {
    id: "girls-era",
    name: "소녀시절",
    category: "레전드 8인조",
    tagline: "세대를 뛰어넘는 레전드가 다시 모인다!",
    description: "특별한 날에만 완전체 무대를 선보이는 8인조 레전드 그룹. 상징성과 품격을 중요하게 여긴다.",
    managerTitle: "소녀시절 총괄 매니저",
    tone: "품위 있고 신중하며, 제안의 명분과 의미를 중요하게 확인한다.",
    theme: {
      primary: "#c9a227",
      secondary: "#7b1e3a",
      bg: "#fbf8ee",
      bgSoft: "#f0e3bd",
      text: "#5c3d0a",
    },
    negotiationItems: [
      "출연 멤버 수",
      "히트곡 메들리",
      "공연 시간",
      "학생과의 합동 무대",
      "기념 인터뷰",
      "촬영과 방송 공개",
    ],
    hiddenInterests: [
      "높은 출연료보다 '특별한 재결합 무대'라는 명분과 상징성을 훨씬 중요하게 생각한다",
      "전 멤버 출연은 어렵지만 일부 멤버로 구성된 특별 유닛 공연은 가능하다",
      "교사와 학생이 함께 참여하는 무대에 관심이 크다",
    ],
    strategyHint: "특별한 무대의 명분과 상징성을 강조한다",
    twist: {
      trigger: "협상이 어느 정도 진행되면 발생",
      description: "멤버 한 명이 촬영 일정 때문에 축제 당일 참석하기 어렵게 되었습니다.",
      newOptions: [
        "참석 가능한 멤버 중심의 특별 유닛 구성",
        "사전 촬영 영상과 현장 공연 결합",
        "교사·학생 합동 히트곡 무대",
      ],
    },
    baseFeeRange: [280, 350],
    budgetItems: [
      { id: "base_fee", label: "기본 출연료", cost: 310, note: "280~350 사이 협상 가능" },
      { id: "extra_member", label: "출연 멤버 추가(1인당)", cost: 25 },
      { id: "medley", label: "히트곡 메들리 추가", cost: 15 },
      { id: "joint_stage", label: "학생 합동 무대", cost: 10 },
      { id: "interview", label: "기념 인터뷰 및 방송 공개", cost: 0, note: "학교 홍보 효과, 비용 없음" },
    ],
    sampleAgreement:
      "출연료 300포인트 상당, 참석 가능 멤버 6인 특별 유닛, 히트곡 메들리, 교사·학생 합동 무대, 기념 인터뷰 진행",
  },
  {
    id: "smallbang",
    name: "스몰뱅",
    category: "전설의 4인조",
    tagline: "전설의 컴백 무대를 우리 학교에서!",
    description: "화려한 공연과 독보적인 무대 장악력으로 유명한 4인조 그룹. 컴백을 앞두고 있어 화제성이 크다.",
    managerTitle: "스몰뱅 소속사 공연기획실장",
    tone: "요구 수준이 높고 단호하지만, 큰 홍보 효과가 걸리면 태도가 유연해진다.",
    theme: {
      primary: "#1a1a2e",
      secondary: "#ff3355",
      bg: "#f4f4f8",
      bgSoft: "#dcdce8",
      text: "#141428",
    },
    negotiationItems: [
      "출연료",
      "특수 효과",
      "무대 안전",
      "독점 공연 영상",
      "굿즈 판매",
      "생중계와 홍보",
    ],
    hiddenInterests: [
      "컴백 화제성과 독점 영상의 품질을 매우 중요하게 생각한다",
      "공식 굿즈 판매 수익을 학교와 배분하면 출연료를 낮출 수 있다",
      "학교 축제가 '컴백 첫 무대'로 홍보되면 조건을 크게 조정할 수 있다",
    ],
    strategyHint: "독점 콘텐츠·굿즈·홍보 효과를 활용한다",
    twist: {
      trigger: "협상이 어느 정도 진행되면 발생",
      description: "소방 안전 문제로 불꽃과 화염 특수 효과를 사용할 수 없게 되었습니다.",
      newOptions: [
        "불꽃 대신 레이저·조명·영상 효과 사용",
        "굿즈 수익 배분",
        "학교 방송반과 컴백 무대 독점 영상 제작",
      ],
    },
    baseFeeRange: [260, 340],
    budgetItems: [
      { id: "base_fee", label: "기본 출연료", cost: 300, note: "260~340 사이 협상 가능" },
      { id: "special_effect", label: "특수 효과(레이저·조명)", cost: 30 },
      { id: "stage_safety", label: "무대 안전 인력", cost: 20 },
      { id: "exclusive_video", label: "독점 공연 영상권", cost: 0, note: "학교 홍보 효과, 비용 없음" },
      { id: "goods_revenue_share", label: "굿즈 수익 배분 제공", cost: -30, note: "비용 절감 카드" },
    ],
    sampleAgreement:
      "출연료 280포인트 상당, 레이저·조명 특수 효과, 무대 안전 인력 배치, '컴백 첫 무대'로 학교 홍보, 굿즈 수익 일부 배분",
  },
];

export function getTeamById(id: string): TeamConfig | undefined {
  return TEAMS.find((t) => t.id === id);
}

// 과정 기반 평가 루브릭 (모든 팀 공통, 최종 계약 유불리와 무관하게 적용)
export const RUBRIC_CRITERIA = [
  { id: "hidden_interest", label: "상대의 숨은 관심사를 질문으로 파악했는가" },
  { id: "review_offer", label: "상대의 제안을 정확하게 검토했는가" },
  { id: "priority_limit", label: "자신의 우선순위와 양보 한계를 지켰는가" },
  { id: "conditional_concession", label: "조건부 양보를 사용했는가" },
  { id: "creative_option", label: "새로운 결합 대안을 만들었는가" },
  { id: "final_check", label: "최종 계약 내용을 구체적으로 확인했는가" },
] as const;

export type RubricCriterionId = (typeof RUBRIC_CRITERIA)[number]["id"];
