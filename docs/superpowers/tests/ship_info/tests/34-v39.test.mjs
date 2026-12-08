import { withPage, assert, contrast } from '../lib.mjs';
/* v3.12.0: 선종 찾기는 별도 앱(/apps/ship_test/)으로 옮김. 선사록에는 입구 카드와 옛 주소 넘기기만 남는다 */
export default [
 {name:'quiz-home-cta', fn: () => withPage({}, async (p, errors) => {
   assert(!(await p.$('.types #quiz-cta')), 'cta must not sit inside the 선종 card');
   const t = await p.$eval('.home-main #quiz-card', e => e.textContent);
   assert(t.includes('나에게 어울리는 선종 찾기') && t.includes('18문항'), t);
   const [bg, fbg] = await p.evaluate(() => [getComputedStyle(document.querySelector('#quiz-card')).backgroundColor, getComputedStyle(document.querySelector('.fav')).backgroundColor]);
   assert(bg !== fbg, 'quiz card should look different from 즐겨찾기 '+bg);
   const [bf, bb] = await p.$eval('#quiz-cta', e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor]; });
   assert(contrast(bf, bb) >= 4.5, 'cta contrast '+bf+' '+bb);
   assert(await p.$eval('#quiz-cta', e => e.getAttribute('href')) === '/apps/ship_test/', 'href');
   assert(errors.length === 0, errors.join(' | '));
 })},
 {name:'quiz-old-link-redirects', fn: () => withPage({hash:'#quiz?a=000000000000000'}, async p => {
   await p.waitForURL(/\/apps\/ship_test\//, {timeout: 5000});
 })},
 {name:'types-shared-file', fn: () => withPage({}, async p => {
   const r = await p.evaluate(() => ({n: TYPES.length, same: TYPES === window.SHIP_TYPES, quiz: typeof QUIZ}));
   assert(r.n === 9 && r.same && r.quiz === 'undefined', JSON.stringify(r));
 })},
 {name:'quiz-version', fn: () => withPage({}, async p => {
   const r = await p.evaluate(() => [VERSION, PATCH_NOTES[0].v, document.querySelector('#ver-top').textContent]);
   assert(r[0] === '3.12.2' && r[1] === '3.12.2' && r[2].includes('3.12.2'), r.join(','));
 })},
 {name:'quiz-card-mobile-first', fn: () => withPage({width:390, height:844}, async p => {
   const [q, t] = await p.evaluate(() => [document.querySelector('#quiz-card').getBoundingClientRect().top, document.querySelector('.types').getBoundingClientRect().top]);
   assert(q < t, 'quiz card should come before 선종 on phones '+q+' '+t);
 })},
 {name:'quiz-card-above-types-desktop', fn: () => withPage({}, async p => {
   const r = await p.evaluate(() => { const q = document.querySelector('#quiz-card').getBoundingClientRect(), t = document.querySelector('.types').getBoundingClientRect(); return {qb:q.bottom, tt:t.top, ql:q.left, tl:t.left, qw:q.width, tw:t.width}; });
   assert(r.qb <= r.tt && r.tt - r.qb < 40, 'card right above 선종 '+JSON.stringify(r));
   assert(Math.abs(r.ql - r.tl) < 2 && Math.abs(r.qw - r.tw) < 2, 'same column '+JSON.stringify(r));
 })},
];
