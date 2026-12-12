// 보딩톡 화면 검사(ego-browser). 실행: (echo "const CFG={ts:<TaskSpace 번호>,langs:[\"ja\",\"zh\"]};"; cat docs/superpowers/tests/passport-snap-ui.mjs) | ego-browser nodejs
// 전제: 저장소 루트에서 python3 -m http.server 8765 --bind 127.0.0.1

// 보딩톡 검수 (ego-browser, 탭 하나에서 화면 크기만 바꿔 가며)
const task = await taskSpace(CFG.ts);
const page = task.page("p1");
const URL = "http://127.0.0.1:8765/apps/passport-snap/index.html";
const SHOT = "/Users/turo/.playwright-mcp/";
const errs = [], over = [], res = {};
async function setSize(w, h) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
}
async function fresh(lang) {
  await page.goto(URL + "?t=" + Date.now(), { timeout: 20000 });
  await page.evaluate(() => { localStorage.clear(); });
  await page.goto(URL + "?t=" + Date.now(), { timeout: 20000 });
  await page.waitForFunction(() => typeof switchView === "function", undefined, { timeout: 10000 });
  await page.evaluate(() => { window.__errs = []; window.addEventListener("error", e => window.__errs.push(e.message)); window.speakText = () => {}; });
  if (lang !== "ja") { await page.evaluate((l) => { selectLanguage(l); document.querySelectorAll(".toast").forEach(t => t.remove()); }, lang); await page.waitForTimeout(300); }
}
const wrapProbe = () => {
  const out = []; const isWord = c => /[가-힣A-Za-z0-9%]/.test(c);
  const els = [...document.querySelectorAll("body *")].filter(e => e.offsetParent !== null && getComputedStyle(e).display !== "inline" && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
  for (const el of els) {
    const chars = []; const wk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = wk.nextNode())) { if (n.parentElement !== el && getComputedStyle(n.parentElement).display !== "inline") continue; for (let i = 0; i < n.textContent.length; i++) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const rc = r.getClientRects()[0]; if (rc) chars.push({ c: n.textContent[i], top: Math.round(rc.top) }); } }
    if (chars.length < 2) continue;
    const lines = []; let cur = null;
    for (const ch of chars) { if (!cur || Math.abs(ch.top - cur.top) > 4) { cur = { top: ch.top, s: "" }; lines.push(cur); } cur.s += ch.c; }
    if (lines.length < 2) continue;
    const txt = el.textContent.trim().replace(/\s+/g, " ").slice(0, 50);
    const ll = lines[lines.length - 1].s.trim();
    if (el.closest("button, a") && (ll.length <= 3 || el.closest(".btn, .chip, [role=tab]"))) { out.push("버튼 두 줄: " + txt); continue; }
    for (let k = 1; k < lines.length; k++) { const a = lines[k - 1].s, b = lines[k].s; if (isWord(a.slice(-1)) && isWord(b[0]) && /[가-힣]/.test(a.slice(-1) + b[0])) out.push("단어 끊김: " + a.slice(-6) + "|" + b.slice(0, 6)); }
    if (/^[가-힣A-Za-z0-9.,)]{1,2}[.?]?$/.test(ll) && /[가-힣]/.test(ll)) out.push("고아: " + txt + " → " + ll);
  }
  return out;
};
const wraps = new Set();
for (const [w, h] of [[360, 780], [390, 844], [1440, 900]]) {
  await setSize(w, h);
  for (const lang of CFG.langs) {
    await fresh(lang);
    const tag = `${w}/${lang}`;
    for (const v of ["home", "chars", "phrases", "notes", "specs"]) {
      await page.evaluate(v => switchView(v), v); await page.waitForTimeout(200);
      if (v === "specs") await page.evaluate(() => document.querySelectorAll(".sign-row").forEach(d => (d.open = true)));
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) over.push(`${tag}/${v}`);
      for (const x of await page.evaluate(wrapProbe)) wraps.add(`${x}  [${tag}/${v}]`);
      if (v === "specs") {
        res[tag] = await page.evaluate(() => ({
          rows: document.querySelectorAll(".sign-row").length,
          imgs: [...document.querySelectorAll(".sign-plate img")].filter(i => i.offsetParent).every(i => i.complete && i.naturalWidth > 0),
          say: document.querySelectorAll(".say-btn").length,
          entryCheck: (document.querySelector('.sign-row[data-spec="entry"]') || {}).textContent?.includes("2026년 12월 확인") || false,
        }));
        if (w !== 360 && lang === "ja") { await page.evaluate(() => document.querySelector('.sign-row[data-spec="water"]').scrollIntoView({ block: "start" })); await page.waitForTimeout(150); } if (w !== 360 && lang === "ja") await page.screenshot({ path: `${SHOT}t4-specs-${w}.png` });
      }
    }
    await page.evaluate(() => { switchView("home"); startTodayLesson(); }); await page.waitForTimeout(250);
    await page.evaluate(() => skipToQuiz()); await page.waitForTimeout(200);
    await page.evaluate(() => { const b = document.querySelector(".option-btn"); b && b.click(); });
    await page.evaluate(() => { closeQuizScreen(); openHelpModal(); }); await page.waitForTimeout(150);
    await page.evaluate(() => closeHelpModal());
    errs.push(...(await page.evaluate(() => window.__errs)));
  }
}
await page.cdp("Emulation.clearDeviceMetricsOverride", {});
console.log(JSON.stringify({ version: await page.evaluate(() => VERSION), over, errs: [...new Set(errs)], res, wraps: [...wraps].slice(0, 40) }, null, 1));
