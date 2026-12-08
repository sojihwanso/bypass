# 선종 테스트 v2.0.0 (일상 질문) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 선종 테스트 문항을 배와 관계없는 일상 질문 60개(한 판 18문항)로 바꾸고, 답 → 성향 → 선종 배점으로 결과를 내되 옛 결과 링크는 그대로 열리게 한다.

**Architecture:** 새 `quiz-data.js`는 성향표(`SHIP_TRAITS`)와 일상 문항(`SHIP_QUIZ`, 선택지는 `tr` 성향 점수만)을 갖고, 읽어 들일 때 선택지마다 `w`(선종 점수)와 `ev`(근거 번호)를 계산해 붙인다. 그래서 `score`·`groupFit`·`evidence`와 결과 화면은 거의 그대로 쓴다. 지금 문항은 `quiz-data-v1.js`로 옮겨 옛 링크(24·36글자) 해석에만 쓰고, 새 링크는 `d` + 36글자(37글자)다.

**Tech Stack:** 순수 HTML/CSS/JS 한 파일 앱, Playwright 테스트(`docs/superpowers/tests/ship_info`, `node run.mjs <접두>`), 로컬 서버 `python3 -m http.server 8792`(작업트리 루트에서), `SASAROK_BASE=http://127.0.0.1:8792/apps/ship_info/index.html`.

**Spec:** `docs/superpowers/specs/2026-12-08-ship-test-daily-design.md` (점수 흐름 그림: `docs/superpowers/diagrams/2026-12-08-ship-test-daily-flow.html`)

**작업 위치:** 작업트리 `/Users/turo/Downloads/Claude/bypass/.claude/worktrees/ship-test-daily`, 브랜치 `ship-test-daily` (origin/main 기준). 메인 폴더(`bypass/`)는 242커밋 뒤처져 있고 다른 세션 변경이 있으니 건드리지 않는다.

## Global Constraints

- 한 판 18문항 = 6묶음 × 3문항. 문항 풀 60개(묶음마다 10개). 선택지는 문항마다 정확히 4개.
- 문항·선택지에 배·바다·선원 생활 낱말 금지(spec '문항 쓰기 규칙'의 금지어 전부 + 기존 `BANNED`). '배'는 조사 붙은 꼴만 막는다: `/배(가|를|는|의|에서|에|도|로)/`.
- 결과 근거 문장은 `apps/ship_info/data/types.js`의 장단점에서만. 성향표의 근거 번호는 실제로 있는 문장이어야 한다.
- 육각형 묶음: `['쉬는 날', '하루 리듬', '일하는 방식', '배움과 도전', '사람과 관계', '돈과 앞날']`.
- 새 결과 코드: `'d' + 문항마다 (문항 번호*4 + 고른 답).toString(36).padStart(2,'0')`. 문항 60개의 배열 순서는 링크 번호이므로 이번 이후 바꾸지 않는다.
- 옛 코드(24·36글자)는 지금과 같은 1위·궁합%·육각형을 낸다.
- 저장 키: 푸는 중 `shiptest-run-v2`(바꿈). `shiptest-mine-v1`과 `LAST_KEY`는 그대로.
- 버전 2.0.0, 같은 커밋에 `PATCH_NOTES` 맨 앞 항목. 선사록 홈 카드 문구를 바꾸므로 선사록도 셋째 자리를 올리고 패치노트를 적는다.
- 우측 상단 버전·bypass 로고, 하단 버전, 이스터에그 등 기존 공통 요소는 건드리지 않는다.
- 파일 삭제가 필요하면 사용자에게 먼저 묻는다(CLAUDE.md). 이 계획에는 삭제 단계가 없다(`quiz-data.js`는 `git mv`로 옮긴 뒤 같은 이름으로 새로 쓴다).

## Review Focus

1. 친구가 보낸 옛 36글자 링크: 개편 전과 같은 선종·같은 %가 나오고, 육각형 축 이름은 옛 묶음(생활·상륙 …)이어야 한다.
2. 개편 전에 풀다 만 판(`shiptest-run-v1`)이 있는 기기: 시작 화면에 이어 하기가 나오지 않고 오류 없이 새 판이 시작돼야 한다.
3. 옛 결과와 새 결과가 섞인 '내 기록': 둘 다 목록에 나오고 각각 열려야 한다.
4. 37글자지만 `d`로 시작하지 않거나, 같은 문항이 두 번 들어간 조작 링크: '결과 링크를 읽을 수 없어요' 안내.
5. 모든 답을 1번만 누르는 사람(선택지 순서는 섞임)과 무작위로 누르는 사람: 특정 선종만 계속 나오지 않아야 한다.

