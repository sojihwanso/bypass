// 버전 표시, 이스터에그, 패치노트. 새 버전은 NOTES 맨 앞에 넣는다
(function () {
  const NOTES = [
    { v: '0.3.12', d: '2026-12-30', items: ['답을 지우거나 처음부터 다시 눌러도 바로 되돌릴 수 있어요', '답을 바꾸면 추천이 어떻게 달라졌는지 알려 주고 되돌릴 수 있어요', '맞는 제품이 없을 때 가까운 제품을 항상 보여 주고, 걸린 조건을 바로 바꿀 수 있어요', '질문 중 안내에서 바로 답이나 예산을 바꿀 수 있어요', '용도를 안 골랐을 때 성능이 충분하다고 적던 문제', '‘성능’을 가장 중요하게 골랐는데 사양이 낮은 제품이 먼저 나오던 문제', '사기 전 확인표를 비교 뒤로 옮기고 접어 둠'] },
    { v: '0.3.11', d: '2026-12-30', items: ['이어지지 않는 기기를 두고도 잘 이어진다고 적던 문제', '태블릿 상위 제품을 블루투스 키보드 값으로 비교할 때 그렇다고 알림', '셀룰러 모델은 까닭 찾기에서도 셀룰러로 표시', '뒤로 가서 답을 바꾼 뒤 맞지 않게 된 답을 다시 묻도록 고침', '예산 칸에 쉼표를 잘못 넣으면 알려 줌'] },
    { v: '0.3.10', d: '2026-12-30', items: ['예산 안에 고른 일을 할 수 있는 제품이 있으면 그 제품을 먼저 추천', '좋은 점과 아쉬운 점이 서로 어긋나던 곳 바로잡음', '태블릿과 함께 살 것까지 더해 예산을 넘을 때 그렇다고 알림', '답을 바꾸는 중에 다른 탭에서 지운 답이 되살아나던 문제', '통신사로 고른 답이 답 목록에 보이지 않던 문제'] },
    { v: '0.3.9', d: '2026-12-30', items: ['브라우저에서 뒤로 가면 다른 기기의 추천이 나오던 문제', '답 하나를 바꾸다가 새로 고치면 바꾸던 답이 저장되던 문제', '통화 녹음을 꼭 필요한 것으로 골랐는데 되는지 확인하지 못한 폰이 나오던 문제', '퍼즐 같은 가벼운 게임을 골라도 게임 성능이 모자란다고 하던 문제', '10% 넘어도 된다고 했을 때 예산을 넘은 금액이 적게 나오던 문제', '추천한 까닭이 제품과 맞지 않던 곳 바로잡음'] },
    { v: '0.3.8', d: '2026-12-30', items: ['고른 답이 이 브라우저에 남아 다음에 이어서 볼 수 있고, ‘내 답 지우기’로 지울 수 있어요', '마음에 둔 제품이 왜 안 나왔는지 찾아보기', '예산 안에 고른 일을 할 만한 제품이 없으면 필요한 예산을 먼저 알림', '태블릿의 최소 예산이 실제보다 높게 나오던 문제', '비교표에서 안 되는 것과 느릴 수 있는 것을 나눠 표시', '더 좋은 노트북을 먼저 볼 때 점수가 비슷하면 삼성과 LG를 먼저 추천'] },
    { v: '0.3.7', d: '2026-12-30', items: ['3D 대작 게임을 고르면 열을 식히기 불리한 얇은 폰과 플립을 뒤로 추천', '멀리 있는 것을 찍는다고 하면 망원 카메라가 있는 폰을 먼저 추천'] },
    { v: '0.3.6', d: '2026-12-30', items: ['마지막 질문에 중국 회사 제품을 빼는 ‘보안’ 선택지', '점수가 아주 비슷할 때만 갤럭시와 아이폰을 샤오미보다 먼저 추천'] },
    { v: '0.3.5', d: '2026-12-30', items: ['스마트폰은 점수가 비슷하면 갤럭시와 아이폰을 샤오미보다 먼저 추천'] },
    { v: '0.3.4', d: '2026-12-30', items: ['스마트폰은 예산 안에서 플래그십을 먼저 추천', '노트북과 태블릿은 더 좋은 제품과 더 싼 제품 중 어느 쪽을 먼저 볼지 물어봐요', '시작할 때 기기가 더 천천히 옮겨 가요', '노트북 그림의 하판 두께를 자연스럽게'] },
    { v: '0.3.3', d: '2026-12-30', items: ['시작할 때와 결과가 나올 때 크게 확대되던 효과를 차분하게'] },
    { v: '0.3.2', d: '2026-12-30', items: ['표를 옆으로 밀어 볼 수 있다는 안내', '영어 이름 복사 버튼', '네이버에서 찾아보기 버튼'] },
    { v: '0.3.1', d: '2026-12-30', items: ['결과 그림 색을 제품마다 다르게, 화면 무늬로 제조사 구분', '화면 문구와 띄어쓰기 다듬기'] },
    { v: '0.3.0', d: '2026-12-30', items: ['비교표와 전문 사양에 쉬운 설명 켜기 버튼'] },
    { v: '0.2.0', d: '2026-12-30', items: ['맞는 제품이 없어지는 답을 고르면 바로 알림', '맞는 제품이 없을 때 필요한 최소 예산 안내', '사기 전 확인표와 제품 이름 복사', '추천 결과를 글로 복사', '결과 화면 목차', '결과 그림 색 조정'] },
    { v: '0.1.1', d: '2026-12-30', items: ['결과 그림이 제조사와 용도에 맞게 바뀌어요', '맥북, 게이밍, 울트라북, 사무용 노트북 그림', '아이폰, 갤럭시, 안드로이드폰, 태블릿 그림', '아쉬운 점을 두세 개로 늘림', 'PC에서 답 바꾸기 창 접고 펴기'] },
    { v: '0.1.0', d: '2026-12-30', items: ['첫 공개', '15개 질문으로 노트북, 태블릿, 스마트폰 추천', '비교표, 전문 사양, 답 하나만 바꾸기', '리퍼와 미개봉 제품 안내'] }
  ];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  function open(back) {
    if (document.querySelector('.egg')) return;
    const box = el('dialog', 'egg'), inner = el('div', 'egg-in'), img = el('img'), close = el('button', 'btn', '닫기'), more = el('button', 'btn main', '패치노트'), row = el('div', 'row');
    box.setAttribute('aria-label', 'Made by "Bypass"');
    img.src = 'img/og.jpg'; img.alt = '기기를 고르는 도도새'; img.width = 1200; img.height = 675;
    more.onclick = () => {
      const list = el('div', 'egg-notes'); list.tabIndex = 0;
      for (const n of NOTES) { const ul = el('ul'); n.items.forEach(t => ul.append(el('li', '', t))); list.append(el('h3', '', 'v' + n.v + ' · ' + n.d), ul); }
      box.setAttribute('aria-label', '패치노트');
      const foot = el('div', 'row'); foot.append(close); inner.replaceChildren(el('h2', '', '패치노트'), list, foot); close.focus();
    };
    close.onclick = () => box.close();
    row.append(more, close); inner.append(img, el('p', 'egg-by', 'Made by "Bypass"'), el('p', '', 'v' + NOTES[0].v), row); box.append(inner);
    box.addEventListener('click', e => { if (e.target === box) box.close(); });
    box.addEventListener('close', () => { box.remove(); back.focus(); });
    document.body.append(box); box.showModal(); more.focus();
  }
  let n = 0, timer = 0;
  document.querySelectorAll('.ver').forEach((b, i) => {
    b.textContent = 'v' + NOTES[0].v + (i ? ' · TEAM BYPASS' : ''); b.setAttribute('aria-label', '버전 ' + NOTES[0].v);
    b.addEventListener('click', () => { clearTimeout(timer); timer = setTimeout(() => { n = 0; }, 1500); if (++n >= 5) { n = 0; open(b); } });
  });
})();
