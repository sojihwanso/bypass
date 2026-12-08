/* 선종 테스트 문항 (v2.0.0): 배와 관계없는 일상 질문 60개, 한 판에 묶음마다 3개씩 18문항.
   선택지는 성향 점수(tr)만 가진다. 성향마다 선종 배점(w)과 근거(ev, 선사록 types.js 장단점 번호: p=장점, c=단점)를 한 번만 적고,
   compileQuiz()가 선택지마다 w[선종] = Σ tr[성향] × 성향 배점, ev[선종] = 점수를 준 성향들의 근거를 붙인다.
   문항 배열 순서가 결과 링크 번호다. 순서를 바꾸지 말고, 문항을 더할 때는 맨 뒤에 붙인다.
   옛 결과 링크(24·36글자)는 quiz-data-v1.js로 읽는다. */
window.SHIP_GROUPS = ['쉬는 날', '하루 리듬', '일하는 방식', '배움과 도전', '사람과 관계', '돈과 앞날'];
window.SHIP_TRAITS = {
 explore: {name: '새로운 곳', ships: {container: {w: 2, ev: 'p2'}, pctc: {w: 2, ev: 'p1'}, bulk: {w: 2, ev: 'p0'}, heavy: {w: 2, ev: 'p2'}}},
 alone: {name: '혼자만의 시간', ships: {lng: {w: 1, ev: 'c1'}, lpg: {w: 1, ev: 'c2'}, crude: {w: 2, ev: 'c2'}}},
 plan: {name: '계획대로', ships: {lng: {w: 1, ev: 'p6'}, crude: {w: 2, ev: 'p4'}, container: {w: 2, ev: 'p0'}, bulk: {w: 1, ev: 'p2'}}},
 home: {name: '집 가까이', ships: {lpg: {w: 1, ev: 'p4'}, product: {w: 2, ev: 'p1'}, cement: {w: 2, ev: 'p0'}}},
 study: {name: '파고드는 공부', ships: {lng: {w: 2, ev: 'c0'}, lpg: {w: 2, ev: 'c0'}, crude: {w: 1, ev: 'c1'}, product: {w: 2, ev: 'p0'}, heavy: {w: 1, ev: 'p2'}}},
 busy: {name: '바쁜 하루', ships: {container: {w: 2, ev: 'c1'}, pctc: {w: 1, ev: 'c1'}, product: {w: 2, ev: 'c2'}, cement: {w: 2, ev: 'c1'}}},
 flex: {name: '즉흥 적응', ships: {crude: {w: 1, ev: 'c3'}, pctc: {w: 1, ev: 'c4'}, bulk: {w: 2, ev: 'c0'}, heavy: {w: 2, ev: 'c1'}}},
 hands: {name: '몸으로 하는 일', ships: {pctc: {w: 1, ev: 'c1'}, bulk: {w: 2, ev: 'p3'}, product: {w: 2, ev: 'c0'}}},
 rare: {name: '남다른 길', ships: {lng: {w: 1, ev: 'p3'}, lpg: {w: 2, ev: 'p0'}, heavy: {w: 2, ev: 'p0'}}},
 steady: {name: '안정 우선', ships: {pctc: {w: 2, ev: 'p3'}, bulk: {w: 1, ev: 'p2'}, cement: {w: 2, ev: 'p1'}}},
 easy: {name: '여유', ships: {container: {w: 1, ev: 'p4'}, pctc: {w: 1, ev: 'p2'}, heavy: {w: 2, ev: 'p6'}}},
 team: {name: '가까운 사람들', ships: {cement: {w: 2, ev: 'p5'}}},
 money: {name: '확실한 보상', ships: {lng: {w: 1, ev: 'p1'}, crude: {w: 2, ev: 'p0'}}},
 new: {name: '새것 좋아함', ships: {lng: {w: 2, ev: 'p2'}, lpg: {w: 2, ev: 'p1'}, container: {w: 1, ev: 'p1'}, cement: {w: 1, ev: 'p4'}}}
};
window.SHIP_QUIZ = [];
/* 선택지 점수 계산. 시험에서 따로 부를 수 있게 목록을 받는다 */
function compileQuiz(list = window.SHIP_QUIZ){
  const T = window.SHIP_TRAITS;
  list.forEach(qq => qq.o.forEach(o => {
    o.w = {}; o.ev = {};
    Object.entries(o.tr).forEach(([k, v]) => Object.entries(T[k].ships).forEach(([id, s]) => {
      o.w[id] = (o.w[id] || 0) + v * s.w;
      const e = o.ev[id] || (o.ev[id] = []);
      [].concat(s.ev).forEach(x => { if (!e.includes(x)) e.push(x); });
    }));
  }));
  return list;
}
window.compileQuiz = compileQuiz;
compileQuiz();