각 항목의 시험은 아래 Task 1·4의 테스트 목록에 들어 있다.

---

### Task 1: 옛 문항 보관과 두 갈래 해석

**Files:**
- Move: `apps/ship_test/quiz-data.js` → `apps/ship_test/quiz-data-v1.js` (`git mv`), 전역 이름만 `SHIP_QUIZ_V1`, `SHIP_GROUPS_V1`로 바꾸고 머리 주석에 "옛 결과 링크 해석 전용, 고치지 않는다" 한 줄.
- Modify: `apps/ship_test/index.html` (스크립트 태그, `SCENES`·`sceneOf`·`decode`·`qOf`·`score`의 마지막 답 비교·`groupFit`·`evidence`)
- Create: `apps/ship_test/quiz-data.js` 임시본: `window.SHIP_GROUPS = [...새 6묶음]; window.SHIP_TRAITS = {}; window.SHIP_QUIZ = [];` (Task 2·3이 채운다)
- Test: `docs/superpowers/tests/ship_info/tests/45-ship-test-v2.test.mjs`

**Interfaces:**
- Produces:
  - pick 모양: `{set: 1|2, q: <문항 객체 {q, o:[{t,w,ev}]}>, g: <묶음 번호>, o: <고른 답 0~3>, key: <set 1은 장면 번호, set 2는 문항 번호>}`
  - `qOf(p) => p.q`
  - `groupsOf(picks) => picks[0].set === 1 ? SHIP_GROUPS_V1 : SHIP_GROUPS`
  - `decodeV1(code) => picks | null` (지금 `decode` 본문 그대로, 위 pick 모양으로 반환, career 마지막 검사 유지)
  - `decode(code) => picks | null`: 길이 37이고 `d`로 시작하면 새 해석, 24·36이면 `decodeV1`, 그 밖은 `null`.
  - `score`, `groupFit`, `evidence`는 pick의 `q`·`g`만 쓴다. `groupFit`은 `groupsOf(picks)` 길이(6)로 돈다.

- [ ] **Step 1: 개편 전 기준값 뽑기.** 지금 앱(origin/main)을 서버로 띄우고 브라우저 콘솔에서 24글자 2개, 36글자 3개 코드를 만들고(`encode(drawAxes()...)`), 각 코드의 `score(decode(c))[0]`(`id`, `pct`)와 `groupFit(decode(c), id).map(x=>x.v)`를 적어 둔다. 이 값을 테스트 상수 `OLD_CASES`에 넣는다.

- [ ] **Step 2: 실패하는 테스트 작성** (`45-ship-test-v2.test.mjs`, 40번 파일의 `withApp`을 복사해 쓴다)

```js
{name:'v2-old-links', fn: () => withApp({}, async p => {
  const r = await p.evaluate(C => C.map(c => { const k = decode(c.code); if (!k) return 'null '+c.code;
    const s = score(k)[0], g = groupFit(k, s.id).map(x => x.v);
    return s.id === c.id && s.pct === c.pct && JSON.stringify(g) === JSON.stringify(c.g) && groupsOf(k) === SHIP_GROUPS_V1 ? '' : 'diff '+c.code; }).filter(Boolean), OLD_CASES);
  assert(r.length === 0, r.join(','));
})},
{name:'v2-old-link-page', fn: () => withApp({hash: '#r='+OLD_CASES[2].code}, async p => {
  assert((await p.textContent('#res-h')).length > 0, 'opens');
  assert((await p.textContent('.radar')).includes('생활·상륙'), 'old group labels');
})},
{name:'v2-bad-codes', fn: () => withApp({}, async p => {
  const r = await p.evaluate(() => ['x'.repeat(37), 'd'+'00'.repeat(18), 'd'+'zz'.repeat(18)].map(decode));
  assert(r.every(x => x === null), JSON.stringify(r));
})}
```

`'d'+'00'.repeat(18)`은 같은 문항 18번이라 `null`이어야 한다(새 해석은 문항 번호 중복을 거부, 번호가 풀 범위 밖이어도 `null`).

