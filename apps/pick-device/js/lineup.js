// 결과 화면 그림. 추천한 제품의 종류와 제조사가 한눈에 보이게 모양과 색을 바꾼다. 상표는 그리지 않는다.
// 결과 화면 배경이 노랑이라 큰 면에는 노랑을 쓰지 않는다
(function () {
  const GF = window.GF = window.GF || {}, navy = '#142c45';
  const rect = (x, y, w, h, r, c = '#fff', more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${more}/>`;
  const dot = (x, y, r, c = navy, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${more}/>`;
  const at = (t, s) => `<g transform="${t}">${s}</g>`, bare = 'stroke="none"';
  const svg = (v, s) => `<svg class="art" aria-hidden="true" viewBox="${v}">${s}</svg>`;
  const face = (x, y, k, c = navy) => at(`translate(${x} ${y}) scale(${k})`, `<path stroke="${c}" stroke-width="10" d="M-29-10v12M29-10v12"/><path fill="none" stroke="${c}" stroke-width="6" d="M-12 6q12 20 24 0"/><path stroke="#ff7057" stroke-width="7" d="M-46 10h10M36 10h10"/>`);
  const shine = '<path stroke="#fff" stroke-width="6" d="M22 43l20-21M24 62l38-39"/>';
  // 두께가 있는 판: 테두리를 먼저 겹쳐 그리고 옆면을 덮은 뒤 앞면을 올린다
  const slab = (m, w, h, r, [dx, dy], side, front) => {
    const step = [0, 1, 2, 3, 4, 5, 6].map(i => [dx * i / 6, dy * i / 6]), put = (c, more) => step.map(([x, y]) => at(`translate(${x.toFixed(2)} ${y.toFixed(2)})`, at(m, rect(0, 0, w, h, r, c, more)))).join('');
    return put(navy, '') + put(side, bare) + at(m, rect(0, 0, w, h, r, front));
  };

  // 노트북
  const LID = 'matrix(1 -.22 .0813 1.05 -.4 65.4)', BASE = 'matrix(1 -.22 .85 .6 12 226)';
  const keys = (cols, c) => Array.from({ length: 4 }, (_, y) => Array.from({ length: cols }, (_, x) => rect((11 + x * 247 / cols).toFixed(1), 10 + y * 17, (247 / cols - 4).toFixed(1), 12, 2, c(x, y))).join('')).join('');
  const rays = '<path class="rays" stroke-width="8" d="M58-18l-7-18M133-18v-20M208-18l7-18M-20 52l-20-6M-22 108h-21"/>';
  const props = {
    pad: '<path fill="#fff" d="M-34-20h68q17 0 21 24l5 26q0 14-12 14-8 0-18-19h-60q-10 19-18 19-12 0-12-14l5-26q4-24 21-24Z"/><path stroke-width="7" d="M-32-6v18M-41 3h18"/>' + dot(24, -4, 5, '#ff7057') + dot(36, 7, 5, '#69ebc5'),
    feather: '<path fill="#fff" d="M-30 44Q-44-8 2-40 22-52 40-48 42-22 26 4 8 34-30 44Z"/><path fill="none" stroke-width="5" d="M-42 60Q-16 16 24-30M-14 20l22-3M-2 2l22-4"/>',
    paper: '<path fill="#fff" d="M-32-44h44l22 22v68h-66Z"/><path fill="#d7ecff" d="M12-44v22h22Z"/><path stroke="#66caff" stroke-width="7" d="M-18-14h20M-18 4h38M-18 22h38"/>',
    pen: at('rotate(28)', '<path fill="#fff" d="M-9-52h18v82l-9 20-9-20Z"/><path fill="#142c45" d="M-4 42h8l-4 8Z"/><path d="M-9-34H9"/>') + '<path fill="none" stroke="#ff7057" stroke-width="7" d="M-50 54q12-16 22-2t22-2"/>'
  };
  const laptops = {
    mac: { side: '#9fb0c1', body: '#dce4ec', bezel: navy, screen: '#66caff', key: () => navy, well: navy, thin: 9, trackpad: [82, 82, 102, 34],
      on: `<path fill="#ff947c" ${bare} d="M10 110Q70 60 130 104T256 84V136Q256 142 250 142H16Q10 142 10 136Z"/><path fill="#ffc5b3" ${bare} d="M10 128Q80 92 150 126T256 116V136Q256 142 250 142H16Q10 142 10 136Z"/><path fill="${navy}" ${bare} d="M108 8h50v9q0 6-6 6h-38q-6 0-6-6Z"/>` },
    game: { side: '#0f1c33', body: '#2f3b5c', bezel: '#2f3b5c', screen: '#a88bff', key: x => ['#ff7057', '#ff947c', '#ffe843', '#69ebc5', '#66caff'][Math.floor(x / 2.7)], thin: 16, trackpad: [97, 82, 74, 31], prop: 'pad', glow: true,
      on: `<path fill="none" stroke="#fff" stroke-width="5" d="M206 24h36v16M24 112v16h36"/><path stroke="#ffe843" stroke-width="8" d="M150 126h88"/><path stroke="#ff7057" stroke-width="8" d="M150 126h52"/>` },
    ultra: { side: '#5fbfa3', body: '#ecfff8', bezel: '#ecfff8', screen: '#69ebc5', key: () => '#2c7a66', thin: 5, trackpad: [90, 82, 88, 33], prop: 'feather', slim: 5 },
    office: { side: '#8daec9', body: '#fff', bezel: '#fff', screen: '#66caff', key: (x) => (x > 12 ? '#8daec9' : navy), cols: 16, thin: 12, trackpad: [75, 82, 74, 31], prop: 'paper',
      on: `<path fill="${navy}" ${bare} d="M10 128H256V136Q256 142 250 142H16Q10 142 10 136Z"/><path stroke="#fff" stroke-width="7" d="M112 135h.1M128 135h.1M144 135h.1"/>` },
    flip: { side: '#d9745a', body: '#ffe1d7', bezel: navy, screen: '#ff947c', key: () => navy, thin: 7, trackpad: [97, 82, 74, 31], prop: 'pen',
      on: '<path fill="none" stroke="#fff" stroke-width="6" d="M196 40q14-18 22 0t20-4"/>' }
  };
  const laptop = (k) => {
    const v = { ...laptops[k] }; if (k !== 'game') Object.assign(v, k === 'mac' ? { side: P[1], body: P[0] === '#4a6a92' ? '#f3f6f9' : P[0] } : { side: P[1], body: k === 'office' ? '#fff' : P[0] === '#4a6a92' ? '#f3f6f9' : P[0], bezel: k === 'flip' ? navy : k === 'office' ? '#fff' : P[0] });
    else v.screen = GAME[rank % 4];
    const b = v.slim || 10, [x, y, w, h] = v.trackpad;
    return svg('-46 -40 442 362', at(LID, rays) +
      (v.glow ? at(BASE, rect(4, 22, 258, 116, 16, '#ff7057', bare)) : '') +
      slab(BASE, 266, 120, 10, [0, v.thin * .8], v.side, v.body) +
      at(BASE, `<g stroke-width="2">${v.well ? rect(7, 6, 252, 71, 5, '#51657a') : ''}${keys(v.cols || 13, v.key)}${rect(x, y, w, h, 4, v.glow ? '#4b5a85' : '#d7ecff')}</g>`) +
      slab(LID, 266, 153, k === 'mac' ? 15 : k === 'game' ? 6 : 12, [-v.thin * .5, -v.thin * .25], v.side, v.bezel) +
      at(LID, (k === 'game' ? rect(b, b, 266 - 2 * b, 153 - 2 * b, 6, v.screen) : wall(k === 'mac' ? 'apple' : B === '삼성' ? 'samsung' : 'etc', b, b, 266 - 2 * b, 153 - 2 * b - (v.slim ? 6 : 0), 6) + (k === 'mac' ? `<path fill="${navy}" ${bare} d="M108 8h50v9q0 6-6 6h-38q-6 0-6-6Z"/>` : '')) + (k === 'game' ? v.on : '') + shine + face(133, 74, 1.12) + (k === 'mac' ? '' : dot(133, b / 2, 1))) +
      (v.prop ? at('translate(340 112)', props[v.prop]) : ''));
  };

  // 색 묶음: 몸체, 옆면, 화면, 무늬 두 가지
  const GAME = ['#a88bff', '#ff947c', '#69ebc5', '#66caff'];
  const POOL = [['#66caff','#2b7fb5','#ffc5b3','#ff947c','#fff'],['#ff947c','#d9745a','#8fdcff','#fff','#66caff'],['#69ebc5','#1f9c7b','#ffb3cf','#ff7fae','#fff'],['#ffa3c4','#c65b88','#a5f3dc','#69ebc5','#fff'],['#f3f6f9','#9fb0c1','#66caff','#ff947c','#fff'],['#4a6a92','#1f3a5c','#a5f3dc','#66caff','#fff'],['#a88bff','#6547c4','#ffd0c2','#ff947c','#fff']];
  const hash = (t) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  let B = '', P = POOL[0], uid = 0, rank = 0;
  // 제조사 무늬: 애플 물결, 삼성 겹친 원, 그 밖 비스듬한 띠
  const wall = (maker, x, y, w, h, r) => { const id = 'w' + (++uid), c = P;
    const s = maker === 'apple' ? `<path fill="${c[3]}" d="M${x} ${y + h * .66}q${w * .25} ${-h * .16} ${w * .5} 0t${w * .5} ${-h * .06}V${y + h}H${x}Z"/><path fill="${c[4]}" d="M${x} ${y + h * .8}q${w * .25} ${-h * .12} ${w * .5} 0t${w * .5} ${-h * .05}V${y + h}H${x}Z"/>`
      : maker === 'samsung' ? `<circle cx="${x + w * .9}" cy="${y + h * .86}" r="${Math.min(w, h) * .46}" fill="${c[3]}"/><circle cx="${x + w * .9}" cy="${y + h * .86}" r="${Math.min(w, h) * .27}" fill="${c[4]}"/><circle cx="${x + w * .06}" cy="${y + h * .12}" r="${Math.min(w, h) * .2}" fill="${c[3]}"/>`
      : `<path fill="${c[3]}" d="M${x} ${y + h}V${y + h * .72}L${x + w} ${y + h * .5}V${y + h * .72}L${x + w * .1} ${y + h}Z"/><path fill="${c[4]}" d="M${x + w * .3} ${y + h}L${x + w} ${y + h * .8}V${y + h}Z"/>`;
    return rect(x, y, w, h, r, c[2]) + `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#${id})" stroke="none">${s}</g>` + rect(x, y, w, h, r, 'none'); };

  // 스마트폰: 앞면 뒤로 같은 제품의 뒷면이 보인다. 제조사마다 다른 카메라 배치가 구분점이다
  const lens = (x, y, r = 12) => dot(x, y, r, navy) + dot(x, y, r * .45, '#66caff', bare), lamp = (x, y) => dot(x, y, 4, '#ffe843');
  const cams = {
    pro: rect(7, 9, 97, 50, 16, '#ffffff66') + lens(24, 24, 10) + lens(24, 45, 10) + lens(46, 34, 10) + lamp(88, 24), // 가로로 긴 단 위에 렌즈 셋
    two: rect(10, 10, 32, 60, 16, '#fff') + lens(26, 26, 10) + lens(26, 53, 10) + lamp(56, 26),
    bar: rect(7, 10, 97, 32, 16, '#fff') + lens(25, 26, 10) + lamp(88, 26),
    one: lens(27, 28, 13) + lamp(52, 28),
    three: lens(24, 25) + lens(24, 55) + lens(24, 85) + lamp(48, 25),
    ultra: lens(24, 25, 13) + lens(24, 57, 13) + lens(24, 88, 13) + lens(52, 40, 7) + lens(52, 68, 7),
    pair: rect(10, 10, 28, 62, 14, '#ffffff99') + lens(24, 27, 10) + lens(24, 54, 10),
    island: rect(9, 9, 30, 92, 15, '#ffffff99') + lens(24, 25, 9) + lens(24, 55, 9) + lens(24, 85, 9),
    block: rect(9, 9, 62, 62, 16, '#ffffff99') + lens(26, 26, 10) + lens(54, 26, 10) + lens(26, 54, 10) + lamp(54, 54)
  };
  const FRONT = 'matrix(.95 -.22 .2 .97 14 58)', BACK = 'matrix(.95 .2 -.2 .97 192 18)';
  const hole = (maker, w) => (maker === 'apple' ? rect(w / 2 - 16, 15, 32, 9, 4.5, navy) : dot(w / 2, 19, 4));
  const phone = (maker, cam, form) => {
    const m = { back: P[0], edge: P[1], screen: P[2] }, r = cam === 'ultra' ? 8 : maker === 'apple' ? 24 : 17, W = form === 'fold' ? 176 : 111;
    const glow = (w) => `<path class="rays" stroke-width="7" d="M-14 40l-19-8M-15 99h-21M-14 160l-19 8M${w * .3} -14l-5-17M${w * .72} -14l5-17"/>`;
    const front = slab(FRONT, W, 198, r, [-7, 4], navy, '#fff') + at(FRONT, wall(maker, 6, 6, W - 12, 186, r - 4) +
      (form ? (form === 'fold' ? `<path stroke-width="4" stroke-dasharray="1 9" d="M88 9v58M88 130v58"/>` : '<path stroke-width="4" stroke-dasharray="1 9" d="M9 99h93"/>') : '') +
      (form === 'fold' ? dot(134, 19, 4) : hole(maker, W)) + face(W / 2, form === 'flip' ? 62 : 97, form === 'fold' ? 1.1 : .82) + `<path stroke-width="4" d="M${W / 2 - 15} 182h30"/>`);
    const back = form === 'flip' // 접으면 작은 네모가 된다
      ? slab('matrix(.95 .2 -.2 .97 176 96)', 111, 104, 15, [7, 4], m.edge, m.back) + at('matrix(.95 .2 -.2 .97 176 96)', rect(8, 8, 95, 76, 10, navy) + lens(24, 25, 10) + lens(50, 25, 10) + face(58, 60, .62, '#fff'))
      : slab(form === 'fold' ? 'matrix(.95 .2 -.2 .97 238 18)' : BACK, 111, 198, r, [7, 4], m.edge, m.back) + at(form === 'fold' ? 'matrix(.95 .2 -.2 .97 238 18)' : BACK, cams[cam]);
    const pen = cam === 'ultra' ? at('matrix(.95 .2 -.2 .97 192 18)', '<path fill="#fff" d="M122 40h12v112l-6 16-6-16Z"/><path d="M122 58h12"/>') : '';
    return svg(form === 'fold' ? '-34 -26 400 304' : '-34 -26 356 304', at(FRONT, glow(W)) + pen + back + front);
  };

  // 태블릿: 화면, 펜, 커버가 제조사마다 다르다
  const SLATE = 'matrix(1 -.22 -.2113 1.0801 114.9 71.8)', COVER = 'matrix(1 -.22 -.45 .42 80 253)';
  const pencil = (c, tip) => `<path fill="${c}" d="M36-15h152v13H36Z"/><path fill="${tip}" d="M36-15l-19 6.500 19 6.500Z"/><path d="M160-15v13"/>`;
  const tablets = {
    apple: { frame: navy, rim: '#c9d5e0', screen: '#ff947c', r: 20, side: '#9fb0c1', cover: '#f3f6f9', pen: pencil('#fff', '#c9d5e0'),
      deck: `<g stroke-width="2">${Array.from({ length: 4 }, (_, y) => Array.from({ length: 11 }, (_, x) => rect(13 + x * 17.8, 14 + y * 21, 14, 16, 3, navy)).join('')).join('')}</g>` + rect(72, 106, 76, 44, 6, '#d7ecff'),
      on: `<path fill="#ffc5b3" ${bare} d="M10 112Q70 70 120 108T210 92V141Q210 155 196 155H24Q10 155 10 141Z"/>` },
    samsung: { frame: '#24507a', rim: navy, screen: '#66caff', r: 11, side: '#24507a', cover: '#2b7fb5', pen: pencil('#dff2ff', navy) + '<path stroke-width="4" d="M136-8.500h10"/>',
      deck: '<path fill="none" stroke="#fff" stroke-width="5" d="M34 92q20-40 36-4t34-8 30 4 26-8"/>', on: '' },
    etc: { frame: '#fff', rim: '#1f9c7b', screen: '#69ebc5', r: 15, side: '#1f9c7b', cover: '#d5fbee', pen: '',
      deck: '<path fill="none" stroke-width="3" d="M0 55H220M0 110H220"/>', on: `<path fill="#fff" d="M150 104l28 16-28 16Z"/>` },
    game: { frame: '#2f3b5c', rim: '#0f1c33', screen: '#a88bff', r: 13, side: '#0f1c33', cover: '#2f3b5c', pen: '',
      deck: '', on: `<path fill="none" stroke="#fff" stroke-width="5" d="M164 24h32v16M24 124v16h32"/>` }
  };
  const tablet = (k, notch, pen) => {
    const v = { ...tablets[k] }; if (k === 'game') v.screen = GAME[rank % 4]; else Object.assign(v, { screen: P[2], cover: k === 'apple' ? '#f3f6f9' : P[0], side: P[1], rim: P[1], on: '' }); if (!pen) v.pen = '';
    const ray = `<path class="rays" stroke-width="7" d="M-18 40l-20-6M-19 92h-21${v.pen ? '' : 'M60-14l-5-19M112-14v-20M164-14l5-19'}M236 40l20-7M237 92h20"/>`;
    return svg('-20 -6 402 350', at(SLATE, ray) + at('matrix(20.07 -102.6 38 -35.5 294 207)', `<path fill="${v.side}" stroke="none" d="M0 0H1L0 1Z"/>`) +
      slab(COVER, 220, 165, 14, [0, 7], v.side, v.cover) + at(COVER, v.deck) + (k === 'game' ? at('matrix(1.5 -.33 -.3 1.1 158 268)', props.pad) : '') +
      slab(SLATE, 220, 165, v.r, [6, 5], v.rim, v.frame) + at(SLATE, v.pen + (k === 'game' ? rect(9, 9, 202, 147, v.r - 5, v.screen) : wall(k, 9, 9, 202, 147, v.r - 5)) + v.on + (notch ? `<path fill="${v.frame}" ${bare} d="M92 8h36v5q0 6-6 6h-24q-6 0-6-6Z"/>` : '') + shine + face(110, 76, .98)));
  };

  // 어떤 그림을 쓸지 정한다. 이름표는 화면에 글로 적는다
  GF.lineup = (kind, l) => {
    B = l.brand; // 색은 제품마다 다르게 준다. 같은 제조사 목록에서 이웃한 제품끼리는 색이 겹치지 않는다
    const mates = (GF[kind + 's'] || []).filter(x => x.brand === l.brand), at0 = mates.findIndex(x => x.name === l.name);
    rank = hash(l.brand) + (at0 < 0 ? hash(l.name) : at0); P = POOL[rank % (kind === 'laptop' ? 6 : 7)];
    const n = l.name, maker = l.brand === '애플' ? 'apple' : l.brand === '삼성' ? 'samsung' : 'etc';
    if (kind === 'laptop') {
      const k = l.os === 'mac' ? 'mac' : l.g >= 3 || /게임|게이밍/.test(n) ? 'game' : /플립|서피스 프로/.test(n) ? 'flip' : l.kg <= 1.25 || (l.tier >= 2 && l.kg <= (l.inch >= 15 ? 1.6 : 1.4)) ? 'ultra' : 'office';
      return { key: k, tag: l.brand + ' · ' + { mac: '맥북', game: '게이밍 노트북', flip: '접거나 떼어 쓰는 노트북', ultra: '가벼운 울트라북', office: '사무용 노트북' }[k], art: laptop(k) };
    }
    if (kind === 'tablet') {
      const k = /리전/.test(n) ? 'game' : maker;
      return { key: k, tag: l.brand + ' · ' + { game: '게이밍 태블릿', apple: '아이패드', samsung: '갤럭시탭', etc: '안드로이드 태블릿' }[k], art: tablet(k, /갤럭시탭.*울트라/.test(n), l.pen) };
    }
    const form = l.fold || '', cam = maker === 'apple' ? (/17e/.test(n) ? 'one' : /에어/.test(n) ? 'bar' : /프로/.test(n) ? 'pro' : 'two') : maker === 'samsung' ? (/울트라/.test(n) ? 'ultra' : /엣지/.test(n) ? 'pair' : /갤럭시 A/.test(n) ? 'island' : 'three') : 'block';
    return { key: maker + '-' + (form || cam), tag: l.brand + ' · ' + (maker === 'apple' ? '아이폰' : maker === 'samsung' ? '갤럭시' : '안드로이드폰') + (form ? ' (접는 폰)' : ''), art: phone(maker, cam, form) };
  };
})();
