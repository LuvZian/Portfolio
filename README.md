# ZIAN — The Midnight Archive

풀스택 개발자 김선아(LuvZian)의 개인 포트폴리오입니다. 기존 작업실의 검은 고양이와 슬로건을 이어받고, 미드나잇 네이비와 뮤트 라벤더를 바탕으로 프로젝트와 개발 경험을 열람하는 기록보관소로 구성했습니다.

- 메인 포트폴리오와 전체 프로젝트 아카이브, PawMento·DevMozip 케이스 스터디, 웹 이력서
- 시스템 아키텍처·ERD 확대 뷰어, 실제 화면 라이트박스, 스크롤 목차
- Midnight Reverie·Morning Mist 테마, 검은 고양이 인터랙션, Ctrl/Cmd+K 팔레트, 모션 감소 지원
- 공개 GitHub 기여 그래프와 개인 PR 링크

## 기술 스택

- Next.js 16.5.2 App Router, React 19, TypeScript strict, ESLint 9
- Tailwind CSS 4.3.5, Motion 15.0.3, next-themes 0.4.6, Lucide React 1.93.0
- GitHub Actions와 GitHub Pages 정적 호스팅

## 로컬 실행

Node.js 20.9 이상이 필요합니다. CI는 Node.js 24를 사용합니다.

```sh
npm ci
npm run dev
```