- [ ] **Step 3: 실패 확인.** `cd docs/superpowers/tests/ship_info && SASAROK_BASE=http://127.0.0.1:8792/apps/ship_info/index.html node run.mjs 45` → `groupsOf is not defined` 등으로 FAIL.

- [ ] **Step 4: 구현.** `git mv` 후 이름 바꾸기, `<script src="quiz-data-v1.js" defer>`를 `quiz-data.js` 앞에. 위 Interfaces대로 pick 모양을 바꾸고, `renderStep`·`choose`·`jumpTo`처럼 `QUIZ[p.ai].qs[p.qi]`를 쓰던 곳은 Task 4에서 새 draw로 바꾸므로 여기서는 결과 쪽(`decode` 이후)만 바꾼다. 육각형·`renderResult`의 묶음 이름은 `groupsOf(picks)`에서 가져온다.

- [ ] **Step 5: 통과 확인.** `node run.mjs 45` → 3개 PASS. 이 시점에는 새 문항이 비어 있어 40~44번 일부가 실패해도 된다(Task 4에서 고친다).

- [ ] **Step 6: 커밋.** `git add apps/ship_test/quiz-data-v1.js apps/ship_test/quiz-data.js apps/ship_test/index.html docs/superpowers/tests/ship_info/tests/45-ship-test-v2.test.mjs && git commit -m "선종 테스트: 옛 문항을 quiz-data-v1.js로 보관하고 링크 해석을 두 갈래로"`

---

### Task 2: 성향표와 선택지 점수 계산

**Files:**
- Modify: `apps/ship_test/quiz-data.js`
- Test: `45-ship-test-v2.test.mjs`에 추가

**Interfaces:**
- Produces:
  - `window.SHIP_TRAITS = { <id>: {name: '<결과에 쓰는 이름>', ships: { <선종 id>: {w: 1|2, ev: 'p3' | ['p3','c1']} } } }` — 14개, 키 순서는 spec 성향표 순서(같은 점수일 때 순서 기준).
  - 파일 끝의 `compileQuiz()`: `SHIP_QUIZ`의 모든 선택지에 `o.w = {선종: Σ o.tr[성향] × SHIP_TRAITS[성향].ships[선종].w}`, `o.ev = {선종: 점수를 준 성향들의 ev를 합친 배열(중복 없음)}`를 붙인다. 문항마다 `q.g`는 그대로.
  - 선택지 원래 모양: `{t: '<문장>', tr: {<성향 id>: 1|2}}`.

- [ ] **Step 1: 실패하는 테스트**

```js
{name:'v2-traits', fn: () => withApp({}, async p => {
  const r = await p.evaluate(() => { const out = [];
    if (Object.keys(SHIP_TRAITS).length !== 14) out.push('count');
    Object.entries(SHIP_TRAITS).forEach(([k, tr]) => Object.entries(tr.ships).forEach(([id, s]) => {
      const t = TYPE_BY_ID[id]; if (!t){ out.push('ship '+k+id); return; }
      if (![1, 2].includes(s.w)) out.push('w '+k+id);
      [].concat(s.ev).forEach(x => { const a = x[0] === 'p' ? t.pros : x[0] === 'c' ? t.cons : null; if (!a || !a[+x.slice(1)]) out.push('ref '+k+id+x); });
    }));
    TYPES.forEach(t => { if (!Object.values(SHIP_TRAITS).some(tr => tr.ships[t.id])) out.push('orphan '+t.id); });
    return out; });
  assert(r.length === 0, r.join(','));
})},
{name:'v2-compile', fn: () => withApp({}, async p => {
  const r = await p.evaluate(() => { const q = {g: 0, q: 't', o: [{t: 'a', tr: {explore: 2}}, {t: 'b', tr: {alone: 1, plan: 1}}, {t: 'c', tr: {home: 2}}, {t: 'd', tr: {easy: 2}}]};
    compileQuiz([q]); return [q.o[0].w.container, q.o[0].ev.container, q.o[1].w.crude, q.o[1].ev.crude]; });
  assert(JSON.stringify(r) === JSON.stringify([4, ['p2'], 4, ['c2', 'p4']]), JSON.stringify(r));
})}
```

(`compileQuiz(list = SHIP_QUIZ)`로 목록을 받게 해 시험에서 따로 부를 수 있게 한다. 기대값은 spec 출발값 기준: 컨테이너 explore 2 × 2 = 4(근거 p2), 원유 alone 2 × 1 + plan 2 × 1 = 4(근거 c2, p4). 배점을 조정하면 이 기대값도 같이 고친다.)

