export const experience: {
  id: string;
  type: "internship" | "experience";
  company: string;
  role: string;
  period: { start: string; end?: string };
  responsibilities: string[];
  summary?: string;
}[] = [
  {
    id: "data-labeling-intern",
    type: "internship",
    company: "이투온",
    role: "데이터 라벨링 인턴",
    period: { start: "2023-12-27", end: "2024-02-23" },
    summary: "이상행동·도난 탐지와 산업현장 사고 예방에 쓰이는 AI 이미지에 라벨을 지정하고 안전장비 미착용 여부를 분류했습니다. 실무 멘토링을 통해 C언어 기반 게임 개발을 경험했습니다.",
    responsibilities: [
      "이상행동·도난 탐지와 산업현장 안전사고 예방을 위한 AI 이미지 데이터를 라벨링하고, 안전장비 미착용 여부를 분류했습니다.",
      "실무 멘토링을 통해 C언어 기반 게임 개발을 경험했습니다.",
    ],
  },
];

export const education: {
  id: string;
  type: "education" | "training";
  title: string;
  program?: string;
  period: { start: string; end: string };
  status?: string;
  description?: string;
}[] = [
  {
    id: "seokyeong-university",
    type: "education",
    title: "서경대학교",
    program: "소프트웨어학과",
    period: { start: "2020-03", end: "2025-02" },
    status: "졸업",
  },
  {
    id: "sw-talent-development",
    type: "training",
    title: "SW 인재양성 과정",
    period: { start: "2024-07-29", end: "2024-12-12" },
  },
  {
    id: "likelion-cohort-26",
    type: "training",
    title: "멋쟁이사자처럼",
    program: "백엔드 부트캠프 26기",
    period: { start: "2026-06-30", end: "2026-12-10" },
    status: "수료",
    description: "Java 및 Spring 기반 웹 개발",
  },
];

export type Award = {
  id: string;
  title: string;
  shortTitle: string;
  distinction: string;
  relatedProjectId: string;
  context: string;
};

export const awards: Award[] = [
  {
    id: "sw-talent-development-gold",
    title: "SW 인재양성 프로젝트 금상",
    shortTitle: "SW 인재양성 프로젝트",
    distinction: "금상",
    relatedProjectId: "hotspot",
    context: "대학교 4학년 2학기",
  },
];
