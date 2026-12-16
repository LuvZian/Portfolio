export interface ArchiveImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}

export interface Project {
  slug: string;
  name: string;
  korean: string;
  field: string;
  summary: string;
  period: string;
  team: string;
  role: string;
  stack: string[];
  github: string;
  service?: string;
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
  troubleshooting: { title: string; steps: [string, string][]; pr: number };
  reflection: string;
  evidence: { label: string; path: string }[];
}

const organization = "https://github.com/likelion-backendschool-9th";
const image = (name: string, width: number, height: number, caption: string, alt: string): ArchiveImage =>
  ({ src: `/images/projects/${name.split("-")[0]}/${name}.webp`, width, height, caption, alt });

export const projects: Project[] = [
  {
    slug: "pawmento",
    name: "PawMento",
    korean: "포멘토",
    field: "Pet care · Digital memories",
    summary: "반려동물의 생애 전반을 기록하고 소중한 추억을 보존하는 AI 기반 반려동물 기록·추모 플랫폼",
    period: "2026.11–12",
    team: "5인 팀",
    role: "팀 리더",
    stack: ["Java", "Spring Boot", "PostgreSQL", "Next.js", "TypeScript", "PWA"],
    github: `${organization}/pawmento`,
    service: "https://pawmento.newlecture.com/",
    cover: image("pawmento-cover", 1440, 810, "PawMento 서비스 소개 슬라이드", "세이지 그린 PawMento 로고 옆에 모바일 일상 홈과 기억의 정원 화면을 배치한 발표 자료"),
    gallery: [
      image("pawmento-calendar", 360, 720, "기록 캘린더", "날짜별 반려동물 기록을 확인하는 PawMento 월간 캘린더"),
      image("pawmento-memory-map", 360, 753, "추억 지도", "반려동물 기록의 위치를 핀으로 표시한 PawMento 지도"),
      image("pawmento-garden", 360, 720, "기억의 정원", "별이 있는 밤하늘, 나무와 반려동물로 구성된 추모 화면"),
    ],
    problem: "사진, 산책, 가족의 기록이 여러 앱에 흩어지면 한 반려동물의 삶을 시간순으로 돌아보기 어렵습니다. 가족이 일상을 함께 남기고, 기록이 추억과 추모로 이어지도록 하나의 공간에 모았습니다.",
    contributions: [
      "일기 및 가족 질문의 작성·조회 화면과 API를 연결하고, 일기 위치와 기억핀의 저장·조회 조건을 구현했습니다.",
      "일상 홈 다이어리 요약과 기억의 정원 무작위 기억 API를 구현하고 화면에 연결했습니다.",
      "팀 리더로 참여했으며, 캘린더·일기·가족 화면의 디자인을 정리했습니다.",
    ],
    features: ["반려동물별 일기, 사진과 음성 기록", "가족 초대와 기록 공유", "산책 기록과 추억 지도", "기억의 정원과 AI 엽서 그림"],
    serviceFlow: "반려동물을 등록한 뒤 일기나 산책을 남깁니다. 가족을 초대하면 같은 반려동물의 기록을 함께 보고, 쌓인 추억을 지도와 기억의 정원에서 돌아볼 수 있습니다.",
    architectureSource: "#시스템-구성",
    architecture: "브라우저와 PWA의 요청을 Nginx에서 Next.js와 Spring Boot REST API로 분기합니다. API는 PostgreSQL과 파일 저장소를 사용하고, 네이버 지도·Gemini 등 외부 서비스는 필요한 기능에서 연결합니다.",
    database: "반려동물에 가족 구성원과 일기, 미디어를 연결합니다. diary_attachments가 일기와 미디어를 이어 주며, 일기 위치와 위치 공유는 별도의 관계로 저장합니다.",
    decisions: [
      "백엔드는 헥사고날 구조로 구성했습니다. 웹·저장소·외부 API는 어댑터에 두고, 도메인과 유스케이스에서 기술 의존성을 격리했습니다.",
      "Next.js에 PWA를 더해 반려동물 기록에 모바일 브라우저와 홈 화면 양쪽에서 접근할 수 있도록 구성했습니다.",
      "PostgreSQL의 외래 키로 일기·첨부·미디어의 관계를 보호하고, 도메인 데이터와 파일 저장을 분리했습니다.",
    ],
    implementation: [
      "질문 화면의 조회·텍스트 답변을 실제 API에 연결하고 사진·음성 첨부 흐름을 추가했습니다.",
      "일기 사진의 위치 후보를 작성 화면에 연결했습니다. 위치 저장과 가족 조회 모두 회원 위치 동의 상태를 확인하도록 이어 구현했습니다.",
    ],
    troubleshooting: {
      title: "위치 동의 철회와 기록의 일관성",
      steps: [
        ["문제", "사진 위치, 일기 위치와 가족에게 공유된 지도 핀이 서로 다른 흐름에서 생성됩니다. 철회 요청과 위치 쓰기가 겹치면 좌표가 남거나 다시 공개될 수 있습니다."],
        ["원인 분석", "저장 전에 한 번 읽은 동의 상태로는 외부 주소 조회와 저장이 끝날 때까지 같은 동의가 유효한지 보장할 수 없습니다."],
        ["검증", "철회 접수 전후로 일기 저장과 주소 조회를 시도해 동의 변경 시 외부 요청이 나가지 않는지 확인했습니다. 파기 작업 뒤에는 본인과 가족 모두에게 좌표가 없는 응답이 돌아오는지 테스트했습니다."],
        ["대안과 선택", "기능별 숨김 처리는 진행 중인 쓰기를 제어하기 어렵습니다. 산책·사진·일기의 동의 상태를 함께 관리하고 기존 위치까지 파기할 수 있도록 공통 게이트를 적용했습니다."],
        ["구현", "위치 쓰기와 주소 조회 시 동의 세대를 다시 확인하도록 하고, 철회 처리 중 위치를 숨겼습니다. 이후 철회 처리기에 일기 위치와 기억핀 파기를 연결했습니다."],
        ["결과", "위치 저장·공유·철회가 같은 동의 규칙을 따르게 됐습니다. PR에서 파기 경로와 변경된 테스트를 확인할 수 있습니다."],
      ],
      pr: 1135,
    },
    reflection: "위치 기능은 화면에서 보이는 순간뿐 아니라 저장, 가족 공유, 철회까지 하나의 수명 주기로 검토해야 했습니다. 동의 상태와 도메인별 책임을 문서에 명시해 후속 구현의 기준으로 삼았습니다.",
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
    period: "2026.10.29–11.11",
    team: "4인 팀",
    role: "프로젝트 모집·협업 기능 개발",
    stack: ["Java", "Spring Boot", "PostgreSQL", "Next.js", "TypeScript"],
    github: `${organization}/DevMozip`,
    cover: image("devmozip-cover", 1440, 1000, "DevMozip 실제 메인 화면", "보라색 포인트의 DevMozip에서 AI 팀원 추천 입력과 프로젝트 모집 목록을 보여 주는 실제 메인 화면"),
    gallery: [
      image("devmozip-cover", 1440, 1000, "메인과 프로젝트 탐색", "AI 팀원 추천과 프로젝트 모집 목록"),
      image("devmozip-project-detail", 1440, 1000, "프로젝트 상세", "DevMozip의 모집 프로젝트 상세와 프로젝트 참여 정보"),
      image("devmozip-projects", 1440, 1000, "배포 사이트의 프로젝트 탐색", "모집 공고와 필터가 있는 DevMozip 배포 사이트의 프로젝트 탐색 화면"),
    ],
    problem: "동료를 찾은 뒤 공고, 지원, 구성원 관리와 결과 공유가 여러 도구에 흩어지는 상황을 다뤘습니다. 개발자 탐색부터 모집과 협업 리뷰까지 한 흐름으로 연결했습니다.",
    contributions: [
      "프로젝트 공고의 생성·조회·수정·논리 삭제 API와 프로젝트 화면 연동을 구현했습니다.",
      "프로젝트 지원 승인, 팀원 관리, 협업 리뷰, 북마크와 지원 시점 포트폴리오 스냅샷을 개발했습니다.",
      "기획 발표용 프로토타입과 메인 화면을 만들고, 프론트엔드를 Next.js App Router로 이관했습니다.",
    ],
    features: ["AI 팀원 추천과 개발자 탐색", "프로젝트 모집·지원·팀원 관리", "개발자 SNS, 채팅과 알림", "포트폴리오와 협업 리뷰"],
    serviceFlow: "주최자가 모집 공고를 올리면 개발자가 포트폴리오를 첨부해 지원합니다. 승인된 팀원은 채팅에서 협업하고 프로젝트 종료 뒤 리뷰를 남길 수 있습니다.",
    architectureSource: "#기술-스택",
    architecture: "Nginx에서 브라우저 요청을 받아 Next.js 화면과 BFF를 제공하고, Spring Boot API에서 PostgreSQL을 사용합니다. 실시간 채팅은 WebSocket과 Redis Pub/Sub를 연결합니다.",
    database: "프로젝트에 지원과 팀원 관계를 연결합니다. 지원은 프로젝트와 지원자 조합으로 중복을 제한하며, 지원에 제출 자료를 연결하고, 각 제출 자료에 스냅샷을 일대일로 저장합니다.",
    decisions: [
      "화면을 경로별 App Router 구성으로 옮겨 각 화면과 관련 UI의 위치를 맞추고, 공통 화면 구성요소는 공유했습니다.",
      "PostgreSQL 제약조건으로 중복 지원과 중복 팀원 관계를 제한하고, 제출 시점 자료를 별도 스냅샷으로 관리했습니다.",
    ],
    implementation: [
      "프로젝트 데이터 모델과 API 청사진을 먼저 정리한 뒤 생성·조회·수정·논리 삭제를 구현하고 팀 DB 통합 검증을 추가했습니다.",
      "공개 포트폴리오 연결에서 출발해, 제출 당시 자료를 보존하고 검토 시 안전한 열람 범위를 적용하는 흐름으로 발전시켰습니다.",
    ],
    troubleshooting: {
      title: "지원 당시의 포트폴리오를 보존하기",
      steps: [
        ["문제", "지원서가 원본 포트폴리오만 참조하면 지원자가 원본을 바꾸거나 공개 설정을 변경할 때 검토 자료가 달라질 수 있습니다."],
        ["원인 분석", "편집 가능한 원본과 이미 제출된 지원서는 필요한 데이터의 시점과 접근 범위가 다릅니다."],
        ["검증", "원본 삭제 뒤에도 제출 연결이 남도록 외래 키의 ON DELETE SET NULL 조건을 확인했습니다. 원본이 사라져도 제출 수와 원본 식별자가 지원 응답에 남도록 했습니다."],
        ["대안과 선택", "초기 PR은 지원 후 원본 수정에 제한을 뒀습니다. 원본 편집과 지원 검토가 독립적으로 이어지도록 제출 시점 복사본을 저장하는 방식으로 전환했습니다."],
        ["구현", "제출 때 원본을 잠그고 소유권과 공개 상태를 다시 확인했습니다. 지원서, 제출 연결, JSONB 스냅샷을 한 트랜잭션에서 저장하고, 검토 화면에는 권한 확인을 거친 읽기 전용 응답을 연결했습니다."],
        ["결과", "지원자는 원본 포트폴리오를 계속 관리할 수 있고, 검토 화면에서는 제출 당시 자료를 확인할 수 있습니다."],
      ],
      pr: 117,
    },
    reflection: "데모 화면을 실제 팀 DB에 연결할 때 모집 공고와 지원·승인을 따로 확인할 필요가 있었습니다. 팀 DB 통합 검증과 화면 시나리오를 함께 남겨, API 변경이 지원과 팀원 관리 흐름에 미치는 영향을 점검했습니다.",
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