- [ ] **Step 2: 실패 확인.** `node run.mjs 45` → `v2-traits` FAIL(count).
- [ ] **Step 3: 구현.** spec 성향표를 그대로 옮기고 `compileQuiz`를 쓴다. `ev`가 한 개면 문자열, 여러 개면 배열로 둬도 `evidence()`가 `[].concat`으로 읽는다.
- [ ] **Step 4: 통과 확인.** `node run.mjs 45` → v2-traits, v2-compile PASS.
- [ ] **Step 5: 커밋.** `git commit -am "선종 테스트: 성향 14개 배점표와 선택지 점수 계산"`

---

### Task 3: 일상 문항 60개

**Files:**
- Modify: `apps/ship_test/quiz-data.js` (`SHIP_QUIZ`)
- Test: `45-ship-test-v2.test.mjs`에 추가

**Interfaces:**
- Consumes: Task 2의 `SHIP_TRAITS` id, `compileQuiz`.
- Produces: `window.SHIP_QUIZ = [{g: 0~5, q: '<문항>', o: [4개 {t, tr}]}]` 60개, 묶음 순서대로 10개씩(0번 묶음 문항이 0~9번).

- [ ] **Step 1: 실패하는 테스트**

```js
const SEA = ['선박','항구','바다','항해','선원','승선','상륙','하역','부두','정박','입항','출항','갑판','화물','당직','사관','선사','선장','선교','해운','해양','파도','태풍','조선','기관실'];
const OLD_BANNED = [/* 40번 파일의 BANNED 그대로 */];
{name:'v2-bank', fn: () => withApp({}, async p => {
  const r = await p.evaluate(([SEA, B]) => { const out = [];
    if (SHIP_QUIZ.length !== 60) out.push('len '+SHIP_QUIZ.length);
    SHIP_GROUPS.forEach((g, gi) => { if (SHIP_QUIZ.filter(q => q.g === gi).length !== 10) out.push('ten '+g); });
    SHIP_QUIZ.forEach((q, i) => {
      if (i && SHIP_QUIZ[i - 1].g > q.g) out.push('order '+i);
      if (q.h) out.push('hint '+i);
      if (q.o.length !== 4) out.push('four '+i);
      const txt = [q.q, ...q.o.map(o => o.t)].join(' ');
      [...SEA, ...B].forEach(w => { if (txt.includes(w)) out.push('word '+i+' '+w); });
      if (/배(가|를|는|의|에서|에|도|로)/.test(txt)) out.push('bae '+i);
      if (!/\?$/.test(q.q)) out.push('qmark '+i);
      const used = q.o.map(o => Object.keys(o.tr).sort().join('+'));
      if (new Set(used).size !== 4) out.push('same traits '+i);
      q.o.forEach((o, oi) => { const k = Object.keys(o.tr); if (k.length < 1 || k.length > 2 || k.some(x => !SHIP_TRAITS[x] || ![1, 2].includes(o.tr[x]))) out.push('tr '+i+oi); if (/[.。]$/.test(o.t)) out.push('period '+i+oi); });
    });
    Object.keys(SHIP_TRAITS).forEach(k => { const n = SHIP_QUIZ.reduce((a, q) => a + q.o.filter(o => o.tr[k]).length, 0); if (n < 8) out.push('few '+k+' '+n); });
    return out; }, [SEA, OLD_BANNED]);
  assert(r.length === 0, r.join(', '));
})}
```

균형 시험(spec '균형 기준')은 Task 4에서 새 `drawAxes`가 생긴 뒤 같은 파일에 넣는다.

- [ ] **Step 2: 실패 확인.** `node run.mjs 45` → `len 0`.

- [ ] **Step 3: 문항 쓰기.** spec '문항 쓰기 규칙'과 예시 두 개를 기준으로 묶음마다 10개. 한 묶음 안에서 성향을 고루 쓰고(묶음마다 성향 6개 이상 등장), 장면은 겹치지 않게(연휴 문항이 두 개면 하나는 다른 장면으로). 다 쓴 뒤 unslop 기준으로 한 번 더 읽는다: 같은 모양 선택지 네 개(모두 "~한다"로 끝나는 짧은 문장)가 반복되면 길이와 구조를 섞고, "A가 아니라 B" 대비, 세 개짜리 나열, 꾸밈 은유를 뺀다. 좋은 답이 뻔히 보이는 문항은 고친다.

