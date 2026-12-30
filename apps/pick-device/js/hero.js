// 시작 화면: 기기가 돌며 배경색이 번지고, 고르면 그 기기가 질문 화면의 제자리로 옮겨 간다
(function () {
  const GF = window.GF = window.GF || {}, ORDER = ['laptop', 'tablet', 'phone'];
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const node = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild; };
  GF.picture = (kind) => GF.artSync(GF.artFix(node(GF.art[kind]))); // 우리가 만든 고정 그림만 넣는다
  GF.lookOf = (kind, item) => { const v = GF.lineup(kind, item); return { tag: v.tag, art: node(v.art) }; }; // 결과 화면은 제품 종류에 맞는 그림
  const HAND = '<svg class="hand" viewBox="-4 -92 76 92" aria-hidden="true"><path d="M5-10Q60-10 55-83M32-59L55-86 76-61"/></svg>';
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="ii" d="M8 5v14M16 5v14"/><path class="go" d="M8 5l11 7-11 7Z"/></svg>';
  let timer = 0;
  GF.heroStop = () => { clearInterval(timer); timer = 0; };

  // 그림의 얼굴 위치와 크기. 두 화면의 그림을 같은 자리에 겹칠 때 쓴다
  const spot = (box) => { const s = box.querySelector('svg.art'), r = s.getBoundingClientRect(), v = s.viewBox.baseVal, e = s.querySelector('.eye').getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2, k: Math.min(r.width / v.width, r.height / v.height), o: getComputedStyle(s).getPropertyValue('--o') }; };
  // 고른 기기가 질문 화면의 제자리로 옮겨 가며 접힌다
  let move = null, tidy = 0;
  const halt = () => { if (move) move.cancel(); move = null; clearTimeout(tidy); const f = document.getElementById('fig').style; f.transition = f.position = ''; };
  addEventListener('resize', halt); // 옮겨 가는 중에 화면 크기가 바뀌면 바로 제자리로
  function land(from) {
    halt();
    const fig = document.getElementById('fig'); if (document.body.dataset.view !== 'quiz' || !fig.firstChild) return;
    const o = fig.style.getPropertyValue('--o');
    fig.style.position = 'fixed'; // 휴대폰에서 큰 그림이 페이지를 옆으로 넓히지 않게
    fig.style.transition = 'none'; fig.style.setProperty('--o', from.o); // 덜 펴진 채로 눌렀으면 그 모습에서 이어 간다
    const to = spot(fig), r = fig.getBoundingClientRect(), t = { duration: 850, easing: 'cubic-bezier(.45,0,.2,1)' };
    fig.style.transition = '--o .85s cubic-bezier(.45,0,.2,1)'; fig.style.setProperty('--o', o);
    move = fig.animate([{ transformOrigin: `${to.x - r.left}px ${to.y - r.top}px`, transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${from.k / to.k})` }, { transformOrigin: `${to.x - r.left}px ${to.y - r.top}px`, transform: 'none' }], t);
    tidy = setTimeout(halt, 900);
  }

  GF.hero = ({ h, first, name, label, begin, wipe }) => {
    GF.heroStop(); document.getElementById('flood').getAnimations().forEach(a => a.cancel());
    let k = Math.max(0, ORDER.indexOf(first)), busy = false, touched = 0, turned = -1e4, paused = false;
    const flood = document.getElementById('flood'), body = document.body;
    const devs = ORDER.map(x => h('div', { class: 'dev', 'aria-hidden': 'true' }, GF.picture(x)));
    const tabs = ORDER.map((x, i) => h('button', { class: 'kind',
      onpointerenter: e => { if (e.pointerType === 'mouse') { touched = Date.now(); turn(i); } },
      onfocus: e => { if (e.currentTarget.matches(':focus-visible')) { touched = Date.now(); turn(i); } },
      onclick: () => pick(i) }, h('b', {}, name(x)), ' ', h('small', {}, label(x)), node(HAND)));
    const place = () => { devs.forEach((d, i) => { d.dataset.p = (i - k + 3) % 3; GF.artSync(d.firstChild); }); tabs.forEach((t, i) => t.classList.toggle('a', i === k)); };
    function turn(n) {
      if (n === k || busy) return;
      k = n; turned = performance.now(); place();
      if (still()) { body.dataset.kind = ORDER[n]; return; }
      const b = tabs[n].getBoundingClientRect(), at = (b.left + b.width / 2) + 'px ' + (b.top + b.height / 2) + 'px';
      flood.getAnimations().forEach(a => a.cancel());
      flood.dataset.kind = ORDER[n];
      flood.animate([{ clipPath: 'circle(0 at ' + at + ')' }, { clipPath: 'circle(150vmax at ' + at + ')' }], { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { if (body.dataset.view === 'start') body.dataset.kind = ORDER[n]; };
      devs[n].firstChild.animate([{ scale: '1' }, { scale: '.94 1.07', offset: .45 }, { scale: '1.06 .95', offset: .75 }, { scale: '1' }], { duration: 850, easing: 'ease-out' });
    }
    function pick(i) {
      if (busy) return;
      if (still()) return begin(ORDER[i]);
      turn(i); busy = true;
      const wait = Math.max(0, 430 - (performance.now() - turned)); // 가운데로 오는 중이면 거의 다 올 때까지 기다린다
      setTimeout(() => {
        if (!main.isConnected) return;
        main.classList.add('leave');
        setTimeout(() => {
          if (!main.isConnected) return;
          const from = spot(devs[i]);
          addEventListener('hashchange', () => land(from), { once: true }); // 질문 화면을 그린 다음에 불린다
          begin(ORDER[i]);
        }, 130);
      }, wait);
    }
    const pause = h('button', { class: 'pause', 'aria-label': '그림 멈추기', title: '그림 멈추기', onclick: () => { paused = !paused; pause.classList.toggle('off', paused); pause.setAttribute('aria-label', pause.title = paused ? '그림 다시 움직이기' : '그림 멈추기'); main.classList.toggle('paused', paused); } }, node(ICON));
    const main = h('main', { class: 'start' },
      h('div', { class: 'intro' }, h('h1', { tabindex: -1 }, h('span', {}, '어떤 기기를'), ' ', h('span', {}, '찾고'), ' ', h('span', {}, '있나요?')), h('p', {}, '15개 질문에 답하면 내게 맞는 기기를 추천해 드려요.'), h('p', { class: 'promise' }, '약 5분 · 로그인 없음 · 광고와 수수료 링크 없음'), pause, wipe ? h('button', { class: 'wipe', onclick: wipe }, '세 기기 답 모두 지우기') : null),
      devs, h('div', { class: 'kinds' }, tabs));
    // 마우스를 올려 두거나 키보드로 고르는 중에는 돌리지 않는다
    const held = () => { const on = (matchMedia('(hover:hover)').matches && main.querySelector('.kinds:hover')) || main.querySelector('.kind:focus-visible'); if (on) touched = Date.now(); return on; };
    place(); body.dataset.kind = ORDER[k];
    if (!still()) timer = setInterval(() => { if (!still() && !document.hidden && !busy && !paused && !held() && Date.now() - touched > 6000) turn((k + 1) % 3); }, 3200);
    return main;
  };
})();
