/* 화면 틀: 헤더·빠른 조작 막대·PPI 상자·오른쪽 정보창·메뉴·커서 메뉴·이스터에그
   main.js가 actions(조작 함수)와 refresh(data)로 값을 넘긴다. */
import { S, saveSettings, emit } from './state.js';
import { MENU, getPath, setPath } from './menu.js';
import { t, tl, lang } from './i18n.js';
import { BP_LOGO } from './logo.js';
import { VERSION, PATCH_NOTES } from './version.js';

const $ = (q, r = document) => r.querySelector(q);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const P = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const ICON = {
  tx: P('<path d="M12 3v8"/><path d="M6.3 6.3a8 8 0 1 0 11.4 0"/>'),
  mode: P('<circle cx="12" cy="12" r="9"/><path d="M12 6.5l3 8-3-2-3 2z"/>'),
  motion: P('<path d="M4 12h13"/><path d="M13 7l5 5-5 5"/><circle cx="5" cy="12" r="1.5"/>'),
  off: P('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="15" r="2.2"/><path d="M9 3v4M9 19v2M3 15h3M12 15h9"/>'),
  preset: P('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  trail: P('<circle cx="18" cy="6" r="2.2"/><path d="M14.5 9.5l-1.5 1.5M10.5 13.5L9 15M6 18l-1 1" />'),
  pi: P('<path d="M6 21L15 3M11 21L20 3"/><circle cx="4" cy="12" r="1.3"/>'),
  az: P('<path d="M12 20L5.5 8.5a8 8 0 0 1 13 0z"/><path d="M8.5 13.5a5 5 0 0 1 7 0"/>'),
  pause: P('<path d="M9 5v14M15 5v14"/>'),
  speed: P('<path d="M4 6l7 6-7 6zM12 6l7 6-7 6z"/>'),
  mark: P('<path d="M12 3v18M12 3l7 4-7 4"/>'),
  wx: P('<path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z"/>'),
  pal: P('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  menu: P('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  conn: P('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v8M12 14v8M2 12h8M14 12h8"/>'),
  shot: P('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13.5" r="3.5"/>'),
  scn: P('<path d="M5 21V4h12l-2.5 4L17 12H5"/>'),
  help: P('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .9-1 1.6v.4"/><circle cx="12" cy="17" r=".6"/>'),
  fs: P('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  tune: P('<path d="M3 15c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/><path d="M12 3v4"/>'),
  pulse: P('<path d="M3 17h4V7h4v10h10"/>'),
  ir: P('<path d="M4 12h2M8 12h2M12 12h2M16 12h2M20 12h1"/><path d="M5 6l14 12"/>'),
  es: P('<path d="M4 12h16"/><path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>'),
  eav: P('<path d="M4 16c3-8 5-8 8 0s5 8 8 0" opacity=".45"/><path d="M4 12h16"/>'),
  ace: P('<path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/>'),
  hl: P('<path d="M12 3v18" stroke-dasharray="3 3"/><path d="M4 4l16 16"/>'),
  map: P('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  cureset: P('<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>'),
  ownais: P('<path d="M12 3l6 16-6-4-6 4z"/>'),
  aismsg: P('<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  mute: P('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/>'),
  panel: P('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>'),
};
/* 왼쪽 막대: 매뉴얼 1.4.1의 순서(위: 송신·튜닝·펄스·IR·ES·EAV·ACE / 아래: HL·MAP·CU/TM 리셋·자선 AIS·AIS 메시지·밝기).
   실제와 똑같지 않게 두 쌍만 한 칸씩 바꿈: 펄스↔튜닝, MAP↔HL. 그 아래는 시뮬레이터 전용 묶음 */
const QB_TOP = [['tx', 'q_tx'], ['tune', 'q_tune'], ['pulse', 'q_pulse'], ['ir', 'q_ir'], ['es', 'q_es'], ['eav', 'q_eav'], ['ace', 'q_ace']];
/* 아래 묶음: 실제(MAP·HL·CU/TM 리셋·자선 AIS·AIS·밝기·MARK)에서 MAP↔HL, CU/TM 리셋↔자선 AIS를 바꿈 */
const QB_BOT = [['hl', 'q_hl'], ['map', 'q_map'], ['ownais', 'q_ownais'], ['cureset', 'q_cureset'], ['aismsg', 'q_aismsg'], ['pal', 'q_pal'], ['mark', 'q_mark']];
const qbBtn = ([k, l]) => `<button type="button" class="qb" data-act="${k}" id="qb_${k}">${ICON[k]}<span data-t="${l}"></span><span class="qv" id="qv_${k}"></span></button>`;
/* 실제 레이더에 없는 시뮬레이터 전용 단추는 헤더에 */
/* 약자는 풀어 쓰고, 전체 이름은 title로 */
const ABBR = { HU: ['H.Up', 'Head Up'], NU: ['N.Up', 'North Up'], CU: ['C.Up', 'Course Up'], RM: ['R.Motion', 'Relative Motion'], TM: ['T.Motion', 'True Motion'] };
const HB = [['scn', 'q_scn'], ['pause', 'q_pause'], ['speed', 'q_speed'], ['wx', 'q_wx'], ['shot', 'q_shot']] // Conning 단추는 뺌(Conning 창은 늘 보이고 − 단추로 접고 펼침);

export function initUI(root, actions) {
  root.innerHTML = `
<header class="top">
  <div class="brand"><b data-t="brand"></b><span data-t="sub"></span></div>
  <button type="button" class="scn-chip" id="scnChip" data-act="brief" hidden></button>
  <div class="simbar" role="group" aria-label="시뮬레이터" data-al-en="Simulator">${HB.map(([k, l]) => `<button type="button" class="hb" data-act="${k}" id="hb_${k}">${ICON[k]}<span data-t="${l}"></span><span class="qv" id="hv_${k}"></span></button>`).join('')}</div>
  <div class="htools">
    <button class="hbtn rp-toggle" type="button" data-act="rp" aria-label="정보창" data-al-en="Info panel">${ICON.panel}</button>
    <button class="hbtn" type="button" id="hdrHelp" data-act="help" aria-label="도움말" data-al-en="Help" title="도움말">${ICON.help}</button>
    <div class="seg2" role="group" aria-label="Language"><button type="button" data-act="lang" data-v="ko">한</button><button type="button" data-act="lang" data-v="en">EN</button></div>
    <button class="hbtn" type="button" data-act="fs" aria-label="전체 화면" data-al-en="Full screen">${ICON.fs}</button>
    <button class="ver" type="button" id="verTop" aria-label="버전 ${VERSION}" data-al-en="Version ${VERSION}">v${VERSION}</button>
    <a class="bp-logo" id="bpLogo" href="https://teambypass.vercel.app/" title="Team Bypass" aria-label="Team Bypass 메인으로" data-al-en="Team Bypass home">${BP_LOGO}</a>
  </div>
</header>
<div class="main">
  <nav class="qbar" id="qbar" aria-label="빠른 조작" data-al-en="Quick controls"><div class="qgrp" id="qbTop">${QB_TOP.map(qbBtn).join('')}</div><div class="qsep"></div><div class="qgrp" id="qbBot">${QB_BOT.map(qbBtn).join('')}</div></nav>
  <section class="ppi-wrap" id="ppiWrap">
    <canvas id="cvEcho"></canvas><canvas id="cvOver" aria-label="레이더 화면" data-al-en="Radar display"></canvas>
    <button type="button" class="stby-hint" id="stbyHint" data-act="tx"></button>
    <div class="tl">
      <div class="row2"><div class="bx" id="bxRange" data-wheel="range" style="position:static"><span class="lb">RANGE</span><span class="big" id="vRange">-</span><span class="lb" id="vRing"></span><span class="pm"><button type="button" data-act="rangeUp" aria-label="범위 늘리기" data-al-en="Increase range">+</button><button type="button" data-act="rangeDn" aria-label="범위 줄이기" data-al-en="Decrease range">−</button></span><button type="button" class="whl" data-act="wheelRange" id="vWhl">휠</button></div>
      <div class="bx" id="bxRef" style="position:static"><span class="lb">REF POINT</span><button type="button" data-act="refpt" id="vRef">CCRP</button></div></div>
      <div class="bx" id="bxMode" style="position:static"><button type="button" data-act="mode" id="vOrient">HU</button><button type="button" data-act="motion" id="vMotion">RM</button><button type="button" data-act="band" id="vBand">X-BAND</button><button type="button" data-act="pulse" id="vPulse">M1</button></div>
      <div class="bx" id="bxPict" style="position:static;display:flex;gap:6px;align-items:center"><span class="lb">PICTURE</span><button type="button" data-act="preset" id="vPict">-</button><button type="button" data-act="off" id="vOff">OFF CENTER</button></div>
      <div class="bx" id="bxTx" style="position:static"><span class="dot"></span><span id="vTx">STBY</span></div>
      <div class="bx" id="bxPm" style="position:static"><button type="button" data-act="pm" id="vPm">PM TEST</button><div class="pmg" id="vPmG" hidden></div></div>
    </div>
    <div class="bx" id="bxInd" style="top:12px;left:50%;transform:translateX(-50%)" hidden></div>
    <div class="tr"><div class="bx" id="bxWatch" style="position:static" hidden><span class="lb">WATCH</span> <span class="vv" id="vWatch"></span></div><div class="bx" id="bxEcho" style="position:static">
      <div class="ctl" id="bxGain" data-wheel="gain"><span class="lb">GAIN</span><span class="bar"><i></i></span><span class="md"></span></div>
      <div class="ctl" id="bxSea" data-wheel="sea" data-act="seaAuto"><span class="lb">SEA</span><span class="bar"><i></i></span><span class="md"></span></div>
      <div class="ctl" id="bxRain" data-wheel="rain" data-act="rainAuto"><span class="lb">RAIN</span><span class="bar"><i></i></span><span class="md"></span></div>
      <div class="ctl" id="bxTune" data-wheel="tune" data-act="tuneAuto"><span class="lb">TUNE</span><span class="bar"><i></i></span><span class="md"></span></div>
      <div class="lb" id="vPreset" style="margin-top:4px"></div>
    </div><div class="bx" id="bxCursor" style="position:static"></div><div class="bx" id="bxMenu" style="position:static;display:flex;gap:6px;justify-content:flex-end"><button type="button" data-act="menu" data-t="q_menu"></button></div></div>
    <div class="bx" id="bxPi" style="left:12px;bottom:92px;display:flex;gap:6px;align-items:center"><button type="button" data-act="pi" id="vPi">PI</button><span class="vv" id="vPiB" data-wheel="piB" aria-label="PI BRG">-</span><span class="vv" id="vPiI" data-wheel="piI" aria-label="PI INTERVAL">-</span></div>
    <div class="bx" id="bxTgtTools" style="right:12px;bottom:92px;display:flex;gap:6px;align-items:center"><button type="button" data-act="trial" id="vTrial">TRIAL</button><button type="button" data-act="az" id="vAz">ACQ ZONE</button></div>
    <div class="bx bl" id="bxEbl"><div class="eb">
      <button type="button" class="tg" data-act="ebl1">EBL1</button><span class="vv" id="vEbl1" data-wheel="ebl1">-</span><button type="button" data-act="eblRef" id="vEblRef">T</button>
      <button type="button" class="tg" data-act="ebl2">EBL2</button><span class="vv" id="vEbl2" data-wheel="ebl2">-</span><span></span></div></div>
    <div class="bx br" id="bxVrm"><div class="eb">
      <button type="button" class="tg" data-act="vrm1">VRM1</button><span class="vv" id="vVrm1" data-wheel="vrm1">-</span><span class="lb" id="vTtg1"></span>
      <button type="button" class="tg" data-act="vrm2">VRM2</button><span class="vv" id="vVrm2" data-wheel="vrm2">-</span><span class="lb" id="vTtg2"></span></div></div>
    <div class="side side-l" id="sideL"></div><div class="side side-r" id="sideR"></div>
  </section>
  <aside class="rp" id="rp">
    <div class="sec" id="pnOwn"><h3><span data-t="own"></span><span class="num" id="vClock"></span></h3>
      <dl class="kv"><dt>HDG</dt><dd class="big" id="vHdg">-</dd><dt>STW</dt><dd id="vStw">-</dd><dt>SOG</dt><dd id="vSog">-</dd><dt>COG</dt><dd id="vCog">-</dd><dt>ROT</dt><dd id="vRot">-</dd><dt data-t="posn"></dt><dd id="vPos">-</dd><dt id="vWptL" data-t="nextWpt" hidden></dt><dd id="vWpt" hidden></dd><dt data-t="elapsed"></dt><dd id="vEl">-</dd></dl></div>
    <div class="sec" id="pnTgt"><h3><span data-t="tgt"></span></h3><div class="tslots" id="tSlots"></div></div>
    <div class="sec" id="pnTT"><h3><span data-t="ttais"></span><span class="num" id="vCounts"></span></h3><dl class="kv" id="vTT"></dl><div class="ttbtns"><button class="btn" type="button" data-act="tgtList" id="vTgtList" data-t="tgtList"></button><button class="btn" type="button" data-act="vecMode" id="vVec">VECTOR</button><span class="vect" role="group" aria-label="VECTOR TIME"><button class="btn" type="button" data-act="vecDn" aria-label="벡터 짧게" data-al-en="Shorter vector">−</button><span class="vv" id="vVecT" data-wheel="vecT" aria-label="VECTOR TIME">-</span><button class="btn" type="button" data-act="vecUp" aria-label="벡터 길게" data-al-en="Longer vector">+</button></span><button class="btn" type="button" data-act="trail" id="vTrail">TRAIL</button></div></div>
    <div class="sec" id="pnAlert"><h3><span data-t="alert"></span><span class="num" id="vAlN"></span></h3><div id="aBox"></div></div>
    <div id="connSlot"></div>
  </aside>
</div>
<div class="mpanel" id="menuPanel" hidden><header><span data-t="menuTitle"></span><button class="btn" type="button" data-act="menuClose" data-t="close"></button></header><div class="mtabs" id="mTabs"></div><div class="mlist" id="mList"></div></div>
<div class="cmenu" id="cmenu" hidden role="menu"></div>

<dialog id="genDlg"><div class="dlg-h"><span id="genT"></span><button class="btn" type="button" data-act="genClose" data-t="close"></button></div><div class="dlg-b" id="genB"></div><div class="dlg-f" id="genF"></div></dialog>
<div class="rotate" role="dialog" aria-modal="true" aria-labelledby="rotT"><div><svg class="rot-ic" viewBox="0 0 48 48" aria-hidden="true"><rect x="15" y="6" width="18" height="30" rx="3"/><path d="M8 30a16 16 0 0 0 14 12M40 18A16 16 0 0 0 26 6"/><path d="M22 42l-2-4 4-1M26 6l2 4-4 1"/></svg><b id="rotT" data-t="rotate"></b><p data-t="rotateSub"></p><button type="button" class="btn rot-ok" data-act="rotateOk" data-t="rotateOk"></button></div></div>`;

  let menuTab = MENU[0].id;
  /* 화면 읽기용 이름(aria-label)도 언어에 맞춰: data-al-en이 있는 요소는 처음 한국어 값을 기억해 두고 바꿔 끼움 */
  const applyAria = () => { const en = lang() === 'en'; for (const el of document.querySelectorAll('[data-al-en]')) { if (el.dataset.alKo === undefined) el.dataset.alKo = el.getAttribute('aria-label') || ''; el.setAttribute('aria-label', en ? el.dataset.alEn : el.dataset.alKo); if (el.hasAttribute('title')) el.title = en ? el.dataset.alEn : el.dataset.alKo; } }; // 풍선 도움말(title)도 같이
  const applyLang = () => {
    applyAria();
    document.documentElement.lang = lang();
    for (const el of root.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
    for (const b of root.querySelectorAll('[data-act="lang"]')) b.classList.toggle('on', b.dataset.v === lang());
    $('#hdrHelp').setAttribute('aria-label', t('help')); $('#hdrHelp').title = t('help');
    if (!$('#menuPanel').hidden) renderMenu();
  };
  const applyTheme = () => { document.documentElement.dataset.theme = S.disp.palette; };

  /* ---- 메뉴 패널 ---- */
  function renderMenu() {
    $('#mTabs').innerHTML = MENU.map((m) => `<button type="button" data-tab="${m.id}" class="${m.id === menuTab ? 'on' : ''}">${esc(tl(m))}</button>`).join('');
    const m = MENU.find((x) => x.id === menuTab);
    $('#mList').innerHTML = m.items.map((it) => {
      const nm = `<div class="nm">${esc(tl(it))}<small>${esc(tl(it.help))}</small></div>`;
      if (it.type === 'action') return `<div class="mrow">${nm}<button class="btn" type="button" data-mact="${it.act}">${lang() === 'en' ? 'Run' : '실행'}</button></div>`;
      const v = getPath(S, it.path);
      if (it.type === 'enum') return `<div class="mrow">${nm}<select data-path="${it.path}">${it.opts.map((o) => `<option value="${esc(o.v)}"${o.v === v ? ' selected' : ''}>${esc(tl(o))}</option>`).join('')}</select></div>`;
      if (it.type === 'bool') return `<div class="mrow">${nm}<input class="tog" type="checkbox" data-path="${it.path}"${v ? ' checked' : ''} aria-label="${esc(tl(it))}"></div>`;
      return `<div class="mrow">${nm}<input type="number" data-path="${it.path}" value="${v}" min="${it.min}" max="${it.max}" step="${it.step}"></div>`;
    }).join('');
  }
  const menuEl = $('#menuPanel');
  menuEl.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]'); if (tab) { menuTab = tab.dataset.tab; renderMenu(); return; }
    const ma = e.target.closest('[data-mact]'); if (ma) actions.menuAction && actions.menuAction(ma.dataset.mact);
  });
  menuEl.addEventListener('change', (e) => {
    const el = e.target.closest('[data-path]'); if (!el) return;
    const path = el.dataset.path, it = MENU.flatMap((m) => m.items).find((i) => i.path === path); let v;
    if (it.type === 'bool') v = el.checked; else if (it.type === 'num') v = Number(el.value); else { const o = it.opts.find((x) => String(x.v) === el.value); v = o ? o.v : el.value; }
    setPath(S, path, v); saveSettings(); emit('settings', path);
    if (path === 'ui.lang') applyLang(); if (path === 'disp.palette') applyTheme();
    if (it.type === 'num') el.value = getPath(S, path);
  });

  /* ---- 클릭 위임 ---- */
  const internal = {
    rotateOk: () => { document.documentElement.dataset.portraitOk = '1'; try { sessionStorage.setItem('radar-portrait-ok', '1'); } catch (e) {} },
    menu: () => { menuEl.hidden = !menuEl.hidden; if (!menuEl.hidden) renderMenu(); },
    menuClose: () => { menuEl.hidden = true; },
    lang: (el) => { S.ui.lang = el.dataset.v; saveSettings(); applyLang(); emit('settings', 'ui.lang'); },
    fs: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); },
    rp: () => $('#rp').classList.toggle('open'),
    genClose: () => $('#genDlg').close(),
    patch: () => dialog(t('patch'), `<div class="pn">${PATCH_NOTES.map((p) => `<h4>v${p.v} · ${p.d}</h4><ul>${(p[lang()] || p.ko).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div>`), // 패치노트는 따로 창으로(다른 앱과 같게)
    pal: () => { const o = ['day', 'dusk', 'night']; S.disp.palette = o[(o.indexOf(S.disp.palette) + 1) % 3]; applyTheme(); saveSettings(); emit('settings', 'disp.palette'); },
    seaAuto: () => { S.ctrl.sea.auto = !S.ctrl.sea.auto; emit('settings', 'ctrl.sea'); },
    rainAuto: () => { S.ctrl.rain.auto = !S.ctrl.rain.auto; emit('settings', 'ctrl.rain'); },
    tuneAuto: () => { S.ctrl.tune.auto = !S.ctrl.tune.auto; emit('settings', 'ctrl.tune'); },
    tune: () => { S.ctrl.tune.auto = !S.ctrl.tune.auto; emit('settings', 'ctrl.tune'); },
    ir: () => { S.ctrl.ir = (S.ctrl.ir + 1) % 4; emit('settings', 'ctrl.ir'); }, es: () => { S.ctrl.es = (S.ctrl.es + 1) % 4; emit('settings', 'ctrl.es'); },
    eav: () => { S.ctrl.eav = (S.ctrl.eav + 1) % 4; emit('settings', 'ctrl.eav'); }, ace: () => { S.ctrl.ace = !S.ctrl.ace; emit('settings', 'ctrl.ace'); },
    map: () => { S.disp.map.on = !S.disp.map.on; emit('settings', 'disp.map'); }, hl: () => {},
  };
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el || el.closest('#menuPanel [data-tab]')) return;
    const a = el.dataset.act;
    if (internal[a]) internal[a](el, e); else if (actions[a]) actions[a](el, e);
  });
  /* 물표 정보 칸: 마우스는 누르는 순간(1초에 여러 번 다시 그려져도 눌림이 사라지지 않게), 터치는 손가락을 떼는 순간(10px 넘게 움직이면 스크롤로 보고 무시) */
  let slotTouch = null;
  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#tDetail')) { const cx = e.target.closest('[data-slot-x]'); if (cx) { e.preventDefault(); actions.slotToggle && actions.slotToggle(cx.dataset.slotX); } return; } /* 전체 정보 창: ×는 창만 닫기 */
    const x = e.target.closest('[data-slot-x]'); if (x) { e.preventDefault(); actions.slotClose && actions.slotClose(x.dataset.slotX); return; }
    const sl = e.target.closest('[data-slot]'); if (!sl || e.button !== 0) return;
    if (e.pointerType === 'mouse' || !e.pointerType) actions.slotToggle && actions.slotToggle(sl.dataset.slot); else slotTouch = { id: sl.dataset.slot, pid: e.pointerId, x: e.clientX, y: e.clientY };
  });
  root.addEventListener('pointermove', (e) => { if (slotTouch && e.pointerId === slotTouch.pid && Math.hypot(e.clientX - slotTouch.x, e.clientY - slotTouch.y) > 10) slotTouch = null; });
  root.addEventListener('pointerup', (e) => { if (slotTouch && e.pointerId === slotTouch.pid) { const id = slotTouch.id; slotTouch = null; actions.slotToggle && actions.slotToggle(id); } });
  root.addEventListener('pointercancel', () => { slotTouch = null; });
  /* 키보드: 칸의 ▸ 단추 Enter/Space = 전체 정보, × = 선택 해제, 전체 정보 창에서 Esc = 닫기 */
  root.addEventListener('keydown', (e) => {
    const card = e.target.closest && e.target.closest('#tDetail');
    if (card && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const id = card.dataset.id; actions.slotToggle && actions.slotToggle(id); const b = document.querySelector(`[data-slot-tg="${CSS.escape(id)}"]`); b && b.focus(); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const tg = e.target.closest && e.target.closest('[data-slot-tg]'), x = e.target.closest && e.target.closest('[data-slot-x]');
    if (x && !x.closest('#tDetail')) { e.preventDefault(); e.stopPropagation(); actions.slotClose && actions.slotClose(x.dataset.slotX); const f = document.querySelector('#tSlots [data-slot-tg]'); if (f) f.focus(); return; }
    if (x) { e.preventDefault(); e.stopPropagation(); actions.slotToggle && actions.slotToggle(x.dataset.slotX); return; }
    if (tg) { e.preventDefault(); e.stopPropagation(); actions.slotToggle && actions.slotToggle(tg.dataset.slotTg); const c = $('#tDetail'); if (c) c.focus(); }
  });
  /* 키보드: 단추가 아닌 data-act 요소(물표 목록 줄, SEA·RAIN·TUNE 상자의 AUTO 전환)도 Enter로 누름. 줄은 Space도 */
  root.addEventListener('keydown', (e) => { if (e.defaultPrevented || (e.key !== 'Enter' && e.key !== ' ')) return; const el = e.target; if (!el || !el.dataset || !el.dataset.act || /^(BUTTON|INPUT|SELECT|TEXTAREA|A)$/.test(el.tagName)) return; if (e.key === ' ' && el.dataset.wheel) return; e.preventDefault(); e.stopPropagation(); el.click(); });
  /* ---- 휠: 상자 위에서 값 조정 ---- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  root.addEventListener('wheel', (e) => {
    const el = e.target.closest('[data-wheel]'); if (!el) return;
    e.preventDefault(); const d = e.deltaY < 0 ? 1 : -1, k = el.dataset.wheel, step = e.shiftKey ? 10 : 2;
    if (k === 'gain') S.ctrl.gain = clamp(S.ctrl.gain + d * step, 0, 100);
    else if (k === 'sea') S.ctrl.sea.val = clamp(S.ctrl.sea.val + d * step, 0, 100);
    else if (k === 'rain') S.ctrl.rain.val = clamp(S.ctrl.rain.val + d * step, 0, 100);
    else if (k === 'tune') { S.ctrl.tune.auto = false; S.ctrl.tune.val = clamp(S.ctrl.tune.val + d * step, 0, 100); }
    else if (actions.wheel) actions.wheel(k, d, e);
    emit('settings', 'ctrl.' + k);
  }, { passive: false });
  /* 터치: 상자 위 세로 끌기 = 휠 */
  let drag = null;
  root.addEventListener('pointerdown', (e) => { const el = e.target.closest('[data-wheel]'); if (el && e.pointerType === 'touch') drag = { el, y: e.clientY, id: e.pointerId }; });
  root.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const dy = drag.y - e.clientY; if (Math.abs(dy) > 12) { drag.el.dispatchEvent(new WheelEvent('wheel', { deltaY: -dy, bubbles: true, cancelable: true })); drag.y = e.clientY; } });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { drag = null; }); // 브라우저가 스크롤로 가져가도(pointercancel) 끌기 끝
  /* 키보드: 값 상자(GAIN·EBL·VRM 등)에 초점을 두고 화살표·PageUp/Down으로 조정 */
  const wheelable = (el) => { if (el.tabIndex < 0) { el.tabIndex = 0; el.setAttribute('role', 'spinbutton'); if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.dataset.wheel.toUpperCase()); } };
  root.querySelectorAll('[data-wheel]').forEach(wheelable);
  root.addEventListener('keydown', (e) => {
    const el = e.target.closest && e.target.closest('[data-wheel]'); if (!el || e.target !== el) return;
    const d = { ArrowUp: 1, ArrowRight: 1, PageUp: 1, ArrowDown: -1, ArrowLeft: -1, PageDown: -1 }[e.key]; if (!d) return;
    e.preventDefault(); e.stopPropagation(); el.dispatchEvent(new WheelEvent('wheel', { deltaY: -d, shiftKey: e.key.startsWith('Page'), bubbles: true, cancelable: true }));
  });

  /* HL OFF: 누르고 있는 동안 선수선 숨김 */
  const hlb = $('#qb_hl');
  hlb.addEventListener('pointerdown', () => actions.hlHold && actions.hlHold(true));
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) hlb.addEventListener(ev, () => actions.hlHold && actions.hlHold(false));
  /* ---- 커서 메뉴(오른쪽 클릭 / 길게 누르기) ---- */
  const cm = $('#cmenu'), over = $('#cvOver');
  const CM = [['acq', 'cm_acq'], ['cancel', 'cm_cancel'], ['data', 'cm_data'], ['act', 'cm_act'], ['ref', 'cm_ref'], ['-'], ['ebl', 'cm_ebl'], ['vrm', 'cm_vrm'], ['offEbl', 'cm_offEbl'], ['ruler', 'cm_ruler'], ['-'], ['off', 'cm_off'], ['center', 'cm_center'], ['drop', 'cm_drop'], ['markDel', 'cm_markDel'], ['anchor', 'cm_anchor']];
  let cmPos = null;
  function openCM(x, y) {
    const r = over.getBoundingClientRect(); cmPos = { sx: x - r.left, sy: y - r.top };
    cm.innerHTML = CM.map(([k, l]) => (k === '-' ? '<hr>' : `<button type="button" role="menuitem" data-cm="${k}">${esc(t(l))}</button>`)).join('');
    cm.hidden = false; const w = cm.offsetWidth, h = cm.offsetHeight;
    cm.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px'; cm.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + 'px'; // 낮은 화면에서 위가 잘리지 않게(넘치면 메뉴 안에서 스크롤)
  }
  over.addEventListener('contextmenu', (e) => { e.preventDefault(); openCM(e.clientX, e.clientY); });
  let lp = null;
  let lp0 = null; // 길게 누르기: 10 px 넘게 움직이거나 손을 떼면 취소(손가락 떨림으로는 취소되지 않게)
  over.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { lp0 = { x: e.clientX, y: e.clientY }; clearTimeout(lp); lp = setTimeout(() => openCM(lp0.x, lp0.y), 550); } });
  for (const ev of ['pointerup', 'pointercancel']) over.addEventListener(ev, () => clearTimeout(lp));
  over.addEventListener('pointermove', (e) => { if (lp0 && Math.hypot(e.clientX - lp0.x, e.clientY - lp0.y) > 10) clearTimeout(lp); });
  cm.addEventListener('click', (e) => { const b = e.target.closest('[data-cm]'); if (!b) return; cm.hidden = true; actions.cursor && actions.cursor(b.dataset.cm, cmPos); });
  document.addEventListener('pointerdown', (e) => { if (!cm.hidden && !e.target.closest('#cmenu')) cm.hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { cm.hidden = true; menuEl.hidden = true; } });

  /* ---- 이스터에그: 버전 5번 ---- */
  let taps = 0, tapT = 0;
  const eggTap = () => { const n = performance.now(); taps = n - tapT < 1500 ? taps + 1 : 1; tapT = n; if (taps >= 5) { taps = 0; openEgg(); } };
  /* 이스터에그(공통 구성): 그림 · Ver. · Made by Bypass · 패치노트 단추 · 아무 곳이나 누르면 닫힘 */
  function openEgg() {
    if (document.querySelector('.egg')) return;
    const o = document.createElement('div'); o.className = 'egg'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Made by Bypass');
    o.innerHTML = `<div class="egg-card">${window.EGG_IMG ? `<img src="${window.EGG_IMG}" alt="${esc(t('eggAlt'))}">` : ''}<div class="egg-ver">Ver.${VERSION}</div><div class="egg-by">Made by Bypass</div><button type="button" class="btn egg-patch" data-egg="patch">${esc(t('patch'))}</button><button type="button" class="btn egg-patch egg-port" data-egg="port">${esc(t('hiddenScn'))}</button><button type="button" class="btn egg-patch egg-port" data-egg="vhard" title="${esc(t('vhardTip'))}">${esc(t('vhard'))}</button><small>${esc(t('eggClose'))}</small></div>`;
    const close = () => { o.remove(); document.removeEventListener('keydown', k, true); }, k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    o.addEventListener('click', (e) => { if (e.target.closest('[data-egg="patch"]')) { e.stopPropagation(); close(); internal.patch(); return; } if (e.target.closest('[data-egg="port"]')) { e.stopPropagation(); close(); if (window.RadarPortMenu) window.RadarPortMenu(); return; } if (e.target.closest('[data-egg="vhard"]')) { e.stopPropagation(); close(); S.sim.level = 'vhard'; saveSettings(); if (window.RadarStart) window.RadarStart(); return; } close(); });
    document.addEventListener('keydown', k, true); document.body.appendChild(o); o.querySelector('.egg-patch').focus();
  }
  $('#verTop').addEventListener('click', eggTap); /* 이 앱은 하단 버전 표시 없음(사용자 결정) */

  applyLang(); applyTheme();
  try { if (sessionStorage.getItem('radar-portrait-ok')) document.documentElement.dataset.portraitOk = '1'; } catch (e) {}

  /* 배치: Conning은 PPI 원 오른쪽 빈 공간(넉넉하면, 작은 판), 물표 정보·TT·AIS 설정은 오른쪽 패널. 좁으면 모두 오른쪽 패널(자선 → Conning → 경보 → 물표) */
  const SIDE_MIN = 140, main = root.querySelector('.main'), rp = $('#rp'), wrap = $('#ppiWrap');
  rp.insertBefore($('#connSlot'), $('#pnAlert'));
  let mode = null;
  let shift = 0;
  const qbar = $('#qbar'), QB_W = 72, QIN_R = 84, LBL = 36, SIDE_W = 184; // PPI 오른쪽 칸(GAIN·커서·Conning 같은 폭)에 남겨 둘 최소 폭
  let qIn = false, rmax = Infinity;
  function relayout() {
    /* 단추줄: PPI 영역 높이 560px 이상이면 PPI 영역 왼쪽 가장자리 세로줄(위 묶음 위, 아래 묶음 아래 — 실제 화면 배치)로 넣고, 760px 미만이면 작게.
       원은 단추줄·오른쪽 칸 사이(최대 15%까지 줄임). 아니면 왼쪽 막대. 오른쪽 칸 폭 = 150~300px */
    const r = wrap.getBoundingClientRect(), h = r.height, wIn = r.width + (qIn ? 0 : QB_W), full = h / 2 - LBL;
    const RIn = Math.min(full, (wIn - QIN_R - SIDE_W) / 2 - LBL), wantIn = r.width > 0 && h >= 560 && RIn >= 0.85 * full;
    if (wantIn !== qIn) { qIn = wantIn; document.documentElement.dataset.qb = qIn ? 'in' : 'out'; if (qIn) wrap.append(qbar); else main.prepend(qbar); }
    wrap.classList.toggle('compact', qIn && h < 900);
    /* 방위 눈금 글자가 모서리 상자에 가리지 않게: 상자와 원 사이 28px 이상이 되도록 원을 줄임 */
    const wr = wrap.getBoundingClientRect(), boxes = [...wrap.querySelectorAll('.tl > *, .tr > *, #bxEbl, #bxVrm, #bxPi, #bxTgtTools')].filter((e) => e.offsetWidth > 0).map((e) => { const q = e.getBoundingClientRect(); return [q.left - wr.left, q.top - wr.top, q.right - wr.left, q.bottom - wr.top]; });
    const roomFor = (cx, cy) => Math.min(...boxes.map(([l, t, rr, bb]) => Math.hypot(Math.max(l, Math.min(cx, rr)) - cx, Math.max(t, Math.min(cy, bb)) - cy))) - 28;
    let colW, next;
    if (qIn) {
      let R = RIn, cx = 0;
      for (let k = 0; k < 30; k++) { cx = Math.min(Math.max(wIn / 2, QIN_R + LBL + R), wIn - SIDE_W - LBL - R); const room = roomFor(cx, h / 2); if (room >= R) break; R = Math.max(40, room); }
      colW = Math.min(300, wIn - 12 - (cx + R + LBL) - 8); shift = wIn / 2 - cx; rmax = R; next = 'rside';
    } else {
      const w = r.width, dia = Math.min(w, h) - 72, g = (w - dia) / 2; rmax = Infinity;
      colW = Math.min(300, Math.max(150, g - 46)); shift = Math.max(0, colW + 46 - g);
      next = r.width > 0 && g - shift >= 40 ? 'rside' : 'bar'; if (next === 'bar') shift = 0;
      if (boxes.length) { const room = roomFor(w / 2 - shift, h / 2); if (room < dia / 2) rmax = Math.max(40, room); }
    }
    if (next !== mode) {
      mode = next; document.documentElement.dataset.layout = mode;
      /* 넓은 화면: Conning(작게)은 PPI 오른쪽 빈 공간, 물표 정보·TT·AIS는 오른쪽 패널(Conning 자리). 좁으면 모두 오른쪽 패널 */
      if (mode === 'rside') { $('#sideR').append($('#connSlot')); rp.insertBefore($('#pnTgt'), $('#pnAlert')); rp.insertBefore($('#pnTT'), $('#pnAlert')); }
      else { rp.insertBefore($('#connSlot'), $('#pnAlert')); rp.append($('#pnTgt'), $('#pnTT')); }
    }
    if (mode === 'rside') wrap.style.setProperty('--sidew', colW + 'px');
    fitSide();
    /* 왼쪽 막대가 넘치면: 먼저 아이콘을 숨긴 작은 단추, 그래도 넘치면 스크롤바를 보여 단추가 더 있음을 알림 */
    qbar.classList.remove('compact-q', 'scrolls');
    if (!qIn && qbar.scrollHeight > qbar.clientHeight + 1) { qbar.classList.add('compact-q'); if (qbar.scrollHeight > qbar.clientHeight + 1) qbar.classList.add('scrolls'); }
    return mode;
  }
  /* 오른쪽 칸 폭을 실제 원 크기(최종 shift·rmax)에서 다시 계산: 칸이 방위 눈금 글자를 덮지 않게 */
  function fitSide() {
    if (mode !== 'rside') return; const r = wrap.getBoundingClientRect(), R = Math.min(Math.min(r.width, r.height) / 2 - LBL, rmax), cx = r.width / 2 - shift;
    wrap.style.setProperty('--sidew', Math.max(SIDE_W - 12, Math.min(300, r.width - 12 - (cx + R + LBL) - 10)) + 'px');
  }
  relayout();

  /* ---- 값 갱신 ---- */
  const f1 = (v, d = 1) => (v == null || !isFinite(v) ? '-' : v.toFixed(d));
  const deg = (v) => { if (v == null || !isFinite(v)) return '-'; let x = Math.round((((v % 360) + 360) % 360) * 10) / 10; if (x >= 360) x = 0; return x.toFixed(1).padStart(5, '0') + '°'; };
  const ll = (v, ns) => { if (v == null) return '-'; const a = Math.abs(v), dd = Math.floor(a), mm = (a - dd) * 60; return `${String(dd).padStart(ns ? 2 : 3, '0')}°${mm.toFixed(3).padStart(6, '0')}′${v >= 0 ? (ns ? 'N' : 'E') : ns ? 'S' : 'W'}`; };
  const setCtl = (id, val, auto, label) => { const el = $(id); el.querySelector('i').style.width = val + '%'; el.querySelector('.md').textContent = label ?? (auto ? 'AUTO' : Math.round(val)); el.classList.toggle('auto', !!auto); };
  function refresh(d) {
    $('#vRange').textContent = d.rangeNM < 1 ? d.rangeNM.toString().replace(/^0/, '') : d.rangeNM;
    $('#vRing').textContent = '/' + d.ringInt + ' NM';
    $('#vOrient').textContent = ABBR[d.orient][0]; $('#vOrient').title = ABBR[d.orient][1];
    $('#vMotion').textContent = ABBR[d.motion][0]; $('#vMotion').title = ABBR[d.motion][1]; $('#vBand').textContent = S.ctrl.band + '-BAND'; $('#vBand').title = lang() === 'en' ? (S.ctrl.band === 'X' ? 'X-band (3 cm): fine resolution, SART responds · click for S-band' : 'S-band (10 cm): less rain/sea clutter, wider beam, no SART · click for X-band') : (S.ctrl.band === 'X' ? 'X 밴드(3 cm): 분해능 좋음, SART 응답 · 누르면 S 밴드' : 'S 밴드(10 cm): 비·해면 반사에 강함, 빔이 넓음, SART 없음 · 누르면 X 밴드'); $('#vPulse').textContent = S.ctrl.pulse;
    const tx = $('#bxTx'); tx.classList.toggle('on', d.tx === 'tx'); tx.classList.toggle('warm', d.tx === 'warm');
    $('#vTx').textContent = d.tx === 'tx' ? 'TX' : d.tx === 'warm' ? `${t('warm')} ${Math.ceil(d.warmLeft)}s` : 'STBY';
    const hint = $('#stbyHint'); hint.hidden = d.tx === 'tx';
    hint.textContent = d.tx === 'warm' ? (lang() === 'en' ? `Warming up… ${Math.ceil(d.warmLeft)} s` : `예열 중… ${Math.ceil(d.warmLeft)}초 뒤 영상이 나와요`) : (lang() === 'en' ? 'STBY — click here or the TX button to transmit' : 'STBY(대기) — 여기나 왼쪽 [송신] 단추를 누르면 5초 예열 뒤 영상이 나와요');
    setCtl('#bxGain', S.ctrl.gain, false); setCtl('#bxSea', S.ctrl.sea.val, S.ctrl.sea.auto, S.ctrl.sea.auto ? 'AUTO' : null);
    setCtl('#bxRain', S.ctrl.rain.val, S.ctrl.rain.auto, S.ctrl.rain.auto ? 'AUTO' : null); setCtl('#bxTune', S.ctrl.tune.auto ? 50 : S.ctrl.tune.val, S.ctrl.tune.auto, S.ctrl.tune.auto ? 'AUTO' : null);
    $('#vPreset').textContent = `${S.ctrl.preset} · IR ${S.ctrl.ir} · ES ${S.ctrl.es} · EAV ${S.ctrl.eav}${S.ctrl.ace ? ' · ACE' : ''}`;
    const c = d.cursor; setHTML('#bxCursor', c ? `${deg(c.brg)} ${c.rel ? 'R' : 'T'}  ${f1(c.rng, 3)} NM<br>${ll(c.lat, true)}<br>${ll(c.lon, false)}${c.ttg != null ? `<br>TTG ${f1(c.ttg, 1)} min` : ''}` : `<span class="lb">${esc(t('cursor'))}</span>`);
    const eb = (i) => (d.ebl[i].on ? deg(d.ebl[i].brg) : 'OFF'), vr = (i) => (d.vrm[i].on ? f1(d.vrm[i].rng, 3) + ' ' + S.disp.vrmUnit : 'OFF');
    $('#vEbl1').textContent = eb(0); $('#vEbl2').textContent = eb(1); $('#vEblRef').textContent = S.disp.eblRef === 'REL' ? 'R' : 'T';
    $('#vVrm1').textContent = vr(0); $('#vVrm2').textContent = vr(1); $('#vTtg1').textContent = d.vrm[0].ttg != null ? f1(d.vrm[0].ttg, 1) + "'" : ''; $('#vTtg2').textContent = d.vrm[1].ttg != null ? f1(d.vrm[1].ttg, 1) + "'" : '';
    root.querySelectorAll('[data-act="ebl1"],[data-act="ebl2"],[data-act="vrm1"],[data-act="vrm2"]').forEach((b) => { const k = b.dataset.act, i = +k.slice(-1) - 1; b.classList.toggle('on', (k.startsWith('ebl') ? d.ebl : d.vrm)[i].on); });
    // 빠른 막대 상태
    const qv = (k, v, on) => { $('#qv_' + k).textContent = v; if (on !== undefined) $('#qb_' + k).classList.toggle('on', !!on); };
    qv('tx', d.tx === 'tx' ? 'TX' : d.tx === 'warm' ? 'WARM' : 'STBY', d.tx !== 'stby'); qv('tune', S.ctrl.tune.auto ? 'AUTO' : 'MAN', S.ctrl.tune.auto); qv('pulse', S.ctrl.pulse);
    qv('ir', S.ctrl.ir ? String(S.ctrl.ir) : 'OFF', S.ctrl.ir > 0); qv('es', S.ctrl.es ? String(S.ctrl.es) : 'OFF', S.ctrl.es > 0); qv('eav', S.ctrl.eav ? String(S.ctrl.eav) : 'OFF', S.ctrl.eav > 0); qv('ace', S.ctrl.ace ? 'ON' : 'OFF', S.ctrl.ace);
    qv('hl', 'OFF'); qv('map', S.disp.map.on ? 'ON' : 'OFF', S.disp.map.on); qv('cureset', d.orient === 'CU' || d.motion === 'TM' ? 'RESET' : '-'); qv('ownais', ''); qv('aismsg', d.msgN ? String(d.msgN) : '');
    qv('pal', t('pal_' + S.disp.palette)); if (d.mark) qv('mark', d.mark.sym, d.mark.on); $('#qb_pal').title = lang() === 'en' ? 'Day/dusk/night · long-press or right-click: colour set' : '주간·박명·야간 · 길게 누르거나 오른쪽 클릭: 색 조합'; $('#qb_mark').title = lang() === 'en' ? 'Mark: press, then click the PPI · long-press or right-click: shape' : '마크: 누른 뒤 PPI를 누르면 놓임 · 길게 누르거나 오른쪽 클릭: 모양 고르기';
    if (d.wx) { setHTML('#hv_wx', d.wx.locked ? esc(lang() === 'en' ? 'Clear (fixed)' : '맑음 고정') + (d.wx.cur ? `<span class="wxc">${esc(d.wx.cur)}</span>` : '') : d.wx.on ? esc(d.wx.label) + (d.wx.cur ? `<span class="wxc">${esc(d.wx.cur)}</span>` : '') : esc(lang() === 'en' ? 'OFF' : '꺼짐')); $('#hb_wx').classList.toggle('on', d.wx.on); $('#hb_wx').disabled = !!d.wx.locked; $('#hb_wx').title = d.wx.locked ? (lang() === 'en' ? 'Weather is fixed in the Singapore Strait mode (clear; current set by the seed, up to 2 kn)' : '싱가포르 해협 모드에서는 날씨가 맑음으로 고정돼요(조류는 시드로 정해지고 최대 2 kn)') : (d.wx.on && d.wx.full ? d.wx.full + '\n' : '') + (lang() === 'en' ? 'Click: weather changes on/off (new random weather each time)' : '누르면 날씨 변화 켜기/끄기(켤 때마다 새 날씨)'); }
    $('#hv_speed').textContent = '×' + d.speed; $('#hb_pause').classList.toggle('on', !!d.paused); $('#hb_speed').classList.toggle('on', d.speed > 1);
    $('#vPict').textContent = S.ctrl.preset; $('#vOff').classList.toggle('on', !!d.offCenter); $('#vRef').textContent = d.ref || 'CCRP';
    $('#vPi').classList.toggle('on', !!d.piOn); if (d.pi) { $('#vPiB').textContent = d.pi.brg; $('#vPiI').textContent = d.pi.int; $('#vPiB').classList.toggle('off', !d.piOn); $('#vPiI').classList.toggle('off', !d.piOn); $('#vPiB').title = lang() === 'en' ? 'PI bearing · wheel / drag / arrow keys' : 'PI 방위 · 휠·끌기·화살표'; $('#vPiI').title = lang() === 'en' ? 'Spacing between PI lines · wheel / drag / arrow keys' : 'PI 선 사이 간격 · 휠·끌기·화살표'; } $('#vAz').classList.toggle('on', !!d.azOn); $('#vTrial').classList.toggle('on', S.tt.trialMode !== 'OFF');
    $('#vVec').textContent = 'VECTOR ' + S.tt.vector; $('#vVecT').textContent = S.tt.vecMin + ' min'; $('#vVecT').title = lang() === 'en' ? 'Vector time · −/+ buttons, wheel or arrow keys' : '벡터 시간 · −/+ 단추, 휠, 화살표'; $('#vTrail').textContent = 'TRAIL ' + (S.disp.trails.time ? (S.disp.trails.mode === 'TRUE' ? 'T ' : 'R ') + Math.round(S.disp.trails.time / 60) + "'" : 'OFF');
    const ind = [d.markHint || '', S.ctrl.sart ? 'SART' : '', d.paused ? (lang() === 'en' ? 'PAUSED' : '일시정지') : '', d.speed > 1 ? 'SIM ×' + d.speed : ''].filter(Boolean); const pmI = d.pm && d.pm.on; $('#bxInd').hidden = !ind.length && !pmI; setHTML('#bxInd', (pmI ? '<b class="pm-ind">PM</b>' + (ind.length ? '  ·  ' : '') : '') + esc(ind.join('  ·  ')));
    if (d.pm) { const en = lang() === 'en'; $('#vPm').classList.toggle('on', d.pm.on); $('#vPm').title = en ? 'Performance monitor test (manual 1.49) · TX only · range 24 NM' : '성능 감시 시험(매뉴얼 1.49) · 송신 중에만 · 거리 24 NM으로 바뀜'; const g = $('#vPmG'); g.hidden = !d.pm.graph && !d.pm.on;
      if (!g.hidden) { const lv = Math.max(0, 10 - d.pm.loss), bar = (nm) => `<span class="pmrow"><span class="lb">${nm}</span><span class="pmbar"><i style="width:${lv * 10}%"></i></span><span class="lb">${d.pm.loss ? '−' + d.pm.loss : '0'} dB</span></span>`; setHTML('#vPmG', bar('TX') + bar('RX') + `<span class="lb">${d.pm.loss >= 10 ? (en ? 'No arc: 10 dB loss — call a technician' : '호 없음: 10 dB 손실 — 정비 필요') : d.pm.loss ? (en ? 'Arcs shorter: performance loss' : '호가 짧아짐: 성능 저하') : (en ? 'Normal: arcs 8.0–19.8 NM' : '정상: 호 8.0~19.8 NM')}</span>`); } }
    { const w = $('#vWhl'); w.classList.toggle('on', !!d.wheelRange); w.setAttribute('aria-pressed', String(!!d.wheelRange)); w.title = lang() === 'en' ? 'Convenience (not on real radars): mouse wheel over the PPI changes the range' : '편의 기능(실제 장비에는 없음): 켜면 PPI 위 마우스 휠로 거리 범위 조절'; w.textContent = lang() === 'en' ? 'WHEEL' : '휠'; }
    $('#bxWatch').hidden = !S.alert.watch; if (S.alert.watch) $('#vWatch').textContent = d.watchLeft || '';
    // 자선
    const o = d.own; if (o) {
      $('#vHdg').textContent = deg(o.hdg); $('#vStw').textContent = f1(o.stw) + ' kn'; $('#vSog').textContent = f1(o.sog) + ' kn'; $('#vCog').textContent = deg(o.cog);
      $('#vRot').textContent = f1(o.rot) + ' °/min'; setHTML('#vPos', `${ll(o.lat, true)}<br>${ll(o.lon, false)}`);
    }
    $('#vClock').textContent = d.clock || ''; $('#vEl').textContent = d.elapsed || '-'; { const r = $('#vWpt'), w = d.wpt; r.hidden = !w; $('#vWptL').hidden = !w; if (w) r.textContent = `WP${w.no}/${w.n} · ${deg(w.brg)} · ${f1(w.rng, 2)} NM`; }
    // 물표 2칸
    const ae = document.activeElement, fsel = ae && ae.closest && ae.closest('#tSlots') ? (ae.dataset.slotTg ? `[data-slot-tg="${CSS.escape(ae.dataset.slotTg)}"]` : ae.dataset.slotX ? `[data-slot-x="${CSS.escape(ae.dataset.slotX)}"]` : null) : null;
    setHTML('#tSlots', d.tgt && d.tgt.length ? d.tgt.map((g) => slotHTML({ ...g, open: false, sel: g.open }, ll)).join('') : `<p class="empty tgt-empty">${esc(t('noTgt'))}</p>`); // 고른 물표가 없을 땐 상자 없이 안내 글만
    if (fsel && document.activeElement !== document.querySelector(fsel)) { const f = document.querySelector(fsel); if (f) f.focus({ preventScroll: true }); } // 다시 그려도 키보드 초점 유지
    { const og = (d.tgt || []).find((g) => g.open); let card = $('#tDetail'); const slr = $('#tSlots').getBoundingClientRect(), slVis = slr.width > 0 && (innerWidth > 1000 || $('#rp').classList.contains('open')); // 좁은 화면에서 정보창(서랍)을 닫으면 카드도 숨김
      if (!og || !slVis) { if (card) card.remove(); }
      else { if (!card) { card = document.createElement('div'); card.id = 'tDetail'; card.className = 'tdetail'; card.setAttribute('role', 'dialog'); card.tabIndex = -1; root.append(card); }
        card.dataset.id = og.id; card.setAttribute('aria-label', `${og.letter} ${og.label} · ${lang() === 'en' ? 'all data (Esc to close)' : '전체 정보(Esc로 닫기)'}`);
        setHTML('#tDetail', slotHTML(og, ll)); const sl = $('#tSlots').getBoundingClientRect(), w = card.offsetWidth || 320, h = card.offsetHeight;
        let x = sl.left - w - 10; if (x < 8) x = Math.min(innerWidth - w - 8, sl.right + 10); const y = Math.max(8, Math.min(sl.top, innerHeight - h - 8)); card.style.left = x + 'px'; card.style.top = y + 'px'; } }
    $('#vCounts').textContent = `TT ${d.ttN ?? 0} · AIS ${d.aisN ?? 0}`;
    setHTML('#vTT', `<dt>${esc(t('vector'))}</dt><dd>${S.tt.vector} ${S.tt.vecMin} min</dd><dt>${esc(t('cpaLim'))}</dt><dd>${S.tt.cpaOn ? `${S.tt.cpa.toFixed(1)} NM / ${S.tt.tcpa} min` : 'OFF'}</dd><dt>${esc(t('past'))}</dt><dd>${S.tt.pastPts} × ${S.tt.pastInt}s</dd><dt>${esc(t('aisFilt'))}</dt><dd>${S.ais.maxRngOn ? S.ais.maxRng + ' NM' : '-'} ${S.ais.minSpdOn ? '≥' + S.ais.minSpd + ' kn' : ''}</dd>`);
    const a = d.alertTop; $('#vAlN').textContent = d.alertN ? d.alertN : '';
    setHTML('#aBox', a ? `<div class="abox ${a.pri}${a.acked ? '' : ' unack'}"><span class="ic">${a.pri === 'A' ? '!' : a.pri}</span><span class="tx"><b>${esc(a.text)}</b><span>${a.active ? '' : (lang() === 'en' ? 'rectified · ' : '해소됨 · ')}${esc(a.time || '')}</span></span><span style="display:flex;gap:4px">${a.pri !== 'C' && !a.acked ? `<button class="btn" type="button" data-act="ack">${esc(t('ack'))}</button>` : ''}<button class="btn ib" type="button" data-act="silence" title="${esc(t('silence'))}" aria-label="${esc(t('silence'))}">${ICON.mute}</button><button class="btn" type="button" data-act="alertList">${esc(t('list'))}</button></span></div>` : `<span class="empty">${esc(t('noAlert'))}</span>`);
    const chip = $('#scnChip'); chip.hidden = !d.scnName; chip.textContent = d.scnName || ''; chip.disabled = !!d.free; chip.title = d.free ? '' : lang() === 'en' ? 'Show the briefing again' : '브리핑 다시 보기'; // 자유 항해는 브리핑이 없어 누를 수 없게
  }
  /* 물표 정보 칸: 평소엔 필수(BRG·RNG·COG·SOG·CPA·TCPA), 누르면 전체(AIS: ITU-R M.1371 정적·동적·항해 정보 + 계산값) */
  function slotHTML(g, ll) {
    const en = lang() === 'en', row = (k, v) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`, tc = (v) => (v == null ? '-' : v < 0 ? '--' : f1(v, 1) + ' min');
    const ess = row('BRG', deg(g.brg)) + row('RNG', f1(g.rng, 2) + ' NM') + row('COG', deg(g.cog)) + row('SOG', f1(g.sog) + ' kn') + row('CPA', g.cpa == null ? '-' : f1(g.cpa, 2) + ' NM') + row('TCPA', tc(g.tcpa));
    const head = `<div class="nm"><b class="tlet">${esc(g.letter)}</b><span>${g.kind === 'ais' ? 'AIS ' : ''}${esc(g.label)}</span>${g.open ? '' : `<button type="button" class="tg" data-slot-tg="${esc(g.id)}" aria-expanded="${!!g.sel}" aria-label="${en ? 'All data' : '전체 정보'} ${esc(g.letter)}">${g.sel ? '◂' : '▸'}</button>`}<button type="button" class="x" data-slot-x="${esc(g.id)}" aria-label="${en ? 'Deselect' : '선택 해제'}">×</button></div>`;
    let more = '';
    if (g.open) {
      const sec = (title, body) => `<h5>${esc(title)}</h5><dl class="kv">${body}</dl>`, calc = row('BCR', g.bcr == null ? '-' : f1(g.bcr, 2) + ' NM') + row('BCT', tc(g.bct));
      if (g.kind === 'ais') { const a = g.a, nv = { underway: 'UNDER WAY USING ENGINE', anchored: 'AT ANCHOR', moored: 'MOORED', fishing: 'ENGAGED IN FISHING', nuc: 'NOT UNDER COMMAND', ram: 'RESTRICTED MANOEUVRABILITY', cbd: 'CONSTRAINED BY DRAUGHT', aground: 'AGROUND' }[a.navStatus] || (a.gear ? '-' : String(a.navStatus || '-').toUpperCase()), na = '-'; /* 어망 부이는 항해 상태가 없음 */
        more = sec(en ? 'Calculated (radar)' : '계산 정보(레이더)', calc + row(en ? 'Status' : '상태', { sleep: en ? 'Sleeping' : '휴면', active: en ? 'Activated' : '활성', danger: en ? 'Dangerous' : '위험', lost: en ? 'Lost' : '분실' }[a.status] || a.status) + row(en ? 'TT link' : 'TT 연관', a.tt ? 'TT ' + a.tt : '-'))
          + sec(en ? 'Dynamic' : '동적 정보', row(en ? 'Position' : '위치', `${ll(a.lat, true)} ${ll(a.lon, false)}`) + row('HDG', deg(a.hdg)) + row('ROT', f1(a.rot) + ' °/min') + row(en ? 'Nav status' : '항해 상태', nv) + row(en ? 'Pos accuracy' : '위치 정확도', a.posAcc === 'HIGH' ? (en ? 'High (<10 m)' : '높음(10 m 이내)') : (en ? 'Low (>10 m)' : '낮음(10 m 넘음)')) + row('RAIM', a.raim) + row(en ? 'Last report' : '마지막 수신', f1(a.ago, 0) + (en ? ' s ago' : '초 전')))
          + sec(en ? 'Static' : '정적 정보', row('MMSI', String(a.mmsi)) + row('IMO', a.imo ? String(a.imo) : na) + row(en ? 'Call sign' : '호출 부호', a.call) + row(en ? 'Name' : '선명', a.name) + row(en ? 'Ship type' : '선종', a.shipType) + row(en ? 'Size' : '크기', `${a.L} × ${a.B} m`) + row(en ? 'GNSS ant. A/B/C/D' : '안테나 위치 A/B/C/D', `${a.refA}/${a.refB}/${a.refC}/${a.refD} m`) + row('EPFS', a.epfs) + row(en ? 'Class' : '등급', 'Class ' + a.cls))
          + sec(en ? 'Voyage related' : '항해 정보', row(en ? 'Draught' : '흘수', a.draught != null ? f1(a.draught) + ' m' : na) + row(en ? 'Destination' : '목적지', a.dest || na) + row('ETA', a.eta || na) + row(en ? 'Cargo' : '화물(위험물)', a.cargo || na))
          + (a.cls === 'B' ? `<p class="note">${en ? 'Class B sends no IMO number, draught, destination or ETA.' : 'Class B는 IMO 번호·흘수·목적지·ETA를 보내지 않아요.'}</p>` : '');
      } else { const q = g.tt;
        more = sec(en ? 'Tracking (ARPA)' : '추적 정보(ARPA)', calc + row(en ? 'State' : '상태', { acq: en ? 'Acquiring' : '포착 중', track: en ? 'Tracking' : '추적 중', lost: en ? 'Lost' : '분실' }[q.state] || q.state) + row(en ? 'Position' : '위치', `${ll(q.lat, true)} ${ll(q.lon, false)}`) + row(en ? 'Tracked for' : '추적 시간', q.age == null ? '-' : f1(q.age / 60, 1) + ' min') + row(en ? 'AIS link' : 'AIS 연관', q.assoc || '-'))
          + `<p class="note">${en ? 'Radar tracking only measures position and motion. Name, size and voyage data come from AIS.' : 'TT는 위치·움직임만 재요. 선명·크기·항해 정보는 AIS로만 알 수 있어요.'}</p>`;
      }
    }
    return `<div class="tslot${g.danger ? ' danger' : ''}${g.open ? ' open' : ''}${g.sel ? ' sel' : ''}" ${g.open ? '' : `data-slot="${esc(g.id)}"`} role="group" aria-label="${esc(g.letter)} ${esc(g.label)}" title="${g.open ? '' : en ? 'Click: all data' : '누르면 전체 정보'}">${head}<dl class="kv">${ess}</dl>${more}</div>`;
  }
  /* 내용이 같으면 다시 그리지 않음(단추를 누르는 사이 요소가 바뀌어 클릭이 사라지지 않게) */
  function setHTML(sel, html) { const el = $(sel); if (el && el._h !== html) { el._h = html; el.innerHTML = html; } }
  function dialog(title, html, foot = '') { $('#genT').textContent = title; $('#genB').innerHTML = html; $('#genF').innerHTML = foot; const g = $('#genDlg'); if (!g.open) g.showModal(); return g; }
  /* 배속 고르기: 헤더 배속 단추 아래 작은 목록 */
  function speedPop(list, cur) {
    let pop = $('#spdPop'); if (pop) pop.remove(); if (!list) return;
    pop = document.createElement('div'); pop.id = 'spdPop'; pop.className = 'spd-pop'; pop.setAttribute('role', 'menu');
    pop.innerHTML = list.map((n) => `<button type="button" role="menuitemradio" aria-checked="${n === cur}" class="${n === cur ? 'on' : ''}" data-act="spd" data-spd="${n}">×${n}</button>`).join('');
    const r = $('#hb_speed').getBoundingClientRect(); pop.style.left = r.left + 'px'; pop.style.top = r.bottom + 4 + 'px'; root.append(pop);
    setTimeout(() => addEventListener('pointerdown', function off(e) { if (!e.target.closest('#spdPop,#hb_speed')) { pop.remove(); removeEventListener('pointerdown', off); } }), 0);
  }
  /* 고르기 창: 단추를 길게 누르거나 오른쪽 클릭하면 단추 옆에 뜸. items: [{html, act, val, on, title}] */
  function pickPop(anchor, items, cls = '') {
    let pop = $('#pickPop'); if (pop) pop.remove(); if (!items) return;
    pop = document.createElement('div'); pop.id = 'pickPop'; pop.className = 'spd-pop pick-pop ' + cls; pop.setAttribute('role', 'menu');
    pop.innerHTML = items.map((i) => `<button type="button" role="menuitemradio" aria-checked="${!!i.on}" class="${i.on ? 'on' : ''}" data-act="${i.act}" data-val="${esc(String(i.val))}" title="${esc(i.title || '')}">${i.html}</button>`).join('');
    root.append(pop); const r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = r.right + 6, y = r.top; if (x + pw > innerWidth - 4) x = Math.max(4, r.left - pw - 6); if (y + ph > innerHeight - 4) y = Math.max(4, innerHeight - ph - 4);
    pop.style.left = x + 'px'; pop.style.top = y + 'px'; const first = pop.querySelector('.on') || pop.querySelector('button'); if (first) first.focus();
    setTimeout(() => addEventListener('pointerdown', function off(e) { if (!e.target.closest('#pickPop')) { pop.remove(); removeEventListener('pointerdown', off); } }), 0);
    pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { pop.remove(); anchor.focus(); } });
  }
  return { wheelable, refresh, speedPop, pickPop, applyAria, applyLang, applyTheme, renderMenu, dialog, relayout, layoutMode: () => mode, qbInside: () => qIn, ABBR, shift: () => shift, rmax: () => rmax, closeAll() { menuEl.hidden = true; cm.hidden = true; }, echoCanvas: $('#cvEcho'), overCanvas: $('#cvOver') };
}