- [ ] **Step 4: 통과 확인.** `node run.mjs 45` → v2-bank PASS.

- [ ] **Step 5: 사용자 검토.** 60문항을 묶음별 표(문항 · 선택지 · 성향)로 뽑아 사용자에게 보여 주고 고칠 문항을 받는다. 고친 뒤 Step 4 다시.

- [ ] **Step 6: 커밋.** `git commit -am "선종 테스트: 일상 문항 60개"`

---

### Task 4: 새 추첨·링크·결과 화면과 기존 시험 정리

**Files:**
- Modify: `apps/ship_test/index.html`
- Modify: `docs/superpowers/tests/ship_info/tests/40-ship-test.test.mjs` … `44-ship-test-v152.test.mjs`
- Test: `45-ship-test-v2.test.mjs`에 추가

**Interfaces:**
- Consumes: Task 1의 pick 모양·`decode`, Task 2·3의 `SHIP_QUIZ`(컴파일된 `w`·`ev`), `SHIP_TRAITS`.
- Produces:
  - `drawAxes() => [{qi, order}]` 18개: 묶음마다 서로 다른 문항 3개, 전체를 섞음, 고정 마지막 문항 없음. `CAREER` 상수와 관련 코드는 v1 해석 안에만 남긴다.
  - `encode(picks) => 'd' + ...` (37글자). run의 pick은 `{qi, order}`, 끝난 뒤 `{set: 2, q: SHIP_QUIZ[qi], g, o, key: qi}`.
  - `topTraits(picks) => ['계획대로', '집 가까이', '파고드는 공부']`: 고른 답의 `tr` 합 상위 3개 이름(같으면 `SHIP_TRAITS` 키 순서). set 1이면 `[]`.
  - `RUN_KEY = 'shiptest-run-v2'`. `loadRun`은 `QUIZ[p.qi]` 존재와 `order.length === 4`를 검사.

- [ ] **Step 1: 실패하는 테스트**

```js
{name:'v2-draw', fn: () => withApp({}, async p => {
  const bad = await p.evaluate(() => { const out = [];
    for (let n = 0; n < 300; n++){ const d = drawAxes(), qs = d.map(x => x.qi);
      if (d.length !== 18 || new Set(qs).size !== 18) out.push('len');
      SHIP_GROUPS.forEach((g, gi) => { if (qs.filter(i => SHIP_QUIZ[i].g === gi).length !== 3) out.push('three '+g); });
      const c = encode(d.map(x => ({...x, set: 2, key: x.qi, o: Math.floor(Math.random() * 4)})));
      if (c.length !== 37 || c[0] !== 'd') out.push('code'); const k = decode(c); if (!k || k.some((x, i) => x.key !== d[i].qi)) out.push('round'); }
    return [...new Set(out)]; });
  assert(bad.length === 0, bad.join(','));
})},
{name:'v2-balance', fn: () => withApp({}, async p => {
  const c = await p.evaluate(() => { const cnt = {}, zero = [];
    for (let n = 0; n < 20000; n++){ const picks = drawAxes().map(x => ({set: 2, q: SHIP_QUIZ[x.qi], g: SHIP_QUIZ[x.qi].g, key: x.qi, o: Math.floor(Math.random() * 4)}));
      const s = score(picks); if (s.some(x => x.max === 0)) zero.push(1); cnt[s[0].id] = (cnt[s[0].id] || 0) + 1; }
    return {cnt, zero: zero.length}; });
  assert(c.zero === 0, 'max 0 in '+c.zero);
  ['lng','lpg','crude','container','pctc','bulk','product','cement','heavy'].forEach(id => assert(c.cnt[id] >= 1000 && c.cnt[id] <= 4000, 'share '+id+' '+JSON.stringify(c.cnt)));
})},
{name:'v2-persona', fn: () => withApp({}, async p => {
  const miss = await p.evaluate(() => { let m = 0;
    TYPES.forEach(t => { for (let n = 0; n < 100; n++){ const picks = drawAxes().map(x => { const q = SHIP_QUIZ[x.qi]; let o = 0; q.o.forEach((op, i) => { if ((op.w[t.id] || 0) > (q.o[o].w[t.id] || 0)) o = i; }); return {set: 2, q, g: q.g, key: x.qi, o}; });
      if (score(picks)[0].id !== t.id) m++; } });
    return m; });
  assert(miss <= 90, 'persona misses '+miss+' / 900');
})},
{name:'v2-flow', fn: () => withApp({}, async p => {
  await p.click('#go');
  for (let i = 1; i <= 18; i++){ assert((await p.textContent('#prog')).replace(/\s/g, '') === i+'/18', 'prog '+i); assert(!(await p.isVisible('.hint')), 'no hint'); await p.click('.opt >> nth=0'); await p.waitForTimeout(300); }
  await p.waitForTimeout(1100);
  assert(/^#r=d[0-9a-z]{36}$/.test(await p.evaluate(() => location.hash)), 'code');
  assert((await p.textContent('#traits')).includes('내 답에서 많이 나온 성향'), 'traits line');
  assert((await p.textContent('.radar')).includes('쉬는 날'), 'new groups');
  assert((await p.textContent('.pct-note')).includes('성향'), 'pct note');
})},
{name:'v2-old-run', fn: () => withApp({}, async p => {
  await p.evaluate(() => { localStorage.setItem('shiptest-run-v1', JSON.stringify({draw: [{ai: 0, qi: 0, order: [0,1,2,3]}], ans: [1], t: Date.now()})); location.reload(); });
  await p.waitForTimeout(400);
  assert(!(await p.isVisible('#resume')), 'no resume from v1 run');
  await p.click('#go'); assert((await p.textContent('#prog')).replace(/\s/g, '') === '1/18', 'fresh');
})},
{name:'v2-history-mixed', fn: () => withApp({init: true}, async p => {
  /* OLD_CASES[2]와 새 코드 하나를 MINE_KEY에 넣고 결과 화면의 '내 기록'에 둘 다 나오고 각각 열리는지 */
})}
```

