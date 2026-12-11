# 여권스냅 v2.0.0 탑승권 개편 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 여권스냅 홈을 탑승권+오늘의 한 문장+입국 도장 히어로로 바꾸고, 앱 전체를 같은 시각 언어로 맞춘다.

**Architecture:** 단일 정적 파일 `apps/passport-snap/index.html`을 고친다. CSS 토큰(`:root`)과 공통 클래스(`btn-blue`, `badge-blue`, 탭)를 바꿔 전체 화면을 한 번에 맞추고, 홈 마크업/`renderHome()`을 새로 짠다. 새 로직은 순수 함수(날짜→문장, 출발일→상태)로 분리해 브라우저 콘솔에서 단정(assert)으로 검증한다.

**Tech Stack:** 바닐라 HTML/CSS/JS, localStorage, speechSynthesis. 웹폰트·빌드 없음. 검증은 Playwright MCP(로컬 `python3 -m http.server`).

**Spec:** `docs/superpowers/specs/2026-12-12-passport-snap-hero-redesign-design.md`

## Global Constraints

- 단일 HTML 유지, 이미지는 base64 내장. 웹폰트 추가 금지.
- viewport에 `user-scalable=no`·`maximum-scale` 금지.
- 저장 키 `passportsnap.v1`, `version: 1` 유지. 새 필드는 없으면 기본값(기존 데이터 호환).
- 버전 v1.1.0 → **v2.0.0**, `PATCH_NOTES` 맨 위에 항목. 우측 상단 버전+bypass 로고, 하단 중앙 버전, 5회 클릭 이스터에그 유지.
- 문구는 한국어 존댓말. 없는 수치·후기 넣지 않음.
- `prefers-reduced-motion: reduce`면 도장 애니메이션 생략.
- 언어팩 구조 유지: 화면은 `pack.trip`만 읽고, 없으면 기본값.

## Review Focus

1. 기존 사용자(완료 DAY 3개, 14일 코스 저장) → 열었을 때 진도·도장 3개·코스 그대로, 코스 선택 띠 안 뜸(완료 기록이 있으면 선택한 것으로 간주). → Task 2 단정.
2. 14일 코스 → 도장 14칸이 390px에서 넘치지 않고 7×2로 줄바꿈. → Task 3 스크린샷.
3. 출발일을 과거/오늘/미래/지운 상태로 바꿔도 홈이 깨지지 않음, 잘못된 문자열 저장값은 무시. → Task 2 단정.
4. 타이머가 돌던 중 언어를 바꾸거나 퀴즈를 닫아도 상단 칩이 계속 맞는 시간 표시. → Task 4 확인.
5. 중국어(zh)로 전환 시 공항 코드·강조색·도장이 바뀌고 일본어 흔적 없음. → Task 3 스크린샷.

---

### Task 1: 도장 그림 자산 (안티그래비티)

**Files:** Create: `~/작업/passport-snap-assets/stamp-ja.png`, `stamp-zh.png`, `stamp-default.png` (작업 폴더, 저장소 밖)

**Produces:** 96px 투명 PNG 3장 → Task 3에서 base64로 `pack.trip.stamp`·`DEFAULT_TRIP.stamp`에 넣음.

- [ ] agy로 잉크 입국 도장 3종 생성(원형·단색 잉크·투명 배경, 일본=주홍 "JAPAN · NRT · ARRIVED", 중국=적색 "CHINA · PEK · ARRIVED", 기본=먹색 "ARRIVED"). 256px 생성.
- [ ] 직접 열어 확인 → `sips -Z 96`로 축소, 각 20KB 이하 확인.

### Task 2: 데이터·순수 로직

**Files:** Modify `apps/passport-snap/index.html` (LANGUAGE_PACKS 뒤, store 함수 근처)

