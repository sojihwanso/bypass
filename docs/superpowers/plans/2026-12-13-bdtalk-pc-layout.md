# 보딩톡 PC 화면 개편 (4.0.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PC(≥961px)에서 두 줄 메뉴바와 화면을 채우는 배치로 바꾼다. 휴대폰은 그대로 둔다.
**Architecture:** 한 파일 `apps/bdtalk/index.html`에 CSS 블록 `/* v4.0 PC 개편 */`을 더하고, 메뉴 아이콘과 치트시트 미리보기 패널(`#phrase-preview`)을 마크업·JS로 추가한다. 시안 `.superpowers/mock/bdtalk-C.html`이 기준이다.
**Tech Stack:** vanilla HTML/CSS/JS, ego-browser 검사.
**Spec:** docs/superpowers/specs/2026-12-13-bdtalk-pc-layout-design.md

## Global Constraints
- 960px 이하 화면은 픽셀 단위로 바뀌지 않는다(기존 UI 검사 over/errs/wraps 빈 배열 유지).
- 버전·bypass 로고는 우측 최상단 유지. 버전 4.0.0, PATCH_NOTES 같은 커밋.
- 선택 칸: `background: var(--accent)`, 글자 `#fff`, `::after` 밑줄 없음, 아래 테두리 없음.
- 최대 폭 `min(1680px, 94vw)` (≥1200px).

## Review Focus
- 961~1199px: 미리보기·상세 패널 없이 한 칸, 메뉴 5등분이 글자 잘림 없이 들어감.
- 검색 결과 0건일 때 미리보기 패널이 이전 문장을 남기지 않는다.
- 한자/표지 카드 탭(`charTab==='kanji'`)에서 문자 화면이 빈 오른쪽 칸 없이 한 칸.
- 퀴즈·크게 보기 열림 중 메뉴바 inert 처리(QUIZ_INERT) 그대로.
- 언어 바꿈(ja/zh/th/vi) 때 미리보기가 새 언어 첫 문장으로 바뀐다.

### Task 1: PC 배치 검사 작성 (실패 확인)
**Files:** Create `docs/superpowers/tests/passport-snap-pc.mjs`
- [ ] 검사 `pc` (CFG.ts 사용, 1440·1920·1100·390): 1440에서 `.nav-inline` 위쪽이 `.brand` 아래쪽보다 아래, 탭 5개 폭 차이 ≤2px, 선택 탭 배경 = `--accent` 계산값, `::after` content `none`; 1920에서 `.container` 폭 = min(1680, 0.94×1920)±2; 치트시트에서 `#phrase-preview` 보이고 4번째 항목 hover·focus 후 미리보기 원문이 그 문장; 검색 "zzzz" 후 미리보기가 빈 안내; 문자에서 `#char-detail-bar` 왼쪽 x > `#char-content` 오른쪽 x, kanji 탭에서 `#char-content` 폭 ≥ 컨테이너의 90%; 오답노트 2문장 넣고 `#wrong-notes-list` 열 2개; 1100에서 미리보기 숨김·탭 글자 넘침 없음; 390에서 `.tabbar` 보이고 `#phrase-preview` 숨김.
- [ ] 실행: `(echo "const CFG={ts:'보딩톡 PC'};"; cat docs/superpowers/tests/passport-snap-pc.mjs) | ego-browser nodejs` → FAIL.

### Task 2: 메뉴바 두 줄 + 아이콘
**Files:** Modify `apps/bdtalk/index.html` (topbar 마크업 ~1325, CSS 끝 블록)
- [ ] `.nav-inline .nav-tab`마다 하단 탭바와 같은 svg를 `<svg class="ico nav-ico">`로 앞에 넣는다.
- [ ] ≥961px CSS: `.topbar-left{display:contents}`, 메뉴 order 3·flex-basis 100%·5등분 격자, 선택 칸 규칙(Global Constraints), 배지 흰 바탕.

### Task 3: 폭 + 치트시트 미리보기 + 문자 상세 + 오답 두 칸
**Files:** Modify `apps/bdtalk/index.html`
- [ ] `<aside id="phrase-preview" aria-live="polite">`를 `#view-phrases` 끝에 둔다. `renderPhrasePreview(p|null)`: 범주·원문(segmentedHTML)·읽기·한글 발음(showKoPron)·뜻·팁·[크게 보기]·[듣기]; null이면 "검색 결과가 없어요".
- [ ] `#phrase-list`에 mouseover·focusin 위임으로 미리보기 갱신, `renderPhraseList` 끝에서 첫 결과로 초기화.
- [ ] ≥1200px CSS: 폭, 두 칸 격자(치트시트 420px, 문자 340px sticky), `#view-chars.kanji-mode`(JS가 kanji 탭에서 붙임)는 한 칸, `#wrong-notes-list` 2열.

### Task 4: 확인·문서·배포
- [ ] Task 1 검사 PASS, 기존 packs/ui/thvi/linebreak 통과.
- [ ] 1440·1920 캡처 확인(ja·th·vi).
- [ ] VERSION 4.0.0, PATCH_NOTES, DESIGN.md 절 추가, 커밋·푸시, 실서버 4.0.0 확인, 메모리 갱신.
