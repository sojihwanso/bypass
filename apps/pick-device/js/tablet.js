// 태블릿 문항 15개와 추천 계산. 결과 모양은 노트북·스마트폰과 같아서 화면을 함께 쓴다.
(function (root) {
  const GF = root.GF = root.GF || {};
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const won = (n) => GF.won(n), days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
  const has = (list, v) => Array.isArray(list) && list.includes(v);

  // 해외 직구 순서. 질문과 결과에서 함께 쓴다
  GF.importSteps = [
    '관세청 유니패스에서 개인통관고유부호를 무료로 받아요 (unipass.customs.go.kr). 이미 있으면 유효 기간을 확인해요.',
    '알리익스프레스 앱에 가입하고 배송지를 적어요. 이름, 전화번호, 우편번호는 통관부호를 받을 때 적은 것과 같아야 해요.',
    '제품을 찾아 판매자 평점과 한국 구매자 후기를 봐요. 글로벌 버전인지, 저장 용량이 맞는지, 값에 세금이 들어 있는지 확인해요.',
    '주문할 때 통관부호를 넣고 결제해요. 문자나 이메일로 온 인증번호를 함께 넣어야 할 수도 있어요.',
    '물건값이 150달러를 넘으면 전체 값에 부가세 10%가 붙어요. 세금이 빠진 가격이면 안내를 받고 따로 내요.',
    '받으면 상자를 여는 모습을 찍어 두고 바로 켜 봐요. 문제가 있으면 구매자 보호 기간 안에 반품이나 분쟁을 신청해요.'
  ];

  GF.tabletQuestions = (a = {}) => {
    const o = (v, label) => ({ v, label }), NOT_SURE = o('unsure', '잘 모르겠어요');
    const single = (id, short, title, options, help, more) => ({ id, short, type: 'single', title, help, options: [...options, NOT_SURE], ...more });
    return [
      { id: 'budget', short: '예산', type: 'budget', title: '최대 얼마까지 쓸 수 있으세요?', help: '펜이나 키보드를 살 생각이면 아래에서 함께 넣을지 골라 주세요.', want: GF.WANT, toggles: [{ k: 'pen', label: '펜을 사면 그 값도 예산에 넣기' }, { k: 'kb', label: '키보드를 사면 그 값도 예산에 넣기' }],
        options: [o(200000, '20만 원'), o(300000, '30만 원'), o(500000, '50만 원'), o(700000, '70만 원'), o(1000000, '100만 원'), o(1500000, '150만 원'), o(2000000, '200만 원'), o(2800000, '280만 원'), o(null, '아직 모르겠어요')] },
      { id: 'doing', short: '많이 할 일', type: 'many', max: 2, skip: '고르지 않고 다음', title: '태블릿으로 가장 많이 할 일은?', help: '2개까지 고를 수 있어요.',
        options: [o('note', '강의 필기'), o('watch', '영상·인강 보기'), o('draw', '그림'), o('doc', '문서 작성'), o('read', '전자책·PDF 읽기'), o('edit', '영상 편집'), o('game', '게임')] },
      { id: 'must', short: '꼭 필요한 것', type: 'many', title: '꼭 돼야 하는 게 있나요?', help: '고른 것이 안 되거나, 되는지 확인하지 못한 태블릿은 빼고 추천해요. 없어도 괜찮으면 고르지 마세요.',
        options: [o('good', '굿노트'), o('procreate', '프로크리에이트'), o('snote', '삼성 노트'), o('cell', '와이파이 없는 곳에서 태블릿만으로 인터넷'), o('as', '여러 지역의 서비스센터')] },
      { id: 'devices', short: '쓰는 기기', type: 'many', title: '새 태블릿과 함께 쓸 기기가 있나요?', help: '여러 개 골라도 돼요. 곧 바꿀 기기는 빼 주세요.', options: [o('iphone', '아이폰'), o('galaxy', '갤럭시폰'), o('mac', '맥'), o('winpc', '윈도우 PC'), o('airpods', '에어팟'), o('buds', '갤럭시 버즈')] },
      { id: 'abroad', short: '해외 직구', type: 'single', title: '해외 직구를 해 본 적 있으세요?', help: '중국 태블릿은 직구하면 싸지만 고장 나면 국내 센터에서 고치기 어려워요.', guide: true,
        options: [o('done', '해 봤어요'), o('try', '처음이지만 해 볼게요'), o('no', '국내에서 파는 것만 볼게요'), NOT_SURE] },
      { id: 'os', short: '아이패드·안드로이드', type: 'single', title: '아이패드와 안드로이드 중 어느 쪽이 좋으세요?', help: '“꼭”을 고르면 다른 쪽은 추천하지 않아요.',
        warn: has(a.must, 'procreate') && a.os === 'android!' ? '프로크리에이트는 아이패드에서만 돼요.' : has(a.must, 'snote') && a.os === 'ios!' ? '삼성 노트는 아이패드에서 안 돼요.' : has(a.must, 'procreate') && has(a.must, 'snote') ? '프로크리에이트는 아이패드, 삼성 노트는 갤럭시탭에서만 돼요. 3번에서 하나를 빼 주세요.' : '',
        options: [o('ios!', '꼭 아이패드'), o('ios', '되도록 아이패드'), o('any', '상관없어요'), o('android', '되도록 안드로이드'), o('android!', '꼭 안드로이드')] },
      single('carry', '들고 다니기', '얼마나 자주 들고 다니나요?', [o('daily', '거의 매일'), o('some', '가끔'), o('home', '집에서만')]),
      single('pen', '펜', '펜은 어디에 쓸 건가요?', [o('daily', '매일 필기'), o('memo', '가끔 메모'), o('draw', '그림'), o('none', '안 써요')]),
      single('size', '크기', '어느 크기가 편한가요?', [o('s', '책 크기 (8~9인치)'), o('m', '공책 크기 (11인치쯤)'), o('l', 'A4 크기 (12인치 이상)')]),
      single('split', '화면 나눠 쓰기', '강의를 보면서 필기도 하나요?', [o('often', '자주'), o('some', '가끔'), o('one', '하나씩만 해요')]),
      single('kbd', '키보드', '키보드로 글도 쓸 건가요?', [o('often', '자주'), o('some', '가끔'), o('none', '안 써요')], '“자주”를 고르면 키보드 값도 함께 보여 드려요.'),
      single('keep', '저장 공간', '자료를 내려받아 두나요?', [o('much', '영상까지 많이'), o('mid', '강의 자료 정도'), o('little', '거의 안 해요')]),
      single('age', '출시 시기', '새로 나온 제품이어야 하나요?', [o('new', '최신 제품이 좋아요'), o('ok', '나온 지 1~2년 된 것도 괜찮아요'), o('sealed', '단종된 미개봉 제품도 괜찮아요')]),
      single('years', '쓸 기간', '사서 몇 년 쓸 생각이세요?', [o(2, '2년'), o(4, '3~4년'), o(5, '5년 이상')]),
      single('top', '최우선', '끝까지 포기할 수 없는 하나는?', [o('pen', '필기·그림'), o('screen', '화면'), o('carry', '휴대성'), o('perf', '성능'), o('battery', '배터리'), o('price', '가격'), o('safe', '보안 (중국 회사 제품 제외)')], '‘보안’을 고르면 중국 본토 회사나 그 회사가 소유한 브랜드(레노버·샤오미·올도큐브)를 빼고 추천해요. 제품마다 보안 수준을 평가한 것은 아니에요.')
    ].map((q, i) => ({ no: i + 1, ...q }));
  };

  const BT = 41700; // 로지텍 K380S 정품
  // 150달러를 원으로 조금 낮춰 잡은 값. 에누리 해외구매 가격에는 부가세 10%가 빠져 있어 이보다 비싸면 더한다
  const TAX_FROM = 200000;
  // 펜과 키보드 값. 예산에 넣지 않기로 해도 결과에는 보여 준다
  const wantsPen = (a) => ['daily', 'memo', 'draw'].includes(a.pen), wantsKb = (a) => a.kbd === 'often';
  GF.tabletExtras = (a, l) => {
    const b = a.budget || {}, out = [];
    if (l.abroad && l.price > TAX_FROM) out.push({ k: 'tax', name: '부가세', price: Math.ceil(l.price / 10000) * 1000, est: true, counted: true });
    if (wantsPen(a) && l.pen && l.penPrice) out.push({ k: 'pen', name: '펜', price: l.penPrice, est: l.penEst, counted: b.pen !== false });
    if (wantsKb(a)) {
      // 전용 키보드까지 사면 예산을 넘을 때는 블루투스 키보드로 계산한다
      const spent = out.reduce((t, x) => t + (x.counted ? x.price : 0), l.price), own = l.kb.own && !(b.kb !== false && b.max != null && spent + l.kb.price > b.max);
      out.push({ k: 'kb', name: own ? '전용 키보드' : '블루투스 키보드', price: own ? l.kb.price : BT, est: own && l.kb.est, own, counted: b.kb !== false });
    }
    return out;
  };
  const total = (a, l) => GF.tabletExtras(a, l).reduce((t, x) => t + (x.counted ? x.price : 0), l.price);

  // 태블릿만으로 인터넷이 꼭 필요하면 유심을 쓰는 모델 값으로 바꾼다
  GF.withCell = (a, list) => list.map(l => (has(a.must, 'cell') && l.cell && l.cell !== 'own' ? { ...l, name: l.name + ' 셀룰러', price: l.cell.price, url: l.cell.url, gb: l.cell.gb, ssd: l.cell.gb + 'GB', sim: true } : { ...l, sim: l.cell === 'own' }));

  const MUST = {
    good: { ok: l => l.os === 'ios' || l.brand === '삼성', name: '굿노트', no: () => '굿노트가 제대로 되는지 확인하지 못했어요' },
    procreate: { ok: l => l.os === 'ios', name: '프로크리에이트', no: () => '프로크리에이트는 아이패드에서만 돼요' },
    snote: { ok: l => l.brand === '삼성', name: '삼성 노트', no: () => '삼성 노트는 갤럭시탭에서만 제대로 돼요' },
    cell: { ok: l => l.sim, name: '태블릿만으로 인터넷', no: () => '유심을 쓰는 모델이 없거나 가격을 찾지 못했어요' },
    as: { ok: l => l.as, name: '여러 지역의 서비스센터', no: l => (l.abroad ? '직구 제품은 국내 센터에서 고치기 어려워요' : '여러 지역에 서비스센터가 있는지 확인하지 못했어요') }
  };
  const NAME = { china: '보안 (중국 회사 제품 제외)', abroad: '국내 판매 제품만', pen: '펜 쓰기' };
  function exclusions(a, l, cap) {
    const out = [], sum = total(a, l);
    if (GF.china(a, l)) out.push(GF.china(a, l));
    if (sum > cap) out.push({ key: 'budget', text: (sum > l.price ? '함께 살 것까지 더하면 ' : '') + '예산을 ' + won(sum - a.budget.max) + ' 넘어요' });
    for (const k in MUST) if (has(a.must, k) && !MUST[k].ok(l)) out.push({ key: k, hard: true, text: MUST[k].no(l) });
    if (l.abroad && a.abroad !== 'done' && a.abroad !== 'try') out.push({ key: 'abroad', hard: true, text: '해외 직구로 사야 해요' });
    if (a.os === 'ios!' && l.os !== 'ios') out.push({ key: 'os', hard: true, text: '‘꼭 아이패드’를 골랐어요' });
    if (a.os === 'android!' && l.os !== 'android') out.push({ key: 'os', hard: true, text: '‘꼭 안드로이드’를 골랐어요' });
    if (wantsPen(a) && !l.pen) out.push({ key: 'pen', hard: true, text: '필기용 펜을 쓸 수 없어요' });
    return out;
  }

  const LINK = { ios: { iphone: 15, mac: 10, airpods: 3 }, samsung: { galaxy: 15, buds: 3, winpc: 3 } };
  function link(a, l) {
    const own = a.devices || [], fits = { ios: l.os === 'ios', samsung: l.brand === '삼성' };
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

  function weights(a) {
    const w = { pen: 18, screen: 20, carry: 14, perf: 15, battery: 10, life: 10, price: 10, keep: 3 }, d = a.doing;
    if (a.pen === 'none') w.pen = 0; if (a.pen === 'memo') w.pen = 8; if (a.pen === 'draw' || has(d, 'draw')) w.pen += 8; if (has(d, 'note')) w.pen += 5;
    if (has(d, 'watch')) w.screen += 6; if (has(d, 'read')) w.screen += 3; if (has(d, 'game') || has(d, 'edit')) w.perf += 9;
    if (a.carry === 'daily') { w.carry += 6; w.battery += 4; } if (a.carry === 'home') { w.carry = 3; w.screen += 4; w.battery -= 4; }
    if (a.split === 'often') { w.perf += 3; w.screen += 3; }
    if (a.keep === 'much') w.keep = 8; if (a.keep === 'little') w.keep = 1;
    if (a.years === 5) w.life = 16; if (a.years === 2) w.life = 4;
    if (!a.budget || a.budget.max == null) w.price = 20;
    if (a.top === 'price') w.price += 12; else if (w[a.top] != null) w[a.top] = Math.max(8, w[a.top]) * 1.5;
    const t = Object.values(w).reduce((s, x) => s + x, 0);
    for (const k in w) w[k] = w[k] / t * 100;
    return w;
  }
  const needPerf = (a) => Math.max(has(a.doing, 'game') || has(a.doing, 'edit') ? 4 : 1, has(a.doing, 'draw') || a.pen === 'draw' || a.split === 'often' ? 3 : 1, has(a.doing, 'note') || has(a.doing, 'doc') || a.split === 'some' ? 2 : 1);
  const needPen = (a) => (a.pen === 'draw' || has(a.doing, 'draw') ? 4 : a.pen === 'daily' ? 3 : 1);

  function evaluate(a, l, ctx) {
    const s = {}, sum = total(a, l), cls = l.inch < 9.5 ? 0 : l.inch < 12 ? 1 : 2, want = { s: 0, m: 1, l: 2 }[a.size];
    const fit = want == null ? 0.8 : [1, 0.45, 0.1][Math.abs(cls - want)];
    s.pen = a.pen === 'none' ? 1 : clamp(l.pen / needPen(a));
    s.screen = 0.6 * fit + 0.4 * clamp((l.panel - 1) / 4);
    s.carry = clamp(1 - (l.g - 300) / 500);
    s.perf = clamp(1 - 0.25 * Math.max(0, needPerf(a) - l.perf));
    s.battery = clamp(1 - ((a.carry === 'daily' ? 13 : 11) - l.hours) / 6);
    s.life = clamp((l.until - ctx.year) / (typeof a.years === 'number' ? a.years : 4)) * (a.age === 'new' && l.year < ctx.year ? 0.6 : 1);
    s.price = ctx.max == null || a.top === 'price' ? clamp(Math.sqrt(ctx.cheapest / sum)) : clamp(1.4 - 0.8 * sum / ctx.max, 0.1, 1);
    s.keep = clamp((l.gb + (l.sd ? 128 : 0)) / ({ much: 512, little: 128 }[a.keep] || 256));
    let base = Object.keys(s).reduce((t, k) => t + s[k] * ctx.w[k], 0);
    if (want != null) base -= 5 * Math.abs(cls - want);          // 고른 크기와 다르면 다른 점이 비슷할 때 뒤로 간다
    if (!l.as) base -= 4;
    if (l.rom === 'cn') base -= a.abroad === 'try' ? 10 : 3;   // 한글 설정이 필요해 직구가 처음이면 더 뒤로 민다
    const short = needPerf(a) - l.perf >= 2 ? [has(a.doing, 'game') ? { id: 'game', name: '무거운 게임' } : has(a.doing, 'edit') ? { id: 'edit', name: '영상 편집' } : { id: 'split', name: a.pen === 'draw' || has(a.doing, 'draw') ? '큰 그림 작업' : '화면을 나눠 쓰는 일' }] : [];
    if (short.length) base -= 12;
    const k = link(a, l);
    return { laptop: l, sum, extras: GF.tabletExtras(a, l), score: clamp(GF.linkScore(clamp(base, 0, 100), k.got, k.weight), 0, 100), parts: s, missing: [], unsure: [], short, linked: k.got > 0, tie: k.tie, over: ctx.max != null && sum > ctx.max ? sum - ctx.max : 0 };
  }

  const until = (l) => (l.untilMax > l.until ? l.until + '~' + l.untilMax : l.until) + '년';
  GF.tabletSupport = (l) => (l.brand === '올도큐브' ? '약속 없음' : until(l) + (l.vow ? ' (제조사 ' + l.vow + '년 보장)' : l.est ? ' (예상)' : ''));

  function explain(x, a, ctx) {
    const l = x.laptop, p = x.parts, good = [];
    let bad = [];
    const add = (k, yes, no) => { const g = [p[k] * ctx.w[k] + (a.top === k ? 20 : 0), yes, p[k] >= (k === 'perf' ? 1 : 0.75), k]; good.push(g); bad.push([(1 - p[k]) * ctx.w[k], no, yes, g]); };
    const free = l.pen && !l.penPrice;
    if (a.pen !== 'none') add('pen', needPen(a) >= 4 ? (free ? '그림을 그리기 좋은 펜이 들어 있어요' : '그림을 그리기에 펜이 좋아요') : (free ? '필기하기 좋은 펜이 들어 있어요' : '필기하기에 펜이 충분해요'), needPen(a) >= 4 ? '그림용으로는 펜이 더 좋은 제품이 있어요' : '펜으로 쓰는 느낌은 더 비싼 제품보다 아쉬워요');
    if (a.pen !== 'none' && needPen(a) >= 4 && p.pen < 1) good.pop(); // 필기용 펜을 그림의 좋은 점으로 적지 않는다
    add('screen', l.inch + '인치 ' + l.screen + ' 화면이라 보기 좋아요', { s: 8.8, m: 11, l: 13 }[a.size] && Math.abs({ s: 8.8, m: 11, l: 13 }[a.size] - l.inch) > 1.6 ? '화면이 ' + l.inch + '인치라 고른 크기와 달라요' : '화면은 더 비싼 제품보다 아쉬워요');
    add('carry', l.g + 'g이라 들고 다니기 가벼워요', l.g + 'g이라 오래 들고 있으면 무거워요');
    add('perf', p.perf >= 1 ? '고른 일을 하기에 성능이 충분해요' : '고른 일 대부분을 할 수 있는 성능이에요', '앱을 여러 개 켜거나 무거운 일을 하면 느릴 수 있어요');
    add('battery', '계속 켜고 써도 배터리가 ' + Math.round(l.hours) + '시간쯤 가요', '계속 켜고 쓰면 배터리가 ' + Math.round(l.hours) + '시간쯤이라 충전기를 챙겨야 해요');
    add('life', until(l) + (l.est ? '쯤' : '') + '까지 업데이트를 받을 ' + (l.est ? '것으로 보여요' : '수 있어요'), l.brand === '올도큐브' ? '업데이트를 언제까지 해 줄지 알 수 없어요' : l.until - ctx.year >= (a.years || 4) ? '올해 나온 제품은 아니에요' : '업데이트가 ' + until(l) + '쯤 끝나요');
    if (l.brand === '올도큐브') good.pop(); // 업데이트 약속이 없다
    if (!x.over) add('price', ctx.max == null ? '비슷한 제품보다 값이 싼 편이에요' : '예산 안에서 살 수 있어요', '값이 싼 편은 아니에요');
    add('keep', '저장 공간이 넉넉해요', '저장 공간이 ' + l.ssd + '라 자료를 가끔 정리해야 해요');
    if (x.tie) good.push([14, x.tie === 2 ? '지금 쓰는 기기와 잘 이어져요' : '지금 쓰는 기기 가운데 일부와 잘 이어져요', true]);
    good.sort((m, n) => (n[2] - m[2]) || (n[0] - m[0]));
    x.reasons = GF.noUses(a, 'tablet') ? GF.plain(good) : good.slice(0, 3).map(g => g[1]);
    x.miss = bad.filter(b => b[3] && b[3][3] === a.top && a.top !== 'price' && (!b[3][2] || !good.includes(b[3]))).map(b => [b[2], b[1]]);
    bad = bad.filter(b => !x.reasons.includes(b[2])).sort((m, n) => n[0] - m[0]);
    x.downside = x.short.length ? GF.josa(x.short[0].name, '을', '를') + ' 하기에는 성능이 모자라요' : l.abroad ? '해외 직구라서 고장 나면 국내 센터에서 고치기 어려워요' : bad[0][0] > 0.5 ? bad[0][1] : '뚜렷하게 아쉬운 점은 없어요. 매장에서 크기와 무게를 직접 확인해 보세요';
    return x;
  }

  const lift = (l) => 2.5 * (l.tier - 1) + 8 * (0.35 * (l.perf - 1) / 4 + 0.3 * (l.panel - 1) / 4 + 0.15 * l.pen / 5 + 0.1 * clamp(l.gb / 256) + 0.1 * clamp(l.hours / 15));
  GF.recommendTablet = (a, { tablets, today }) => {
    const fresh = GF.withCell(a, tablets.filter(l => days(l.checked, today) <= 45).map(l => (l.cell && l.cell.checked && days(l.cell.checked, today) > 45 ? { ...l, cell: null } : l)));
    const none = { pick: null, alts: [], near: [], ranked: [], upgrade: null, blockers: [], conflict: [] };
    if (!fresh.length) return { status: 'stale', ...none };
    const b = a.budget || {}, max = b.max == null ? null : b.max, cap = max == null ? Infinity : b.over10 ? Math.round(max * 1.1) : max;
    const all = fresh.map(l => ({ l, out: exclusions(a, l, cap) })), may = all.filter(x => !x.out.length);
    const ctx = { max, w: weights(a), year: +today.slice(0, 4), cheapest: Math.min(...(may.length ? may : all).map(x => total(a, x.l))) };
    const ev = (l) => explain(evaluate(a, l, ctx), a, ctx), ok = may.map(x => ev(x.l));
    const inside = ok.filter(x => !x.over), ranked = GF.ableFirst([...(b.want === 'best' ? GF.bestOrder(inside, a, lift, ctx) : GF.order(inside, a, ctx)), ...GF.order(ok.filter(x => x.over), a, ctx)]);
    const count = {};
    for (const x of all) for (const o of x.out) { const c = count[o.key] = count[o.key] || { key: o.key, frees: 0, hits: 0 }; c.hits++; if (x.out.length === 1) c.frees++; }
    const blockers = Object.values(count).map(c => ({ ...c, text: c.key === 'budget' ? '예산 ' + won(max) : c.key === 'os' ? (a.os === 'ios!' ? '꼭 아이패드' : '꼭 안드로이드') : NAME[c.key] || MUST[c.key].name })).sort((m, n) => n.frees - m.frees || n.hits - m.hits);

    const pick = ranked[0] || null, alts = [], near = [];
    let upgrade = null, enough = false;
    if (pick) {
      const P = pick.laptop, others = ranked.slice(1), cheaper = others.find(x => x.sum < pick.sum * 0.95 && x.score >= pick.score - 15);
      if (cheaper) alts.push({ ...cheaper, label: '더 아끼면' });
      // 직구 제품이 1순위면 국내에서 파는 것도 하나는 보여 준다
      const home = P.abroad ? others.filter(x => !x.laptop.abroad) : [];
      for (const x of [...home, ...others.filter(x => x.laptop.brand !== P.brand), ...others]) if (alts.length < 2 && !alts.some(y => y.laptop.id === x.laptop.id)) alts.push({ ...x, label: '다른 선택' });
      enough = pick.parts.perf >= 1 && pick.parts.pen >= 1 && !pick.short.length && !pick.missing.length;
      const up = all.filter(x => !x.out.some(o => o.hard) && !x.l.abroad && x.l.tier > P.tier && x.l.price > P.price).map(x => ev(x.l)).filter(x => x.sum > pick.sum && x.sum - pick.sum <= 500000 && x.parts.screen >= pick.parts.screen - 0.1 && (!pick.linked || x.linked)).map(x => {
        const u = x.laptop, gains = [];
        if (a.pen !== 'none' && u.pen > P.pen) gains.push(needPen(a) >= 4 ? '펜으로 그리기 더 좋아요' : '펜 느낌이 더 좋아요');
        if (u.panel > P.panel) gains.push(u.panel === 5 ? '화면이 더 선명하고 부드러워요' : '화면이 더 좋아요');
        if (u.perf > P.perf) gains.push('앱이 더 빠르게 돌아가요'); if (u.hours >= P.hours + 1.5) gains.push('배터리가 ' + Math.round(u.hours - P.hours) + '시간쯤 더 가요');
        if (P.brand !== '올도큐브' && u.until >= P.until + 2) gains.push('업데이트를 ' + (u.until - P.until) + '년쯤 더 ' + (u.est || P.est ? '받을 것으로 보여요' : '받아요'));
        return { x, gains };
      }).filter(z => z.gains.length >= 2 && (pick.parts[a.top] == null || a.top === 'price' || z.x.parts[a.top] >= pick.parts[a.top])).sort((m, n) => m.x.sum - n.x.sum)[0];
      const kbOf = (l) => GF.tabletExtras(a, l).find(x => x.k === 'kb') || {}, swap = up && 'own' in kbOf(P) && !kbOf(up.x.laptop).own && up.x.laptop.kb.own && (a.budget || {}).kb !== false;
      if (up) upgrade = { note: swap ? (kbOf(P).own ? '예산에 맞추려고 ' : '두 제품 모두 ') + '블루투스 키보드로 계산했어요. 이 제품에 전용 키보드를 사면 ' + won(up.x.sum - pick.sum + up.x.laptop.kb.price - BT) + ' 더 들어요.' : '', laptop: up.x.laptop, diff: up.x.sum - pick.sum, tier: GF.TIER[up.x.laptop.tier], gains: up.gains.slice(0, 2), enough, missing: [] };
    }
    const room = 2 - alts.length;
    if (room > 0) for (const x of all.filter(x => x.out.length && !x.out.some(o => o.hard)).sort((m, n) => total(a, m.l) - total(a, n.l)).slice(0, room)) near.push({ ...ev(x.l), broken: x.out.map(o => o.text) });
    if (!pick) for (const x of GF.closest(all, l => total(a, l), 2 - near.length, near)) near.push({ ...ev(x.l), broken: x.out.map(o => o.text), hard: true });
    return { status: !ranked.length ? 'none' : ranked.length < 3 ? 'few' : 'ok', pick, alts, near, ranked, all, w: ctx.w, upgrade, enough, blockers, conflict: [], priceAge: Math.max(...fresh.map(l => days(l.checked, today))) };
  };

  GF.tabletNotes = (l, a = {}) => {
    const ex = GF.tabletExtras(a, l), pen = ex.find(x => x.k === 'pen'), kb = ex.find(x => x.k === 'kb');
    return [
      l.abroad ? '해외 직구 제품이에요. 고장 나면 판매자에게 보내거나 사설 수리점을 찾아야 해요.' : '',
      l.abroad && l.price > TAX_FROM ? '에누리 가격에는 부가세가 빠져 있어서 10%를 더해 계산했어요. 배송비는 따로 확인해 주세요.' : '',
      l.info ? l.info.ko : '',
      l.info ? l.info.hd : '',
      l.info && l.info.home ? '국내판도 ' + won(l.info.home[0]) + '에 팔아요.' + l.info.home[2] : '',
      l.sim ? (l.info && l.info.net ? l.info.net : l.abroad ? '유심을 넣을 수 있는 제품이지만 쓰는 통신사에서 되는지 먼저 물어보세요.' : '유심을 넣는 모델 값이에요. 통신사 데이터 요금은 따로 들어요.') : '',
      pen && l.name.startsWith('아이패드 (11세대)') ? '이 아이패드에 맞는 USB-C 애플펜슬은 누르는 힘에 따라 굵기가 달라지지 않아요. 그림보다 필기에 맞아요.' : '',
      pen && l.os === 'ios' && l.pen === 4 && needPen(a) < 4 ? '펜 값은 애플펜슬 프로 기준이에요. 필기만 하면 USB-C 애플펜슬(110,970원)로도 충분해요.' : '',
      pen && pen.est ? '펜 값은 비슷한 펜을 보고 어림했어요. 사기 전에 이 태블릿에 맞는 펜인지 확인해 주세요.' : '',
      kb && kb.est ? '키보드 값은 비슷한 제품을 보고 어림했어요.' : kb && l.os === 'ios' && kb.own ? '애플 전용 키보드 대신 4만 원대 블루투스 키보드를 쓰면 ' + won(kb.price - BT) + '쯤 아낄 수 있어요.' : '',
      has(a.must, 'good') && l.brand === '삼성' ? '안드로이드용 굿노트는 아이패드용과 기능이 다를 수 있어요. 먼저 무료로 써 보세요.' : '',
      l.os === 'ios' ? '애플은 업데이트 기한을 약속하지 않아요. 지금까지 아이패드가 지원받은 기간을 보고 예상했어요.' : '',
      !l.as && !l.abroad ? (l.info && l.info.as) || l.brand + ' 서비스센터가 여러 지역에 있는지는 확인하지 못했어요.' : '',
      l.hoursEst ? '배터리 시간은 시험 결과가 없어서 비슷한 태블릿을 보고 어림했어요.' : ''
    ].filter(Boolean);
  };
  if (typeof module !== 'undefined') module.exports = GF;
})(typeof window !== 'undefined' ? window : globalThis);
