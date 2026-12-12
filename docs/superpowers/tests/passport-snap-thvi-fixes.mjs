// 보딩톡 v3.0.1 점검(ego-browser): 오답노트 말끝, 표지 단어 퀴즈 제목, ?lang= 뒤 새로고침
// 실행: (echo "const CFG={ts:<TaskSpace 번호>};"; cat docs/superpowers/tests/passport-snap-thvi-fixes.mjs) | ego-browser nodejs
const task = await taskSpace(CFG.ts); const page = task.page('p1');
const U='http://127.0.0.1:8765/apps/passport-snap/index.html';
const ready = () => page.waitForFunction(() => typeof switchView === 'function');
await page.goto(U+'?t='+Date.now()); await ready(); await page.evaluate(() => localStorage.clear());
await page.goto(U+'?lang=th&t='+Date.now()); await ready();
const r = await page.evaluate(() => {
  setPolite('khrap'); const p = LANGUAGE_PACKS.th.phrases[1];
  recordWrongItem({ kind: 'phrase', phrase: p }); setPolite('kha'); renderWrongNotebook();
  const t = document.getElementById('wrong-notes-list').textContent;
  const notebookOk = t.includes(p.jp) && !t.includes(p.jp.replace('ค่ะ','ครับ'));
  state.charTab = 'kanji'; startCharQuiz(); const title = (document.querySelector('#quiz-body h2') || {}).textContent || ''; closeQuizScreen();
  return { notebookOk, title, urlAfter: location.search };
});
await page.evaluate(() => selectLanguage('vi'));
await page.reload(); await ready();
const lang = await page.evaluate(() => state.lang);
const fails = [];
if (!r.notebookOk) fails.push('오답노트가 바뀐 말끝을 따르지 않음');
if (/한자/.test(r.title)) fails.push('th 표지 단어 퀴즈 제목에 한자: ' + r.title);
if (lang !== 'vi') fails.push('?lang=th 뒤 vi로 바꾸고 새로고침하면 ' + lang);
await page.evaluate(() => localStorage.clear());
console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'PASS');
