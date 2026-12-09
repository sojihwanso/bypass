import { withPage, assert } from '../lib.mjs';
/* v3.13.0 표 정렬 */
const num = s => s === '-' ? null : Number(s.replace(/[^\d.-]/g, ''));
const col = (p, sel, i) => p.$$eval(sel+' > tbody > tr:not(.wdet):not(.grp)', (trs, i) => trs.filter(tr => !tr.hidden).map(tr => tr.cells[i].textContent.trim()), i);
const isDesc = a => a.every((v, i) => i === 0 || a[i-1] >= v);
const isAsc = a => a.every((v, i) => i === 0 || a[i-1] <= v);
const ko = new Intl.Collator('ko', {numeric:true});
const koAsc = a => a.every((v, i) => i === 0 || ko.compare(a[i-1], v) <= 0);
export default [
 {name:'wage-sum-3-step', fn: () => withPage({hash:'#wage'}, async (p, errors) => {
   await p.waitForSelector('#wage-sum .th-btn');
   const orig = await col(p, '#wage-sum', 0);
   const btn = '#wage-sum thead th:nth-child(2) .th-btn';
   await p.click(btn);
   let v = (await col(p, '#wage-sum', 1)).map(num);
   assert(isDesc(v), 'desc '+v);
   assert(await p.$eval('#wage-sum thead th:nth-child(2)', th => th.getAttribute('aria-sort')) === 'descending', 'aria desc');
   await p.click(btn);
   v = (await col(p, '#wage-sum', 1)).map(num);
   assert(isAsc(v), 'asc '+v);
   await p.click(btn);
   assert(JSON.stringify(await col(p, '#wage-sum', 0)) === JSON.stringify(orig), 'back to original');
   assert(await p.$eval('#wage-sum thead th:nth-child(2)', th => !th.hasAttribute('aria-sort')), 'aria cleared');
   assert((await p.$$eval('#wage-sum tfoot tr', t => t.length)) === 1, 'tfoot kept');
   assert(errors.length === 0, errors.join('; '));
 })},
 {name:'wage-sum-sort-survives-rerender', fn: () => withPage({hash:'#wage'}, async p => {
   await p.waitForSelector('#wage-sum .th-btn');
   await p.click('#wage-sum thead th:nth-child(1) .th-btn');
   await p.click('#wage-main [data-wsort="master"]');
   await p.waitForTimeout(300);
   const names = await col(p, '#wage-sum', 0);
   assert(koAsc(names), JSON.stringify(names));
 })},
 {name:'sub-table-pins-totals', fn: () => withPage({hash:'#wage'}, async p => {
   await p.waitForSelector('#wage-main .wbtn');
   await p.click('#wage-main .wbtn');
   const sub = '#wage-main tr.wdet:not([hidden]) table.sub';
   await p.waitForSelector(sub+' .th-btn');
   await p.click(sub+' thead th:nth-child(3) .th-btn');
   const rows = await p.$$eval(sub+' tbody tr', trs => trs.map(tr => [tr.classList.contains('tot'), tr.cells[0].textContent.trim(), tr.cells[2].textContent.trim()]));
   assert(rows.slice(0, 3).every(r => r[0]) && rows.slice(3).every(r => !r[0]), JSON.stringify(rows.map(r => r[1])));
   assert(rows[0][1] === '합계', rows[0][1]);
   const v = rows.slice(3).map(r => num(r[2])).filter(x => x != null);
   assert(isDesc(v), 'desc '+v);
 })},
 {name:'type-wcards-detail-follows-row', fn: () => withPage({hash:'#type-product'}, async p => {
   await p.waitForSelector('#type-wage table.wcards .th-btn');
   await p.click('#type-wage table.wcards thead th:nth-child(1) .th-btn');
   await p.click('#type-wage table.wcards thead th:nth-child(1) .th-btn');
   const ok = await p.$$eval('#type-wage table.wcards > tbody > tr.wrow', trs => trs.every(tr => { const b = tr.querySelector('.wbtn'); return !b || tr.nextElementSibling && tr.nextElementSibling.id === b.getAttribute('aria-controls'); }));
   assert(ok, 'wdet detached');
   const names = await p.$$eval('#type-wage table.wcards > tbody > tr.wrow .wbtn', b => b.map(x => x.textContent.trim()));
   assert(names.every((v, i) => i === 0 || new Intl.Collator('ko', {numeric:true}).compare(names[i-1], v) >= 0), JSON.stringify(names));
 })},
 {name:'mobile-sort-bar-wcards', fn: () => withPage({hash:'#type-product', width:390, height:844}, async p => {
   await p.waitForSelector('#type-wage .sort-bar select');
   assert(await p.$eval('#type-wage .sort-bar', e => getComputedStyle(e).display !== 'none'), 'bar hidden on phone');
   await p.selectOption('#type-wage .sort-bar select', '1.r');
   const v = (await p.$$eval('#type-wage table.wcards > tbody > tr.wrow', trs => trs.map(tr => tr.cells[1].textContent.trim()))).map(num);
   assert(isAsc(v.filter(x => x != null)), 'asc '+v);
   await p.click('#type-wage table.wcards thead th:nth-child(2) .th-btn', {force:true}).catch(() => {});
 })},
 {name:'pc-sort-bar-hidden', fn: () => withPage({hash:'#type-product'}, async p => {
   await p.waitForSelector('#type-wage .sort-bar', {state:'attached'});
   assert(await p.$eval('#type-wage .sort-bar', e => getComputedStyle(e).display === 'none'), 'bar shown on PC');
 })},
];
