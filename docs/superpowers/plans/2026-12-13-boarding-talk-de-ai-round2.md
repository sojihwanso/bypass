# 보딩톡 AI 티 2차 정리 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** v2.15.0 화면 전체를 다시 점검해서 나온 결함 2건과 반복·장식 패턴 8건을 빼는 쪽으로 정리한다.

**Architecture:** 단일 파일 `apps/passport-snap/index.html`(CSS·마크업·JS). 새 기능 없이 지우거나 기존 토큰 안에서 고친다. 검수는 ego-browser 스크립트(탭 하나, CDP로 화면 크기 전환).

**Tech Stack:** vanilla JS/CSS, ego-browser, impeccable detect, humanize-korean(light).

**Spec:** 1차 계획 `docs/superpowers/plans/2026-12-13-boarding-talk-de-ai-and-local-info.md`(전역 제약 그대로) + 이 문서의 진단표. 진단 시안: `~/작업/passport-snap-assets/ai-tell-audit-2/index.html`.

## Global Constraints

- 저장 키 `passportsnap.v1`, 주소, 기능 동작은 바꾸지 않는다.
- 버전은 Task마다 올리고 같은 커밋에 PATCH_NOTES 항목을 넣는다.
- 탑승권 영문 대문자(BOARDING PASS, SEOUL, TOKYO), 바코드, 도장, 어두운 안내판은 주제 어휘라 그대로 둔다.
- 문구는 해요체, 느낌표·홍보어 없음. 띄운 가운뎃점(` · `)과 화살표 꼬리 금지(1차 계획 규칙).
- 색은 DESIGN.md 토큰만 쓴다. 새 색·새 글꼴 도입 금지.
- 매 Task 뒤 `check.mjs`(넘침 0, 오류 0, 줄바꿈 0) + `impeccable detect` 0건.

## 진단 (2026-12-13, v2.15.0, PC 1440·휴대폰 390, ja·zh, 22개 화면)

측정: 그라데이션 0, 이모지 아이콘 0, ` · ` 0, 화살표 꼬리 0, 그림자 4곳. 문구 humanize 지표 위험도 '낮음'(light), 단 연결어미 뒤 쉼표 비율 z=+3.85.

