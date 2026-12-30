// 제외 → 점수 → 순위. 화면과 저장소를 모르는 순수 함수만 둔다.
(function (root) {
  const GF = root.GF = root.GF || {};
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const sum = (xs) => xs.reduce((s, x) => s + x, 0);
  const won = (n) => (n >= 10000 && n % 10000 === 0 ? (n / 10000).toLocaleString('ko-KR') + '만 원' : n.toLocaleString('ko-KR') + '원');
  const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
  const LABEL = { perf: '성능', carry: '휴대성', battery: '배터리', compat: '프로그램 호환', screen: '화면', life: '오래 쓰기', price: '가격', quiet: '조용함' };
  const TIER = { 1: '기본', 2: '중급', 3: '상급' };
  // 받침에 맞는 조사. 영어로 끝나면 읽는 소리를 몰라 받침 없는 쪽을 쓴다
  const josa = (w, a, b) => { const m = w.replace(/\s*\([^)]*\)$/, ''), n = m.charCodeAt(m.length - 1) - 0xAC00; return w + ((n >= 0 && n < 11172 && n % 28) || /[013678]$/.test(m) ? a : b); }; // S26(육)처럼 숫자로 끝나도 받침을 본다
  GF.josa = josa; GF.won = won; GF.LABEL = LABEL; GF.TIER = TIER;

  GF.linkScore = (base, got, weight) => (base + got) / (100 + weight) * 100;

  const place = (l) => (l.arch === 'mac' ? 'mac' : l.arch === 'arm' ? 'arm' : 'win');
  const giveOf = (a, p) => (GF.blockedOn(p).length ? (a.giveup || {})[p.id] || 'unsure' : null);

  // 이 노트북에서 필요한 성능. 여러 개면 가장 무거운 것에 맞춘다.
  function need(a, l, progs) {
    let c = 1, g = 1;
    const up = (v) => { c = Math.max(c, v[0]); g = Math.max(g, v[1]); };
    const load = a.load || 'unsure';
    for (const p of progs) {
      if (p[place(l)] === 'no') continue; // 안 되는 프로그램은 성능에도 넣지 않는다
      const game = GF.groups.find(x => x.id === p.group).game;
      if (game && load === 'high') up(p.rec.map(v => Math.min(4, v + 1)));
      else if (game && load === 'run') up(p.min);
      else up(p.when === 'now' ? p.rec : p.min);
    }
    const u = a.uses || {};
    const bare = [...(u.groups || []), ...(u.custom || []).map(x => x.group)];
    for (const id of bare) {
      const gr = GF.groups.find(x => x.id === id);
      if (gr && !progs.some(p => p.group === id)) up(gr.base);
    }
    if (a.multi === 'tabs') c = Math.max(c, 2);
    if (a.multi === 'heavy') c = Math.min(4, Math.max(c + 1, 3));
    return { c, g };
  }

  const weak = (l, p) => l.c < p.min[0] || l.g < p.min[1];
  // 용도를 하나도 안 골랐으면 ‘고른 일’을 말하지 않는다
  GF.noUses = (a, kind) => {
    const u = a.uses || {};
    if (kind === 'laptop') return !GF.picked(a).length && !(u.groups || []).length && !(u.custom || []).length;
    if ((a.doing || []).length) return false;
    return kind === 'phone' ? !['heavy', 'versus'].includes(a.game) : a.pen !== 'draw' && !['often', 'some'].includes(a.split);
  };
  // 성능 문장을 빼고 다른 근거로 채운다. ‘이어져요’는 원래 세 줄에 들 때만 적는다
  GF.plain = (good) => {
    const top = good.slice(0, 3);
    return good.filter(g => !/고른 일|성능/.test(g[1]) && (top.includes(g) || !/지금 쓰는 기기/.test(g[1]))).slice(0, 3).map(g => g[1]);
  };
  // 맞는 제품이 하나도 없을 때 보여 줄 가장 가까운 것. 중국 회사 제외를 고른 사람에게는 그 제품을 넣지 않는다
  GF.closest = (all, price, room, have) => {
    const hard = (x) => x.out.filter(o => o.hard).length;
    return all.filter(x => x.out.length && !x.out.some(o => o.key === 'china') && !have.some(n => n.laptop.id === x.l.id))
      .sort((m, n) => hard(m) - hard(n) || m.out.length - n.out.length || price(m.l) - price(n.l)).slice(0, room);
  };
  // 고른 것이 모두 권장 사양까지 되는지. 최소 사양만 넘으면 충분하다고 적지 않는다
  const ample = (a, l) => GF.picked(a).every(p => p[place(l)] === 'no' || (a.load === 'run' && GF.groups.find(x => x.id === p.group).game ? !weak(l, p) : l.c >= p.rec[0] && l.g >= p.rec[1]));

  // 마지막 질문에서 ‘보안’을 고르면 뺄 브랜드: 본사가 중국 본토에 있거나 그런 회사가 소유한 곳(모토로라는 레노버 소유). 대만·미국·일본 회사는 아니다. 새 브랜드를 넣을 때 확인한다
  GF.CHINA = ['레노버', '샤오미', '올도큐브', '모토로라'];
  GF.china = (a, l) => (a.top === 'safe' && GF.CHINA.includes(l.brand) ? { key: 'china', hard: true, text: '중국 회사 제품을 빼기로 했어요' } : null);
  function exclusions(a, l, progs, budgetCap) {
    const out = [];
    if (GF.china(a, l)) out.push(GF.china(a, l));
    if (l.price > budgetCap) out.push({ key: 'budget', text: '예산을 ' + won(l.price - a.budget.max) + ' 넘어요' });
    for (const p of progs) {
      const give = giveOf(a, p); // null이면 어디서나 되는 프로그램이라 3번에서 묻지 않았다
      if (give !== 'must' && !(give === null && p.when === 'now')) continue;
      if (p[place(l)] === 'no') out.push({ key: 'prog:' + p.id, hard: true, text: p.name + ' 때문에 빠졌어요' });
      else if (weak(l, p)) out.push({ key: 'power:' + p.id, hard: true, text: josa(p.name, '을', '를') + ' 돌리기에 성능이 모자라요' });
    }
    if (a.os === 'win!' && l.os !== 'win') out.push({ key: 'os', hard: true, text: '‘꼭 윈도우’를 골랐어요' });
    if (a.os === 'mac!' && l.os !== 'mac') out.push({ key: 'os', hard: true, text: '‘꼭 맥’을 골랐어요' });
    if (a.skill === 'center' && !l.as) out.push({ key: 'service', hard: true, text: '여러 지역에 서비스센터가 있는지 확인하지 못했어요' });
    return out;
  }

  const LINK = { // 노트북을 살 때의 세기
    mac: { iphone: 8, ipad: 8, mac: 8, awatch: 3, airpods: 3 },
    samsung: { galaxy: 8, galtab: 8, gwatch: 3, buds: 3 },
    win: { winpc: 3 }
  };
  function link(a, l) {
    const has = [...(a.devices || []), ...(a.wear || [])];
    let got = 0, weight = 0;
    const add = (w, ok) => { weight += w; if (ok) got += w; };
    const fits = { mac: l.os === 'mac', samsung: l.brand === '삼성', win: l.os === 'win' };
    for (const k of Object.keys(LINK)) {
      const ws = has.filter(d => LINK[k][d]).map(d => LINK[k][d]).sort((x, y) => y - x);
      if (ws.length) add(ws[0] + Math.min(4, (ws.length - 1) * 2), fits[k]);
    }
    const tie = !got ? 0 : got === weight ? 2 : 1; // 지금 쓰는 기기와 이어지는지. 2 모두, 1 일부
    if (a.os === 'win' || a.os === 'mac') add(8, l.os === a.os);
    if (weight > 25) { got = got / weight * 25; weight = 25; }
    return { got, weight, tie };
  }

  function weights(a, progs) {
    const w = { perf: 20, carry: 15, battery: 15, compat: progs.length ? 15 : 0, screen: 10, life: 10, price: 10, quiet: 5 };
    if (a.carry === 'daily') w.carry = 22; if (a.carry === 'home') w.carry = 4;
    if (a.battery === 'all') w.battery = 20; if (a.battery === 'short') w.battery = 6;
    if (a.quiet === 'often') w.quiet = 12; if (a.quiet === 'no') w.quiet = 1;
    if (a.years === 5) w.life = 15; if (a.years === 2) w.life = 5;
    if (a.load === 'daily' || a.load === 'high') w.perf = 27; if (a.load === 'rare') w.perf = 14;
    if (!a.budget || a.budget.max == null) w.price = 20;
    if (w[a.top] != null) w[a.top] *= 1.5;
    const t = sum(Object.values(w));
    for (const k in w) w[k] = w[k] / t * 100;
    return w;
  }

  function evaluate(a, l, progs, ctx) {
    const n = need(a, l, progs);
    const reach = (have, want) => (have >= want ? 1 : clamp(1 - 0.4 * (want - have)));
    const s = {};
    s.perf = (reach(l.c, n.c) + reach(l.g, n.g)) / 2;
    const kg = { daily: 1.4, home: 2.6 }[a.carry] || 1.8;
    s.carry = l.kg <= kg ? 1 : clamp(1 - (l.kg - kg) / 1.2);
    s.battery = clamp(l.hours / ({ all: 12, short: 4 }[a.battery] || 8));
    const size = l.inch < 14.5 ? 0 : l.inch < 16 ? 1 : 2;
    const want = { s: 0, m: 1, l: 2 }[a.screen];
    s.screen = 0.5 * (want == null ? 1 : 1 - Math.abs(size - want) / 2) + 0.5 * l.display / 5;
    s.quiet = l.quiet / 5;
    s.life = clamp(l.support / (typeof a.years === 'number' ? a.years : 4)) * (a.age === 'new' && l.year < ctx.year ? 0.6 : 1);
    s.price = ctx.max == null ? ctx.cheapest / l.price : clamp(1.4 - 0.8 * l.price / ctx.max, 0.1, 1);

    // 프로그램 호환: 묶음마다 평균을 내서 많이 고른 묶음이 유리해지지 않게 한다
    const at = place(l), missing = [], unsure = [], short = [], byGroup = {};
    let checkMust = false, lost = 0;
    for (const p of progs) {
      const state = p[at], give = giveOf(a, p);
      if (state === 'no') missing.push({ id: p.id, name: p.name, swap: p.swap, give });
      if (state === 'no' && give !== 'drop') lost += (give === 'swap' ? 6 : 15) * (p.when === 'now' ? 1 : 0.6); // 포기한다고 하지 않은 것이 안 되면 뒤로
      if (state !== 'no' && weak(l, p)) { short.push({ id: p.id, name: p.name, give }); if (give !== 'drop') lost += (give === 'swap' ? 8 : 20) * (p.when === 'now' ? 1 : 0.6); }
      if (state === 'check') { unsure.push({ id: p.id, name: p.name }); if (give === 'must') checkMust = true; }
      if (state === 'no' && give === 'drop') continue;
      (byGroup[p.group] = byGroup[p.group] || []).push([{ yes: 1, part: 0.5, check: 0.5, no: 0 }[state], p.when === 'now' ? 1 : 0.6]);
    }
    const gs = Object.values(byGroup).map(v => ({ m: sum(v.map(x => x[0] * x[1])) / sum(v.map(x => x[1])), w: Math.max(...v.map(x => x[1])) }));
    s.compat = gs.length ? sum(gs.map(x => x.m * x.w)) / sum(gs.map(x => x.w)) : 1;

    let base = sum(Object.keys(s).map(k => s[k] * ctx.w[k]));
    base -= Math.min(30, lost);
    if (checkMust) base -= 8;                                              // 확인 전이면 뒤로 보낸다
    if (a.uses && ((a.uses.custom || []).length || (a.uses.extra || []).some(g => (a.uses.groups || []).includes(g))) && at !== 'win') base -= 5; // 모르는 프로그램이면 일반 윈도우를 앞에
    if (!l.as && a.skill !== 'fix') base -= 4;                             // 직접 고치지 못하면 서비스센터가 적은 브랜드를 뒤로
    const k = link(a, l);
    return { laptop: l, score: clamp(GF.linkScore(clamp(base, 0, 100), k.got, k.weight), 0, 100), parts: s, need: n, missing, unsure, short, linked: k.got > 0, tie: k.tie, over: ctx.max != null && l.price > ctx.max ? l.price - ctx.max : 0 };
  }

  function explain(x, a, ctx) {
    const l = x.laptop, p = x.parts, good = [], full = p.perf >= 1 && ample(a, l);
    let bad = [];
    const add = (k, okText, badText) => { good.push([p[k] * ctx.w[k] + (a.top === k ? 20 : 0), okText, k === 'perf' ? full : p[k] >= 0.75, k]); bad.push([(1 - p[k]) * ctx.w[k], badText, okText]); if ((a.top === k || asked[k]) && k !== 'price' && !(k === 'perf' ? full || p.perf >= 1 : k === 'screen' && asked.screen ? sizeOk : p[k] >= 0.75)) x.miss.push([okText, badText]); };
    const asked = { carry: a.carry === 'daily', battery: a.battery === 'all', quiet: a.quiet === 'often', screen: ['s', 'm', 'l'].includes(a.screen) };
    x.miss = [];
    const sizeOk = !['s', 'm', 'l'].includes(a.screen) || (l.inch < 14.5 ? 's' : l.inch < 16 ? 'm' : 'l') === a.screen;
    const names = GF.picked(a).filter(g => g[place(l)] === 'yes' && !weak(l, g)).map(g => g.name).slice(0, 3).join(', ');
    add('perf', full ? (x.missing.length ? '되는 프로그램을 쓰기에는 성능이 충분해요' : '고른 일을 하기에 성능이 충분해요') : p.perf >= 1 ? '고른 일을 할 수 있는 성능이에요' : '고른 일 대부분을 할 수 있는 성능이에요', '고른 일 중 무거운 것은 느릴 수 있어요');
    const stay = a.carry === 'home';
    add('carry', l.kg + (stay ? 'kg이라 두고 쓰기에 괜찮아요' : 'kg이라 들고 다니기 좋아요'), l.kg + (stay ? 'kg이라 옮길 때 무거워요' : 'kg이라 들고 다니기엔 무거워요'));
    if (a.carry === 'daily' && l.kg > 1.5) good.pop(); // 매일 들고 다니기에 무거운 것을 좋은 점으로 적지 않는다
    add('battery', '배터리가 ' + l.hours + '시간쯤 가요', '배터리가 ' + l.hours + '시간쯤이라 충전기를 챙겨야 해요');
    add('screen', l.inch + '인치 화면이 고른 답에 맞아요', sizeOk ? '화면 색이나 밝기는 더 나은 제품이 있어요' : l.inch + '인치라 고른 화면 크기와 달라요');
    add('quiet', '조용한 곳에서 쓰기 좋아요', '힘든 작업을 하면 소리가 커질 수 있어요');
    add('life', l.support + '년쯤은 무리 없이 쓸 만해요', l.support + '년쯤 지나면 느려질 수 있어요');
    add('price', ctx.max == null ? '필요한 일을 하는 제품 중 값이 낮은 편이에요' : '예산에서 ' + won(Math.max(0, ctx.max - l.price)) + ' 남아요', '값이 높은 편이에요');
    if (x.over) good.pop();
    if (names) good.push([p.compat * ctx.w.compat + 6, josa(names, '을', '를') + ' 쓸 수 있어요', p.compat >= 0.5]);
    if (x.tie) good.push([12, x.tie === 2 ? '지금 쓰는 기기와 잘 맞아요' : '지금 쓰는 기기 가운데 일부와 잘 맞아요', true]);
    good.sort((m, n) => (n[2] - m[2]) || (n[0] - m[0]));
    x.reasons = good.slice(0, 3).map(g => g[1]);
    if (GF.noUses(a, 'laptop')) x.reasons = GF.plain(good);
    bad = bad.filter(b => !x.reasons.includes(b[2])).sort((m, n) => n[0] - m[0]); // 좋은 점으로 적은 것을 아쉬운 점에 또 적지 않는다
    x.downside = x.missing.length ? josa(x.missing.map(m => m.name).join(', '), '은', '는') + ' 이 노트북에서 안 돼요'
      : x.short.length ? josa(x.short.map(m => m.name).join(', '), '을', '를') + ' 돌리기에는 성능이 모자라요'
      : bad[0][0] > 0.5 ? bad[0][1] : '뚜렷하게 아쉬운 점은 없어요. 매장에서 화면과 키보드를 직접 확인해 보세요';
    return x;
  }

  // 용도를 안 고르면 모든 제품의 성능 점수가 만점이 된다. ‘성능’이 최우선이면 그 안에서 실제 사양으로 다시 견준다
  GF.power = (l) => (l.perf != null ? l.perf : l.c + l.g);
  const topKey = (x, a) => (x.parts[a.top] == null ? 0 : Math.round(x.parts[a.top] * 10) * 100 + (a.top === 'perf' ? GF.power(x.laptop) : 0));
  // 3점 안이면 한 묶음: 포기 못 하는 항목 → 싼 쪽. 예산을 모르면 싼 쪽만 본다
  function order(list, a, ctx) {
    const cost = (x) => x.sum || x.laptop.price; // 태블릿은 펜·키보드까지 더한 값
    const rest = [...list].sort((m, n) => n.score - m.score || cost(m) - cost(n)), out = [];
    while (rest.length) {
      const near = rest.filter(x => rest[0].score - x.score <= 3);
      const key = (x) => (ctx.max != null ? topKey(x, a) : 0);
      near.sort((m, n) => key(n) - key(m) || cost(m) - cost(n) || n.score - m.score);
      out.push(near[0]); rest.splice(rest.indexOf(near[0]), 1);
    }
    return out;
  }

  GF.order = order;
  // 예산 안에서 더 좋은 제품을 먼저 보고 싶을 때. 점수에 제품의 급(lift)을 더해 견주고, 3점 안이면 포기 못 하는 항목 → 더 좋은 쪽
  // 노트북·태블릿은 첫 질문에서 물어보고(budget.want), 스마트폰은 묻지 않고 js/phone.js의 규칙을 쓴다(사용자 결정, 0.3.4)
  // 포기 못 하는 항목이 원래 1위보다 나빠지는 제품은 급이 높아도 앞세우지 않는다
  // 고른 일을 못 하는 제품이 맨 앞인데 뒤에 할 수 있는 제품이 있으면 그것을 맨 앞으로 올린다
  GF.ableFirst = (list) => {
    const lacks = (x) => x.short.some(m => m.give !== 'drop'), y = list[0] && lacks(list[0]) ? list.find(x => !lacks(x) && !x.missing.some(m => !['drop', 'swap'].includes(m.give))) : null;
    return y ? [y, ...list.filter(x => x !== y)] : list;
  };
  GF.bestOrder = (list, a, lift, ctx, home = () => 1) => { // home: 점수가 비슷할 때 먼저 볼 제품
    const first = order(list, a, ctx)[0], keeps = (x) => (x.parts[a.top] == null || x.parts[a.top] >= first.parts[a.top] - 0.1) && (a.top !== 'battery' || x.laptop.hours >= first.laptop.hours - 1);
    const rank = new Map(list.map(x => [x, x.score + (keeps(x) ? lift(x.laptop) : 0)])), rest = [...list].sort((m, n) => rank.get(n) - rank.get(m)), out = [];
    const key = (x) => topKey(x, a);
    while (rest.length) {
      const near = rest.filter(x => rank.get(rest[0]) - rank.get(x) <= 3).sort((m, n) => key(n) - key(m) || rank.get(n) - rank.get(m));
      // 맨 앞이 뒤로 미룰 제품이고, 점수가 GF.HOME점 안으로 비슷한 다른 제품이 있으면 그쪽을 먼저
      const top = near[0], one = home(top.laptop) ? top : near.find(x => home(x.laptop) && keeps(x) && rank.get(top) - rank.get(x) <= GF.HOME) || top;
      out.push(one); rest.splice(rest.indexOf(one), 1);
    }
    return out;
  };
  GF.HOME = 1; // 안드로이드·150만 원에서 샤오미가 20~25%가 되게 맞춘 값(사용자 결정, 0.3.6). 가격 자료를 바꾸면 tests/best.test.js로 다시 본다
  GF.WANT = { title: '예산 안에서 어느 쪽을 먼저 볼까요?', help: '고르지 않으면 조건에 비슷하게 맞는 것 중 더 싼 제품을 먼저 보여 드려요.', options: [{ v: 'best', label: '성능과 기능이 더 좋은 제품' }, { v: 'save', label: '할 일에 맞으면 더 싼 제품' }] };
  const lift = (l) => 2.5 * (l.tier - 1) + 8 * (0.35 * (l.c - 1) / 3 + 0.25 * (l.display - 1) / 4 + 0.2 * clamp(l.ram / 32) + 0.2 * clamp(l.hours / 15));

  // 점수가 GF.HOME점 안으로 비슷하면 국내에서 많이 찾는 삼성·LG를 먼저. 맥은 뒤로 미루지 않는다(사용자 결정, 0.3.8)
  const home = (l) => (['삼성', 'LG', '애플'].includes(l.brand) ? 1 : 0);

  // 윈도우가 없는 노트북은 직접 설치할 수 있는 사람에게만 보여 주고, 정품이 없으면 윈도우 값을 더해 비교한다
  GF.withWindows = (a, laptops, win) => laptops.filter(l => !l.nowin || a.skill === 'install' || a.skill === 'fix')
    .map(l => (l.nowin && !a.haswin ? { ...l, body: l.price, price: l.price + win.price } : l));

  GF.recommend = (a, { laptops: list, programs, today }) => {
    const laptops = GF.withWindows(a, list, GF.WINDOWS);
    const chosen = GF.picked(a).filter(p => programs.some(q => q.id === p.id));
    const fresh = laptops.filter(l => days(l.checked, today) <= 45);
    const none = { pick: null, alts: [], near: [], ranked: [], upgrade: null, blockers: [], conflict: [] };
    if (!fresh.length) return { status: 'stale', ...none };
    const b = a.budget || {}, max = b.max == null ? null : b.max;
    const cap = max == null ? Infinity : b.over10 ? Math.round(max * 1.1) : max;
    const ctx = { max, w: weights(a, chosen), year: +today.slice(0, 4), cheapest: Math.min(...fresh.map(l => l.price)) };
    const all = fresh.map(l => ({ l, out: exclusions(a, l, chosen, cap) }));
    const ev = (l) => explain(evaluate(a, l, chosen, ctx), a, ctx);
    const ok = all.filter(x => !x.out.length).map(x => ev(x.l));
    const ranked = GF.ableFirst([...(b.want === 'best' ? GF.bestOrder(ok.filter(x => !x.over), a, lift, ctx, a.top === 'price' ? undefined : home) : order(ok.filter(x => !x.over), a, ctx)), ...order(ok.filter(x => x.over), a, ctx)]);

    const must = chosen.filter(p => giveOf(a, p) === 'must');
    const winOnly = must.filter(p => p.mac === 'no'), macOnly = must.filter(p => p.win === 'no');
    const conflict = winOnly.length && macOnly.length ? [...winOnly, ...macOnly] : [];

    const count = {};
    for (const x of all) for (const o of x.out) {
      const c = count[o.key] = count[o.key] || { key: o.key, text: '', frees: 0, hits: 0 };
      c.hits++; if (x.out.length === 1) c.frees++;
    }
    const nameOf = (id) => (chosen.find(p => p.id === id) || {}).name;
    const blockers = Object.values(count).map(c => {
      const [kind, id] = c.key.split(':');
      c.text = kind === 'budget' ? '예산 ' + won(max) : kind === 'prog' ? nameOf(id) + ' 꼭 돼야 함' : kind === 'power' ? josa(nameOf(id), '을', '를') + ' 돌릴 성능'
        : kind === 'china' ? '보안 (중국 회사 제품 제외)' : kind === 'os' ? (a.os === 'win!' ? '꼭 윈도우' : '꼭 맥') : '여러 지역의 서비스센터';
      return c;
    }).sort((m, n) => n.frees - m.frees || n.hits - m.hits);

    const pick = ranked[0] || null, alts = [];
    if (pick) {
      const others = ranked.slice(1), cheaper = others.find(x => x.laptop.price < pick.laptop.price * 0.95 && x.score >= pick.score - 15);
      if (cheaper) alts.push({ ...cheaper, label: '더 아끼면' });
      for (const x of [...others.filter(x => x.laptop.brand !== pick.laptop.brand), ...others]) {
        if (alts.length === 2) break;
        if (!alts.some(y => y.laptop.id === x.laptop.id)) alts.push({ ...x, label: '다른 선택' });
      }
    }
    const near = [];
    const room = pick ? 2 - alts.length : 2;
    if (room > 0) {
      const pool = all.filter(x => x.out.length && !x.out.some(o => o.hard)).sort((m, n) => m.l.price - n.l.price);
      for (const x of pool.slice(0, room)) near.push({ ...ev(x.l), broken: x.out.map(o => o.text) });
    }
    if (!pick) for (const x of GF.closest(all, l => l.price, 2 - near.length, near)) near.push({ ...ev(x.l), broken: x.out.map(o => o.text), hard: true });

    let upgrade = null, enough = false;
    if (pick) {
      enough = pick.parts.perf >= 1 && ample(a, pick.laptop) && !pick.short.length && !pick.missing.some(m => m.give !== 'drop');
      const up = all.filter(x => !x.out.some(o => o.hard) && x.l.tier > pick.laptop.tier && x.l.price > pick.laptop.price).map(x => ev(x.l))
        .filter(x => (enough || pick.parts.perf >= 1 ? x.parts.perf >= 1 && x.laptop.c >= pick.laptop.c && x.laptop.g >= pick.laptop.g : x.parts.perf > pick.parts.perf))
        .filter(x => pick.parts[a.top] == null || x.parts[a.top] >= pick.parts[a.top] || a.top === 'price')
        .filter(x => x.laptop.price - pick.laptop.price <= 1000000 && (!pick.linked || x.linked)) // 너무 비싸거나 쓰던 기기와 안 이어지면 권하지 않는다
        .sort((m, n) => m.laptop.price - n.laptop.price)[0];
      if (up) {
        const gains = [];
        if (up.laptop.g > pick.laptop.g) gains.push('영상 편집이나 게임이 더 부드러워요');
        if (up.laptop.c > pick.laptop.c) gains.push('여러 프로그램을 함께 켜도 덜 느려져요');
        if (up.laptop.hours > pick.laptop.hours) gains.push('배터리가 ' + (up.laptop.hours - pick.laptop.hours) + '시간쯤 더 가요');
        if (up.laptop.kg < pick.laptop.kg) gains.push('더 가벼워요');
        if (up.laptop.display > pick.laptop.display) gains.push('화면이 더 좋아요');
        upgrade = { laptop: up.laptop, diff: up.laptop.price - pick.laptop.price, tier: TIER[up.laptop.tier], gains: gains.slice(0, 2), enough, missing: up.missing };
      }
    }
    return { status: !ranked.length ? 'none' : ranked.length < 3 ? 'few' : 'ok', pick, alts, near, ranked, all, w: ctx.w, upgrade, enough, blockers, conflict, priceAge: Math.max(...fresh.map(l => days(l.checked, today))) };
  };

  // 리퍼: 예산과 꼭 조건을 지키는 것만, 할 일에 성능이 맞는 것부터 싼 순서로 최대 3개
  GF.refurb = (a, { refurbs, programs, today }) => {
    const progs = GF.picked(a).filter(p => programs.some(q => q.id === p.id)), b = a.budget || {};
    const cap = b.max == null ? Infinity : b.over10 ? Math.round(b.max * 1.1) : b.max;
    return refurbs.filter(l => days(l.checked, today) <= 45 && !exclusions(a, l, progs, cap).length)
      .map(l => { const n = need(a, l, progs); return { laptop: l, enough: l.c >= n.c && l.g >= n.g && !progs.some(p => p[place(l)] === 'no' && giveOf(a, p) !== 'drop') }; })
      .sort((m, n) => n.enough - m.enough || m.laptop.price - n.laptop.price).slice(0, 3);
  };

  // 결과 링크: 직접 적은 프로그램 이름은 담지 않는다
  const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  GF.encode = (a, pickId, date, kind = 'laptop') => {
    const u = a.uses || {};
    const safe = { ...a, uses: { items: u.items || {}, groups: [...new Set([...(u.groups || []), ...(u.custom || []).map(x => x.group)])], custom: [], extra: [...new Set([...(u.extra || []), ...(u.custom || []).map(x => x.group)])] } }; // extra: 직접 적은 것이 있던 묶음만 남긴다
    return b64(JSON.stringify({ v: 1, k: kind, a: safe, p: pickId, d: date }));
  };
  GF.decode = (s) => {
    try {
      const o = JSON.parse(unb64(s));
      if (o.v !== 1 || !o.a || typeof o.a !== 'object' || !/^\d{4}-\d\d-\d\d$/.test(o.d)) return null;
      const u = o.a.uses || {};
      const items = {}; for (const p of GF.programs) if (['now', 'plan'].includes((u.items || {})[p.id])) items[p.id] = u.items[p.id];
      const arr = (x) => (Array.isArray(x) ? x.filter(v => typeof v === 'string') : []);
      const bud = o.a.budget || {};
      return { kind: ['phone', 'tablet'].includes(o.k) ? o.k : 'laptop', pickId: String(o.p || ''), date: o.d, answers: { ...o.a, doing: arr(o.a.doing), must: arr(o.a.must), devices: arr(o.a.devices), wear: arr(o.a.wear), budget: { max: Number.isFinite(bud.max) ? bud.max : null, over10: !!bud.over10, ...(['best', 'save'].includes(bud.want) && o.k !== 'phone' ? { want: bud.want } : {}), ...(o.k === 'tablet' ? { pen: bud.pen !== false, kb: bud.kb !== false } : {}) }, uses: { items, groups: arr(u.groups), custom: [], extra: arr(u.extra) } } };
    } catch { return null; }
  };
  if (typeof module !== 'undefined') module.exports = GF;
})(typeof window !== 'undefined' ? window : globalThis);
