/* 선사록 회사 자료 (선사록과 선종 테스트가 함께 읽는다)
 kind: owner(선주사) | manager(관리선사)
 src: web(보도, 회사 발표) | pdf(2026 목포해양대 취업박람회 자료)
*/
window.SHIP_COMPANIES = [
 {n:'HMM', sub:'구 현대상선', kind:'owner', types:['container','bulk','crude','product','lng'], routes:['미주','유럽','중동/인도','동남아','남미/아프리카','전 세계 부정기'],
  fleet:154, fleetLabel:'154척', fleetNote:'2026년 3월 말, 사선 118척과 용선 36척', src:'web',
  hq:'부산 (2026년 10월 본점 이전, 일부 조직은 서울)', group:'관리선사 HMM오션서비스', note:'2030년까지 컨테이너선 166척, 벌크선 110척으로 늘릴 계획이다. 2026년 3분기 영업이익은 1조3947억 원이다.'},
 {n:'HMM오션서비스', kind:'manager', types:['container','bulk','crude','lng','pctc'], routes:[],
  fleet:71, fleetLabel:'71척', fleetNote:'관리 선박 기준, 그 외 특수선 11척 포함', src:'pdf', hq:'부산', group:'HMM 자회사', note:'선박관리, 선원관리, 선원교육, 신조 감리를 맡는다.'},
 {n:'고려해운', sub:'KMTC', kind:'owner', types:['container'], routes:['한중일','동남아','중동/인도','미주','남미/아프리카'],
  fleet:68, fleetLabel:'68척', fleetNote:'알파라이너 기준 약 15.8만 TEU (2026년 7월 말)', src:'pdf', hq:'부산 중구', group:'관리선사 고려에스엠', note:'1954년 설립. 서남아, 중동, 아시아 역내가 중심이고 북미 서안, 남미, 아프리카로 노선을 넓히는 중이다.'},
 {n:'고려에스엠', kind:'manager', types:['container'], routes:[], fleet:null, fleetLabel:'미공개', src:'pdf', hq:null, group:'고려해운 계열', note:'고려해운 선박의 선박관리를 맡는 계열사다.'},
 {n:'장금상선', sub:'Sinokor', kind:'owner', types:['container','crude'], routes:['한중일','동남아','중동/인도','미주','전 세계 부정기'],
  fleet:175, fleetLabel:'175척 이상', fleetNote:'컨테이너 선복 약 11.9만 TEU(흥아라인 포함)에 VLCC 100척 이상. VLCC 수는 보도마다 118~150척으로 차이가 난다.', src:'web',
  hq:'서울', group:'흥아라인, 흥아해운 계열. 선박관리는 범진상운', note:'2025년 말부터 2026년 초까지 중고 VLCC를 대거 사들여 세계 최대 VLCC 운영사로 꼽힌다.'},
 {n:'범진상운', kind:'manager', types:['crude','bulk','container'], routes:[], fleet:97, fleetLabel:'97척', fleetNote:'유조선 40, 벌크 13, 컨테이너 44', src:'pdf', hq:'부산 중구', group:'장금그룹', note:'여러 선주의 배에 선원을 배치하고 관리하는 선원, 선박관리사다. 장금상선의 탱커 여러 척을 관리한다.'},
 {n:'흥아라인', kind:'owner', types:['container'], routes:['한중일','동남아','중동/인도'], fleet:null, fleetLabel:'미공개', fleetNote:'선복은 장금상선 집계에 포함', src:'web', hq:'서울 중구', group:'장금상선 계열', note:'1961년 한일 정기선에서 출발한 아시아 역내 선사다. 2019년 장금상선이 흥아해운 컨테이너 부문을 인수해 세웠고 연간 120만 TEU 이상을 수송한다.'},
 {n:'흥아해운', kind:'owner', types:['product'], routes:['한중일','동남아','중동/인도','남미/아프리카'], fleet:15, fleetLabel:'15척', fleetNote:'3,500~20,000톤급 석유, 화학제품 탱커', src:'web', hq:'부산 이전 중 (2026년 말 완료 계획)', group:'장금상선 계열', note:'1976년 상장한 국내 첫 상장 해운사다. 컨테이너 사업을 넘긴 뒤 케미컬 탱커에 집중하고 있다.'},
 {n:'남성해운', kind:'owner', types:['container'], routes:['한중일','동남아'], fleet:19, fleetLabel:'19척', fleetNote:'해운 정보 사이트 기준, 집계 시점 불명. 알파라이너 기준 약 4만 TEU', src:'web', hq:'서울 중구', group:'', note:'1953년 설립된 국내 첫 민간 해운사다. 한국, 일본, 중국과 아시아 역내 항만을 잇는 근해 정기선사다.'},
 {n:'동영해운', kind:'owner', types:['container'], routes:['한중일','동남아'], fleet:null, fleetLabel:'미공개', src:'web', hq:'서울 중구', group:'남성해운 자회사', note:'1974년 설립. 일본, 중국, 동남아 근해 컨테이너 정기선사다.'},
 {n:'동진상선', kind:'owner', types:['container'], routes:['한중일','동남아'], fleet:10, fleetLabel:'10척', fleetNote:'컨테이너선 7, 일반화물선 3, 합계 약 12만 DWT (선박 데이터베이스 집계)', src:'web', hq:'서울 중구', group:'', note:'1984년 정부의 해운산업 합리화 계획에 따라 세워진 선사다. 일본, 중국, 동남아를 잇는 컨테이너와 벌크 정기선을 운항하며 아시아 역내 항로에 집중한다.'},
 {n:'천경해운', kind:'owner', types:['container','bulk'], routes:['한중일','동남아'], fleet:12, fleetLabel:'12척', fleetNote:'컨테이너 10, 벌크 2. 알파라이너 기준 컨테이너 약 2.1만 TEU', src:'pdf', hq:'서울 중구', group:'', note:'1962년 설립. 한일, 한중, 한중일, 한국과 동남아를 잇는 컨테이너 정기선과 벌크 정기선을 운영한다.'},
 {n:'범주해운', kind:'owner', types:['container'], routes:['한중일','동남아'], fleet:7, fleetLabel:'7척', fleetNote:'약 2만 톤급 자사 컨테이너선. 알파라이너 기준 약 9,300 TEU', src:'pdf', hq:'서울 중구', group:'', note:'한중일과 동남아를 잇는 컨테이너 정기선사다.'},
 {n:'SM상선', kind:'owner', types:['container'], routes:['미주','한중일','동남아'], fleet:13, fleetLabel:'13척', fleetNote:'2026년 3월 보도, 미주와 아시아 노선 운항 컨테이너선. 알파라이너 기준 약 6.9만 TEU', src:'web', hq:null, group:'SM그룹. 선박관리는 KLCSM', note:'2016년 설립. 2025년 닝보와 저우산항 처리 물동량이 처음 20만 TEU를 넘었고 전 선박에 스타링크를 달았다.'},
 {n:'팬오션', kind:'owner', types:['bulk','crude','product','lng','container'], routes:['전 세계 부정기','한중일'],
  fleet:258, fleetLabel:'258척', fleetNote:'운항 기준. 보유선은 약 122척, 약 1,383만 DWT (2026년 2분기)', src:'web', hq:'서울 종로구', group:'하림그룹. 관리선사 포스에스엠', note:'국내 최대 벌크선사다. 2026년 SK해운에서 VLCC 10척을 사들이는 등 탱커 사업을 키우고 있다.'},
 {n:'포스에스엠', kind:'manager', types:['bulk','crude','product','lng','container'], routes:[], fleet:131, fleetLabel:'131척', fleetNote:'팬오션 선대 관리 기준', src:'pdf', hq:'부산', group:'팬오션 계열', note:'팬오션 선박의 선박관리와 선원관리를 맡는다.'},
 {n:'대한해운', kind:'owner', types:['bulk','lng','pctc'], routes:['전 세계 부정기'], fleet:56, fleetLabel:'56척', fleetNote:'자회사 포함. 벌크 38, LNG 14, 탱커 3 등', src:'web', hq:null, group:'SM그룹. 관리선사 KLCSM', note:'철광석, 석탄, LNG 장기운송계약 비중이 높다. 2026년 9월 현대글로비스와 자동차운반선 장기대선 계약을 맺었고, 10월에는 포스코플로우와 720억 원 규모 장기운송 계약을 맺었다.'},
 {n:'대한해운엘엔지', kind:'owner', types:['lng'], routes:[], fleet:null, fleetLabel:'미공개', src:'web', hq:null, group:'대한해운 100% 자회사', note:'LNG 운반선과 LNG 벙커링을 하는 회사로 대한해운에서 분할했다.'},
 {n:'대한상선', kind:'owner', types:['bulk'], routes:[], fleet:null, fleetLabel:'미공개', src:'web', hq:null, group:'SM그룹', note:'2026년 무역사업을 정리하고 해운에 집중하는 중이다.'},
 {n:'창명해운', kind:'owner', types:['bulk'], routes:[], fleet:null, fleetLabel:'미공개', src:'pdf', hq:null, group:'SM그룹', note:'SM그룹 해운 계열사다.'},
 {n:'KLCSM', kind:'manager', types:['bulk','lng','container','pctc'], routes:[], fleet:null, fleetLabel:'미공개', src:'web', hq:'부산 중구', group:'SM그룹 (대한해운 지분 65.8%)', note:'SM그룹 해운사 선박의 선원, 정비, 안전관리를 맡는다.'},
 {n:'에이치라인해운', sub:'H-Line', kind:'owner', types:['bulk','crude','pctc','lng'], routes:['전 세계 부정기'], fleet:42, fleetLabel:'42척', fleetNote:'LNG 13척을 포함한 회사 제출 숫자. 2026년 8월 LNG선 16척을 K-LNG로 넘기고 유조선 12척을 받는 재편을 발표했다.', src:'pdf', hq:'부산', group:'한앤컴퍼니', note:'벌크와 유조선 중심 선사로 재편 중이다. LNG 이중연료 대형 벌크선과 PCTC를 운항한다.'},
 {n:'K-LNG', sub:'구 SK해운', kind:'owner', types:['lng','lpg'], routes:['전 세계 부정기'], fleet:46, fleetLabel:'46척', fleetNote:'재편 후 LNG선 32척과 LPG선 14척. 에이치라인해운과의 맞교환은 승인 대기 중', src:'web', hq:'부산', group:'한앤컴퍼니', note:'아시아 최대, 세계 3위권 LNG 선사를 내세우며 2026년 사명을 바꿨다. 원유선은 팬오션과 에이치라인해운으로 넘겼다.'},
 {n:'현대LNG해운', kind:'owner', types:['lng'], routes:[], fleet:19, fleetLabel:'19척', fleetNote:'LNG선 18, 특수선 1', src:'pdf', hq:'서울 (부산 사무소)', group:'', note:'외항화물운송과 선박관리를 함께 한다.'},
 {n:'폴라리스쉬핑', kind:'owner', types:['bulk'], routes:['남미/아프리카','전 세계 부정기'], fleet:25, fleetLabel:'25척', fleetNote:'벌크선 25척', src:'pdf', hq:'부산', group:'', note:'초대형 광석선(VLOC) 중심 벌크선사다.'},
 {n:'KSS해운', kind:'owner', types:['lpg','product'], routes:['전 세계 부정기'], fleet:29, fleetLabel:'29척', fleetNote:'가스선 19, 화학제품선 10', src:'pdf', hq:'부산 중구', group:'', note:'LPG, 암모니아 같은 액화가스와 석유화학 화물을 반세기 넘게 운송해 왔다.'},
 {n:'현대글로비스', kind:'owner', types:['pctc','bulk'], routes:['미주','유럽','중동/인도','전 세계 부정기'], fleet:94, fleetLabel:'94척', fleetNote:'자동차운반선 기준 (2025년 7월 보도). 2030년 128척 목표', src:'web', hq:'서울', group:'현대자동차그룹. 관리선사 지마린서비스', note:'1만800대를 싣는 세계 최대 자동차운반선 글로비스 리더호를 운항한다. 비계열 물량이 절반을 넘는다.'},
 {n:'지마린서비스', kind:'manager', types:['pctc','bulk','crude','container','lng'], routes:[], fleet:48, fleetLabel:'48척', fleetNote:'자동차운반선 33척 포함', src:'pdf', hq:'부산 동구', group:'현대글로비스 자회사', note:'선박관리, 선원관리, 교육훈련, 신조 감리를 맡는다.'},
 {n:'유코카캐리어스', sub:'EUKOR', kind:'owner', foreign:true, types:['pctc'], routes:['미주','유럽','호주'], fleet:67, fleetLabel:'약 67척', fleetNote:'2024년 말 보도 기준', src:'web', hq:'서울 송파구', group:'Wallenius Wilhelmsen 계열 (현대차, 기아 지분 20%)', note:'현대차와 기아의 한국 공장 수출 물량 50%를 맡는 5년 계약을 맺었다.'},
 {n:'윌헴슨쉽매니지먼트코리아', kind:'manager', foreign:true, types:['pctc','bulk','lng'], routes:[], fleet:52, fleetLabel:'52척', fleetNote:'자동차운반선 42, 벌크 6, LNG 4', src:'pdf', hq:'부산 중구', group:'노르웨이 윌헴슨 그룹', note:'2005년 설립, 2010년부터 한국인 선원을 관리한다. 주 선주는 Wallenius Wilhelmsen이다.'},
 {n:'아이엠에스코리아', sub:'IMS Korea', kind:'manager', foreign:true, types:['crude','product','lpg'], routes:['전 세계 부정기'], fleet:35, fleetLabel:'35척', fleetNote:'VLCC, 케미컬선, LPG선 등 대형 특수선', src:'pdf', hq:'부산 동구', group:'일본 이이노해운(Iino) 계열 선박관리', note:'메탄올, 암모니아 운반선도 관리한다. 실습생 승선 선박을 포함해 전 선단에 스타링크를 달았다.'},
 {n:'싱크로해운', kind:'manager', types:['crude','product','bulk'], routes:[], fleet:17, fleetLabel:'17척', fleetNote:'유조선 14 포함', src:'pdf', hq:'서울 중구', group:'', note:'1999년 설립. 외국 선주의 장기계약 선박을 관리한다.'},
 {n:'삼주에스엠', kind:'manager', types:['bulk','pctc'], routes:[], fleet:12, fleetLabel:'12척', fleetNote:'벌크 5, 자동차운반선 7. 자동차선은 외국인 선원만 승선', src:'pdf', hq:'서울 (부산지사)', group:'', note:'육상 약 25명, 해상 약 350명 규모의 선박관리사다.'},
 {n:'디엘에스엠', kind:'manager', types:['container','bulk','product'], routes:[], fleet:33, fleetLabel:'33척', fleetNote:'컨테이너 15, 벌크 8, MR탱커 10', src:'pdf', hq:'부산 중구', group:'', note:'한국인과 외국인 선원을 함께 관리하는 선원관리사다.'},
 {n:'동진상운', kind:'manager', types:['product'], routes:[], fleet:14, fleetLabel:'14척', fleetNote:'Oil, Chemical 선박', src:'pdf', hq:'부산 중구', group:'', note:'해상직원 관리 회사다.'},
 {n:'정양해운', kind:'manager', types:['product','crude'], routes:[], fleet:24, fleetLabel:'24척', fleetNote:'화학제품선 22, 유조선 2', src:'pdf', hq:'부산 중구', group:'', note:'43년 동안 일본 선주의 케미컬 선박을 관리해 왔다.'},
 {n:'우진선박', kind:'owner', types:['product'], routes:['한중일','동남아'], fleet:10, fleetLabel:'10척', fleetNote:'전 선대 스테인리스 탱크 케미컬선', src:'pdf', hq:'부산 중구', group:'관리선사 오션제이드쉬핑', note:'업력 38년의 케미컬 탱커 선주사다.'},
 {n:'오션제이드쉬핑', kind:'manager', types:['product'], routes:['한중일','동남아'], fleet:10, fleetLabel:'10척', fleetNote:'우진선박 선대', src:'pdf', hq:'부산 중구', group:'우진선박', note:'케미컬 탱커 전문 선원, 선박관리사다.'},
 {n:'우양상선', kind:'owner', types:['bulk'], routes:[], fleet:15, fleetLabel:'15척', fleetNote:'벌크선과 일반화물선, 합계 약 131만 DWT (선박 데이터베이스 집계)', src:'web', hq:null, group:'관리선사 코리아쉽메니져스', note:'벌크선이 선대의 3분의 2, 일반화물선이 3분의 1을 차지하는 선주사다. 선박관리는 코리아쉽메니져스가 맡는다.'},
 {n:'코리아쉽메니져스', kind:'manager', types:['bulk','product'], routes:['한중일','동남아','유럽','중동/인도','전 세계 부정기'], fleet:20, fleetLabel:'20척', fleetNote:'기업소개 기준. 벌크 11, 일반화물 4, 컨테이너 겸용 벌크 4, 케미컬 1', src:'pdf', hq:'부산 해운대구', group:'우양상선', note:'다양한 선종과 항로를 관리하는 선박관리사다.'},
 {n:'상지해운', kind:'owner', types:['product','lpg'], routes:['국내 연안'], fleet:4, fleetLabel:'4척', fleetNote:'가스선 1, 유조선 1, 화학제품선 2', src:'pdf', hq:'여수', group:'GS칼텍스 자회사', note:'내항, 외항 화물운송과 선박급유업을 한다.'},
 {n:'삼표시멘트해운', kind:'owner', types:['cement'], routes:['국내 연안'], fleet:9, fleetLabel:'9척', fleetNote:'시멘트선 8, 일반화물선 1', src:'pdf', hq:'부산 서구', group:'삼표그룹', note:'국내 최대 수준의 시멘트 수송 능력을 내세우는 선주사다.'},
 {n:'동주해운', kind:'owner', types:['cement'], routes:['국내 연안'], fleet:7, fleetLabel:'7척', fleetNote:'시멘트 전용선', src:'pdf', hq:'부산 해운대구', group:'', note:'국내 시멘트사와 장기 용선, 수송 계약을 맺고 있다.'},
 {n:'수성해운', kind:'owner', types:['cement'], routes:['국내 연안'], fleet:6, fleetLabel:'6척', fleetNote:'시멘트 전용선', src:'pdf', hq:'부산 중구', group:'', note:'한라시멘트와 장기 용선계약을 맺고 있다.'},
 {n:'KMC해운', kind:'owner', types:['bulk','heavy'], routes:['국내 연안'], fleet:7, fleetLabel:'7척', fleetNote:'벌크선 7', src:'pdf', hq:'광양', group:'', note:'내항, 외항 화물운송과 중량물 운송을 한다.'},
 {n:'인터렉스메가라인', kind:'owner', types:['heavy'], routes:[], fleet:4, fleetLabel:'4척', fleetNote:'반잠수식 DP선 1, 자항식 데크 운반선 1, 케이블 포설선 2(관리)', src:'pdf', hq:'서울 금천구', group:'', note:'2027년 중량물선 신조를 시작으로 2030년까지 10척을 운영할 계획이다.'},
 {n:'STX오션서비스', kind:'manager', types:['bulk','product','lpg','container','heavy'], routes:[], fleet:30, fleetLabel:'30척', fleetNote:'2026년 2분기. 벌크 9, 탱커 8(석유, 케미컬, LPG), 컨테이너 3, 특수선 10(쇄빙 연구선, 방제선, 중량물선, CTV)', src:'web', hq:'부산 중구', group:'STX 자회사', note:'선박관리와 용선, 해운물류를 한다. 특수선 관리 비중이 높은 편이다.'},
 /* 2026년 11월 보강: 씨넷, 한국선원복지고용센터 구인 공고와 회사 소개로 확인한 곳 */
 {n:'대호상선', kind:'owner', types:['bulk'], routes:['한중일','동남아','미주','유럽','국내 연안'], fleet:16, fleetLabel:'16척', fleetNote:'자사 보유 소형 벌크선, 2,960~30,000 DWT', src:'web', hq:'서울', group:'', note:'1990년 설립. 철강재와 조선 기자재 같은 화물을 소형 선박으로 나른다.'},
 {n:'국제해양기술', kind:'manager', types:['bulk','container','crude'], routes:[], fleet:20, fleetLabel:'20척', fleetNote:'소형 벌크 13, 컨테이너 3, VLCC 4 (직접 또는 간접 관리)', src:'web', hq:null, group:'국제선박투자운용 계열', note:'직원 91명 규모의 선박관리사다. 벌크, 컨테이너, VLCC를 함께 관리한다.'},
 {n:'대진해운', kind:'owner', types:['cement'], routes:['국내 연안'], fleet:2, fleetLabel:'2척', fleetNote:'국내 연안 샌드(모래) 운반선', src:'web', hq:'부산 영도', group:'', note:'모래를 나르는 연안 화물선 2척을 운영한다. 시멘트 전용선은 아니지만 연안선으로 묶었다.'},
 {n:'코린스타', kind:'owner', types:['product'], routes:[], fleet:2, fleetLabel:'2척', fleetNote:'2016년 등록 당시 케미컬, 유조선 2척. 현재 선대는 확인하지 못했다.', src:'web', hq:null, group:'', note:'씨넷에 사관 구인 공고를 올린 소형 탱커 선사다.'},
 {n:'동지해운', kind:'manager', types:['lng'], routes:[], fleet:null, fleetLabel:'미공개', src:'web', hq:null, group:'', note:'LNG선 전문 선원관리를 표방하며 씨넷에 LNG선 사관 구인 공고를 올린 회사다. 선대와 본사 정보는 확인하지 못했다.'},
 {n:'훼어선박', sub:'Fair Ship Management', kind:'manager', types:['container','heavy'], routes:[], fleet:null, fleetLabel:'미공개', src:'web', hq:'부산 중구 중앙대로 (부일빌딩)', group:'', note:'1998년 부산에서 설립된 선원, 선박관리 회사다. 컨테이너선과 중량물선 관리를 맡고 내항 화물운송업도 등록돼 있다. 직원은 150명 안팎이다.'}
];

