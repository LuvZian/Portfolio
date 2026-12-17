export const about = [
  "사용자의 경험에서 문제를 발견하고, 서비스 기획부터 UI/UX 설계, 프론트엔드와 백엔드 구현까지 연결하는 풀스택 개발자입니다.",
  "기술 자체보다 기술을 통해 어떤 문제를 해결할 수 있는지 고민합니다. 사용자에게 편리한 경험을 제공하고, 팀원과 함께 지속적으로 개선할 수 있는 서비스를 만들어 나가고자 합니다.",
];

export const strengths = [
  { name: "Planning", description: "PawMento에서 사전 설문으로 기록과 추모의 어려움을 살피고, 팀과 제품 방향을 정했습니다." },
  { name: "Design", description: "DevMozip에서 탐색부터 모집·지원까지 사용자 흐름을 설계하고, 인터랙티브 프로토타입으로 팀과 검토했습니다." },
  { name: "Development", description: "프로젝트 화면과 API를 연결하고, PostgreSQL의 행 잠금과 스냅샷으로 지원 승인과 제출 이력을 관리했습니다." },
];

export const stack = [
  { name: "Backend", items: ["Java", "Spring Boot", "Spring Data JPA", "Spring Security"] },
  { name: "Frontend", items: ["JavaScript", "TypeScript", "React", "Next.js"] },
  { name: "Database & Infrastructure", items: ["PostgreSQL", "Docker", "Docker Compose"] },
  { name: "Design & Collaboration", items: ["Git", "GitHub", "Figma"] },
];

export const education = [
  { date: "2020.03–2025.02", title: "소프트웨어공학", text: "졸업" },
  { date: "2026.07–12", title: "멋쟁이사자처럼 백엔드 부트캠프 26기", text: "Java · Spring 과정 수료" },
];

type JourneyItem = { title: string; text: string } &
  ({ date: string; slug?: never } | { date?: never; slug: string });

export const journey: JourneyItem[] = [
  ...education,
  { title: "DevMozip", text: "4인 팀 · 프로젝트 모집·협업 기능 개발", slug: "devmozip" },
  { title: "PawMento", text: "5인 팀 · 팀 리더 · 진행 중", slug: "pawmento" },
  { date: "현재", title: "Zian's Workspace", text: "개인 포트폴리오를 만들며 디자인과 프론트엔드 구현을 실험하고 있습니다." },
];
