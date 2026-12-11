# 바이브코딩 경진대회 입상 축하 팝업 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 메인(`/index.html`)에 PC에서만 뜨는 입상 축하 팝업을 붙인다.

**Architecture:** 기존 `.dlg` 대화상자 패턴을 따른 `<dialog id="award-dialog">` 하나 + 짧은 인라인 스크립트. 그림은 `assets/award-2026-vibecoding.webp`(시안 A4를 1000px webp로 변환). 다른 코드·문구는 건드리지 않는다(메인 사이트 규칙).

**Tech Stack:** 정적 HTML/CSS/JS, Vercel.

**Spec:** 이 대화의 확정 시안 `~/작업/bypass_입상팝업/popup_preview.html`(오른쪽 카드) + `popup_A4.png`.

## Global Constraints

- 문구: 태그 "축하해요!", 제목 "BYPASS 크루 2명 / 우수상 수상!", 안내 "2026학년도 바이브코딩 경진대회 / 국립목포해양대학교 GPS교육혁신본부 주최"(두 줄 고정, 가운데)
- 명단(왼쪽 정렬): 우수상 양*성 · 상금 20만 원 · 목포 탈출 - 목포항 3D 시뮬레이터 / 우수상 박*언 · 상금 20만 원 · PCTC 실습항해사 입문과정
- 손글씨(왼쪽 정렬): "코딩 하나도 모르고 시작했던 크루가 상까지! ↗"
- 좌하단 "하루 동안 보지 않기"(24시간 숨김, localStorage `bypass-award-2026-hide-until`), 우하단 "닫기"
- PC만: `(min-width: 1024px) and (hover: hover) and (pointer: fine)`
- 부팅 화면(3.5초) 뒤에 연다. 노출 기간 2026-12-12 ~ 12-25, 2026-12-26 00:00(KST)부터 열지 않는다.
- 메인 사이트에는 버전·패치노트 규칙을 적용하지 않는다.

## Review Focus

- 모바일·태블릿 폭에서는 절대 열리지 않아야 한다.
- 제보·합류 주소(`?report=1`, `?join=1`)로 들어와 다른 대화상자가 열려 있으면 팝업을 띄우지 않는다.
- localStorage를 못 쓰는 브라우저(사생활 모드)에서 오류 없이 그냥 매번 뜬다.
- 배경 클릭·Esc로도 닫힌다.
- 그림을 못 불러와도 글은 정상으로 보인다(alt, 고정 비율).

---

### Task 1: 팝업 추가

**Files:**
- Create: `assets/award-2026-vibecoding.webp`
- Modify: `index.html` (CSS는 `/* 대화상자 */` 블록 끝, 마크업은 `#notice-dialog` 앞, 스크립트는 `</body>` 앞 `egg.js` 뒤)

- [ ] **Step 1:** A4를 1000×500 webp(quality 85)로 변환해 `assets/`에 둔다.
- [ ] **Step 2:** `.award-*` CSS, `<dialog class="dlg award-dialog" id="award-dialog">` 마크업, 여는 스크립트를 넣는다.
- [ ] **Step 3: 확인** — 로컬 서버로 열어 (a) 1440px 폭에서 4초쯤 뒤 열림, 스크린샷 (b) "하루 동안 보지 않기" 뒤 새로고침하면 안 열림 (c) 800px 폭·터치 에뮬레이션에서 안 열림 (d) `?join=1`에서 안 열림.
- [ ] **Step 4: 커밋·푸시** — `git status -sb` 확인, fetch 후 rebase, 이 두 파일과 계획서만 커밋.
- [ ] **Step 5:** 배포 후 teambypass.vercel.app에서 실제로 뜨는지 확인.