**Produces:**
- `DEFAULT_TRIP = { from:{code:'ICN',city:'SEOUL'}, to:null, accent:'#4a8051', accentSoft:'#e6f4e8', accentDark:'#2f5a35', stamp:'' }`
- `tripOf(code=state.lang) -> trip` (pack.trip을 DEFAULT_TRIP에 덮어씀)
- ja.trip: `to {code:'NRT', city:'TOKYO'}`, accent `#c8463d`, soft `#fbeceb`, dark `#8e2c25`; zh.trip: `to {code:'PEK', city:'BEIJING'}`, accent `#b8862b`(금색 계열, 일본 적색과 구별), soft `#fbf3e2`, dark `#7a5512`
- `applyTripTheme()` : `document.documentElement.style`에 `--accent`, `--accent-soft`, `--accent-dark` 설정
- `daySeed(dateStr) -> int` (YYYYMMDD 숫자 해시)
- `todayPhrasePool(st) -> {label, phrases}` : todo → `{label:'오늘 배울 문장', phrases: st.lesson.phrases}`; 그 외 → 완료 DAY 문장 합(없으면 전체) `{label:'복습 한 문장'}`
- `departInfo(dateStr, today) -> {kind:'none'|'before'|'today'|'traveling'|'after', days:int}` : 형식 `^\d{4}-\d{2}-\d{2}$` 아니면 none; 출발 후 1~14일 traveling, 15일 이후 after
- 저장: `store.courseChosen`(bool), `langData().departDate`(string|undefined). `loadStore`: 완료 기록이 하나라도 있으면 `courseChosen=true`.

- [ ] 함수 추가 후 콘솔 단정:
```js
console.assert(departInfo('','2026-12-12').kind==='none');
console.assert(departInfo('2026-12-21','2026-12-12').kind==='before' && departInfo('2026-12-21','2026-12-12').days===9);
console.assert(departInfo('2026-12-12','2026-12-12').kind==='today');
console.assert(departInfo('2026-12-01','2026-12-12').kind==='traveling');
console.assert(departInfo('2026-11-01','2026-12-12').kind==='after');
console.assert(departInfo('abc','2026-12-12').kind==='none');
console.assert(daySeed('2026-12-12')===daySeed('2026-12-12'));
```
- [ ] 기존 저장값(완료 DAY 3개, courseMode 14) 주입 후 새로고침 → `store.courseChosen===true`, 진도 유지.
- [ ] Commit `feat(passport-snap): 언어팩 trip·출발일·오늘 문장 로직`

### Task 3: 홈 히어로 (탑승권 + 한 문장 + 도장 + 코스 띠 + 출발일 창)

**Files:** Modify `index.html`: `#today` 섹션(764~791행) 교체, CSS 추가, `renderHome()`·`renderMiniPhrase/cycle/speak` 교체, 오른쪽 레일에서 `.snap-mini-card` 제거.

**Consumes:** Task 2 전부. **Produces:** `renderTicket(st)`, `renderStamps(st)`, `openDepartDialog()`, `setDepartDate(str|null)`, `chooseCourse(7|14)`, `stampJustEarned` (Task 6용, 처음 완료한 lessonKey)

- [ ] 마크업: `.ticket` > `.ticket-main`(route 줄 `ICN ─✈─ NRT`, "오늘의 게이트", 제목·부제, 액션, D-day 줄) + `.ticket-stub`(DAY n/총, 문장 수, 약 20분, 바코드 SVG) / `.ticket-tear`(절취선, 양끝 반원 홈) / `.ticket-phrase`(라벨, 원문 `lang` 속성, 발음, 뜻, 듣기·천천히·↻) / `.ticket-stamps`(칸 n개 + `k/n`).
- [ ] 코스 띠 `#course-strip`: `!store.courseChosen`일 때만 탑승권 위. 버튼 `chooseCourse(7)`/`chooseCourse(14)`.
- [ ] 출발일: 링크 "출발일 정하기"/"출발일 바꾸기" → 작은 다이얼로그(`<input type="date">`, 저장·지우기·취소). 표시 문구: before "출발까지 D-9", today "오늘 출발", traveling "여행 중 · n일째" + 보조 버튼 "치트시트 열기"(`switchView('phrases')` — 실제 view 이름 확인), after/none 표시 없음.
- [ ] 상태 문구: todo "DAY n 탑승하기 →", doneToday 제목 "오늘 입국 완료", courseDone "여행 준비 완료"(기존 버튼 유지).
- [ ] 390px: 꼬리표가 위 한 줄로, 도장 7개씩 줄바꿈.
- [ ] 확인: 1440·390 × ja/zh × todo/doneToday/courseDone 스크린샷, 7/14 코스. 콘솔 오류 0.
- [ ] Commit `feat(passport-snap): 탑승권 히어로`

