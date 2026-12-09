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
 {name:'reg-routes-3-step', fn: () => withPage({hash:'#type-container'}, async (p, errors) => {
   const orig = await p.$$eval('#reg-body tr.row', t => t.map(r => r.dataset.co));
   const rc = () => p.$$eval('#reg-body tr.row td.routes', t => t.map(td => td.querySelector('.none') ? null : td.textContent.split(',').length));
   await p.click('.th-sort[data-sort="routes"]');
   let v = await rc(); const nn = v.filter(x => x != null);
   assert(isDesc(nn) && v.indexOf(null) === -1 || v.slice(v.indexOf(null)).every(x => x == null), 'desc '+v);
   assert((await p.evaluate(() => location.hash)).includes('sort=routes') && !(await p.evaluate(() => location.hash)).includes('rev=1'), 'hash1');
   await p.click('.th-sort[data-sort="routes"]');
   v = await rc(); assert(isAsc(v.filter(x => x != null)), 'asc '+v);
   assert(v.slice(v.indexOf(null) < 0 ? v.length : v.indexOf(null)).every(x => x == null), 'nil last '+v);
   assert((await p.evaluate(() => location.hash)).includes('rev=1'), 'hash2');
   assert(await p.$eval('th[data-col="routes"]', th => th.getAttribute('aria-sort')) === 'ascending', 'aria');
   await p.click('.th-sort[data-sort="routes"]');
   assert(JSON.stringify(await p.$$eval('#reg-body tr.row', t => t.map(r => r.dataset.co))) === JSON.stringify(orig), 'original');
   assert(!(await p.evaluate(() => location.hash)).includes('sort='), 'hash3');
   assert(errors.length === 0, errors.join('; '));
 })},
 {name:'reg-name-rev-url', fn: () => withPage({hash:'#type-container?sort=name&rev=1'}, async p => {
   const names = await p.$$eval('#reg-body tr.row', t => t.map(r => r.dataset.co));
   assert(names.every((v, i) => i === 0 || ko.compare(names[i-1], v) >= 0), JSON.stringify(names));
   assert((await p.$eval('#sort-why', e => e.textContent)).includes('역순'), 'why');
 })},
 {name:'reg-rank-click-reverses', fn: () => withPage({hash:'#type-bulk'}, async p => {
   const orig = await p.$$eval('#reg-body tr.row', t => t.map(r => r.dataset.co));
   await p.click('.th-sort[data-sort="rank"]');
   assert(JSON.stringify(await p.$$eval('#reg-body tr.row', t => t.map(r => r.dataset.co))) === JSON.stringify([...orig].reverse()), 'reversed');
   await p.click('.th-sort[data-sort="rank"]');
   assert(JSON.stringify(await p.$$eval('#reg-body tr.row', t => t.map(r => r.dataset.co))) === JSON.stringify(orig), 'back');
 })},
 {name:'reg-mobile-bar', fn: () => withPage({hash:'#type-container', width:390, height:844}, async p => {
   await p.waitForSelector('#reg-sort-sel');
   await p.selectOption('#reg-sort-sel', 'name');
   const names = await p.$$eval('#reg-body tr.row', t => t.map(r => r.dataset.co));
   assert(koAsc(names), JSON.stringify(names));
   assert((await p.evaluate(() => location.hash)).includes('sort=name'), 'hash');
   await p.click('#sort-seg [data-sort="rank"]');
   assert(await p.$eval('#reg-sort-sel', s => s.value) === '', 'bar synced');
 })},
 {name:'wage-main-3-step', fn: () => withPage({hash:'#wage'}, async (p, errors) => {
   await p.waitForSelector('#wage-main [data-wsort="ce"]');
   const h = () => p.evaluate(() => location.hash);
   await p.click('#wage-main [data-wsort="ce"]'); await p.waitForTimeout(200);
   assert((await h()) === '#wage?biz=ocean&sort=ce', await h());
   await p.click('#wage-main [data-wsort="ce"]'); await p.waitForTimeout(200);
   assert((await h()) === '#wage?biz=ocean&sort=ce&rev=1', await h());
   const i = await p.$$eval('#wage-main thead th', ths => ths.findIndex(th => th.textContent.includes('기관장')));
   const v = (await p.$$eval('#wage-main > tbody > tr.wrow', (trs, i) => trs.map(tr => tr.cells[i].textContent.trim()), i)).map(num).filter(x => x != null);
   assert(isAsc(v), 'asc '+v);
   assert(await p.$eval('#wage-main th[aria-sort]', th => th.getAttribute('aria-sort')) === 'ascending', 'aria');
   await p.click('#wage-main [data-wsort="ce"]'); await p.waitForTimeout(200);
   assert((await h()) === '#wage?biz=ocean', await h());
   assert(errors.length === 0, errors.join('; '));
 })},
 {name:'wage-main-name-col', fn: () => withPage({hash:'#wage?biz=ocean&sort=name'}, async p => {
   await p.waitForSelector('#wage-main tbody tr.wrow');
   const names = await p.$$eval('#wage-main > tbody > tr.wrow', trs => trs.map(tr => (tr.querySelector('.wbtn') || tr.cells[0].firstChild).textContent.trim()));
   assert(koAsc(names), JSON.stringify(names));
 })},
 {name:'wage-main-mobile-bar', fn: () => withPage({hash:'#wage', width:390, height:844}, async p => {
   await p.waitForSelector('[data-wsort-sel]');
   await p.selectOption('[data-wsort-sel]', 'vessels.r'); await p.waitForTimeout(250);
   assert((await p.evaluate(() => location.hash)) === '#wage?biz=ocean&sort=vessels&rev=1', await p.evaluate(() => location.hash));
   assert(await p.$eval('[data-wsort-sel]', s => s.value) === 'vessels.r', 'kept');
 })},
 {name:'reg-list-sort', fn: () => withPage({hash:'#type-bulk?more=1'}, async (p, errors) => {
   await p.waitForSelector('#reg-list [data-rsort="name"]');
   assert(await p.$eval('#reg-list th[aria-sort]', th => th.textContent.trim()) === '이 선종', 'default aria');
   await p.click('#reg-list [data-rsort="name"]');
   let names = await p.$$eval('#reg-list tbody tr:not([hidden]) td:first-child', t => t.map(x => x.textContent.trim()));
   assert(koAsc(names), JSON.stringify(names));
   const more = await p.$('#reg-list [data-reg-more]');
   if (more){ await more.click(); names = await p.$$eval('#reg-list tbody tr:not([hidden]) td:first-child', t => t.map(x => x.textContent.trim())); assert(koAsc(names) && names.length > 20, 'after more'); }
   await p.click('#reg-list [data-rsort="n"]');
   const v = (await p.$$eval('#reg-list tbody tr td:nth-child(3)', t => t.map(x => x.textContent.trim()))).map(num);
   assert(isDesc(v), 'n desc '+v);
   await p.click('#reg-list [data-rsort="n"]');
   const v2 = (await p.$$eval('#reg-list tbody tr td:nth-child(3)', t => t.map(x => x.textContent.trim()))).map(num);
   assert(isAsc(v2), 'n asc');
   assert(errors.length === 0, errors.join('; '));
 })},
 {name:'co-ships-group-sort-filter', fn: () => withPage({hash:'#co-'+encodeURIComponent('포스에스엠')}, async (p, errors) => {
   await p.waitForSelector('#co-ships [data-ssort="gt"]', {timeout:8000});
   const vis = () => p.$$eval('#co-ships tbody tr:not(.grp):not([hidden])', t => t.length);
   assert(await vis() === 10, 'fold 10');
   await p.click('[data-coship-g="type"]');
   const groups = await p.$$eval('#co-ships tr.grp th', t => t.map(x => x.textContent.trim()));
   assert(groups[0].startsWith('잡화') && groups[0].includes('83척'), JSON.stringify(groups));
   assert(await vis() === 10, 'fold 10 grouped');
   await p.click('[data-ships-more]');
   assert(await vis() === 128, 'open all');
   assert((await p.$$eval('#co-ships tr.grp:not([hidden])', t => t.length)) === 5, 'all groups');
   await p.click('#co-ships [data-ssort="gt"]');
   const ok = await p.$$eval('#co-ships tbody tr', trs => { const out = []; let cur = null; trs.forEach(tr => { if (tr.classList.contains('grp')){ cur = []; out.push(cur); } else cur.push(tr.cells[2].textContent.trim() === '-' ? null : Number(tr.cells[2].textContent.replace(/[^\d]/g, ''))); }); return out; });
   assert(ok.length === 5 && ok.every(g => { const v = g.filter(x => x != null); return v.every((x, i) => i === 0 || v[i-1] >= x) && g.slice(v.length).every(x => x == null); }), 'gt desc within groups');
   assert(await p.evaluate(() => document.activeElement && document.activeElement.dataset.ssort) === 'gt', 'focus kept');
   await p.click('#co-ships [data-ssort="name"]');
   const nm = await p.$$eval('#co-ships tbody tr', trs => { const out = []; let cur; trs.forEach(tr => { if (tr.classList.contains('grp')){ cur = []; out.push(cur); } else cur.push(tr.cells[1].textContent.trim()); }); return out; });
   assert(nm.every(koAsc), 'name asc in groups');
   const flat = nm.flat(); const firstLatin = nm[0].findIndex(x => /^[A-Z]/.test(x)); const lastHangul = nm[0].map(x => /^[가-힣]/.test(x)).lastIndexOf(true);
   assert(firstLatin < 0 || lastHangul < firstLatin, 'hangul before latin');
   await p.click('[data-coship-only]:has-text("LNG")');
   assert((await p.$$eval('#co-ships tbody tr:not(.grp)', t => t.map(r => r.cells[4].textContent.trim()))).every(x => x === 'LNG'), 'only LNG');
   assert(await vis() === 10 && !(await p.$('[data-ships-more]')) === false, 'LNG 11 -> fold');
   await p.click('[data-coship-only]:has-text("LNG")');
   assert((await p.$$eval('#co-ships tbody tr:not(.grp)', t => t.length)) === 128, 'filter off');
   assert(errors.length === 0, errors.join('; '));
 })},
 {name:'dir-tsel', fn: () => withPage({hash:'#dir?type='+encodeURIComponent('LNG')}, async (p, errors) => {
   await p.waitForSelector('#dir-list li');
   assert(!(await p.$eval('#dir-sort option[value="tsel"]', o => o.disabled)), 'enabled');
   await p.selectOption('#dir-sort', 'tsel'); await p.waitForTimeout(200);
   assert((await p.evaluate(() => location.hash)).includes('sort=tsel'), 'hash');
   const v = await p.$$eval('#dir-list li', t => t.map(li => { const m = (li.querySelector('.fsel') || {}).textContent; return m ? Number(m.replace(/[^\d]/g, '')) : null; }));
   const nn = v.filter(x => x != null);
   assert(nn.length > 3 && isDesc(nn), 'tsel desc '+v);
   await p.click('[data-dtype="LNG"]'); await p.waitForTimeout(200);
   assert(await p.$eval('#dir-sort', s => s.value) === 'ships', 'falls back');
   assert(errors.length === 0, errors.join('; '));
 })},
 {name:'dir-region-biz', fn: () => withPage({hash:'#dir?sort=region'}, async p => {
   await p.waitForSelector('#dir-list li');
   assert(await p.$eval('#dir-sort', s => s.value) === 'region', 'value');
   await p.selectOption('#dir-sort', 'biz'); await p.waitForTimeout(200);
   const b = await p.$$eval('#dir-list li .fb', t => t.map(x => x.textContent.trim()));
   assert(koAsc(b), JSON.stringify(b.slice(0, 20)));
   await p.selectOption('#dir-sort', 'name'); await p.waitForTimeout(200);
   const n = await p.$$eval('#dir-list li .fn', t => t.map(x => x.textContent.trim()));
   assert(koAsc(n), 'name');
 })},
 {name:'dir-tsel-disabled-without-type', fn: () => withPage({hash:'#dir?sort=tsel'}, async (p, errors) => {
   await p.waitForSelector('#dir-list li');
   assert(await p.$eval('#dir-sort', s => s.value) === 'ships', 'fallback');
   assert(await p.$eval('#dir-sort option[value="tsel"]', o => o.disabled), 'disabled');
   assert(errors.length === 0, errors.join('; '));
 })},
];
