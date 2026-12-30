// 결과 화면의 아쉬운 점. 제품 자료의 수치에서 뽑아 심한 것부터 두세 개만 보여 준다
(function () {
  const GF = window.GF = window.GF || {};
  // 같은 이야기를 두 번 하지 않으려고 주제로 묶는다. 좋은 점에 이미 적은 주제도 뺀다
  const topics = [['as', /직구|서비스센터/], ['battery', /배터리/], ['price', /값|예산/], ['life', /업데이트|올해 나온|쓸 만|년에 나온/], ['keep', /저장 공간/], ['weight', /\dkg|\dg|무게|무거워/], ['quiet', /소리|조용한 곳/], ['screen', /화면/], ['pen', /펜/], ['perf', /성능|느릴/], ['cam', /카메라|찍/]];
  const topic = (t) => (topics.find(([, re]) => re.test(t)) || [t])[0];
  const weak = /더 비싼 제품보다|올해 나온|싼 편|조금 달라요|더 좋은 제품이/;

  const facts = {
    laptop(l, a) {
      const out = [], add = (n, t, k) => out.push([n, t, k]), home = a.carry === 'home';
      if (l.ram <= 8) add(9, '램이 ' + l.ram + 'GB라 프로그램을 여러 개 켜면 느려질 수 있어요', 'ram');
      if (!l.as) add(3, '서비스센터가 여러 지역에 있는지 확인하지 못했어요', 'as');
      if (!home && l.kg >= 1.8) add(8, l.kg + 'kg이라 매일 들고 다니기엔 무거워요', 'weight'); else if (!home && l.kg > 1.6) add(5, l.kg + 'kg이라 가벼운 편은 아니에요', 'weight');
      if (l.hours <= 6) add(7, '배터리가 ' + l.hours + '시간쯤이라 충전기를 챙겨야 해요', 'battery'); else if (l.hours <= 8) add(4, '배터리가 ' + l.hours + '시간쯤이라 하루 종일 쓰기엔 모자랄 수 있어요', 'battery');
      if (l.display === 1) add(7, '화면이 어둡고 색이 옅은 편이에요', 'screen'); else if (l.display === 2) add(5, '화면 색이 옅은 편이라 사진과 영상 작업에는 아쉬워요', 'screen');
      if (parseInt(l.ssd, 10) === 256) add(6, '저장 공간이 256GB라 자료를 자주 정리해야 해요', 'keep');
      if (l.arch === 'mac') add(5, '윈도우에서만 되는 프로그램과 게임은 못 써요', 'os'); else if (l.arch === 'arm') add(6, '일부 프로그램과 게임이 안 돌아갈 수 있어요', 'os');
      if (l.quiet <= 2) add(5, '게임이나 힘든 작업을 하면 팬 소리가 커요', 'quiet');
      if (l.support <= 3) add(5, '무리 없이 쓸 기간이 ' + l.support + '년쯤으로 짧은 편이에요', 'life');
      if (l.g === 1) add(4, '무거운 3D 게임을 하기에는 그래픽 성능이 낮아요', 'game'); else if (l.g === 2) add(3, '무거운 3D 게임에는 그래픽 성능이 모자라요', 'game');
      if (l.price >= 1800000) add(l.price >= 2200000 ? 4 : 3, '값이 ' + GF.won(l.price) + '으로 비싼 편이에요', 'cost');
      if (l.inch >= 15.6) add(2.5, '화면이 ' + l.inch + '인치라 좁은 책상과 작은 가방에는 커요', 'size');
      if (l.inch <= 14) add(2.5, '화면이 ' + l.inch + '인치라 창을 여러 개 띄우기엔 좁아요', 'size');
      return out;
    },
    phone(l, a, year) {
      const out = [], add = (n, t, k) => out.push([n, t, k]);
      if (l.fold) add(8, '접히는 화면이라 충격과 먼지에 약하고 화면 수리비가 비싸요', 'fold');
      if (!l.as) add(3, '서비스센터가 여러 지역에 있는지 확인하지 못했어요', 'as');
      if (l.transit === 'no') add(8, '교통카드로 쓸 수 없어요', 'transit');
      if (!l.water) add(6, '물에 빠져도 버티는 방수 등급은 확인하지 못했어요', 'water');
      if (l.rec === 'part') add(5, '안내음 없는 통화 녹음은 SK텔레콤과 LG유플러스 앱으로만 돼요', 'rec'); else if (l.rec === 'beep') add(6, '통화를 녹음하면 상대에게 신호음이 들려요', 'rec'); else if (l.rec === 'no') add(6, '안내음 없는 통화 녹음이 안 돼요', 'rec');
      if (l.until - year <= 4) add(6, '보안 업데이트가 ' + l.until + '년쯤 끝나요', 'life');
      if (l.perf <= 2) add(6, '무거운 3D 게임을 하기에는 성능이 낮아요', 'perf');
      if (l.perf === 3) add(2, '최신 3D 게임은 화질을 낮춰야 할 수 있어요', 'perf');
      if (l.gb <= 128) add(5, '저장 공간이 ' + l.ssd + '라 사진을 자주 옮겨야 해요', 'keep');
      if (l.hot && a.game === 'heavy') add(9, '3D 대작 게임을 오래 하면 뜨거워지고 느려질 수 있어요', 'perf');
      if (!l.zoom && a.photo === 'far') add(9, '망원 카메라가 없어서 멀리 있는 것을 당겨 찍으면 흐려져요', 'tele'); else if (l.tele < 100) add(a.photo === 'none' ? 3 : 5, '멀리 있는 것을 당겨 찍으면 흐려져요', 'tele'); else if (l.tele < 115) add(a.photo === 'none' ? 2 : 3, '멀리 있는 것을 당겨 찍는 성능은 보통이에요', 'tele');
      if (l.g >= 210) add(5, l.g + 'g이라 오래 들고 있으면 무거워요', 'weight');
      if (!l.fold && l.inch >= 6.7 && a.size !== 'l') add(3.5, '화면이 ' + l.inch + '인치라 한 손으로 쓰기엔 커요', 'screen');
      if (l.hours < 14) add(4.5, '계속 켜고 쓰면 배터리가 ' + Math.round(l.hours) + '시간쯤이라 오래가는 편은 아니에요', 'battery');
      if (l.price >= 1000000) add(l.price >= 1500000 ? 4 : 3, '값이 ' + GF.won(l.price) + '으로 비싼 편이에요', 'cost');
      if (l.rec === 'setup' && (a.must || []).includes('rec')) add(5, '안내음 없이 통화를 녹음하려면 폰을 처음 켤 때 지역을 홍콩으로 골라야 해요', 'rec');
      if (!l.fold && l.inch <= 6.3 && a.size !== 's') add(2.5, '화면이 ' + l.inch + '인치라 영상이나 문서를 보기엔 작은 편이에요', 'screen');
      if (l.hours < 18) add(2, '계속 켜고 쓰면 배터리가 ' + Math.round(l.hours) + '시간쯤이라 많이 쓰는 날엔 충전이 필요해요', 'battery');
      return out;
    },
    tablet(l, a, year) {
      const out = [], add = (n, t, k) => out.push([n, t, k]), short = l.brand !== '올도큐브' && l.until - year <= 3;
      if (l.abroad) add(9, '해외 직구라서 고장 나면 국내 센터에서 고치기 어려워요', 'as'); else if (!l.as) add(3, '서비스센터가 여러 지역에 있는지 확인하지 못했어요', 'as');
      if (l.brand === '올도큐브') add(7, '업데이트를 언제까지 해 줄지 알 수 없어요', 'life'); else if (short) add(6, '업데이트가 ' + l.until + '년쯤 끝나요', 'life');
      if (l.perf <= 1) add(7, '성능이 낮아 무거운 게임이나 영상 편집은 느려요', 'perf'); else if (l.perf === 2) add(4.5, '무거운 게임이나 영상 편집에는 성능이 모자라요', 'perf');
      if (l.ram <= 6) add(6, '램이 ' + l.ram + 'GB라 앱을 여러 개 켜면 다시 열릴 수 있어요', 'ram');
      if (!l.pen) add(a.pen === 'none' ? 2.5 : 7, '필기용 펜을 쓸 수 없어요', 'pen'); else if (l.penPrice) add(a.pen === 'none' ? 2 : 5, '펜을 따로 사야 해요 (' + GF.won(l.penPrice) + (l.penEst ? '쯤)' : ')'), 'penbuy');
      if (l.gb <= 128 && !l.sd) add(5.5, '저장 공간이 ' + l.ssd + '이고 카드로 늘릴 수 없어요', 'keep');
      if (/ 60Hz/.test(l.screen)) add(4, '화면이 60Hz라 넘길 때 덜 부드러워요', 'hz');
      if (l.g >= 580) add(5, l.g + 'g이라 오래 들고 있으면 무거워요', 'weight');
      if (l.inch < 9.5) add(4, '화면이 ' + l.inch + '인치라 필기하거나 두 화면으로 쓰기엔 좁아요', 'size');
      if (/LCD/.test(l.screen)) add(2.5, 'LCD 화면이라 OLED보다 검은색이 덜 짙어요', 'screen');
      if (!l.sim && l.cell !== 'own') add(2.2, '와이파이 모델이라 밖에서는 핫스팟 같은 연결이 필요해요', 'sim');
      if (l.price >= 900000) add(l.price >= 1300000 ? 4 : 3, '값이 ' + GF.won(l.price) + '으로 비싼 편이에요', 'cost');
      return out;
    }
  };
  // lead: 답과 견주어 뽑은 아쉬운 점. 못 쓰는 것이 있으면 언제나 맨 앞이다
  GF.cons = (kind, x, a, year) => {
    const lead = x.downside, none = /^뚜렷하게/.test(lead), hard = x.missing && x.missing.length || x.short && x.short.length || x.weak && x.weak.includes(lead);
    const all = facts[kind](x.laptop, a, year);
    if (!none) all.push([hard ? 10 : weak.test(lead) ? 1 : 5.5, lead, /^값이 높은/.test(lead) ? 'cost' : topic(lead)]);
    const used = new Set(x.reasons.map(topic)), out = [];
    if (x.reasons.some(t => /값이 싼/.test(t))) used.add('cost');
    for (const [n, t, k] of all.sort((p, q) => q[0] - p[0])) { if (out.includes(t) || used.has(k) && n < 10 || n < 2 && out.length) continue; used.add(k); if (out.length < 2 || (out.length < 3 && n >= 4)) out.push(t); }
    return out.length ? out : [lead];
  };
})();
