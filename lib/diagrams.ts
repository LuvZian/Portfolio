type Node = [id: string, title: string, detail: string, x: number, y: number];
type Edge = [path: string, label?: string, x?: number, y?: number];

export type Diagram = { title: string; description: string; height: number; nodes: Node[]; edges: Edge[] };

const pawArchitecture: Diagram = {
  title: "PawMento 시스템 아키텍처",
  description: "브라우저와 PWA가 Nginx로 요청합니다. Nginx가 화면은 Next.js, API는 Spring Boot로 전달합니다. API에서 DB, 파일 저장소, 외부 API를 연결합니다.",
  height: 374,
  nodes: [
    ["client", "브라우저 · PWA", "사용자 화면", 18, 154], ["gateway", "Nginx", "웹 · API 분기", 214, 154],
    ["web", "Next.js", "웹 화면 제공", 416, 24], ["api", "Spring Boot", "REST API · /api/v1", 416, 154],
    ["db", "PostgreSQL", "업무 데이터", 632, 88], ["files", "파일 저장소", "사진 · 음성", 632, 154],
    ["ext", "외부 API", "지도 · AI · OAuth · SMTP", 632, 250],
  ],
  edges: [
    ["M178 181H213"], ["M294 154V51H415", "웹", 359, 41], ["M374 181H415", "/api/", 395, 169],
    ["M576 181H602V115H631"], ["M576 181H631"], ["M576 181H602V277H631"],
  ],
};

const devArchitecture: Diagram = {
  title: "DevMozip 시스템 아키텍처",
  description: "Nginx는 브라우저의 요청을 Next.js BFF로 전달합니다. BFF가 Spring Boot API를 호출하며 Nginx는 WebSocket을 Spring Boot에 직접 전달합니다. API는 PostgreSQL, Redis와 통신합니다.",
  height: 328,
  nodes: [
    ["client", "브라우저", "웹 · WebSocket", 14, 129], ["gateway", "Nginx", "HTTPS · 프록시", 210, 129],
    ["web", "Next.js", "화면 · BFF", 414, 40], ["api", "Spring Boot", "API · WebSocket", 414, 192],
    ["db", "PostgreSQL", "업무 데이터", 632, 132], ["redis", "Redis", "Pub/Sub", 632, 232],
    ["ai", "Gemini", "분석 · 추천 연동", 632, 28],
  ],
  edges: [
    ["M174 156H209"], ["M290 129V67H413", "HTTPS", 362, 57], ["M494 94V191", "API", 516, 146],
    ["M290 183V219H413", "WebSocket", 357, 209], ["M574 219H603V159H631"], ["M574 219H603V259H631"],
    ["M574 219H603V55H631"],
  ],
};

const pawDatabase: Diagram = {
  title: "PawMento 핵심 ERD",
  description: "pets에는 여러 가족 구성원, 일기, 미디어와 산책이 연결됩니다. 일기와 미디어는 첨부 테이블로 연결되며 일기는 최대 한 개의 위치를 갖습니다.",
  height: 425,
  nodes: [
    ["pet", "pets", "PK id", 18, 147], ["family", "pet_family_members", "FK pet_id · member_id", 232, 25],
    ["diary", "diary_entries", "PK id · FK pet_id", 232, 147], ["media", "media_assets", "PK id · FK pet_id", 232, 249],
    ["walks", "walks", "PK id · pet_id", 232, 340],
    ["location", "diary_location", "FK diary_id · pet_id", 502, 69], ["attachments", "diary_attachments", "FK diary_id · asset_id", 502, 213],
  ],
  edges: [
    ["M178 174H199V52H231"], ["M178 174H231", "1 : N", 205, 162], ["M178 174H199V276H231"], ["M178 174H199V367H231"],
    ["M392 174H441V96H501", "1 : 0..1", 466, 85], ["M392 174H441V240H501", "1 : N", 465, 229], ["M392 276H465V240H501"],
  ],
};

const devDatabase: Diagram = {
  title: "DevMozip 프로젝트·지원 ERD",
  description: "프로젝트에는 지원과 팀원이 연결됩니다. 지원에 속한 각 제출 자료가 스냅샷 하나와 연결됩니다. 원본 포트폴리오가 삭제돼도 스냅샷을 읽을 수 있습니다.",
  height: 374,
  nodes: [
    ["project", "projects", "PK id", 18, 139], ["members", "project_members", "FK project_id · user_id", 214, 38],
    ["applications", "project_applications", "FK project_id · applicant", 214, 139],
    ["portfolios", "project_application_", "portfolios · FK application_id", 424, 139],
    ["snapshots", "project_application_", "portfolio_snapshots · JSONB", 632, 139],
    ["source", "portfolios", "PK id · 편집 가능한 원본", 424, 253],
  ],
  edges: [
    ["M178 166H196V65H213"], ["M178 166H213"], ["M374 166H423", "1 : N", 399, 154], ["M584 166H631", "1 : 1", 607, 154], ["M504 253V194", "SET NULL", 547, 226],
  ],
};

export function projectDiagrams(slug: string): [Diagram, Diagram] {
  return slug === "pawmento" ? [pawArchitecture, pawDatabase] : [devArchitecture, devDatabase];
}