(`v2-history-mixed`는 40번 파일이 '내 기록'을 시험하는 방식을 따라 채운다: `shiptest-mine-v1`에 `[{r: 새코드, t}, {r: OLD_CASES[2].code, t}]`를 넣고 새 코드 결과를 열어 `#hist li` 2개, 두 번째 링크를 눌러 `#res-h`가 `OLD_CASES[2].id`의 선종 이름인지.)

- [ ] **Step 2: 실패 확인.** `node run.mjs 45` → v2-draw 등 FAIL.

- [ ] **Step 3: 구현.**
  - `N = 18` 유지, `drawAxes`·`encode`·새 `decode` 갈래·`RUN_KEY`·`loadRun`을 Interfaces대로.
  - `renderStep`: `const q = SHIP_QUIZ[p.qi]`, 머리 `항해일지 No.xx · ${SHIP_GROUPS[q.g]}`, 풀이 줄은 `q.h`가 있을 때만(새 문항엔 없음). '지금까지 고른 답'도 `SHIP_GROUPS[q.g]`.
  - `renderResult`: 순위 줄 아래 `<p class="traits" id="traits">내 답에서 많이 나온 성향: A · B · C</p>`(set 2만). `.pct-note` 문구는 spec 그대로.
  - 시작 화면 설명, `<meta name="description">`, `og:description`은 spec '함께 바꾸는 문구' 그대로. 이미지 저장(`saveImage`) 안 문구에 '승선 장면'이 있으면 같이 바꾼다(`grep -n '승선 장면'`로 확인, 결과 0건이어야 함).

- [ ] **Step 4: 기존 시험 정리.** 40~44번에서 새 구조와 부딪히는 단정만 고친다:
  - `st-data`: `SHIP_QUIZ` → `SHIP_QUIZ_V1`, `SHIP_GROUPS` → `SHIP_GROUPS_V1`(옛 자료 무결성 검사로 남김).
  - `st-draw`·`st-balance`·`st-persona`·`st-evidence`: 옛 `drawAxes` 전제를 쓰므로 지우지 말고 `v2-*`와 겹치는 것은 이름 앞에 `v1-`를 붙여 옛 자료로 돌리거나, 45번이 같은 것을 시험하면 그 test 객체를 배열에서 빼고 주석으로 "45번 v2-draw로 옮김"을 남긴다(파일 삭제 아님).
  - 진행 표시 `/18`은 그대로 맞다. `'v1.5.2'` 패치노트 단정은 `'v2.0.0'`으로. `/^#r=[0-9a-z]{36}$/`는 `/^#r=d?[0-9a-z]{36}$/`로.
  - 문구 단정 중 '승선 장면'이 있으면 '일상 질문'으로.

