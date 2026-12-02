/* 시작 화면(시나리오 5개·자유 항해·이어 하기) · 시나리오 안내 · 결과 화면 */
import { SCENARIOS, freeSetup, createLog, evaluate, COLLIDE_NM } from './scenarios.js';
import { loadLand, pointInLand } from './coast.js';
import { REGIONS, pickStart, routeClear, makeRoute } from './place.js';
import { makeTraffic, fillMerchants, LEVELS } from './traffic.js';
import { rollWeather, rollCurrent, createWeatherRun, WX_CAP } from './weather.js';
import { S, saveSettings } from './state.js';
import { makeProj, velXY } from './geo.js';
import { makeFishery, netLines, routeClearOfNets } from './fishery.js';
import { t, tl, lang } from './i18n.js';
import { PORTS, portDef, createPortLog, evaluatePort, PORT_PASS_NM } from './port.js';
import { applyPreset } from './menu.js';
import { sgDef } from './sg.js';
import { createSgLog, evaluateSg, ownRoute } from '../../shared/sgstrait.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mmss = (s) => `${String((s / 60) | 0).padStart(2, '0')}:${String((s % 60) | 0).padStart(2, '0')}`;
let ui = null, lastResult = null, current = null;

/* 안내·결과는 각자 대화상자(같은 창을 다시 쓰면 늦게 오는 close 이벤트가 정지를 풀어 버림) */
let curLog = null, sgNames = null;
function ownDlg(id, title, body, foot) {
  let d = document.getElementById(id);
  if (!d) { d = document.createElement('dialog'); d.id = id; document.getElementById('app').append(d); }
  d.innerHTML = `<div class="dlg-h"><span></span><button class="btn" type="button" data-x="1"></button></div><div class="dlg-b"></div><div class="dlg-f"></div>`;
  d.querySelector('.dlg-h span').textContent = title; d.querySelector('[data-x]').textContent = lang() === 'en' ? 'Close' : '닫기';
  d.querySelector('.dlg-b').innerHTML = body; d.querySelector('.dlg-f').innerHTML = foot;
  if (!d.open) d.showModal(); return d;
}
export function initStart(uiRef) { ui = uiRef; window.RadarStart = openStart; window.RadarPortMenu = openPortMenu; window.RadarBrief = () => current && current.id !== 'FREE' && !lastResult && showBrief(current); return { openStart, startScenario, startPort, startSg, openPortMenu, resumeVoyage, lastResult: () => lastResult, finishNow: () => curLog && !lastResult && (current && current.sgId ? finishSg(curLog.result()) : current && current.portId ? finishPort(evaluatePort(curLog.result())) : finish(evaluate(curLog.result()))) }; }

