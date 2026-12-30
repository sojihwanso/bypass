(function () {
  const GF = window.GF, app = document.getElementById('app'), live = document.getElementById('live');
  const TODAY = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  // 종류마다 답을 따로 둔다
  const KINDS = {
    laptop: { name: '노트북', items: () => GF.laptops, questions: a => GF.questions(a), recommend: a => GF.recommend(a, { laptops: GF.laptops, programs: GF.programs, today: TODAY }) },
    phone: { name: '스마트폰', items: () => GF.phones, questions: a => GF.phoneQuestions(a), recommend: a => GF.recommendPhone(a, { phones: GF.phones, today: TODAY }) },
    tablet: { name: '태블릿', items: () => GF.tablets, questions: a => GF.tabletQuestions(a), recommend: a => GF.recommendTablet(a, { tablets: GF.tablets, today: TODAY }) }
  };
  // 탭마다 따로 답할 수 있게 탭 저장소를 먼저 보고, 없으면 지난번에 이 브라우저에 남긴 답을 쓴다
  const from = (s, k) => { try { return window[s].getItem(k); } catch { return null; } };
  const read = (k) => from('sessionStorage', k) ?? from('localStorage', k);
  let kind = KINDS[read('gf-kind')] ? read('gf-kind') : 'laptop';
  const mem = {}; // 저장소가 막힌 브라우저에서는 여기에만 둔다
  let undoBar = null; // 지운 답을 되돌리는 안내. 새 답을 저장하면 사라진다
  const get = (k) => read(k) ?? mem[k] ?? null, put = (k, v) => { if (undoBar) { undoBar.remove(); undoBar = null; } mem[k] = v; for (const s of guest === kind ? ['sessionStorage'] : ['sessionStorage', 'localStorage']) try { window[s].setItem(k, v); } catch { /* 저장이 막혀도 진행 */ } };
  const drop = (keys, stores) => { for (const k of keys) { delete mem[k]; for (const s of stores) try { window[s].removeItem(k); } catch { /* 막혀 있으면 남은 것도 없다 */ } } };
  // guest: 받은 링크를 보는 중인 종류. 내가 남긴 답이 있으면 받은 답은 이 탭에만 두고, 시작 화면으로 가면 내 답으로 돌아온다
  let guest = from('sessionStorage', 'gf-guest') || '';
  const leave = () => {
    if (!guest) return;
    const k = guest, mine = parse(get('gf-mine')); drop(['gf-' + k, 'gf-at-' + k, 'gf-guest', 'gf-mine'], ['sessionStorage']); guest = ''; saved = null;
    if (mine.a) for (const [n, v] of [['gf-' + k, mine.a], ['gf-at-' + k, mine.at]]) { mem[n] = v; try { sessionStorage.setItem(n, v); } catch { /* 저장이 막혀도 진행 */ } }
    A = load(kind);
  };
  const wipe = () => { drop(['gf-kind', 'gf-guest', 'gf-mine', ...Object.keys(KINDS).flatMap(k => ['gf-' + k, 'gf-at-' + k])], ['sessionStorage', 'localStorage']); guest = ''; A = {}; saved = null; single = 0; before = query = ''; openGroup = null; clearTimeout(moving); };
  // 지우기 직전의 답을 들고 있다가 ‘되돌리기’를 누르면 그대로 돌려놓는다
  const erase = (run, message) => {
    const keys = ['gf-kind', 'gf-guest', 'gf-mine', ...Object.keys(KINDS).flatMap(k => ['gf-' + k, 'gf-at-' + k])];
    const stores = ['sessionStorage', 'localStorage'].map(s => [s, keys.map(k => [k, from(s, k)])]);
    const was = { mem: { ...mem }, A: JSON.stringify(A), kind, saved, guest, hash: location.hash };
    run();
    for (const [s, list] of stores) for (const x of list) x.push(from(s, x[0])); // 지운 직후의 값
    if (undoBar) undoBar.remove();
    const back = () => {
      // 다른 탭에서 그 사이에 저장한 답은 덮지 않는다
      for (const [s, list] of stores) for (const [k, v, after] of list) if (v !== after && from(s, k) === after) try { v == null ? window[s].removeItem(k) : window[s].setItem(k, v); } catch { /* 저장이 막혀도 진행 */ }
      Object.assign(mem, was.mem); A = parse(was.A); kind = was.kind; saved = was.saved; guest = was.guest;
      undoBar.remove(); undoBar = null; go(was.hash || '#'); live.textContent = '지운 답을 되돌렸어요.';
    };
    undoBar = h('div', { class: 'undo', role: 'status' }, h('span', {}, message), h('button', { onclick: back }, '되돌리기'), h('button', { onclick: () => { undoBar.remove(); undoBar = null; } }, '닫기'));
    document.body.prepend(undoBar); // Tab을 누르면 가장 먼저 닿게
    const first = undoBar.querySelector('button'); setTimeout(() => first.focus({ preventScroll: true }), 60);
  };
  const parse = (t) => { try { const a = JSON.parse(t); return a && typeof a === 'object' && !Array.isArray(a) ? a : {}; } catch { return {}; } };
  const load = (k) => parse(get('gf-' + k)), at = (k) => { const n = +get('gf-at-' + k); return Number.isInteger(n) && n >= 1 && n <= 15 ? n : 0; };
  // single: 결과에서 하나만 바꾸는 중인 문항 번호, before: 바꾸기 전 답, moving: 답을 누른 뒤 넘어가는 타이머
  let A = {}, single = 0, before = '', moving = 0, openGroup = null, query = '', saved = null, again = 0;
  // ret: 경고에서 앞 질문으로 갔다가 돌아올 자리, changed: 방금 답을 바꿔서 결과에 알릴 것
  let ret = null, changed = null, began = 0;
  A = load(kind);
  // 하나만 바꾸는 중에는 끝낼 때 저장한다. 도중에 새로 고치면 원래 답이 남는다
  const save = () => { if (single) return; put('gf-kind', kind); put('gf-' + kind, JSON.stringify(A)); };

  // 다른 탭에서 답을 지우면 이 탭에 남은 답도 지운다
  addEventListener('storage', e => { if (e.key === 'gf-kind' && e.newValue == null) { wipe(); if (location.hash.length > 1) go('#'); else view(); } });

  // 줄바꿈 규칙: 문장은 통째로 다음 줄로 보내고, ' · '로 이은 글은 거기서만 끊고, 숫자와 단위는 붙여 둔다
  const words = (t) => {
    t = t.replace(/(\d만?) (원|GB|TB|시간|인치)/g, '$1\u00a0$2').replace(/(\d월) (\d)/g, '$1\u00a0$2').replace(/\((지금 써요|할 계획|윈도우 없음|램이 적음|직접 설치|윈도우 있음)\)/g, m => m.replace(' ', '\u00a0'))
      .replace(/([가-힣]) 수 (?=[있없])/g, '$1\u00a0수 ').replace(/([가-힣])\(/g, '$1\u200b(').replace(/×(?=\S)/g, '×\u200b').replace(/(\d)([-~])(?=\d+W)/g, '$1\u2060$2\u2060').replace(/([%’”)])(?=[가-힣])/g, '$1\u2060');
    let parts = t.split(/(?<=[.?!]) +(?=\S)/), mid = '';
    if (parts.length < 2 && t.includes(' · ')) { parts = t.split(' · '); mid = ' ·'; }
    if (parts.length < 2) return t;
    const box = document.createElement('span');
    parts.forEach((p, i) => { const e = document.createElement('span'), last = i === parts.length - 1; e.className = 'line'; e.textContent = p + (last ? '' : mid); box.append(e, last && !/\s$/.test(t) ? '' : ' '); });
    return box;
  };
  // 글은 모두 텍스트로 넣는다
  const h = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'class') e.className = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...kids.flat().filter(x => x != null && x !== false).map(x => (typeof x === 'string' ? words(x) : x)));
    return e;
  };
  const mark = (c = '') => h('span', { class: 'mark ' + c, 'aria-hidden': 'true' });
  const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };
  const uses = () => (A.uses = A.uses || { items: {}, groups: [], custom: [] });

  function summary(q) {
    const v = A[q.id];
    if (q.id === 'budget') return v ? (v.max == null ? '아직 모름' : GF.won(v.max) + (v.over10 ? ' (+10%)' : '')) + (v.want && q.want ? ', ' + { best: '더 좋은 제품 먼저', save: '더 싼 제품 먼저' }[v.want] : '') : '';
    if (q.id === 'uses') { const n = GF.picked(A).length + ((A.uses || {}).groups || []).length + ((A.uses || {}).custom || []).length; return A.uses ? (n ? n + '개 고름' : '고르지 않음') : ''; }
    if (q.id === 'giveup') { const n = q.items.length, done = q.items.filter(i => A.giveup && A.giveup[i.id]).length; return !A.giveup ? '' : !n ? '물을 것 없음' : done === n ? n + '개 답함' : n + '개 중 ' + done + '개 답함'; }
    if (q.type === 'many') return v ? (v.length ? v.map(x => q.options.find(o => o.v === x)?.label).filter(Boolean).join(', ') + (q.extra && A[q.extra.id] ? ' (' + q.extra.options.find(o => o.v === A[q.extra.id])?.label + ')' : '') : '없음') : '';
    if (q.type === 'pair') { const all = q.sets.flatMap(s => (A[s.id] || []).map(x => s.options.find(o => o.v === x)?.label)).filter(Boolean); return all.length ? all.join(', ') : q.sets.some(s => A[s.id]) ? '없음' : ''; }
    if (q.type === 'skill' && v) return { center: '서비스센터에 맡김', install: '윈도우 설치 가능', fix: '설치와 간단한 수리 가능', unsure: '잘 모르겠어요' }[v] + (A.haswin && v !== 'center' && v !== 'unsure' ? ' (윈도우 있음)' : '');
    return v == null ? '' : (q.options.find(o => o.v === v) || { label: '다시 골라 주세요' }).label;
  }
  const topic = { budget: '예산', uses: '용도', giveup: '포기 여부', devices: '쓰는 기기', os: '윈도우·맥', skill: '직접 다루기', carry: '들고 다니기', battery: '배터리', screen: '화면', multi: '켜 두는 정도', load: '화질·작업', quiet: '조용함', age: '출시 시기', years: '쓸 기간', top: '최우선' };

  // 결과 화면에서만 보이는 답 목록. 누르면 그 질문만 다시 묻는다
  // 넓은 화면에서는 답 바꾸기 창을 접어 둔다. 한 번 펴면 이 탭에서는 계속 펴져 있다. 맞는 제품이 없으면 답을 바꿔야 하니 펴서 보여 준다
  function card(qs, open) {
    const t = h('button', { class: 'fold', 'aria-expanded': String(open), onclick: () => { open = !open; try { sessionStorage.setItem('gf-card', open ? '1' : ''); } catch (e) {} t.setAttribute('aria-expanded', String(open)); t.closest('.result').classList.toggle('folded', !open); t.replaceChildren(open ? '접기' : '펼치기'); } }, open ? '접기' : '펼치기');
    return h('aside', { class: 'card', 'data-toc': '답 바꾸기', 'aria-label': '답 하나만 바꾸기' }, h('div', { class: 'cardtop' }, h('h2', {}, '답 하나만 바꾸기'), t),
      h('ol', {}, qs.map(q => h('li', {}, h('button', { onclick: () => { single = q.no; before = JSON.stringify(A); go('#q' + q.no); } },
        h('span', { class: 'n' }, String(q.no)), h('span', { class: 'q' }, q.short || topic[q.id], h('b', {}, summary(q) || '답 안 함')), h('span', { class: 'go' }, '바꾸기'))))));
  }

  // 앞 답이 바뀌어 고른 보기가 사라진 질문. 옛 답으로 계산하지 않고 다시 묻는다
  const gone = (q) => q.type === 'single' && A[q.id] != null && !q.options.some(o => o.v === A[q.id]);
  function next(no) {
    save();
    const q = single || no >= 15 ? KINDS[kind].questions(A).find(gone) : null;
    if (q) { if (single) { began = began || single; single = q.no; } again = q.no; return go('#q' + q.no); }
    if (ret && ret.at === no && !single) { const b = ret.back; ret = ret.prev; return go('#q' + b); }
    if (single && JSON.stringify(A) !== before) { saved = null; changed = { no: began || single, before, kind }; } // 바꾸기가 끝나면 받은 추천과 비교하는 안내를 지운다
    if (single || no >= 15) { single = began = 0; save(); return go('#result'); }
    go('#q' + (no + 1));
  }

  const soon = (no) => { clearTimeout(moving); moving = setTimeout(() => next(no), 140); };

  function start() {
    leave();
    const done = (k) => at(k) === 15 && load(k).top != null;
    const begin = (k) => { if (k !== kind) saved = null; kind = k; A = load(k); save(); go(done(k) ? '#result' : '#q' + (A.budget && at(k) || 1)); };
    return GF.hero({ h, first: kind, name: k => KINDS[k].name, label: k => (done(k) ? '지난 추천 보기' : load(k).budget ? '이어서 답하기' : '추천 시작하기'), begin,
      wipe: Object.keys(KINDS).some(k => load(k).budget) ? () => erase(() => { wipe(); view(); }, '답을 모두 지웠어요.') : null });
  }

  // 전문 사양. 양이 많아서 펼칠 때 data/specs.js를 불러온다. 추천한 제품과 비교 제품을 나란히 놓는다
  let specsLoad = null;
  const loadSpecs = () => specsLoad = specsLoad || new Promise((ok, no) => { const s = h('script', { src: 'data/specs.js' }); s.onload = () => (GF.specs && GF.specRows ? ok() : s.onerror()); s.onerror = () => { specsLoad = null; s.remove(); no(); }; document.head.append(s); });
  // 쉬운 설명: 비교표와 전문 사양이 함께 켜지고 꺼진다. 한 번 켜면 계속 켜져 있다
  const isEasy = () => get('gf-easy') === '1';
  const easyText = (on) => '쉬운 설명 ' + (on ? '끄기' : '켜기');
  const easyBtn = () => h('button', { class: 'ezb', 'aria-pressed': String(isEasy()), onclick: (e) => {
    const on = !isEasy(), y = e.currentTarget.getBoundingClientRect().top, me = e.currentTarget; put('gf-easy', on ? '1' : '');
    me.closest('.result').classList.toggle('easy', on);
    for (const b of document.querySelectorAll('.ezb')) { b.setAttribute('aria-pressed', String(on)); b.replaceChildren(easyText(on)); }
    scrollBy({ top: me.getBoundingClientRect().top - y, behavior: 'instant' }); // 위쪽 표가 길어져도 누른 버튼은 제자리에 둔다
  } }, easyText(isEasy()));
  const easyRow = (table, label, n) => { const t = GF.easyFor(table, label, kind); return t ? h('tr', { class: 'ez' }, h('td', { colspan: n + 1 }, h('span', {}, t))) : null; };
  // 옆으로 이어지는 표: 쉬운 설명 버튼 옆에 안내를 두고, 더 볼 내용이 있는 쪽 가장자리를 흐리게 한다. 다 들어오면 둘 다 숨는다
  function slide(scroll) {
    const box = h('div', { class: 'slide' }, scroll), hint = h('span', { class: 'swipe' }), bar = h('div', { class: 'tbar' }, easyBtn(), hint);
    hint.innerHTML = '<svg width="30" height="14" viewBox="0 0 30 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 2 2 7l5 5M2 7h26M23 2l5 5-5 5"/></svg>옆으로 밀어 보기';
    const see = () => {
      const more = scroll.scrollWidth - scroll.clientWidth, x = scroll.scrollLeft, head = scroll.querySelector('thead td');
      bar.classList.toggle('wide', more > 4); box.classList.toggle('to-l', x > 4); box.classList.toggle('to-r', more - x > 4);
      if (head) box.style.setProperty('--stick', head.offsetWidth + 'px');
    };
    scroll.addEventListener('scroll', see, { passive: true }); const ro = new ResizeObserver(see); ro.observe(scroll); ro.observe(scroll.firstChild);
    return [bar, box];
  }
  function specTable(list) {
    const S = list.map(x => GF.specs[kind + ':' + x.laptop.id] || {}), rows = [];
    for (const [title, labels] of GF.specRows[kind]) {
      const have = labels.filter(l => S.some(s => s[l]));
      if (have.length) rows.push(h('tr', { class: 'band' }, h('th', { colspan: list.length + 1, scope: 'colgroup' }, h('span', {}, title))), ...have.flatMap(l => [h('tr', {}, h('th', { scope: 'row' }, l), S.map(s => h('td', s[l] ? {} : { class: 'none' }, s[l] || (/^그래픽 (메모리|최대|클럭|AI)|^게임/.test(l) && s['그래픽 종류'] === '내장' ? '해당 없음' : '정보 없음')))), easyRow('pro', l, list.length)].filter(Boolean)));
    }
    return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': '전문 사양 비교표' }, h('table', {}, h('thead', {}, h('tr', {}, h('td'), list.map((x, i) => h('th', { scope: 'col' }, h('small', {}, i ? x.label : '추천'), x.laptop.name)))), h('tbody', {}, rows)));
  }
  function pro(list) {
    const box = h('div', { class: 'probody' }), label = h('span', {}, '전문 사양 더 보기');
    const fill = () => { box.replaceChildren(h('p', { class: 'help', role: 'status' }, '사양을 불러오고 있어요.')); loadSpecs().then(() => box.replaceChildren(...slide(specTable(list)), h('p', { class: 'help' }, GF.specNote)), () => box.replaceChildren(h('p', { class: 'help', role: 'alert' }, '사양을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'), h('button', { class: 'btn', onclick: fill }, '다시 불러오기'))); };
    const d = h('details', { class: 'pro', 'data-toc': '사양' }, h('summary', {}, label, h('small', {}, { laptop: 'CPU, 전력, 메모리, 화면, 충전, 단자', phone: '칩, 화면, 카메라, 충전, 크기', tablet: '칩, 화면, 충전, 단자, 크기' }[kind])), box);
    d.addEventListener('toggle', () => { label.textContent = d.open ? '전문 사양 접기' : '전문 사양 더 보기'; if (d.open && !box.children.length) fill(); });
    return d;
  }

  // 직구 순서. 질문에서는 접어 두고, 직구 제품이 추천되면 펼쳐서 보여 준다
  const steps = () => h('ol', { class: 'steps' }, GF.importSteps.map(t => h('li', {}, t)));
  const guide = () => h('details', { class: 'guide' }, h('summary', {}, '알리익스프레스에서 사는 순서 보기'), steps());

  const body = {
    budget(q) {
      const b = A.budget = A.budget || { over10: false };
      const custom = b.max != null && !q.options.some(o => o.v === b.max);
      const input = h('input', { class: 'field num', id: 'won', inputmode: 'numeric', autocomplete: 'off', value: custom ? b.max / 10000 : '', onkeydown: e => { if (e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); useInput(true); } }, oninput: () => useInput(false), 'aria-describedby': 'wonmsg' });
      const msg = h('p', { class: 'help', id: 'wonmsg', role: 'status' });
      let typed = custom; // 직접 적은 값은 버튼과 같은 금액이어도 지우면 같이 지운다
      const useInput = (move) => {
        const raw = input.value.replace(/\s/g, ''), t = raw.replace(',', ''), ok = /^(\d{1,4}|\d,\d{3})$/.test(raw) && +t > 0;
        msg.replaceChildren(ok || !raw ? '' : words('만 원 단위로 숫자만 적어 주세요. 예: 150'));
        if (ok) { b.max = +t * 10000; typed = true; } else if (raw || typed) { delete b.max; typed = false; }
        save(); if (move && ok) return next(1);
        // 여기서 화면을 다시 그리면 방금 누르던 버튼이 사라져 클릭이 무시된다. 표시만 고친다
        input.closest('main').querySelectorAll('.opt[data-max]').forEach(e => { const on = +e.dataset.max === b.max; e.classList.toggle('on', on); e.setAttribute('aria-pressed', String(on)); });
        input.closest('main').querySelector('.nav .main').hidden = !('max' in b); };
      // 그 금액으로 되는 제품이 있는지 미리 적는다. 태블릿은 펜·키보드까지 살 때도 본다
      const probe = (max, more) => KINDS[kind].recommend({ budget: { ...b, max }, ...more });
      // 직구·펜·키보드는 이미 답했으면 그대로, 아직이면 살 수도 있다고 보고 견준다
      const cant = (max) => {
        if (max == null) return '';
        const ab = kind === 'tablet' ? { abroad: A.abroad || 'try' } : {}, base = probe(max, ab);
        if (base.status === 'stale') return '';
        if (!base.pick) return '맞는 제품 없음';
        if (kind !== 'tablet') return '';
        const pen = b.pen !== false && A.pen !== 'none', kb = b.kb !== false && (!A.kbd || A.kbd === 'often');
        if ((pen || kb) && !probe(max, { ...ab, ...(pen ? { pen: A.pen || 'memo' } : {}), ...(kb ? { kbd: 'often' } : {}) }).pick) return pen && kb ? '펜·키보드까지는 부족' : pen ? '펜까지는 부족' : '키보드까지는 부족';
        return !A.abroad && !probe(max, { abroad: 'no' }).pick ? '해외 직구로만 가능' : '';
      };
      const toggles = (q.toggles || []).map(t => { const on = b[t.k] !== false; return h('button', { class: 'opt' + (on ? ' on' : ''), style: 'margin-top:12px', 'data-t': t.k, 'aria-pressed': String(on), onclick: () => { b[t.k] = !on; save(); draw('[data-t="' + t.k + '"]'); } }, mark('sq'), t.label); });
      return [...toggles, h('div', { class: 'opts money' }, q.options.map(o => h('button', { 'data-max': o.v == null ? 'none' : o.v, class: 'opt' + ('max' in b && b.max === o.v ? ' on' : ''), 'aria-pressed': String('max' in b && b.max === o.v), onclick: () => { b.max = o.v; save(); draw(); } }, mark(), h('span', {}, o.label, cant(o.v) ? h('small', { class: 'cant' }, cant(o.v)) : null)))),
        h('div', { class: 'row' }, h('label', { for: 'won' }, '직접 적기'), input, '만 원'), msg,
        h('button', { class: 'opt' + (b.over10 ? ' on' : ''), style: 'margin-top:12px', 'aria-pressed': String(!!b.over10), onclick: () => { b.over10 = !b.over10; save(); draw(); } }, mark('sq'), '10%까지는 넘어도 괜찮아요'),
        q.want && h('section', { class: 'set' }, h('h2', {}, q.want.title), h('p', { class: 'help' }, q.want.help), h('div', { class: 'opts' }, q.want.options.map(o => h('button', { class: 'opt' + (b.want === o.v ? ' on' : ''), 'data-w': o.v, 'aria-pressed': String(b.want === o.v), onclick: () => { b.want = b.want === o.v ? undefined : o.v; save(); draw('[data-w="' + o.v + '"]'); } }, mark(), o.label))))];
    },
    programs() {
      const u = uses(), cyc = (id) => { const s = u.items[id]; if (!s) u.items[id] = 'now'; else if (s === 'now') u.items[id] = 'plan'; else delete u.items[id]; save(); live.textContent = GF.programs.find(p => p.id === id).name + ' ' + ({ now: '지금 써요', plan: '할 계획' }[u.items[id]] || '해제'); const all = () => [...app.querySelectorAll('[data-id="' + id + '"]')], i = all().indexOf(document.activeElement); draw('[data-id="' + id + '"]'); if (i > 0 && all()[i]) all()[i].focus({ preventScroll: true }); }; // 찾은 목록과 묶음에 같은 것이 있으면 누른 쪽에 머문다
      const item = (p) => { const s = u.items[p.id]; return h('button', { class: 'item' + (s === 'now' ? ' on' : s === 'plan' ? ' plan' : ''), 'data-id': p.id, 'aria-pressed': String(!!s), onclick: () => cyc(p.id) }, mark('sq'), h('span', {}, p.name), s ? h('b', {}, s === 'now' ? '지금 써요' : '할 계획') : null); };
      const hits = h('div', { class: 'items', style: 'margin-top:12px' });
      const find = () => { const k = query.trim().toLowerCase().replace(/\s/g, ''); hits.replaceChildren(...(k ? (GF.programs.filter(p => p.name.toLowerCase().replace(/\s/g, '').includes(k)).map(item)) : [])); if (k && !hits.children.length) hits.append(h('p', { class: 'help' }, '목록에 없어요. 맨 아래에서 직접 적어 주세요.')); };
      const search = h('input', { class: 'field wide', id: 'find', type: 'search', autocomplete: 'off', placeholder: '예: 포토샵', value: query, oninput: e => { query = e.target.value; find(); } }); find();
      const name = h('input', { class: 'field wide', id: 'cname', autocomplete: 'off', maxlength: 40, onkeydown: e => { if (e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); addCustom(); } } });
      const grp = h('select', { class: 'field', 'aria-label': '비슷한 묶음' }, GF.groups.map(g => h('option', { value: g.id }, g.name)));
      const addCustom = () => { const n = name.value.trim(); if (!n) return name.focus(); u.custom.push({ name: n, group: grp.value }); save(); draw('#cname'); };
      return [h('div', { class: 'legend' }, h('span', {}, '누를 때마다 바뀌어요'), h('span', {}, mark('sq on'), '지금 써요'), h('span', {}, mark('sq plan'), '할 계획'), h('span', {}, mark('sq'), '안 골랐어요')),
        h('div', { class: 'row' }, h('label', { for: 'find' }, '이름으로 찾기'), search), hits,
        h('div', { class: 'groups' }, GF.groups.map(g => {
          const ps = GF.programs.filter(p => p.group === g.id), got = ps.filter(p => u.items[p.id]).map(p => p.name), open = openGroup === g.id, bare = u.groups.includes(g.id);
          return h('section', { class: 'group' + (open ? ' open' : '') }, h('button', { class: 'ghead' + (got.length || bare ? ' has' : ''), 'data-g': g.id, 'aria-expanded': String(open), onclick: () => { openGroup = open ? null : g.id; draw('[data-g="' + g.id + '"]'); } }, h('span', { class: 'gname' }, g.name, got.length ? h('b', {}, got.length + '개') : null), h('span', { class: 'gsum' }, open ? '접기' : got.length ? ps.filter(p => u.items[p.id]).map(p => p.name + ' (' + (u.items[p.id] === 'now' ? '지금 써요' : '할 계획') + ')').join(', ') : bare ? '세부는 잘 모름' : '펼치기')),
            open && h('div', { class: 'gbody' }, h('div', { class: 'items' }, ps.map(item), h('button', { class: 'item all' + (bare ? ' on' : ''), 'data-b': g.id, 'aria-pressed': String(bare), onclick: () => { u.groups = bare ? u.groups.filter(x => x !== g.id) : [...u.groups, g.id]; save(); draw('[data-b="' + g.id + '"]'); } }, mark('sq'), h('span', {}, '세부는 잘 모르겠어요')))));
        })),
        h('div', { class: 'row' }, h('label', { for: 'cname' }, '목록에 없으면'), name, grp, h('button', { class: 'btn', onclick: addCustom }, '더하기')),
        u.custom.length ? h('div', { class: 'items', style: 'margin-top:12px' }, u.custom.map((c, i) => h('button', { class: 'item on', 'aria-label': c.name + ' 빼기', onclick: () => { u.custom.splice(i, 1); save(); draw('#cname'); } }, mark('sq'), h('span', {}, c.name), h('b', {}, '빼기')))) : null];
    },
    giveup(q) {
      const g = A.giveup = A.giveup || {};
      const winOnly = q.items.filter(i => g[i.id] === 'must' && i.blocked.includes('맥')), macOnly = q.items.filter(i => g[i.id] === 'must' && i.blocked.includes('윈도우'));
      return [q.items.length ? h('div', { style: 'margin-top:16px' }, q.items.map(i => h('section', { class: 'ask' }, h('h2', {}, i.name, h('em', {}, i.when === 'now' ? '지금 써요' : '할 계획')), h('p', {}, i.blocked.join(', ') + '에서 안 돼요.'),
        h('div', { class: 'pick4', role: 'group', 'aria-label': i.name }, q.options.map(o => h('button', { class: g[i.id] === o.v ? 'on' : '', 'data-k': i.id + o.v, 'aria-pressed': String(g[i.id] === o.v), onclick: () => { g[i.id] = o.v; save(); draw('[data-k="' + i.id + o.v + '"]'); } }, mark(), o.label))))))
        : h('p', { class: 'note' }, '고른 프로그램 중에 일부 노트북에서 안 되는 것은 없어요.'),
        winOnly.length && macOnly.length ? h('p', { class: 'note', role: 'alert' }, GF.josa(winOnly.map(i => i.name).join(', '), '은', '는') + ' 윈도우에서만, ' + GF.josa(macOnly.map(i => i.name).join(', '), '은', '는') + ' 맥에서만 돼요. 둘 다 되는 노트북은 없으니 한쪽을 바꿔 주세요.')
          : winOnly.length ? h('p', { class: 'note' }, winOnly.map(i => i.name).join(', ') + ' 때문에 맥은 추천하지 않아요.') : macOnly.length ? h('p', { class: 'note' }, macOnly.map(i => i.name).join(', ') + ' 때문에 윈도우 노트북은 추천하지 않아요.') : null];
    },
    many(q) {
      const v = A[q.id] = A[q.id] || [];
      return [q.warn ? h('p', { class: 'note', role: 'status' }, q.warn) : null, h('div', { class: 'opts' }, q.options.map(o => h('button', { class: 'opt' + (v.includes(o.v) ? ' on' : ''), 'data-v': o.v, 'aria-pressed': String(v.includes(o.v)), onclick: () => { A[q.id] = v.includes(o.v) ? v.filter(x => x !== o.v) : [...v, o.v].slice(q.max ? -q.max : 0); save(); draw('[data-v="' + o.v + '"]'); } }, mark('sq'), o.label))), q.extra ? h('div', { class: 'set' }, h('h2', {}, q.extra.title), h('p', { class: 'help' }, q.extra.help), h('div', { class: 'opts' }, q.extra.options.map(o => h('button', { class: 'opt' + (A[q.extra.id] === o.v ? ' on' : ''), 'data-x': o.v, 'aria-pressed': String(A[q.extra.id] === o.v), onclick: () => { A[q.extra.id] = o.v; save(); draw('[data-x="' + o.v + '"]'); } }, mark(), o.label)))) : null];
    },
    pair(q) {
      return q.sets.map(s => {
        const v = A[s.id] = A[s.id] || [];
        return h('section', { class: 'set' }, h('h2', {}, s.name), h('div', { class: 'opts' }, s.options.map(o => h('button', { class: 'opt' + (v.includes(o.v) ? ' on' : ''), 'data-v': o.v, 'aria-pressed': String(v.includes(o.v)), onclick: () => { A[s.id] = v.includes(o.v) ? v.filter(x => x !== o.v) : [...v, o.v]; save(); draw('[data-v="' + o.v + '"]'); } }, mark('sq'), o.label))));
      });
    },
    skill(q) {
      const can = A.skill === 'install' || A.skill === 'fix';
      return [h('div', { class: 'opts' }, q.options.map(o => h('button', { class: 'opt' + (A.skill === o.v ? ' on' : ''), 'data-v': o.v, 'aria-pressed': String(A.skill === o.v), onclick: () => { A.skill = o.v; if (o.v !== 'install' && o.v !== 'fix') delete A.haswin; save(); draw('[data-v="' + o.v + '"]'); } }, mark(), o.label))),
        can ? h('div', { class: 'set' }, h('h2', {}, '정품 윈도우가 있나요?'), h('button', { class: 'opt' + (A.haswin ? ' on' : ''), 'data-v': 'haswin', 'aria-pressed': String(!!A.haswin), onclick: () => { A.haswin = !A.haswin; save(); draw('[data-v="haswin"]'); } }, mark('sq'), '새 노트북에 쓸 정품 윈도우가 이미 있어요')) : null,
        can && !A.haswin ? h('p', { class: 'help' }, '없으면 윈도우가 빠진 노트북에는 정품 값 ' + GF.won(GF.WINDOWS.price) + '을 더해서 비교해요.') : null];
    },
    single(q) {
      return [q.warn ? h('p', { class: 'note', role: 'alert' }, q.warn) : null, h('div', { class: 'opts' }, q.options.map(o => h('button', { class: 'opt' + (A[q.id] === o.v ? ' on' : ''), 'aria-pressed': String(A[q.id] === o.v), onclick: (e) => { A[q.id] = o.v; save(); for (const x of e.currentTarget.parentNode.children) { x.classList.toggle('on', x === e.currentTarget); x.setAttribute('aria-pressed', String(x === e.currentTarget)); } soon(q.no); } }, mark(), o.label)))];
    }
  };

  // 부딪친 조건을 정한 질문 번호
  const askOf = (key, qs) => {
    const [k, id] = key.split(':');
    const want = k === 'budget' ? ['budget'] : k === 'prog' || k === 'power' ? (qs.some(q => q.id === 'giveup' && q.items.some(i => i.id === id)) ? ['giveup'] : ['uses']) : k === 'service' ? ['skill'] : k === 'china' ? ['top'] : k === 'os' ? ['os'] : k === 'abroad' ? ['abroad'] : k === 'pen' ? ['pen', 'must'] : ['must'];
    for (const w of want) { const q = qs.find(x => x.id === w || (x.sets || []).some(s => s.id === w) || (x.extra || {}).id === w); if (q) return q.no; }
    return 0;
  };
  const nameOf = (no, qs) => { const q = qs[no - 1]; return q.short || topic[q.id] || no + '번 답'; };
  const warned = {}; // 경고를 처음 띄운 질문 번호
  const edit = (no) => { single = no; before = JSON.stringify(A); go('#q' + no); };
  // 지금까지 고른 답으로 벌써 맞는 제품이 없으면 끝까지 가기 전에 알린다
  function warnNow(q) {
    const jump = (no, name) => h('button', { class: 'btn small', onclick: () => { ret = { at: no, back: q.no, prev: ret }; go('#q' + no); } }, name + ' 바꾸기 (' + no + '번)');
    // 같은 조건을 앞 질문에서 이미 알렸으면 짧게 적는다
    const again = (sig) => { const k = kind + '|' + sig; if (!(k in warned) || warned[k] > q.no) warned[k] = q.no; return warned[k] < q.no; };
    const forget = () => { for (const k in warned) if (k.startsWith(kind + '|')) delete warned[k]; };
    if (q.no === 1) forget(); // 처음부터 다시 답하면 경고도 처음부터
    if (q.no === 1 || q.warn) return null;
    const K = KINDS[kind], say = (...t) => h('p', { class: 'note', role: 'status', id: 'stuck' }, ...t);
    if (kind === 'laptop' && q.id === 'uses') {
      const two = GF.split(GF.picked(A)), n = (list) => list.map(p => p.name).join(', ');
      if (two) return say(GF.josa(n(two.mac), '은', '는') + ' 맥에서만, ' + GF.josa(n(two.win), '은', '는') + ' 윈도우에서만 돼요. 둘 다 되는 노트북은 없으니 ' + (single ? '3번 답에서' : '다음 질문에서') + ' 어느 쪽을 포기할지 골라 주세요.');
    }
    if (q.id === 'giveup' && GF.split(GF.picked(A).filter(p => (A.giveup || {})[p.id] === 'must'))) return null; // 이 질문 안에서 이미 알린다
    const s = GF.stuck(K.recommend, A);
    if (!s) { forget(); return null; }
    if (s.budget && again('budget' + s.budget)) return h('div', { class: 'note slim', id: 'stuck' }, '예산이 ' + GF.won(s.budget) + '은 돼야 맞는 제품이 있어요.', h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => { A.budget.max = s.budget; save(); live.textContent = '예산을 ' + GF.won(s.budget) + '으로 바꿨어요.'; draw(); } }, '예산 바꾸기')));
    if (s.budget) return say('고른 예산으로는 지금까지의 답에 맞는 ' + GF.josa(K.name, '이', '가') + ' 없어요. 적어도 ' + GF.won(s.budget) + '이 필요해요.', h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { A.budget.max = s.budget; save(); live.textContent = '예산을 ' + GF.won(s.budget) + '으로 바꿨어요.'; draw(); } }, '예산을 ' + GF.won(s.budget) + '으로 바꾸기')));
    const qs = K.questions(A), why = s.blockers.slice(0, 3).map(b => b.text).join(', ');
    const fixes = single ? [] : s.blockers.map(b => askOf(b.key, qs)).filter((n, i, all) => n && n < q.no && all.indexOf(n) === i).slice(0, 3).map(n => jump(n, nameOf(n, qs)));
    const row = fixes.length ? h('div', { class: 'row' }, fixes) : null;
    if (again(why)) return h('div', { class: 'note slim', id: 'stuck' }, '아직 맞는 제품이 없어요. 부딪친 조건: ' + why + '.', row);
    return say('지금까지 고른 답에 모두 맞는 ' + GF.josa(K.name, '이', '가') + ' 없어요. 부딪친 조건: ' + why + '.', row);
  }

  const old = () => K45(KINDS[kind].items());
  const K45 = (items) => items.every(x => Date.parse(TODAY) - Date.parse(x.checked) > 45 * 864e5);
  function question(no) {
    const qs = KINDS[kind].questions(A), q = qs[no - 1];
    if (gone(q)) delete A[q.id]; // 게임을 고르거나 지우면 11번이 바뀐다
    const auto = q.type === 'single' ? h('p', { class: no === 15 || single || q === qs.find(x => x.type === 'single') ? 'help' : 'sr', id: 'auto' }, '하나를 고르면 바로 ' + (single || no === 15 ? '결과가 나와요.' : ret && ret.at === no ? ret.back + '번 질문으로 돌아가요.' : '다음 질문으로 넘어가요.')) : null;
    const parts = body[q.type](q);
    const ready = q.type === 'budget' ? 'max' in (A.budget || {}) : q.type === 'single' || q.type === 'skill' ? A[q.id] != null : true;
    const empty = q.type === 'programs' ? !GF.picked(A).length : q.type === 'many' ? !(A[q.id] || []).length : q.type === 'pair' && !q.sets.some(s => (A[s.id] || []).length);
    return h('main', { class: 'quiz' },
      h('div', { class: 'progress' }, h('span', { id: 'step' }, single ? '답 바꾸기' : no + ' / 15'), single ? null : h('progress', { max: 15, value: no, 'aria-label': '진행' })),
      h('h1', { tabindex: -1, 'aria-describedby': auto ? 'step auto' : 'step' }, q.title), q.help ? h('p', { class: 'help' }, q.help) : null, auto,
      again === no ? h('p', { class: 'note' }, '앞의 답을 바꿔서 이 질문도 바뀌었어요. 다시 골라 주세요.') : null,
      no === 1 && old() ? h('p', { class: 'note' }, '가격 확인이 늦어 지금은 추천을 쉬고 있어요. 며칠 뒤에 다시 와 주세요.') : null, warnNow(q), parts, q.guide ? guide() : null,
      h('div', { class: 'nav' }, h('button', { class: 'btn', onclick: () => (single ? go('#result') : ret && ret.at === no ? go('#q' + ret.back) : no === 1 ? go('#') : go('#q' + (no - 1))) }, single ? '바꾸지 않기' : '이전'),
        h('button', { class: 'btn main', hidden: !ready, onclick: () => next(no) }, single ? '결과 다시 보기' : no === 15 ? '결과 보기' : ret && ret.at === no ? ret.back + '번으로 돌아가기' : empty ? q.skip || '없어요, 다음' : '다음')));
  }

  const md = (d) => +d.slice(5, 7) + '월 ' + +d.slice(8) + '일';
  // 게임은 외장 그래픽이 있는 윈도우 노트북에만 적는다
  const heavy = (l) => (l.g >= 3 && l.arch !== 'mac' ? (l.c >= 4 ? '3D와 최신 대작까지' : l.c >= 3 ? '영상 편집과 게임까지' : '게임까지 (램이 적음)')
    : l.c >= 4 && l.g >= 3 ? '3D와 영상 편집까지' : l.c >= 3 && l.g >= 2 ? '가벼운 영상 편집까지' : l.c >= 2 ? '사진 편집까지' : '문서와 인터넷까지');
  const nm = (l) => l.name + (l.nowin ? ' (윈도우 없음)' : '');
  const spec = (l) => (l.model ? l.model + ' · ' : '') + '램 ' + l.ram + 'GB · 저장 ' + l.ssd;
  // 복사가 막힌 브라우저에서는 길게 눌러 복사할 수 있게 글을 그대로 보여 준다
  const copyText = async (t, at, done) => { try { await navigator.clipboard.writeText(t); at.replaceChildren(words(done)); } catch { const raw = h('span', { class: 'raw' }); raw.textContent = t; at.replaceChildren(words('복사가 막혀 있어요. 아래 글을 길게 눌러 복사해 주세요.'), raw); } };
  // 결과 화면 목차. 주소가 질문 이동에 쓰여서 링크 대신 버튼으로 옮겨 간다
  const toc = (parts) => h('nav', { class: 'toc', 'aria-label': '결과 목차' }, parts.map(e => h('button', { 'data-go': e.dataset.toc, onclick: () => {
    const f = e.querySelector('.fold[aria-expanded=false]'); if (f) f.click(); // 접어 둔 답 목록은 펴서 보여 준다
    e.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    const t = e.querySelector('h1,h2,summary'); if (t) { if (t.tagName !== 'SUMMARY') t.tabIndex = -1; t.focus({ preventScroll: true }); }
  } }, e.dataset.toc)));
  // 마음에 둔 제품이 추천에 없을 때 까닭을 찾아 준다
  function why(r) {
    const say = h('div', { class: 'whybox', role: 'status' }), list = KINDS[kind].items().map(l => (r.all.find(x => x.l.id === l.id) || { l }).l).filter(l => !r.pick || l.id !== r.pick.laptop.id), brands = [...new Set(list.map(l => l.brand))].sort((m, n) => m.localeCompare(n, 'ko'));
    const sel = h('select', { class: 'field', id: 'whysel', onchange: () => {
      const l = list.find(x => x.id === sel.value); if (!l) return say.replaceChildren();
      const w = GF.why(kind, r, A, l); say.replaceChildren(h('strong', {}, w.title), h('ul', { class: 'lines' }, w.lines.map(t => h('li', {}, t))));
    } }, h('option', { value: '' }, '제품 고르기'), brands.map(b => h('optgroup', { label: b }, list.filter(l => l.brand === b).sort((m, n) => m.price - n.price).map(l => h('option', { value: l.id }, l.name)))));
    return h('section', { class: 'sec' }, h('h2', {}, '이 제품은 왜 안 나왔나요?'), h('p', {}, h('label', { for: 'whysel' }, '궁금한 제품을 고르면 까닭을 알려 드려요.')), sel, say, h('p', { class: 'help' }, '지금 비교하는 ' + GF.josa(KINDS[kind].name, '은', '는') + ' ' + (list.length + (r.pick ? 1 : 0)) + '개예요. 목록에 없는 제품은 아직 비교하지 못했어요.'));
  }
  function result() {
    const K = KINDS[kind], phone = kind === 'phone', tablet = kind === 'tablet', r = K.recommend(A), qs = K.questions(A), out = [];
    let top = null;
    const near = () => r.near.length ? h('section', { class: 'sec' }, h('h2', {}, r.near.some(n => n.hard) ? '조건을 바꾸면 살 수 있는 제품' : r.near.some(n => (n.sum || n.laptop.price) > (A.budget.max || Infinity) * 1.2) ? '예산을 올리면 살 수 있는 제품' : '조건에 조금 어긋나는 비슷한 제품'), h('ul', { class: 'lines' }, r.near.map(n => h('li', {}, h('strong', { class: 'broke' }, n.broken.join(', ')), h('br'), h('strong', {}, nm(n.laptop) + ' ' + GF.won(n.laptop.price)), h('br'), spec(n.laptop), h('br'), h('a', { class: 'tap', href: n.laptop.url, target: '_blank', rel: 'noopener' }, n.laptop.shop + '에서 가격 보기'))))) : null;
    const refurb = () => {
      const list = GF.refurb(A, { refurbs: GF.refurbs, programs: GF.programs, today: TODAY });
      return h('section', { class: 'sec', 'data-toc': '리퍼' }, h('h2', {}, '리퍼 제품'), list.length ? [h('p', {}, '돌려받거나 고친 제품을 다시 파는 거예요. 배터리 상태와 보증 기간을 판매처에 꼭 확인해 주세요.'),
        h('ul', { class: 'lines' }, list.map(x => { const l = x.laptop; return h('li', {}, h('strong', {}, l.name + ' ' + GF.won(l.price)), h('br'), [l.chip, l.gpu, '램 ' + l.ram + 'GB', '저장 ' + l.ssd].filter(Boolean).join(' · ') + '. ' + (GF.noUses(A, kind) ? '' : x.enough ? '고른 일을 하기에 성능이 맞아요.' : '고른 일 중 무거운 것은 느릴 수 있어요.'), h('br'), h('a', { class: 'tap', href: l.url, target: '_blank', rel: 'noopener' }, '에누리에서 찾아보기')); })),
        h('p', { class: 'help' }, md(list[0].laptop.checked) + '에 확인한 가격이에요. 리퍼는 수량이 적어 금방 없어질 수 있어요.')] : h('p', {}, '고른 답에 맞는 리퍼 제품이 지금은 없어요.'));
    };
    const sealed = () => {
      const s = GF.sealedFor(A, kind, { sealed: GF.sealed, programs: GF.programs, today: TODAY });
      return h('section', { class: 'sec', 'data-toc': '미개봉' }, h('h2', {}, '단종되거나 이전 세대인 미개봉 제품'), s.stale ? h('p', {}, '시세 확인이 늦어 잠시 쉬고 있어요.') : s.list.length ? [h('p', {}, '개인이 파는 새 제품이에요. 판매 글에 적힌 값이라 실제 거래 가격과 다를 수 있어요.'),
        h('ul', { class: 'lines' }, s.list.map(x => h('li', {}, h('strong', {}, x.name + ' ' + x.price.replace('~', '\u2060~\u2060')), x.lines.flatMap(t => [h('br'), t]), h('br'), h('a', { class: 'tap', href: x.url, target: '_blank', rel: 'noopener' }, '중고나라에서 찾아보기')))),
        h('p', { class: 'note' }, '사기 전에 보증이 언제 시작됐는지, 이미 개통한 제품은 아닌지 물어보세요. 만나서 상자를 확인하거나 안전 결제를 쓰고, 다른 글보다 훨씬 싸면서 계좌 이체만 받는 글은 피하세요.'),
        h('p', { class: 'help' }, md(s.list[0].checked) + '에 최근 두 달 글을 보고 적었어요. 수량이 적어 금방 없어질 수 있어요.')] : h('p', {}, '고른 답에 맞는 미개봉 제품이 지금은 없어요.'));
    };
    if (r.status === 'stale') return h('main', { class: 'result' }, h('div', { class: 'sheet' }, h('h1', { tabindex: -1 }, '가격 확인이 늦어 추천을 잠시 쉬고 있어요'), h('p', { class: 'help' }, '오래된 가격으로 추천하지 않으려고 멈췄어요. 며칠 뒤에 다시 와 주세요.'), h('div', { class: 'row' }, h('button', { class: 'btn main', onclick: () => go('#') }, '처음으로'))));
    // 방금 바꾼 답 때문에 추천이 달라졌는지 알려 준다
    const news = () => {
      if (!changed || changed.kind !== kind) return null;
      const c = changed, was = K.recommend(parse(c.before)).pick, now = r.pick;
      const text = (was && was.laptop.id) === (now && now.laptop.id) ? '추천은 그대로예요.' : '추천이 바뀌었어요: ' + (was ? was.laptop.name : '맞는 제품 없음') + ' → ' + (now ? now.laptop.name : '맞는 제품 없음');
      return h('div', { class: 'note', role: 'status', style: 'margin:0 0 20px' }, h('p', {}, c.no + '번 답을 바꿨어요. ' + text), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { A = parse(c.before); changed = null; saved = null; save(); go('#result'); } }, '바꾸기 전으로 되돌리기')));
    };
    const lift = (max) => () => { changed = { no: 1, before: JSON.stringify(A), kind }; A.budget.max = max; saved = null; save(); go('#result'); };
    if (!r.pick) {
      out.push(h('h1', { tabindex: -1 }, '모든 답에 맞는 ' + GF.josa(K.name, '이', '가') + ' 없어요'), news());
      if (r.conflict.length) out.push(h('p', { class: 'note' }, r.conflict.map(c => c.name).join(', ') + '을 모두 쓸 수 있는 노트북이 없어요. 3번 답을 바꿔 보세요.'));
      const s = GF.stuck(K.recommend, A);
      if (s && s.budget) out.push(h('section', { class: 'up' }, h('strong', {}, '적어도 ' + GF.won(s.budget) + '이 필요해요'), h('p', {}, '다른 답을 그대로 두면 ' + s.name + ' ' + GF.won(s.cost) + (s.extra ? '(함께 살 것 포함)' : '') + '부터 있어요. 예산을 ' + GF.won(s.more) + ' 올리면 돼요.' + (A.budget.over10 ? ' 10%까지 넘어도 되는 것으로 계산했어요.' : '')), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: lift(s.budget) }, '예산을 ' + GF.won(s.budget) + '으로 바꿔 보기'))));
      else if (s) out.push(h('p', { class: 'note' }, '예산을 올려도 맞는 제품이 없어요. 아래 조건 가운데 하나를 바꿔 주세요.'));
      out.push(h('section', { class: 'sec' }, h('h2', {}, '부딪친 조건'), h('ul', { class: 'lines' }, r.blockers.filter(b => !(s && !s.budget && b.key === 'budget')).slice(0, 4).map(b => { const no = askOf(b.key, qs); return h('li', {}, b.text + (b.frees ? ': 이것만 바꾸면 ' + b.frees + '개가 나와요' : ''), no ? h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => edit(no) }, nameOf(no, qs) + ' 바꾸기 (' + no + '번)')) : null); }))), near(), A.age === 'used' ? refurb() : A.age === 'sealed' ? sealed() : null, h('p', { class: 'help', style: 'margin-top:20px' }, '‘답 하나만 바꾸기’에서 바꿀 답을 눌러 주세요.'));
    } else {
      const p = r.pick, l = p.laptop, bads = GF.cons(kind, p, A, +TODAY.slice(0, 4));
      // 사는 곳은 네이버 검색으로 보내고, 적어 둔 가격의 출처는 작은 링크로 남긴다
      const naver = () => h('a', { class: 'btn main', href: GF.naverUrl(kind, l), target: '_blank', rel: 'noopener' }, '네이버에서 찾아보기');
      const source = () => h('p', { class: 'help' }, (l.body ? '노트북만의 가격은 ' : '표시한 가격은 ') + l.shop + (l.shop === '에누리' ? ' 최저가예요.' : ' 가격이에요.') + ' 네이버 가격은 다를 수 있어요.', h('br'), h('a', { class: 'tap', href: l.url, target: '_blank', rel: 'noopener' }, l.shop + '에서 가격 확인'));
      if (saved) out.push(h('div', { class: 'note', style: 'margin:0 0 20px' }, md(saved.date) + '에 받은 추천이에요.' + (saved.pickId !== l.id ? ' 그때 추천: ' + ((K.items().find(x => x.id === saved.pickId && !GF.china(A, x)) || {}).name || '지금은 추천하지 않는 제품') + '. 아래는 지금 기준이에요.' : ' 지금 기준으로도 같아요.')));
      out.push(news());
      const lack = GF.lack(K.recommend, A, r);
      if (lack) out.push(h('section', { class: 'up lack' }, h('strong', {}, (lack.budget ? '이 예산으로는 ' : '') + GF.josa(lack.names.join(', '), '을', '를') + (kind === 'laptop' ? ' 돌리기 어려워요' : ' 하기 어려워요')), h('p', {}, (lack.budget ? '예산이 ' + GF.won(lack.budget) + '은 돼야 ' + lack.name + (lack.low ? '처럼 화질을 낮춰서 할 수 있는 제품이 나와요. ' : '처럼 할 수 있는 제품이 나와요. ') : '') + '아래는 지금 답에 가장 가까운 제품이에요.'), lack.budget ? h('div', { class: 'row' }, h('button', { class: 'btn', onclick: lift(lack.budget) }, '예산을 ' + GF.won(lack.budget) + '으로 바꿔 보기')) : null));
      out.push(h('p', { class: 'lead' }, lack ? '지금 답에 가장 가까운 ' + K.name : '고른 답에 가장 잘 맞는 ' + K.name), h('h1', { class: 'pickname', tabindex: -1 }, l.name), h('p', { class: 'price' }, l.body ? h('small', {}, '윈도우까지 더한 예상 총비용') : null, GF.won(l.price)), tablet && p.extras.length ? h('p', {}, p.extras.map(e => '+ ' + e.name + ' ' + GF.won(e.price) + (e.est ? '쯤' : '')).join(' '), h('br'), '모두 합쳐 ' + GF.won(p.extras.reduce((t, e) => t + e.price, l.price)) + (p.extras.some(e => !e.counted) ? ' (' + p.extras.filter(e => !e.counted).map(e => e.name).join(', ') + ' 값은 예산에서 뺐어요)' : '')) : null, l.body ? h('p', {}, '노트북 ' + GF.won(l.body) + ' + 정품 윈도우 ' + GF.won(GF.WINDOWS.price)) : null, p.over ? h('p', {}, '예산보다 ' + GF.won(p.over) + ' 높아요') : null, h('p', { class: 'lead' }, spec(l)), h('p', { class: 'help' }, (l.body ? '노트북 값은 ' : '') + md(l.checked) + '에 확인한 ' + l.shop + (l.shop === '에누리' ? ' 최저가' : ' 판매가') + (r.priceAge > 14 ? '예요. 바뀌었을 수 있어요. ' : '예요. ') + '실제 최저가는 다를 수 있어요.'), l.nowin ? h('p', { class: 'note' }, '윈도우가 들어 있지 않은 제품이에요. 받은 뒤 윈도우와 드라이버를 직접 설치해야 해요.') : null, h('div', { class: 'row' }, naver()), source(),
        h('ul', { class: 'why' }, p.reasons.filter(t => !(p.miss || []).some(m => m[0] === t)).map(t => h('li', {}, mark('on'), t)), h('li', { class: 'bad' }, '아쉬운 점'), (p.miss || []).map(m => h('li', { class: 'part' }, mark(), h('span', {}, m[1], h('small', {}, '고른 답과 달라요')))), bads.filter(t => !(p.miss || []).some(m => m[1] === t || ['배터리', '들고 다니'].some(k => m[1].includes(k) && t.includes(k)))).map(t => h('li', {}, mark(), t))));
      // 가장 중요하게 고른 것을 다 맞추지 못했으면 그렇게 말한다
      const BEST = { perf: '성능', carry: '휴대성', battery: '배터리', screen: '화면', cam: '카메라', size: '크기', pen: '펜', quiet: '조용함', life: '오래 쓰기' };
      if (BEST[A.top] && p.parts[A.top] != null && p.parts[A.top] < (A.top === 'perf' ? 1 : 0.75)) {
        const better = r.ranked.find(x => x.laptop.id !== l.id && x.parts[A.top] >= p.parts[A.top] + 0.2);
        out.push(h('p', { class: 'note' }, '가장 중요하게 고른 ‘' + BEST[A.top] + '’은 다 맞추지 못했어요. 다른 답까지 함께 견주면 이 제품이 가장 가까웠어요.' + (better ? ' 그것만 보면 ' + better.laptop.name + ' ' + GF.won(better.laptop.price) + '이 더 나아요.' : '')));
      }
      // 성능을 가장 중요하게 골랐는데 더 싸고 사양이 높은 제품이 아래에 있으면, 왜 이것이 앞인지 적는다
      const over = A.top === 'perf' && r.alts.find(x => GF.power(x.laptop) > GF.power(l) && x.laptop.price < l.price);
      if (over) out.push(h('p', { class: 'note' }, over.laptop.name + '의 사양이 더 높고 값도 낮아요. ' + (GF.why(kind, r, A, over.laptop).lines.find(t => t.startsWith('고른 답과 견주면')) || '전체로는 추천 제품이 고른 답에 더 잘 맞아요.')));
      const look = GF.lookOf(kind, l);
      top = h('section', { class: 'pick', 'data-toc': '추천' }, h('div', { class: 'look' }, h('div', { class: 'done', 'aria-hidden': 'true' }, look.art), h('p', { class: 'tag' }, look.tag), h('p', { class: 'hue' }, '그림 색은 실제 제품 색과 달라요.')), h('div', {}, out.splice(0)));
      if (l.note) out.push(h('p', { class: 'note' }, l.note));
      if (phone) out.push(h('section', { class: 'sec' }, h('h2', {}, '사기 전에 알아 둘 것'), h('ul', { class: 'lines' }, [...p.missing.map(m => GF.josa(m.name, '은', '는') + ' 이 폰에 연결할 수 없어요.'), ...GF.phoneNotes(l, A), '자급제 기기 값이에요. 통신사 지원금을 받으면 더 쌀 수도 있으니 요금제까지 더해 비교해 보세요.'].map(t => h('li', {}, t)))));
      else if (tablet) {
        const notes = GF.tabletNotes(l, A);
        if (notes.length) out.push(h('section', { class: 'sec' }, h('h2', {}, '사기 전에 알아 둘 것'), h('ul', { class: 'lines' }, notes.map(t => h('li', {}, t)))));
        if (l.abroad) out.push(h('section', { class: 'sec' }, h('h2', {}, '알리익스프레스에서 사는 순서'), steps(), h('p', { class: 'help' }, '2026년 12월에 확인한 내용이에요. 통관 규칙은 바뀔 수 있어요.')));
        else if (r.alts.some(x => x.laptop.abroad)) out.push(guide());
      }
      else if (!l.as) out.push(h('p', { class: 'note' }, l.brand + ' 서비스센터가 여러 지역에 있는지는 확인하지 못했어요. 가까운 곳에 센터가 있는지, 택배로 수리를 맡길 수 있는지 먼저 알아보세요.'));
      const extra = kind !== 'laptop' ? [] : [...((A.uses || {}).custom || []).map(c => c.name + ': 목록에 없어 되는지 확인이 필요해요.'), ...((A.uses || {}).groups || []).map(g => GF.groups.find(x => x.id === g)).filter(Boolean).map(g => g.name + ': 어떤 프로그램을 쓰는지 학과에 확인해 보세요.')];
      if (kind === 'laptop' && (p.missing.length || p.unsure.length || extra.length)) out.push(h('section', { class: 'sec' }, h('h2', {}, '사기 전에 확인할 프로그램'), h('ul', { class: 'lines' }, p.missing.map(m => h('li', {}, m.name + ': 안 돼요.' + (m.swap && m.give !== 'drop' ? ' 대신 쓸 것: ' + m.swap : ''))), p.unsure.map(m => h('li', {}, m.name + ': 되는지 확인이 필요해요.')), extra.map(s => h('li', {}, s)))));
      if (r.upgrade) { const u = r.upgrade; out.push(h('section', { class: 'up' }, h('strong', {}, GF.won(u.diff) + ' 더 쓰면 ' + u.tier + '으로 올라가요'), h('p', {}, nm(u.laptop) + ' ' + GF.won(u.laptop.price) + '. ' + (u.gains.length ? u.gains.join('. ') + '.' : '')), u.note ? h('p', {}, u.note) : null, u.enough && !GF.noUses(A, kind) ? h('p', {}, '지금 고른 일에는 추천 제품으로도 충분해요.') : null, u.missing.length ? h('p', {}, '다만 ' + GF.josa(u.missing.map(m => m.name).join(', '), '은', '는') + ' 안 돼요.') : null)); }
      if (GF.noUses(A, kind)) { const q = qs.find(x => x.id === (kind === 'laptop' ? 'uses' : 'doing')); out.push(h('div', {}, h('p', { class: 'note' }, '용도를 고르지 않아 성능이 충분한지는 판단하지 않았어요.'), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => edit(q.no) }, '용도 고르기')))); }
      else if (!r.upgrade && !lack) out.push(h('section', { class: 'sec' }, r.enough ? [h('h2', {}, '더 쓰지 않아도 충분해요'), h('p', {}, '고른 일에는 이보다 비싼 제품을 사도 크게 낫지 않아요.')] : [h('h2', {}, '더 권할 만한 상위 제품이 없어요'), h('p', {}, '값을 더 들일 만큼 나은 제품을 비교한 제품 가운데서 찾지 못했어요. 아쉬운 점이 걸리면 예산을 올려서 다시 비교해 보세요.')]));
      const yes = { yes: '돼요', part: 'SKT·LG U+만 앱으로', setup: '첫 설정에서 지역 변경', beep: '신호음이 들려요', check: '확인 못 함' };
      const phoneRows = [['가격', x => h('a', { href: x.url, target: '_blank', rel: 'noopener' }, GF.won(x.price))], ['램·저장', x => x.ram + 'GB · ' + x.ssd], ['화면', x => x.inch + '인치' + (x.fold ? ' (접힘)' : '')], ['무게', x => x.g + 'g'], ['배터리', x => Math.round(x.hours) + '시간쯤'], ['게임', x => (x.perf >= 4 ? '3D 대작까지' : x.perf >= 3 ? '대전·축구까지 (3D 대작은 낮은 화질로)' : '캐주얼까지')], ['카메라 점수', x => (x.dxo ? [x.dxo + '점', x.same ? h('small', { style: 'display:block' }, GF.josa(x.same, '과', '와') + ' 같은 카메라') : null] : '시험 결과 없음')], ['당겨 찍기', x => (x.tele >= 130 ? '아주 좋음' : x.tele >= 115 ? '좋음' : x.tele >= 100 ? '보통' : '약함')], ['업데이트 기한', x => GF.phoneSupport(x)], ['안내음 없는 녹음', x => yes[x.rec]], ['교통카드', x => yes[x.transit]], ['물에 빠졌을 때', x => (x.water ? '견디는 방수' : '생활 방수')]];
      const penRow = (x) => (!x.pen ? '못 써요' : !x.penPrice ? '들어 있음' : '따로 사요 (' + GF.won(x.penPrice) + (x.penEst ? '쯤)' : ')'));
      const tabletRows = !tablet ? [] : [['가격', x => h('a', { href: x.url, target: '_blank', rel: 'noopener' }, GF.won(x.price))], ['펜', penRow], ...(p.extras.length || r.alts.some(x => x.extras.length) ? [['합친 값', (l, x) => GF.won(x.extras.reduce((t, e) => t + e.price, l.price))]] : []), ['사는 곳', x => (x.abroad ? '해외 직구' : '국내')], ['화면', x => x.inch + '인치 ' + x.screen], ['무게', x => x.g + 'g'], ['램·저장', x => x.ram + 'GB · ' + x.ssd + (x.sd ? ' (카드로 늘릴 수 있음)' : '')], ['성능', x => ['', '영상·필기까지', '여러 앱 함께', '그림·가벼운 편집까지', '게임·영상 편집까지', '무거운 작업까지'][x.perf]], ['배터리', x => Math.round(x.hours) + '시간쯤'], ['유심', x => (x.sim ? '넣을 수 있음' : x.cell ? '다른 모델에 있음' : '없음')], ['업데이트 기한', x => GF.tabletSupport(x)]];
      const all = [p, ...r.alts], rows = phone ? phoneRows : tablet ? tabletRows : [['가격', x => [h('a', { href: x.url, target: '_blank', rel: 'noopener' }, GF.won(x.price)), x.body ? h('small', { style: 'display:block' }, '윈도우 값 포함') : null]], ['모델', x => x.model], ['램·저장', x => x.ram + 'GB · ' + x.ssd], ['무게', x => x.kg + 'kg'], ['화면', x => x.inch + '인치'], ['배터리', x => x.hours + '시간쯤'], ['무거운 작업', x => heavy(x)], ['소리', x => (x.quiet >= 4 ? '조용한 편' : x.quiet === 3 ? '보통' : '힘든 작업에서 큼')], ['운영체제', x => (x.os === 'mac' ? '맥' : x.arch === 'arm' ? 'ARM 윈도우' : x.nowin ? '없음 (직접 설치)' : '윈도우')]];
      rows.splice(1, 0, ...[['안 되는 것', 'missing'], ['느릴 수 있는 것', 'short']].filter(([, k]) => all.some(x => x[k].length)).map(([n, k]) => [n, (l, x) => x[k].map(m => m.name).join(', ') || '없음']));
      if (r.alts.length) out.push(h('section', { class: 'sec', 'data-toc': '비교' }, h('h2', {}, '다른 ' + GF.josa(K.name, '과', '와') + ' 비교'), ...slide(h('div', { class: 'scroll cmp', tabindex: 0, role: 'region', 'aria-label': '비교표' }, h('table', {}, h('thead', {}, h('tr', {}, h('td'), all.map((x, i) => h('th', { scope: 'col' }, h('small', {}, i ? x.label : '추천'), x.laptop.name)))), h('tbody', {}, rows.flatMap(([n, f]) => [h('tr', {}, h('th', { scope: 'row' }, n), all.map(x => h('td', {}, f(x.laptop, x)))), easyRow('cmp', n, all.length)].filter(Boolean)))))), phone ? h('p', { class: 'help' }, '카메라 점수는 전문 시험 사이트 DXOMARK의 종합 점수예요. 높을수록 좋아요. ', h('a', { class: 'tap', href: 'https://www.dxomark.com/smartphones/', target: '_blank', rel: 'noopener' }, 'DXOMARK에서 보기')) : null));
      out.push(pro(all));
      const said = h('p', { class: 'help', role: 'status' });
      out.push(h('section', { class: 'sec buy', 'data-toc': '확인표' }, h('h2', {}, '사기 전 확인표'), h('details', { class: 'guide' }, h('summary', {}, '판매 글과 맞춰 볼 항목 펼치기'), h('p', {}, '이름이 같아도 구성이 다른 제품이 많아요. 판매 글과 하나씩 맞춰 보세요.'),
        h('ul', { class: 'checks' }, GF.buyList(kind, l).map(([n, t]) => h('li', {}, h('label', {}, h('input', { type: 'checkbox' }), h('b', {}, n), h('span', {}, t)))))),
        h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => copyText(GF.koName(kind, l), said, '제품 이름을 복사했어요. 쇼핑몰 검색창에 붙여 넣으세요.') }, '제품 이름 복사'),
          GF.enName(kind, l) ? h('button', { class: 'btn', onclick: () => copyText(GF.enName(kind, l), said, '영어 이름을 복사했어요. 해외 사이트 검색창에 붙여 넣으세요.') }, '영어 이름 복사') : null), said));
      out.push(near());
      if (A.age === 'sealed') out.push(sealed());
      if (A.age === 'used') out.push(refurb());
      const link = location.href.split('#')[0] + '#r=' + GF.encode(A, l.id, TODAY, kind);
      const msg = h('p', { class: 'help', role: 'status' });
      const copy = () => copyText(link, msg, '링크를 복사했어요.' + (kind !== 'laptop' ? '' : ' 직접 적은 프로그램 이름은 넣지 않았어요.'));
      const text = () => copyText(GF.shareText(K.name, l, GF.won(l.price) + (tablet && p.extras.length ? '\n' + p.extras.map(e => '+ ' + e.name + ' ' + GF.won(e.price) + (e.est ? '쯤' : '')).join('\n') + '\n모두 합쳐 ' + GF.won(p.extras.reduce((t, e) => t + e.price, l.price)) : l.body ? ' (정품 윈도우 값 포함)' : ''), p.reasons, bads, link), msg, '추천 결과를 글로 복사했어요. 메신저에 붙여 넣으세요.');
      out.push(h('div', { class: 'row', style: 'margin-top:40px' }, h('button', { class: 'btn main', onclick: text }, '결과를 글로 복사'), h('button', { class: 'btn', onclick: copy }, '결과 링크 복사'), h('button', { class: 'btn', onclick: () => { if (guest) return go('#'); erase(() => { A = {}; saved = null; save(); put('gf-at-' + kind, 1); go('#'); }, K.name + ' 답을 지웠어요.'); } }, '처음부터 다시')), msg);
    }
    out.push(why(r), h('section', { class: 'sec' }, h('p', { class: 'help' }, '고른 답은 이 브라우저에만 남아서 다음에 다시 볼 수 있어요. 여럿이 쓰는 PC라면 지워 주세요.'), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => erase(() => { wipe(); go('#'); }, '답을 모두 지웠어요.') }, '세 기기 답 모두 지우기'))));
    let open = !r.pick; try { open = open || !!sessionStorage.getItem('gf-card'); } catch (e) {}
    const sheet = h('div', { class: 'sheet' }, out), side = card(qs, open);
    if (!top) return h('main', { class: 'result' }, sheet, side);
    return h('main', { class: 'result has-toc' + (open ? '' : ' folded') + (isEasy() ? ' easy' : '') }, top, toc([top, ...sheet.querySelectorAll('[data-toc]'), side]), sheet, side);
  }

  // 같은 화면을 다시 그릴 때는 누르던 자리와 스크롤을 지킨다
  function draw(focus) {
    const y = scrollY, act = document.activeElement, i = act && act !== document.body ? [...app.querySelectorAll('button,input,select')].indexOf(act) : -1;
    document.body.classList.add('redraw'); view(); scrollTo(0, y);
    const t = focus ? app.querySelector(focus) : app.querySelectorAll('button,input,select')[i];
    if (t) t.focus({ preventScroll: true });
  }
  // 질문 옆 기기 그림. 문항이 넘어갈수록 기기가 펴진다. 화면을 다시 그려도 그대로 둬야 움직임이 이어진다
  const fig = document.getElementById('fig');
  function stage(name, no) {
    GF.heroStop();
    document.body.dataset.view = name; document.body.dataset.kind = kind;
    if (name !== 'quiz') { fig.replaceChildren(); fig.dataset.kind = ''; return; }
    if (fig.dataset.kind !== kind) { fig.dataset.kind = kind; fig.replaceChildren(GF.picture(kind)); }
    fig.style.setProperty('--o', ((15.5 - no) / 14.5).toFixed(3)); if (fig.firstChild) GF.artSync(fig.firstChild);
  }
  function view() {
    // 뒤로 가서 앞 답을 바꾼 뒤 결과로 오면, 이제 맞지 않는 답은 다시 묻는다
    const lost = location.hash === '#result' && !guest && !single && A.budget && KINDS[kind].questions(A).find(gone);
    if (lost) { single = again = lost.no; before = JSON.stringify({ ...A, [lost.id]: undefined }); history.replaceState({ ...history.state, k: kind }, '', '#q' + lost.no); }
    const k = location.hash, m = /^#q(\d+)$/.exec(k);
    if (m && +m[1] >= 1 && +m[1] <= 15) { stage('quiz', +m[1]); if (!single) put('gf-at-' + kind, m[1]); app.replaceChildren(question(+m[1])); }
    else if (k === '#result' && A.budget && A.budget.max !== undefined) { stage('result'); app.replaceChildren(result()); }
    else { stage('start'); app.replaceChildren(start()); }
  }
  function render() {
    const k = location.hash;
    if (k.startsWith('#r=')) { const d = GF.decode(k.slice(3)); if (d) { single = 0; leave(); kind = d.kind; const mine = [from('sessionStorage', 'gf-' + kind), from('localStorage', 'gf-' + kind), mem['gf-' + kind]].find(t => parse(t).budget); if (mine) { guest = kind; for (const [n, v] of [['gf-guest', kind], ['gf-mine', JSON.stringify({ a: mine, at: String(at(kind) || 1) })]]) { mem[n] = v; try { sessionStorage.setItem(n, v); } catch { /* 저장이 막혀도 진행 */ } } } A = d.answers; A.giveup = A.giveup || {}; saved = d; save(); put('gf-at-' + kind, 15); history.replaceState(null, '', '#result'); } else history.replaceState(null, '', '#'); }
    clearTimeout(moving); if (k !== '#q' + again) again = 0;
    while (ret && k !== '#q' + ret.at) ret = ret.prev;
    if (changed && k !== '#result') changed = null;
    const was = (history.state || {}).k, moved = KINDS[was] && was !== kind && /^#(q\d+|result)$/.test(k); // 뒤로 가서 다른 기기의 화면으로 돌아왔는지
    if (single && (moved || k !== '#q' + single)) { single = began = 0; A = JSON.parse(before); save(); } // 끝까지 바꾸지 않고 나오면(뒤로 가기 포함) 원래 답으로
    if (moved) { leave(); kind = was; A = load(kind); saved = null; save(); }
    document.body.classList.remove('redraw');
    try { view(); } catch (e) { console.error(e); A = {}; saved = null; save(); history.replaceState(null, '', '#'); view(); } // 저장된 답이 망가졌으면 처음부터
    history.replaceState({ k: kind }, '');
    scrollTo(0, 0);
    const t = app.querySelector('h1'); if (t) t.focus({ preventScroll: true });
  }
  // 답 하나를 바꾸다가 새로 고쳤으면 이어서 바꾼다
  { const m = /^#q(\d+)$/.exec(location.hash); if (m && +m[1] >= 1 && +m[1] < 15 && at(kind) === 15 && A.top != null) { single = +m[1]; before = JSON.stringify(A); } }
  addEventListener('hashchange', render);
  render();
})();
