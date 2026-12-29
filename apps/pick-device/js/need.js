// 고른 답에 맞는 제품이 없을 때 이유를 찾는다: 예산만 모자라면 얼마가 필요한지, 아니면 어떤 조건이 부딪쳤는지
(function (root) {
  const GF = root.GF = root.GF || {};
  // run: 답을 받아 추천을 돌려주는 함수. 맞는 제품이 있거나 가격 확인이 늦었으면 null
  GF.stuck = (run, a) => {
    const now = run(a), b = a.budget || {};
    if (now.pick || now.status === 'stale') return null;
    const free = run({ ...a, budget: { ...b, max: null } });
    if (!free.pick) return { budget: 0, blockers: free.blockers.filter(x => x.key !== 'budget') };
    const cost = (x) => x.sum || x.laptop.price, low = free.ranked.reduce((m, x) => (cost(x) < cost(m) ? x : m));
    let max = Math.max(Math.ceil(cost(low) / (b.over10 ? 1.1 : 1) / 1e4), Math.floor(b.max / 1e4) + 1) * 1e4;
    for (let i = 0; i < 40 && !run({ ...a, budget: { ...b, max } }).pick; i++) max += 1e4;
    return { budget: max, more: max - b.max, cost: cost(low), name: low.laptop.name, extra: cost(low) > low.laptop.price, blockers: [] };
  };
  // 맥에서만 되는 것과 윈도우에서만 되는 것을 함께 골랐는지
  GF.split = (progs) => { const win = progs.filter(p => p.mac === 'no' && p.win !== 'no'), mac = progs.filter(p => p.win === 'no' && p.mac !== 'no'); return win.length && mac.length ? { win, mac } : null; };

  // 사기 전 확인표. 같은 이름으로 램이나 저장 용량이 다른 제품이 많아 맞춰 볼 것만 적는다
  GF.buyList = (kind, l) => {
    const out = [['제품', l.name + (l.model ? ' (' + l.model + ')' : '')], ['램·저장', l.ram + 'GB · ' + l.ssd]];
    if (kind === 'laptop') out.push(['운영체제', l.os === 'mac' ? '맥' : l.nowin ? '윈도우가 들어 있지 않은 제품' : '윈도우가 들어 있는 제품']);
    if (kind === 'phone') out.push(['판매 방식', '통신사 약정이 없는 자급제']);
    if (kind === 'tablet') out.push(['인터넷', l.sim ? '유심을 넣는 모델' : '와이파이 모델'], ['펜', !l.pen ? '쓸 수 없는 제품' : l.penPrice ? '따로 사야 함' : '상자에 들어 있음']);
    out.push(l.abroad ? ['세금', '관세와 부가세가 들어간 값인지'] : ['제품 상태', '새 제품이고 국내 보증이 되는지'], ['최종 값', '배송비를 더하고 카드 할인은 넣지 않은 값'], ['반품', '반품할 수 있는 기간과 비용']);
    return out;
  };
  // 메신저에 붙여 넣을 글
  GF.shareText = (name, l, price, good, bad, link) => ['기기픽 ' + name + ' 추천', l.name + ' ' + price, '램 ' + l.ram + 'GB, 저장 ' + l.ssd, '', '좋은 점', ...good.map(t => '- ' + t), '', '아쉬운 점', ...bad.map(t => '- ' + t), '', link].join('\n');
  if (typeof module !== 'undefined') module.exports = GF;
})(typeof window !== 'undefined' ? window : globalThis);
