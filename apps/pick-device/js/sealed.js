// 미개봉 칸: 새 제품과 같은 조건으로 거르고, 순위에는 넣지 않는다
(function (root) {
  const GF = root.GF, man = (n) => Math.round(n / 10000) + '만';
  GF.sealedFor = (a, kind, { sealed, programs, today }) => {
    const items = sealed.filter(s => s.kind === kind).map(s => s.item);
    const r = kind === 'phone' ? GF.recommendPhone(a, { phones: items, today }) : kind === 'tablet' ? GF.recommendTablet(a, { tablets: items, today }) : GF.recommend(a, { laptops: items, programs, today });
    const year = +today.slice(0, 4);
    return { stale: r.status === 'stale', list: [...r.ranked].sort((m, n) => (n.laptop.deal.n >= 3) - (m.laptop.deal.n >= 3)).slice(0, 3).map(x => { // 시세를 아는 것 먼저
      const l = x.laptop, d = l.deal, left = kind === 'laptop' ? l.support : l.until - year, lines = [];
      const price = d.n < 3 ? '시세 확인 어려움' : man(d.lo) + '~' + man(d.hi) + ' 원';
      lines.push((d.conf ? d.conf + '. ' : '') + (d.n < 3 ? '미개봉 판매 글을 ' + d.n + '개만 찾아서 시세를 적지 않았어요.' : '판매자 ' + d.n + '명이 올린 값이에요.' + (d.mix ? ' ' + d.mix : '')));
      if (d.fresh) lines.push('새 제품은 에누리에서 ' + GF.won(d.fresh.price) + '(' + d.fresh.conf + ')이에요.');
      if (l.nowin) lines.push('윈도우가 없는 제품이라 직접 설치해야 해요.' + (l.body ? ' 정품 윈도우 ' + GF.won(GF.WINDOWS.price) + '을 더해서 예산과 비교했어요.' : ''));
      if (typeof a.years === 'number' && left < a.years) lines.push(kind === 'laptop' ? '무리 없이 쓸 기간이 ' + left + '년쯤이라 고른 기간보다 짧아요.' : '업데이트를 앞으로 ' + left + '년쯤만 받을 수 있어요. 고른 기간보다 짧아요.');
      const cant = [...x.missing, ...x.short].map(m => m.name).join(', ');
      if (cant) lines.push('못 하거나 힘든 것: ' + cant + '.');
      return { id: l.id, name: l.name, price, lines, url: l.url, checked: l.checked };
    }) };
  };
})(typeof window !== 'undefined' ? window : globalThis);