export async function openStart(o = {}) {
  const R = window.Radar, en = lang() === 'en';
  const recs = records(), LV = (l) => (LVL[l] || LVL.none)[en ? 1 : 0];
  const rec = (s) => { const r = recs[s.id]; if (!r) return ''; return `<span class="rec ${r.pass ? 'ok' : 'ng'}">${r.pass ? (en ? '✓ PASS' : '✓ 합격') : en ? '✗ not passed' : '✗ 불합격'}${r.warnN ? (en ? ' · rule check' : ' · 규칙 주의') : ''} · ${r.nm != null ? r.nm.toFixed(2) + ' NM' : '-'} · ${esc(LV(r.lv))}${r.best ? (en ? ` · best ${r.best.toFixed(2)} NM` : ` · 최고 ${r.best.toFixed(2)} NM`) : ''}</span>`; };
  const card = (s) => `<button type="button" class="scard" data-scn="${s.id}"><span class="sid">${s.id}</span><b>${esc(tl(s))}</b><span class="rule">COLREG ${s.rule}</span><span class="sb">${esc(tl(s.brief))}</span>${rec(s)}<span class="why" hidden></span></button>`;
  const html = `<div class="start">
    <p class="lead">${en ? 'Pick a collision-avoidance scenario. The radar starts in STANDBY: switch it on and wait for the warm-up.' : '충돌 회피 시나리오를 고르세요. 레이더는 대기(STBY)로 시작해요. 송신을 켜고 예열을 기다리세요.'}</p>
    <button type="button" class="edu-card" data-start="edu"><img src="../ecdis/edu/dodo_explain.webp" alt="" width="56" height="56"><span><b>${en ? 'Training course with Dodo (Korean)' : '도도와 함께하는 교육 과정'}</b><small>${en ? 'Five short courses, step by step.' : '처음이라면 여기부터! 레이더 켜기부터 충돌 회피까지 5과정 53단계를 하나씩 따라 해요.'}</small></span></button>
    <div class="lvl" role="group" aria-label="${en ? 'Difficulty' : '난이도'}"><b>${en ? 'Difficulty (surrounding traffic)' : '난이도(주변 교통량)'}</b>${[...LEVELS, ...(S.sim.level === 'vhard' ? ['vhard'] : [])].map((l) => `<button type="button" class="btn${S.sim.level === l ? ' on' : ''}" aria-pressed="${S.sim.level === l}" data-level="${l}">${LVL[l][en ? 1 : 0]}</button>`).join('')}<span class="small">${en ? 'Harder = more ships, and more of them without AIS. Fishing fleet: a fishing ground with nets, plus medium traffic.' : '어려울수록 배가 많고, AIS 없는 배도 많아져요. 어선 다수: 어선·어망이 깔린 어장 + 상선 중간'}</span></div>
    <div class="scards">${SCENARIOS.map(card).join('')}</div>
    ${sgCardHtml(en, recs)}
    <div class="free"><b>${en ? 'Free navigation' : '자유 항해'}</b>
      <label>${en ? 'Ships' : '선박 수'} <select id="fN">${[0, 2, 4, 6, 8].map((v) => `<option${v === 4 ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      <label>${en ? 'Seed' : '시드'} <input type="number" id="fSeed" value="${(Math.random() * 9999) | 0}" style="width:80px"></label>
      <button class="btn" type="button" data-start="free">${en ? 'Start' : '시작'}</button>
      ${R.hasResume() ? `<button class="btn" type="button" data-start="resume">${en ? 'Resume previous' : '이전 항해 이어 하기'}</button>` : ''}
    </div></div>`;
  let dlg = document.getElementById('startDlg');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'startDlg'; document.getElementById('app').append(dlg); }
  dlg.innerHTML = `<div class="dlg-h"><span>${en ? 'Scenarios' : '시나리오'}</span><button class="btn" type="button" data-close="1">${en ? 'Close' : '닫기'}</button></div><div class="dlg-b">${html}</div>`;
  if (!dlg.open) dlg.showModal();
  const was = o.was ?? (dlg.dataset.open === '1' ? dlg._was : (R.isPaused ? R.isPaused() : false)); dlg._was = was; dlg.dataset.open = '1'; R.setPaused(true);
  let starting = false;
  dlg.onclose = () => { dlg.dataset.open = ''; if (!starting) R.setPaused(was); }; // 닫기만 하면 열기 전 일시정지 상태로
  dlg.onclick = (e) => {
    if (e.target.closest('[data-close]')) { dlg.close(); return; }
    const lv = e.target.closest('[data-level]'); if (lv) { S.sim.level = lv.dataset.level; saveSettings(); dlg.querySelectorAll('[data-level]').forEach((b) => { b.classList.toggle('on', b === lv); b.setAttribute('aria-pressed', String(b === lv)); }); return; }
    const sl = e.target.closest('[data-sglv]'); if (sl) { setSgLevel(sl.dataset.sglv); dlg.querySelectorAll('[data-sglv]').forEach((b) => { b.classList.toggle('on', b === sl); b.setAttribute('aria-pressed', String(b === sl)); }); return; }
    starting = true;
    const tu = window.Tutor, tuSt = tu && tu.state && tu.state(); if ((e.target.closest('[data-scn]') || e.target.closest('[data-start="free"]') || e.target.closest('[data-start="resume"]')) && tu && tu.stop && !(tuSt && tuSt.course === 'R5')) tu.stop(); // 교육 중(과정 목록·완료 창 포함, 시나리오 과정 R5 밖)에 다른 항해를 고르면 교육을 끝냄 // 교육 중(시나리오 과정 R5 밖)에 시나리오를 고르면 교육을 끝냄
    const c = e.target.closest('[data-scn]'); if (c && !c.disabled) { dlg.close(); startScenario(c.dataset.scn); return; }
    const b = e.target.closest('[data-start]'); if (!b) { starting = false; return; }
    if (b.dataset.start === 'edu') { dlg.close(); R.setPaused(false); window.Tutor && window.Tutor.menu(); return; }
    if (b.dataset.start === 'sg') { const sd = sgSeedIn(dlg.querySelector('#sgSeed')); dlg.close(); startSg(sgLevel(), sd == null ? {} : { seed: sd }); return; } /* 싱가포르 해협 통항(교육은 startSg가 끝냄). 시드 칸이 비면 무작위 */
    if (b.dataset.start === 'resume') { dlg.close(); resumeVoyage(); R.setPaused(false); return; } // 시작 화면이 걸어 둔 일시정지를 풂(자동 저장도 다시 돎)
    const scn = freeSetup({ lat: 33.5, lon: 124.6, nTargets: +dlg.querySelector('#fN').value, sea: 2, rain: false, seed: +dlg.querySelector('#fSeed').value || 1 });
    dlg.close(); runScenario(scn, { free: true, skipBrief: true });
  };
  // S5: 해안선을 못 불러오면 비활성
  const s5 = SCENARIOS.find((s) => s.needsCoast), L = await loadLand({ lat0: s5.own.lat - 0.6, lat1: s5.own.lat + 0.6, lon0: s5.own.lon - 0.75, lon1: s5.own.lon + 0.75 }, o.fetchText);
  if (!L.ok) { const b = dlg.querySelector(`[data-scn="${s5.id}"]`); if (b) { b.disabled = true; const w = b.querySelector('.why'); w.hidden = false; w.textContent = en ? 'Coastline data could not be loaded.' : '해안선 데이터를 불러오지 못해 시작할 수 없어요.'; } }
  return dlg;
}

export function startScenario(id, o = {}) { const s = SCENARIOS.find((x) => x.id === id); return runScenario(s, o); }

const LVL = { none: ['없음', 'None'], easy: ['쉬움', 'Easy'], medium: ['중간', 'Medium'], hard: ['어려움', 'Hard'], vhard: ['매우 어려움', 'Very hard'], fish: ['어선 다수', 'Fishing fleet'] };
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const around = (lat, lon) => ({ lat0: lat - 0.6, lat1: lat + 0.6, lon0: lon - 0.75, lon1: lon + 0.75 });
/* 무작위 해역·침로 배치 + 난이도 교통량 + 날씨. o.place=false면 원래 위치, o.level로 난이도 덮어쓰기, o.seed로 재현 */
async function prepare(scn, o) {
  const rnd = seeded((o.seed ?? Math.random() * 4294967295) >>> 0 || 1);
  if (scn.portId) { /* 히든 시나리오: 위치·교통·조류는 항구 정의에서, 날씨는 맑음(날씨 변화를 켜 두면 진행 중 바뀜) */
    const weather = { kind: 'clear', fog: false, visNM: 10, sea: 1 + (rnd() < 0.5 ? 0 : 1), windFrom: Math.round(rnd() * 360), windMs: 4, rain: [], ducting: false, interference: false, current: { ...scn.weather.current } };
    return { def: scn, weather, region: null, rnd, level: scn.level, route: [] };
  }
  if (scn.sgId) /* 싱가포르 해협: 정해진 위치·침로, 맑음 고정, 조류는 시드로 0~2 kn(sgDef, ECDIS와 같음), 무작위 교통 없음(교통은 sg.js 일정표) */
    return { def: scn, weather: { ...scn.weather, current: { ...scn.weather.current } }, region: null, rnd, level: scn.level, route: ownRoute().map((w) => ({ lat: w.lat, lon: w.lon })) }; /* 계획 항로(ECDIS와 같은 WPT): 맵·WPT 정보 */
  let def = scn, region = null;
  const wxOn0 = S.sim.weatherOn || scn.fixedWeather, cur = scn.weather && scn.weather.current ? { ...scn.weather.current } : wxOn0 ? rollCurrent(rnd) : { set: 0, drift: 0 }; // 조류를 먼저 정해 항로 확인에 넣음
  if (o.place !== false && !scn.needsCoast) {
    const first = o.region ? REGIONS.find((r) => r.id === o.region) : REGIONS[Math.floor(rnd() * REGIONS.length)];
    // 고른 해역에서 육지로 가지 않는 침로를 못 찾으면 다른 해역도 차례로 시도
    for (const cand of o.region ? [first] : [first, ...REGIONS.filter((r) => r !== first)]) {
      const L = await loadLand(around((cand.box.lat0 + cand.box.lat1) / 2, (cand.box.lon0 + cand.box.lon1) / 2), o.fetchText);
      if (L.ok) { const p = pickStart({ def: scn, region: cand, rings: L.rings, rnd, cur }); if (p.ok) { def = p.def; region = cand; break; } }
    }
  }
  const L2 = await loadLand(around(def.own.lat, def.own.lon), o.fetchText), P = makeProj(def.own.lat, def.own.lon);
  const onLand = (lat, lon) => L2.ok && pointInLand(L2.rings, lat, lon);
  const lvl0 = o.level ?? S.sim.level, ownK = { ...def.own, kn: def.own.kn ?? 14 }, landOkG = (g) => !L2.ok || routeClear(L2.rings, g.lat, g.lon, g.hdg, g.kn, 60, 0.3, cur); // 주변 배도 1시간 동안 육지로 가지 않는 배만
  let bg, fishArea = null, fishTg = [];
  if (lvl0 === 'fish') { // 어선 다수: 시나리오 상대선 30분 항적을 피해 어장(부이 줄 + 어선)을 깔고, 상선은 어망으로 가지 않는 배만(모자라면 다시 뽑아 medium 수를 채움)
    const avoid = def.targets.filter((g) => !String(g.id).startsWith('bg')).map((g) => { const Q = makeProj(g.lat, g.lon), v = velXY(g.hdg, g.kn), h = 0.5; return { a: { lat: g.lat, lon: g.lon }, b: { lat: Q.lat(v.vy * h), lon: Q.lon(v.vx * h) } }; });
    const fy = makeFishery({ own: def.own, rnd, avoid, landOk: (lat, lon) => !onLand(lat, lon) }), lines = netLines(fy.buoys);
    bg = fillMerchants({ level: lvl0, own: ownK, rnd, ok: (g) => landOkG(g) && routeClearOfNets(lines, g.lat, g.lon, g.hdg, g.kn, 60, 0.3) });
    fishArea = fy.area; fishTg = [...fy.buoys, ...fy.boats];
  } else bg = makeTraffic({ level: lvl0, own: ownK, rnd }).filter(landOkG);
  const wxOn = S.sim.weatherOn || scn.fixedWeather;
  const lvl = lvl0, weather = wxOn ? rollWeather(rnd, scn.fixedWeather ? def.weather : null, def.own, WX_CAP[lvl] || WX_CAP.hard) : { kind: 'clear', fog: false, visNM: 10, sea: 1, windFrom: Math.round(rnd() * 360), windMs: 3, rain: [], ducting: false, interference: false };
  weather.current = def.weather && def.weather.current ? { ...def.weather.current } : cur;
  // 변침점 3~5개: 첫 구간은 시나리오 시간 동안 가는 거리 + 2 NM 이상(조우가 첫 구간에서 일어나게)
  const kn0 = def.own.kn ?? 14, route = makeRoute({ lat: def.own.lat, lon: def.own.lon, hdg: def.own.hdg, rnd, rings: L2.ok ? L2.rings : null, firstNM: (kn0 * (scn.durationMin || 30)) / 60 + 2 });
  return { def: { ...def, targets: [...def.targets, ...bg, ...fishTg] }, fishArea, weather, region, rnd, level: o.level ?? S.sim.level, route };
}

/* 교육 과정 중에 연 시나리오는 이어 하기 저장·시나리오 기록을 건드리지 않음 */
const eduOn = () => !!(window.RadarEdu && window.RadarEdu.active && window.RadarEdu.active());
/* 해역(해안선)을 받는 동안: '해역 준비 중' 표시. 그 사이 들어온 시작은 버리지 않고 앞 시작이 끝난 뒤 차례로(시나리오 두 개가 함께 돌지 않게) */
let preparing = false, queue = Promise.resolve(), startGen = 0, lastStarted = null; // startGen: 마지막 시작 요청 번호(앞 요청은 준비가 끝나도 버림)
function loadNote(on) { let n = document.getElementById('loadNote'); if (!on) { if (n) n.remove(); return; } if (!n) { n = document.createElement('div'); n.id = 'loadNote'; n.className = 'load-note'; n.setAttribute('role', 'status'); document.getElementById('app').append(n); } n.textContent = lang() === 'en' ? 'Preparing the sea area…' : '해역 준비 중…'; }
function runScenario(scn, o = {}) { loadNote(true); const my = ++startGen, w0 = window.Radar.world; const p = queue.then(() => runScenario1(scn, o, my, w0)); /* 누르자마자 '해역 준비 중' */ queue = p.catch(() => {}); return p; }
async function runScenario1(scn, o = {}, my = startGen, w0 = window.Radar.world) {
  const R = window.Radar, en = lang() === 'en';
  if (my !== startGen) return; preparing = true; loadNote(true);
  let pr; try { pr = await prepare(scn, o); } finally { preparing = false; if (my === startGen) loadNote(false); }
  /* 준비하는 동안 더 새 시작을 골랐거나, 다른 세계(교육·이어 하기)가 시작됐거나, 시작 화면을 다시 열었으면 이 시작은 버림 */
  const sd = document.getElementById('startDlg'); if (my !== startGen || (R.world !== w0 && R.world !== lastStarted) || (sd && sd.open)) { if (my === startGen) loadNote(false); return; }
  lastResult = null; current = scn;
  const def = pr.def; R.setPaused(false);
  const where = pr.region ? ` · ${tl(pr.region)}` : '';
  const nm = (L) => (o.free ? (L === 'en' ? 'Free navigation' : '자유 항해') : scn.portId || scn.sgId ? scn[L] : `${scn.id} · ${scn[L]}`) + (pr.region ? ` · ${pr.region[L] ?? pr.region.ko}` : ''); /* 헤더 이름: 언어를 바꾸면 따라 바뀜 */
  R.startWorld({ name: (o.free ? (en ? 'Free navigation' : '자유 항해') : scn.portId || scn.sgId ? tl(scn) : `${scn.id} · ${tl(scn)}`) + where, nameL: { ko: nm('ko'), en: nm('en') }, own: def.own, targets: def.targets, weather: pr.weather, aids: def.aids, marks: def.marks || [], needsCoast: !!scn.needsCoast || !!scn.portId || !!scn.sgId, traffic: { level: pr.level }, route: pr.route, save: !eduOn() && scn.save !== false, scnId: o.free ? null : scn.id, portId: def.portId, sgId: def.sgId, level: def.sgId ? def.level : undefined, mode: def.mode, seed: def.seed, coastOverride: def.coastOverride, landFine: def.landFine, iala: def.iala, fishArea: pr.fishArea });
  lastStarted = R.world; // 앞서 시작된 우리 시나리오는 '다른 세계'로 치지 않음
  R.setWeatherRun(createWeatherRun({ rnd: pr.rnd, enabled: S.sim.weatherOn && !scn.sgId, cap: WX_CAP[pr.level] || WX_CAP.hard })); /* 싱가포르: 날씨 변화 없음 */
  if (scn.portId) { applyPreset(S, 'HARBOR'); R.setRange(1.5); } /* 히든 시나리오: 맞춤 영상 HARBOR(GAIN 55) → 아래에서 GAIN 0으로 */
  if (scn.sgId) R.setRange(6); /* 혼잡 해역: 6 NM에서 시작 */
  R.setRadar('stby'); /* 어떻게 시작하든 STBY(송신 → 예열 5초) */
  S.ctrl.gain = 0; if (S.ctrl.ace) S.ctrl.ace = false; /* GAIN 0에서 시작: 송신 뒤 GAIN을 올리며 영상이 살아나는 것을 직접 보게 */
  if (scn.message) R.ais().addMessage({ ...scn.message, t: 0 });
  if (o.free) { curLog = null; R.setLog(null); R.setScenarioTick(null); return; } // 자유 항해: 지난 시나리오 기록을 끝내지 않게
  if (scn.portId) { attachPortEval(def); if (!o.skipBrief) showPortBrief(scn); return; }
  if (scn.sgId) { attachSgEval(def); if (!o.skipBrief) showSgBrief(def); return; }
  attachEval(def);
  if (!o.skipBrief) showBrief(scn);
}
/* 브리핑(시작할 때, 헤더의 시나리오 이름을 눌러 다시 볼 때). 열려 있는 동안 정지 */
function showBrief(scn) {
  if (scn.portId) return showPortBrief(scn);
  if (scn.sgId) return showSgBrief(scn);
  const R = window.Radar, en = lang() === 'en', again = !!(R.world && R.world.t > 1), was = again && R.isPaused(), fishLv = !!(R.world && R.world.def.traffic && R.world.def.traffic.level === 'fish');
  {
    R.setPaused(true);
    const d = ownDlg('briefDlg', `${scn.id} · ${tl(scn)}`, `<p class="rule-chip">COLREG ${scn.rule}</p><p>${esc(tl(scn.brief))}</p><p class="small">${en ? 'Pass: no collision (within 0.03 NM) and no grounding during the 30-minute scenario. The closest distance and how often and how long scenario ships came within 0.3 NM are shown in the result but not graded. Surrounding traffic keeps clear of you on its own.' + (fishLv ? ' Fishing boats do not keep clear of you.' : '') : '합격: 30분 동안 충돌(0.03 NM 이내)·좌초가 없으면 돼요. 가장 가까운 거리와 상대선이 0.3 NM 안에 들어온 횟수·시간은 결과에 보여 주지만 합격 판정에는 넣지 않아요. 주변 배(난이도)는 자선을 알아서 피해요.' + (fishLv ? ' 어선은 자선을 피하지 않아요.' : '')}${fishLv ? (en ? ' In Fishing fleet, fouling a net also fails.' : ' 어선 다수에서는 어망에 걸려도 불합격이에요.') : ''}</p>`, `<button class="btn pri" type="button" data-go="1">${again ? (en ? 'Continue' : '계속') : en ? 'Start' : '시작'}</button>`);
    d.onclick = (e) => { if (e.target.closest('[data-go]') || e.target.closest('[data-x]')) d.close(); };
    d.onclose = () => R.setPaused(was); // 다시 볼 때 미리 일시정지해 두었으면 그대로
  }
}

/* 기록·평가를 붙임(새로 시작할 때, 이어 하기로 돌아올 때 init = 저장된 기록) */
function attachEval(def, init = null) {
  const R = window.Radar, lv = R.world && R.world.def.traffic && R.world.def.traffic.level, log = createLog({ ...def, level: lv }, init); curLog = log; let lastS = -1;
  R.setLog((w) => { if (w.t - lastS >= 1) { lastS = w.t; log.sample(w); } }, () => log.dump());
  R.setScenarioTick((w) => {
    if (lastResult) return; const r = log.result();
    if (r.collision || r.grounding || r.netFoul || w.t >= def.durationMin * 60) finish(evaluate(r)); /* 30분까지 진행(상대선이 지나가도 일찍 끝내지 않음, 사용자 결정) */
  });
}
/* 이전 항해 이어 하기: 시나리오 도중이었으면 평가를 이어서 붙임 */
export function resumeVoyage() {
  const R = window.Radar; lastResult = null; curLog = null; current = null;
  const s = R.resume(); if (!s) return false;
  const scn = s.scn && SCENARIOS.find((x) => x.id === s.scn);
  if (scn) { current = scn; attachEval({ ...scn, ...R.world.def, rule: scn.rule, durationMin: Math.max(scn.durationMin, Math.ceil((R.world.t || 0) / 60) + 1), own: scn.own }, s.log); } /* 예전 저장본(35분 시나리오)이 30분을 넘겼으면 1분 더 보여 준 뒤 결과 */
  return true;
}
/* 시나리오별 지난 결과(시작 화면 카드에 표시). best = 합격한 것 중 가장 가까운 거리가 가장 큰 값 */
const REC_KEY = 'radar-results';
export function records() { try { return JSON.parse(localStorage.getItem(REC_KEY) || '{}') || {}; } catch (e) { return {}; } }
export function saveRecord(id, r, lv) { try { const all = records(), old = all[id] || {}, nm = r.minRange ? r.minRange.nm : null; all[id] = { pass: r.pass, nm, warnN: r.warnN || 0, lv, d: Date.now(), n: (old.n || 0) + 1, best: r.pass && nm != null ? Math.max(old.best || 0, nm) : old.best || null }; localStorage.setItem(REC_KEY, JSON.stringify(all)); } catch (e) {} }
function finish(r) {
  const R = window.Radar, en = lang() === 'en'; lastResult = r; if (current && current.id && current.id !== 'FREE' && !eduOn()) saveRecord(current.id, r, (R.world && R.world.def.traffic && R.world.def.traffic.level) || 'none'); R.setScenarioTick(null); R.setLog(null); R.setPaused(true); if (R.world) R.world.def.scnId = null; // 끝난 시나리오는 이어 하기에서 다시 평가하지 않음
  const g = r.minRange && R.world.targets.find((x) => x.id === r.minRange.id), nm = g ? (g.name || (en ? 'fishing boat' : '어선')) : '-';
  const fa = r.firstAction;
  const html = `<div class="result ${r.pass ? 'ok' : 'ng'}"><b class="verdict">${r.pass ? (en ? 'PASS' : '합격') : en ? 'NOT PASSED' : '불합격'}${r.pass && r.warnN ? `<small class="vwarn">${en ? ' · rule check' : ' · 규칙 주의'}</small>` : ''}</b>
    <dl class="kv"><dt>${en ? 'Closest approach' : '가장 가까이 지난 거리'}</dt><dd>${r.minRange ? r.minRange.nm.toFixed(2) + ' NM' : '-'} · ${esc(nm)} · ${r.minRange ? mmss(r.minRange.t) : ''}</dd>
    ${r.bgMin ? `<dt>${en ? 'Closest surrounding ship (not graded)' : '주변 배와 가장 가까이(참고)'}</dt><dd>${r.bgMin.nm.toFixed(2)} NM · ${esc(r.bgMin.name || (en ? 'no AIS' : 'AIS 없는 배'))} · ${mmss(r.bgMin.t)}</dd>` : ''}
    <dt>${en ? 'First action' : '첫 조치'}</dt><dd>${fa ? `${mmss(fa.t)} · TCPA ${fa.tcpa != null ? fa.tcpa.toFixed(1) + ' min' : '-'} · ${fa.rng != null ? fa.rng.toFixed(2) + ' NM' : ''} · ${fa.dHdg >= 0 ? (en ? 'stbd ' : '우현 ') : en ? 'port ' : '좌현 '}${Math.abs(fa.dHdg).toFixed(0)}°${fa.dSpd < -0.5 ? ` · ${fa.dSpd.toFixed(1)} kn` : ''}` : en ? 'none' : '없음'}</dd>
    <dt>${en ? 'Within 0.3 NM (not graded)' : '0.3 NM 안 접근(참고)'}</dt><dd>${r.near03 && r.near03.n ? `${r.near03.n}${en ? ' time(s)' : '회'} · ${en ? 'total ' : '총 '}${mmss(r.near03.sec)}` : en ? 'none' : '없음'}</dd>
    <dt>${en ? 'Collision / grounding / net' : '충돌 / 좌초 / 어망'}</dt><dd>${r.collision ? (en ? 'collision' : '충돌') : '-'} / ${r.grounding ? (en ? 'grounded' : '좌초') : '-'} / ${r.netFoul ? `NET ${r.netFoul.net}` : '-'}</dd></dl>
    <ul class="notes">${r.notes.map((n) => `<li${n.warn ? ' class="warn"' : ''}>${esc(tl(n))}</li>`).join('')}</ul></div>`;
  const d = ownDlg('resDlg', en ? 'Result' : '결과', html, `<button class="btn" type="button" data-r="again">${en ? 'Try again' : '다시 하기'}</button><button class="btn" type="button" data-r="menu">${en ? 'Scenarios' : '시나리오 목록'}</button><button class="btn pri" type="button" data-r="cont">${en ? 'Keep sailing' : '계속 항해'}</button>`);
  let next = null;
  d.onclose = () => { if (next === 'again') runScenario(current); else if (next === 'menu') openStart({ was: false }); else R.setPaused(false); next = null; };
  d.onclick = (e) => { if (e.target.closest('[data-x]')) { d.close(); return; } const b = e.target.closest('[data-r]'); if (!b) return; next = b.dataset.r === 'cont' ? null : b.dataset.r; d.close(); };
}

/* ---- 히든 시나리오(이스터에그 → 부산 북항 입출항) ---- */
const PORT_LV = ['easy', 'medium', 'hard'];
let portLevel = 'medium';
const ATTR = () => (lang() === 'en' ? 'Busan coastline & breakwaters: © OpenStreetMap contributors (ODbL). Some aids to navigation are a training layout, not for navigation.' : '부산항 해안선·방파제: © OpenStreetMap contributors (ODbL). 항로 표지 일부는 훈련용 가상 배치이며 항해용이 아님.');
export function startPort(mode, level = portLevel, o = {}) {
  const tu = window.Tutor; if (tu && tu.stop) tu.stop(); /* 교육(과정 목록만 열린 경우 포함)을 끝내고 시작 */
  const def = portDef('BUSAN', mode, level, o.seed ?? ((Math.random() * 1e9) >>> 0));
  return runScenario(def, { ...o, level });
}
export function openPortMenu(o = {}) {
  const R = window.Radar, en = lang() === 'en', recs = records(), P = PORTS.BUSAN;
  const LVn = (l) => (LVL[l] || LVL.medium)[en ? 1 : 0];
  const rec = (id) => { const r = recs[id]; if (!r) return ''; return `<span class="rec ${r.pass ? 'ok' : 'ng'}">${r.pass ? (en ? '✓ PASS' : '✓ 합격') : en ? '✗ not passed' : '✗ 불합격'} · ${r.nm != null ? r.nm.toFixed(2) + ' NM' : '-'} · ${esc(LVn(r.lv))}</span>`; };
  const card = (m) => `<button type="button" class="scard" data-port="${m}"><span class="sid">${m === 'IN' ? (en ? 'ARR' : '입항') : en ? 'DEP' : '출항'}</span><b>${esc(tl(P))} ${m === 'IN' ? (en ? 'arrival' : '입항') : en ? 'departure' : '출항'}</b><span class="sb">${m === 'IN' ? (en ? 'From WP.17 off Oryukdo through the breakwater entrance to the turning basin (stop at 3 kn or less).' : '오륙도 바깥 WP.17에서 방파제 입구를 지나 선회장까지(3 kn 이하로 정지).') : en ? 'From the turning basin out through the entrance, past the pilot station.' : '선회장에서 출발해 방파제 입구를 지나 도선점 바깥까지.'}</span>${rec('PORT-BUSAN-' + m)}</button>`;
  const html = `<div class="start"><p class="lead">${en ? `Narrow-water radar practice at 0.75–1.5 NM. Pass: no grounding or collision, other vessels at ${PORT_PASS_NM} NM or more, never off the channel for over 30 s, and arrive within the time limit.` : `좁은 항내에서 0.75~1.5 NM 거리로 레이더를 쓰는 연습이에요. 합격: 좌초·충돌 없이, 상대선과 ${PORT_PASS_NM} NM 이상, 항로를 30초 넘게 벗어나지 않고, 제한 시간 안에 도착.`}</p>
    <div class="lvl" role="group" aria-label="${en ? 'Difficulty' : '난이도'}"><b>${en ? 'Difficulty (traffic)' : '난이도(교통량)'}</b>${PORT_LV.map((l) => `<button type="button" class="btn${portLevel === l ? ' on' : ''}" aria-pressed="${portLevel === l}" data-plv="${l}">${LVn(l)}</button>`).join('')}</div>
    <div class="scards">${card('IN')}${card('OUT')}</div><p class="small attr">${esc(ATTR())}</p></div>`;
  const was = o.was ?? (R.isPaused ? R.isPaused() : false); R.setPaused(true); /* 결과 창에서 왔으면 닫을 때 진행(결과 창의 정지를 물려받지 않음) */
  const d = ownDlg('portDlg', en ? 'Hidden scenario' : '히든 시나리오', html, ''); let starting = false;
  d.onclose = () => { if (!starting) R.setPaused(was); };
  d.onclick = (e) => {
    if (e.target.closest('[data-x]')) { d.close(); return; }
    const lv = e.target.closest('[data-plv]'); if (lv) { portLevel = lv.dataset.plv; d.querySelectorAll('[data-plv]').forEach((b) => { b.classList.toggle('on', b === lv); b.setAttribute('aria-pressed', String(b === lv)); }); return; }
    const c = e.target.closest('[data-port]'); if (c) { starting = true; d.close(); startPort(c.dataset.port, portLevel); }
  };
  return d;
}
function showPortBrief(def) {
  const R = window.Radar, en = lang() === 'en', again = !!(R.world && R.world.t > 1), was = again && R.isPaused(); R.setPaused(true);
  const body = `<p class="rule-chip">COLREG 9 · IALA B</p><p>${def.mode === 'IN' ? (en ? 'Arrival: WP.17 → 348° → pilot station → 287° → B/W → 305° → turning basin. Stop in the basin at 3 kn or less.' : '입항: WP.17 → 348° → 도선점 → 287° → B/W → 305° → 선회장. 선회장 원 안에서 3 kn 이하로 멈추면 끝이에요.') : en ? 'Departure: turning basin → 125° → B/W → 107° → pilot station → 168°. Ends 1 NM past the pilot station.' : '출항: 선회장 → 125° → B/W → 107° → 도선점 → 168°. 도선점을 지나 1 NM 가면 끝이에요.'}</p>
    <p>${en ? 'Tips: true motion (TM) with North-up is easier here. Keep to the starboard side, use PI lines for the channel and VRM for the breakwaters. Entrance: red light (Middle B/W) and green light (Jodo B/W). Map: dashed channel limits and waypoints (MAP: CHANNEL).' : '도움말: 진운동(TM)·N.Up이 편해요. 항로 오른쪽으로 붙어 가고, PI 선으로 항로를, VRM으로 방파제 거리를 지켜보세요. 입구: 빨강 등(중앙 방파제)·초록 등(조도 방파제). 레이더 맵에 항로 경계(점선)와 변침점이 나와요(메뉴 「맵: 항로」).'}</p>
    <p class="small">${en ? `Pass: no grounding/collision, other vessels ≥ ${PORT_PASS_NM} NM, never off the channel > 30 s, arrive within ${def.durationMin} min. PI line colours follow IALA B for this scenario.` : `합격: 좌초·충돌 없음, 상대선 ${PORT_PASS_NM} NM 이상, 항로 이탈 30초 이내, ${def.durationMin}분 안에 도착. 이 시나리오 동안 PI 선 색은 IALA B(한국)로 바꿔요.`}</p><p class="small attr">${esc(ATTR())}</p>`;
  const d = ownDlg('briefDlg', tl(def), body, `<button class="btn pri" type="button" data-go="1">${again ? (en ? 'Continue' : '계속') : en ? 'Start' : '시작'}</button>`);
  d.onclick = (e) => { if (e.target.closest('[data-go]') || e.target.closest('[data-x]')) d.close(); };
  d.onclose = () => R.setPaused(was);
}
function attachPortEval(def) {
  const R = window.Radar, log = createPortLog(PORTS[def.portId], def.mode); curLog = log; let lastS = -1;
  R.setLog((w) => { if (w.t - lastS >= 1) { lastS = w.t; log.sample(w); } }, null);
  R.setScenarioTick(() => { if (lastResult) return; const r = log.result(); if (r.arrived || r.collision || r.grounding || r.timeout) finishPort(evaluatePort(r)); });
}
function finishPort(r) {
  const R = window.Radar, en = lang() === 'en', def = current; lastResult = r;
  if (def && !eduOn()) saveRecord(def.id, { pass: r.pass, minRange: r.minRange, warnN: r.warnN }, def.level);
  R.setScenarioTick(null); R.setLog(null); R.setPaused(true); if (R.world) R.world.def.scnId = null;
  const g = r.minRange && R.world.targets.find((x) => x.id === r.minRange.id), nm = g ? g.name || g.id : '-';
  const html = `<div class="result ${r.pass ? 'ok' : 'ng'}"><b class="verdict">${r.pass ? (en ? 'PASS' : '합격') : en ? 'NOT PASSED' : '불합격'}${r.pass && r.warnN ? `<small class="vwarn">${en ? ' · rule check' : ' · 규칙 주의'}</small>` : ''}</b>
    ${r.reasons.length ? `<ul class="notes">${r.reasons.map((x) => `<li class="warn">${esc(tl(x))}</li>`).join('')}</ul>` : ''}
    <dl class="kv"><dt>${en ? 'Off the channel' : '항로 이탈'}</dt><dd>${r.off.n ? `${r.off.n}${en ? ' time(s)' : '회'} · ${en ? 'longest' : '가장 길게'} ${mmss(r.off.longestS)} · ${en ? 'max XTD' : '최대 XTD'} ${r.off.maxXtd.toFixed(2)} NM` : en ? 'none' : '없음'}</dd>
    <dt>${en ? 'Closest other vessel' : '상대선과 가장 가까이'}</dt><dd>${r.minRange ? `${r.minRange.nm.toFixed(2)} NM · ${esc(nm)} · ${mmss(r.minRange.t)}` : '-'}</dd>
    <dt>${en ? 'Within 0.3 NM (not graded)' : '0.3 NM 안 접근(참고)'}</dt><dd>${r.near03 && r.near03.n ? `${r.near03.n}${en ? ' time(s)' : '회'} · ${en ? 'total ' : '총 '}${mmss(r.near03.sec)}` : en ? 'none' : '없음'}</dd>
    <dt>${en ? 'Max speed (recorded)' : '최대 속력(기록)'}</dt><dd>${r.maxSog.toFixed(1)} kn</dd>
    <dt>${en ? 'Waypoints' : '변침점 통과'}</dt><dd>${r.wpTimes.map((w) => `${esc(w.name)} ${mmss(w.t)}`).join(' · ') || '-'}${r.arrived ? ` · ${en ? 'arrived' : '도착'} ${mmss(r.arriveT)}` : ''}</dd>
    <dt>${en ? 'Collision / grounding' : '충돌 / 좌초'}</dt><dd>${r.collision ? (en ? 'collision' : '충돌') : '-'} / ${r.grounding ? (en ? 'grounded' : '좌초') : '-'}</dd></dl>
    <ul class="notes">${r.notes.map((n) => `<li${n.warn ? ' class="warn"' : ''}>${esc(tl(n))}</li>`).join('')}</ul><p class="small attr">${esc(ATTR())}</p></div>`;
  const d = ownDlg('resDlg', en ? 'Result' : '결과', html, `<button class="btn" type="button" data-r="again">${en ? 'Try again' : '다시 하기'}</button><button class="btn" type="button" data-r="menu">${en ? 'Hidden scenarios' : '히든 시나리오'}</button><button class="btn pri" type="button" data-r="cont">${en ? 'Keep sailing' : '계속 항해'}</button>`);
  let next = null;
  d.onclose = () => { if (next === 'again') startPort(def.mode, def.level); else if (next === 'menu') openPortMenu({ was: false }); else R.setPaused(false); next = null; };
  d.onclick = (e) => { if (e.target.closest('[data-x]')) { d.close(); return; } const b = e.target.closest('[data-r]'); if (!b) return; next = b.dataset.r === 'cont' ? null : b.dataset.r; d.close(); };
}

/* ---- 싱가포르 해협 통항(혼잡 해역, 시작 화면 카드) ---- */
const SG_LV = ['normal', 'hard'], SG_LV_KEY = 'radar-sg-level';
const SG_LVN = { normal: ['보통', 'Normal'], hard: ['어려움', 'Hard'] };
let sgLvMem = null; /* 저장소가 막혀도(사생활 모드 등) 고른 난이도를 이번 세션 동안 기억 */
function sgLevel() { if (sgLvMem) return sgLvMem; try { const v = localStorage.getItem(SG_LV_KEY); return SG_LV.includes(v) ? v : 'normal'; } catch (e) { return 'normal'; } }
function setSgLevel(v) { sgLvMem = SG_LV.includes(v) ? v : 'normal'; try { localStorage.setItem(SG_LV_KEY, sgLvMem); } catch (e) {} }
/* 시드 칸: 비면 null(무작위), 아니면 0~999999999 정수(ECDIS와 같은 범위) */
function sgSeedIn(el) { const v = el ? String(el.value).trim() : ''; return v === '' ? null : Math.max(0, Math.min(999999999, Math.round(+v) || 0)); }
const SG_ATTR = () => (lang() === 'en' ? 'Singapore Strait coastline & traffic lanes: © OpenStreetMap contributors (ODbL). Sector limits: MPA VTIS. Training layout, not for navigation.' : '싱가포르 해협 해안선·통항로: © OpenStreetMap contributors (ODbL). Sector 경계: MPA VTIS. 훈련용이며 항해용이 아님.');
function sgCardHtml(en, recs) {
  const lv = sgLevel(), r = recs.SG, LVn = (l) => (SG_LVN[l] || SG_LVN.normal)[en ? 1 : 0];
  const rec = r ? `<span class="rec ${r.pass ? 'ok' : 'ng'}">${r.pass ? (en ? '✓ PASS' : '✓ 합격') : en ? '✗ not passed' : '✗ 불합격'} · ${r.nm != null ? r.nm.toFixed(2) + ' NM' : '-'} · ${esc(LVn(r.lv))}</span>` : '';
  return `<div class="sgbox"><button type="button" class="scard" data-start="sg"><span class="sid">SG</span><b>${en ? 'Congested waters: Singapore Strait transit' : '혼잡해역 통항: 싱가포르 해협'}</b><span class="rule">COLREG 10 · IALA A</span><span class="sb">${en ? 'Westbound through the traffic separation scheme from 5 NM before Sector 9 to the western limit of Sector 7, among dozens of ships, ferries and small craft.' : 'Sector 9 진입 5 NM 전부터 Sector 7 서쪽 경계까지 통항 분리 방식(TSS)을 따라 서쪽으로. 상선·페리·소형선 수십 척 사이를 지나가요.'}</span>${rec}</button>
    <div class="lvl" role="group" aria-label="${en ? 'Singapore difficulty' : '싱가포르 난이도'}"><b>${en ? 'Difficulty' : '난이도'}</b>${SG_LV.map((l) => `<button type="button" class="btn${lv === l ? ' on' : ''}" aria-pressed="${lv === l}" data-sglv="${l}">${LVn(l)}</button>`).join('')}<label class="sgseed">${en ? 'Seed' : '시드'} <input type="number" id="sgSeed" min="0" max="999999999" step="1" inputmode="numeric" placeholder="${en ? 'blank = random' : '비우면 무작위'}" style="width:130px"></label><span class="small">${en ? 'The same seed gives the same traffic as the ECDIS simulator.' : '같은 시드면 ECDIS 시뮬레이터와 같은 교통이 나와요.'}</span></div></div>`;
}
export function startSg(level = sgLevel(), o = {}) {
  const tu = window.Tutor; if (tu && tu.stop) tu.stop(); /* 교육(과정 목록만 열린 경우 포함)을 끝내고 시작 */
  const def = sgDef(SG_LV.includes(level) ? level : 'normal', o.seed ?? ((Math.random() * 1e9) >>> 0));
  return runScenario(def, { ...o, level: def.level });
}
function showSgBrief(def) {
  const R = window.Radar, en = lang() === 'en', again = !!(R.world && R.world.t > 1), was = again && R.isPaused(); R.setPaused(true);
  const curTxt = (d, en) => { const c = (d.weather && d.weather.current) || { set: 0, drift: 0 }; return c.drift >= 0.05 ? `${en ? 'set' : '방향'} ${String(Math.round(c.set)).padStart(3, '0')}° ${c.drift.toFixed(1)} kn` : en ? 'slack water now' : '이번에는 거의 없음'; };
  const hard = def.level === 'hard';
  const body = `<p class="rule-chip">COLREG 10 · IALA A · ${esc((SG_LVN[def.level] || SG_LVN.normal)[en ? 1 : 0])} · ${en ? 'Seed' : '시드'} ${def.seed}</p>
    <p>${en ? 'Leg: start 5 NM before entering Sector 9 and follow the westbound lane through Sectors 9, 8 and 7. The run ends when you cross the western limit of Sector 7 (Tg Piai – P. Karimun Kecil).' : '구간: Sector 9 진입 5 NM 전에서 출발해 서행 통항로를 따라 Sector 9 → 8 → 7을 지나요. Sector 7 서쪽 경계(Tg Piai – P. Karimun Kecil)를 넘으면 끝이에요.'}</p>
    <p>${en ? 'Grading: a collision (within ' + COLLIDE_NM + ' NM), grounding, or sailing against the lane flow for more than 30 s fails. A round turn inside a lane can count as wrong-way. Separation-zone entries and approaches within 0.5 NM are recorded only.' : '판정: 충돌(' + COLLIDE_NM + ' NM 이내)·좌초·통항로 역방향 30초 초과는 불합격이에요. 통항로 안에서 원 선회(360°)를 하면 역방향으로 판정될 수 있어요. 분리대 진입과 0.5 NM 안 접근은 결과에 기록만 해요.'}</p>
    <p>${hard ? (en ? 'No merchant ship gives way to you.' : '모든 상선이 피하지 않아요.') : en ? 'Some ships may not follow the rules.' : '일부 선박은 항법을 지키지 않을 수 있어요.'} ${en ? 'Small fishing boats and craft do not give way. Ferries and tugs cross the lanes.' : '소형 어선·보트는 피하지 않아요. 페리·예인선이 통항로를 가로질러요.'}</p>
    <p class="small">${en ? 'Clear weather with a tidal current (' + curTxt(def, true) + ', set by the seed, up to 2 kn); weather changes are off in this mode. The current sets every ship alike; correct your heading to keep to the track. The radar map (MAP: CHANNEL) shows the lanes, separation zones, Sector limits and your planned route (WPT). The same seed gives the same traffic as the ECDIS simulator.' : '맑음 고정에 조류(' + curTxt(def, false) + ', 시드로 정해지고 최대 2 kn)가 있고, 이 모드에서는 날씨 변화가 꺼져요. 조류는 모든 배를 똑같이 밀어요. 항적을 지키려면 선수 방위를 보정하세요. 레이더 맵(메뉴 「맵: 항로」)에 통항로·분리대·Sector 경계와 계획 항로(WPT)가 나와요. 같은 시드면 ECDIS 시뮬레이터와 같은 교통이에요.'}</p><p class="small attr">${esc(SG_ATTR())}</p>`;
  const d = ownDlg('briefDlg', tl(def), body, `<button class="btn pri" type="button" data-go="1">${again ? (en ? 'Continue' : '계속') : en ? 'Start' : '시작'}</button>`);
  d.onclick = (e) => { if (e.target.closest('[data-go]') || e.target.closest('[data-x]')) d.close(); };
  d.onclose = () => R.setPaused(was);
}
/* 기록: 엔진 소단계(≤0.2 s)마다 표본(×32에서도 0.03 NM 충돌을 건너뛰지 않게), 끝나면 바로 결과(정지가 소단계 반복을 멈춤) */
function attachSgEval(def) {
  const R = window.Radar, log = createSgLog({ level: def.level, collideNM: COLLIDE_NM }); curLog = log;
  sgNames = new Map(); /* id → 결과에 보일 이름(멀어져 목록에서 빠진 배도). AIS 없는 배는 이름을 숨김 */
  R.setLog((w) => {
    if (lastResult) return;
    for (const g of w.targets) if (!sgNames.has(g.id)) sgNames.set(g.id, g.ais !== false && g.name ? g.name : null);
    if (log.sample({ t: w.t, own: { lat: w.own.lat, lon: w.own.lon, hdg: w.own.hdg, cog: w.own.cog, sog: w.own.sog, stw: w.own.stw }, targets: w.targets })) finishSg(log.result()); /* 표본은 id·lat·lon·ignoresRules만 읽음 */
  }, null);
  R.setScenarioTick(null);
}
function finishSg(r) {
  const R = window.Radar, en = lang() === 'en', def = current, ev = evaluateSg(r); lastResult = { ...ev, r };
  if (def && !eduOn()) saveRecord('SG', { pass: ev.pass, minRange: r.minD != null ? { nm: r.minD } : null, warnN: 0 }, def.level);
  R.setScenarioTick(null); R.setLog(null); R.setPaused(true); if (R.world) R.world.def.scnId = null;
  const who = r.minWith && sgNames && sgNames.has(r.minWith) ? sgNames.get(r.minWith) || (en ? 'no AIS' : 'AIS 없는 배') : null;
  const half = (v) => { const p = String(v).split(' / '); return p.length === 2 ? p[en ? 1 : 0] : String(v); };
  const rows = ev.rows.slice(1).map(([ko, enL, v]) => `<dt>${esc(en ? enL : ko)}</dt><dd>${esc(half(who && r.minWith ? String(v).replace(r.minWith, who) : v))}</dd>`).join('') + (def && def.seed != null ? `<dt>${en ? 'Seed' : '시드'}</dt><dd>${esc(String(def.seed))}</dd>` : ''); /* 같은 시드면 ECDIS와 같은 교통, 다시 하기도 같은 시드 */
  const html = `<div class="result ${ev.pass ? 'ok' : 'ng'}"><b class="verdict">${ev.pass ? (en ? 'PASS' : '합격') : en ? 'NOT PASSED' : '불합격'}</b>
    <p>${esc(en ? ev.reasonEn : ev.reasonKo)}</p><dl class="kv">${rows}</dl><p class="small attr">${esc(SG_ATTR())}</p></div>`;
  const d = ownDlg('resDlg', en ? 'Result' : '결과', html, `<button class="btn" type="button" data-r="again">${en ? 'Try again' : '다시 하기'}</button><button class="btn pri" type="button" data-r="menu">${en ? 'Start screen' : '시작 화면'}</button>`);
  let next = null;
  d.onclose = () => { if (next === 'again') startSg(def.level, { seed: def.seed }); else if (next === 'menu') openStart({ was: false }); else R.setPaused(false); next = null; }; /* 다시 하기 = 같은 시드·같은 난이도(R13) */
  d.onclick = (e) => { if (e.target.closest('[data-x]')) { d.close(); return; } const b = e.target.closest('[data-r]'); if (!b) return; next = b.dataset.r; d.close(); };
}
