import { getBrowser, BASE, assert } from '../lib.mjs';
/* 선종 테스트 v1.5.1: 점검(audit) 결과 고치기 — 대비, 작은 화면 스크롤, 접근 이름, 알림, 제목, 테두리, 0점 막대 */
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
 {name:'v151-try-top-contrast', fn: async () => {
   for (const dark of [false, true]) await withApp({dark}, async p => {
     await finish(p);
     const code = await p.evaluate(() => current.code);
     await p.evaluate(() => localStorage.clear()); await p.goto(APP + '#r=' + code); await p.reload(); await p.waitForTimeout(200);
     const c = await p.$eval('#try-top', e => { const s = getComputedStyle(e); return [s.color, s.backgroundColor]; });
     assert(cr(c[0], c[1]) >= 4.5, 'try-top contrast '+cr(c[0], c[1]).toFixed(2));
   });
 }},
 {name:'v151-small-phone-question-top', fn: () => withApp({width: 320, height: 568, mobile: true}, async p => {
   await p.click('#go'); await p.waitForTimeout(300);
   for (let i = 0; i < 6; i++){
     await p.evaluate(() => window.scrollTo(0, 9999));
     await p.click('.opt >> nth=0'); await p.waitForTimeout(350);
     const t = await p.$eval('#q', e => e.getBoundingClientRect().top);
     assert(t >= 0, 'question '+(i + 2)+' starts above viewport: '+t);
   }
 })},
 {name:'v151-version-name', fn: () => withApp({}, async p => {
   const r = await p.evaluate(() => ['#ver-top', '#ver-foot'].map(s => { const e = document.querySelector(s); return [e.getAttribute('aria-label'), e.textContent]; }));
   r.forEach(([a, t]) => assert(a === null || a.includes(t.trim()), 'label in name: '+a+' / '+t));
 })},
 {name:'v151-live-region', fn: () => withApp({}, async p => {
   assert(await p.$('#live[role=status]'), 'live region exists before any toast');
   await finish(p);
   await p.evaluate(() => toast('테스트 알림'));
   assert((await p.textContent('#live')) === '테스트 알림', 'message goes to live region');
 })},
 {name:'v151-h1-each-screen', fn: () => withApp({}, async p => {
   assert(await p.$$eval('h1', a => a.length) === 1, 'start h1');
   await p.click('#go'); await p.waitForTimeout(300);
   assert(await p.$$eval('h1', a => a.length) === 1 && await p.$('h1#q'), 'question h1');
   await answer(p, 18); await p.waitForTimeout(1500);
   assert(await p.$$eval('h1', a => a.length) === 1 && await p.$('h1#res-h'), 'result h1');
   assert(await p.$$eval('h3', a => a.length) === 0, 'no skipped level (h3 without h2)');
 })},
 {name:'v151-control-borders', fn: async () => {
   for (const dark of [false, true]) await withApp({dark}, async p => {
     await p.click('#go'); await p.waitForTimeout(300);
     const o = await p.$eval('.opt', e => [getComputedStyle(e).borderTopColor, getComputedStyle(e).backgroundColor]);
     assert(cr(o[0], o[1]) >= 3, 'option border '+cr(o[0], o[1]).toFixed(2));
     await answer(p, 18); await p.waitForTimeout(1500);
     const t = await p.$eval('.cmp-card[data-top]', e => [getComputedStyle(e).borderTopColor, getComputedStyle(e).backgroundColor]);
     assert(cr(t[0], t[1]) >= 3, 'top card border '+cr(t[0], t[1]).toFixed(2));
   });
 }},
 {name:'v151-zero-bar-empty', fn: () => withApp({}, async p => {
   await finish(p);
   for (let k = 0; k < 9; k++){
     await p.click('.cmp-card >> nth='+k); await p.waitForTimeout(150);
     const r = await p.$$eval('#cmp-exp .cmp-g li', ls => ls.map(l => [l.querySelector('b').textContent, l.querySelector('em').style.width]));
     r.forEach(([v, w]) => { if (v === '0') assert(w === '0%', 'zero shows bar '+w); });
     await p.click('.cmp-card >> nth='+k); await p.waitForTimeout(100);
   }
 })},
 {name:'v151-no-dead-css', fn: () => withApp({}, async p => {
   const css = await p.$eval('style', s => s.textContent);
   assert(!/\.fit\b/.test(css) && !/\.more\b/.test(css), 'dead selectors remain');
 })},
];
