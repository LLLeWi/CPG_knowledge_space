# 중부경(CPG) 협업 및 원고 발행 가이드

이 저장소는 코드(HTML/CSS/JS)를 수정하지 않고 `content/posts/` 폴더에 마크다운 원고만 추가해 글을 올리고 내리는 구조입니다.

## 1. 글 올리기 (새 원고 작성)

1. `content/posts/_template.md`를 복사해 `YYYY-MM-DD-영문슬러그.md` 형식으로 새 파일을 만듭니다. (예: `2026-12-25-linear-algebra-svd.md`)
2. 상단 프론트매터의 `id`, `title`, `authorIds`, `category`, `date`를 채우고 **`status: "published"`**로 바꿉니다.
   - 단독 집필: `authorIds: ["gnu-mathphys"]`
   - 공동 집필: `authorIds: ["gnu-mathphys", "cau-policy"]`
   - 단체 명의: `authorIds: ["cpg-team"]`
   - 주의: 프론트매터 값 줄 끝에 `# 주석`을 붙이지 마세요. 주석은 별도 줄에만 작성하세요.
3. `main`에 푸시(또는 PR 병합)하면 GitHub Actions가 자동으로 `node scripts/build-posts.mjs`를 실행해 `data/posts.json`을 갱신합니다.

## 2. 글 내리기 / 임시 저장

- 글을 지우지 않고 사이트에서만 내리려면 해당 `.md` 파일의 `status`를 `"hidden"` 또는 **`"draft"`**로 바꾸어 `main`에 푸시합니다.
- 빌드 스크립트가 해당 글을 `data/posts.json`에서 제외하므로 배포 데이터에도 노출되지 않습니다.

## 3. Git 충돌 방지 규칙

- `data/posts.json`은 절대 직접 편집하지 마세요. 이 파일은 GitHub Actions(또는 로컬 `npm run build`)가 생성하는 산출물입니다.
- 각 필진은 본인이 작성한 `content/posts/YYYY-MM-DD-slug.md` 파일만 생성·수정하세요.
- `data/categories.json`, `data/members.json`, `assets/*` 등 공통 파일을 고칠 때는 반드시 작업 전 `git pull` 하고, 짧은 작업 브랜치로 PR을 올려 반영합니다.
- 빌드 실패 알림이 오면 Actions 로그에서 `[빌드 오류]`, `[중복 ID 오류]`, `[카테고리 오류]`, `[필진 오류]` 메시지를 확인하세요.

## 4. 메뉴 · 카테고리 · 멤버 관리

- 상단 메뉴: `data/pages.json`에서 `visible: true/false`, `order` 조정
- 주제 카테고리: `data/categories.json`에서 항목 추가 또는 `visible: false`
- 필진·단체 명의: `data/members.json`에서 개인(`"type": "member"`) 또는 단체(`"type": "organization"`) 추가. 활동 중단 멤버는 **삭제하지 말고 `"active": false`**로 바꾸세요(과거 글의 작성자 표기와 `?author=` 링크를 보존하기 위함).

## 5. 유용한 공유 링크

- 단체 명의 글 모아보기: `/?page=archive&author=cpg-team`
- 특정 필진 글 모아보기: `/?page=archive&author=gnu-mathphys`
- 분야 + 필진 교차 필터: `/?page=archive&category=math&author=gnu-mathphys`

## 6. 최초 1회 GitHub 저장소 필수 설정

1. GitHub Pages 배포: Repository `Settings` → `Pages` → Source: `Deploy from a branch` (`main` / `/ (root)`).
2. Actions 커밋 권한: Repository `Settings` → `Actions` → `General` → Workflow permissions → `Read and write permissions` 선택 후 Save.
3. 로컬 미리보기: `file://` 직접 열기는 `fetch()`가 차단되므로 VS Code Live Server 또는 `npx serve .`로 확인하세요.
