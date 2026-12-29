// 단종됐거나 한 세대 전인 제품의 미개봉 시세. 종류마다 최대 3개. 1순위로 올리지 않고 별도 칸에만 보여 준다.
// 2026-12-29에 중고나라에서 최근 두 달 글을 직접 읽었다. 근거와 뺀 글은 docs/research/sealed.md
//  got = 서로 다른 판매자의 값. 3명이 안 되면 범위를 보여 주지 않고 "시세 확인 어려움"으로 적는다.
//  mix = 용량이 섞여 있을 때의 설명, fresh = 같은 날 에누리 새 제품 최저가 [값, 번호, 구성]
(function (root) {
  const GF = root.GF, E = 'https://price.enuri.com/catalog/', J = 'https://web.joongna.com/search/', checked = '2026-12-29';
  const from = (list, name) => { const x = list.find(l => l.name === name); if (!x) throw new Error('바탕 제품 없음: ' + name); return x; };
  const mid = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const phone = (n) => from(GF.phones, n), tab = (n) => from(GF.tablets, n), lap = (n) => from(GF.laptops, n);
  const rows = [
    // 종류, 바탕이 되는 제품, 다른 점, 구성, 판매자별 값, 검색어, 덧붙일 것
    ['phone', phone('갤럭시 S25 울트라'), { id: 's-s25u', gb: 512, ssd: '512GB' }, '512GB', [1310000, 1550000, 1690000], '갤럭시 S25 울트라 512 미개봉', { fresh: [1719800, 140460550, '512GB'] }],
    ['phone', phone('아이폰 17 프로'), { id: 's-ip16p', name: '아이폰 16 프로', inch: 6.3, g: 199, year: 2024, until: 2033, untilMax: 2034 }, '', [1050000], '아이폰 16 프로 미개봉', {}],
    ['phone', phone('아이폰 17 프로'), { id: 's-ip15p', name: '아이폰 15 프로', inch: 6.1, g: 187, year: 2023, until: 2032, untilMax: 2033, gb: 128, ssd: '128GB' }, '128GB', [1150000, 1450000], '아이폰 15 프로 미개봉', {}],
    ['tablet', tab('갤럭시탭 S10 FE 플러스'), { id: 's-tabs10p', name: '갤럭시탭 S10 플러스', inch: 12.4, g: 571, perf: 4, panel: 5, screen: 'OLED 120Hz', kb: { price: 41700, own: false, est: false }, until: 2031, untilMax: 2031, est: false, vow: 7, year: 2024, ram: 12, gb: 256, ssd: '256GB', cell: null, tier: 3 }, '와이파이 256GB', [800000, 920000, 1000000, 1100000], '갤럭시탭 S10 플러스 미개봉', { fresh: [1099000, 128504197, '와이파이 256GB'] }],
    ['tablet', tab('아이패드 미니 (A20 프로)'), { id: 's-mini7', name: '아이패드 미니 7세대', inch: 8.3, g: 293, perf: 4, panel: 3, screen: 'LCD 60Hz', until: 2031, untilMax: 2032, est: true, year: 2024, ram: 8, gb: 128, ssd: '128GB', cell: null }, '와이파이', [760000, 790000, 880000], '아이패드 미니 7세대 미개봉', { mix: '128GB는 76만 원, 256GB는 79만 원과 88만 원이었어요.', fresh: [848350, 129695257, '와이파이 128GB'] }],
    ['laptop', lap('애플 맥북 에어 15'), { id: 's-air15m4', name: '애플 맥북 에어 15 (M4)', model: 'M4 15인치', support: 5, year: 2025 }, '', [1400000, 1700000, 1950000, 2080000], '맥북에어 15 M4 미개봉', { mix: '램 16GB·저장 512GB가 140만 원, 램 24GB·저장 512GB가 170만 원, 램 16GB·저장 1TB가 195만 원과 208만 원이었어요.', fresh: [2466740, 132730060, '램 16GB·저장 512GB'] }],
    ['laptop', lap('LG 그램 프로 16'), { id: 's-gram16-25', name: 'LG 그램 프로 16 (2025)', model: '16ZD90TS-GX5PK', kg: 1.199, year: 2025, ssd: '256GB', nowin: true }, '램 16GB·저장 256GB', [1200000, 1510000, 1550000, 1600000], '16ZD90TS-GX5PK 미개봉', { fresh: [1948980, 141689186, '램 16GB·저장 256GB'] }]
  ];
  const sealed = rows.map(([kind, base, diff, conf, got, q, more]) => ({
    kind, item: { ...base, next: undefined, note: '', dxo: 0, same: '', ...diff, price: mid(got), shop: '중고나라', url: J + encodeURIComponent(q), checked,
      deal: { conf, n: got.length, lo: Math.min(...got), hi: Math.max(...got), mix: more.mix || '', fresh: more.fresh ? { price: more.fresh[0], url: E + more.fresh[1], conf: more.fresh[2] } : null } }
  }));
  Object.assign(GF, { sealed });
  if (typeof module !== 'undefined') module.exports = GF;
})(typeof window !== 'undefined' ? window : globalThis);
