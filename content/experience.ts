import type { previousProjects } from "@/content/projects/previous";

export const experience = [
  {
    id: "data-labeling-intern",
    company: "이투온",
    role: "데이터 라벨링 인턴",
    period: { start: "2023-12-27", end: "2024-02-23" },
    responsibilities: [
      "이상행동 탐지와 산업현장 안전사고 예방을 위한 AI 학습 데이터에 라벨을 지정했습니다.",
      "도난 탐지와 안전장비 미착용 판별에 사용할 이미지 데이터를 분류했습니다.",
      "실무 멘토링을 통해 C언어 기반 게임 개발을 경험했습니다.",
    ],
  },
];

export const education = [
  { date: "2020.03–2025.02", title: "소프트웨어공학", text: "졸업" },
  { date: "2026.07–12", title: "멋쟁이사자처럼 백엔드 부트캠프 26기", text: "Java · Spring 과정 수료" },
];

export const awards: {
  id: string;
  title: string;
  project: keyof typeof previousProjects;
  context: string;
}[] = [
  {
    id: "sw-talent-development-gold",
    title: "SW 인재양성 프로젝트 금상",
    project: "hotspot",
    context: "대학교 4학년 2학기",
  },
];
