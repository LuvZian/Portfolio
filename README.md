# Zian's Workspace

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

공개 가능한 이메일이나 PDF가 생기면 `lib/site.ts`의 `contact`에 값을 추가합니다. `email`을 설정하면 이메일 보내기와 주소 복사 버튼이 표시됩니다. PDF를 `public/documents/`에 넣고 `resumePdf`에 `/documents/resume.pdf`와 같은 경로를 설정하면 Contact와 웹 이력서에 다운로드 링크가 표시됩니다. 웹 이력서는 브라우저 인쇄를 지원합니다.

PawMento와 DevMozip의 대표 이미지와 캡처는 기존 [GitHub 프로필 원본 에셋](https://github.com/LuvZian/LuvZian/tree/main/assets) 및 [DevMozip 배포 캡처](https://github.com/likelion-backendschool-9th/DevMozip/tree/develop/docs/assets/readme)를 사용합니다.

### 작업실 이미지

| 에셋 | 적용 |
| --- | --- |
| `public/images/dreamcore/hero-dark.webp`, `hero-light.webp` | 같은 작업실의 밤과 새벽 |
| `hero-dark-small.webp`, `hero-light-small.webp` | 모바일용으로 축소한 동일 구도 |
| `reading-cat.webp`, `sleeping-cat.webp`, `journal.webp`, `cat.webp` | 자기소개, 홈 푸터, Dev Journal, 브랜드와 고양이 인사 |
| `public/images/branding/dreamcore-cat.png`, `workspace-og.jpg` | 탭 아이콘과 소셜 공유 이미지 |

Hero 일러스트 두 장은 기존 외부 일러스트를 대체할 개인 포트폴리오 에셋으로 사용자가 제공한 ChatGPT ImageGen 신규 제작본입니다. 첫 번째 원본을 다크 모드, 두 번째 원본을 라이트 모드에 사용합니다. 1672×941 원본의 색과 구도를 유지한 무손실 WebP이며, 모바일용 파생본은 너비만 900px로 줄였습니다. 소셜 공유 이미지는 다크 모드 원본을 동일한 비율로 JPEG 변환했습니다. GitHub 링크에는 [공식 브랜드 툴킷](https://brand.github.com/foundations/logo)의 Invertocat SVG를 사용합니다.


## 언어 관리

기존 경로는 한국어로 정적 내보내기됩니다. 헤더의 언어 선택은 브라우저에 저장되며, 현재 경로를 유지한 채 화면 문구, `html lang`, 페이지 제목·설명 및 Open Graph 언어를 갱신합니다.

공통 UI 문구는 `lib/i18n/messages.ts`, 프로젝트·프로필·다이어그램의 영어 번역은 `lib/i18n/content.en.json`에서 관리합니다. 기존 한국어 문구가 바뀌면 사전의 해당 키와 번역도 함께 수정합니다.

## 개발일지와 Journal Studio

공개 개발일지는 [luvzian.github.io/journal/](https://luvzian.github.io/journal/)에서 읽을 수 있습니다. /journal/, 글·카테고리·태그 경로, 검색 데이터, RSS, sitemap은 기존 GitHub Pages 빌드에서 생성됩니다. 관리자 UI와 API는 별도로 배포하는 Cloudflare Worker의 같은 Origin에서 동작합니다. 새 데이터베이스 없이 GitHub에 모든 원본을 보관합니다.

| 위치 | 저장하는 내용 |
| --- | --- |
| `LuvZian/luvzian.github.io:main`의 `content/journal/<category>/` | 공개 승인한 Markdown과 Frontmatter. 번역은 같은 폴더의 `<slug>.ko.md` 또는 `<slug>.en.md` |
| 같은 저장소의 `content/journal/.published/`, `public/images/journal/` | 공개 글의 파일 관리 정보와 해당 글이 사용하는 이미지 |
| 별도 Private 저장소의 `journal/posts/`, `journal/index.json`, `journal/images/` | 초안·비공개 글·공개 글의 편집본, 휴지통, 비공개 이미지 |
| `studio/` | Worker 인증·GitHub API와 Journal Studio 화면. GitHub Pages 산출물에는 이 디렉터리가 들어가지 않습니다. |

공개 Frontmatter는 `id`, `title`, `slug`, `description`(요약), `category`, `tags`, `coverImage`, `lang`, `date`(작성일), `createdAt`, `updatedAt`, `publishedAt`, `pinned`, `author`를 사용합니다. 기본 카테고리는 `content/journal/categories.json`에서 관리합니다. Studio에서 카테고리 이름을 추가·편집하면 Private 저장소에 먼저 저장합니다. 해당 카테고리의 글을 공개할 때 한·영 이름을 해당 공개 카테고리의 `category.json`에 반영합니다. 생성한 카테고리의 주소는 유지됩니다. 렌더러는 Markdown과 GFM 표, 체크리스트, 코드 강조·복사, 이미지, 인용, Mermaid 코드 블록 및 수식을 지원합니다. 기존 `.mdx` 확장자도 Markdown으로 읽습니다. 본문 HTML과 실행 가능한 JSX는 렌더링하지 않습니다.

면접 답변을 접이식으로 작성하려면 `### Q1. 질문 내용`처럼 번호가 붙은 소제목 아래에 Markdown으로 답변을 작성합니다. 다음 소제목이나 가로 구분선에서 답변 영역이 끝납니다. 대표 이미지가 글의 이해에 도움이 되는 경우 공개 Markdown의 `coverAlt`에 이미지 설명을 지정할 수 있습니다.

공개 개발일지에서 개념 그림은 `diagram` 코드 펜스에 JSON으로 작성합니다. 모든 그림에 `kind`와 `title`을 넣습니다.

| kind | 필요한 데이터 |
| --- | --- |
| `map` | 열 이름 두 개를 담은 `columns`, `left` 문자열 목록과 `right` 문자열을 가진 `rows` |
| `packet` | 송신·수신 방향 설명 두 개를 담은 `directions`, `label`과 `parts` 문자열 목록을 가진 `rows` |
| `flow` | `label`과 선택 사항인 `note`를 가진 `steps` |
| `sequence` | 양쪽 이름을 담은 `participants`, `from`(`left` 또는 `right`)과 `label`을 가진 `steps`. `note`, `lost`, 결말 `outcome`은 선택 사항 |

실제 예시는 [CS 스터디 #01 원본](content/journal/cs-study/cs-01-osi-tcp-ip.md)에 있습니다.

실제로 작성한 번역만 추가합니다. 번역을 제공한 글도 URL은 하나이며, 번역이 없는 경우 원문 언어를 안내합니다. 공개 사이트의 언어와 테마 설정은 해당 주소의 브라우저 저장소에 보관됩니다. Studio에서도 언어와 테마를 따로 바꿀 수 있습니다.

과거에 공개 저장소에 들어 있던 빈 초안 템플릿 다섯 개는 현재 공개 브랜치에서 제거했습니다. 기존 커밋에는 남아 있습니다. 실제 초안, 비공개 자료, 인증 정보는 Private 저장소나 로컬에 보관하세요.

### 최초 운영 설정

1. GitHub에서 `LuvZian/journal-private`처럼 전용 저장소를 **Private**으로 만들고 README를 추가해 `main`을 초기화합니다. 실제 이름이 다르면 아래 `DRAFT_REPOSITORY`를 바꿉니다.
2. Cloudflare에서 Workers의 `workers.dev` 서브도메인을 확인합니다. 예를 들어 Worker를 설정하면 관리자 주소는 `https://zian-journal-studio.<Cloudflare 서브도메인>.workers.dev/studio/`입니다. 기본 설정을 유지하면 Worker 이름은 `zian-journal-studio`입니다.
3. [GitHub App 생성](https://github.com/settings/apps/new) 화면에서 개인용 앱을 등록합니다. Homepage URL은 `https://luvzian.github.io/`, Callback URL은 정확히 `https://<Worker Origin의 호스트>/studio/auth/callback`으로 지정합니다. 사용자 액세스 토큰 만료를 사용하고 Webhook은 비활성화합니다. 설치 범위는 **Only on this account**를 선택합니다. 저장소 권한은 **Contents Read and write**, **Actions Read-only**, 자동으로 부여되는 **Metadata Read-only**입니다. 계정 권한과 Webhook 이벤트는 비워 둡니다.
4. App을 LuvZian 계정에 설치하면서 **Only select repositories**로 실제 Pages 저장소와 전용 Private 저장소 두 개만 선택합니다. 설치 관리 화면 `https://github.com/settings/installations/<숫자>`의 숫자를 `INSTALLATION_ID`로 사용합니다. Pages 브랜치 정책은 사용자에게 GitHub App을 통한 일반 커밋을 허용해야 합니다. 기존 정책을 변경해야 하는 경우 먼저 정책을 확인하세요.
5. 아래 환경변수를 Cloudflare에 등록하고 Worker를 별도로 배포합니다. App의 **Client ID**와 새 **Client Secret**을 사용합니다. 만료되는 GitHub App 사용자 토큰을 쓰므로 설치용 Private Key는 생성할 필요가 없습니다. GitHub App 사용자 ID와 두 저장소의 실제 Push 권한을 로그인 때 확인하고, 관리 API에서도 권한을 확인합니다. 토큰은 Worker가 암호화한 HttpOnly 세션에만 저장됩니다. 로그인에는 OAuth state와 PKCE를 사용하며, 쓰기 API는 같은 Origin과 CSRF 토큰을 요구합니다.

| 환경변수 | 값 |
| --- | --- |
| `STUDIO_ORIGIN` | `https://zian-journal-studio.<서브도메인>.workers.dev`처럼 경로와 마지막 슬래시를 제외한 Origin |
| `ADMIN_ID` | `122139484`. `gh api users/LuvZian --jq .id`로 다시 확인할 수 있습니다. |
| `GITHUB_CLIENT_ID` | App 설정의 Client ID |
| `GITHUB_CLIENT_SECRET` | App에서 발급한 값. Cloudflare Secret으로 등록 |
| `SESSION_KEY` | `openssl rand -base64 32`로 만든 키. Cloudflare Secret으로 등록 |
| `INSTALLATION_ID` | 해당 App 설치의 숫자 ID |
| `DRAFT_REPOSITORY` | 예를 들어 `LuvZian/journal-private` |
| `DRAFT_BRANCH` | 초기화한 비공개 저장소의 브랜치. 예: `main` |

설정 예제는 [studio/.dev.vars.example](studio/.dev.vars.example)에 있습니다. Wrangler는 Node.js 24에서 실행합니다. 실제 값은 예제 파일을 복사한 `studio/.dev.vars`에 넣어 로컬에서 쓰거나, 소스 디렉터리 밖의 권한 제한 파일로 만들어 `--secrets-file`로 운영 배포 시 전달합니다. 실제 값이 든 파일은 Git에 추가하지 않습니다.

```sh
npx --yes wrangler@4.175.0 login
npm run studio:deploy -- --secrets-file /absolute/path/to/journal-studio-secrets.env
```

로컬은 `npm run studio:dev`로 열며, 실제 GitHub 로그인을 로컬에서 시험할 경우 GitHub App에 `http://localhost:8787/studio/auth/callback`을 등록합니다. 쓰기 테스트를 해야 하는 경우 운영 저장소에 시험 글을 발행하기 전에 배포 범위를 확인하세요. GitHub App과 Cloudflare 계정 설정은 운영자가 진행합니다. 무료 플랜으로 시작할 수 있으며, 특히 긴 본문과 여러 이미지의 실제 운영 배포 시간은 최초 설정 후 확인하세요. CPU 또는 요청 한도에 걸리면 글·이미지 크기를 먼저 줄일 수 있습니다. [Cloudflare Workers 한도](https://developers.cloudflare.com/workers/platform/limits/) · [Worker Secret 설정](https://developers.cloudflare.com/workers/configuration/secrets/) · [GitHub App 사용자 인증](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app)

### 작성, 발행 및 복구

1. 관리자는 설정한 Worker 주소의 `/studio/`에서 GitHub로 로그인합니다. 세션은 최대 1시간입니다. 일반 방문자는 포트폴리오에서 로그인 없이 공개 글을 읽습니다.
2. 새 글에서 Markdown을 작성하고 요약·카테고리·태그·언어·슬러그를 설정합니다. 글 설정에서 요약, 슬러그, 태그와 번역을 편집할 수 있습니다. 새 글의 슬러그는 제목에서 생성하며 GitHub 저장 시 중복을 다시 확인합니다. 브라우저는 입력을 짧게 지연한 뒤 해당 기기에 복구용으로 저장하고, 편집 중인 글을 최대 약 1분 간격으로 Private 저장소에 저장합니다. 수동 저장도 가능합니다. 충돌 시 다른 버전을 덮어쓰지 않으며 현재 입력을 새 초안으로 복사해 복구할 수 있습니다. 공유 기기를 사용했다면 로그아웃 후 해당 Worker의 사이트 데이터도 삭제합니다. 로그아웃은 서버 쪽에 GitHub 토큰 철회를 요청하고 브라우저 세션을 지웁니다.
3. PNG, JPEG, WebP를 선택하거나 본문에 붙여넣고 드래그할 수 있습니다. 브라우저에서 최대 1,600px WebP로 압축하고 Worker가 실제 이미지 형식과 크기를 확인합니다. 글당 최대 6개, 이미지당 최대 650KB를 저장합니다. 현재 글에 업로드한 이미지 중 본문·번역에서 참조하거나 대표로 선택한 것만 공개됩니다. 초안 본문에서 이미지를 제거·저장한 후 저장소의 이미지도 삭제할 수 있습니다.
4. **공개 발행** 확인 후 App 사용자 인증으로 `main`에 Markdown과 필요한 이미지를 한 커밋으로 저장합니다. `expectedHeadOid`와 저장본 버전으로 충돌을 감지합니다. 발행 요청과 완료는 구분합니다. Studio에서 GitHub Actions의 빌드·배포 상태를 확인하며, 성공한 뒤 공개 링크를 표시합니다. 편집본이 공개 커밋의 버전과 다르면 이전 공개본의 배포 결과로 표시합니다. 실패하면 Private 원본은 그대로 남습니다. 수정하거나 저장한 초안을 다시 발행하면 새 배포가 실행됩니다. [GitHub Pages Actions](https://github.com/LuvZian/luvzian.github.io/actions/workflows/deploy.yml)
5. **공개 내리기**나 **휴지통으로 이동**을 선택하면 공개 브랜치에서 해당 파일을 제거하고 Pages 배포를 요청합니다. 휴지통에서 복구하면 편집본이 돌아오며 나중에 별도로 다시 발행할 수 있습니다. 이미 공개된 글 또는 이미지는 이전 Git 커밋, 캐시 및 복제본에 남을 수 있습니다.
6. 백업에는 전용 Private 저장소를 권한이 제한된 기기에 복제해 보관합니다. 삭제·수정 실수는 휴지통을 우선 사용하고, Git을 이용해 복구할 때는 `journal/posts/`, `journal/index.json`, 연결된 이미지 경로의 같은 시점 버전을 함께 복원합니다. 공개 커밋은 이전 기록 위에 복구 커밋을 추가합니다.

### 문제 해결

- **로그인 거부**: Callback URL과 Origin의 스킴·호스트·포트, 관리자 ID, GitHub App 설치 ID, 두 저장소에 대한 Push 권한을 확인합니다. Private 저장소의 공개 상태와 브랜치도 확인합니다.
- **미디어 오류**: 지원 형식, 크기, 이미지 개수 및 현재 글 업로드 여부를 확인합니다. 이미 사용 중이면 본문이나 대표 이미지에서 제거하고 먼저 저장합니다.
- **충돌 또는 API 한도**: 먼저 사본을 보존하고 최신 글을 다시 엽니다. API 한도는 대기 후 재시도합니다. 충돌로 발행이 중단되어도 기존 공개 파일과 Private 원본은 유지됩니다.
- **배포 지연 또는 실패**: `main` 커밋과 Actions의 같은 SHA를 확인하고 `github-pages` 환경, 배포 로그 및 Pages 설정을 확인합니다. 실제 앱을 등록한 뒤 첫 승인된 글로 App 사용자 토큰 커밋에서 Push 워크플로가 시작되는지 확인합니다.
- **비밀 값 노출**: GitHub App Client Secret과 Worker 세션 키를 교체합니다. 장기 사용자 토큰은 이 구성에서 저장하지 않습니다.

이전 `/Portfolio/` 주소를 가리키는 외부 링크는 새 루트 주소로 갱신합니다.

### Studio의 템플릿, 이력, 백업

템플릿 커스텀 항목과 분류 정렬, 카테고리 이동 및 태그 별칭은 Private 저장소의 `journal/library.json`에 저장됩니다. 카테고리 삭제 시 `미분류` 또는 선택한 카테고리로 초안 분류가 이동합니다. 태그를 이름 변경하거나 병합한 결과도 관리 화면과 이후 발행본에 반영됩니다. 이미 배포된 글의 메타데이터는 그 글을 다시 발행하는 시점에 갱신됩니다.

에디터의 **추가 옵션**에서 수정 이력, Markdown 가져오기·다운로드, 키보드 단축키를 열 수 있습니다. 최근 30개 GitHub 커밋을 기준으로 이전 본문과 현재 편집 내용을 비교합니다. 복원은 새 비공개 커밋을 만들며 기존 공개 URL과 공개본을 유지합니다. Markdown 가져오기는 안전한 YAML Frontmatter만 해석합니다. 상대 이미지 경로와 Notion·Obsidian 전용 문법을 발견하면 편집기에 원문을 유지하고 확인 항목을 보여 줍니다. Studio에 업로드한 이미지로 경로를 바꾼 뒤 발행할 수 있습니다.

대시보드 **백업**에서 일반 글과 첨부 이미지를 ZIP으로 내보냅니다. **공개 글 ZIP**은 공개 저장소의 발행본을, **비공개·임시 글 ZIP**은 현재 편집본을 포함합니다. 개별 Markdown은 메타데이터와 원문을 내보냅니다. 브라우저 복구본은 글별로 유지되고, 정상적으로 로그아웃하면 이 브라우저의 복구본을 지웁니다.

### 선택 설정 · 방문자 통계

Cloudflare Web Analytics의 무료 웹 통계를 사용합니다. 공개 GitHub Pages에 수동 비콘을 설치할 수 있고, Studio에선 Cloudflare GraphQL API의 데이터를 기간별·경로별로 표시합니다. 학습 활동 통계는 기존 Private 저장소 글 메타데이터만 읽습니다. 외부 데이터베이스를 추가하지 않습니다.

1. Cloudflare의 **Web Analytics**에서 사이트 호스트 `luvzian.github.io`를 등록하고 수동 설치용 비콘 토큰과 Site Tag를 확인합니다.
2. 공개 레포지토리의 **Settings → Secrets and variables → Actions → Variables**에 `PUBLIC_WEB_ANALYTICS_BEACON`을 등록합니다. 이 값은 브라우저 비콘에 포함되는 공개 토큰입니다. Pages 워크플로를 실행하면 공개 포트폴리오에만 비콘이 들어갑니다.
3. Worker의 Cloudflare 설정에 `ANALYTICS_ACCOUNT_ID`, `ANALYTICS_SITE_TAG`, 해당 계정의 **Analytics Read** 권한만 가진 `ANALYTICS_API_TOKEN`을 입력합니다. API 토큰은 Worker Secret으로 저장합니다. Pages 변수, 브라우저 설정, 공개 레포에는 이 API 토큰을 입력하지 않습니다.

비콘과 조회 권한이 연결되면 7·30·90일 방문·조회·인기 글·유입 호스트를 표시합니다. Cloudflare 수집·샘플링 방식에 따라 집계되며, 연결 정보가 비어 있으면 미연동으로 표시합니다. GitHub Pages와 기존 Cloudflare Workers Free 한도에서 시작하며, 이번 설정은 별도 유료 서비스를 추가하지 않습니다. [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/about/) · [Cloudflare 데이터 보관 및 수집](https://developers.cloudflare.com/web-analytics/faq/)
