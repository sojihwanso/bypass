import { getBrowser, BASE, assert } from '../lib.mjs';
/* 선종 테스트 v2.0.0: 일상 질문 60개, 성향 배점표, 새 결과 코드(d + 36글자), 옛 링크 보관 */
const APP = new URL('/apps/ship_test/', BASE).href;
async function ctxOf(o = {}){
  const b = await getBrowser();
  return b.newContext({viewport:{width: o.width || 1280, height: o.height || 900}, colorScheme: o.dark ? 'dark' : 'light', reducedMotion: o.reduce ? 'reduce' : 'no-preference'});
}
async function withApp(o, fn){
  const ctx = await ctxOf(o); const p = await ctx.newPage(), errors = [];
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(APP + (o.hash || '')); await p.waitForTimeout(200);
  try { const r = await fn(p, errors, ctx); assert(errors.length === 0, errors.join(' | ')); return r; } finally { await ctx.close(); }
}
/* 개편 전(v1.5.2) 앱에서 뽑은 옛 결과 코드와 그때의 1위·궁합%·육각형 값 */
const OLD_CASES = [
 {code:'3p0s3h1a1d0k4139361w234e', id:'container', pct:69, g:[0,100,null,100,100,100]},
 {code:'3n23193v041m3w0u1z2r3949', id:'bulk', pct:63, g:[80,null,67,100,null,0]},
 {code:'0b4w1g3t212o153f4r580d0v423g2m351u4h', id:'pctc', pct:39, g:[0,100,67,0,33,0]},
 {code:'051h5c410g4t3k20310u3d2t3t13502n1u4h', id:'container', pct:73, g:[100,67,0,75,100,100]},
 {code:'2o1o4r3y021m2m3j3b0l4z11230s353q5f48', id:'bulk', pct:46, g:[40,25,33,100,50,33]}];
const SEA = ['선박','항구','바다','항해','선원','승선','상륙','하역','부두','정박','입항','출항','갑판','화물','당직','사관','선사','선장','선교','해운','해양','파도','태풍','조선','기관실'];
const OLD_BANNED = ['LNG','LPG','원유','VLCC','컨테이너','자동차','전기차','벌크','케미컬','시멘트','연안선','중량물','특수선','HMM','쇄빙','해상풍력','홀드 클리닝','탱커','가스선','IGF','DP','SIRE','암모니아'];

