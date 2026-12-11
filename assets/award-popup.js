/* 입상 축하 팝업 (2026학년도 바이브코딩 경진대회 우수상 2명)
   - 메인(/)과 커뮤니티(/community/)가 함께 쓴다: <script src="/assets/award-popup.js" defer></script>
   - PC(마우스, 폭 1024px 이상)에서만, 노출 기간 2026-12-12 ~ 12-25 (12-26 00:00 KST에 끝) 연다.
   - '하루 동안 보지 않기'는 24시간 숨김 (두 페이지가 같은 값을 쓴다).
   - 메인은 부팅 화면(3.5초) 뒤에, 다른 대화상자가 열려 있으면 띄우지 않는다.
   - 페이지 디자인(밝게·어둡게 모드 포함)과 상관없이 같은 모양이 되도록 스타일을 #award-dialog 안에 모두 담았다. */
(function () {
  var KEY = 'bypass-award-2026-hide-until';
  var END = Date.parse('2026-12-26T00:00:00+09:00');
  if (Date.now() >= END) return;
  if (!window.matchMedia || !matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches) return;
  try { if (Date.now() < Number(localStorage.getItem(KEY) || 0)) return; } catch (e) { /* 저장소를 못 쓰면 매번 연다 */ }
  if (typeof HTMLDialogElement !== 'function') return;

  if (!document.querySelector('link[href*="Black+Han+Sans"][href*="Gaegu"]')) {
    var font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Gaegu:wght@700&family=Noto+Sans+KR:wght@400;700;900&display=swap';
    document.head.appendChild(font);
  }

  var css = [
    '#award-dialog{color-scheme:light;box-sizing:border-box;width:min(480px,calc(100% - 24px));max-height:calc(100dvh - 40px);margin:auto;padding:0;overflow:hidden auto;border:2px solid #16120F;border-radius:22px;background:#FFFDF8;color:#16120F;box-shadow:8px 8px 0 #16120F;font-family:"Noto Sans KR",system-ui,sans-serif;font-size:15px;line-height:1.5;letter-spacing:0;text-align:left}',
    '#award-dialog::backdrop{background:rgba(22,18,15,.55);backdrop-filter:blur(3px)}',
    '#award-dialog[open]{animation:awardIn .35s cubic-bezier(.3,1.5,.5,1)}',
    '@keyframes awardIn{from{opacity:0;transform:translateY(30px) scale(.96)}}',
    '@media (prefers-reduced-motion:reduce){#award-dialog[open]{animation:none}}',
    '#award-dialog *{box-sizing:border-box}',
    '#award-dialog .award-art{display:block;width:100%;height:auto;aspect-ratio:2/1;object-fit:cover;border-bottom:2px solid #16120F;background:#FFFDF8}',
    '#award-dialog .award-body{padding:18px 24px 20px;text-align:center}',
    '#award-dialog .award-tag{display:inline-block;padding:3px 10px;border:2px solid #16120F;border-radius:999px;background:#FFD43B;font-size:12px;font-weight:900;transform:rotate(-2deg)}',
    '#award-dialog h2{margin:10px 0 4px;color:#16120F;font:400 28px/1.2 "Black Han Sans","Noto Sans KR",sans-serif;letter-spacing:-.01em}',
    '#award-dialog h2 em{font-style:normal;background:#FF5A1F;padding:0 6px;border-radius:4px}',
    '#award-dialog .award-sub{margin:0 0 14px;font-size:13.5px;color:#4A413B;line-height:1.55}',
    '#award-dialog .award-sub span{white-space:nowrap}',
    '#award-dialog .award-winners{margin:0;padding:0;list-style:none;display:grid;gap:8px;text-align:left}',
    '#award-dialog .award-winners li{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;margin:0;padding:9px 12px;border:2px solid #16120F;border-radius:12px;background:#FFFFFF;box-shadow:3px 3px 0 #16120F}',
    '#award-dialog .medal{flex:none;padding:2px 8px;border-radius:999px;background:#16120F;color:#FFD43B;font-size:12px;font-weight:900}',
    '#award-dialog .award-winners b{flex:none;font-size:16px;font-weight:900;color:#16120F}',
    '#award-dialog .prize{flex:none;margin-left:auto;padding:2px 8px;border:2px solid #16120F;border-radius:999px;background:#FFD43B;color:#16120F;font-size:12px;font-weight:900}',
    '#award-dialog .work{order:1;flex-basis:100%;font-size:13.5px;color:#4A413B}',
    '#award-dialog .award-hand{margin:14px 0 0;text-align:left;font:700 19px "Gaegu",cursive;color:#D9530F;transform:rotate(-1.5deg)}',
    '#award-dialog .award-foot{display:flex;border-top:2px solid #16120F}',
    '#award-dialog .award-foot button{flex:1;height:48px;margin:0;border:0;border-radius:0;background:#FFFDF8;font:inherit;font-size:14px;font-weight:700;color:#4A413B;text-align:left;padding:0 20px;cursor:pointer}',
    '#award-dialog .award-foot button:hover{background:#FFE3D6}',
    '#award-dialog .award-foot button:focus-visible{outline:3px solid #FFD43B;outline-offset:-3px}',
    '#award-dialog .award-foot .award-close{flex:0 0 120px;border-left:2px solid #16120F;background:#16120F;color:#FFFDF8;font-weight:900;text-align:center}',
    '#award-dialog .award-foot .award-close:hover{background:#FF5A1F;color:#16120F}'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var dlg = document.createElement('dialog');
  dlg.id = 'award-dialog';
  dlg.setAttribute('aria-labelledby', 'award-title');
  dlg.innerHTML =
    '<img class="award-art" src="/assets/award-2026-vibecoding.webp" width="1000" height="500" alt="책상 위 케이크의 촛불을 부는 BYPASS 도도새 마스코트와 트로피 두 개">' +
    '<div class="award-body">' +
      '<span class="award-tag">축하해요!</span>' +
      '<h2 id="award-title">BYPASS 크루 2명<br><em>우수상</em> 수상!</h2>' +
      '<p class="award-sub"><span>2026학년도 바이브코딩 경진대회</span><br><span>국립목포해양대학교 GPS교육혁신본부 주최</span></p>' +
      '<ul class="award-winners">' +
        '<li><span class="medal">우수상</span><b>양*성</b><span class="work">목포 탈출 - 목포항 3D 시뮬레이터</span><span class="prize">상금 20만 원</span></li>' +
        '<li><span class="medal">우수상</span><b>박*언</b><span class="work">PCTC 실습항해사 입문과정</span><span class="prize">상금 20만 원</span></li>' +
      '</ul>' +
      '<p class="award-hand">코딩을 하나도 모르고 시작했던 크루가 상까지! ↗</p>' +
    '</div>' +
    '<div class="award-foot">' +
      '<button type="button" data-award-hide>하루 동안 보지 않기</button>' +
      '<button type="button" class="award-close" data-award-close>닫기</button>' +
    '</div>';
  document.body.appendChild(dlg);

  function close() { dlg.close(); }
  dlg.querySelector('[data-award-close]').addEventListener('click', close);
  dlg.querySelector('[data-award-hide]').addEventListener('click', function () {
    try { localStorage.setItem(KEY, String(Date.now() + 864e5)); } catch (e) {}
    close();
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });

  /* 메인 소개 페이지는 부팅 화면이 끝난 뒤, 그 밖(커뮤니티·부팅 생략)은 곧바로 */
  var root = document.documentElement;
  var hasBoot = !!document.querySelector('.boot') && !root.classList.contains('noboot');
  setTimeout(function () {
    if (document.querySelector('dialog[open]')) return; /* 제보·합류 창 등이 열려 있으면 띄우지 않는다 */
    dlg.showModal();
  }, hasBoot ? 3800 : 800);
})();
