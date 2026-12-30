// 노트북 문항 15개. 답에 따라 3번 항목과 11번 문구만 달라진다.
(function (root) {
  const GF = root.GF = root.GF || {};
  const NOT_SURE = { v: 'unsure', label: '잘 모르겠어요' };
  const usesOf = (a) => (a && a.uses) || { items: {}, groups: [], custom: [] };

  GF.picked = (a) => {
    const items = usesOf(a).items || {};
    return GF.programs.filter(p => items[p.id] === 'now' || items[p.id] === 'plan')
      .map(p => ({ ...p, when: items[p.id] }));
  };
  GF.hasGame = (a) => {
    const gameGroups = GF.groups.filter(g => g.game).map(g => g.id);
    return GF.picked(a).some(p => gameGroups.includes(p.group)) || [...(usesOf(a).groups || []), ...(usesOf(a).custom || []).map(x => x.group)].some(g => gameGroups.includes(g));
  };
  // 안 되는 곳을 쉬운 말로
  GF.blockedOn = (p) => {
    const out = [];
    if (p.win === 'no') out.push('윈도우');
    else if (p.arm === 'no') out.push('ARM 윈도우');
    if (p.mac === 'no') out.push('맥');
    return out;
  };

  // 3번에서 꼭 돼야 한다고 한 프로그램과 부딪치는 쪽을 고르기 전에 알린다
  const osWarn = (a) => {
    const must = GF.picked(a).filter(p => (a.giveup || {})[p.id] === 'must'), win = must.filter(p => p.mac === 'no'), mac = must.filter(p => p.win === 'no'), n = (l) => GF.josa(l.map(p => p.name).join(', '), '은', '는');
    return win.length && mac.length ? '' : win.length ? n(win) + ' 맥에서 안 돼요. “꼭 맥”을 고르면 맞는 노트북이 없어요.' : mac.length ? n(mac) + ' 윈도우에서 안 돼요. “꼭 윈도우”를 고르면 맞는 노트북이 없어요.' : '';
  };

  GF.questions = (a = {}) => {
    const single = (id, title, options, help) => ({ id, type: 'single', title, help, options: [...options, NOT_SURE] });
    const o = (v, label) => ({ v, label });
    const game = GF.hasGame(a);
    const list = [
      { id: 'budget', type: 'budget', title: '최대 얼마까지 쓸 수 있으세요?', help: '카드 할인이나 보상판매를 빼고 누구나 살 수 있는 값으로 비교해요.', want: GF.WANT,
        options: [o(700000, '70만 원'), o(1000000, '100만 원'), o(1300000, '130만 원'), o(1600000, '160만 원'), o(2000000, '200만 원'), o(3000000, '300만 원'), o(null, '아직 모르겠어요')] },
      { id: 'uses', type: 'programs', skip: '고르지 않고 다음', title: '무엇에 쓸 건가요?', help: '고르지 않으면 성능은 따지지 않고 추천해요. 지금 쓰는 것과 앞으로 할 계획인 것을 모두 골라 주세요. 한 번 누르면 ‘지금 써요’, 한 번 더 누르면 ‘할\u00a0계획’으로 바뀌어요.' },
      { id: 'giveup', type: 'giveup', title: '노트북에서 안 되면 포기할 수 있나요?', help: '고른 것 가운데 일부 노트북에서 안 되는 것만 물어봐요.',
        items: GF.picked(a).map(p => ({ id: p.id, name: p.name, when: p.when, blocked: GF.blockedOn(p) })).filter(p => p.blocked.length),
        options: [o('must', '꼭 돼야 해요'), o('swap', '비슷한 걸로 바꿔도 돼요'), o('drop', '포기할 수 있어요'), NOT_SURE] },
      { id: 'devices', type: 'pair', title: '노트북을 산 뒤에도 계속 쓸 기기는?', help: '여러 개 골라도 돼요. 이번에 바꿀 기기는 빼 주세요.', sets: [{ id: 'devices', name: '폰·태블릿·컴퓨터',
        options: [o('iphone', '아이폰'), o('galaxy', '갤럭시폰'), o('android', '다른 안드로이드폰'), o('ipad', '아이패드'), o('galtab', '갤럭시탭'), o('mac', '맥'), o('winpc', '윈도우 PC')] }, { id: 'wear', name: '워치·이어폰',
        options: [o('awatch', '애플워치'), o('gwatch', '갤럭시워치'), o('owatch', '다른 워치·밴드'), o('airpods', '에어팟'), o('buds', '갤럭시 버즈'), o('oear', '다른 이어폰')] }] },
      { id: 'os', type: 'single', title: '윈도우와 맥 중 어느 쪽이 좋으세요?', help: '“꼭”을 고르면 다른 쪽은 추천하지 않아요.', warn: osWarn(a),
        options: [o('win!', '꼭 윈도우'), o('win', '되도록 윈도우'), o('any', '상관없어요'), o('mac', '되도록 맥'), o('mac!', '꼭 맥')] },
      { id: 'skill', type: 'skill', title: '컴퓨터를 얼마나 직접 다룰 수 있나요?', help: '윈도우가 없는 노트북이나 서비스센터가 적은 브랜드까지 보여 드릴지 정해요.',
        options: [o('center', '고장 나면 서비스센터에 맡겨요'), o('install', '윈도우 설치는 혼자 할 수 있어요'), o('fix', '윈도우 설치도, 램·SSD 교체 같은 간단한 수리도 해요'), NOT_SURE] },
      single('carry', '얼마나 자주 들고 다니나요?', [o('daily', '주 4일 이상'), o('some', '주 1~3일'), o('home', '거의 안 함')]),
      single('battery', '콘센트 없이 문서 작업을 얼마나 하나요?', [o('all', '하루 종일'), o('half', '반나절'), o('short', '한두 시간')]),
      single('screen', '어느 화면이 편한가요?', [o('s', '작고 가볍게'), o('m', '중간'), o('l', '크게')]),
      single('multi', '보통 어떻게 켜 두나요?', [o('one', '문서 하나'), o('tabs', '인터넷 창 여러 개와 문서'), o('heavy', '무거운 프로그램까지')]),
      game
        ? single('load', '게임 화면은 어느 정도면 되나요?', [o('run', '돌아가기만 하면 돼요'), o('mid', '보통 화질로 부드럽게'), o('high', '높은 화질로')])
        : single('load', '무거운 작업을 얼마나 자주 하나요?', [o('daily', '거의 매일'), o('task', '과제 때만'), o('rare', '거의 안 함')]),
      single('quiet', '조용한 곳에서 자주 쓰나요?', [o('often', '자주'), o('some', '가끔'), o('no', '상관없어요')]),
      single('age', '새로 나온 제품이어야 하나요?', [o('new', '최신 제품이 좋아요'), o('ok', '나온 지 1~2년 된 것도 괜찮아요'), o('sealed', '단종된 미개봉 제품도 괜찮아요'), o('used', '리퍼 제품도 괜찮아요')]),
      single('years', '사서 몇 년 쓸 생각이세요?', [o(2, '2년'), o(4, '3~4년'), o(5, '5년 이상')]),
      single('top', '끝까지 포기할 수 없는 하나는?', [o('carry', '휴대성'), o('perf', '성능'), o('battery', '배터리'), o('screen', '화면'), o('quiet', '조용함'), o('price', '가격'), o('safe', '보안 (중국 회사 제품 제외)')], '‘보안’을 고르면 중국 본토 회사나 그 회사가 소유한 브랜드(레노버)를 빼고 추천해요. 제품마다 보안 수준을 평가한 것은 아니에요.')
    ];
    return list.map((q, i) => ({ no: i + 1, ...q }));
  };
  if (typeof module !== 'undefined') module.exports = GF;
})(typeof window !== 'undefined' ? window : globalThis);
