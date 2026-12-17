export interface ArchiveImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}

export type DevelopmentStatus = "initial-complete" | "ongoing";

export interface ProjectPhase {
  id: string;
  title: string;
  journeyTitle: string;
  period: { start: string; end?: string };
  status: DevelopmentStatus;
  trainingId?: string;
  description?: string;
}

export interface Project {
  slug: string;
  name: string;
  korean: string;
  field: string;
  summary: string;
  period: { start: string; end?: string };
  trainingId?: string;
  phases?: readonly ProjectPhase[];
  team: string;
  role: string;
  journey?: { summary: string; role: string };
  stack: string[];
  github: string;
  service?: string;
  deployment: "development" | "ended";
  cover: ArchiveImage;
  gallery: ArchiveImage[];
  problem: string;
  contributions: string[];
  features: string[];
  serviceFlow: string;
  architectureSource: string;
  architecture: string;
  database: string;
  decisions: string[];
  implementation: string[];
  evidence: { label: string; path: string }[];
}

const organization = "https://github.com/likelion-backendschool-9th";
const image = (name: string, width: number, height: number, caption: string, alt: string): ArchiveImage =>
  ({ src: `/images/projects/${name.split("-")[0]}/${name}.webp`, width, height, caption, alt });

const pawmentoPhases: readonly [ProjectPhase, ...ProjectPhase[]] = [
  {
    id: "initial-development",
    title: "초기 서비스 개발",
    journeyTitle: "PawMento 1차 개발",
    period: { start: "2026-11-12", end: "2026-12-10" },
    status: "initial-complete",
    trainingId: "likelion-cohort-26",
  },
  {
    id: "continued-development",
    title: "서비스 고도화",
    journeyTitle: "PawMento 서비스 고도화",
    period: { start: "2026-12-11" },
    status: "ongoing",
    description: "부트캠프 교육 과정 종료 이후에도 서비스의 완성도를 높이기 위한 후속 개발을 지속하고 있습니다.",
  },
];

