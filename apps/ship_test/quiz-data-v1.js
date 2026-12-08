/* 옛 결과 링크 해석 전용(v2.0.0부터). 고치지 않는다. 장면 번호가 옛 링크 번호다.
   선종 테스트 문항 (v1.3.0)
   축 18개(묶음마다 3개), 장면 50개. 옛 결과 링크가 깨지지 않도록 장면 번호(축 순서대로 이어 붙인 번호)는 앞의 40개를 그대로 두고,
   v1.3.0에서 늘린 장면은 career 끝(40번)과 맨 뒤 새 축 3개(41~49번)에 붙였다. g는 결과 육각형 묶음 번호(0 생활·상륙, 1 일정·휴가, 2 급여·고용, 3 배움, 4 일의 강도, 5 경력).
   w는 선종별 점수, ev는 그 답의 근거가 되는 선사록 장단점 번호(p=장점, c=단점). 새 사실을 지어내지 않는다.
   선택지에는 선종 이름, 그 선종만의 장비 이름, 회사 이름을 쓰지 않는다. 풀이(h)는 용어 뜻만 설명한다. */
window.SHIP_GROUPS_V1 = ['생활·상륙', '일정·휴가', '급여·고용', '배움', '일의 강도', '경력'];
window.SHIP_QUIZ_V1 = [
 {k:'land', g:0, name:'상륙과 정박', qs:[
  {q:'6주 만에 항구에 들어왔다. 머무는 동안 가장 바라는 것은?', h:'정박은 배가 항구에 머무는 것, 상륙은 선원이 배에서 내려 육지에 나가는 것이다.', o:[
   {t:'사흘쯤 머물면서 시내 구경도 하는 것', w:{bulk:2,heavy:1}, ev:{bulk:'p0',heavy:'p4'}},
   {t:'짧게 머물고 곧바로 다음 나라 항구로 가는 것', w:{container:2,pctc:2}, ev:{container:'p2',pctc:'p1'}},
   {t:'못 나가도 괜찮다. 배에서 푹 쉬는 것', w:{lng:2,crude:2,lpg:1}, ev:{lng:'c1',crude:'c2',lpg:'c2'}},
   {t:'항구가 집과 가까워 잠깐 집에 다녀오는 것', w:{cement:2,product:1,lpg:1}, ev:{cement:'p0',product:'p1',lpg:'p4'}}]},
  {q:'실습이 끝나고 동기들과 사진을 모은다. 내 휴대폰에 가장 많았으면 하는 사진은?', o:[
   {t:'낯선 항구 도시의 골목과 시장', w:{bulk:2,heavy:1}, ev:{bulk:'p0',heavy:'p4'}},
   {t:'매주 바뀌는 여러 나라 항구 야경', w:{container:2,pctc:2}, ev:{container:'p2',pctc:'p1'}},
   {t:'몇 주 동안 대양 한가운데서 본 노을', w:{crude:2,lpg:1,lng:1}, ev:{crude:'c2',lpg:'p2',lng:'c1'}},
   {t:'한국 항구에 들어온 날 가족과 찍은 사진', w:{cement:2,product:1,lpg:1}, ev:{cement:'p0',product:'p1',lpg:'p4'}}]},
  {q:'하역하는 동안 어떻게 보내고 싶은가?', h:'하역은 배에 실은 화물을 내리거나 싣는 작업이다.', o:[
   {t:'하역이 며칠 걸리니 틈틈이 시내 구경', w:{bulk:2}, ev:{bulk:'p0'}},
   {t:'반나절 만에 끝내고 바로 다음 항구로', w:{container:2,pctc:2}, ev:{container:'c0',pctc:'c0'}},
   {t:'시내와 먼 부두라도 괜찮다. 배에서 푹 쉬기', w:{crude:2,lpg:2,lng:1}, ev:{crude:'c2',lpg:'c2',lng:'c1'}},
   {t:'작업이 오래 걸려 한 지역에 길게 머물기', w:{heavy:2}, ev:{heavy:'p4'}}]}]},
 {k:'sched', g:1, name:'일정과 휴가', qs:[
  {q:'휴가 날짜는 어떻게 정해지는 게 편한가?', h:'교대는 타고 있던 선원이 내리고 다음 선원이 타서 일을 넘겨받는 것이다.', o:[
   {t:'몇 달 전에 확정돼야 마음이 놓인다', w:{container:2,lng:2}, ev:{container:'p0',lng:'p6'}},
   {t:'대략만 정해져 있으면 된다. 며칠 밀려도 괜찮다', w:{crude:2,pctc:1,product:1}, ev:{crude:'c5',pctc:'c4'}},
   {t:'늦게 정해져도 괜찮다. 그때그때 정해지는 게 오히려 재밌다', w:{bulk:2,heavy:2}, ev:{bulk:'c0',heavy:'c1'}},
   {t:'날짜보다 한국 근처 바다에 있는 게 중요하다. 길게 타도 괜찮다', w:{cement:2}, ev:{cement:'c2'}}]},
  {q:'"교대가 2주 밀린다"는 연락을 받았다. 내 생각은?', o:[
   {t:'이런 일이 드문 배로 가고 싶다', w:{container:2,lng:2}, ev:{container:'p5',lng:'p6'}},
   {t:'부두 일정이 바뀌면 그럴 수 있다. 감수한다', w:{crude:2,pctc:1,product:1}, ev:{crude:'c5',pctc:'c4'}},
   {t:'원래 일정이 유동적인 배라면 괜찮다', w:{bulk:2,heavy:2}, ev:{bulk:'c0',heavy:'c1'}},
   {t:'차라리 처음부터 길게 타고 휴가를 몰아서 받는 편이 낫다', w:{cement:2}, ev:{cement:'c2'}}]},
  {q:'달력에 승선 일정을 적어 본다. 어떤 달력이 마음 편한가?', o:[
   {t:'내리는 날짜에 몇 달 전부터 동그라미가 쳐져 있다', w:{container:2,lng:2}, ev:{container:'p0',lng:'p6'}},
   {t:'"이쯤"이라고만 적혀 있다. 조금 밀려도 괜찮다', w:{crude:2,pctc:1}, ev:{crude:'c5',pctc:'c4'}},
   {t:'다음 항구 칸이 아직 비어 있다. 그게 오히려 재밌다', w:{bulk:2,heavy:2}, ev:{bulk:'c0',heavy:'c1'}},
   {t:'열 달 가까이 이어서 타고, 두 달을 통째로 쉰다', w:{cement:2}, ev:{cement:'c2'}}]}]},
 {k:'home', g:0, name:'집과의 거리', qs:[
  {q:'어느 바다에서 일하고 싶은가?', h:'연안은 나라 안 바닷가, 근해는 가까운 이웃 나라 사이 바다, 원양은 대양을 건너는 먼바다다.', o:[
   {t:'한국 연안. 집에서 몇 시간 거리', w:{cement:2}, ev:{cement:['p0','c5']}},
   {t:'한중일 근해. 한국에 자주 들어오는 배', w:{product:2,lpg:2,container:1}, ev:{product:'p1',lpg:'p4',container:'c1'}},
   {t:'대양 횡단. 몇 주씩 항해한다', w:{crude:2,lng:1,lpg:1,bulk:1}, ev:{lpg:'p2'}},
   {t:'세계 어디든, 일 따라 간다', w:{heavy:2,pctc:1,bulk:1}, ev:{heavy:'p2',pctc:'p1'}}]},
  {q:'가족이 "한 달에 한 번은 얼굴 볼 수 있니?"라고 묻는다. 내 대답은?', o:[
   {t:'매달은 어려워도 한국 바다에 있으니 휴가 땐 금방 갈게', w:{cement:2}, ev:{cement:['p0','c2']}},
   {t:'한국에 자주 들어오는 배로 갈게', w:{product:2,lpg:2}, ev:{product:'p1',lpg:'p4'}},
   {t:'몇 달 기다려 줘. 대신 휴가 날짜는 미리 알려 줄게', w:{lng:2,crude:1,container:2}, ev:{lng:'p6',container:'p0'}},
   {t:'일 따라 한 지역에 오래 있을 수도 있어. 그래도 가 볼래', w:{heavy:2,bulk:1}, ev:{heavy:['p4','c1'],bulk:'c0'}}]},
  {q:'휴가 첫날, 집까지 가는 길은?', o:[
   {t:'배에서 내려 버스 한 번이면 집이다', w:{cement:2}, ev:{cement:'p0'}},
   {t:'한국 항구에 들어온 날 바로 내려서 간다', w:{product:2,lpg:2}, ev:{product:'p1',lpg:'p4'}},
   {t:'먼 나라 항구에서 비행기를 갈아타며 하루 넘게 간다', w:{crude:1,bulk:1,pctc:1,heavy:1}, ev:{}},
   {t:'먼 곳에서 내려도 괜찮다. 날짜만 미리 알면 비행기 표를 끊어 둔다', w:{lng:2,container:2}, ev:{lng:'p6',container:'p5'}}]}]},
 {k:'pay', g:2, name:'급여와 맞바꿀 것', qs:[
  {q:'선배들이 네 가지 배를 한 줄로 요약해 줬다. 가장 끌리는 배는?', o:[
   {t:'급여가 가장 높은 편. 대신 화물 작업 때 며칠은 잠을 거의 못 잔다', w:{crude:2}, ev:{crude:['p0','c0']}},
   {t:'급여·복지 상위권. 대신 공부와 검사가 많다', w:{lng:2,lpg:1}, ev:{lng:['p1','c0'],lpg:'c0'}},
   {t:'급여는 적은 편. 대신 상륙이 많고 배우기 쉽다', w:{bulk:2,pctc:1}, ev:{bulk:['p0','c4'],pctc:'p2'}},
   {t:'급여는 낮은 편. 대신 집이 가깝다', w:{cement:2}, ev:{cement:['p0','c3']}}]},
  {q:'선배가 "첫 배는 ○○ 보고 고르라"고 했다. 나라면 ○○에 무엇을 넣을까?', o:[
   {t:'급여. 일단 많이 받는 배', w:{crude:2,lng:1}, ev:{crude:'p0',lng:'p1'}},
   {t:'선내 생활. 넓은 방과 쓸 만한 인터넷', w:{container:2,lng:1,crude:1}, ev:{container:'p1',lng:'p2',crude:'p5'}},
   {t:'배울 거리. 화물과 작업이 다양한 배', w:{product:2,heavy:2}, ev:{product:'p0',heavy:'p2'}},
   {t:'사람. 선원끼리 가까운 작은 배', w:{cement:2}, ev:{cement:'p5'}}]},
  {q:'첫 월급 명세서를 받았다. 가장 먼저 드는 생각은?', o:[
   {t:'기본급이 크다. 잠 못 자고 일한 날들이 보상받는 기분이다', w:{crude:2,lng:1}, ev:{crude:['p0','c0'],lng:'p1'}},
   {t:'선내 작업으로 붙은 수당이 쏠쏠하다', w:{bulk:2}, ev:{bulk:'p3'}},
   {t:'급여도 복지도 넉넉하다. 공부하고 검사 준비한 만큼 받은 느낌이다', w:{lng:2,lpg:1}, ev:{lng:['p1','c0'],lpg:'c0'}},
   {t:'금액은 적어도 집 가까이에서 번 돈이라 괜찮다', w:{cement:2}, ev:{cement:['p0','c3']}}]}]},
 {k:'study', g:3, name:'공부와 검사', qs:[
  {q:'선배가 "이 배는 검사가 잦고 공부할 게 많다"고 한다. 나는?', h:'검사는 화주(화물 주인)나 항만 당국이 배의 안전 상태와 서류를 점검하는 일이다.', o:[
   {t:'오히려 좋다. 기준이 엄격한 배에서 제대로 배우겠다', w:{crude:2,lng:2}, ev:{crude:'c1',lng:'c0'}},
   {t:'검사 준비보다 화물 지식을 깊게 파는 쪽이 끌린다', w:{product:2,lpg:2}, ev:{product:'p4',lpg:'c0'}},
   {t:'처음엔 구조가 단순한 배에서 기본기부터 익히고 싶다', w:{bulk:2,cement:1}, ev:{bulk:'p1'}},
   {t:'검사보다 매번 다른 특수 작업을 배우는 쪽이 끌린다', w:{heavy:2}, ev:{heavy:'p2'}}]},
  {q:'선배가 "지원하기 전에 미리 받아 두면 서류에서 유리한 교육이 있다"고 한다. 나는?', o:[
   {t:'기꺼이 듣는다. 이력서에 쓸 거다', w:{lng:2,lpg:1}, ev:{lng:'c4',lpg:'p3'}},
   {t:'그보다 화물 지식 교육이 더 끌린다', w:{product:2,crude:1}, ev:{product:'p4'}},
   {t:'추가 교육 없이 바로 탈 수 있는 배가 좋다', w:{bulk:2,cement:1,container:1}, ev:{bulk:'p1',cement:'p3'}},
   {t:'아무나 못 따는 더 희소한 자격이라면 듣겠다', w:{heavy:2}, ev:{heavy:['p0','c5']}}]},
  {q:'방학에 들을 교육을 하나만 고른다면?', o:[
   {t:'새 연료와 특수 화물을 다루는 고급 안전 교육', w:{lng:2,lpg:2}, ev:{lng:'c4',lpg:'p3'}},
   {t:'위험물과 화학물질 취급 교육', w:{product:2,container:1}, ev:{product:'c1',container:'c3'}},
   {t:'교육보다 일단 배를 타며 몸으로 배우겠다', w:{bulk:2,cement:1}, ev:{bulk:'p1',cement:'p2'}},
   {t:'배를 한 자리에 세워 두는 장비 교육', w:{heavy:2}, ev:{heavy:['p0','c5']}}]}]},
 {k:'work', g:4, name:'몸 쓰는 일', qs:[
  {q:'어떤 고생이 차라리 낫나?', h:'고박은 화물을 단단히 묶어 두는 일이다.', o:[
   {t:'화물창 바닥을 쓸고 닦느라 온몸이 먼지투성이', w:{bulk:2}, ev:{bulk:'c1'}},
   {t:'보호구를 입고 좁은 공간에 들어가 닦고 환기하는 일', w:{product:2,lpg:1}, ev:{product:'c0',lpg:'c1'}},
   {t:'화물 작업 2~3일 동안 거의 밤샘', w:{crude:2}, ev:{crude:'c0'}},
   {t:'실은 화물의 고박을 끝없이 점검', w:{pctc:2,container:1}, ev:{pctc:'c1',container:'c3'}}]},
  {q:'배마다 걱정거리가 하나씩 있다. 나라면 그나마 감당할 수 있는 것은?', o:[
   {t:'독성 화물을 다룰 때의 까다로운 안전 절차', w:{lpg:2,product:1}, ev:{lpg:'c1',product:'c1'}},
   {t:'실은 화물에서 불이 나면 끄기 어렵다는 것', w:{pctc:2}, ev:{pctc:'c2'}},
   {t:'먼 나라 정세 때문에 항로가 갑자기 바뀌는 것', w:{crude:2}, ev:{crude:'c3'}},
   {t:'날씨가 거칠면 작은 배가 크게 흔들리는 것', w:{cement:2,product:1}, ev:{cement:'c0',product:'c4'}}]},
  {q:'입항 전날 밤, 내가 맡고 싶은 일은?', h:'계류는 배를 부두에 줄로 묶는 일이다.', o:[
   {t:'다음 항구에서 실을 화물 계획과 서류 챙기기', w:{container:2,product:1}, ev:{container:'c3',product:'c3'}},
   {t:'화물칸을 비우고 씻어 다른 화물을 받을 준비', w:{product:2,lpg:1}, ev:{product:'c0',lpg:'c0'}},
   {t:'계류 준비를 또 한다. 이번 주만 세 번째', w:{cement:2,container:1}, ev:{cement:'c1',container:'c1'}},
   {t:'실은 화물이 단단히 묶였는지 한 번 더 돌아보기', w:{pctc:2,heavy:1}, ev:{pctc:'c1',heavy:'c2'}}]}]},
 {k:'life', g:0, name:'배 크기와 생활', qs:[
  {q:'승선할 배를 숙소처럼 고른다면?', o:[
   {t:'새로 지은 큰 배. 넓은 방과 쓸 만한 인터넷', w:{lng:2,container:2,crude:1}, ev:{lng:'p2',container:'p1',crude:'p5'}},
   {t:'작아도 선원끼리 가까운 배', w:{cement:2}, ev:{cement:'p5'}},
   {t:'방은 좁아도 여러 일을 해 보며 클 수 있는 배', w:{product:2,heavy:1}, ev:{product:'c5',heavy:'c2'}},
   {t:'좀 오래된 배도 상관없다. 일만 맞으면 된다', w:{bulk:2,cement:1}, ev:{bulk:'c2',cement:'c3'}}]},
  {q:'뱃멀미에 대해 솔직하게 말하면?', o:[
   {t:'약하다. 흔들림 적은 큰 배가 좋다', w:{lng:2,crude:2,container:1}, ev:{lng:'p5',crude:'p5'}},
   {t:'괜찮다. 작은 배도 문제없다', w:{cement:2,product:1}, ev:{cement:'c0',product:'c4'}},
   {t:'조금 있지만, 화물을 많이 배울 수 있다면 작은 배도 참겠다', w:{product:2}, ev:{product:['p0','c4']}},
   {t:'아직 모르겠다. 타 봐야 안다', w:{bulk:1,lpg:1,heavy:1,pctc:1}, ev:{}}]},
  {q:'배에서 쉬는 시간에 가장 하고 싶은 것은?', o:[
   {t:'빠른 인터넷으로 집에 영상통화', w:{container:2,lng:1}, ev:{container:'p1',lng:'p2'}},
   {t:'선원들과 둘러앉아 밥 먹고 이야기', w:{cement:2}, ev:{cement:'p5'}},
   {t:'넓은 방에서 혼자 푹 쉬기', w:{crude:2,lng:1}, ev:{crude:'p5',lng:'p2'}},
   {t:'다음에 실을 화물 공부를 조금 더', w:{product:2,lpg:1}, ev:{product:'p0',lpg:'p1'}}]}]},
 {k:'pace', g:1, name:'바쁨과 여유', qs:[
  {q:'어떤 항해 리듬이 나에게 가장 맞을 것 같은가?', o:[
   {t:'하루 걸러 입항. 바쁘게 감을 익힌다', w:{container:2,cement:2,product:1}, ev:{container:'c1',cement:'c1',product:'c2'}},
   {t:'몇 주 항해하고, 작업은 짧고 굵게', w:{crude:2,lng:2}, ev:{crude:'p4',lng:'c1'}},
   {t:'기항지는 많게, 하역은 빠르게', w:{pctc:2,container:1}, ev:{pctc:'c0'}},
   {t:'대기가 길고 여유로운 승선', w:{heavy:2,bulk:1}, ev:{heavy:'p6'}}]},
  {q:'일주일에 입출항(항구에 들어가고 나오기)을 몇 번쯤 하고 싶은가?', h:'입출항이 잦으면 계류·도선·당직 부담이 커지는 대신 배를 부리는 감각이 빨리 는다.', o:[
   {t:'서너 번. 손에 빨리 익게', w:{cement:2,container:2,pctc:1}, ev:{cement:'p2',container:'p2',pctc:'c0'}},
   {t:'한두 번이면 적당하다', w:{lpg:1,product:1,bulk:1}, ev:{}},
   {t:'몇 주에 한 번이면 충분하다', w:{crude:2,lng:1,bulk:1}, ev:{crude:'p4'}},
   {t:'그때그때 다르면 좋겠다', w:{heavy:2,bulk:1}, ev:{heavy:'c1',bulk:'c0'}}]},
  {q:'당직이 끝난 뒤의 하루를 고른다면?', h:'당직은 정해진 시간 동안 배의 항해나 기관을 지키는 근무다.', o:[
   {t:'내일 또 입항이라 짧게 자고 바로 준비', w:{container:2,cement:2}, ev:{container:'c1',cement:'c1'}},
   {t:'몇 주째 같은 바다. 규칙적으로 자고 일어난다', w:{crude:2,lpg:1,lng:1}, ev:{crude:'p4',lpg:'p2'}},
   {t:'다음 날은 또 다른 나라 항구다. 어디일지 기대하며 쉰다', w:{pctc:2}, ev:{pctc:'c0'}},
   {t:'대기가 길어 책 한 권을 다 읽었다', w:{heavy:2,bulk:1}, ev:{heavy:'p6'}}]}]},
 {k:'market', g:2, name:'고용과 시황', qs:[
  {q:'해운 경기는 오르내린다. 내 첫 배는 어느 쪽에 걸고 싶은가?', h:'시황은 운임과 물동량의 흐름이다.', o:[
   {t:'경기와 덜 상관없이 장기계약에 묶인 배', w:{lng:2,cement:1,bulk:1}, ev:{lng:'p0',cement:'p1',bulk:'p2'}},
   {t:'지금 회사들이 배를 늘리는 쪽. 경기가 꺾이면 배가 줄 수 있다는 건 감수한다', w:{crude:2,pctc:1}, ev:{crude:['p3','c4'],pctc:['p0','c5']}},
   {t:'실적은 크게 출렁여도 큰 선사로 가는 길이 넓은 쪽', w:{container:2}, ev:{container:['p3','c2']}},
   {t:'사람이 모자라 자리 구하기 쉬운 쪽', w:{cement:2}, ev:{cement:'p3'}}]},
  {q:'동기들이 회사를 고르는 기준을 이야기한다. 나는 어느 쪽?', o:[
   {t:'장기계약이 있어 오래 갈 회사인지 본다', w:{lng:2,cement:1}, ev:{lng:'p0',cement:'p1'}},
   {t:'요즘 배를 늘리고 있는 회사인지 본다', w:{crude:2,pctc:1,bulk:1}, ev:{crude:'p3',pctc:'p0',bulk:'p4'}},
   {t:'지금은 작아도 커질 신산업인지 본다', w:{heavy:2,lpg:1}, ev:{heavy:'p1',lpg:'p1'}},
   {t:'나중에 큰 선사로 옮겨 갈 경력이 되는지 본다', w:{container:2,product:1}, ev:{container:'p3',product:'p3'}}]},
  {q:'뉴스에 "운임 급락"이 떴다. 내 반응은?', h:'운임은 화물을 실어 나르고 받는 값이다.', o:[
   {t:'내 배는 장기계약이라 덜 흔들린다', w:{lng:2,bulk:1,cement:1}, ev:{lng:'p0',bulk:'p2',cement:'p1'}},
   {t:'회사가 배를 줄이진 않을까 신경 쓰인다', w:{crude:2,pctc:1}, ev:{crude:'c4',pctc:'c5'}},
   {t:'출렁이는 게 원래 이 바닥이다. 길게 본다', w:{container:2}, ev:{container:'c2'}},
   {t:'사람이 모자란 쪽이라 일자리 걱정은 없다', w:{cement:2}, ev:{cement:'p3'}}]}]},
 {k:'variety', g:3, name:'반복과 변화', qs:[
  {q:'승선 생활이 매번 비슷하게 반복된다면 나는?', o:[
   {t:'같은 구간을 반복하면서 감을 확실히 익히고 싶다', w:{cement:2,container:1}, ev:{cement:'p2',container:'c5'}},
   {t:'정해진 항로를 돌아도 괜찮다. 대신 일정이 예측되면 좋다', w:{container:2,crude:1}, ev:{container:'p0',crude:'p4'}},
   {t:'화물이 바뀔 때마다 새로 배우는 게 좋다', w:{product:2,bulk:1}, ev:{product:'p0',bulk:'c1'}},
   {t:'일감마다 전혀 다른 작업을 하고 싶다', w:{heavy:2}, ev:{heavy:'p2'}}]},
  {q:'1년 뒤 승선 기록을 돌아본다. 어떤 기록이면 가장 뿌듯할까?', o:[
   {t:'같은 항로를 수십 번. 입출항은 눈 감고도 한다', w:{cement:2,container:1}, ev:{cement:'p2',container:'c5'}},
   {t:'다뤄 본 화물 종류가 열 가지가 넘는다', w:{product:2,lpg:1}, ev:{product:'p0',lpg:'p1'}},
   {t:'다녀온 나라 항구 이름이 빼곡하다', w:{pctc:2,container:1}, ev:{pctc:'p1',container:'p2'}},
   {t:'이름도 낯선 특수한 배들을 타 봤다', w:{heavy:2}, ev:{heavy:'p3'}}]}]},
 {k:'company', g:2, name:'회사 규모와 역할', qs:[
  {q:'어떤 회사에서 일하고 싶은가?', o:[
   {t:'급여와 복지가 탄탄한 곳', w:{lng:2,crude:1}, ev:{lng:'p1',crude:'p0'}},
   {t:'작은 회사라도 한 사람이 여러 일을 맡아 빨리 크는 곳', w:{product:2}, ev:{product:['c5','c6']}},
   {t:'선원끼리 가족처럼 지내는 작은 회사', w:{cement:2}, ev:{cement:'p5'}},
   {t:'회사 수는 적어도 아무나 못 하는 희소한 분야의 회사', w:{heavy:2,lpg:1}, ev:{heavy:['p0','c0'],lpg:'c3'}}]},
  {q:'선사 설명회에서 가장 먼저 물어보고 싶은 것은?', o:[
   {t:'교대 주기와 휴가가 얼마나 일정한지', w:{container:2,lng:1}, ev:{container:'p5',lng:'p6'}},
   {t:'어떤 화물을 다뤄 볼 수 있는지', w:{product:2,lpg:1}, ev:{product:'p0',lpg:'p1'}},
   {t:'한국에 얼마나 자주 들어오는지', w:{lpg:2,product:1,cement:1}, ev:{lpg:'p4',product:'p1',cement:'p0'}},
   {t:'어느 나라 항구들을 다니는지', w:{pctc:2,bulk:1}, ev:{pctc:'p1',bulk:'p0'}}]}]},
 {k:'tech', g:3, name:'새 기술과 새 연료', qs:[
  {q:'배의 연료와 기술이 바뀌는 중이다. 이 변화를 어디서 겪고 싶은가?', h:'이중연료 추진선은 기름과 가스를 모두 연료로 쓸 수 있는 배다. 차세대 연료는 탄소를 덜 내려고 기름 대신 쓰려는 새 연료들이다.', o:[
   {t:'이중연료 엔진을 직접 다뤄 보고 싶다', w:{lng:2,lpg:1}, ev:{lng:'p4',lpg:'p3'}},
   {t:'차세대 연료로 꼽히는 물질을 화물로 먼저 다뤄 보고 싶다', w:{lpg:2,product:1}, ev:{lpg:'p1',product:'p0'}},
   {t:'바다 위에 새로 생기는 에너지 산업 현장에 가고 싶다', w:{heavy:2}, ev:{heavy:'p1'}},
   {t:'새 기술보다 구조가 단순한 배에서 기본기가 먼저다', w:{bulk:2,cement:1}, ev:{bulk:'p1',cement:'p2'}}]},
  {q:'"요즘 배는 새 기술이 많다"는 말에 가장 먼저 드는 생각은?', o:[
   {t:'새로 지은 배의 최신 설비를 직접 써 보고 싶다', w:{lng:2,container:1}, ev:{lng:'p2',container:'p1'}},
   {t:'새로 생기는 위험도 배워서 대비하면 된다', w:{pctc:2}, ev:{pctc:'c2'}},
   {t:'정부 지원으로 배를 새로 바꿔 가는 회사에 들어가고 싶다', w:{cement:2}, ev:{cement:'p4'}},
   {t:'설비가 좀 오래돼도 괜찮다. 손으로 익히는 게 낫다', w:{bulk:2}, ev:{bulk:'c2'}}]}]},
 {k:'weather', g:4, name:'날씨와 조선', qs:[
  {q:'태풍 예보가 떴다. 그나마 나은 상황은?', o:[
   {t:'큰 배라 덜 흔들린다. 대신 몇 주째 대양 위', w:{lng:2,crude:1}, ev:{lng:'p5',crude:'p5'}},
   {t:'바람이 거세도 일정을 맞추려 조심조심 입항한다', w:{pctc:2}, ev:{pctc:'c3'}},
   {t:'항구 앞에서 날씨가 풀릴 때까지 기다린다. 휴가가 밀릴 수도 있다', w:{cement:2}, ev:{cement:'c4'}},
   {t:'작은 배라 많이 흔들려도 그만큼 바다를 몸으로 배운다', w:{product:2,cement:1}, ev:{product:'c4',cement:'c0'}}]},
  {q:'선교에서 가장 해 보고 싶은 일은?', h:'선교는 배를 조종하는 곳이다. 접안은 배를 부두에 대는 일이다.', o:[
   {t:'강한 바람 속에서 큰 배를 부두에 대는 까다로운 접안 조종', w:{pctc:2}, ev:{pctc:'c3'}},
   {t:'같은 구간을 자주 오가며 입출항 감각을 빨리 익히기', w:{cement:2,container:1}, ev:{cement:'p2',container:'p2'}},
   {t:'바다 위 한 자리에 배를 세워 두는 일', w:{heavy:2}, ev:{heavy:'p0'}},
   {t:'입항은 드물게, 나머지는 몇 주씩 이어지는 대양 항해 당직', w:{crude:2,lpg:1}, ev:{crude:'p4',lpg:'p2'}}]}]},
 {k:'move', g:5, name:'첫 배와 다음 배', qs:[
  {q:'"첫 배가 다음 배를 정한다"는 말이 있다. 나는 어떻게 할까?', h:'경력 인정은 다른 회사나 다른 종류의 배로 옮길 때 이전 승선 경력을 쳐 주는 것이다.', o:[
   {t:'그래서 처음부터 들어가기 어려운 배를 노린다', w:{lng:2,heavy:1}, ev:{lng:'c3',heavy:'c5'}},
   {t:'작은 배에서 경력을 쌓고 더 큰 배로 옮긴다', w:{product:2,lpg:2}, ev:{product:'p3',lpg:'p0'}},
   {t:'무난한 배로 시작하고, 옮길 때 교육을 더 받으면 된다', w:{bulk:2}, ev:{bulk:['p1','c3']}},
   {t:'옮길 생각보다 한 곳에서 오래 일하고 싶다', w:{cement:2,lng:1}, ev:{cement:'p1',lng:'p0'}}]},
  {q:'선배가 배마다 앞으로의 걱정을 하나씩 알려 줬다. 그래도 가 보겠다 싶은 것은?', o:[
   {t:'경력 없이는 중간에 들어가기 어렵다. 첫 배를 놓치면 힘들다', w:{lng:2}, ev:{lng:'c3'}},
   {t:'지금은 좋아도 몇 년 뒤 시황이 꺾일 수 있다', w:{container:2,pctc:1}, ev:{container:'c4',pctc:'c5'}},
   {t:'일감이 끊기면 쉬는 기간이 생기고 계약직이 많다', w:{heavy:2}, ev:{heavy:'c4'}},
   {t:'먼바다 경력으로 이어지지 않아 나중에 옮기기 어렵다', w:{cement:2}, ev:{cement:'c5'}}]}]},
 {k:'career', g:5, name:'앞으로의 길', qs:[
  {q:'졸업 5년 뒤의 나는?', o:[
   {t:'아무나 못 들어가는 배의 사관. 희소한 경력으로 몸값을 올린다', w:{lng:2,lpg:2}, ev:{lng:'p3',lpg:'p0'}},
   {t:'이름 있는 국적 대형선사의 사관', w:{container:2,pctc:1}, ev:{container:'p3',pctc:'p0'}},
   {t:'바다 위 건설·에너지 현장으로 넓혀 간다', w:{heavy:2}, ev:{heavy:'p5'}},
   {t:'큰 배 경력으로 이직 시장에서 인정받는다', w:{crude:2,product:1}, ev:{crude:'p2',product:'p3'}}]},
  {q:'실습 선사 면접. "왜 이 배인가요?"에 대한 내 대답은?', o:[
   {t:'희소한 경력을 일찍 쌓고 싶습니다', w:{heavy:2,lng:1,lpg:1}, ev:{heavy:'p0',lng:'p3'}},
   {t:'여러 나라 항구에서 입출항 경험을 쌓고 싶습니다', w:{container:2,pctc:2}, ev:{container:'p2',pctc:'p1'}},
   {t:'단순한 배에서 기본기부터 다지고 싶습니다', w:{bulk:2,cement:1}, ev:{bulk:'p1',cement:'p2'}},
   {t:'화물 지식을 깊게 쌓아 더 큰 배로 넓히고 싶습니다', w:{product:2,crude:1}, ev:{product:['p0','p3']}}]},
  {q:'10년 뒤 후배에게 해 줄 한마디는?', o:[
   {t:'"첫 배를 잘 고르면 길이 넓어진다"', w:{lng:2,lpg:1}, ev:{lng:'c3',lpg:'p3'}},
   {t:'"육상직으로 옮길 때 이 경력이 컸다"', w:{heavy:2,lng:1}, ev:{heavy:'p5',lng:'p3'}},
   {t:'"여러 나라 항구를 돈 경험이 큰 회사로 가는 발판이었다"', w:{container:2,pctc:1}, ev:{container:'p3',pctc:'p1'}},
   {t:'"기본기는 단순한 배에서 다 배웠다"', w:{bulk:2,cement:1}, ev:{bulk:'p1',cement:'p2'}}]},
  {q:'첫 휴가 때 동기 모임. 가장 하고 싶은 이야기는?', o:[
   {t:'"아무나 못 타는 배에서 경력을 쌓는 중이야"', w:{lng:2,lpg:1}, ev:{lng:'p3',lpg:'p3'}},
   {t:'"큰 회사로 옮길 발판을 만들고 있어"', w:{container:2}, ev:{container:'p3'}},
   {t:'"바다 위 공사 현장 일을 배워서 나중엔 육상으로도 갈 수 있어"', w:{heavy:2}, ev:{heavy:'p5'}},
   {t:'"화물을 많이 다뤄 봐서 면접 때 할 말이 많아"', w:{product:2,crude:1}, ev:{product:'p4',crude:'p2'}}]}]},
 {k:'rest', g:1, name:'쉬는 시간과 잠', qs:[
  {q:'화물 작업이 있는 주, 잠은 어떻게 되는 게 나을까?', o:[
   {t:'이삼일은 거의 못 자도, 끝나면 몇 주 항해하며 푹 잔다', w:{crude:2}, ev:{crude:['c0','p4']}},
   {t:'입출항이 잦아 잠을 몇 번에 나눠 잔다', w:{product:2,cement:1,container:1}, ev:{product:'c2',cement:'c1',container:'c1'}},
   {t:'정비와 청소가 몰려 쉬는 시간이 조금씩 줄어든다', w:{bulk:2}, ev:{bulk:'c6'}},
   {t:'기다리는 시간이 길어 잠도 여유도 넉넉하다', w:{heavy:2}, ev:{heavy:'p6'}}]},
  {q:'배마다 휴식 시간표가 다르다. 가장 마음 편한 것은?', o:[
   {t:'몇 주째 같은 시간에 자고 일어난다', w:{crude:2,lpg:1}, ev:{crude:'p4',lpg:'p2'}},
   {t:'휴식이 쪼개져 있다. 대신 한국 항구에 자주 들른다', w:{product:2,lpg:1}, ev:{product:['c2','p1'],lpg:'p4'}},
   {t:'일정이 미리 정해져 있어 언제 쉬는지 안다', w:{container:2,lng:1}, ev:{container:'p0',lng:'p6'}},
   {t:'일정이 불규칙하니 쉴 수 있을 때 몰아서 쉰다', w:{heavy:2,bulk:1}, ev:{heavy:'c1',bulk:'c0'}}]},
  {q:'선배들이 배마다 잠 사정을 알려 줬다. 나에게 맞을 것 같은 말은?', o:[
   {t:'"화물 작업 며칠은 거의 못 잔다. 대신 그다음엔 길게 항해한다"', w:{crude:2}, ev:{crude:'c0'}},
   {t:'"하루 걸러 입항이라 잠이 늘 짧다"', w:{container:2,cement:2}, ev:{container:'c1',cement:'c1'}},
   {t:'"배가 오래돼 손볼 데가 많아 쉬는 시간이 줄어든다"', w:{bulk:2}, ev:{bulk:'c6'}},
   {t:'"기다리는 시간이 길어 오히려 심심하다"', w:{heavy:2}, ev:{heavy:'p6'}}]}]},
 {k:'load', g:4, name:'일의 양과 맡는 범위', qs:[
  {q:'하역하는 날, 항해사인 나는 어떤 하루를 보내고 싶은가?', h:'하역은 배에 실은 화물을 내리거나 싣는 작업이다.', o:[
   {t:'하역 부담이 크지 않아 비교적 차분하게 지켜본다', w:{container:2,pctc:2}, ev:{container:'p4',pctc:'p2'}},
   {t:'선내 작업을 많이 맡고 그만큼 수당을 받는다', w:{bulk:2}, ev:{bulk:'p3'}},
   {t:'작은 배라 화물부터 서류, 정비까지 두루 맡는다', w:{product:2}, ev:{product:'c5'}},
   {t:'처음 보는 특수 작업을 배워 가며 맡는다', w:{heavy:2}, ev:{heavy:'c2'}}]},
  {q:'사관 한 명이 맡는 일, 어느 쪽이 좋은가?', h:'사관은 항해사와 기관사처럼 면허를 갖고 배의 운항을 책임지는 선원이다.', o:[
   {t:'내 일이 딱 정해져 있고 하역 때 부담이 적다', w:{pctc:2,container:1}, ev:{pctc:'p2',container:'p4'}},
   {t:'작은 회사라 이것저것 맡지만 그만큼 많이 겪는다', w:{product:2}, ev:{product:'c5'}},
   {t:'정해진 일 말고 선내 작업을 더 하고 수당을 챙긴다', w:{bulk:2}, ev:{bulk:'p3'}},
   {t:'선원 수가 적어 서로 일을 나누며 가까워진다', w:{cement:2}, ev:{cement:'p5'}}]},
  {q:'첫 배에서 석 달, 일을 어떻게 익히고 싶은가?', o:[
   {t:'특수 작업이 많아 오래 걸려도 차근차근 익힌다', w:{heavy:2}, ev:{heavy:'c2'}},
   {t:'배 구조가 단순해서 금방 손에 익힌다', w:{bulk:2}, ev:{bulk:'p1'}},
   {t:'화물 작업이 복잡해 한동안 공부하며 일한다', w:{lpg:2,product:1}, ev:{lpg:'c0',product:'p0'}},
   {t:'같은 구간을 오가며 입출항 감각부터 익힌다', w:{cement:2,container:1}, ev:{cement:'p2',container:'p2'}}]}]},
 {k:'entry', g:5, name:'첫 자리 구하기', qs:[
  {q:'실습을 마치고 첫 직장을 고른다. 가장 끌리는 말은?', h:'관리 계약은 선주(배 주인)가 배의 운항과 선원 관리를 다른 회사에 맡기는 계약이다.', o:[
   {t:'"사람이 모자라 자리를 구하기 쉽다"', w:{cement:2}, ev:{cement:'p3'}},
   {t:'"배가 늘고 있어 지금 들어가기 좋다"', w:{crude:2,pctc:1}, ev:{crude:'p3',pctc:'p0'}},
   {t:'"들어가기는 어렵지만, 들어가면 희소한 경력이 된다"', w:{heavy:2,lng:2}, ev:{heavy:'c5',lng:'c3'}},
   {t:'"관리 계약이 오래 이어져 일자리가 꾸준하다"', w:{product:2}, ev:{product:'p2'}}]},
  {q:'지원서를 내기 전에 꼭 확인하고 싶은 것은?', o:[
   {t:'학교 실습으로 인정되는 회사인지', w:{heavy:2}, ev:{heavy:'c3'}},
   {t:'배가 지어진 지 몇 년 됐는지', w:{bulk:2,cement:1}, ev:{bulk:'c2',cement:'c3'}},
   {t:'국내에 이런 회사가 몇 곳이나 있는지', w:{lpg:2,heavy:1}, ev:{lpg:'c3',heavy:'c0'}},
   {t:'면접에서 강점이 될 경력을 쌓을 수 있는지', w:{product:2}, ev:{product:'p4'}}]},
  {q:'몇 년 뒤 진급을 생각하면 어떤 말이 가장 와닿나?', o:[
   {t:'"낮은 직급 자리는 외국인 선원으로 바뀌는 추세다. 일찍 올라가야 한다"', w:{bulk:2}, ev:{bulk:'c5'}},
   {t:'"정부 지원으로 새 배가 늘어날 전망이라 오래 다닐 만하다"', w:{cement:2}, ev:{cement:'p4'}},
   {t:'"장기 운송계약이 있어 물량이 안정적이다"', w:{pctc:2}, ev:{pctc:'p3'}},
   {t:'"자격과 경력이 쌓일수록 몸값이 오르는 분야다"', w:{lng:2,lpg:1}, ev:{lng:'p4',lpg:'p3'}}]}]}
];
