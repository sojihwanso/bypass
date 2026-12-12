// 보딩톡 언어 팩 데이터 검사. 실행: node docs/superpowers/tests/passport-snap-packs.mjs [파일 경로]
// 활성·숨김 팩 모두 검사한다. 실패가 하나라도 있으면 종료 코드 1.
import { readFileSync } from 'node:fs';

const file = process.argv[2] || new URL('../../../apps/passport-snap/index.html', import.meta.url);
const src = readFileSync(file, 'utf8');
const KEY = 'const LANGUAGE_PACKS = ';
const start = src.indexOf(KEY) + KEY.length;
const packs = JSON.parse(src.slice(start, src.indexOf('\n', start)).replace(/;\s*$/, ''));

const SVGS = new Set(['entry', 'payment', 'voltage', 'traffic', 'escalator', 'dining', 'tax', 'emergency', 'etiquette', 'water', 'onsen', 'hotel']);
const UI_KEYS = ['charsTitle', 'charsSub', 'specsTitle', 'specsSub', 'helpChars'];
const fails = [];
const check = (cond, code, msg) => { if (!cond) fails.push(`[${code}] ${msg}`); };
const jaCats = packs.ja.categories.map(c => c.name).join('|');

for (const [code, p] of Object.entries(packs)) {
  const ph = p.phrases || [];
  check(ph.length === 210, code, `문장 수 ${ph.length}`);
  const ids = new Set(ph.map(x => x.id));
  check(ids.size === 210 && [...ids].every(i => Number.isInteger(i) && i >= 1 && i <= 210), code, '문장 id 1~210 중복 없이');
  for (let c = 0; c < 7; c++) { const n = ph.filter(x => x.cat === c).length; check(n === 30, code, `묶음 ${c} 문장 ${n}개`); }
  for (const x of ph) {
    for (const f of ['jp', 'ko', 'mean', 'tip']) check(typeof x[f] === 'string' && x[f].trim(), code, `#${x.id} ${f} 비어 있음`);
    check(/^[가-힣\s?!.,~·()0-9/{}pq-]+$/.test(x.ko || ''), code, `#${x.id} 한글 발음에 다른 글자: ${x.ko}`);
  }
  check((p.categories || []).map(c => c.name).join('|') === jaCats, code, '묶음 이름이 일본어 팩과 다름');
  check(Array.isArray(p.charTabs) && p.charTabs.length > 0, code, 'charTabs 없음');
  for (const t of p.charTabs || []) {
    check(['hiragana', 'katakana', 'kanji'].includes(t.key) && ['grid', 'cards'].includes(t.layout) && t.label, code, `charTabs 형식: ${JSON.stringify(t)}`);
    const list = p[t.key] || [];
    check(list.length > 0, code, `문자 탭 ${t.key} 비어 있음`);
    for (const it of list) check(it.char && it.ko, code, `문자 항목에 char/ko 없음: ${JSON.stringify(it).slice(0, 60)}`);
  }
  check(p.ui && UI_KEYS.every(k => typeof p.ui[k] === 'string' && p.ui[k]), code, 'ui 문구 빠짐');
  check(typeof p.fontVar === 'string' && p.fontVar.startsWith('--font-'), code, 'fontVar 없음');
  const specs = p.specs || [];
  check(specs.length === 11, code, `현지 정보 ${specs.length}개`);
  const specIds = new Set(specs.map(s => s.id));
  for (const s of specs) check(typeof s.id === 'string' && s.id.length > 0, code, `현지 정보 id가 글자가 아님: ${JSON.stringify(s.id)}`);
  check(specIds.size === specs.length, code, '현지 정보 id 중복');
  for (const s of specs) {
    check(SVGS.has(s.svg), code, `spec ${s.id} 그림 이름 ${s.svg}`);
    for (const id of s.phraseIds || []) check(ids.has(id), code, `spec ${s.id} 없는 문장 ${id}`);
  }
  check(specs.some(s => Array.isArray(s.contacts) && s.contacts.length), code, '긴급 연락처 없음');
  for (const r of (p.facts && p.facts.rows) || []) if (r.spec) check(specIds.has(r.spec), code, `도착 안내 ${r.l} → 없는 spec ${r.spec}`);
  if (code === 'th') {
    for (const x of ph) {
      check(/[฀-๿]/.test(x.jp), code, `#${x.id} 태국 문자 없음`);
      check(!/ครับ|ค่ะ|คะ/.test(x.jp), code, `#${x.id} 말끝이 자리표시 대신 직접 들어감`);
      for (const f of ['jp', 'kana', 'ko']) check(!/\{[pq]\}(?!\s*$)/.test(x[f] || ''), code, `#${x.id} ${f} 자리표시가 끝이 아님`);
    }
  }
  if (code === 'vi') {
    for (const x of ph) {
      check(!/[฀-๿぀-ヿ一-鿿]/.test(x.jp), code, `#${x.id} 베트남어에 다른 문자`);
      check(x.jp === x.jp.normalize('NFC'), code, `#${x.id} NFC 아님`);
    }
  }
}
if (fails.length) { console.log(fails.slice(0, 40).join('\n')); console.log(`실패 ${fails.length}건`); process.exit(1); }
console.log(`통과: ${Object.keys(packs).join(', ')}`);