export const projects: Project[] = [
  {
    slug: "pawmento",
    name: "PawMento",
    korean: "포멘토",
    field: "Pet care · Digital memories",
    summary: "반려동물의 생애 전반을 기록하고 소중한 추억을 보존하는 AI 기반 반려동물 기록·추모 플랫폼",
    period: { start: pawmentoPhases[0].period.start, end: pawmentoPhases.at(-1)?.period.end },
    phases: pawmentoPhases,
    team: "5인 팀",
    role: "팀 리더 · 서비스 기획 · UI/UX · 풀스택 개발",
    journey: {
      summary: "AI 기반 반려동물 기록 및 추모 플랫폼",
      role: "팀 리더 · 서비스 기획 · UI/UX 설계 · 풀스택 개발",
    },
    stack: ["Java", "Spring Boot", "PostgreSQL", "Next.js", "TypeScript", "PWA"],
    github: `${organization}/pawmento`,
    service: "https://pawmento.newlecture.com/",
    deployment: "development",
    cover: image("pawmento-cover", 1440, 810, "PawMento 서비스 소개 슬라이드", "세이지 그린 PawMento 로고 옆에 모바일 일상 홈과 기억의 정원 화면을 배치한 발표 자료"),
    gallery: [
      image("pawmento-calendar", 360, 720, "기록 캘린더", "날짜별 반려동물 기록을 확인하는 PawMento 월간 캘린더"),
      image("pawmento-memory-map", 360, 753, "추억 지도", "반려동물 기록의 위치를 핀으로 표시한 PawMento 지도"),
      image("pawmento-garden", 360, 720, "기억의 정원", "별이 있는 밤하늘, 나무와 반려동물로 구성된 추모 화면"),
    ],
    problem: "소중한 존재를 떠나보낸 뒤 사진이 남아 있어도 목소리와 평범한 일상이 흐려지는 경험에서 출발했습니다. 추모 시점에 기록을 새로 모으기보다, 함께하는 일상부터 한 반려동물의 사진·음성·산책·가족 기록을 같은 공간에 쌓도록 기획했습니다.",
    contributions: [
      "일기 및 가족 질문의 작성·조회 화면과 API를 연결하고, 일기 위치와 기억핀의 저장·조회 조건을 구현했습니다.",
      "일상 홈 다이어리 요약과 기억의 정원 무작위 기억 API를 구현하고 화면에 연결했습니다.",
      "팀 리더로 참여했으며, 캘린더·일기·가족 화면의 디자인을 정리했습니다.",
    ],
    features: ["ACTIVE: 오늘의 질문, 자유 일기, 사진·음성 첨부", "가족 초대·공동 기록, 캘린더와 이전 질문", "산책 기록과 추억 지도", "GARDEN: 나비를 통한 무작위 기억, 우체통과 AI 기억 엽서"],
    serviceFlow: "반려동물을 등록한 뒤 일기나 산책을 남깁니다. 가족을 초대하면 같은 반려동물의 기록을 함께 보고, 쌓인 추억을 지도와 기억의 정원에서 돌아볼 수 있습니다.",
    architectureSource: "#시스템-구성",
    architecture: "브라우저와 PWA의 요청을 Nginx에서 Next.js와 Spring Boot REST API로 분기합니다. API는 HttpOnly 쿠키의 토큰을 사용해 Spring Security에서 인증·인가를 처리합니다. PostgreSQL은 도메인 데이터를, 별도 파일 볼륨은 미디어를 저장합니다. 네이버 지도·Gemini 등 외부 서비스는 설정된 기능에서 연결하고, GitHub Actions와 Docker로 개발 서버 실행 환경을 구성합니다.",
    database: "pets를 중심으로 diary_entries, media_assets, pet_family_members, walks를 연결합니다. diary_attachments는 일기와 미디어를 이어 주고 diary_location은 일기에 최대 한 개의 기억핀을 연결합니다. 기록 본문을 유지하면서 위치만 파기할 수 있도록 수명을 나누고 미디어 바이너리는 DB의 도메인 데이터와 분리했습니다.",
    decisions: [
      "REST Controller는 In Port의 유스케이스를 호출하고, 도메인과 애플리케이션에서 정의한 Out Port를 외부 어댑터가 구현합니다. 일기는 DiaryMapPort와 DiaryMapAdapter로 지도 계약을 호출하고, 정원은 기존 일기·질문 조회 포트로 기억을 읽습니다. 외부 기술 변경의 영향을 줄일 수 있지만 계약과 매핑을 추가로 관리해야 합니다.",
      "Next.js에 PWA를 더해 반려동물 기록에 모바일 브라우저와 홈 화면 양쪽에서 접근할 수 있도록 구성했습니다.",
      "PostgreSQL의 외래 키로 일기·첨부·미디어의 관계를 보호하고, 도메인 데이터와 파일 저장을 분리했습니다.",
    ],
    implementation: [
      "질문 화면의 조회·텍스트 답변을 실제 API에 연결하고 사진·음성 첨부 흐름을 추가했습니다.",
      "일기 사진의 위치 후보를 작성 화면에 연결했습니다. 위치 저장과 가족 조회 모두 회원 위치 동의 상태를 확인하도록 이어 구현했습니다.",
    ],
    evidence: [
      { label: "동의 세대와 쓰기 경합 PR #847", path: "/pull/847" },
      { label: "위치 저장 검증 PR #1122", path: "/pull/1122" },
      { label: "가족 위치 조회 PR #1118", path: "/pull/1118" },
      { label: "일상 홈 요약 PR #725", path: "/pull/725" },
      { label: "기억의 정원 PR #726", path: "/pull/726" },
      { label: "팀 아키텍처와 전체 ERD", path: "#시스템-구성" },
    ],
  },
  {
    slug: "devmozip",
    name: "DevMozip",
    korean: "데브모집",
    field: "Collaboration · Developer network",
    summary: "AI 맞춤형 개발자 매칭과 프로젝트 모집, 개발자 SNS를 결합한 통합 협업 플랫폼",
    period: { start: "2026-10-29", end: "2026-11-11" },
    trainingId: "likelion-cohort-26",
    team: "4인 팀",
    role: "초기 기획 · UI/UX · 풀스택 개발",
    journey: {
      summary: "AI 기반 개발자 매칭 및 협업 플랫폼",
      role: "서비스 기획 · UI/UX 설계 · 풀스택 개발",
    },
    stack: ["Java", "Spring Boot", "PostgreSQL", "Next.js", "TypeScript"],
    github: `${organization}/DevMozip`,
    deployment: "ended",
    cover: image("devmozip-cover", 1440, 1000, "DevMozip 실제 메인 화면", "보라색 포인트의 DevMozip에서 AI 팀원 추천 입력과 프로젝트 모집 목록을 보여 주는 실제 메인 화면"),
    gallery: [
      image("devmozip-cover", 1440, 1000, "메인과 프로젝트 탐색", "AI 팀원 추천과 프로젝트 모집 목록"),
      image("devmozip-project-detail", 1440, 1000, "프로젝트 상세", "DevMozip의 모집 프로젝트 상세와 프로젝트 참여 정보"),
      image("devmozip-projects", 1440, 1000, "배포 사이트의 프로젝트 탐색", "모집 공고와 필터가 있는 DevMozip 배포 사이트의 프로젝트 탐색 화면"),
    ],
    problem: "프로젝트 경험이 적을 때 공고만 보고 함께할 사람의 관심사와 경험, 협업 방식이 맞을지 판단하기 어려웠습니다. 기술 스택과 관심 분야, 포트폴리오, 이전 협업 이력을 연결해 동료를 찾고, 지원부터 팀 구성과 협업 리뷰까지 한 흐름으로 제공했습니다.",
    contributions: [
      "프로젝트 공고의 생성·조회·수정·논리 삭제 API와 프로젝트 화면 연동을 구현했습니다.",
      "프로젝트 지원 승인, 팀원 관리, 협업 리뷰, 북마크와 지원 시점 포트폴리오 스냅샷을 개발했습니다.",
      "기획 발표용 프로토타입과 메인 화면을 만들고, 프론트엔드를 Next.js App Router로 이관했습니다.",
    ],
    features: ["AI 팀원 추천과 개발자 탐색", "프로젝트 모집·지원·팀원 관리", "개발자 SNS, 채팅과 알림", "포트폴리오와 협업 리뷰"],
    serviceFlow: "주최자가 모집 공고를 올리면 개발자가 포트폴리오를 첨부해 지원합니다. 승인된 팀원은 채팅에서 협업하고 프로젝트 종료 뒤 리뷰를 남길 수 있습니다.",
    architectureSource: "#기술-스택",
    architecture: "Nginx에서 브라우저 요청을 받아 Next.js 화면과 BFF를 제공하고, Spring Boot API에서 PostgreSQL을 사용합니다. BFF는 브라우저 요청을 Spring Boot로 전달합니다. Controller가 HTTP 계약을, Service가 접근 권한과 비즈니스 규칙을, Repository가 데이터 접근을 담당합니다. WebSocket과 Redis Pub/Sub는 실시간 채팅에 사용되고, AI·로그인·결제·배포는 팀 전체 구성입니다.",
    database: "프로젝트에 지원과 팀원 관계를 연결합니다. 지원은 프로젝트와 지원자 조합으로 중복을 제한하며, 지원에 제출 자료를 연결하고, 각 제출 자료에 스냅샷을 일대일로 저장합니다.",
    decisions: [
      "화면을 경로별 App Router 구성으로 옮겨 각 화면과 관련 UI의 위치를 맞추고, 공통 화면 구성요소는 공유했습니다.",
      "PostgreSQL 제약조건으로 중복 지원과 중복 팀원 관계를 제한하고, 제출 시점 자료를 별도 스냅샷으로 관리했습니다.",
    ],
    implementation: [
      "프로젝트 데이터 모델과 API 청사진을 먼저 정리한 뒤 생성·조회·수정·논리 삭제를 구현하고 팀 DB 통합 검증을 추가했습니다.",
      "공개 포트폴리오 연결에서 출발해, 제출 당시 자료를 보존하고 검토 시 안전한 열람 범위를 적용하는 흐름으로 발전시켰습니다.",
    ],
    evidence: [
      { label: "App Router 이전 PR #3", path: "/pull/3" },
      { label: "프로젝트 조회 PR #59", path: "/pull/59" },
      { label: "지원 승인·팀원 관리 PR #85", path: "/pull/85" },
      { label: "스냅샷 기술문서", path: "/blob/develop/docs/project-portfolio-snapshots.md" },
      { label: "팀 시스템 구성", path: "#기술-스택" },
    ],
  },
];

export const personalPullRequests = (project: Project) =>
  `${project.github}/pulls?q=is%3Apr+author%3ALuvZian`;
