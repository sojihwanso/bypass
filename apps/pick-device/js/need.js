// 고른 답에 맞는 제품이 없을 때 이유를 찾는다: 예산만 모자라면 얼마가 필요한지, 아니면 어떤 조건이 부딪쳤는지
(function (root) {
  const GF = root.GF = root.GF || {};
  const cost = (x) => x.sum || x.laptop.price;
  const climb = (run, a, list, ok) => {
    const b = a.budget, k = b.over10 ? 1.1 : 1, step = (n) => Math.ceil(n / 1e4) * 1e4;
    const from = Math.max(step(Math.min(...list.map(x => x.laptop.price)) / k), (Math.floor(b.max / 1e4) + 1) * 1e4), to = step(Math.max(...list.map(cost)) / k) + 1e4;
    for (let max = from; max <= to; max += 1e4) { const r = run({ ...a, budget: { ...b, max } }); if (ok(r)) return { ...r, max }; }
    return null;
  };
  // 추천은 나왔지만 고른 일을 하기에 성능이 모자랄 때. 예산을 올리면 되는 경우에는 얼마가 필요한지도 찾는다. 포기한다고 한 것은 묻지 않는다
  const lacks = (x) => x.short.filter(s => s.give !== 'drop');
  GF.lack = (run, a, r) => {
    if (!r.pick || !lacks(r.pick).length) return null;
    const names = lacks(r.pick).map(s => s.name), fits = (x) => !lacks(x).length && !x.missing.some(m => names.includes(m.name)), out = { names, budget: 0 };
    if (!a.budget || a.budget.max == null || r.ranked.some(fits)) return out;
    const fit = run({ ...a, budget: { ...a.budget, max: null } }).ranked.filter(fits);
    const up = fit.length && climb(run, a, fit, x => x.pick && fits(x.pick));
    return up ? { names, budget: up.max, name: up.pick.laptop.name, low: a.game === 'heavy' && up.pick.parts.perf < 1 } : out;
  };

  // 고른 제품이 왜 추천에 없는지. 조건에 걸렸으면 그 조건을, 아니면 추천 제품과 견줘 밀린 점을 적는다
  const PART = { perf: '성능', carry: '무게', battery: '배터리', compat: '프로그램 호환', screen: '화면', quiet: '조용함', life: '쓸 수 있는 기간', price: '값', cam: '카메라', size: '크기와 무게', keep: '저장 공간', pen: '펜' };
  GF.why = (kind, r, a, l) => {
    const hit = r.all.find(x => x.l.id === l.id), won = GF.won;
    if (!hit) return { title: '윈도우가 들어 있지 않은 제품이에요', lines: ['윈도우를 직접 설치할 수 있다고 답한 사람에게만 추천해요.'] };
    if (hit.out.length) return { title: '고른 조건에 맞지 않아서 빠졌어요', lines: hit.out.map(o => o.text + '.') };
    const x = r.ranked.find(y => y.laptop.id === l.id), p = r.pick, no = r.ranked.indexOf(x) + 1, lines = [];
    for (const m of x.missing) lines.push(GF.josa(m.name, '은', '는') + (kind === 'phone' ? ' 연결할 수 없어요.' : ' 안 돼요.'));
    if (x.short.length) lines.push(GF.josa(x.short.map(m => m.name).join(', '), '을', '를') + ' 하기에는 성능이 모자라요.');
    for (const t of x.weak || []) lines.push(t + '.');
    if (x.over && !p.over) lines.push('예산을 ' + won(x.over) + ' 넘어서 예산 안 제품보다 뒤에 놓았어요.');
    const gap = Object.keys(x.parts).map(k => [k, (p.parts[k] - x.parts[k]) * (r.w[k] || 0)]).filter(g => g[1] >= 1 && PART[g[0]]).sort((m, n) => n[1] - m[1]).slice(0, 2).map(g => PART[g[0]]);
    if (gap.length) lines.push('고른 답과 견주면 ' + gap.join(', ') + '에서 추천 제품이 더 잘 맞아요.');
    if (!lines.length) lines.push('고른 답에는 비슷하게 맞아요. 비슷할 때는 포기할 수 없다고 고른 것과 ' + (kind === 'phone' && a.top !== 'price' && (a.budget || {}).max != null || (a.budget || {}).want === 'best' && kind !== 'phone' ? '제품의 급' : '값') + '을 보고 순서를 정해요.');
    const d = cost(x) - cost(p); if (d) lines.push('추천 제품보다 ' + won(Math.abs(d)) + (d > 0 ? ' 비싸요.' : ' 싸요.'));
    return { title: '조건에는 맞고, ' + r.ranked.length + '개 가운데 ' + no + '번째예요', lines };
  };
  // run: 답을 받아 추천을 돌려주는 함수. 맞는 제품이 있거나 가격 확인이 늦었으면 null
  GF.stuck = (run, a) => {
    const now = run(a), b = a.budget || {};
    if (now.pick || now.status === 'stale') return null;
    const free = run({ ...a, budget: { ...b, max: null } });
    if (!free.pick) return { budget: 0, blockers: free.blockers.filter(x => x.key !== 'budget') };
    // 태블릿은 예산에 따라 함께 살 키보드가 달라지므로, 제품 값부터 만 원씩 올리며 실제로 추천이 나오는 첫 예산을 찾는다
    const r = climb(run, a, free.ranked, x => x.pick), low = r.ranked.reduce((m, x) => (cost(x) < cost(m) ? x : m));
    return { budget: r.max, more: r.max - b.max, cost: cost(low), name: low.laptop.name, extra: cost(low) > low.laptop.price, blockers: [] };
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
