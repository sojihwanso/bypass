import { getBrowser, BASE, assert, contrast } from '../lib.mjs';
/* 선종 테스트 별도 앱 /apps/ship_test/ (v1.0.0) */
const APP = new URL('/apps/ship_test/', BASE).href;
async function withApp(opts, fn){
  const b = await getBrowser();
  const ctx = await b.newContext({viewport:{width: opts.width || 1280, height: opts.height || 900}, colorScheme: opts.dark ? 'dark' : 'light', acceptDownloads: true});
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(APP + (opts.hash || '')); await page.waitForTimeout(200);
  try { return await fn(page, errors); } finally { await ctx.close(); }
}
const answerAll = async (p, n = 0) => { for (let i = 0; i < 12; i++){ await p.click('.opt >> nth='+n); await p.waitForTimeout(230); } await p.waitForTimeout(150); };
const BANNED = ['LNG','LPG','원유','VLCC','컨테이너','자동차','전기차','벌크','케미컬','시멘트','연안선','중량물','특수선','HMM','쇄빙','해상풍력','홀드 클리닝','탱커','가스선','IGF','DP','SIRE','암모니아'];

export default [
 {name:'st-data', fn: () => withApp({}, async (p, errors) => {
   const r = await p.evaluate(BANNED => {
     const out = []; let scenes = 0;
     if (SHIP_QUIZ.length !== 15) out.push('axes '+SHIP_QUIZ.length);
     if (SHIP_QUIZ[SHIP_QUIZ.length - 1].k !== 'career') out.push('career not last');
     SHIP_GROUPS.forEach((g, gi) => { if (!SHIP_QUIZ.some(a => a.g === gi && a.k !== 'career')) out.push('empty group '+g); });
     SHIP_QUIZ.forEach(ax => ax.qs.forEach((q, qi) => {
       scenes++;
       if (q.o.length !== 4) out.push(ax.k+qi+' opts');
       const txt = [q.q, q.h || '', ...q.o.map(o => o.t)].join(' ');
       BANNED.forEach(w => { if (txt.includes(w)) out.push('giveaway '+ax.k+qi+' '+w); });
       q.o.forEach((o, oi) => {
         Object.keys(o.w).forEach(id => { if (!TYPE_BY_ID[id]) out.push('w '+id); });
         Object.entries(o.ev).forEach(([id, v]) => {
           const t = TYPE_BY_ID[id]; if (!t){ out.push('ev '+id); return; }
           if (!o.w[id]) out.push('ev without w '+ax.k+qi+oi+' '+id);
           [].concat(v).forEach(x => { const arr = x[0] === 'p' ? t.pros : x[0] === 'c' ? t.cons : null; if (!arr || !arr[+x.slice(1)]) out.push('ref '+id+' '+x); });
         });
       });
     }));
     if (scenes !== 40) out.push('scenes '+scenes);
     return out;
   }, BANNED);
   assert(r.length === 0, r.join(', '));
   assert(errors.length === 0, errors.join(' | '));
 })},
 {name:'st-draw', fn: () => withApp({}, async p => {
   const bad = await p.evaluate(() => {
     const out = [];
     for (let n = 0; n < 300; n++){
       const d = drawAxes(), axes = d.map(x => x.ai);
       if (d.length !== 12) out.push('len'); if (new Set(axes).size !== 12) out.push('dup');
       if (axes[11] !== CAREER) out.push('career');
       SHIP_GROUPS.forEach((g, gi) => { if (!axes.some(a => SHIP_QUIZ[a].g === gi)) out.push('group '+g); });
       const picks = d.map(x => ({...x, o: Math.floor(Math.random() * 4)}));
       const back = decode(encode(picks));
       if (!back || back.some((b, i) => b.ai !== picks[i].ai || b.qi !== picks[i].qi || b.o !== picks[i].o)) out.push('code');
     }
     return [...new Set(out)];
   });
   assert(bad.length === 0, bad.join(','));
 })},
 {name:'st-balance', fn: () => withApp({}, async p => {
   const c = await p.evaluate(() => {
     const cnt = {};
     for (let n = 0; n < 20000; n++){ const picks = drawAxes().map(x => ({...x, o: Math.floor(Math.random() * 4)})); const id = score(picks)[0].id; cnt[id] = (cnt[id] || 0) + 1; }
     return cnt;
   });
   ['lng','lpg','crude','container','pctc','bulk','product','cement','heavy'].forEach(id => assert(c[id] > 600 && c[id] < 5000, 'share '+id+' '+JSON.stringify(c)));
 })},
 {name:'st-persona', fn: () => withApp({}, async p => {
   const miss = await p.evaluate(() => {
     const out = [];
     TYPES.forEach(t => { for (let n = 0; n < 40; n++){
       const picks = drawAxes().map(x => { const q = SHIP_QUIZ[x.ai].qs[x.qi]; let o = 0; q.o.forEach((op, i) => { if ((op.w[t.id] || 0) > (q.o[o].w[t.id] || 0)) o = i; }); return {...x, o}; });
       const s = score(picks); if (s[0].id !== t.id) out.push(t.id+'→'+s[0].id);
     } });
     return out;
   });
   assert(miss.length <= 6, 'persona misses '+miss.length+' '+miss.slice(0, 12).join(','));
 })},
 {name:'st-evidence', fn: () => withApp({}, async p => {
   const bad = await p.evaluate(() => {
     const out = [];
     for (let n = 0; n < 200; n++){
       const picks = drawAxes().map(x => ({...x, o: Math.floor(Math.random() * 4)})), id = score(picks)[0].id, t = TYPE_BY_ID[id], e = evidence(picks, id);
       if (e.cons.length !== 2 || !e.cons.every(x => t.cons.includes(x))) out.push('cons');
       if (e.pros.length < 1 || e.pros.length > 3 || !e.pros.every(x => t.pros.includes(x))) out.push('pros');
       const g = groupFit(picks, id); if (g.length !== 6 || g.some(v => v < 0 || v > 100)) out.push('group');
     }
     return [...new Set(out)];
   });
   assert(bad.length === 0, bad.join(','));
 })},
 {name:'st-flow', fn: () => withApp({}, async (p, errors) => {
   assert((await p.textContent('#go')).trim() === '시작하기', 'start label');
   assert(!(await p.textContent('#app')).includes('해양대 2학년'), 'removed kicker');
   await p.click('#go');
   for (let i = 1; i <= 12; i++){
     assert((await p.textContent('#prog')).replace(/\s/g, '') === i+'/12', 'prog '+i+' '+await p.textContent('#prog'));
     await p.click('.opt >> nth='+(i % 4)); await p.waitForTimeout(230);
   }
   await p.waitForTimeout(150);
   assert(/^#r=[0-9a-z]{24}$/.test(await p.evaluate(() => location.hash)), 'hash');
   const t = await p.textContent('#ticket');
   assert(t.includes('BOARDING PERMIT') && !t.includes('승선권') && t.includes('궁합'), t.slice(0, 80));
   assert(await p.$('#ticket svg.radar polygon'), 'radar');
   assert(await p.$$eval('.fit li', l => l.length) === 8, 'bars for the other 8');
   assert(await p.evaluate(() => document.activeElement && document.activeElement.id) === 'res-h', 'focus');
   const name = await p.textContent('#res-h');
   await p.click('#again'); await p.waitForTimeout(150);
   assert((await p.textContent('#last')).includes(name), 'last result');
   const bg = await p.$eval('#last', e => getComputedStyle(e).backgroundColor); assert(bg !== 'rgba(0, 0, 0, 0)', 'last is a button');
   assert(errors.length === 0, errors.join(' | '));
 })},
 {name:'st-bad-code', fn: () => withApp({hash:'#r=zzzz'}, async p => {
   assert(await p.isVisible('#go'), 'start on bad code');
   await p.evaluate(() => location.hash = '#r='+'00'.repeat(12)); await p.waitForTimeout(150);
   assert(await p.isVisible('#go'), 'start on duplicate axes');
 })},
 {name:'st-back-quit', fn: () => withApp({}, async p => {
   await p.click('#go'); await p.click('.opt >> nth=0'); await p.waitForTimeout(230); await p.click('.opt >> nth=0'); await p.waitForTimeout(230);
   await p.click('#back'); assert((await p.textContent('#prog')).replace(/\s/g, '') === '2/12', 'back');
   await p.click('#quit'); assert(await p.isVisible('#go'), 'quit');
 })},
 {name:'st-keys', fn: () => withApp({}, async p => {
   await p.click('#go');
   await p.keyboard.down('2'); await p.keyboard.down('2'); await p.keyboard.down('2'); await p.keyboard.up('2'); await p.waitForTimeout(260);
   assert((await p.textContent('#prog')).replace(/\s/g, '') === '2/12', await p.textContent('#prog'));
 })},
 {name:'st-mobile', fn: () => withApp({width:390, height:844}, async p => {
   const ov = async w => assert(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, w+' overflow');
   await ov('start'); await p.click('#go'); await ov('step');
   const hs = await p.$$eval('.opt', bs => bs.map(b => b.getBoundingClientRect().height));
   assert(hs.every(h => h >= 44), 'tap '+hs);
   await answerAll(p); await ov('result');
   const box = await p.$eval('.radar', e => { const b = e.getBoundingClientRect(); return b.right; });
   assert(box <= 390, 'radar inside');
 })},
 {name:'st-contrast', fn: async () => {
   for (const dark of [false, true]) await withApp({dark}, async p => {
     const pair = async (sel, bgSel) => p.evaluate(([s, b]) => [getComputedStyle(document.querySelector(s)).color, getComputedStyle(document.querySelector(b || s)).backgroundColor], [sel, bgSel]);
     const [gf, gb] = await pair('#go'); assert(contrast(gf, gb) >= 3, 'go '+dark+' '+gf+' '+gb);
     await p.click('#go');
     const [of, ob] = await pair('.opt'); assert(contrast(of, ob) >= 4.5, 'opt '+dark);
     await answerAll(p);
     const [cf, cb] = await pair('.cons li', '.ticket'); assert(contrast(cf, cb) >= 4.5, 'cons '+dark+' '+cf+' '+cb);
     const [pf, pb] = await pair('.pct'); assert(contrast(pf, pb) >= 4.5, 'pct '+dark+' '+pf+' '+pb);
   });
 }},
 {name:'st-version-egg', fn: () => withApp({}, async p => {
   const r = await p.evaluate(() => [VERSION, PATCH_NOTES[0].v, document.querySelector('#ver-top').textContent, document.querySelector('#ver-foot').textContent, document.querySelector('.home-logo').href, !!document.querySelector('link[rel=icon]')]);
   assert(r[0] === '1.1.1' && r[1] === '1.1.1' && r[2].includes('1.1.1') && r[3].includes('1.1.1') && r[4].startsWith('https://teambypass.vercel.app') && r[5], r.join(','));
   for (let i = 0; i < 5; i++) await p.click('#ver-top');
   await p.click('.egg-pn'); assert((await p.textContent('.pn-b')).includes('v1.1.1'), 'patch notes');
 })},
 {name:'st-theme-toggle', fn: () => withApp({}, async p => {
   const th = () => p.evaluate(() => document.documentElement.getAttribute('data-theme'));
   assert(await th() === 'light' && (await p.textContent('#theme-btn')).trim() === '다크모드', 'start light');
   const bg0 = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
   await p.click('#theme-btn');
   assert(await th() === 'dark' && (await p.textContent('#theme-btn')).trim() === '라이트모드', 'to dark');
   assert(await p.evaluate(() => getComputedStyle(document.body).backgroundColor) !== bg0, 'bg changes');
   await p.reload(); await p.waitForTimeout(150);
   assert(await th() === 'dark', 'remembered');
   await p.click('#theme-btn'); await p.reload(); await p.waitForTimeout(150);
   assert(await th() === 'light', 'back to light remembered');
 })},
 {name:'st-theme-default-dark', fn: () => withApp({dark: true}, async p => {
   assert(await p.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'dark', 'follows device when unset');
 })},
 {name:'st-payslip-wording', fn: () => withApp({}, async p => {
   const t = await p.evaluate(() => { const q = SHIP_QUIZ.find(a => a.k === 'pay').qs.find(q => q.q.includes('명세서')); return [q.q, ...q.o.map(o => o.t)].join(' '); });
   assert(!/근무지|휴가|상륙|교대/.test(t), t);
 })},
 {name:'st-wording', fn: () => withApp({}, async p => {
   const all = await p.evaluate(() => SHIP_QUIZ.flatMap(a => a.qs.flatMap(q => [q.q, q.h || '', ...q.o.map(o => o.t)])).join(' '));
   ['브리지', '배멀미', '조선은', '석유회사', '집밥', '선대'].forEach(w => assert(!all.includes(w), w));
   assert(all.includes('뱃멀미') && all.includes('선교에서'), 'fixed words');
 })},
 {name:'st-again-button', fn: () => withApp({}, async p => {
   await p.click('#go'); await answerAll(p);
   const r = await p.$eval('#again', e => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, e.getBoundingClientRect().height]; });
   assert(r[0] !== 'rgba(0, 0, 0, 0)' && r[2] >= 44, r.join(','));
   assert(contrast(r[1], r[0]) >= 4.5, 'again contrast');
 })},
 {name:'st-images', fn: () => withApp({}, async p => {
   const bad = await p.evaluate(async () => {
     const srcs = ['assets/hero.webp', 'assets/egg.webp', ...TYPES.map(t => 'assets/m-'+t.id+'.webp')], out = [];
     for (const s of srcs){ const i = new Image(); i.src = s; try{ await i.decode(); if (!i.naturalWidth) out.push(s); }catch(e){ out.push(s); } }
     return out;
   });
   assert(bad.length === 0, bad.join(','));
 })},
 {name:'st-save', fn: () => withApp({}, async p => {
   await p.click('#go'); await answerAll(p);
   const dl = p.waitForEvent('download', {timeout: 8000});
   await p.click('#save');
   const d = await dl; assert(/\.png$/.test(d.suggestedFilename()), d.suggestedFilename());
 })},
];
