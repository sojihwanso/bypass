# 선사록 v3.9.0 나에게 어울리는 선종 찾기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 홈 선종 칸에서 들어가는 9문항 선종 성향 테스트 화면 `#quiz`를 추가한다.

**Architecture:** `apps/ship_info/index.html` 한 파일 안에 문항 데이터 `QUIZ`, 순수 함수(`quizDraw`, `quizScore`, `quizEvidence`), 화면 `#v-quiz`와 `renderQuiz(qs)`를 더하고 기존 `route()`에 연결한다. 답은 주소 `#quiz?a=<9자리>`에 담겨 결과를 다시 계산한다.

**Tech Stack:** 순수 HTML/CSS/JS, 테스트는 playwright-core(`docs/superpowers/tests/ship_info/run.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-03-sasarok-type-quiz-design.md`

## Global Constraints
- 파일은 `apps/ship_info/index.html` 하나. 기존 `$`, `esc`, `route()`, `TYPES`, `TYPE_BY_ID`, `sym(id)`, `showToast(msg)`, 테마 변수 재사용.
- `const VERSION = '3.9.0'`, `PATCH_NOTES` 맨 앞에 `{v:'3.9.0', d:'2026-12-03', i:[…]}`. 같은 커밋.
- 장단점 문장은 새로 쓰지 않고 `TYPES[id].pros/cons` 번호(`'p0'`, `'c3'`)로만 가리킨다. 급여 액수 등 새 사실 금지.
- 결과에 단점(감수할 점) 최소 2줄 항상 표시. 고지 문구: "재미로 보는 참고용입니다. 실제 결정은 선종 화면의 선사 자료와 실습 조건을 함께 보세요."
- 주황 바탕 위 글자 `#16181d`. 다크·라이트 모두. 휴대폰 390px에서 가로 넘침 없음, 누르는 단추 높이 40px 이상.
- `prefers-reduced-motion: reduce`이면 넘김 효과 없음.
- localStorage 키 `sasarok-quiz-v1` = `{a:'<코드>', id:'<선종>', d:'YYYY-MM-DD'}`.

## Review Focus
- 손으로 고친 주소 `#quiz?a=zz`, `a=9999…`, 자리 수 틀림 → 오류 없이 시작 화면.
- 특정 선종이 아예 1위로 안 나오는 가중치 쏠림 → 무작위 2만 개 코드에서 9개 선종 모두 1위 1번 이상(Task 1 테스트).
- 퀴즈 도중 브라우저 뒤로 가기·다른 화면 이동 후 복귀 → 처음부터, 오류 없음.
- 휴대폰에서 긴 선택지 문구 줄바꿈 → 가로 넘침 없음(Task 3).
- localStorage 막힘(사생활 모드) → try/catch, 퀴즈는 그대로 동작.

## 답 코드 형식
`a`는 9글자, 축 순서대로 한 글자씩. 글자 = `변형번호(0|1) * 4 + 원래 선택지 번호(0~3)` → `'0'`~`'7'`. 화면의 선택지 순서는 섞지만 코드에는 원래 번호를 쓴다.

## 문항 데이터 (그대로 옮긴다)
`w`: 선종별 점수, `ev`: 그 선택이 가리키는 장단점 번호(문자열 또는 배열), `h`: 풀이(C) 한 줄.

```js
const QUIZ = [
 {k:'land', name:'상륙과 정박', qs:[
  {q:'6주 만에 입항했다. 배가 항구에 머무는 시간을 고를 수 있다면?', h:'컨테이너선·자동차선은 하역이 빨라 정박이 짧고, 가스·원유 터미널은 도심에서 멀다. 벌크선은 하역이 길고 대도시 항구가 많은 편이다.', o:[
   {t:'사흘쯤. 시내 구경도 하고 싶다', w:{bulk:2,heavy:1}, ev:{bulk:'p0',heavy:'p4'}},
   {t:'하루면 충분하다. 대신 다음 항구가 금방 왔으면', w:{container:2,pctc:2}, ev:{container:'p2',pctc:'p1'}},
   {t:'외딴 터미널이라 못 나가도 괜찮다. 배에서 쉰다', w:{lng:2,crude:2,lpg:1}, ev:{lng:'c1',crude:'c2',lpg:'c2'}},
   {t:'상륙보다 한국에 자주 들어오는 게 낫다', w:{cement:2,product:1,lpg:1}, ev:{cement:'p0',product:'p1',lpg:'p4'}}]},
  {q:'실습이 끝나고 동기들과 사진을 모은다. 내 폰에 가장 많았으면 하는 사진은?', o:[
   {t:'낯선 항구 도시의 골목과 시장', w:{bulk:2,heavy:1}, ev:{bulk:'p0',heavy:'p4'}},
   {t:'매주 바뀌는 여러 나라 항구 야경', w:{container:2,pctc:2}, ev:{container:'p2',pctc:'p1'}},
   {t:'몇 주째 이어지는 대양 한가운데 노을', w:{crude:2,lpg:1,lng:1}, ev:{crude:'c2',lpg:'p2',lng:'c1'}},
   {t:'한국 항구에 들어온 날 먹은 집밥', w:{cement:2,product:1,lpg:1}, ev:{cement:'p0',product:'p1',lpg:'p4'}}]}]},
 {k:'sched', name:'일정과 휴가', qs:[
  {q:'휴가 날짜는 어떻게 정해지는 게 편한가?', h:'컨테이너선 같은 정기선과 장기계약 LNG선은 교대 주기가 비교적 일정하다. 부정기 벌크선이나 특수선은 다음 항구가 늦게 정해진다.', o:[
   {t:'몇 달 전에 확정돼야 마음이 놓인다', w:{container:2,lng:2}, ev:{container:'p0',lng:'p6'}},
   {t:'대략만 정해져 있으면 된다. 며칠 밀려도 괜찮다', w:{crude:2,pctc:1,product:1}, ev:{crude:'c5',pctc:'c4'}},
   {t:'다음 항구가 늦게 정해져도 그때그때 재밌다', w:{bulk:2,heavy:2}, ev:{bulk:'c0',heavy:'c1'}},
   {t:'승선이 길어도 한국 안에만 있으면 된다', w:{cement:2}, ev:{cement:'c2'}}]},
  {q:'선장이 "다음 항차 목적지는 아직 미정"이라고 한다. 내 첫 반응은?', o:[
   {t:'그럼 휴가 계획은 어떡하지', w:{container:2,lng:2}, ev:{container:'p0',lng:'p6'}},
   {t:'어디든 가 보자', w:{bulk:2,heavy:2}, ev:{bulk:'c0',heavy:'c1'}},
   {t:'화주 일정 따라가는 거지. 담담하다', w:{pctc:2,crude:1,product:1}, ev:{pctc:'c4',crude:'c5'}},
   {t:'연안선이었으면 이런 고민도 없었을 텐데', w:{cement:2,lpg:1}, ev:{cement:'p0',lpg:'p4'}}]}]},
 {k:'home', name:'집과의 거리', qs:[
  {q:'어느 바다에서 일하고 싶은가?', h:'연안선은 집과 가깝지만 회사에 따라 6~10개월 이어서 승선하기도 하고, 외항 경력으로 바로 이어지지 않는다.', o:[
   {t:'한국 연안. 집에서 몇 시간 거리', w:{cement:2}, ev:{cement:['p0','c5']}},
   {t:'한중일 근해. 한국에 자주 들어오는 배', w:{product:2,lpg:2,container:1}, ev:{product:'p1',lpg:'p4',container:'c1'}},
   {t:'대양 횡단. 몇 주씩 항해한다', w:{crude:2,lng:1,lpg:1,bulk:1}, ev:{lpg:'p2'}},
   {t:'세계 어디든, 일 따라 간다', w:{heavy:2,pctc:1,bulk:1}, ev:{heavy:'p3',pctc:'p1'}}]},
  {q:'가족이 "한 달에 한 번은 얼굴 볼 수 있니?"라고 묻는다.', o:[
   {t:'응, 연안선 타면 돼', w:{cement:2}, ev:{cement:['p0','c2']}},
   {t:'한국에 자주 들어오는 배로 갈게', w:{product:2,lpg:2}, ev:{product:'p1',lpg:'p4'}},
   {t:'몇 달 기다려 줘. 대신 휴가 때 길게 있을게', w:{lng:2,crude:2,container:1}, ev:{lng:'p6',container:'p5'}},
   {t:'솔직히 어디로 갈지 나도 몰라', w:{heavy:2,bulk:1,pctc:1}, ev:{heavy:'c1',bulk:'c0'}}]}]},
 {k:'pay', name:'급여와 맞바꿀 것', qs:[
  {q:'같은 회사에서 두 자리를 더 제안받았다. 가장 끌리는 자리는?', o:[
   {t:'급여 최상위. 대신 화물작업 2~3일은 거의 밤샘', w:{crude:2}, ev:{crude:['p0','c0']}},
   {t:'급여·복지 상위권. 대신 공부와 검사가 많다', w:{lng:2,lpg:1}, ev:{lng:['p1','c0'],lpg:'c0'}},
   {t:'급여는 보통. 대신 상륙이 많고 배우기 쉽다', w:{bulk:2,pctc:1}, ev:{bulk:['p0','c4'],pctc:'p2'}},
   {t:'급여는 낮은 편. 대신 집이 가깝다', w:{cement:2}, ev:{cement:['p0','c3']}}]},
  {q:'선배가 "첫 배는 ___ 보고 고르라"고 했다. 빈칸에 넣고 싶은 말은?', o:[
   {t:'돈', w:{crude:2,lng:1}, ev:{crude:'p0',lng:'p1'}},
   {t:'생활 환경', w:{container:2,lng:1,crude:1}, ev:{container:'p1',lng:'p2',crude:'p5'}},
   {t:'배울 거리', w:{product:2,heavy:2}, ev:{product:'p0',heavy:'p2'}},
   {t:'같이 타는 사람', w:{cement:2}, ev:{cement:'p5'}}]}]},
 {k:'study', name:'공부와 검사', qs:[
  {q:'다음 주에 오일 메이저 검사(SIRE)가 잡혔다. 나는?', h:'SIRE는 석유회사가 탱커의 안전 상태를 점검하는 검사다. 원유선·케미컬선 같은 탱커와 가스선은 이런 검사가 잦고 기준이 엄격하다.', o:[
   {t:'체크리스트를 만들어 하나씩 지우는 게 오히려 재밌다', w:{crude:2,lng:2}, ev:{crude:'c1',lng:'c0'}},
   {t:'검사보다 화물 자체를 깊게 공부하는 게 좋다', w:{product:2,lpg:2}, ev:{product:'p4',lpg:'c0'}},
   {t:'검사가 적고 구조가 단순한 배가 좋다', w:{bulk:2,cement:1}, ev:{bulk:'p1'}},
   {t:'매번 다른 특수 작업을 배우는 쪽이 좋다', w:{heavy:2}, ev:{heavy:'p2'}}]},
  {q:'방학에 IGF코드 교육을 들어 두면 좋다는 말을 들었다. 나는?', h:'IGF코드는 LNG처럼 가스나 인화점이 낮은 연료를 쓰는 배에 적용되는 국제 규정이다. DP는 배를 바다 위 한 자리에 자동으로 붙잡아 두는 장치로, 특수선에서 쓴다.', o:[
   {t:'기꺼이 듣는다. 이력서에 쓸 거다', w:{lng:2,lpg:1}, ev:{lng:'c4',lpg:'p3'}},
   {t:'그보다 화물 지식 교육이 더 끌린다', w:{product:2,crude:1}, ev:{product:'p4'}},
   {t:'추가 교육 없이 바로 탈 수 있는 배가 좋다', w:{bulk:2,cement:1,container:1}, ev:{bulk:'p1',cement:'p3'}},
   {t:'DP처럼 더 희소한 자격이라면 듣겠다', w:{heavy:2}, ev:{heavy:['p0','c5']}}]}]},
 {k:'work', name:'몸 쓰는 일', qs:[
  {q:'어떤 고생이 차라리 낫나?', h:'홀드 클리닝은 화물창 청소, 가스 프리는 탱크 안 가스를 빼서 사람이 들어갈 수 있게 하는 작업, 고박은 화물을 단단히 묶어 두는 일이다.', o:[
   {t:'홀드 클리닝으로 온몸이 먼지투성이', w:{bulk:2}, ev:{bulk:'c1'}},
   {t:'보호구를 입고 탱크 세정과 가스 프리', w:{product:2,lpg:1}, ev:{product:'c0',lpg:'c1'}},
   {t:'화물작업 2~3일 동안 거의 밤샘', w:{crude:2}, ev:{crude:'c0'}},
   {t:'수천 대 차량의 고박을 계속 점검', w:{pctc:2,container:1}, ev:{pctc:'c1',container:'c3'}}]},
  {q:'그나마 감당할 수 있겠다 싶은 걱정거리는?', o:[
   {t:'암모니아 같은 독성 화물의 까다로운 안전 절차', w:{lpg:2,product:1}, ev:{lpg:'c1',product:'c1'}},
   {t:'전기차 화재 대응', w:{pctc:2}, ev:{pctc:'c2'}},
   {t:'중동 정세로 항로가 갑자기 바뀌는 것', w:{crude:2}, ev:{crude:'c3'}},
   {t:'날씨가 거칠면 작은 배가 크게 흔들리는 것', w:{cement:2,product:1}, ev:{cement:'c0',product:'c4'}}]}]},
 {k:'life', name:'배 크기와 생활', qs:[
  {q:'승선할 배를 숙소처럼 고른다면?', o:[
   {t:'신조 대형선. 넓은 방과 쓸 만한 인터넷', w:{lng:2,container:2,crude:1}, ev:{lng:'p2',container:'p1',crude:'p5'}},
   {t:'작아도 선원끼리 가까운 배', w:{cement:2}, ev:{cement:'p5'}},
   {t:'작은 회사라도 한 사람이 여러 일을 해 보며 크는 배', w:{product:2,heavy:1}, ev:{product:'c5',heavy:'c2'}},
   {t:'좀 오래된 배도 상관없다. 일만 맞으면 된다', w:{bulk:2,cement:1}, ev:{bulk:'c2',cement:'c3'}}]},
  {q:'배멀미에 대해 솔직하게 말하면?', o:[
   {t:'약하다. 흔들림 적은 큰 배가 좋다', w:{lng:2,crude:2,container:1}, ev:{lng:'p5',crude:'p5'}},
   {t:'괜찮다. 작은 배도 문제없다', w:{cement:2,product:2}, ev:{cement:'c0',product:'c4'}},
   {t:'흔들림보다 바람 많이 받는 높은 배의 조선이 궁금하다', w:{pctc:2}, ev:{pctc:'c3'}},
   {t:'아직 모르겠다. 타 봐야 안다', w:{bulk:1,lpg:1,heavy:1}, ev:{}}]}]},
 {k:'pace', name:'바쁨과 여유', qs:[
  {q:'좋아하는 항해 리듬은?', h:'계류와 도선은 입출항 때마다 하는 일이다. 입항이 잦으면 경험은 빨리 쌓이지만 휴식 시간이 쪼개진다.', o:[
   {t:'하루 걸러 입항. 바쁘게 감을 익힌다', w:{container:2,cement:2,product:1}, ev:{container:'c1',cement:'c1',product:'c2'}},
   {t:'몇 주 항해하고, 작업은 짧고 굵게', w:{crude:2,lng:2}, ev:{crude:'p4',lng:'c1'}},
   {t:'기항지는 많게, 하역은 빠르게', w:{pctc:2,container:1}, ev:{pctc:'c0'}},
   {t:'대기가 길고 여유로운 승선', w:{heavy:2,bulk:1}, ev:{heavy:'p6'}}]},
  {q:'일주일에 입출항을 몇 번쯤 하고 싶은가?', h:'입출항이 잦으면 계류·도선·당직 부담이 커지는 대신 조선 감각이 빨리 는다.', o:[
   {t:'서너 번. 손에 빨리 익게', w:{cement:2,container:2}, ev:{cement:'p2',container:'p2'}},
   {t:'한두 번', w:{pctc:2,product:1,lpg:1}, ev:{pctc:'p1'}},
   {t:'몇 주에 한 번이면 충분하다', w:{crude:2,lng:1,bulk:1}, ev:{crude:'p4'}},
   {t:'그때그때 다르면 좋겠다', w:{heavy:2,bulk:1}, ev:{heavy:'c1',bulk:'c0'}}]}]},
 {k:'career', name:'졸업 5년 뒤', qs:[
  {q:'졸업 5년 뒤의 나는?', o:[
   {t:'LNG선 사관. 가스선 경력으로 몸값을 올린다', w:{lng:2,lpg:2}, ev:{lng:'p3',lpg:'p0'}},
   {t:'국적 대형선사의 사관', w:{container:2,pctc:1}, ev:{container:'p3',pctc:'p0'}},
   {t:'해양플랜트·해상풍력 쪽으로 넓혀 간다', w:{heavy:2}, ev:{heavy:'p5'}},
   {t:'큰 탱커 경력으로 이직 시장에서 인정받는다', w:{crude:2,product:1}, ev:{crude:'p2',product:'p3'}}]},
  {q:'실습 선사 면접. "왜 이 선종인가요?"에 대한 내 대답은?', o:[
   {t:'희소한 경력을 일찍 쌓고 싶습니다', w:{heavy:2,lng:1,lpg:1}, ev:{heavy:'p0',lng:'p3'}},
   {t:'여러 나라 항구에서 입출항 경험을 쌓고 싶습니다', w:{container:2,pctc:2}, ev:{container:'p2',pctc:'p1'}},
   {t:'단순한 배에서 기본기부터 다지고 싶습니다', w:{bulk:2,cement:1}, ev:{bulk:'p1',cement:'p2'}},
   {t:'화물 지식을 깊게 쌓아 큰 탱커로 넓히고 싶습니다', w:{product:2,crude:1}, ev:{product:['p0','p3']}}]}]}
];
```

---

### Task 1: 문항 데이터와 점수 함수

**Files:**
- Modify: `apps/ship_info/index.html` (`TYPES` 정의 뒤, `const QUIZ` 와 함수들)
- Test: `docs/superpowers/tests/ship_info/tests/34-v39.test.mjs`

**Interfaces:**
- Produces:
  - `QUIZ` (위 데이터)
  - `quizValid(a: string): boolean` — `/^[0-7]{9}$/`
  - `quizDraw(): number[]` — 축마다 0|1 무작위, 길이 9
  - `quizScore(a: string): {id, raw, max, pct}[] | null` — `pct = round(raw/max*100)`; `max`는 그 코드의 문항들에서 각 문항의 해당 선종 최고 점수 합. max 0이면 pct 0. 정렬: pct 내림 → 축 9 답의 w에 그 선종이 있으면 먼저 → `TYPES` 순서.
  - `quizEvidence(a: string, id: string): {pros: string[], cons: string[], picks: {q, t}[]}` — 그 선종에 점수를 준 선택의 ev를 모아 중복 없이, `pros`는 최대 3, `cons`는 최대 2이며 모자라면 `TYPES` cons 앞에서부터 채워 항상 2개. `picks`는 그 선종에 점수를 준 선택(문항·답) 최대 3개.

- [ ] **Step 1: 실패하는 테스트 작성** — `34-v39.test.mjs`에 다음 이름과 단언:
  - `quiz-data-refs`: 모든 `w`/`ev` 키가 `TYPE_BY_ID`에 있고, 모든 ev 번호가 해당 pros/cons 범위 안. 축 9개, 축마다 문항 2개, 문항마다 선택지 4개.
  - `quiz-score-basic`: `quizValid('000000000')`, `!quizValid('00000000')`, `!quizValid('00000000z')`, `quizScore('zz') === null`, `quizScore('000000000')` 길이 9, pct 내림차순, 0~100.
  - `quiz-balance`: 페이지에서 무작위 20000개 코드로 1위 집계 → 9개 선종 모두 1회 이상, 어느 한 선종도 40% 초과 아님.
  - `quiz-evidence`: `quizEvidence('000000000', quizScore('000000000')[0].id)`의 cons 길이 2, pros 길이 1 이상, 모든 문장이 해당 TYPES 문장과 같음.
- [ ] **Step 2: 실행해 실패 확인** — `node docs/superpowers/tests/ship_info/run.mjs 34` → FAIL (`QUIZ is not defined`).
- [ ] **Step 3: 데이터와 네 함수 구현.**
- [ ] **Step 4: 다시 실행해 통과 확인.** 균형 테스트가 실패하면 가중치만 조정(문장 근거 유지)하고 계획의 데이터 블록도 함께 고친다.
- [ ] **Step 5: 커밋** `선사록 v3.9.0: 선종 찾기 문항 데이터와 점수 계산`

### Task 2: 화면 `#quiz`와 홈 입구

**Files:**
- Modify: `apps/ship_info/index.html` — `<div class="view" id="v-quiz" hidden></div>`(v-compare 뒤), CSS(`.qz-*`), `route()`의 `ids`에 `'quiz'` 추가와 `h === 'quiz'` 분기(`title = '선종 찾기 | 선사록'`), `renderHome()`에서 입구 갱신, `#type-list` 위 입구 마크업.
- Test: 같은 파일.

**Interfaces:**
- Consumes: Task 1의 네 함수.
- Produces: `renderQuiz(qs: string)`; DOM — 입구 `a#quiz-cta[href="#quiz"]`(`.types` 안, 문구에 "나에게 어울리는 선종 찾기", "9문항", 지난 결과가 있으면 "지난 결과: <선종명>"), 시작 단추 `#qz-start`, 문항 제목 `#qz-q`, 진행 `#qz-prog`(문구 "3 / 9"), 선택 단추 `button.qz-o[data-o="<원래 번호>"]`, 풀이 `.qz-h`, 이전 `#qz-back`, 결과 `.qz-top h2`(선종명), 근거 `.qz-why li`, 감수할 점 `.qz-cons li`, 2·3위 `.qz-more a[href^="#type-"]`, 단추 `a.qz-go[href="#type-<id>"]`, `#qz-again`, `#qz-copy`, 고지 `.qz-note`.

동작:
- `#quiz`(코드 없음 또는 무효): 시작 화면(제목, "승선 장면 9개, 약 5분", 시작 단추). 시작하면 `quizDraw()`, 선택지 순서 섞기, 1번 문항.
- 선택하면 답 저장 → 다음 문항. 9번째 뒤 `location.hash = '#quiz?a=<코드>'` (뒤로 가기로 시작 화면 복귀 가능), localStorage 저장.
- 진행 중 상태는 메모리 변수 `qzRun = {draw, ans, order}`; `route()`가 `#quiz` 무코드로 들어오면 새로 시작 화면.
- 키보드: 문항 화면에서 `1`~`4` 키는 화면 순서대로 선택. 문항이 바뀌면 `#qz-q`에 포커스.
- `#qz-copy`: `navigator.clipboard.writeText(location.href)` 후 `showToast('결과 주소를 복사했습니다')`.
- 결과 화면 머리: `sym(id)`, 선종명, `short`, 어울림 %; "내가 고른 것" picks + "이 선종에서 기대할 것" pros, "감수할 점" cons.

- [ ] **Step 1: 실패하는 테스트 작성**
  - `quiz-home-cta`: `#home`에서 `.types #quiz-cta` 존재, 텍스트에 '9문항'.
  - `quiz-flow`: `#quiz` → `#qz-start` 클릭 → 9번 `.qz-o` 첫 단추 클릭(각 회 `#qz-prog`가 `i / 9`) → 해시가 `/^#quiz\?a=[0-7]{9}$/`, `.qz-top h2`가 `TYPE_BY_ID[quizScore(a)[0].id].name`, `.qz-cons li` ≥ 2, `.qz-note` 존재, `a.qz-go` href가 `#type-`로 시작, 페이지 오류 없음.
  - `quiz-share`: `#quiz?a=000000000`을 바로 열면 같은 1위 이름.
  - `quiz-bad-code`: `#quiz?a=zz` → `#qz-start` 보임, 오류 없음.
  - `quiz-back`: 2번 문항에서 `#qz-back` → `#qz-prog`가 '1 / 9'.
  - `quiz-keys`: 1번 문항에서 키 `2` → `#qz-prog`가 '2 / 9'.
  - `quiz-last-result`: 결과까지 간 뒤 `#home`의 `#quiz-cta` 텍스트에 '지난 결과'.
- [ ] **Step 2: 실행해 실패 확인** — `run.mjs 34`.
- [ ] **Step 3: 마크업·CSS·`renderQuiz`·route 연결 구현.**
- [ ] **Step 4: 통과 확인.**
- [ ] **Step 5: 커밋** `선사록 v3.9.0: 선종 찾기 화면과 홈 입구`

### Task 3: 휴대폰·다크모드·버전

**Files:**
- Modify: `apps/ship_info/index.html` (`VERSION`, `PATCH_NOTES`, CSS), `docs/superpowers/tests/ship_info/tests/32-v35.test.mjs:65` (`'v. 3.8.1'` → `'v. ' + VERSION`을 페이지에서 읽어 비교), `apps/ship_info/HANDOFF.md`(v3.9.0 절 추가)
- Test: 같은 파일.

- [ ] **Step 1: 실패하는 테스트 작성**
  - `quiz-mobile`: 390×844, 문항 화면과 결과 화면 모두 `document.documentElement.scrollWidth <= 390`, `.qz-o` 높이 ≥ 40.
  - `quiz-dark-contrast`: 다크 테마 `.qz-o` 글자와 배경 `contrast()` ≥ 4.5, 결과 `.qz-cons li` 글자도 ≥ 4.5.
  - `quiz-version`: `VERSION === '3.9.0'`, `PATCH_NOTES[0].v === '3.9.0'`.
- [ ] **Step 2: 실패 확인.**
- [ ] **Step 3: 구현.** 패치노트 문구: "홈 선종 칸에 '나에게 어울리는 선종 찾기'를 넣었습니다. 승선 장면 9문항(축마다 2개 중 하나가 나와 다시 해도 문항이 바뀝니다)에 답하면 어울리는 선종과 그 근거, 감수할 점을 장단점 자료에서 보여 줍니다."
- [ ] **Step 4: 전체 테스트** — 서버 `python3 -I -m http.server 8765 --bind 127.0.0.1 --directory <worktree 루트>`(포트가 차 있으면 8766과 `SASAROK_BASE`), `node docs/superpowers/tests/ship_info/run.mjs` → 전체 통과.
- [ ] **Step 5: 화면 캡처** — `node docs/superpowers/tests/ship_info/shots.mjs <scratchpad 폴더> '#quiz' '#quiz?a=000000000'`, 직접 열어 확인.
- [ ] **Step 6: 커밋** `선사록 v3.9.0: 휴대폰·다크모드 점검, 버전과 패치노트`
