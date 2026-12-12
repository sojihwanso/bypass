# 보딩톡 이름·아이콘 변경 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 여권스냅을 보딩톡으로 바꾸고, 상단 '여' 마크를 안티그래비티가 그린 벡터 아이콘으로 교체한다.

**Architecture:** `apps/passport-snap/index.html` 하나를 고친다(이름 9곳, `.brand-mark`). 아이콘은 인라인 SVG로 넣는다. 테스트 도구가 없으므로 검증은 grep과 Playwright 화면 확인으로 한다.

**Tech Stack:** vanilla HTML/CSS/JS, agy CLI(gemini-4-neon-medium), Playwright MCP

**Spec:** `docs/superpowers/specs/2026-12-12-boardingtalk-rename-design.md`

## Global Constraints
- 주소 `/apps/passport-snap/`, 저장 키 `passportsnap.v1`, 파일명 `og.jpg`·`egg.webp`, favicon은 바꾸지 않는다.
- 아이콘은 안티그래비티로 만든다. Claude가 직접 그리지 않는다. Claude는 크기·색 맞춤만 한다.
- agy 지시문에는 rm 금지, python3 금지, 명령을 &&로 잇지 않기를 넣는다.
- 버전은 `2.6.0`이다. 패치노트는 같은 커밋에 넣는다.

## Review Focus
- 640px 이하에서 타이머 칩이 보일 때 이름이 숨고 아이콘만 남아야 한다. 겹치면 안 된다.
- 언어를 바꾸면 `document.title`이 다시 쓰인다(2860행). 이때도 '보딩톡'이어야 한다.
- 아이콘이 34px, 흰 선, accent-dark 바탕에서 알아볼 수 있어야 한다.
- 스크린리더용 이름(aria-label, sr-only h1)도 보딩톡이어야 한다.
- 기존 사용자의 진도(localStorage)가 유지되어야 한다.

---

### Task 1: 아이콘 시안 받기

**Files:**
- Create: `~/작업/passport-snap-assets/boardingtalk-icon-{a,b,c}.svg`
- Create: scratchpad 비교 페이지

**Interfaces:**
- Produces: 사용자가 고른 SVG 1개. viewBox `0 0 24 24`, `stroke="currentColor"`, fill 없음.

- [ ] **Step 1:** `~/작업/passport-snap-assets`에서 agy를 `--mode accept-edits`로 실행해 SVG 3개를 받는다.
  - 모양: 탑승권 반쪽(절취선 홈) + 작은 말풍선.
  - 형식: 24×24 viewBox, 선 두께 2, round cap/join, 단색 currentColor, 텍스트 없음.
  - 시안마다 구성을 다르게 한다.
- [ ] **Step 2:** 세 파일이 생겼는지, 올바른 SVG인지 연다.
- [ ] **Step 3:** 상단 바 크기(34px 원, accent-dark 바탕, 흰 선)로 나란히 놓은 비교 페이지를 만든다. 스크린샷을 찍어 사용자에게 보여 주고 고르게 한다.

### Task 2: 이름 변경 + 아이콘 적용 + 2.6.0

**Files:**
- Modify: `apps/passport-snap/index.html` 6, 9, 1018–1020, 1051, 1059, 1265, 2860행, `.brand-mark` CSS(163, 837행), VERSION/PATCH_NOTES
- Modify: `apps/passport-snap/DESIGN.md`(name, 201, 207, 334행), `apps/passport-snap/PRODUCT.md:49`

- [ ] **Step 1:** 9곳의 '여권스냅'을 '보딩톡'으로 바꾼다. 조사도 다듬는다.
- [ ] **Step 2:** `<span class="brand-mark">여</span>`를 고른 SVG로 바꾼다.
  - aria-hidden을 붙이고, 아이콘 크기는 18px 안팎으로 맞춘다.
  - `.brand-mark`의 글자용 스타일은 아이콘 정렬에 맞게 정리한다.
- [ ] **Step 3:** VERSION을 `'2.6.0'`으로 올린다. 패치노트 항목: "앱 이름을 '보딩톡'으로 바꾸고, 이름 앞 아이콘을 탑승권·말풍선 모양으로 새로 그림".
- [ ] **Step 4:** DESIGN.md·PRODUCT.md의 이름과 브랜드 마크 설명을 고친다.
- [ ] **Step 5: 검증**
  - `grep -c 여권스냅 apps/passport-snap/index.html`의 결과가 `0`이어야 한다.
  - Playwright 1440·390 화면에서 상단 바와 탑승권을 확인한다. 390 화면은 타이머 칩이 켜진 상태도 본다.
  - 언어를 바꾼 뒤 `document.title`이 '보딩톡 — …'인지 본다.
  - 콘솔 오류는 0건이어야 한다.
- [ ] **Step 6:** `git status -sb` → 커밋 → `git fetch` → rebase → push. 배포된 페이지를 curl로 받아 VERSION 2.6.0을 확인한다.
- [ ] **Step 7:** 메모리(`passport-snap-project.md`, MEMORY.md 한 줄)에 새 이름을 반영한다.
