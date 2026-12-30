// 스마트폰 문항 15개와 추천 계산. 결과 모양은 노트북(js/recommend.js)과 같아서 화면을 함께 쓴다.
(function (root) {
  const GF = root.GF = root.GF || {};
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const won = (n) => GF.won(n), days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
  const has = (list, v) => Array.isArray(list) && list.includes(v);

  GF.phoneQuestions = (a = {}) => {
    const o = (v, label) => ({ v, label }), NOT_SURE = o('unsure', '잘 모르겠어요');
    const single = (id, short, title, options, help) => ({ id, short, type: 'single', title, help, options: [...options, NOT_SURE] });
    return [
      { id: 'budget', short: '예산', type: 'budget', title: '최대 얼마까지 쓸 수 있으세요?', help: '통신사 할부나 지원금은 넣지 않고 자급제 기기 값으로 비교해요.',
        options: [o(400000, '40만 원'), o(600000, '60만 원'), o(900000, '90만 원'), o(1200000, '120만 원'), o(1500000, '150만 원'), o(2000000, '200만 원'), o(2500000, '250만 원'), o(3500000, '350만 원'), o(null, '아직 모르겠어요')] },
      { id: 'doing', short: '많이 할 일', type: 'many', max: 2, skip: '고르지 않고 다음', title: '폰으로 가장 많이 할 일은?', help: '2개까지 고를 수 있어요.',
        options: [o('talk', '연락·SNS'), o('photo', '사진·영상 찍기'), o('watch', '영상 보기'), o('game', '게임'), o('study', '공부·업무')] },
      { id: 'must', short: '꼭 필요한 것', type: 'many', extra: has(a.must, 'rec') ? { id: 'carrier', title: '새 폰은 어느 통신사로 쓰나요?', help: '아이폰은 통신사에 따라 안내음 없는 녹음이 되기도, 안 되기도 해요.', options: [o('skt', 'SK텔레콤'), o('lgu', 'LG유플러스'), o('kt', 'KT'), o('mvno', '알뜰폰'), NOT_SURE] } : null, title: '꼭 있어야 하는 게 있나요?', help: '고른 것이 안 되거나, 되는지 확인하지 못한 폰은 빼고 추천해요.',
        options: [o('rec', '상대에게 안내음 없이 통화 녹음'), o('transit', '교통카드'), o('pay', '카드 없이 폰으로 결제'), o('water', '물에 빠져도 되는 방수'), o('as', '여러 지역의 서비스센터')] },
      { id: 'devices', short: '쓰는 기기', type: 'many', title: '새 폰과 함께 쓸 기기가 있나요?', help: '여러 개 골라도 돼요. 곧 바꿀 기기는 빼 주세요.', options: [o('ipad', '아이패드'), o('galtab', '갤럭시탭'), o('mac', '맥'), o('winpc', '윈도우 PC')] },
      { id: 'wear', short: '워치·이어폰', type: 'many', title: '계속 쓸 워치나 이어폰이 있나요?', help: '애플워치는 아이폰에만, 갤럭시워치는 안드로이드폰에만 연결돼요.',
        options: [o('awatch', '애플워치'), o('gwatch', '갤럭시워치'), o('owatch', '다른 워치·밴드'), o('airpods', '에어팟'), o('buds', '갤럭시 버즈'), o('oear', '다른 이어폰')] },
      { id: 'os', short: '아이폰·안드로이드', type: 'single', title: '아이폰과 안드로이드 중 어느 쪽이 좋으세요?', help: '“꼭”을 고르면 다른 쪽은 추천하지 않아요.',
        warn: has(a.wear, 'awatch') && a.os === 'android!' ? '애플워치는 안드로이드폰에 연결할 수 없어요.' : has(a.wear, 'gwatch') && a.os === 'ios!' ? '갤럭시워치는 아이폰에 연결할 수 없어요.' : '',
        options: [o('ios!', '꼭 아이폰'), o('ios', '되도록 아이폰'), o('any', '상관없어요'), o('android', '되도록 안드로이드'), o('android!', '꼭 안드로이드')] },
      single('size', '크기', '어느 크기가 좋아요?', [o('s', '한 손에 쏙'), o('m', '보통'), o('l', '큰 화면'), o('flip', '반으로 접는 작은 폰'), o('fold', '펼치면 넓은 폰')]),
      single('charge', '충전', '충전하기 어려운 날이 많나요?', [o('often', '자주 있어요'), o('some', '가끔 있어요'), o('no', '거의 없어요')]),
      single('photo', '사진', '사진은 주로 무엇을 찍나요?', [o('people', '사람'), o('scene', '음식·풍경'), o('far', '멀리 있는 것·공연'), o('none', '거의 안 찍어요')]),
      single('video', '동영상', '동영상은 얼마나 찍나요?', [o('long', '자주, 길게'), o('short', '가끔, 짧게'), o('none', '거의 안 찍어요')]),
      single('game', '게임', '어떤 게임을 하나요?', [o('none', '안 해요'), o('casual', '퍼즐·캐주얼'), o('versus', '대전·축구'), o('heavy', '3D 대작')], '앞으로 할 게임까지 생각해서 가장 무거운 것을 골라 주세요.'),
      single('keep', '저장 공간', '사진과 영상을 폰에 쌓아 두나요?', [o('much', '많이 쌓아 둬요'), o('mid', '보통이에요'), o('little', '자주 지워요')]),
      single('age', '출시 시기', '새로 나온 제품이어야 하나요?', [o('new', '최신 제품이 좋아요'), o('ok', '나온 지 1~2년 된 것도 괜찮아요'), o('sealed', '단종된 미개봉 제품도 괜찮아요')]),
      single('years', '쓸 기간', '사서 몇 년 쓸 생각이세요?', [o(2, '2년'), o(4, '3~4년'), o(5, '5년 이상')]),
      single('top', '최우선', '끝까지 포기할 수 없는 하나는?', [o('cam', '카메라'), o('battery', '배터리'), o('perf', '성능'), o('size', '크기·무게'), o('price', '가격'), o('safe', '보안 (중국 회사 제품 제외)')], '‘가격’을 고르지 않으면 예산 안에서 성능과 기능이 좋은 플래그십을 먼저 추천해요. ‘보안’을 고르면 중국 본토 회사나 그 회사가 소유한 브랜드(샤오미·포코·모토로라)를 빼고 추천해요. 제품마다 보안 수준을 평가한 것은 아니에요.')
    ].map((q, i) => ({ no: i + 1, ...q }));
  };

  const MUST = {
    rec: { ok: (l, a) => l.rec === 'yes' || (l.rec === 'part' && ['skt', 'lgu'].includes(a.carrier)), name: '안내음 없는 통화 녹음', no: (l, a) => (l.rec === 'setup' ? '이 폰에서 안내음 없이 녹음되는지 확인하지 못했어요' : l.rec === 'beep' ? '녹음하면 상대에게 신호음이 들려요' : a.carrier === 'kt' ? 'KT에서는 아이폰으로 녹음하면 상대에게 안내음이 나가요' : a.carrier === 'mvno' ? '알뜰폰에서는 아이폰으로 녹음하면 상대에게 안내음이 나가요' : '아이폰은 SK텔레콤이나 LG유플러스를 써야 안내음 없이 녹음할 수 있어요') },
    transit: { ok: l => l.transit === 'yes', name: '교통카드', no: () => '교통카드가 되는지 확인하지 못했어요' },
    pay: { ok: l => l.pay === 'yes', name: '폰으로 결제', no: () => '폰 결제가 되는지 확인하지 못했어요' },
    water: { ok: l => l.water, name: '물에 빠져도 되는 방수', no: () => '물에 빠져도 되는 방수 등급이 아니에요' },
    as: { ok: l => l.as, name: '여러 지역의 서비스센터', no: () => '여러 지역에 서비스센터가 있는지 확인하지 못했어요' }
  };
  function exclusions(a, l, cap) {
    const out = [];
    if (GF.china(a, l)) out.push(GF.china(a, l));
    if (l.price > cap) out.push({ key: 'budget', text: '예산을 ' + won(l.price - a.budget.max) + ' 넘어요' });
    for (const k in MUST) if (has(a.must, k) && !MUST[k].ok(l, a)) out.push({ key: k, hard: true, text: MUST[k].no(l, a) });
    if (a.os === 'ios!' && l.os !== 'ios') out.push({ key: 'os', hard: true, text: '‘꼭 아이폰’을 골랐어요' });
    if (a.os === 'android!' && l.os !== 'android') out.push({ key: 'os', hard: true, text: '‘꼭 안드로이드’를 골랐어요' });
    return out;
  }

  // 바꾸면 못 쓰게 되는 것일수록 크다. 애플워치 20, 맥·아이패드 8, 에어팟 3
  const LINK = { ios: { awatch: 20, mac: 8, ipad: 8, airpods: 3 }, samsung: { galtab: 8, buds: 3, winpc: 3 }, android: { gwatch: 20 } };
  function link(a, l) {
    const own = [...(a.devices || []), ...(a.wear || [])], fits = { ios: l.os === 'ios', samsung: l.brand === '삼성', android: l.os === 'android' };
    let got = 0, weight = 0;
    const add = (w, ok) => { weight += w; if (ok) got += w; };
    for (const k in LINK) {
      const ws = own.filter(d => LINK[k][d]).map(d => LINK[k][d]).sort((x, y) => y - x);
      if (ws.length) add(ws[0] + Math.min(4, (ws.length - 1) * 2), fits[k]);
    }
    const tie = !got ? 0 : got === weight ? 2 : 1; // 지금 쓰는 기기와 이어지는지. 2 모두, 1 일부
    if (a.os === 'ios' || a.os === 'android') add(8, l.os === a.os);
    if (weight > 25) { got = got / weight * 25; weight = 25; }
    return { got, weight, tie };
  }
  // 추천한 폰에서 못 쓰게 되는 기기. 반드시 보여 준다
  const lost = (a, l) => [has(a.wear, 'awatch') && l.os !== 'ios' ? { id: 'awatch', name: '애플워치' } : null, has(a.wear, 'gwatch') && l.os === 'ios' ? { id: 'gwatch', name: '갤럭시워치' } : null].filter(Boolean);

  function weights(a) {
    const w = { cam: 20, battery: 20, perf: 20, size: 15, life: 15, price: 10, keep: 5 }, d = a.doing;
    if (has(d, 'photo')) w.cam += 8; if (has(d, 'watch')) { w.battery += 4; w.size += 3; } if (has(d, 'game')) w.perf += 8; if (has(d, 'study')) w.battery += 4;
    if (a.photo === 'none') w.cam -= 8; if (a.photo === 'far') w.cam += 4; if (a.video === 'long') { w.cam += 4; w.keep += 4; } if (a.video === 'none') w.cam -= 3;
    if (a.charge === 'often') w.battery += 7; if (a.charge === 'no') w.battery -= 8;
    if (a.game === 'heavy') w.perf += 8; if (a.game === 'none') w.perf -= 8;
    if (a.keep === 'much') w.keep += 5; if (a.keep === 'little') w.keep = 1;
    if (a.years === 5) w.life = 22; if (a.years === 2) w.life = 6;
    if (!a.budget || a.budget.max == null) w.price = 20;
    if (w[a.top] != null) w[a.top] *= 1.5;
    const t = Object.values(w).reduce((s, x) => s + x, 0);
    for (const k in w) w[k] = w[k] / t * 100;
    return w;
  }
  const needPerf = (a) => ({ heavy: 4, versus: 3, casual: 1, none: 1 }[a.game] || (has(a.doing, 'game') ? 3 : 1));
  const left = (l, year) => l.until - year;

  // DXOMARK 점수를 1~5로 바꾼다. 사진 170·영상 175·당겨 찍기 135쯤이 5
  const five = (n, zero, step) => clamp((n - zero) / step, 1, 5);
  const cam = (l) => ({ photo: five(l.photo, 60, 22), video: five(l.video, 60, 23), tele: five(l.tele, 75, 12) });

  function evaluate(a, l, ctx) {
    const s = {}, reach = (have, want) => clamp(have / want), c = cam(l);
    const light = a.photo === 'none' && (a.video === 'none' || a.video == null);
    const still = a.photo === 'far' ? 0.3 * reach(c.photo, 4) + 0.7 * reach(c.tele, 5) * (l.zoom ? 1 : 0.6) : reach(c.photo, a.photo === 'none' ? 2 : has(a.doing, 'photo') || a.top === 'cam' ? 5 : 4);
    const film = reach(c.video, { long: 5, short: 3, none: 1 }[a.video] || 3);
    s.cam = light ? reach(c.photo, 2) : a.video === 'long' ? 0.5 * still + 0.5 * film : 0.75 * still + 0.25 * film;
    s.battery = clamp(1 - (({ often: 17, no: 12 }[a.charge] || 15) - l.hours) / 8);
    s.perf = clamp(1 - 0.25 * Math.max(0, needPerf(a) - l.perf));
    const hot = a.game === 'heavy' && l.hot, far = a.photo === 'far' && !l.zoom; // 고른 일에 맞는 부품이 없는 제품(사용자 지적, 0.3.7)
    if (hot) s.perf = Math.min(s.perf, 0.6);
    // 크기: 플립은 접으면 작고 펴면 크다
    const cls = l.inch <= 6.3 ? 0 : l.inch < 6.8 ? 1 : 2, want = { s: 0, m: 1, l: 2 }[a.size];
    const fit = a.size === 'fold' || a.size === 'flip' ? (l.fold === a.size ? 1 : l.fold ? 0.4 : 0) : want == null ? 0.8 : l.fold === 'flip' ? (want === 1 ? 0.7 : 0.9) : 1 - Math.abs(cls - want) / 2;
    s.size = 0.75 * fit + 0.25 * clamp(1 - (l.g - 180) / 90);
    s.life = clamp(left(l, ctx.year) / (typeof a.years === 'number' ? a.years : 4)) * (a.age === 'new' && l.year < ctx.year ? 0.6 : 1);
    s.price = ctx.max == null ? ctx.cheapest / l.price : clamp(1.4 - 0.8 * l.price / ctx.max, 0.1, 1);
    s.keep = clamp(l.gb / ({ much: 512, little: 128 }[a.keep] || 256));
    let base = Object.keys(s).reduce((t, k) => t + s[k] * ctx.w[k], 0);
    if (l.fold && a.size !== 'fold' && a.size !== 'flip') base -= 5;       // 접는 화면은 관리가 까다로워 원할 때만 앞에 둔다
    if (!l.as) base -= 4;
    const heavy = needPerf(a) - l.perf;
    const short = heavy >= 2 ? [{ id: 'game', name: a.game === 'heavy' ? '3D 대작 게임' : '대전·축구 게임' }] : [];
    if (short.length) base -= 15;
    const weak = [hot ? '3D 대작 게임을 오래 하면 뜨거워지고 느려질 수 있어요' : '', far ? '망원 카메라가 없어서 멀리 있는 것을 당겨 찍으면 흐려져요' : ''].filter(Boolean);
    base -= weak.length * 15;
    const k = link(a, l);
    return { weak, laptop: l, score: clamp(GF.linkScore(clamp(base, 0, 100), k.got, k.weight), 0, 100), parts: s, missing: lost(a, l), unsure: [], short, linked: k.got > 0, tie: k.tie, over: ctx.max != null && l.price > ctx.max ? l.price - ctx.max : 0 };
  }

  // 업데이트가 끝나는 해를 화면에 적는 말
  const until = (l) => (l.untilMax > l.until ? l.until + '~' + l.untilMax : l.until) + '년';
  GF.phoneSupport = (l) => until(l) + (l.vow ? ' (제조사 ' + l.vow + '년 보장)' : l.est ? ' (예상)' : '');
  const support = (l) => l.vow ? '제조사가 ' + l.vow + '년을 보장해서 ' + until(l) + '까지 소프트웨어 업데이트를 받을 수 있어요'
    : l.os === 'ios' ? '소프트웨어 업데이트를 출시 뒤 9~10년, ' + until(l) + '쯤까지 받을 것으로 보여요'
    : until(l) + (l.est ? '쯤' : '') + '까지 보안 업데이트를 받을 ' + (l.est ? '것으로 보여요' : '수 있어요');

  // 국내에서는 예산 안이면 당장 필요하지 않아도 플래그십을 고르는 사람이 많다(사용자 결정, 0.3.4). 가격이 최우선이거나 예산을 모르면 쓰지 않는다
  const wantsFlag = (a, ctx) => ctx.max != null && a.top !== 'price';
  const home = (l) => (l.brand === '샤오미' ? 0 : 1); // 점수가 비슷하면 국내에서 더 많이 찾는 갤럭시·아이폰을 샤오미보다 먼저(사용자 결정, 0.3.5)
  function lift(l) {
    const c = cam(l), rec = { yes: 1, part: 0.5, setup: 0.5 }[l.rec] || 0;
    const power = clamp((l.game - 10) / 90), camera = (c.photo + c.video + c.tele) / 15, use = ((l.pay === 'yes') + (l.transit === 'yes') + !!l.water + rec) / 4;
    return (l.flag ? 5 : 0) + 8 * (0.35 * power + 0.4 * camera + 0.25 * use);
  }
  function explain(x, a, ctx) {
    const l = x.laptop, p = x.parts, good = [], lf = left(l, ctx.year);
    let bad = [];
    const add = (k, yes, no) => { const g = [p[k] * ctx.w[k] + (a.top === k ? 20 : 0), yes, p[k] >= (k === 'perf' ? 1 : 0.75), k]; good.push(g); bad.push([(1 - p[k]) * ctx.w[k], no, yes, g]); };
    add('cam', a.photo === 'far' ? '멀리 있는 것도 당겨 찍기 좋아요' : a.photo === 'none' ? '가끔 찍기에 카메라가 충분해요' : '고른 사진과 영상을 찍기에 카메라가 좋아요', a.photo === 'far' ? '멀리 있는 것을 당겨 찍으면 흐려요' : '카메라는 더 비싼 폰보다 아쉬워요');
    if (a.photo === 'far' && !l.zoom) good.pop(); // 망원이 없으면 당겨 찍기를 좋은 점으로 적지 않는다
    add('battery', '계속 켜고 써도 배터리가 ' + Math.round(l.hours) + '시간쯤 가요', '계속 켜고 쓰면 배터리가 ' + Math.round(l.hours) + '시간쯤이라 충전기를 챙겨야 해요');
    add('perf', a.game === 'heavy' || a.game === 'versus' ? (p.perf >= 1 ? '고른 게임을 하기에 성능이 충분해요' : '화질을 낮추면 고른 게임을 할 수 있어요') : p.perf >= 1 ? '고른 일을 하기에 성능이 충분해요' : '고른 일 대부분을 할 수 있는 성능이에요', '무거운 게임은 화질을 낮춰야 할 수 있어요');
    if (x.short.length) good.pop();
    add('size', l.fold === 'flip' ? '반으로 접혀서 주머니에 쏙 들어가요' : l.fold ? '펼치면 태블릿처럼 넓게 볼 수 있어요' : l.inch + '인치, ' + l.g + 'g이라 고른 크기에 맞아요', (a.size === 'fold' || a.size === 'flip') && !l.fold ? '접히는 폰이 아니에요' : l.inch + '인치, ' + l.g + 'g이라 고른 크기와 조금 달라요');
    if ((['fold', 'flip'].includes(a.size) && l.fold !== a.size) || (!l.fold && (a.size === 's' ? l.inch > 6.4 : a.size === 'l' && l.inch < 6.5))) good.pop(); // 접는 방식이나 크기가 다르면 좋은 점으로 적지 않는다
    add('life', support(l), p.life < 1 && lf >= (a.years || 4) ? '올해 나온 제품은 아니에요' : '보안 업데이트가 ' + l.until + '년쯤 끝나요');
    add('price', ctx.max == null ? '필요한 일을 하는 폰 중 값이 낮은 편이에요' : '예산에서 ' + won(Math.max(0, ctx.max - l.price)) + ' 남아요', '값이 높은 편이에요');
    if (x.over) good.pop();
    add('keep', '저장 공간이 ' + l.ssd + '라 넉넉해요', '저장 공간이 ' + l.ssd + '라 사진을 가끔 옮겨야 해요');
    if (x.tie) good.push([14, x.tie === 2 ? '지금 쓰는 기기와 잘 이어져요' : '지금 쓰는 기기 가운데 일부와 잘 이어져요', true]);
    good.sort((m, n) => (n[2] - m[2]) || (n[0] - m[0])); 
    x.reasons = GF.noUses(a, 'phone') ? GF.plain(good) : good.slice(0, 3).map(g => g[1]);
    x.miss = bad.filter(b => b[3] && b[3][3] === a.top && a.top !== 'price' && (!b[3][2] || !good.includes(b[3]))).map(b => [b[2], b[1]]);
    bad = bad.filter(b => !x.reasons.includes(b[2])).sort((m, n) => n[0] - m[0]); // 좋은 점으로 적은 것을 아쉬운 점에 또 적지 않는다
    x.downside = x.missing.length ? GF.josa(x.missing.map(m => m.name).join(', '), '은', '는') + ' 이 폰에 연결할 수 없어요'
      : x.short.length ? GF.josa(x.short[0].name, '을', '를') + ' 하기에는 성능이 모자라요' : x.weak.length ? x.weak[0] : bad[0][0] > 0.5 ? bad[0][1] : '뚜렷하게 아쉬운 점은 없어요. 매장에서 크기와 무게를 직접 확인해 보세요';
    return x;
  }

  GF.recommendPhone = (a, { phones, today }) => {
    const fresh = phones.filter(l => days(l.checked, today) <= 45);
    const none = { pick: null, alts: [], near: [], ranked: [], upgrade: null, blockers: [], conflict: [] };
    if (!fresh.length) return { status: 'stale', ...none };
    const b = a.budget || {}, max = b.max == null ? null : b.max, cap = max == null ? Infinity : b.over10 ? Math.round(max * 1.1) : max;
    const ctx = { max, w: weights(a), year: +today.slice(0, 4), cheapest: Math.min(...fresh.map(l => l.price)) };
    const all = fresh.map(l => ({ l, out: exclusions(a, l, cap) })), ev = (l) => explain(evaluate(a, l, ctx), a, ctx);
    const ok = all.filter(x => !x.out.length).map(x => ev(x.l));
    const ranked = GF.ableFirst([...(wantsFlag(a, ctx) ? GF.bestOrder(ok.filter(x => !x.over), a, lift, ctx, home) : GF.order(ok.filter(x => !x.over), a, ctx)), ...GF.order(ok.filter(x => x.over), a, ctx)]);
    const count = {};
    for (const x of all) for (const o of x.out) { const c = count[o.key] = count[o.key] || { key: o.key, frees: 0, hits: 0 }; c.hits++; if (x.out.length === 1) c.frees++; }
    const blockers = Object.values(count).map(c => ({ ...c, text: c.key === 'budget' ? '예산 ' + won(max) : c.key === 'os' ? (a.os === 'ios!' ? '꼭 아이폰' : '꼭 안드로이드') : c.key === 'china' ? '보안 (중국 회사 제품 제외)' : MUST[c.key].name })).sort((m, n) => n.frees - m.frees || n.hits - m.hits);

    const pick = ranked[0] || null, alts = [], near = [];
    let upgrade = null, enough = false;
    if (pick) {
      const rest = ranked.slice(1), able = rest.filter(x => x.weak.length <= pick.weak.length), cheaper = able.find(x => x.laptop.price < pick.laptop.price * 0.95 && x.score >= pick.score - 15);
      if (cheaper) alts.push({ ...cheaper, label: '더 아끼면' });
      for (const x of [...able.filter(x => x.laptop.brand !== pick.laptop.brand), ...able, ...rest]) // 고른 일에 맞는 것부터 채운다
        if (alts.length < 2 && !alts.some(y => y.laptop.id === x.laptop.id)) alts.push({ ...x, label: '다른 선택' });
      const P = pick.laptop; enough = pick.parts.perf >= 1 && pick.parts.cam >= 0.9 && !pick.short.length && !pick.weak.length && !pick.missing.length;
      // 두 가지 이상 나아지고, 50만 원 넘게 비싸지 않고, 쓰던 기기와 이어지는 것만 권한다
      const up = all.filter(x => !x.out.some(o => o.hard) && x.l.tier > P.tier && x.l.price > P.price && x.l.price - P.price <= 500000 && !x.l.fold).map(x => ev(x.l)).filter(x => !x.missing.length && x.weak.length <= pick.weak.length && (!pick.linked || x.linked)).map(x => {
        const u = x.laptop, gains = [];
        const cu = cam(u), cp = cam(P);
        if (cu.photo >= cp.photo + 0.4) gains.push('사진이 더 잘 나와요'); if (cu.tele >= cp.tele + 1.2) gains.push('멀리 있는 것을 더 또렷하게 찍어요');
        if (u.perf > P.perf) gains.push('무거운 게임이 더 부드러워요'); if (u.hours >= P.hours + 1.5) gains.push('배터리가 ' + Math.round(u.hours - P.hours) + '시간쯤 더 가요');
        if (u.until >= P.until + 2) gains.push('업데이트를 ' + (u.until - P.until) + '년쯤 더 ' + (u.est || P.est ? '받을 것으로 보여요' : '받아요'));
        return { x, gains };
      }).filter(z => z.gains.length >= 2 && (pick.parts[a.top] == null || a.top === 'price' || z.x.parts[a.top] >= pick.parts[a.top])).sort((m, n) => m.x.laptop.price - n.x.laptop.price)[0];
      if (up) upgrade = { laptop: up.x.laptop, diff: up.x.laptop.price - P.price, tier: GF.TIER[up.x.laptop.tier], gains: up.gains.slice(0, 2), enough, missing: [] };
    }
    const room = 2 - alts.length;
    if (room > 0) for (const x of all.filter(x => x.out.length && !x.out.some(o => o.hard)).sort((m, n) => m.l.price - n.l.price).slice(0, room)) near.push({ ...ev(x.l), broken: x.out.map(o => o.text) });
    if (!pick) for (const x of GF.closest(all, l => l.price, 2 - near.length, near)) near.push({ ...ev(x.l), broken: x.out.map(o => o.text), hard: true });
    return { status: !ranked.length ? 'none' : ranked.length < 3 ? 'few' : 'ok', pick, alts, near, ranked, all, w: ctx.w, upgrade, enough, blockers, conflict: [], priceAge: Math.max(...fresh.map(l => days(l.checked, today))) };
  };

  // 사기 전에 알아 둘 것
  GF.phoneNotes = (l, a = {}) => [
    l.next ? '한 세대 전 제품이에요. 새로 나온 ' + GF.josa(l.next.name, '은', '는') + ' ' + won(Math.abs(l.next.price - l.price)) + (l.next.price >= l.price ? ' 더 비싸요.' : ' 더 싸요. 새 제품을 먼저 살펴보세요.') : '',
    l.rec === 'part' ? '아이폰 기본 통화 녹음은 상대에게 안내음이 나가요. ' + ({
      skt: 'SK텔레콤에서는 에이닷올 앱으로 걸고 받으면 안내음 없이 녹음돼요.', lgu: 'LG유플러스에서는 익시오 앱으로 걸고 받으면 안내음 없이 녹음돼요.',
      kt: 'KT에는 안내음 없이 녹음하는 앱이 아직 없어요.', mvno: '알뜰폰은 대부분 안내음 없이 녹음하는 앱을 쓸 수 없어요.' }[has(a.must, 'rec') ? a.carrier : ''] || 'SK텔레콤은 에이닷올, LG유플러스는 익시오 앱으로 안내음 없이 녹음할 수 있고, KT와 대부분의 알뜰폰은 안 돼요.')
      : l.rec === 'setup' && has(a.must, 'rec') ? '통화를 안내음 없이 녹음하려면 폰을 처음 켤 때 지역을 홍콩으로 골라야 해요. 나중에 바꾸면 안 될 수 있어요. 샤오미의 다른 폰에서 확인된 방법이라, 사기 전에 이 폰도 되는지 알아보세요.'
      : l.rec === 'beep' ? '통화를 녹음하면 상대에게 짧은 신호음이 들려요.' : '',
    l.os === 'ios' ? '애플페이는 쓸 수 있는 카드가 적고, 교통카드는 미리 충전해서 써요. 내 카드가 되는지 먼저 확인해 보세요.' : l.transit === 'check' ? '교통카드와 폰 결제가 되는지는 확인하지 못했어요. 판매처에 물어보세요.' : l.pay === 'check' ? '교통카드는 모바일티머니 앱으로 써요. 가게에서 폰으로 결제할 수 있는지는 확인하지 못했어요.' : '',
    l.os === 'ios' ? '애플은 업데이트 기한을 약속하지 않아요. 2019년에 나온 아이폰 11은 2026년에 나온 iOS 27까지 받았어요. 새 아이폰은 이보다 조금 긴 9~10년쯤 받을 것으로 어림했어요. 더 짧을 수도 있어요.' : '',
    !l.as ? l.brand + ' 서비스센터가 여러 지역에 있는지는 확인하지 못했어요. 가까운 곳이나 택배 수리가 되는지 먼저 알아보세요.' : '',
    l.fold ? '접는 화면은 일반 폰보다 수리비가 비싼 편이에요. 파손 보험을 함께 알아보세요.' : '',
    !l.dxo || l.hoursEst ? [!l.dxo && '카메라', l.hoursEst && '배터리'].filter(Boolean).join('와 ') + '는 시험 결과가 없어서 비슷한 폰을 보고 어림했어요.' : ''
  ].filter(Boolean);
  if (typeof module !== 'undefined') module.exports = GF;
})(typeof window !== 'undefined' ? window : globalThis);
