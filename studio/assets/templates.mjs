const templates = [
  ["blank", "자유 작성", "Blank", "", ""],
  ["til", "오늘 배운 것 (TIL)", "Today I Learned", "오늘 배운 내용|핵심 개념|실습 및 적용|새롭게 알게 된 점|추가로 공부할 내용", "What I learned|Key concepts|Practice and application|New insights|What to study next"],
  ["concept", "기술 개념 정리", "Technical concepts", "개념 및 정의|등장 배경|동작 원리|핵심 특징|코드 예제|사용 사례|주의사항 및 한계|참고 자료", "Definition|Background|How it works|Key features|Code example|Use cases|Limits and caveats|References"],
  ["troubleshooting", "트러블슈팅", "Troubleshooting", "문제 상황|개발 환경|오류 및 증상|원인 분석|시도했던 해결 방법|최종 해결 방법|해결 전후 비교|검증 결과|배운 점", "Problem|Environment|Errors and symptoms|Root cause|What I tried|Final solution|Before and after|Verification|Lessons"],
  ["retrospective", "프로젝트 회고", "Project retrospective", "프로젝트 개요|목표|담당 역할|진행 과정|잘한 점|아쉬웠던 점|기술적으로 배운 점|협업 경험|다음 개선 방향", "Project overview|Goals|My role|Process|What went well|What could improve|Technical lessons|Collaboration|Next improvements"],
  ["architecture", "아키텍처 및 기술 의사결정", "Architecture decision", "설계 배경|요구사항|기존 구조의 문제점|고려한 대안|최종 선택|선택 근거|트레이드오프|적용 결과", "Context|Requirements|Existing limitations|Alternatives|Decision|Rationale|Trade-offs|Results"],
  ["algorithm", "알고리즘 및 코딩 테스트", "Algorithms and coding tests", "문제 정보|문제 설명|접근 방법|해결 코드|시간 복잡도|공간 복잡도|개선 가능한 방법|배운 점", "Problem details|Problem statement|Approach|Solution|Time complexity|Space complexity|Possible improvements|Lessons"],
];

export function starterTemplates(language) {
  return templates.map(([id, ko, en, bodyKo, bodyEn]) => ({
    id, title: language === "ko" ? ko : en, body: (language === "ko" ? bodyKo : bodyEn).split("|").filter(Boolean).map(title => `## ${title}\n\n`).join(""),
  }));
}
