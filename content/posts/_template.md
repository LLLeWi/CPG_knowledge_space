---
# [필수] URL에 쓰이는 고유 슬러그 (?post=값). 다른 원고와 절대 겹치면 안 됨.
# 주의: 아래 parseFrontmatter 파서는 값 뒤의 인라인 '# 주석'을 분리하지 않으므로, 주석은 반드시 별도 줄에만 작성하세요.
id: "template-sample-post"
# [필수] 한국어 제목
title: "여기에 글 제목을 입력하세요"
# [선택] 영문 제목 (비워두면 한국어 제목을 그대로 표시)
titleEn: "Enter English title here"
# [선택] 목록 카드 및 본문 상단 요약
summary: "핵심 내용을 1~2문장으로 요약하세요."
summaryEn: "Write a 1-2 sentence summary in English."
# [필수] 작성자 ID 배열 (data/members.json에 등록된 id만 허용)
# - 단독 집필: ["gnu-mathphys"]
# - 공동 집필: ["gnu-mathphys", "cau-policy"]
# - 단체 명의: ["cpg-team"]
authorIds: ["gnu-mathphys"]
# [필수] 카테고리 ID (math | physics | tech | baseball | essays)
category: "math"
# [필수] 작성일 (YYYY-MM-DD 형식, 최신순 정렬 기준)
date: "2026-12-20"
# [필수] 공개 상태 (published | hidden | draft)
# 이 템플릿은 draft 상태라 빌드에서 자동 제외됩니다. 실제 발행 시 "published"로 바꾸세요.
status: "draft"
# [선택] 홈 화면 '주요 기고글' 영역 노출 여부 (true | false)
featured: false
# [선택] 태그 목록
tags: ["태그1", "태그2"]
---

본문은 여기에 작성합니다. 현재 `scripts/build-posts.mjs` 기본 파서가 지원하는 문법은 아래와 같습니다.

## 대제목 (H2)

### 소제목 (H3)

일반 문단은 **굵게**, *기울임*, `인라인 코드`를 지원합니다.

> 인용문은 `>`로 시작합니다.

- 글머리 기호 항목 1
- 글머리 기호 항목 2

인라인 수식: $E = mc^2$

블록 수식:

$$\int_{-\infty}^{\infty} e^{-x^2}\, dx = \sqrt{\pi}$$

```python
print("코드 블록도 수식·HTML과 충돌 없이 안전하게 렌더링됩니다.")
```
