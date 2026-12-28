/* 부팅: 첫 화면과 학습실을 주소에 따라 바꾼다 */
import { UNITS } from './data/catalog.js';
import { parseHash } from './router.js';
import { createProgress } from './progress.js';
import { initChrome, renderToc, renderProgress, esc } from './ui/chrome.js';
import { renderHome } from './ui/home.js';

const app = document.getElementById('app');
const progress = createProgress();
let room = null, roomMod = null, current = null, seq = 0;
let shown = '';   /* 지금 화면에 그려진 것: 'home' | 'room' | 'error' */

function hideLoader() { const l = document.getElementById('loader'); if (l && !l.classList.contains('done')) { l.classList.add('done'); setTimeout(() => l.remove(), 700); } }
function swapOn(on) { document.getElementById('swap').classList.toggle('on', on); }
function closeRoom() { if (room) room.dispose(); room = null; current = null; }

async function route() {
  const my = ++seq;   /* 주소가 빨리 바뀌면 가장 마지막 요청만 살린다 */
  const r = parseHash(location.hash, UNITS);
  if (r.view === 'room') {
    if (current === r.id && room) { swapOn(false); return; }
    swapOn(true);
    try {
      roomMod = roomMod || await import('./ui/room.js');
      const ready = await roomMod.loadRoom(r.id);
      if (my !== seq) return;
      closeRoom(); document.body.classList.remove('on-hero'); shown = 'room';
      room = roomMod.openRoom(app, r.id, ready, { progress, onSeen: () => { renderProgress(progress); renderToc(r.id, progress); } });
      current = r.id; window.scrollTo(0, 0);
    } catch (e) {
      if (my !== seq) return;
      console.error(e); closeRoom(); shown = 'error'; document.body.classList.remove('on-hero');
      app.innerHTML = `<div class="wrap" style="padding:120px 0"><h1>이 단원을 열지 못했습니다</h1><p>인터넷 연결을 확인하고 새로고침해 주세요.</p><p>${esc(String(e.message || e))}</p><p><a href="#/">처음 화면으로</a></p></div>`;
    }
    swapOn(false);
  } else {
    closeRoom(); swapOn(false);
    if (shown !== 'home') { shown = 'home'; renderHome(app, progress); document.body.classList.add('on-hero'); }
    if (r.section) { const t = document.getElementById(r.section); if (t) t.scrollIntoView(); } else window.scrollTo(0, 0);
  }
  renderToc(current, progress); renderProgress(progress);
  hideLoader();
}

initChrome({ onTheme: () => { if (room) room.applyTheme(); else if (shown === 'home') { const y = scrollY; renderHome(app, progress); scrollTo(0, y); } } });
window.addEventListener('hashchange', route);
route();
setTimeout(hideLoader, 4000);
/* 첫 화면을 다 받은 뒤 한가할 때 3D 부품을 미리 받는다(데이터 절약 중이면 하지 않는다) */
const warm = () => setTimeout(async () => { if (navigator.connection && navigator.connection.saveData) return; try { roomMod = roomMod || await import('./ui/room.js'); roomMod.warm(); } catch (e) { /* 단원을 열 때 다시 받는다 */ } }, 1500);
if (document.readyState === 'complete') warm(); else window.addEventListener('load', warm);
