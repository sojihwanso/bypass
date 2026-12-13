// 보딩톡 v4.0 PC 배치 검사(ego-browser)
// 실행: (echo "const CFG={ts:'<TaskSpace 이름>'};"; cat docs/superpowers/tests/passport-snap-pc.mjs) | ego-browser nodejs
const task = await taskSpace(CFG.ts); const page = task.page('p1');
const U = 'http://127.0.0.1:8765/apps/bdtalk/index.html';
const ready = () => page.waitForFunction(() => typeof switchView === 'function');
const size = async (w, h) => { await page.cdp('Emulation.setFocusEmulationEnabled', { enabled: true }); return page.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 }); }; // 창에 포커스가 없어도 focus 이벤트가 오게
const open = async (w, h, lang = 'ja') => { await size(w, h); await page.goto(`${U}?lang=${lang}&t=${Date.now()}`); await ready(); await size(w, h); await page.waitForTimeout(300); };
const fails = [];
await open(1440, 900); await page.evaluate(() => localStorage.clear()); await open(1440, 900);
const nav = await page.evaluate(() => {
  const tabs = [...document.querySelectorAll('.nav-inline .nav-tab')];
  const ws = tabs.map(t => t.getBoundingClientRect().width);
  const act = document.querySelector('.nav-inline .nav-tab.active');
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
  const probe = document.createElement('i'); probe.style.color = accent; document.body.appendChild(probe); const accRGB = getComputedStyle(probe).color; probe.remove();
  return { below: document.querySelector('.nav-inline').getBoundingClientRect().top >= document.querySelector('.brand').getBoundingClientRect().bottom,
    spread: Math.max(...ws) - Math.min(...ws), bg: getComputedStyle(act).backgroundColor, accRGB, after: getComputedStyle(act, '::after').content,
    icons: tabs.every(t => t.querySelector('svg')), verTop: document.getElementById('ver-top').getBoundingClientRect().top < 40 };
});
if (!nav.below) fails.push('1440: 메뉴가 두 줄이 아님');
if (nav.spread > 2) fails.push('1440: 탭 폭이 고르지 않음 ' + nav.spread);
if (nav.bg !== nav.accRGB) fails.push(`1440: 선택 칸 색 ${nav.bg} ≠ ${nav.accRGB}`);
if (nav.after !== 'none' && nav.after !== 'normal') fails.push('1440: 선택 칸 밑줄 남음 ' + nav.after);
if (!nav.icons) fails.push('1440: 메뉴 아이콘 없음');
if (!nav.verTop) fails.push('1440: 버전이 윗줄에 없음');
await open(1920, 1000);
const cw = await page.evaluate(() => document.querySelector('.container').getBoundingClientRect().width);
if (Math.abs(cw - Math.min(1680, 0.94 * 1920)) > 2) fails.push('1920: 콘텐츠 폭 ' + cw);
await open(1440, 900);
const pv = await page.evaluate(async () => {
  switchView('phrases'); await new Promise(r => setTimeout(r, 300));
  const el = document.getElementById('phrase-preview'); const vis = !!el && el.offsetParent !== null;
  const item = document.querySelectorAll('#phrase-list .phrase-item')[3];
  item.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); await new Promise(r => setTimeout(r, 300));
  const want = (item.textContent.match(/\S+/) || [''])[0];
  const hover = el ? el.textContent : '';
  const item2 = document.querySelectorAll('#phrase-list .phrase-item')[6]; const btn = item2.querySelector('button'); btn.focus();
  const focus = el ? el.textContent : ''; const pidAtFocus = previewPid;
  const s = document.getElementById('phrase-search'); s.value = 'zzzzqq'; s.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 100)); const empty = el.hidden && /없어요/.test(document.getElementById('phrase-list').textContent) ? '검색 결과가 없어요' : el.textContent; s.value = ''; s.dispatchEvent(new Event('input', { bubbles: true }));
  return { dbg: { pid: pidAtFocus, want: Number(item2.dataset.pid), act: document.activeElement === btn, hf: document.hasFocus() }, vis, hoverOk: hover.includes(want), focusOk: pidAtFocus === Number(item2.dataset.pid) && focus.includes(LANGUAGE_PACKS[state.lang].phrases.find(x => x.id === pidAtFocus).mean), emptyOk: /검색 결과가 없어요/.test(empty) };
});
const v41 = await page.evaluate(async () => {
  const out = {};
  toggleLangMenu(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  out.escLang = !document.getElementById('lang-dropdown').classList.contains('open') && document.activeElement.id === 'lang-btn';
  const nr = document.querySelector('.nav-inline').getBoundingClientRect(), cr = document.querySelector('.container').getBoundingClientRect();
  out.navWidth = Math.abs(nr.left - (cr.left + parseFloat(getComputedStyle(document.querySelector('.container')).paddingLeft))) < 30 && nr.width <= cr.width + 2;
  switchView('chars'); await new Promise(r => setTimeout(r, 300));
  const hb = document.querySelector('#view-chars > .flex-between').getBoundingClientRect(), db = document.getElementById('char-detail-bar').getBoundingClientRect();
  out.quizBtnRight = hb.right >= db.right - 2 && db.top >= hb.bottom - 2;
  return out;
});
if (!v41.escLang) fails.push('1440: Esc로 언어 메뉴가 안 닫히거나 포커스가 안 돌아옴');
if (!v41.navWidth) fails.push('1440: 메뉴 줄이 내용 폭보다 넓음');
if (!v41.quizBtnRight) fails.push('1440: 문자 머리줄이 상세 패널 위로 펼쳐지지 않음');
if (!pv.vis) fails.push('1440: 치트시트 미리보기 없음');
if (!pv.hoverOk) fails.push('1440: 마우스를 올려도 미리보기가 안 바뀜');
if (!pv.focusOk) fails.push('1440: 키보드 포커스로 미리보기가 안 바뀜 ' + JSON.stringify(pv.dbg));
if (!pv.emptyOk) fails.push('1440: 검색 결과 0건일 때 안내 없음');
const ch = await page.evaluate(async () => {
  switchView('chars'); switchCharTab('hiragana'); await new Promise(r => setTimeout(r, 300));
  const side = document.getElementById('char-detail-bar').getBoundingClientRect().left > document.getElementById('char-content').getBoundingClientRect().right - 1;
  switchCharTab('kanji'); await new Promise(r => setTimeout(r, 200));
  const full = document.getElementById('char-content').getBoundingClientRect().width >= document.querySelector('.container').getBoundingClientRect().width * 0.85;
  switchCharTab('hiragana'); return { side, full };
});
if (!ch.side) fails.push('1440: 문자 상세가 오른쪽에 있지 않음');
if (!ch.full) fails.push('1440: 한자 탭이 한 칸으로 돌아가지 않음');
const cols = await page.evaluate(async () => {
  const P = LANGUAGE_PACKS[state.lang].phrases; recordWrongItem({ kind: 'phrase', phrase: P[0] }); recordWrongItem({ kind: 'phrase', phrase: P[1] });
  switchView('notes'); renderWrongNotebook(); await new Promise(r => setTimeout(r, 300));
  const l = document.getElementById('wrong-notes-list'), xs = new Set([...l.children].map(c => Math.round(c.getBoundingClientRect().left))); return xs.size; // 두 단(column)으로 흐르는지
});
if (cols !== 2) fails.push('1440: 오답노트 칸 ' + cols);
for (const lang of ['th', 'vi']) {
  await open(1440, 900, lang);
  const ok = await page.evaluate(async (lang) => { switchView('phrases'); await new Promise(r => setTimeout(r, 300)); return (document.getElementById('phrase-preview') || {textContent:''}).textContent.includes(LANGUAGE_PACKS[lang].phrases[0].jp.slice(0, 3)); }, lang);
  if (!ok) fails.push(`1440/${lang}: 미리보기가 그 언어 첫 문장이 아님`);
}
await open(1100, 800);
const mid = await page.evaluate(async () => { switchView('phrases'); await new Promise(r => setTimeout(r, 300)); const el = document.getElementById('phrase-preview');
  return { hidden: !el || el.offsetParent === null, clip: [...document.querySelectorAll('.nav-inline .nav-tab')].some(t => t.scrollWidth > t.clientWidth + 1) }; });
if (!mid.hidden) fails.push('1100: 미리보기가 보임');
if (mid.clip) fails.push('1100: 메뉴 글자 넘침');
await open(390, 844);
const mob = await page.evaluate(async () => { switchView('phrases'); await new Promise(r => setTimeout(r, 300)); const el = document.getElementById('phrase-preview');
  return { tabbar: getComputedStyle(document.querySelector('.tabbar')).display !== 'none', hidden: !el || el.offsetParent === null }; });
if (!mob.tabbar) fails.push('390: 하단 탭바 없음');
if (!mob.hidden) fails.push('390: 미리보기가 보임');
await page.evaluate(() => localStorage.clear()); await page.cdp('Emulation.clearDeviceMetricsOverride', {});
console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'PASS');