| # | 등급 | 분류 | 증거 | 해 | 빼기·고치기 |
|---|---|---|---|---|---|
| F1 | P1 | 결함 | 긴급 띠의 "이럴 때 이렇게 말해요" 묶음이 왼쪽 가장자리에 붙음(PC·휴대폰). `.sign-sos .sign-say { margin: 4px 0 0 }` — 2.15.0에서 생김 | 띠 안에서만 여백이 깨져 고장 나 보임 | 띠 안쪽 여백(20px, 휴대폰 16px)을 준다 |
| F2 | P1 | 결함 | 코스 줄 DAY 1에 "오늘"과 "오늘 탑승"이 나란히(휴대폰은 제목 아래·오른쪽) — `index.html` `state_`와 `hint` | 같은 말 두 번 | 오늘 줄은 `course-status` 를 빼고 `hint`만 남긴다 |
| F3 | P1 | 결함 | 화면 글자 크기 11.5px·12.5px가 PC 홈 텍스트 131개 중 86개(도착 안내 라벨·부제, 코스 부제, 칩, 팁 상자) | 휴대폰에서 읽기 힘듦, 위계가 작은 글씨로 뭉개짐 | 11.5px는 로마자·개수에만. 부제·라벨은 14px(`--fs-small`) |
| F4 | P2 | 반복 | 텍스트 131개 중 97개가 700~800 굵기. CSS 선언 800×50, 700×46, 400·500×10 | 전부 굵어서 무엇이 중요한지 안 보임 | 800은 화면 제목·목표 문장·탑승권 숫자만. 라벨·부제는 400~600 |
| F5 | P2 | 반복 | 치트시트 210줄마다 분류 배지 + 테두리 버튼 4개(☆ 듣기 천천히 크게 보기) + 회색 팁 상자 | 같은 묶음이 210번, 버튼 줄이 문장보다 시끄러움 | 분류 칩을 고르면 배지 숨김. 부제는 "문장을 누르면 크게 보여요"인데 실제로는 문장에 클릭이 없다(`.phrase-item`에 onclick 없음, "크게 보기" 버튼만 `openShowCard`). 일본어 문장 자체를 크게 보기 버튼으로 만들고 "크게 보기" 버튼을 뺀다. 팁은 회색 상자 없이 흐린 글자 |
| F6 | P2 | 반복 | 오답노트 빈 화면: 부제("틀린 문장과 문자가 저절로 모여요")를 빈 상자가 다시 말함 + 흐린 연녹색 비활성 버튼 | 같은 말 두 번, 누를 수 없는 버튼 | 빈 상자 설명 문장 삭제, 비어 있을 때 복습 버튼 숨김 |
| F7 | P2 | 반복 | 상단 "쓸 수 있는 문장 0 개, 도장 0 개" 알약 — 홈 오른쪽 '학습 기록'과 같은 정보, 0일 때도 보임 | 머리띠가 꽉 차고 정보 중복 | 둘 다 0이면 숨김. 숫자와 '개' 사이 간격 제거 |
| F8 | P2 | 문구 | 도움말 제목 "사이트 기능 도움말", 긴 문단 5개, "~들려주고 암기 팁이 나오고," 같은 사슬. 연결어미 쉼표 z=+3.85 | 읽기 전에 지침 | 제목 "보딩톡 사용법", 문단을 2~3문장으로, humanize light(보수)로 쉼표 정리 |
| F10 | P2 | 반복 | 홈 안내판 머리줄 "현지 정보 1/11" + ‹ › (사용자 지적, 2026-12-13). 회전 배너 틀 그대로이고, 아래 "현지 정보 전체 보기"와 "현지 정보"가 두 번. 안내판 위쪽이 탑승권보다 높게 떠서 두 칸 윗선이 어긋남 | 첫눈에 광고 배너처럼 보이고 정렬이 흐트러짐 | 머리줄 삭제. 아래 줄을 "현지 정보 11개 모두 보기"(왼쪽) + 작은 ‹ ›(오른쪽) 한 줄로. 안내판 윗선을 탑승권 윗선에 맞춤(시안 A) |
| F9 | P3 | 불일치 | 문자 표 선택 칸만 연녹색 바탕·테두리 — 앱의 선택 규칙은 먹색 | 선택 표시가 화면마다 다름 | 먹색 테두리 + 흰 바탕(Ink Selection Rule) |

그대로 둘 것: 탑승권 영문 대문자·바코드·톱니 가장자리, 안내판 픽토그램, 홈 오른쪽 세 칸 구성, 도장 원.
모르는 것: 실제 휴대폰(iOS Safari) 글꼴 굵기 렌더링, 학습 기록이 많은 사용자의 화면.

## Review Focus

1. 기록이 있는 사용자(도장 3개, 오답 5개) — F6·F7 숨김 조건이 거꾸로 걸리지 않는지.
2. 치트시트 검색·고정(★) 보기 — F5에서 배지를 숨기는 조건이 '분류 칩 선택'일 때만인지.
3. zh 팩 — 문자 탭이 '기초 문자·성조'라 F9 선택 칸이 같은 클래스인지.
4. 여행 모드(출발일 = 오늘) — F2 수정 뒤 오늘 줄 표시.
5. 문장 누르기로 크게 보기(F5) — 키보드(Enter)로도 열리는지.

---

### Task 1 (2.15.1): 결함 F1·F2·F7 + 안내판 머리줄 F10

**Files:** Modify `apps/passport-snap/index.html` (CSS `v2.15.0 현지 정보` 블록, `renderDashboard`의 `state_`, `#stat-*` 머리띠 렌더), PATCH_NOTES.

