import { getBrowser, BASE, assert } from '../lib.mjs';
/* 선종 테스트 v1.4.0: PC 두 칸, 키보드, 9척 비교판, 회사 미리보기, 내 기록, 결과 공개 연출, 육각형 바닥 */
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
 {name:'v14-companies-shared', fn: async () => {
   const ctx = await ctxOf(); const p = await ctx.newPage(); await p.goto(INFO); await p.waitForTimeout(300);
   const r = await p.evaluate(() => [CO === window.SHIP_COMPANIES, CAP === window.SHIP_CAP, CO.length, Object.values(CAP).reduce((n, o) => n + Object.keys(o).length, 0)]);
   await ctx.close();
   assert(r[0] && r[1] && r[2] === 53 && r[3] === 82, r.join(','));
 }},
 {name:'v14-radar-floor', fn: () => withApp({}, async p => {
   await finish(p);
   const r = await p.evaluate(() => {
     const cs = [...document.querySelectorAll('.radar circle')];
     return {d: cs.map(c => Math.hypot(+c.getAttribute('cx') - 110, +c.getAttribute('cy') - 98) / 72), v: current.g.map(x => x.v), hollow: cs.map(c => c.classList.contains('na')), title: document.querySelector('.radar title').textContent};
   });
   assert(r.d.length === 6, 'six points');
   r.d.forEach((d, i) => { const want = r.v[i] === null ? .12 : (12 + .88 * r.v[i]) / 100; assert(Math.abs(d - want) < .01, 'axis '+i+' '+d+' vs '+want); });
   r.v.forEach((v, i) => assert(r.hollow[i] === (v === null), 'hollow '+i));
   r.v.forEach(v => { if (v !== null) assert(r.title.includes(' '+v+'점'), 'title keeps real number '+v); });
 })},
 {name:'v14-start-polish', fn: async () => {
   for (const width of [390, 1280]) await withApp({width}, async p => {
     const t = await p.$eval('#ttl', e => [e.innerHTML.includes('<br'), e.getBoundingClientRect().height, parseFloat(getComputedStyle(e).lineHeight)]);
     assert(!t[0] && t[1] < t[2] * 1.5, 'one line '+width+' '+t);
     const g = await p.$$eval('.glint', (gs) => { const h = gs[0].parentElement.getBoundingClientRect(); return gs.map(e => { const r = e.getBoundingClientRect(); return [(r.left - h.left) / h.width * 100, (r.right - h.left) / h.width * 100, (r.top - h.top) / h.height * 100]; }); });
     assert(g.length === 5, 'five glints');
     g.forEach(([l, r, t]) => assert(t >= 66 && (r <= 22 || l >= 84), 'glint on the sea '+width+' '+[l, r, t].map(Math.round)));
   });
 }},
 {name:'v14-company-box', fn: async () => {
   const ctx = await ctxOf(); const ip = await ctx.newPage(); await ip.goto(INFO); await ip.waitForTimeout(300);
   for (const width of [390, 1280]) {
     const p = await ctx.newPage(); await p.setViewportSize({width, height: 900}); await p.goto(APP); await p.waitForTimeout(200);
     for (const n of [0, 1, 2]){
       if (n) { await p.click('#again'); await p.waitForTimeout(150); }
       await finish(p, n);
       const id = await p.evaluate(() => current.t.id);
       const want = await ip.evaluate(id => sortedFor(id).slice(0, 6).map(c => c.n), id);
       const got = await p.$$eval('#co-box li', l => l.map(x => x.dataset.n));
       assert(JSON.stringify(got) === JSON.stringify(want), id+' order '+got+' vs '+want);
       assert((await p.textContent('#co-box h2')).includes(await ip.evaluate(id => companiesOf(id).length+'곳', id)), 'count');
       assert(await p.$$eval('#app a[href^="/apps/ship_info/"]', l => l.length) === 1, 'one 선사록 link');
       assert(await p.$('#co-box a[href^="/apps/ship_info/#type-'+id+'"]'), 'link inside box');
       if (width < 1024) assert(await before(p, '.radar', '#co-box') && await before(p, '#co-box', '.acts'), 'mobile order');
     }
     await p.close();
   }
   await ctx.close();
 }},
 {name:'v14-company-missing', fn: () => withApp({block: '**/data/companies.js'}, async (p, errors) => {
   await finish(p);
   assert(!(await p.$('#co-box')), 'no box'); assert(await p.$('#res-h'), 'result still renders');
   assert(errors.length === 0, errors.join('|'));
 })},
 {name:'v14-compare', fn: () => withApp({width: 390, height: 844}, async p => {
   await finish(p);
   assert(await p.$$eval('#cmp .cmp-card', l => l.length) === 9, 'nine cards');
   assert(await p.$$eval('#cmp .cmp-card[data-top]', l => l.length) === 1, 'one top');
   const cards = () => p.$$('#cmp .cmp-card');
   await (await cards())[0].click();
   const st = await p.evaluate(() => { const below = (k) => { const e = document.querySelector('#cmp-exp').getBoundingClientRect(), cs = [...document.querySelectorAll('#cmp .cmp-card')].map(c => c.getBoundingClientRect()), row = Math.floor(k / 3) * 3; return cs.slice(row, row + 3).every(c => e.top >= c.bottom - 1) && cs.slice(row + 3).every(c => c.top >= e.bottom - 1); }; const e = document.querySelector('#cmp-exp'), cs = [...document.querySelectorAll('#cmp .cmp-card')]; return [cs[0].getAttribute('aria-expanded'), e && below(0), e && e.textContent, cs[0].dataset.id]; });
   assert(st[0] === 'true' && st[1], 'opens after row end '+st);
   const ok = await p.evaluate(([txt, id]) => { const t = TYPE_BY_ID[id]; return [...t.pros, ...t.cons].some(s => txt.includes(s)); }, [st[2], st[3]]);
   assert(ok, 'sentences from 선사록 data');
   await (await cards())[7].click();
   assert(await p.$$eval('#cmp-exp', l => l.length) === 1, 'only one open');
   assert(await p.evaluate(() => { const below = (k) => { const e = document.querySelector('#cmp-exp').getBoundingClientRect(), cs = [...document.querySelectorAll('#cmp .cmp-card')].map(c => c.getBoundingClientRect()), row = Math.floor(k / 3) * 3; return cs.slice(row, row + 3).every(c => e.top >= c.bottom - 1) && cs.slice(row + 3).every(c => c.top >= e.bottom - 1); }; return below(7); }), 'row 3 (visually under the row)');
   await (await cards())[7].click();
   assert(!(await p.$('#cmp-exp')), 'closes');
   assert(await before(p, '#again', '#cmp'), 'mobile: after 다시 하기');
 })},
 {name:'v14-history', fn: () => withApp({}, async (p, errors, ctx) => {
   await finish(p);
   assert(!(await p.$('#hist')), 'hidden with one record');
   const first = await p.evaluate(() => location.hash.slice(3));
   await p.evaluate(r => localStorage.setItem('shiptest-mine-v1', JSON.stringify([r])), first); /* 예전 형식(문자열) */
   await p.click('#again'); await p.waitForTimeout(150); await finish(p, 2);
   assert(await p.$$eval('#hist li', l => l.length) === 2, 'two records');
   assert(await p.$$eval('#hist [aria-current="true"]', l => l.length) === 1, 'current marked');
   const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('shiptest-mine-v1')));
   assert(typeof saved[0] === 'object' && saved[0].t > 0, 'new format');
   await p.click('#hist li:not([aria-current]) a'); await p.waitForTimeout(300);
   assert(await p.evaluate(() => location.hash.slice(3)) === first, 'opens old');
   assert(errors.length === 0, errors.join('|'));
   /* 친구 링크: 기록 칸 없고, 저장도 안 늘어난다 */
   const f = await (await ctxOf()).newPage(); await f.goto(APP+'#r='+first); await f.waitForTimeout(300);
   assert(!(await f.$('#hist')) && await f.$('#cmp') && await f.$('#co-box'), 'friend view');
   assert(await f.evaluate(() => localStorage.getItem('shiptest-mine-v1')) === null, 'not recorded');
   await f.context().close();
 })},
 {name:'v14-keys', fn: () => withApp({}, async p => {
   await p.click('#go'); await answer(p, 2);
   assert(await prog(p) === '3/18', 'at 3');
   await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250); assert(await prog(p) === '2/18', 'left');
   await p.keyboard.press('Backspace'); await p.waitForTimeout(250); assert(await prog(p) === '1/18', 'backspace');
   await answer(p, 1); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
   assert(await p.isVisible('#stay'), 'esc asks to quit');
   await p.click('#stay');
   for (let i = 0; i < 5; i++) await p.click('#ver-top');
   await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
   assert(await prog(p) === '2/18', 'ignored while egg open');
 })},
 {name:'v14-picked', fn: () => withApp({}, async p => {
   await p.click('#go'); await answer(p, 4);
   const li = await p.$$eval('#picked li', l => l.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
   assert(li.length === 4 && /^No\.01 /.test(li[0]) && /^No\.04 /.test(li[3]), li.join('|'));
   assert((await p.textContent('#side')).includes('지금까지 고른 답') && !(await p.textContent('#side')).includes('항해 기록'), 'plain label');
   assert(await p.isVisible('.keyhint'), 'key hint on desktop');
   await p.click('#picked li >> nth=3'); await p.waitForTimeout(250);
   assert(await prog(p) === '4/18' && !(await p.$('#jump-yes')), 'last one: no confirm');
   await p.click('#picked li >> nth=0'); await p.waitForTimeout(100);
   assert((await p.textContent('.nav')).includes('No.01 문항으로 돌아갈까요? 그 문항부터 고른 3개 답이 지워져요.'), await p.textContent('.nav'));
   await p.keyboard.press('Escape'); await p.waitForTimeout(100);
   assert(await prog(p) === '4/18' && !(await p.$('#jump-yes')), 'esc cancels');
   await p.click('#picked li >> nth=1'); await p.click('#jump-yes'); await p.waitForTimeout(250);
   assert(await prog(p) === '2/18', 'jumped');
 })},
 {name:'v14-side-mobile', fn: () => withApp({width: 390, height: 844, mobile: true}, async p => {
   await p.click('#go'); await answer(p, 2);
   assert(!(await p.isVisible('#side')), 'side hidden on phone');
 })},
 {name:'v14-pc-layout', fn: async () => {
   for (const dark of [false, true]) await withApp({width: 1440, dark}, async p => {
     const h = await box(p, '.hero'), t = await box(p, '#ttl');
     assert(h.r <= t.l, 'start side by side');
     assert(await p.$$eval('#fleet li', l => l.filter(x => x.getBoundingClientRect().width > 0).length) === 9, 'fleet');
     await p.click('#go'); await answer(p, 2);
     assert((await box(p, '.log')).r <= (await box(p, '#side')).l, 'question side by side');
     await answer(p, 16); await p.waitForTimeout(1500);
     const tk = await box(p, '#ticket'), pr = await box(p, '#pros-box'), rd = await box(p, '#radar-box'), ac = await box(p, '.acts');
     assert(tk.r <= pr.l && rd.r <= pr.l && ac.r <= pr.l, 'left column');
     assert(Math.abs(tk.t - pr.t) <= 4, 'tops line up '+tk.t+' '+pr.t);
     assert((await box(p, '#co-box')).l >= pr.l - 1, 'company box on the right');
   });
   for (const width of [390, 1024, 1440]) await withApp({width}, async p => {
     const ov = async w => assert(await p.evaluate(() => document.documentElement.scrollWidth) <= width, width+' '+w+' overflow');
     await ov('start'); if (width < 1024) assert(!(await p.isVisible('#fleet')), 'no fleet on phone');
     await p.click('#go'); await ov('step'); await answer(p, 18); await p.waitForTimeout(1500); await ov('result');
   });
 }},
 {name:'v14-reveal', fn: async () => {
   await withApp({}, async p => {
     await p.evaluate(() => { window.__n = 0; const o = renderResult; renderResult = function(...a){ window.__n++; return o.apply(this, a); }; });
     await p.click('#go'); await answer(p, 17);
     await p.click('.opt >> nth=0'); await p.click('.opt >> nth=1').catch(() => {}); await p.click('.opt >> nth=2').catch(() => {});
     await p.waitForTimeout(450);
     assert(await p.$('#ship.arrive') || await p.$('#res-h'), 'ship sails to port');
     await p.waitForTimeout(1000);
     assert(await p.$('#ticket.stamp'), 'stamp on reveal');
     assert(await p.evaluate(() => window.__n) === 1, 'rendered once');
     const code = await p.evaluate(() => location.hash);
     await p.reload(); await p.waitForTimeout(300);
     assert(!(await p.$('#ticket.stamp')), 'no stamp on reload '+code);
   });
   await withApp({reduce: true}, async p => {
     await p.click('#go'); await answer(p, 17); await p.click('.opt >> nth=0'); await p.waitForTimeout(150);
     assert(await p.$('#res-h') && !(await p.$('#ticket.stamp')), 'reduced motion: straight to result');
   });
 }},
 {name:'v14-reveal-race', fn: async () => {
   for (const act of ['ArrowLeft', 'Backspace', 'Escape', 'jump', 'browser-back']) await withApp({}, async (p, errors) => {
     await p.click('#go'); await answer(p, 17); await p.click('.opt >> nth=0'); await p.waitForTimeout(400);
     if (act === 'jump') await p.click('#picked li >> nth=3').catch(() => {});
     else if (act === 'browser-back') await p.goBack();
     else await p.keyboard.press(act);
     await p.waitForTimeout(1400);
     const h = await p.evaluate(() => location.hash);
     const ok = /^#r=d[0-9a-z]{36}$/.test(h) || /^#q=\d+$/.test(h);
     assert(ok && !h.includes('NaN'), act+' hash '+h);
     const mine = await p.evaluate(() => localStorage.getItem('shiptest-mine-v1') || '');
     assert(!mine.includes('NaN'), act+' garbage saved');
     assert(errors.length === 0, act+' '+errors.join('|'));
   });
 }},
 {name:'v14-quit-race', fn: () => withApp({}, async (p, errors) => {
   await p.click('#go'); await answer(p, 2);
   await p.click('.opt >> nth=0'); await p.click('#quit').catch(() => {}); await p.click('#quit-yes').catch(() => {});
   await p.waitForTimeout(500);
   if (await p.$('#go')){ await p.click('#go'); await p.waitForTimeout(100); }
   const before = await prog(p); await p.click('.opt >> nth=1'); await p.waitForTimeout(400);
   assert(await prog(p) !== before, 'still answering after quit race: '+before);
   assert(errors.length === 0, errors.join('|'));
 })},
];
