// 기기 그림. --o가 1이면 접히거나 꺼져서 자는 모습, 0이면 다 펴지거나 켜진 모습이고 그 사이 값이면 중간까지 간다(style.css의 @property --o)
(function () {
const navy = '#142c45', blue = '#66caff', mint = '#69ebc5', pink = '#ff947c', steel = '#8daec9', coral = '#ffc5b3', rust = '#d9745a';
const rect = (x, y, w, h, r, c = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot = (x, y, r, c = navy) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const group = (t, s) => `<g transform="${t}">${s}</g>`;
const svg = (v, s) => `<svg class="art" aria-hidden="true" viewBox="${v}">${s}</svg>`;
const shine = '<path stroke="#fff" stroke-width="6" d="M22 43l20-21M24 62l38-39"/>';
const eyes = '<path stroke-width="10" d="M-29-10v12M29-10v12"/>', smile = '<path fill="none" stroke-width="6" d="M-12 6q12 20 24 0"/><path stroke="#ff7057" stroke-width="7" d="M-46 10h10M36 10h10"/>';
const face = (x, y, k) => `<g class="eye" transform="translate(${x} ${y}) scale(${k})">${eyes}${smile}</g>`;
const sleep = (x, y, k, ky = k, c = navy) => group(`translate(${x} ${y}) scale(${k} ${ky})`, `<path fill="none" stroke="${c}" stroke-width="8" d="M-40-7q11 11 22 0M18-7q11 11 22 0M-7 12q7 6 14 0"/><path stroke="#ff7057" stroke-width="7" d="M-52 10h9M43 10h9"/>`);
const Z = (x, y, k, n) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="zz" style="--n:${n}"><path fill="none" stroke-width="15" d="M0 0H20L0 24H20"/><path fill="none" stroke="#fff" stroke-width="6" d="M0 0H20L0 24H20"/></g></g>`;
const snore = (x, y) => Z(x, y - 22, .85, 0) + Z(x + 26, y - 58, 1.15, 1) + Z(x + 62, y - 106, 1.55, 2);
// 경첩: 각도 --a에 따라 판의 세로 방향이 F(0도)와 Z(90도) 사이를 돈다. n은 두께 방향
const mix = (p, q) => `calc(cos(var(--a))*${p} + sin(var(--a))*${q})`;
const leaf = (u, F, Z, [x, y], N, M, k, s) => `<g style="transform:matrix(${u[0]},${u[1]},${mix(F[0], Z[0])},${mix(F[1], Z[1])},calc(${x} + ${k}*${mix(N[0], M[0])}),calc(${y} + ${k}*${mix(N[1], M[1])}))">${s}</g>`;
const hinge = (angle, s) => `<g style="--a:${angle}">${s}</g>`;
const when = (turn, sign, s) => `<g style="opacity:clamp(0,calc(${sign}*(sin(var(--a) - ${turn}deg))*9999),1)">${s}</g>`; // 앞면·뒷면 가운데 보이는 쪽만
const flip = (len, s) => group(`matrix(1 0 0 -1 0 ${len})`, s);
// 두께가 있는 판. 앞뒤 두 장의 바깥 윤곽을 하나로 이어 도형 하나로 그린다. 각도가 바뀔 때마다 draw가 윤곽을 다시 계산한다
const boards = {};
const board = (name, turn, u, F, Z, o, N, M, w, len, r) => {
  const flat = [[w - r, r, -90], [w - r, len - r, 0], [r, len - r, 90], [r, r, 180]].flatMap(([x, y, a]) => [0, 1, 2, 3, 4, 5, 6].map(i => { const t = (a + i * 15) * Math.PI / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)]; }));
  boards[name] = (v) => {
    const a = turn(v) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), f = [0, 1].map(i => F[i] * c + Z[i] * s), d = [0, 1].map(i => N[i] * c + M[i] * s);
    const at = (k) => flat.map(([x, y]) => [0, 1].map(i => o[i] + k * d[i] + x * u[i] + y * f[i]));
    const line = (q) => 'M' + q.map(n => n[0].toFixed(1) + ' ' + n[1].toFixed(1)).join('L') + 'Z', p = [at(0), at(1)];
    return [line(p[0]), line(p[1]), line(hull(p[0].concat(p[1])))];
  };
  const part = (k, c) => `<path data-board="${name}" data-k="${k}" fill="${c}" stroke="${navy}" stroke-width="6" paint-order="stroke"/>`;
  return { body: (c) => part(2, c), face: part };
};
const hull = (q) => {
  q.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (l) => { const h = []; for (const n of l) { for (;;) { const b = h[h.length - 1], a = h[h.length - 2]; if (a && (b[0] - a[0]) * (n[1] - a[1]) <= (b[1] - a[1]) * (n[0] - a[0])) h.pop(); else break; } h.push(n); } return h.slice(0, -1); };
  return half(q).concat(half(q.reverse()));
};
const draw = (svg, o) => { const seen = {}; for (const e of svg.querySelectorAll('[data-board]')) { const n = e.dataset.board; e.setAttribute('d', (seen[n] = seen[n] || boards[n](1 - o))[e.dataset.k]); } };
const P = 'calc(1 - var(--o))';
const show = (from, sign, s) => `<g style="opacity:clamp(0,calc(${sign}*(${P} - ${from})*9999),1)">${s}</g>`;
// 다 펴지거나 켜졌을 때 화면 둘레에 생기는 빛줄기. top은 위쪽 줄기가 시작하는 높이
const rays = (w, h, top) => show(.95, 1, `<path class="rays" fill="none" stroke-width="7" d="M-22 ${h * .2}l-20-7M-24 ${h * .52}h-21M${w + 20} ${h * .2}l20-7M${w + 22} ${h * .52}h21M${w * .24} ${top}l-7-18M${w * .5} ${top - 2}v-20M${w * .76} ${top}l7-18"/>`);

// 노트북: 덮개가 열린다
const keys = Array.from({ length: 52 }, (_, i) => rect(11 + i % 13 * 19, 10 + Math.floor(i / 13) * 17, 15, 12, 2, navy)).join('');
const lid = (k, s) => leaf([1, -.22], [.667, .47], [0, -1], [12, 226], [0, -8], [-6, -4], k, s);
const lidBoard = board('lid', p => 3 + 94 * p, [1, -.22], [.667, .47], [0, -1], [12, 226], [0, -8], [-6, -4], 266, 153, 12);
// 하판도 덮개처럼 두께가 똑바로 아래로 떨어지는 판이다. 움직이지는 않는다
const baseBoard = board('base', () => 0, [1, -.22], [.85, .6], [0, -1], [12, 226], [0, 13], [0, 13], 266, 120, 10);
const laptop = svg('-14 0 408 318',
  baseBoard.body(steel) + baseBoard.face(0, '#fff') +
  group('matrix(1 -.22 .85 .6 12 226)', `<g stroke-width="2">${keys}${rect(97, 82, 74, 31, 4, '#d7ecff')}</g>`) +
  hinge(`calc(3deg + 94deg*${P})`, lidBoard.body(steel) +
    when(31.66, -1, lidBoard.face(1, '#fff') + lid(1, sleep(133, 76, 1.7, 2.1)) + snore(206, 176)) +
    when(31.66, 1, lidBoard.face(0, '#fff') + lid(0, flip(153, rays(266, 153, -20) + rect(10, 10, 246, 132, 6, blue) + shine + face(133, 78, 1.12) + dot(133, 5, 1))))));

// 태블릿: 덮개를 앞으로 젖히고, 그 위에 비스듬히 선다
const T = [80, 250], back = [.45, -.42];
const slate = (s) => leaf([1, -.22], back, [0, -1], T, [0, 0], [0, 0], 0, s);
const cover = (k, s) => leaf([1, -.22], [-.45, .42], [0, -1], [T[0], T[1] + 3], [0, 6], [4, -3], k, s);
const coverBoard = board('cover', p => 177 * Math.min(1, Math.max(0, 1 - p / .55)), [1, -.22], [-.45, .42], [0, -1], [T[0], T[1] + 3], [0, 6], [4, -3], 220, 165, 14);
const tablet = svg('-4 0 386 336',
  group(`matrix(1 -.22 .45 -.42 ${T[0]} ${T[1] + 10})`, rect(-4, -4, 228, 100, 8, rust)) +
  hinge(`calc(62deg*clamp(0, (${P} - .45)/.55, 1))`,
    `<g style="transform:matrix(${mix(back[0] * 95, 0)},${mix(back[1] * 95, -95)},38,-35.500,${T[0] + 214},${T[1] - 43})"><path fill="${rust}" stroke="none" d="M0 0H1L0 1Z"/></g>` +
    `<g style="transform:translate(0px,8px)">${slate(rect(0, 0, 220, 165, 16, navy))}</g>` +
    slate(flip(165, rays(220, 165, -30) + rect(32, -13, 156, 12, 6) + '<path d="M36-13l-19 6 19 6Z"/><path d="M160-13v12"/>' + rect(0, 0, 220, 165, 16) + rect(10, 10, 200, 145, 10, mint) + shine + face(110, 81, .94)))) +
  hinge(`calc(177deg*clamp(0, 1 - ${P}/.55, 1))`, coverBoard.body(rust) +
    when(17.8, 1, coverBoard.face(1, coral) + cover(1, flip(165, sleep(110, 84, 1.45, 1.75))) + `<g style="transform:translate(calc(${T[0] + 60}px + 165px*${mix(-.45, 0)}),calc(${T[1] - 16}px + 165px*${mix(.42, -1)}))">${snore(0, 0)}</g>`) +
    when(17.8, -1, coverBoard.face(0, coral) + cover(0, '<path fill="none" stroke-width="2.5" d="M0 55H220M0 110H220"/>'))));

// 스마트폰: 꺼진 화면이 켜진다. 가운데에서 빛이 번지고, 다 켜지면 둘레에 빛줄기가 생긴다
const lit = `clamp(0px, calc((${P} - .29)*4000px), calc(46px + 66px*(${P} - .29)/.71))`;
const phone = svg('-24 -14 252 284', group('matrix(.92 -.32 .3 .94 20 57)',
  show(.95, 1, '<path class="rays" stroke-width="7" d="M-30 34l-20-8M-32 99h-22M-30 164l-20 8M139 34l20-8M141 99h22M139 164l20 8M30-20l-6-18M81-20l6-18"/>') +
  rect(-7, 4, 111, 198, 19, navy) + rect(-3.5, 2, 111, 198, 19, navy) + rect(0, 0, 111, 198, 19) +
  rect(7, 7, 97, 184, 13, '#2d4a68') +
  `<rect x="7" y="7" width="97" height="184" rx="13" stroke="none" fill="${pink}" style="clip-path:circle(${lit} at 50% 50%)"/>` +
  '<rect x="7" y="7" width="97" height="184" rx="13" fill="none"/>' + rect(41, 15, 29, 6, 3, navy) +
  show(.29, -1, sleep(55, 97, .82, .95, '#fff')) + show(.29, 1, face(55, 97, .82) + '<path stroke-width="4" d="M40 180h31"/>')) +
  show(.29, -1, snore(140, 74)));

window.GF = window.GF || {};
window.GF.art = { laptop, tablet, phone };
// CSS cos()를 모르는 오래된 브라우저에는 다 펴진 모습을 숫자로 계산해 고정해 둔다
const old = !(window.CSS && CSS.supports && CSS.supports('opacity', 'calc(cos(0deg))'));
window.GF.artFix = (root, force) => {
  if (!old && !force) return root;
  const C = (a, x, b) => Math.max(a, Math.min(x, b));
  const val = (s, a) => Function('C', 'a', 'return ' + s.replace(/var\(--o\)/g, '0').replace(/var\(--a\)/g, 'a').replace(/([\d.]+)deg/g, '($1*Math.PI/180)').replace(/([\d.]+)px/g, '$1').replace(/calc\(/g, '(').replace(/clamp\(/g, 'C(').replace(/\b(cos|sin)\(/g, 'Math.$1('))(C, a);
  const walk = (e, a) => {
    const s = e.getAttribute('style') || '', cut = (re) => (re.exec(s) || [])[1]; let v;
    if ((v = cut(/^--a:(.*)$/))) a = val(v, a);
    if ((v = cut(/^transform:matrix\((.*)\)$/))) { e.removeAttribute('style'); e.setAttribute('transform', 'matrix(' + val('[' + v + ']', a).join(' ') + ')'); }
    if ((v = cut(/^transform:translate\((.*)\)$/))) { e.removeAttribute('style'); e.setAttribute('transform', 'translate(' + val('[' + v + ']', a).join(' ') + ')'); }
    if ((v = cut(/^opacity:(.*)$/))) e.setAttribute('style', 'opacity:' + val(v, a));
    if ((v = cut(/^clip-path:circle\((.*) at 50% 50%\)$/))) e.setAttribute('style', 'clip-path:circle(' + val(v, a) + 'px at 50% 50%)');
    for (const c of e.children) walk(c, a);
  };
  draw(root, 0); walk(root, 0); return root;
};
// --o가 바뀌는 동안에만 판을 다시 그린다. 멈춰 있으면 아무 일도 하지 않는다
const live = new Set(); let frame = 0;
const now = (svg) => { const o = parseFloat(getComputedStyle(svg).getPropertyValue('--o')); if (o === o && svg.lastO !== o) draw(svg, svg.lastO = o); };
const tick = () => { for (const v of live) v.isConnected ? now(v) : live.delete(v); frame = live.size ? requestAnimationFrame(tick) : 0; };
window.GF.artSync = (svg) => { if (!old) queueMicrotask(() => { if (svg.isConnected) now(svg); }); return svg; };
if (!old) {
  const each = (e, f) => { if (e.propertyName === '--o') for (const v of e.target.querySelectorAll('svg.art')) if (v.querySelector('[data-board]')) f(v); };
  document.addEventListener('transitionrun', e => each(e, v => { live.add(v); frame = frame || requestAnimationFrame(tick); }));
  for (const t of ['transitionend', 'transitioncancel']) document.addEventListener(t, e => each(e, v => { live.delete(v); now(v); }));
}
})();
