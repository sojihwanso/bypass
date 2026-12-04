import { getBrowser, BASE, assert } from '../lib.mjs';
/* 선종 테스트 v1.5.2: 재점검 결과 고치기 — 테마 버튼 상태, 펼침 읽는 순서, 반짝임 횟수, 글꼴 미리 연결 */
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
const L = rgb => { const c = rgb.match(/\d+/g).slice(0, 3).map(n => n / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const cr = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

export default [
 {name:'v152-theme-button-state', fn: () => withApp({}, async p => {
   for (let i = 0; i < 2; i++){
     const r = await p.$eval('#theme-btn', b => [b.getAttribute('aria-pressed'), b.getAttribute('aria-label'), b.textContent]);
     assert(r[0] === null, 'no aria-pressed with a changing label: '+r[0]);
     assert(r[1].includes(r[2]), 'label in name '+r);
     await p.click('#theme-btn');
   }
 })},
 {name:'v152-cmp-reading-order', fn: () => withApp({}, async p => {
   await finish(p);
   for (const k of [0, 1, 4, 8]){
     await p.click('.cmp-card >> nth='+k); await p.waitForTimeout(150);
     const r = await p.evaluate(k => { const cs = [...document.querySelectorAll('#cmp .cmp-card')], e = document.querySelector('#cmp-exp'); return [e.previousElementSibling === cs[k], cs[k].getAttribute('aria-controls')]; }, k);
     assert(r[0], 'expansion follows clicked card in DOM '+k);
     assert(r[1] === 'cmp-exp', 'aria-controls');
     await p.click('.cmp-card >> nth='+k); await p.waitForTimeout(100);
   }
   /* 탭 순서는 카드 순서 그대로 */
   await p.click('.cmp-card >> nth=0'); await p.waitForTimeout(100);
   await p.keyboard.press('Tab');
   assert(await p.evaluate(() => document.activeElement === document.querySelectorAll('#cmp .cmp-card')[1]), 'tab goes to next card');
 })},
 {name:'v152-glint-finite', fn: () => withApp({}, async p => {
   const n = await p.$eval('.glint', g => getComputedStyle(g).animationIterationCount);
   assert(n !== 'infinite' && +n <= 3, 'glint repeats '+n);
 })},
 {name:'v152-font-preconnect', fn: () => withApp({}, async p => {
   const r = await p.evaluate(() => { const pc = document.querySelector('link[rel=preconnect][href="https://cdn.jsdelivr.net"]'), css = document.querySelector('link[rel=stylesheet][href*="pretendard"]'); return [!!pc, pc && css && !!(pc.compareDocumentPosition(css) & Node.DOCUMENT_POSITION_FOLLOWING)]; });
   assert(r[0] && r[1], 'preconnect before font css '+r);
 })},
];
