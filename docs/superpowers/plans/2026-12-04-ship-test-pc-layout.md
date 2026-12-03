# 선종 테스트 v1.4.0 PC 두 칸·결과 확장 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 선종 테스트에 PC 두 칸 배치, 키보드 흐름, 9척 비교판, 선사록 회사 미리보기, 내 기록, 결과 공개 연출, 육각형 바닥, 시작 화면 다듬기를 넣고 휴대폰 화면은 지금 모양을 지킨다.

**Architecture:** 한 파일 앱(`apps/ship_test/index.html`)에 렌더 함수를 더하고, PC 배치는 `@media (min-width:1024px)`의 CSS 그리드로만 바꾼다(DOM 순서 = 휴대폰 순서). 회사 자료는 선사록에서 `apps/ship_info/data/companies.js`로 빼서 두 앱이 함께 읽는다.

**Tech Stack:** 순수 HTML/CSS/JS, Playwright 테스트(`docs/superpowers/tests/ship_info`, `node run.mjs <접두>`), 로컬 서버 8792.

**Spec:** `docs/superpowers/specs/2026-12-04-ship-test-pc-layout-design.md`

## Global Constraints
- 휴대폰(1024px 미만) 결과 순서: 승선권(장단점·육각형·다른 선종 궁합) → 회사 칸(선사록 버튼 포함) → 공유·저장 → 다시 하기 → 9척 비교판 → 내 기록.
- 근거 문장은 선사록 TYPES 장단점에서만. 회사 정보는 선사록 자료 그대로.
- 옛 링크(24·36글자), 이어 하기, 친구 링크, 다크모드, 44px, 대비 4.5:1 유지.
- 선종 테스트 v1.4.0, 선사록 v3.12.1, 패치노트는 같은 커밋. 버전 표시 상단·하단 모두.
- 움직임 줄이기 설정에서는 연출·반짝임 없음.

## Review Focus
- 친구 링크(`isMine` 거짓)로 연 결과: 회사 칸·9척 비교판은 보이고, 내 기록 칸은 숨고, 기록에 들어가지 않는다 → Task 4 테스트.
- 예전 `shiptest-mine-v1` 문자열 배열이 있는 기기: 깨지지 않고 날짜 없이 보인다 → Task 4 테스트.
- 회사 자료 파일을 못 읽음(`window.SHIP_COMPANIES` 없음): 회사 칸만 숨고 오류 없음 → Task 4 테스트.
- 1024px 경계와 다크모드에서 두 칸 배치가 넘치지 않음(가로 스크롤 없음) → Task 6 테스트.
- 결과 공개 연출 중 빠른 연타·뒤로 가기: 결과가 두 번 그려지거나 멈추지 않음 → Task 7 테스트.

---

### Task 1: 회사 자료 공용 파일 (선사록 v3.12.1)
**Files:** Create `apps/ship_info/data/companies.js`; Modify `apps/ship_info/index.html` (CO 1090-1152, CAP 1167-1207, VERSION/PATCH_NOTES); Test `tests/34-v39.test.mjs`(버전 3.12.1), `tests/40-ship-test.test.mjs`.
**Produces:** `window.SHIP_COMPANIES` (CO 배열 그대로), `window.SHIP_CAP` (CAP 객체 그대로). 선사록은 `const CO = window.SHIP_COMPANIES, CAP = window.SHIP_CAP;`.
- [ ] 테스트 `st-companies-shared`: 선사록 페이지에서 `CO === window.SHIP_COMPANIES && CAP === window.SHIP_CAP`, `CO.length` 그대로(옮기기 전 값을 먼저 재서 고정).
- [ ] 실패 확인 → 파일로 옮기고 `<script src="data/companies.js">`를 types.js 다음에 → 선사록 전체 테스트 통과(`node run.mjs`).

### Task 2: 육각형 바닥
**Files:** `apps/ship_test/index.html` `groupFit`, `radarSVG`, `saveImage`.
**Produces:** `radR(v) = 12 + 0.88 * v` (v=null → 12). 기준선 k는 `radR(k)`. null 꼭짓점은 `fill:var(--card)` 빈 점.
- [ ] 테스트 `st-radar-floor`: 결과에서 원 6개의 중심 거리 ÷ R(72) ≥ 0.12, 값 100인 축은 1.0. `title`의 숫자는 실제 값 그대로.
- [ ] 구현, PNG도 같은 반지름 규칙.