- [ ] **Step 5: 통과 확인.** `node run.mjs 4` → 40~45 전부 PASS. 실패하면 균형 시험은 성향표 배점(spec이 허용한 범위)과 문항 `tr`로만 맞춘다. 근거 번호는 바꾸지 않는다.

- [ ] **Step 6: 커밋.** `git commit -am "선종 테스트: 일상 문항 추첨·새 결과 코드·성향 한 줄, 기존 시험 정리"`

---

### Task 5: 버전, 문서, 선사록 카드, 배포

**Files:**
- Modify: `apps/ship_test/index.html` (`VERSION = '2.0.0'`, `PATCH_NOTES` 맨 앞)
- Modify: `apps/ship_test/PRODUCT.md`
- Modify: `apps/ship_info/index.html` (홈 카드 782·784행, 선사록 VERSION 셋째 자리 +1, 패치노트)
- Test: `45-ship-test-v2.test.mjs`에 추가

- [ ] **Step 1: 실패하는 테스트**

```js
{name:'v2-version', fn: () => withApp({}, async p => {
  assert((await p.textContent('#ver-top')).includes('2.0.0'), 'ver');
  assert(!(await p.content()).includes('승선 장면'), 'old copy');
})},
{name:'v2-sasarok-card', fn: async () => { const b = await getBrowser(), ctx = await b.newContext(), p = await ctx.newPage();
  await p.goto(BASE + '#home'); await p.waitForTimeout(300);
  const t = await p.textContent('#quiz-card'); await ctx.close();
  assert(t.includes('18문항') && t.includes('일상 질문') && !t.includes('승선 장면'), t); }}
```

- [ ] **Step 2: 실패 확인.** `node run.mjs 45` → v2-version, v2-sasarok-card FAIL.

- [ ] **Step 3: 구현.**
  - 선종 테스트 패치노트 v2.0.0(날짜 2026-12-08), 항목:
    - '문항을 배와 관계없는 일상 질문 60개로 바꿨습니다. 한 번에 18문항을 풀고, 고른 답에 담긴 성향을 각 선종의 일과 생활 특성에 맞춰 점수로 바꿉니다.'
    - '결과에 내 답에서 많이 나온 성향 세 가지를 보여 줍니다. 육각형 묶음도 쉬는 날, 하루 리듬, 일하는 방식, 배움과 도전, 사람과 관계, 돈과 앞날로 바꿨습니다.'
    - '예전에 공유한 결과 링크와 내 기록은 예전 문항 기준 그대로 열립니다.'
  - 선사록 카드 문구는 spec 그대로, 선사록 패치노트 한 줄: '선종 테스트 카드 설명을 일상 질문 18문항에 맞게 고쳤습니다.'
  - `PRODUCT.md`: Users·Product Purpose·Positioning·Capabilities의 문항 설명을 일상 질문·성향표·새 링크 형식으로, Product Principles 2를 "답은 일상 성향만 묻고, 배 이야기는 결과에서만 한다", 3을 "18문항, 약 5분"으로.

- [ ] **Step 4: 전체 통과 확인.** `node run.mjs` → 전부 PASS(기존 선사록 시험 포함). 390px·1440px, 라이트·다크로 시작·문항·결과 화면을 찍어 직접 본다(가로 넘침 없음, 성향 줄 줄바꿈 자연스러움).

- [ ] **Step 5: 커밋·푸시·배포 확인.**

```bash
git status -sb
git add apps/ship_test apps/ship_info/index.html docs/superpowers
git commit -m "선종 테스트 v2.0.0: 일상 질문 60개와 성향 배점, 선사록 카드 문구"
git fetch && git rebase origin/main
git push origin HEAD:main
```

푸시 뒤 `https://teambypass.vercel.app/apps/ship_test/`에서 우측 상단 `v. 2.0.0`, 옛 링크 하나(OLD_CASES[2]) 열림을 확인한다.

- [ ] **Step 6: 기록.** 메모리 `sasarok-ship-info-project.md`에 v2.0.0 한 줄(커밋, 사용자 결정: 18문항 유지·옛 링크 보관·일상 질문).