export default [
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
   const r = await p.evaluate(() => ['x'.repeat(37), 'd'+'00'.repeat(18), 'd'+'zz'.repeat(18), 'e'+'0'.repeat(36)].map(decode));
   assert(r.every(x => x === null), JSON.stringify(r));
 })},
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
 })},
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
       const flat = q.o.flatMap(o => Object.keys(o.tr)); if (new Set(flat).size !== flat.length) out.push('shared trait '+i);
       q.o.forEach((o, oi) => { const k = Object.keys(o.tr); if (k.length < 1 || k.length > 2 || k.some(x => !SHIP_TRAITS[x] || ![1, 2].includes(o.tr[x]))) out.push('tr '+i+oi); if (/[.。]$/.test(o.t)) out.push('period '+i+oi); });
     });
     Object.keys(SHIP_TRAITS).forEach(k => { const n = SHIP_QUIZ.reduce((a, q) => a + q.o.filter(o => o.tr[k]).length, 0); if (n < 8) out.push('few '+k+' '+n); });
     return out; }, [SEA, OLD_BANNED]);
   assert(r.length === 0, r.join(', '));
 })},
 {name:'v2-draw', fn: () => withApp({}, async p => {
   const bad = await p.evaluate(() => { const out = [];
     for (let n = 0; n < 300; n++){ const d = drawAxes(), qs = d.map(x => x.qi);
       if (d.length !== 18 || new Set(qs).size !== 18) out.push('len');
       if (!d.every(x => x.order.length === 4 && new Set(x.order).size === 4)) out.push('order');
       SHIP_GROUPS.forEach((g, gi) => { if (qs.filter(i => SHIP_QUIZ[i].g === gi).length !== 3) out.push('three '+g); });
       const os = d.map(() => Math.floor(Math.random() * 4));
       const c = encode(d.map((x, i) => ({set: 2, key: x.qi, o: os[i]})));
       if (c.length !== 37 || c[0] !== 'd') out.push('code'); const k = decode(c); if (!k || k.some((x, i) => x.key !== d[i].qi || x.o !== os[i] || x.q !== SHIP_QUIZ[d[i].qi])) out.push('round'); }
     return [...new Set(out)]; });
   assert(bad.length === 0, bad.join(','));
 })},
 {name:'v2-balance', fn: () => withApp({}, async p => {
   const c = await p.evaluate(() => { const cnt = {}; let zero = 0;
     for (let n = 0; n < 20000; n++){ const picks = drawAxes().map(x => ({set: 2, q: SHIP_QUIZ[x.qi], g: SHIP_QUIZ[x.qi].g, key: x.qi, o: Math.floor(Math.random() * 4)}));
       const s = score(picks); if (s.some(x => x.max === 0)) zero++; cnt[s[0].id] = (cnt[s[0].id] || 0) + 1; }
     return {cnt, zero}; });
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
   const tl = await p.textContent('#traits');
   assert(/^내 답에서 많이 나온 성향: \S.* · .* · .*$/.test(tl), tl);
   assert((await p.textContent('.radar')).includes('쉬는 날'), 'new groups');
   assert((await p.textContent('.pct-note')).includes('성향'), 'pct note');
 })},
 {name:'v2-top-traits', fn: () => withApp({}, async p => {
   /* 0번 2번 답(home 2), 13번 2번 답(home 2), 1번 0번 답(plan 2), 2번 0번 답(study 2): 집 가까이 4점, 계획대로·파고드는 공부 2점은 성향표 순서 */
   const r = await p.evaluate(old => { const q = i => SHIP_QUIZ[i];
     const picks = [[0, 2], [13, 2], [1, 0], [2, 0]].map(([i, o]) => ({set: 2, q: q(i), g: q(i).g, key: i, o}));
     return [topTraits(picks), topTraits(decode(old))]; }, OLD_CASES[2].code);
   assert(JSON.stringify(r) === JSON.stringify([['집 가까이', '계획대로', '파고드는 공부'], []]), JSON.stringify(r));
 })},
 {name:'v2-old-run', fn: () => withApp({}, async p => {
   await p.evaluate(() => { localStorage.setItem('shiptest-run-v1', JSON.stringify({draw: [{ai: 0, qi: 0, order: [0,1,2,3]}], ans: [1], t: Date.now()})); location.reload(); });
   await p.waitForTimeout(400);
   assert(!(await p.isVisible('#resume')), 'no resume from v1 run');
   await p.click('#go'); assert((await p.textContent('#prog')).replace(/\s/g, '') === '1/18', 'fresh');
   assert((await p.evaluate(() => localStorage.getItem('shiptest-run-v1'))) === null, 'v1 run key removed');
 })},
 {name:'v2-bad-run', fn: () => withApp({}, async p => {
   /* 저장값을 손으로 고쳐 같은 문항이 두 번 들어간 기록은 이어 풀기를 보이지 않는다 */
   await p.evaluate(() => { const d = drawAxes(); d[1].qi = d[0].qi;
     localStorage.setItem('shiptest-run-v2', JSON.stringify({draw: d, ans: [0, 0], t: Date.now()})); location.reload(); });
   await p.waitForTimeout(400);
   assert(!(await p.isVisible('#resume')), 'no resume from duplicated run');
 })},
 {name:'v2-wording', fn: () => withApp({}, async p => {
   const r = await p.evaluate(() => { const txt = SHIP_QUIZ.map(q => [q.q, ...q.o.map(o => o.t)].join(' / ')).join('\n'), out = [];
     ['부담스럽다. 편한 일', '사 들고 간다', '집중이 잘 된다', '몇 곳 다니고', '일 잘한다는 말을 들을 때', '했어야 했다며'].forEach(w => { if (txt.includes(w)) out.push(w); });
     ['그때그때', '함께하기', '새것 찾기'].forEach(n => { if (!Object.values(SHIP_TRAITS).some(t => t.name === n)) out.push('name '+n); });
     return out; });
   assert(r.length === 0, r.join(', '));
 })},
 {name:'v2-history-mixed', fn: () => withApp({}, async p => {
   const code = await p.evaluate(old => { const c = encode(drawAxes().map(x => ({key: x.qi, o: 1})));
     localStorage.setItem('shiptest-mine-v1', JSON.stringify([{r: c, t: Date.now()}, {r: old, t: Date.now() - 864e5}])); return c; }, OLD_CASES[2].code);
   await p.evaluate(c => { location.hash = '#r='+c; }, code); await p.waitForTimeout(300);
   assert(await p.$$eval('#hist li', l => l.length) === 2, 'two records');
   await p.click('#hist li:not([aria-current]) a'); await p.waitForTimeout(300);
   const name = await p.evaluate(id => TYPE_BY_ID[id].name, OLD_CASES[2].id);
   assert((await p.textContent('#res-h')) === name, 'old opens');
   assert(!(await p.$('#traits')), 'no trait line on old result');
 })},
 {name:'v2-version', fn: () => withApp({}, async p => {
   assert((await p.textContent('#ver-top')).includes('2.0.1'), 'ver');
   assert(!(await p.content()).includes('승선 장면'), 'old copy');
   assert((await p.textContent('.desc')).includes('일상 질문 18개'), 'start copy');
 })},
 {name:'v2-sasarok-card', fn: async () => { const b = await getBrowser(), ctx = await b.newContext(), p = await ctx.newPage();
   await p.goto(BASE + '#home'); await p.waitForTimeout(300);
   const t = await p.textContent('#quiz-card'); await ctx.close();
   assert(t.includes('18문항 · 약 5분') && t.includes('일상 질문') && !t.includes('승선 장면'), t); }},
 {name:'v2-friend-traits', fn: () => withApp({}, async p => {
   const code = await p.evaluate(() => encode(drawAxes().map(x => ({key: x.qi, o: 0}))));
   await p.evaluate(c => { location.hash = '#r='+c; }, code); await p.waitForTimeout(300);
   assert((await p.textContent('#traits')).startsWith('이 결과에서 많이 나온 성향:'), await p.textContent('#traits'));
 })},
];
