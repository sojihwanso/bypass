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
       q.o.forEach((o, oi) => { const k = Object.keys(o.tr); if (k.length < 1 || k.length > 2 || k.some(x => !SHIP_TRAITS[x] || ![1, 2].includes(o.tr[x]))) out.push('tr '+i+oi); if (/[.。]$/.test(o.t)) out.push('period '+i+oi); });
     });
     Object.keys(SHIP_TRAITS).forEach(k => { const n = SHIP_QUIZ.reduce((a, q) => a + q.o.filter(o => o.tr[k]).length, 0); if (n < 8) out.push('few '+k+' '+n); });
     return out; }, [SEA, OLD_BANNED]);
   assert(r.length === 0, r.join(', '));
 })},
];