### Task 3: 시작 화면 다듬기
- [ ] 테스트 `st-start-polish`: 390px·1280px에서 `#ttl`이 한 줄(높이 < 줄높이×1.5), `<br>` 없음; 반짝임 5개 모두 배 영역(그림 기준 x 22~82%, y 15~80% 사각형) 밖이고 수평선 아래(y ≥ 56%).
- [ ] 구현: `<br>` 제거, glints 좌표를 바다로.

### Task 4: 결과 새 칸 (회사·9척 비교판·내 기록)
**Produces:** `companiesFor(id) → [{n,kind}]`(선사록 `sortedFor`와 같은 순서), `historyList() → [{r,t|null}]`, `markMine(r)`가 `{r,t:Date.now()}` 저장, `isMine` 두 형식 모두 읽음.
- [ ] 테스트 `st-result-new`:
  - 회사 칸 `#co-box`가 `.fit` 다음, `.acts` 앞; 이름 ≤ 6개, 순서가 선사록 `sortedFor(id).slice(0,6)`과 같음(두 페이지 비교); 칸 안에 선사록 링크 하나, 페이지 전체 선사록 앱 링크 1개.
  - `#cmp` 카드 9개, 1위 표시 1개; 카드 누르면 `aria-expanded=true`, 펼침은 그 줄 마지막 카드 뒤에; 다시 누르면 닫힘; 다른 카드 누르면 하나만 열림. 펼침 문장이 그 선종 pros/cons에 들어 있음.
  - 기록: 두 번 풀면 `#hist li` 2개, 지금 결과에 `aria-current`. 한 번이면 칸 없음. 예전 문자열 배열 → 오류 없이 표시. 친구 링크로 열면 기록 칸 없음, 저장 안 늘어남.
  - `window.SHIP_COMPANIES` 없으면(스크립트 차단) `#co-box` 없음, 오류 없음.
- [ ] 구현, 휴대폰 순서는 Global Constraints대로.

### Task 5: 키보드와 '지금까지 고른 답'
- [ ] 테스트 `st-keys`: 문항 3에서 `ArrowLeft` → 문항 2, `Backspace` → 문항 1, `Escape` → 그만두기 확인 표시; 이스터에그 열려 있으면 무시. `st-picked`: 1280px에서 `#picked li` = 답한 수, 줄 = "No.NN 묶음 답"; 바로 앞 줄 누르면 바로 이동, 더 앞 줄 누르면 확인 문구 "No.0N으로 돌아갈까요? 그 뒤에 고른 K개 답은 지워져요." → '돌아가기'면 그 문항, Esc/'계속 풀기'면 그대로. 390px에서 `#side` 안 보임. 키 안내는 `(hover:hover) and (pointer:fine)`에서만.
- [ ] 구현: `renderStep`에 `<aside id="side">`(진행 N / 18 + 큰 항로, 지금까지 고른 답 · N개, 키 안내).

### Task 6: PC 두 칸
- [ ] 테스트 `st-pc-layout` (1440px, 라이트·다크): 시작 = 그림·글 가로 나란히 + `#fleet` 9칸(390px에선 없음); 문항 = 카드와 `#side` 가로 나란히; 결과 = 왼쪽 열에 승선권·버튼·육각형·기록, 오른쪽에 장단점·궁합·회사·비교판; 두 열 위끝이 같은 높이(±4px). 1024·1440·390에서 `scrollWidth <= innerWidth`.
- [ ] 구현: 결과 DOM은 블록 단위로 만들고 PC에서 `grid-template-areas`로 배치. 휴대폰 육각형·장단점은 승선권 안 모양 유지.

### Task 7: 결과 공개 연출
- [ ] 테스트 `st-reveal`: 마지막 답 직후 `.route` 배가 마지막 점으로 옮겨진 뒤 결과(전체 1.4초 안에 `#res-h`); 결과 승선권에 `.stamp` 클래스; 공유 링크로 열면 `.stamp` 없음; `reducedMotion:'reduce'`면 즉시 결과·`.stamp` 없음; 연출 중 옵션 연타해도 결과 한 번(`renderResult` 호출 수 1).
- [ ] 구현: `choose`의 마지막 분기에서 배 이동(0.55초) → `focusResult`, `reveal=true` → `.ticket.stamp` 애니메이션(0.4초).

### Task 8: 버전·패치노트·문서·배포
- [ ] 버전 1.4.0 (상단·하단·이스터에그), PATCH_NOTES 1.4.0, 선사록 3.12.1 패치노트; 테스트 버전 숫자 갱신; PRODUCT.md·spec 메모.
- [ ] 전체 테스트(`node run.mjs`) 통과, 1440/390 라이트·다크 화면 확인, 커밋 → fetch·rebase → main 푸시 → 라이브 버전 확인.