개발 주소는 [http://localhost:3000/](http://localhost:3000/)입니다.

## 정적 빌드 확인

```sh
npm run lint
npm run typecheck
npm run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory out
```

[http://127.0.0.1:4173/](http://127.0.0.1:4173/)에서 확인합니다. GitHub Pages용 오류 문서 자체는 [/404.html](http://127.0.0.1:4173/404.html)에서 열 수 있습니다. Python 기본 서버는 존재하지 않는 URL에 자체 오류 페이지를 사용합니다.

## GitHub Pages

대상 저장소는 `LuvZian/luvzian.github.io`이고, 배포 주소는 [https://luvzian.github.io/](https://luvzian.github.io/)입니다. 저장소 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.

`.github/workflows/deploy.yml`은 PR에서 의존성 설치, 린트, 타입 검사, 정적 빌드와 산출물 확인을 수행합니다. 대상 저장소의 `main` 푸시나 `main`에서 수동 실행하면 동일한 검사 후 Pages 아티팩트를 업로드하고 배포합니다. 배포 작업은 `github-pages` 환경을 사용합니다.

정적 HTML은 `out/`에서 생성됩니다. 이미지와 공개 문서처럼 `public/` 아래의 파일은 루트 경로로 참조합니다. Canonical, Open Graph, Twitter, sitemap URL은 운영 주소를 기본값으로 사용합니다. 환경을 바꿔야 할 때만 `.env.example`을 참고해 `NEXT_PUBLIC_SITE_URL`을 설정합니다.

공개 기여 데이터는 [GitHub 프로필의 기여 그래프](https://github.com/LuvZian/LuvZian#-github-activity)에서 읽습니다. 배포 빌드와 `npm run activity`가 스냅샷을 갱신합니다. 조회 또는 파싱에 실패하면 버전 관리된 마지막 스냅샷을 사용합니다. 화면에는 집계 기준일을 표시합니다. 토큰은 필요하지 않습니다.

## 콘텐츠 관리

| 위치 | 역할 |
| --- | --- |
| `app/` | 메인, 프로젝트, 이력서, 오류 및 검색 노출 문서 |
| `components/` | 탐색, 팔레트, 모션, 확대 뷰어 등 공통 UI |
| `content/projects/`, `lib/diagrams.ts` | 프로젝트 사례와 코드에 기반한 다이어그램 |
| `lib/profile.ts`, `lib/site.ts` | 자기소개, 기술, 교육, 연락 수단, 사이트 정보 |
| `public/images/` | 용도별 이미지와 공유 이미지 |
| `scripts/update-activity.mjs` | 공개 활동 스냅샷 갱신 |

프로젝트를 추가할 때 `content/projects/index.ts`에 자료와 근거 링크를 추가하고 `lib/diagrams.ts`에 해당 프로젝트의 다이어그램을 연결합니다. 해당 슬러그는 프로젝트 목록, 정적 상세 경로와 sitemap에 포함됩니다. 메인에는 목록의 첫 두 프로젝트가 표시됩니다. 프로젝트 이미지는 실제 화면이나 발표 자료의 원본을 WebP로 압축해 저장합니다.

공개 가능한 이메일이나 PDF가 생기면 `lib/site.ts`의 `contact`에 값을 추가합니다. PDF를 `public/documents/`에 넣고 `/documents/resume.pdf`와 같이 작성하면 열람·다운로드 기능이 나타납니다. 웹 이력서는 브라우저 인쇄를 지원합니다.

메인·푸터 일러스트, 데스크톱·모바일 테마별 이미지, 창가 고양이 마스코트와 텍스처는 ImageGen으로 제작했습니다. 메인과 푸터의 색상은 자정의 달빛에서 옅은 라벤더빛 새벽으로 바뀝니다. PawMento의 발표 이미지와 모바일 캡처, DevMozip의 서비스 화면은 [GitHub 프로필 원본 에셋](https://github.com/LuvZian/LuvZian/tree/main/assets) 및 [DevMozip 배포 캡처](https://github.com/likelion-backendschool-9th/DevMozip/tree/develop/docs/assets/readme)를 사용했습니다.

### 작업실 이미지

| 에셋 | 적용 |
| --- | --- |
| `velvet-hero-midnight.webp`, `velvet-hero-morning.webp` | 16:9 데스크톱 히어로 |
| `velvet-hero-midnight-mobile.webp`, `velvet-hero-morning-mobile.webp` | 9:16 모바일 전용 구도 |
| `cozy-footer-midnight.webp`, `cozy-footer-morning.webp` | 홈 푸터용 투명 일러스트 |
| `archivist-cat.png` | 고양이를 눌렀을 때 나타나는 투명 마스코트 |
| `texture-midnight.webp`, `texture-morning.webp` | 테마별 배경 질감 |
| `favicon.png`, `og.jpg` | 탭 아이콘과 소셜 공유 이미지 |

기본 ImageGen 편집에 직전 Hero를 참조로 사용했습니다. 아치 창, 개발 모니터, 책과 책상, 검은 고양이와 텍스트 여백을 유지하며 과슈와 수채화 질감, 자연스러운 호두나무와 종이, 벨벳처럼 부드러운 털을 더했습니다. 자정 장면은 깊은 자주색, 웜 라벤더와 크림빛 램프를, 새벽 장면은 진주빛과 라일락, 더스티 로즈 구름을 중심으로 편집했습니다. 모바일 구도는 책상과 고양이를 화면 아래에 둡니다. 푸터에는 같은 고양이가 낡은 책 위에서 잠든 모습을 두 조명의 투명 WebP로 제작했습니다. 공유 이미지의 이름과 슬로건은 별도로 합성했습니다. GitHub 링크의 마크는 [공식 브랜드 툴킷](https://brand.github.com/foundations/logo)의 Invertocat SVG를 사용합니다. [기존 캐릭터 참조](https://github.com/LuvZian/LuvZian)


## Dev Journal

```sh
npm run journal:new
```

제목, 카테고리, 슬러그와 태그를 입력하면 `content/journal/<category>/`에 MDX 초안이 생깁니다. 카테고리 이름은 `content/journal/categories.json`에서 관리합니다. 새 카테고리에 글을 작성하면 같은 이름의 디렉터리에 파일을 둡니다. 작성일과 수정일은 `"YYYY-MM-DD"` 문자열을 쓰고, `coverImage`와 `updatedAt`은 필요할 때만 추가합니다. `relatedProjects`에 프로젝트 슬러그를 넣으면 공개 글과 프로젝트가 서로 연결됩니다.

Markdown과 MDX를 지원합니다. GFM 표, 코드 블록, 인용, 이미지, `mermaid` 코드 블록, `$...$`와 `$$...$$` 수식을 사용할 수 있습니다. 글에 직접 JSX를 작성할 수 있으므로 신뢰할 수 있는 작성자의 MDX만 빌드합니다.

글을 완성하면 요약을 채우고 `draft: false`로 변경한 뒤 로컬에서 목록과 상세를 확인합니다. `main` 푸시 시 GitHub Actions가 정적 페이지와 RSS를 갱신합니다. 초안은 사이트에서 제외되지만 공개 저장소에 커밋한 원본은 보일 수 있습니다. 민감한 메모, 비공개 PDF, 계정 정보는 커밋하지 않습니다.

이전 `/Portfolio/` 주소를 가리키는 외부 링크는 새 루트 주소로 갱신합니다.
