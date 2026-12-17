import type { Project } from "@/content/projects";

type OtherProject = Pick<Project, "name" | "korean" | "summary" | "period" | "team" | "role" | "stack" | "trainingId">;

export const otherProjects: Record<string, OtherProject> = {
  "roomi-code": {
    name: "Roomi Code",
    korean: "루미코드",
    summary: "AI 기반 룸메이트 소통 및 공동생활 관리 플랫폼",
    period: { start: "2025-05-22", end: "2026-01-15" },
    team: "5인 팀",
    role: "프론트엔드 개발",
    stack: ["React", "JavaScript", "CSS", "React Router", "Firebase FCM", "Kakao Login", "PWA", "Apache Cordova", "Docker", "Nginx"],
  },
  hotspot: {
    name: "HotSpot",
    korean: "핫스팟",
    summary: "개인 맞춤형 핫플레이스 추천 서비스",
    period: { start: "2024-10-11", end: "2024-12-12" },
    trainingId: "sw-talent-development",
    team: "2인 팀",
    role: "서비스 기획 · UI/UX 디자인 · 프론트엔드 개발 · 데이터 수집 및 가공",
    stack: ["React", "JavaScript", "CSS", "React Router", "Kakao Maps API", "Kakao Login", "Geolocation API", "Web Storage API"],
  },
};
