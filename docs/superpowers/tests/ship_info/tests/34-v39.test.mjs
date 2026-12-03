import { withPage, assert, contrast } from '../lib.mjs';
const Z = '0'.repeat(15);

export default [
 {name:'quiz-data-refs', fn: () => withPage({}, async (p, errors) => {
   const bad = await p.evaluate(() => {
     const out = [];
     if (QUIZ.length !== 15) out.push('axes '+QUIZ.length);
     QUIZ.forEach((ax, ai) => {
       if (ax.qs.length !== 2) out.push(ax.k+' qs '+ax.qs.length);
       ax.qs.forEach((q, qi) => {
         if (q.o.length !== 4) out.push(ax.k+qi+' opts '+q.o.length);
         q.o.forEach((o, oi) => {
           Object.keys(o.w).forEach(id => { if (!TYPE_BY_ID[id]) out.push('w '+id); });
           Object.entries(o.ev).forEach(([id, v]) => {
             const t = TYPE_BY_ID[id]; if (!t){ out.push('ev '+id); return; }
             if (!o.w[id]) out.push('ev without w '+ax.k+qi+oi+' '+id);
             [].concat(v).forEach(r => {
               const arr = r[0] === 'p' ? t.pros : r[0] === 'c' ? t.cons : null;
               if (!arr || !arr[+r.slice(1)]) out.push('ref '+id+' '+r);
             });
           });
         });
       });
     });
     return out;
   });
   assert(bad.length === 0, bad.join(', '));
   assert(errors.length === 0, errors.join(' | '));
 })},
 {name:'quiz-score-basic', fn: () => withPage({}, async p => {
   const r = await p.evaluate(Z => ({
     ok: quizValid(Z), short: quizValid(Z.slice(1)), z: quizValid(Z.slice(1)+'z'), eight: quizValid('8'+Z.slice(1)),
     old9: quizValid('000000000'), nul: quizScore('zz'), s: quizScore(Z)
   }), Z);
   assert(r.ok && !r.short && !r.z && !r.eight && !r.old9, 'valid');
   assert(r.nul === null, 'null');
   assert(r.s.length === 9, 'len '+r.s.length);
   for (let i = 0; i < r.s.length; i++){
     assert(r.s[i].pct >= 0 && r.s[i].pct <= 100, 'range');
     if (i) assert(r.s[i-1].pct >= r.s[i].pct, 'order');
   }
 })},
 {name:'quiz-balance', fn: () => withPage({}, async p => {
   const c = await p.evaluate(() => {
     const cnt = {}; let seed = 7;
     const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
     for (let n = 0; n < 20000; n++){
       let a = ''; for (let i = 0; i < QUIZ.length; i++) a += Math.floor(rnd() * 8);
       const id = quizScore(a)[0].id; cnt[id] = (cnt[id] || 0) + 1;
     }
     return cnt;
   });
   const ids = ['lng','lpg','crude','container','pctc','bulk','product','cement','heavy'];
   ids.forEach(id => assert(c[id] > 0, 'never top: '+id+' '+JSON.stringify(c)));
   ids.forEach(id => assert(c[id] < 8000, 'too often: '+id+' '+JSON.stringify(c)));
 })},
 {name:'quiz-evidence', fn: () => withPage({}, async p => {
   const r = await p.evaluate(Z => {
     const id = quizScore(Z)[0].id, t = TYPE_BY_ID[id];
     const e = quizEvidence(Z, id);
     return { e, okP: e.pros.every(x => t.pros.includes(x)), okC: e.cons.every(x => t.cons.includes(x)) };
   }, Z);
   assert(r.e.cons.length === 2, 'cons '+r.e.cons.length);
   assert(r.e.pros.length >= 1 && r.e.pros.length <= 3, 'pros '+r.e.pros.length);
   assert(r.e.picks.length >= 1 && r.e.picks.length <= 3, 'picks');
   assert(r.okP && r.okC, 'sentences not from TYPES');
 })},
 {name:'quiz-home-cta', fn: () => withPage({}, async (p, errors) => {
   assert(!(await p.$('.types #quiz-cta')), 'cta must not sit inside the 선종 card');
   const t = await p.$eval('.home-main #quiz-card', e => e.textContent);
   assert(t.includes('나에게 어울리는 선종 찾기') && t.includes('15문항'), t);
   const [bg, fbg] = await p.evaluate(() => [getComputedStyle(document.querySelector('#quiz-card')).backgroundColor, getComputedStyle(document.querySelector('.fav')).backgroundColor]);
   assert(bg !== fbg, 'quiz card should look different from 즐겨찾기 '+bg);
   const [bf, bb] = await p.$eval('#quiz-cta', e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor]; });
   assert(contrast(bf, bb) >= 4.5, 'cta contrast '+bf+' '+bb);
   assert(await p.$eval('#quiz-cta', e => e.getAttribute('href')) === '#quiz', 'href');
 })},
 {name:'quiz-flow', fn: () => withPage({hash:'#quiz'}, async (p, errors) => {
   await p.click('#qz-start');
   for (let i = 1; i <= 15; i++){
     assert((await p.textContent('#qz-prog')).includes(i+' / 15'), 'prog '+i);
     await p.click('.qz-o >> nth=0');
   }
   await p.waitForTimeout(150);
   const h = await p.evaluate(() => location.hash);
   assert(/^#quiz\?a=[0-7]{15}$/.test(h), h);
   const exp = await p.evaluate(h => TYPE_BY_ID[quizScore(h.slice(8))[0].id].name, h);
   assert((await p.textContent('.qz-top h2')).includes(exp), 'top');
   assert((await p.$$('.qz-cons li')).length >= 2, 'cons');
   assert(await p.$('.qz-note'), 'note');
   assert((await p.$eval('a.qz-go', e => e.getAttribute('href'))).startsWith('#type-'), 'go');
   assert(errors.length === 0, errors.join(' | '));
 })},
 {name:'quiz-share', fn: () => withPage({hash:'#quiz?a='+Z}, async p => {
   const exp = await p.evaluate(z => TYPE_BY_ID[quizScore(z)[0].id].name, Z);
   assert((await p.textContent('.qz-top h2')).includes(exp), 'share');
   assert((await p.$$('.qz-more a[href^="#type-"]')).length === 2, 'more');
 })},
 {name:'quiz-bad-code', fn: () => withPage({hash:'#quiz?a=zz'}, async (p, errors) => {
   assert(await p.isVisible('#qz-start'), 'start');
   assert(errors.length === 0, errors.join(' | '));
 })},
 {name:'quiz-back', fn: () => withPage({hash:'#quiz'}, async p => {
   await p.click('#qz-start'); await p.click('.qz-o >> nth=1');
   assert((await p.textContent('#qz-prog')).includes('2 / 15'), 'at 2');
   await p.click('#qz-back');
   assert((await p.textContent('#qz-prog')).includes('1 / 15'), 'back');
 })},
 {name:'quiz-keys', fn: () => withPage({hash:'#quiz'}, async p => {
   await p.click('#qz-start'); await p.keyboard.press('2');
   assert((await p.textContent('#qz-prog')).includes('2 / 15'), 'key');
 })},
 {name:'quiz-last-result', fn: () => withPage({hash:'#quiz?a='+Z}, async p => {
   await p.evaluate(() => location.hash = '#home'); await p.waitForTimeout(200);
   assert(!(await p.textContent('#quiz-card')).includes('지난 결과'), 'shared link must not count as mine');
   await p.evaluate(() => location.hash = '#quiz'); await p.waitForTimeout(150);
   await p.click('#qz-start');
   for (let i = 0; i < 15; i++) await p.click('.qz-o >> nth=0');
   await p.waitForTimeout(150);
   const name = await p.textContent('.qz-top h2');
   await p.evaluate(() => location.hash = '#home'); await p.waitForTimeout(200);
   const t = await p.textContent('#quiz-card');
   assert(t.includes('지난 결과: '+name), t);
 })},
 {name:'quiz-mobile', fn: () => withPage({width:390, height:844, hash:'#quiz'}, async p => {
   await p.click('#qz-start');
   assert(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'step overflow');
   const hs = await p.$$eval('.qz-o', bs => bs.map(b => b.getBoundingClientRect().height));
   assert(hs.every(h => h >= 40), 'tap '+hs);
   await p.evaluate(() => location.hash = '#quiz?a=432104321047'); await p.waitForTimeout(200);
   assert(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'result overflow');
 })},
 {name:'quiz-dark-contrast', fn: () => withPage({theme:'dark', hash:'#quiz'}, async p => {
   await p.click('#qz-start');
   const [fg, bg] = await p.$eval('.qz-o', e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor]; });
   assert(contrast(fg, bg) >= 4.5, 'opt '+fg+' '+bg);
   await p.evaluate(() => location.hash = '#quiz?a='+'0'.repeat(15)); await p.waitForTimeout(200);
   const [f2, b2] = await p.evaluate(() => [getComputedStyle(document.querySelector('.qz-cons li')).color, getComputedStyle(document.querySelector('.qz-res')).backgroundColor]);
   assert(contrast(f2, b2) >= 4.5, 'cons '+f2+' '+b2);
   const [f3, b3] = await p.$eval('.qz-go', e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor]; });
   assert(contrast(f3, b3) >= 4.5, 'go '+f3+' '+b3);
 })},
 {name:'quiz-version', fn: () => withPage({}, async p => {
   const r = await p.evaluate(() => [VERSION, PATCH_NOTES[0].v]);
   assert(r[0] === '3.11.0' && r[1] === '3.11.0', r.join(','));
 })},
 {name:'quiz-result-focus', fn: () => withPage({hash:'#quiz'}, async p => {
   await p.click('#qz-start');
   for (let i = 0; i < 15; i++) await p.keyboard.press('1');
   await p.waitForTimeout(200);
   assert(await p.evaluate(() => document.activeElement && document.activeElement.id) === 'qz-res-h', 'focus');
 })},
 {name:'quiz-leave-restarts', fn: () => withPage({hash:'#quiz'}, async p => {
   await p.click('#qz-start'); await p.click('.qz-o >> nth=0'); await p.click('.qz-o >> nth=0');
   await p.evaluate(() => location.hash = '#home'); await p.waitForTimeout(150);
   await p.evaluate(() => location.hash = '#quiz'); await p.waitForTimeout(150);
   assert(await p.isVisible('#qz-start'), 'should restart');
 })},
 {name:'quiz-key-repeat', fn: () => withPage({hash:'#quiz'}, async p => {
   await p.click('#qz-start');
   await p.keyboard.down('2'); await p.keyboard.down('2'); await p.keyboard.down('2'); await p.keyboard.up('2');
   assert((await p.textContent('#qz-prog')).includes('2 / 15'), await p.textContent('#qz-prog'));
 })},
 {name:'quiz-copy-grounded', fn: () => withPage({}, async p => {
   const txt = await p.evaluate(() => JSON.stringify(QUIZ));
   ['연안선 타면 돼', '급여는 보통', '검사가 적고', '탱커와 가스선은', '두 자리', '높은 배의 조선이 궁금', '담담하다', '어디로 갈지 나도 몰라', '연안선이었으면'].forEach(b => assert(!txt.includes(b), 'unsupported copy: '+b));
   const keys = await p.evaluate(() => QUIZ.map(a => a.k).join(','));
   assert(keys.endsWith(',career') && ['tech','weather','move'].every(k => keys.includes(k)), keys);
   const pctcFew = await p.evaluate(() => QUIZ.find(a => a.k === 'pace').qs[1].o.find(o => o.t.startsWith('한두 번')).w.pctc);
   assert(!pctcFew, 'pctc on few port calls');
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