### Task 4: 타이머 이동

**Files:** `index.html`: `.today-side` 삭제(Task 3에서), `.quiz-header`에 `#quiz-timer` 띠 추가, 상단바 `#timer-chip`, `renderTimer()` 대상 변경.

- [ ] `renderTimer()`는 `#quiz-timer-display`, `#timer-chip` 갱신. 띠는 `quiz.mode==='lesson'`일 때만 보임. 칩은 `state.timerRunning`일 때만 보이고 클릭 시 `toggleTimer()`.
- [ ] 띠: 남은 시간, 일시정지/시작, 초기화, 20분⇄스톱워치(`setTimerMode`, 기존 함수 재사용; 버튼 id는 띠 안으로 이동).
- [ ] 확인: DAY 시작 → 띠 카운트다운, 닫기 → 상단 칩 계속 감소, 랜덤 퀴즈엔 띠 없음.
- [ ] Commit `feat(passport-snap): 타이머를 학습 창 띠와 상단 칩으로`

### Task 5: 노선도 코스 목록 + 레일 빈 상태

**Files:** `index.html`: `renderHome()`의 `lesson-grid` 부분, `.course-*` CSS, 코스 제목 옆 `7일 ⇄ 14일` 전환, `updateStatsUI()` 빈 상태.

- [ ] 행: 왼쪽 노선 점(완료=작은 도장, 오늘=강조색 큰 점, 남음=빈 점)과 세로선, 행 전체 클릭 시작, 미리 하기/복습 = 글자 버튼.
- [ ] 완료 0이면 통계 카드 = 안내 한 줄 + 수록 문장 수만.
- [ ] Commit `feat(passport-snap): 노선도 코스와 첫 방문 빈 상태`

### Task 6: 앱 전체 시각 정리

**Files:** `index.html` CSS 전반.

- [ ] `.btn-blue` → 흰 바탕 + `--border-strong` 테두리 + `--accent-dark` 글자, hover `--accent-soft`. `.badge-blue` → `--accent-soft`/`--accent-dark`. 상단 탭 활성 = 강조색 밑줄, 하단 탭 활성 = 강조색 아이콘·글자. 칩 활성도 강조색.
- [ ] 화면별: 문자 카드 선택 = 강조색 테두리, 상세 카드 머리 띠; 치트시트 ★ 묶음 티켓 카드, 행 구분 점선; 현지 정보 카드 = 사증 칸 머리; 오답노트 카드 공통 재료; 퀴즈 결과 = 처음 완료 시 도장 크게.
- [ ] 도장 애니메이션 `@keyframes stamp-in`(scale 1.4→1, rotate -8→-4deg, 0.35s), reduced-motion 생략. 홈 복귀 시 `stampJustEarned` 칸에만.
- [ ] 확인: 모든 화면 1440·390 전/후 스크린샷, 대비(본문 ≥4.5:1) 눈으로 확인.
- [ ] Commit `style(passport-snap): 앱 전체 탑승권 시각 언어`

### Task 7: 버전·문서·배포

- [ ] 버전 2.0.0, `PATCH_NOTES` 맨 위 항목. `PRODUCT.md`(타이머·코스 선택·출발일 문구), `DESIGN.md`(accent 토큰, 탑승권/도장/노선도 컴포넌트) 갱신.
- [ ] 최종 회귀: 학습 1회 완료 → 도장 찍힘, 오답 생김, 새로고침 유지, 언어 전환.
- [ ] `git status -sb` → fetch/rebase → commit → push. 배포 후 실제 URL 스크린샷.
