// 영어 이름과 네이버 검색 주소. 새 제품을 넣으면 EN에도 넣는다(빠지면 tests/names.test.js가 알려 주고, 화면에서는 영어 이름 버튼만 숨는다)
// 영어 이름은 제조사가 해외에서 쓰는 이름. 국내 모델 번호는 해외에서 안 나올 수 있어 넣지 않고 용량을 붙인다
(function (GF) {
  const EN = {
    laptop: {
      'nt750xhd-kc58g': 'Samsung Galaxy Book5 15', 'nt740vjk-kc51g': 'Samsung Galaxy Book6 14', 'nt940xjg-kc51g': 'Samsung Galaxy Book6 Pro 14', 'nt760vjg-kp51g': 'Samsung Galaxy Book6 16', 'nt940xha-kc51s': 'Samsung Galaxy Book5 Pro 14', 'nt960xha-k51a': 'Samsung Galaxy Book5 Pro 16',
      '14z95u-gs5wk': 'LG gram 14', '16z90tl-gs5wk': 'LG gram 16', '15z90u-gs5ck': 'LG gram 15', '16z95u-gs5bk': 'LG gram Pro 16', '17z90u-gs5hk': 'LG gram Pro 17',
      'mac-neo': 'Apple MacBook Neo 13', 'mac-air': 'Apple MacBook Air 13 M5', 'mac-pro': 'Apple MacBook Pro 14 M6', 'mac-air-15': 'Apple MacBook Air 15 M5', 'mac-air-24': 'Apple MacBook Air 13 M5', 'mac-pro-m5': 'Apple MacBook Pro 14 M5',
      '83ka005nkr': 'Lenovo IdeaPad Slim 3 15', '14iah10-u5-oled': 'Lenovo IdeaPad Slim 5i 14 OLED', '83tn000jkr': 'Lenovo LOQ 15', '83l7004mkr': 'Lenovo IdeaPad Slim 3 15', '83vd0027kd': 'Lenovo V15', '83ka0032kr': 'Lenovo IdeaPad Slim 3 15', '83s2003nkr': 'Lenovo IdeaPad Slim 5 16', '82x700hwkr': 'Lenovo IdeaPad Slim 3 15 i3', 'v15-g6-arp-r5': 'Lenovo V15 G6 ARP', '83uq005lkr': 'Lenovo IdeaPad Slim 3 14',
      '15-fc0851au': 'HP Laptop 15', '14-mh0274tu': 'HP OmniBook 5 Air 14', '15-fb3420ax': 'HP Victus 15', '15-fd0654tu': 'HP Laptop 15', '14-fk0026au': 'HP OmniBook X Flip 14', '16-ap0216ax': 'HP OMEN 16', '16-bu0022tu': 'HP OmniBook 3 16', '15-fb3420ax-8gb': 'HP Victus 15',
      'm1605ya-r7525': 'ASUS Vivobook 16', 'fa608uhi-tu148': 'ASUS TUF Gaming A16', 'e1504fa-bq4883w': 'ASUS Vivobook Go 15', 'ux3405ca-qd1069w': 'ASUS Zenbook 14', 'ux5406sa-pv071w': 'ASUS Zenbook S 14', 'm3407ka-sf073w': 'ASUS Vivobook S 14',
      'g3mg-u5': 'MSI Modern 14S AI+ OLED', 'b2rwekg-c7': 'MSI Cyborg 15', 'c7m-r5': 'MSI Modern 14', 'd3mg-u9': 'MSI Prestige 14 AI+', 'b2rwfkg-c5': 'MSI Cyborg 15 RTX 5060', 'b13wekg-i5': 'MSI Cyborg 15 i5',
      'ag14-i71m-54n3': 'Acer Aspire Go 14', 'anv16s-41-r9sv': 'Acer Nitro V 16S AI', 'sfg14-75-508u': 'Acer Swift Go 14', 'sfa14-i31-33ds': 'Acer Swift Air 14',
      'pv14250-wh01kr': 'Dell Pro 14 Essential', 'ddx13260-wh02kr': 'Dell XPS 13', 'ddb16250-wh05kr': 'Dell 16 Plus',
      'a16-3vh': 'GIGABYTE GAMING A16', '1vh-93krc94a': 'GIGABYTE AERO X16',
      '8-x2-elite': 'Microsoft Surface Laptop 13.8 8th Edition Snapdragon X2 Elite', 'ep2-256': 'Microsoft Surface Pro 12-inch with Keyboard and Pen',
      'rtx-5060': 'Razer Blade 14 RTX 5060', 'rtx-5070-ti': 'Razer Blade 16 RTX 5070 Ti'
    },
    phone: {
      p148826432: 'Motorola Moto G57 Power', p141980430: 'POCO M8 5G', p147085707: 'Samsung Galaxy A37 5G', p147006998: 'POCO X8 Pro', p148381849: 'Samsung Galaxy S26 FE', p142943852: 'Apple iPhone 17e', p142939561: 'Samsung Galaxy S26', p142951535: 'Xiaomi 17', p137326780: 'Apple iPhone Air', p142767319: 'Samsung Galaxy S26+', p140347207: 'Apple iPhone 17', p147988900: 'Samsung Galaxy Z Flip8',
      p142939335: 'Samsung Galaxy S26 Ultra', p148490286: 'Apple iPhone 18 Pro', p148449490: 'Apple iPhone 18 Pro Max', p147988334: 'Samsung Galaxy Z Fold8', p140460612: 'Samsung Galaxy S25', p133580760: 'Samsung Galaxy S25 Edge', p135801577: 'Samsung Galaxy Z Flip7', p140460274: 'Samsung Galaxy S25 Ultra', p140347427: 'Apple iPhone 17 Pro', p140347525: 'Apple iPhone 17 Pro Max', p135801637: 'Samsung Galaxy Z Fold7', p148490632: 'Apple iPhone Duo'
    },
    tablet: {
      t136159224: 'Lenovo Idea Tab 11', t148994250: 'Alldocube iPlay 80 mini Turbo', t139464107: 'Samsung Galaxy Tab A11+', t139287006: 'Redmi Pad 2 Pro', t131228892: 'Lenovo Idea Tab Pro 12.7', t137488490: 'Samsung Galaxy Tab S10 Lite', t132543234: 'Apple iPad A16', t147004566: 'Lenovo Idea Tab Pro Gen 2 13', t138775720: 'Xiaomi Pad Mini', t143538161: 'Xiaomi Pad 8', t133371570: 'Samsung Galaxy Tab S10 FE', t133371700: 'Samsung Galaxy Tab S10 FE+',
      t143521984: 'Lenovo Legion Tab Gen 5', t142944106: 'Apple iPad Air 11 M4', t148880437: 'Apple iPad mini A20 Pro', t137666621: 'Samsung Galaxy Tab S11', t142944158: 'Apple iPad Air 13 M4', t148661291: 'Samsung Galaxy Tab S12+', t138856416: 'Apple iPad Pro 11 M5', t148661319: 'Samsung Galaxy Tab S12 Ultra', t138856445: 'Apple iPad Pro 13 M5', t137017156: 'Lenovo Xiaoxin Pad 11 2025', t147081494: 'Alldocube iPlay 80 mini Pro', t127038666: 'Lenovo Xiaoxin Pad Pro 12.7 2025', t143519726: 'Lenovo Xiaoxin Pad Pro 13', t132922853: 'Alldocube iPlay 70 mini Ultra', t134780153: 'Lenovo Legion Y700 Gen 4',
      t148392941: 'Lenovo Legion Y700 5G 8.4 OLED' // '무극'(无极)은 공식 영어 이름을 찾지 못해 특징으로 적었다
    }
  };
  // 모델 칸이 검색에 쓸 모델 번호가 아닌 노트북
  const FIND = { 'mac-neo': '애플 맥북 네오 13', 'mac-air': '애플 맥북 에어 13 M5', 'mac-pro': '애플 맥북 프로 14 M6', 'mac-air-15': '애플 맥북 에어 15 M5', 'mac-air-24': '애플 맥북 에어 13 M5', 'mac-pro-m5': '애플 맥북 프로 14 M5', '8-x2-elite': '서피스 랩탑 8 13.8 X2 엘리트', 'ep2-256': '서피스 프로 12인치 키보드 펜 포함', 'rtx-5060': '레이저 블레이드 14 RTX 5060', 'rtx-5070-ti': '레이저 블레이드 16 RTX 5070 Ti' };
  const MORE = { '15-fb3420ax': ' 16GB 윈도우' }; // 같은 모델 번호로 8GB·윈도우 없는 구성도 있다
  const size = (kind, l) => (kind === 'laptop' ? l.ram + 'GB ' : '') + l.ssd, cell = l => / 셀룰러$/.test(l.name);
  GF.enName = (kind, l) => (EN[kind][l.id] ? EN[kind][l.id] + (cell(l) ? (l.brand === '삼성' ? ' 5G' : ' Cellular') : '') + ' ' + size(kind, l) : '');
  // 갤럭시탭의 통신 모델은 판매 글에 5G로 적힌다
  const net = l => (l.brand === '삼성' ? l.name.replace(/ 셀룰러$/, ' 5G') : l.name);
  // 우리가 구분하려고 붙인 말은 검색에 방해가 된다
  const plain = n => n.replace(/ (게임용|보급형)/g, '').replace(/ ?\((키보드[^)]*)\)/, '').replace(/ (8|16|24|32)GB$/, '').replace(/^(\S+) \1 /, '$1 ');
  GF.koName = (kind, l) => FIND[l.id] ? FIND[l.id] + ' ' + size(kind, l) : plain(net(l)) + ' ' + (kind === 'laptop' ? l.model : l.ssd);
  GF.naverQuery = (kind, l) => kind !== 'laptop' ? net(l).replace(/[()]/g, '') + ' ' + l.ssd + (kind === 'phone' ? ' 자급제' : '') : FIND[l.id] ? FIND[l.id] + ' ' + size(kind, l) : l.name.split(' ')[0] + ' ' + l.model + (MORE[l.id] || '');
  GF.naverUrl = (kind, l) => 'https://search.shopping.naver.com/search/all?query=' + encodeURIComponent(GF.naverQuery(kind, l));
})(globalThis.GF = globalThis.GF || {});