/* 선종별 규모. [값, 종류, 메모]
   컨테이너선은 TEU, 나머지는 만 DWT.
   p: 보도, 발표 수치  c: 선박 수에 대표 선형을 곱한 환산  e: 대략적인 추정 */
window.SHIP_CAP = {
 container:{
  'HMM':[1033593,'p','알파라이너 2026년 7월 말'],'고려해운':[157748,'p','알파라이너'],'장금상선':[119453,'p','흥아라인 포함, 알파라이너'],
  'SM상선':[68743,'p','알파라이너'],'남성해운':[39786,'p','알파라이너'],'천경해운':[20915,'p','알파라이너'],'팬오션':[11399,'p','알파라이너'],'범주해운':[9288,'p','알파라이너'],'동진상선':[5600,'e','컨테이너선 7척 x 약 800 TEU'],
  '범진상운':[70000,'c','컨테이너 44척 x 평균 약 1,590 TEU'],'고려에스엠':[157748,'c','관리 대상 고려해운 선대 기준'],'포스에스엠':[11399,'c','팬오션 선대 기준'],
  'KLCSM':[68743,'c','SM상선 선대 기준'],'디엘에스엠':[27000,'e','컨테이너 15척 x 약 1,800 TEU'],'STX오션서비스':[6000,'e','컨테이너 3척 x 약 2,000 TEU']
 },
 bulk:{
  '팬오션':[1383,'p','보유선 기준, 2026년 2분기'],'HMM':[730,'e','벌크 61척 x 평균 약 12만 DWT'],'대한해운':[530,'c','벌크 38척 x 약 14만 DWT'],'폴라리스쉬핑':[650,'c','25척 x 약 26만 DWT (VLOC 중심)'],
  '현대글로비스':[400,'e','벌크 사업 규모 추정'],'에이치라인해운':[420,'e','케이프급 중심 추정'],'HMM오션서비스':[730,'c','HMM 벌크선 기준'],'포스에스엠':[1383,'c','팬오션 선대 기준'],'KLCSM':[530,'c','대한해운 벌크 기준'],
  '지마린서비스':[400,'c','현대글로비스 벌크 기준'],'범진상운':[78,'e','벌크 13척 x 약 6만 DWT'],'코리아쉽메니져스':[55,'e','벌크 15척 x 약 3.7만 DWT'],'STX오션서비스':[54,'e','벌크 9척 x 약 6만 DWT'],
  '디엘에스엠':[40,'e','벌크 8척 x 약 5만 DWT'],'윌헴슨쉽매니지먼트코리아':[36,'e','벌크 6척 x 약 6만 DWT'],'국제해양기술':[30,'e','소형 벌크 13척'],'삼주에스엠':[25,'e','벌크 5척 x 약 5만 DWT'],
  '대호상선':[25,'e','16척, 2,960~30,000 DWT 범위'],'우양상선':[88,'p','벌크 약 10척 몫, 선박 데이터베이스 집계 131만 DWT의 3분의 2'],'KMC해운':[20,'e','벌크 7척 x 약 3만 DWT'],'천경해운':[8,'e','벌크 2척']
 },
 crude:{
  '장금상선':[3000,'c','VLCC 100척 x 약 30만 DWT'],'범진상운':[1200,'c','VLCC 40척 x 약 30만 DWT'],'팬오션':[465,'c','VLCC 15척 x 약 31만 DWT'],'포스에스엠':[465,'c','팬오션 선대 기준'],
  'HMM':[420,'c','VLCC 약 14척 x 약 30만 DWT'],'HMM오션서비스':[420,'c','HMM 선대 기준'],'아이엠에스코리아':[250,'e','VLCC 포함 추정'],'에이치라인해운':[190,'e','유조선 12척 추정'],
  '국제해양기술':[120,'c','VLCC 4척 x 약 30만 DWT'],'싱크로해운':[70,'e','유조선 14척 추정'],'정양해운':[10,'e','유조선 2척 추정']
 },
 product:{
  '팬오션':[65,'c','MR 11척 x 약 5만 + 케미컬 5척'],'포스에스엠':[65,'c','팬오션 선대 기준'],'디엘에스엠':[50,'c','MR 10척 x 약 5만 DWT'],'싱크로해운':[40,'e','유조선과 케미컬 혼합 추정'],
  '아이엠에스코리아':[30,'e','케미컬선 비중 추정'],'정양해운':[26,'e','화학제품선 22척 x 약 1.2만 DWT'],'STX오션서비스':[16,'e','탱커 8척 x 약 2만 DWT'],'흥아해운':[15,'c','15척 x 평균 약 1만 DWT'],
  '동진상운':[14,'e','14척 x 약 1만 DWT'],'KSS해운':[13,'e','화학제품선 10척 x 약 1.3만 DWT'],'우진선박':[5,'e','스테인리스 케미컬선 10척 (소형)'],'오션제이드쉬핑':[5,'e','우진선박 선대 기준'],
  '코리아쉽메니져스':[1.5,'e','케미컬 1척'],'상지해운':[1.5,'e','소형 연안 탱커'],'코린스타':[1,'e','소형 케미컬, 유조선 2척']
 },
 lng:{
  'K-LNG':[256,'c','LNG선 32척 x 약 8만 DWT'],'현대LNG해운':[144,'c','18척 x 약 8만 DWT'],'대한해운':[112,'c','LNG 14척 x 약 8만 DWT'],'KLCSM':[112,'c','대한해운 LNG 기준'],
  '에이치라인해운':[104,'c','LNG 13척 (K-LNG 이관 승인 대기)'],'팬오션':[96,'c','LNG 12척 x 약 8만 DWT'],'포스에스엠':[96,'c','팬오션 선대 기준'],'윌헴슨쉽매니지먼트코리아':[32,'c','LNG 4척 x 약 8만 DWT']
 },
 lpg:{
  'K-LNG':[63,'c','LPG선 14척 x 약 4.5만 DWT'],'KSS해운':[50,'e','가스선 19척 추정'],'상지해운':[0.5,'e','소형 가스선 1척']
 },
 pctc:{
  '현대글로비스':[207,'c','94척 x 약 2.2만 DWT'],'유코카캐리어스':[147,'c','67척 x 약 2.2만 DWT'],'윌헴슨쉽매니지먼트코리아':[92,'c','42척 x 약 2.2만 DWT'],
  '지마린서비스':[73,'c','33척 x 약 2.2만 DWT'],'삼주에스엠':[15,'c','7척 x 약 2.2만 DWT']
 },
 cement:{
  '삼표시멘트해운':[4.8,'e','시멘트선 8척 x 약 0.6만 DWT'],'동주해운':[3.5,'e','7척 x 약 0.5만 DWT'],'수성해운':[3,'e','6척 x 약 0.5만 DWT'],'대진해운':[0.8,'e','소형 샌드 운반선 2척']
 },
 heavy:{}
};
