import { getBrowser, BASE, assert } from '../lib.mjs';
/* 선종 테스트 v1.5.0: 순위 먼저, 근소차 문구, 해당 없음 축 점선, 회사 수 표기, 약어 풀이, 비교 하나로, PC 문항 정리 */
const APP = new URL('/apps/ship_test/', BASE).href, INFO = new URL('/apps/ship_info/', BASE).href;
async function ctxOf(o = {}){
  const b = await getBrowser();
  return b.newContext({viewport:{width: o.width || 1280, height: o.height || 900}, colorScheme: o.dark ? 'dark' : 'light', reducedMotion: o.reduce ? 'reduce' : 'no-preference', ...(o.mobile ? {isMobile: true, hasTouch: true} : {})});
}
async function withApp(o, fn){
  const ctx = await ctxOf(o); const p = await ctx.newPage(), errors = [];
  p.on('pageerror', e => errors.push(String(e)));
  if (o.block) await p.route(o.block, r => r.abort());
  await p.goto(APP + (o.hash || '')); await p.waitForTimeout(200);
  try { return await fn(p, errors, ctx); } finally { await ctx.close(); }
}
const prog = async p => (await p.textContent('#prog')).replace(/\s/g, '');
const answer = async (p, k, n = 0) => { for (let i = 0; i < k; i++){ await p.click('.opt >> nth='+((n + i) % 4)); await p.waitForTimeout(300); } };
const finish = async (p, n = 0) => { await p.click('#go'); await answer(p, 18, n); await p.waitForTimeout(1500); };
const box = (p, s) => p.$eval(s, e => { const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height}; });
const before = (p, a, b) => p.evaluate(([a, b]) => !!(document.querySelector(a).compareDocumentPosition(document.querySelector(b)) & Node.DOCUMENT_POSITION_FOLLOWING), [a, b]);

export default [
 {name:'v15-rank-first', fn: async () => {
   for (const n of [0, 1, 2, 3]) await withApp({}, async p => {
     await finish(p, n);
     const r = await p.evaluate(() => { const s = current.s, gap = s[0].pct - s[1].pct; return {gap, top: s[0].pct, pct: document.querySelector('.pct').textContent, rank: document.querySelector('.rank').textContent}; });
     assert(r.pct.trim() === '9척 중 1위', 'badge '+r.pct);
     assert(r.rank.includes('궁합 '+r.top+'%'), 'pct in rank line '+r.rank);
     if (r.gap === 0) assert(r.rank.includes('같은 점수'), r.rank);
     else if (r.gap <= 3) assert(r.rank.includes('거의 같이 맞아요') && r.rank.includes(r.gap+'%p 차이'), r.rank);
     else assert(r.rank.includes(r.gap+'%p 높아요'), r.rank);
   });
 }},
 {name:'v15-radar-na-dashed', fn: () => withApp({}, async p => {
   await finish(p);
   const r = await p.evaluate(() => ({v: current.g.map(x => x.v), d: [...document.querySelectorAll('.radar line')].map(l => l.getAttribute('stroke-dasharray'))}));
   assert(r.d.length === 6, 'six axes');
   r.v.forEach((v, i) => assert((r.d[i] !== null) === (v === null), 'axis '+i+' dashed only when no data'));
 })},
 {name:'v15-company-count', fn: () => withApp({}, async p => {
   await finish(p);
   const r = await p.evaluate(() => ({n: companiesFor(current.t.id).length, h: document.querySelector('#co-h').textContent, shown: document.querySelectorAll('#co-box li').length}));
   assert(r.shown === Math.min(6, r.n), 'shown '+r.shown);
   assert(r.n > 6 ? r.h.includes('규모 순 6곳 / 전체 '+r.n+'곳') : r.h.endsWith(r.n+'곳') && !r.h.includes('전체'), r.h);
 })},
 {name:'v15-gloss-once', fn: () => withApp({}, async p => {
   await finish(p);
   const r = await p.evaluate(() => { glossSeen = new Set(); const a = sent('VLCC 경력은 좋다. VLCC를 늘린다.'), b = sent('DP 자격'); glossSeen = null; const c = sent('VLCC 경력'); return [a, b, c]; });
   assert((r[0].match(/class="gl"/g) || []).length === 1 && r[0].includes('초대형 원유운반선'), r[0]);
   assert(r[1].includes('한 자리에 세워 두는'), r[1]);
   assert(!r[2].includes('class="gl"'), 'no gloss outside result');
   assert(!(await p.textContent('#app')).includes('(초대형 원유운반선)(') , 'no double gloss');
 })},
 {name:'v15-one-comparison', fn: async () => {
   for (const width of [390, 1280]) await withApp({width, height: 900}, async p => {
     await finish(p);
     assert(!(await p.$('.fit')) && !(await p.$('#fit-box')), 'bars removed '+width);
     const r = await p.evaluate(() => ({ids: [...document.querySelectorAll('#cmp .cmp-card')].map(c => c.dataset.id), want: current.s.map(x => x.id), sp: [...document.querySelectorAll('#cmp .cmp-card span')].map(e => e.textContent)}));
     assert(JSON.stringify(r.ids) === JSON.stringify(r.want), 'sorted by score');
     assert(r.sp.every((t, k) => new RegExp('^'+(k + 1)+'위 · \\d{1,3}%$').test(t)), r.sp.join(','));
     assert((await p.textContent('#cmp-h')) === '9척 궁합 순위', 'heading');
     await p.click('#cmp .cmp-card >> nth=1');
     const g = await p.$$eval('#cmp-exp .cmp-g li', l => l.map(li => li.querySelector('b').textContent));
     assert(g.length === 6 && g.every(w => w === '해당 없음' || /^\d{1,3}$/.test(w)), g.join(','));
     if (width < 1024) assert(await before(p, '.radar', '#co-box') && await before(p, '#co-box', '.acts') && await before(p, '#again', '#cmp'), 'mobile order');
   });
 }},
 {name:'v15-pc-question', fn: () => withApp({width: 1440, height: 900}, async p => {
   await p.click('#go'); await answer(p, 3);
   assert(await p.$$eval('#side svg', l => l.length) === 0, 'no duplicate route in side');
   assert(await p.$$eval('.q-main .route', l => l.length) === 1, 'main route stays');
   const r = await p.evaluate(() => [parseFloat(getComputedStyle(document.querySelector('#q')).fontSize), document.querySelector('.opt').getBoundingClientRect().height]);
   assert(r[0] >= 22 && r[1] >= 60, r.join(','));
   assert((await p.textContent('#side')).includes('지금까지 고른 답 · 3개'), 'picked first');
 })},
 {name:'v15-mobile-question-same', fn: () => withApp({width: 390, height: 844}, async p => {
   await p.click('#go');
   /* 문항은 무작위라 선택지 줄 수가 달라 높이 대신 스타일 값을 본다(PC 값 60px·16px이 아니어야 함) */
   const r = await p.evaluate(() => { const o = getComputedStyle(document.querySelector('.opt')); return [parseFloat(getComputedStyle(document.querySelector('#q')).fontSize), o.minHeight, o.fontSize]; });
   assert(r[0] === 19 && r[1] === '54px' && r[2] === '15px', r.join(','));
 })},
];
