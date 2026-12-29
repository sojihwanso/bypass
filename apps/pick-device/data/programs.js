// 되는 곳: yes 됨 / part 일부만 / no 안 됨 / check 확인 필요
// 성능 단계 1 가벼움 ~ 4 아주 무거움. c = 처리·메모리, g = 그래픽
// 2026-12-29 조사값. 근거 주소와 문장은 docs/research/programs.json. 공식 자료를 못 찾은 것은 check로 둔다.
// arm은 스냅드래곤 노트북 기준이다. 성능 단계는 공개 사양을 보고 우리가 매긴 것이다.
(function (root) {
  const groups = [
    { id: 'class', name: '강의·과제', base: [1, 1] },
    { id: 'code', name: '코딩', base: [2, 1] },
    { id: 'stat', name: '통계·데이터', base: [2, 1] },
    { id: 'photo', name: '사진·디자인', base: [2, 2] },
    { id: 'video', name: '영상·음악', base: [3, 2] },
    { id: 'cad', name: '설계·3D', base: [3, 3] },
    { id: 'gamedev', name: '게임 만들기', base: [3, 3] },
    { id: 'online', name: '온라인 게임', base: [2, 2], game: true },
    { id: 'steam', name: '패키지(스팀) 게임', base: [2, 3], game: true }
  ];
  const rows = [
    // id, 이름, 묶음, 윈도우, ARM 윈도우, 맥, 최소[c,g], 권장[c,g], 대신 쓸 것
    ['hwp', '한글', 'class', 'yes', 'check', 'yes', [1, 1], [1, 1]],
    ['word', '워드', 'class', 'yes', 'yes', 'yes', [1, 1], [1, 1]],
    ['excel', '엑셀', 'class', 'yes', 'yes', 'part', [1, 1], [2, 1]],
    ['ppt', '파워포인트', 'class', 'yes', 'yes', 'yes', [1, 1], [1, 1]],
    ['zoom', '화상 강의', 'class', 'yes', 'yes', 'yes', [1, 1], [1, 1]],
    ['pdf', 'PDF 필기', 'class', 'yes', 'yes', 'yes', [1, 1], [1, 1]],
    ['gov', '학교·관공서 보안 프로그램', 'class', 'yes', 'check', 'check', [1, 1], [1, 1], '학교 PC실'],
    ['vscode', 'VS Code', 'code', 'yes', 'yes', 'yes', [1, 1], [2, 1]],
    ['python', '파이썬', 'code', 'yes', 'yes', 'yes', [1, 1], [2, 1]],
    ['intellij', 'IntelliJ', 'code', 'yes', 'yes', 'yes', [2, 1], [3, 1]],
    ['android', '안드로이드 스튜디오', 'code', 'yes', 'no', 'yes', [2, 1], [3, 1]],
    ['xcode', 'Xcode', 'code', 'no', 'no', 'yes', [2, 1], [3, 1], '학교 맥 실습실'],
    ['docker', '도커', 'code', 'yes', 'part', 'yes', [2, 1], [3, 1]],
    ['r', 'R', 'stat', 'yes', 'part', 'yes', [1, 1], [2, 1]],
    ['spss', 'SPSS', 'stat', 'yes', 'check', 'yes', [1, 1], [2, 1]],
    ['sas', 'SAS', 'stat', 'yes', 'check', 'no', [2, 1], [2, 1], '웹에서 쓰는 SAS'],
    ['matlab', 'MATLAB', 'stat', 'yes', 'part', 'yes', [2, 1], [3, 1]],
    ['ml', 'AI 모델 학습', 'stat', 'yes', 'check', 'part', [3, 3], [4, 4], '웹 실습 서비스'],
    ['ps', '포토샵', 'photo', 'yes', 'yes', 'yes', [2, 1], [2, 2]],
    ['ai', '일러스트레이터', 'photo', 'yes', 'check', 'yes', [2, 1], [2, 2]],
    ['id', '인디자인', 'photo', 'yes', 'yes', 'yes', [2, 1], [2, 1]],
    ['figma', '피그마', 'photo', 'yes', 'yes', 'yes', [1, 1], [2, 1]],
    ['lr', '라이트룸', 'photo', 'yes', 'yes', 'yes', [2, 1], [3, 2]],
    ['clip', '클립 스튜디오', 'photo', 'yes', 'part', 'yes', [2, 1], [2, 2]],
    ['pr', '프리미어 프로', 'video', 'yes', 'yes', 'yes', [2, 2], [3, 3]],
    ['ae', '애프터 이펙트', 'video', 'yes', 'yes', 'yes', [3, 2], [4, 3]],
    ['davinci', '다빈치 리졸브', 'video', 'yes', 'yes', 'yes', [3, 2], [3, 3]],
    ['fcp', '파이널 컷', 'video', 'no', 'no', 'yes', [2, 2], [3, 2], '다빈치 리졸브'],
    ['logic', '로직 프로', 'video', 'no', 'no', 'yes', [2, 1], [3, 1], '다른 작곡 프로그램'],
    ['acad', '오토캐드', 'cad', 'yes', 'no', 'part', [2, 2], [3, 2], '맥용 오토캐드'],
    ['revit', '레빗', 'cad', 'yes', 'check', 'no', [3, 2], [3, 3], '학교 실습실'],
    ['sketchup', '스케치업', 'cad', 'yes', 'check', 'yes', [2, 2], [3, 2]],
    ['rhino', '라이노', 'cad', 'yes', 'check', 'yes', [2, 2], [3, 3]],
    ['sw', '솔리드웍스', 'cad', 'yes', 'check', 'no', [3, 2], [3, 3], '학교 실습실'],
    ['catia', '카티아', 'cad', 'yes', 'check', 'no', [3, 2], [4, 3], '학교 실습실'],
    ['blender', '블렌더', 'cad', 'yes', 'yes', 'yes', [2, 2], [3, 3]],
    ['unity', '유니티', 'gamedev', 'yes', 'yes', 'yes', [2, 2], [3, 3]],
    ['unreal', '언리얼 엔진', 'gamedev', 'yes', 'no', 'part', [3, 3], [4, 4], '유니티'],
    // 온라인 게임: 더로그 2026년 12월 4주차 PC방 순위 1~15위 순서
    ['lol', '리그 오브 레전드', 'online', 'yes', 'no', 'yes', [1, 1], [2, 2]],
    ['fc', 'FC 온라인', 'online', 'yes', 'check', 'no', [2, 2], [2, 2], 'PC방'],
    ['pubg', '배틀그라운드', 'online', 'yes', 'no', 'no', [2, 3], [3, 3], 'PC방'],
    ['val', '발로란트', 'online', 'yes', 'no', 'no', [1, 1], [2, 2], 'PC방'],
    ['maple', '메이플스토리', 'online', 'yes', 'check', 'part', [1, 1], [2, 2], 'PC방'],
    ['ow', '오버워치', 'online', 'yes', 'check', 'no', [2, 2], [2, 3], 'PC방'],
    ['lineage', '리니지 클래식', 'online', 'yes', 'no', 'no', [1, 1], [2, 1], 'PC방'],
    ['sa', '서든어택', 'online', 'yes', 'check', 'no', [1, 1], [2, 2], 'PC방'],
    ['roblox', '로블록스', 'online', 'yes', 'check', 'yes', [1, 1], [2, 1]],
    ['tft', '전략적 팀 전투', 'online', 'yes', 'no', 'yes', [1, 1], [2, 2]],
    ['loa', '로스트아크', 'online', 'yes', 'check', 'no', [2, 2], [3, 3], 'PC방'],
    ['sc', '스타크래프트 리마스터', 'online', 'yes', 'check', 'yes', [1, 1], [1, 1], 'PC방'],
    ['wow', '월드 오브 워크래프트', 'online', 'yes', 'yes', 'yes', [2, 2], [3, 3]],
    ['maplew', '메이플스토리 월드', 'online', 'yes', 'check', 'check', [1, 1], [2, 2], 'PC방'],
    ['poe2', '패스 오브 엑자일2', 'online', 'yes', 'check', 'yes', [2, 2], [3, 3], 'PC방'],
    ['steamlow', '저사양 게임 (2D·인디)', 'steam', 'yes', 'part', 'part', [1, 1], [2, 1]],
    ['steammid', '중사양 게임', 'steam', 'yes', 'part', 'part', [2, 2], [3, 3], '맥도 되는 게임 고르기'],
    ['steamhigh', '고사양 게임 (AAA급)', 'steam', 'yes', 'part', 'part', [3, 3], [4, 4], '콘솔 게임기']
  ];
  const programs = rows.map(r => ({
    id: r[0], name: r[1], group: r[2], win: r[3], arm: r[4], mac: r[5],
    min: r[6], rec: r[7], swap: r[8] || ''
  }));
  root.GF = Object.assign(root.GF || {}, { groups, programs });
  if (typeof module !== 'undefined') module.exports = root.GF;
})(typeof window !== 'undefined' ? window : globalThis);