- [ ] Step 1: `check.mjs`에 단언 추가 후 실행 — 실패 확인
  - `.sign-sos .sign-say` 왼쪽 경계 − `.sign-sos` 왼쪽 경계 ≥ 16
  - `.course-row.is-today` 텍스트에 "오늘"이 정확히 1번(“오늘 탑승”)
  - `.tip-sign-top` 없음, `.tip-sign` 윗선과 탑승권 윗선 차이 ≤ 2px(1440), ‹ › 버튼이 아래 줄에 있고 동작함
  - 기록 0일 때 머리띠 기록 알약 `offsetParent === null`; 도장 1개 seed일 때 보이고 텍스트에 "0 개" 없음
- [ ] Step 2: 고친다(위 표의 '빼기·고치기' 그대로)
- [ ] Step 3: `check.mjs` 통과, `impeccable detect` 0
- [ ] Step 4: VERSION 2.15.1, PATCH_NOTES, 커밋·푸시

### Task 2 (2.16.0): 반복 걷어내기 F5·F6

**Files:** `renderPhrases`(줄 2469 근처), `.phrase-tip` CSS, `renderNotes`(빈 상태), 도움말 문구 중 "[크게 보기]" 언급, DESIGN.md.

- [ ] Step 1: 단언 추가·실패 확인
  - 분류 칩 '식당과 카페' 선택 시 `.phrase-item .badge` 0개, '전체'에서는 210개
  - `.phrase-item` 안 "크게 보기" 버튼 0개, `.phrase-jp` 클릭과 Enter로 크게 보기 열림
  - `.phrase-tip` 배경 투명
  - 오답 0일 때 빈 상자 문단 1개(제목만 + 버튼), 복습 퀴즈 버튼 숨김
- [ ] Step 2: 구현. `.phrase-jp`를 `<button class="phrase-jp" onclick="openShowCard(id)">`로 바꾼다(키보드 Enter 자동 지원)
- [ ] Step 3: 검수(PC·휴대폰 스크린샷을 열어 확인)
- [ ] Step 4: VERSION 2.16.0, PATCH_NOTES, DESIGN.md "치트시트 줄 구성" 한 단락, 커밋·푸시

### Task 3 (2.17.0): 글자 크기·굵기 위계 F3·F4·F9

**Files:** `:root` 타입 토큰 주석, 굵기 선언 전체, `.kana-cell.selected`, DESIGN.md typography.

- [ ] Step 1: 측정 단언 추가 — PC 홈에서 12.5px 이하 텍스트 비율 ≤ 30%, 700 이상 굵기 비율 ≤ 45%; `.kana-cell.selected` 배경 = `--surface`
- [ ] Step 2: 실패 확인(현재 66%, 74%)
- [ ] Step 3: 구현 — 역할표: 화면 제목 800 / 항목 제목 700 / 버튼 700 / 라벨·부제·설명 400~500 / 탑승권 숫자 800. 11.5px는 `.kana-roma`, 개수 배지, 로마자만
- [ ] Step 4: 검수 + 1440·390 스크린샷 열어 탑승권이 흐려지지 않았는지 확인
- [ ] Step 5: VERSION 2.17.0, PATCH_NOTES, DESIGN.md, 커밋·푸시

### Task 4 (2.17.1): 도움말 문구 F8

**Files:** 도움말 마크업(`openHelpModal` 내용), PATCH_NOTES.

- [ ] Step 1: 도움말 문단을 뽑아 humanize-korean light(강도 보수)로 돌린다. 변경률 게이트 < 30%
- [ ] Step 2: 제목 "보딩톡 사용법", 문단당 3문장 이하로 나눠 반영. 버튼 이름 대괄호는 유지
- [ ] Step 3: scan1(느낌표·홍보어·화살표·` · `) 0, scan-wrap 0
- [ ] Step 4: VERSION 2.17.1, PATCH_NOTES, 커밋·푸시, 사이트 버전 curl 확인
