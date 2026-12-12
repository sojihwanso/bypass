// 보딩톡 한국어 줄바꿈 점검(ego-browser). 글자마다 줄 위치를 재서 찾는다.
//  midword: 한국어 낱말 가운데서 끊김 / bound: 붙어야 할 말이 갈라짐(숫자+단위, 괄호 안, 약 N…)
//  orphan: 마지막 줄에 낱말 하나만 남음 / clip: 상자에 가려 글이 잘림
// 실행: (echo "const CFG={ts:<TaskSpace 번호>,langs:[\"ja\",\"zh\",\"th\",\"vi\"],widths:[360,390,1440]};"; cat docs/superpowers/tests/passport-snap-linebreak.mjs) | ego-browser nodejs
const task = await taskSpace(CFG.ts); const page = task.page('p1');
const U = 'http://127.0.0.1:8765/apps/passport-snap/index.html';
const out = { midword: [], bound: [], orphan: [], clip: [] };
const seen = new Set();
const audit = () => page.evaluate(() => {
  const res = { midword: [], bound: [], orphan: [], clip: [] };
  const HAN = /[가-힣]/;
  const vis = el => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const els = [...document.querySelectorAll('body *')].filter(el => {
    if (['SCRIPT', 'STYLE', 'SVG', 'svg', 'INPUT', 'TEXTAREA', 'IMG'].includes(el.tagName)) return false;
    if (el.closest('[hidden], [aria-hidden="true"]')) return false;
    const own = [...el.childNodes].some(n => n.nodeType === 3 && HAN.test(n.textContent));
    return own && vis(el);
  });
  const label = el => (el.id ? '#' + el.id : '') + '.' + [...el.classList].slice(0, 2).join('.');
  for (const el of els) {
    // 잘림
    const cs = getComputedStyle(el);
    if ((cs.overflow === 'hidden' || cs.textOverflow === 'ellipsis') && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2)) res.clip.push(label(el) + ' | ' + el.textContent.trim().slice(0, 50));
    // 글자별 줄 위치
    const chars = [];
    for (const n of el.childNodes) {
      if (n.nodeType !== 3) { chars.push({ ch: ' ', top: null, el: true }); continue; }
      const t = n.textContent;
      for (let i = 0; i < t.length; i++) {
        const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
        const rect = [...r.getClientRects()].find(q => q.width > 0);
        chars.push({ ch: t[i], top: rect ? Math.round(rect.top) : null });
      }
    }
    const lines = []; let cur = null, lastTop = null;
    for (const c of chars) {
      if (c.top === null) { if (cur) cur.s += c.ch; continue; }
      if (lastTop === null || Math.abs(c.top - lastTop) > 4) { cur = { s: '' }; lines.push(cur); }
      cur.s += c.ch; lastTop = c.top;
    }
    if (lines.length < 2) continue;
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    for (let i = 1; i < lines.length; i++) {
      const a = lines[i - 1].s, b = lines[i].s;
      const end = a.replace(/\s+$/, ''), start = b.replace(/^\s+/, '');
      if (!end || !start) continue;
      const brokeAtSpace = /\s$/.test(a) || /^\s/.test(b);
      const lc = end.slice(-1), fc = start[0];
      if (!brokeAtSpace && HAN.test(lc) && HAN.test(fc)) res.midword.push(label(el) + ' | …' + end.slice(-8) + ' / ' + start.slice(0, 8) + '…');
      const lastWord = end.split(/\s+/).pop(), firstWord = start.split(/\s+/)[0];
      const opens = (end.match(/\(/g) || []).length - (end.match(/\)/g) || []).length;
      const unitSplit = /^[\d.,~+\-]*\d$/.test(lastWord) || /^(약|총|최대|최소|하루|한|두|세|네|매)$/.test(lastWord) || (/\d$/.test(lastWord) && /^(년|월|일|시|분|원|바트|동|위안|엔|달러|V|Hz|%|개|번|명|km|시간)/.test(firstWord));
      if (unitSplit || (opens > 0 && firstWord.length <= 4 && /\)/.test(firstWord))) res.bound.push(label(el) + ' | …' + end.slice(-12) + ' / ' + start.slice(0, 12) + '…');
    }
    const last = lines[lines.length - 1].s.trim();
    if (last && !/\s/.test(last) && last.length <= 4 && HAN.test(last) && text.length > 18) res.orphan.push(label(el) + ' | …' + lines[lines.length - 2].s.trim().slice(-10) + ' / ' + last);
  }
  return res;
});
async function collect(tag) {
  const r = await audit();
  for (const k of Object.keys(out)) for (const v of r[k]) { const key = k + v; if (!seen.has(key)) { seen.add(key); out[k].push(v + '  [' + tag + ']'); } }
}
for (const w of CFG.widths) {
  await page.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: w < 700 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 700 });
  for (const lang of CFG.langs) {
    await page.goto(U + '?lang=' + lang + '&t=' + Date.now());
    await page.waitForFunction(() => typeof switchView === 'function');
    await page.evaluate(() => { if (document.getElementById('polite-toggle') && !document.getElementById('polite-toggle').hidden) setPolite('khrap'); document.querySelectorAll('.toast').forEach(t => t.remove()); });
    for (const v of ['home', 'chars', 'phrases', 'notes', 'specs']) {
      await page.evaluate(view => { switchView(view); document.querySelectorAll('details').forEach(d => d.open = true); document.querySelectorAll('.toast').forEach(t => t.remove()); }, v);
      await page.waitForTimeout(350);
      await collect(w + '/' + lang + '/' + v);
    }
    await page.evaluate(() => { try { openStampBook(); } catch (e) {} });
    await page.waitForTimeout(300); await collect(w + '/' + lang + '/stampbook');
    await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.querySelectorAll('.modal-close, [data-close]').forEach(b => b.click()); });
  }
}
await page.cdp('Emulation.clearDeviceMetricsOverride', {});
await page.evaluate(() => localStorage.clear());
console.log(JSON.stringify({ counts: Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])), ...out }, null, 1));
