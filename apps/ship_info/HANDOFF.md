# 선사록 (ship_info) 다음 작업용 메모

마지막 작업: 2026-11-27, v3.5.0 (홈 BYPASS 소개를 왼쪽 열로, 히어로 배 레이어 움직임). 작업은 origin/main에서 worktree를 만들어 하고, 끝나면 main으로 푸시

## v3.10.0 (2026-12-03, 커밋 `e786c39`) 선종 찾기 개편
- 입구를 선종 카드 밖으로: 홈 왼쪽 열 선종 블록 바로 위 `#quiz-card`(커밋 e6f7c29, 사용자 요청으로 위치만 옮김·버전 유지)(바다색, 변수 `--qz-bg/--qz-ink/--qz-line/--qz-kick/--qz-btn/--qz-btn-ink`), 버튼 `#quiz-cta`. 휴대폰에서도 선종 목록 위(DOM 순서)
- 기준 12개(새로 market 고용과 시황, variety 반복과 변화, company 회사 규모와 역할) × 장면 2개 = 24문항, 한 번에 12문항(약 6분). 마지막 축은 동점 가르는 career 그대로
- 답 코드 길이 = `QUIZ.length`(12). 예전 9자리 주소·지난 결과는 무효라 시작 화면으로
- 모호한 문항 정리(두 자리→네 곳, 멀미 질문의 조선 선택지, 담담하다, 어디로 갈지 몰라, 생활 환경·같이 타는 사람 풀어 쓰기, 검사 질문 재구성). 금지 문구는 테스트 `quiz-copy-grounded`
- 테스트 `34-v39` 19개, 전체 218/218. 무작위 답 1위 분포 9~15%

## v3.9.0 (2026-12-03, 커밋 `89a93ff`) 나에게 어울리는 선종 찾기
- 설계 `docs/superpowers/specs/2026-12-03-sasarok-type-quiz-design.md`, 계획 `docs/superpowers/plans/2026-12-03-sasarok-type-quiz.md`(문항 초안. 리뷰 후 문구 일부를 바꿨으니 실제 문구는 index.html의 `QUIZ`가 기준)
- 홈 선종 칸 `#quiz-cta` → 화면 `#quiz`(`#v-quiz`, `renderQuiz(qs)`), 결과 주소 `#quiz?a=<9자리>` (글자 = 변형(0|1)*4 + 원래 선택지 번호)
- 데이터 `QUIZ`(축 9개 × 장면 2개 × 선택지 4개, `w` 점수, `ev`는 `TYPES` pros/cons 번호, `h` 풀이), 함수 `quizValid`, `quizDraw`, `quizScore`(그 문항들에서 받을 수 있는 최대 점수 대비 %), `quizEvidence`
- 지난 결과 localStorage `sasarok-quiz-v1`(직접 끝낸 결과만, 공유 주소로 연 결과는 저장 안 함). 다른 화면에 갔다 오면 처음부터
- 장단점 문장을 넣거나 빼서 순서가 바뀌면 `QUIZ`의 ev 번호도 고칠 것(테스트 `quiz-data-refs`는 범위만 확인)
- 테스트 `34-v39`(18개), 전체 217/217. 무작위 답에서 1위 분포 9~15%
- 미룬 것: '내가 고른 것'(앞쪽 3개)과 '기대할 것'(전체 축에서 모음)이 1:1로 짝지어 있지 않음, 휴대폰 넘침 테스트는 1번 문항과 결과 하나만 확인

## v3.8.0 (2026-11-27, 커밋 `23989ca`) 디자인 평가 28/40 반영
- 평가 기록: 메인 폴더 `.impeccable/critique/2026-11-26T16-54-33Z__apps-ship-info-index-html.md` (27 → 28)
- 선종 표 기본 정렬 **규모 순**(사용자 결정, v3.4.0의 실습 우선 기본을 되돌림). 표 위 `#sort-seg`(규모 순/실습생 선발 우선) + `#sort-why`, 실습 우선이면 순위 열 '규모 순위'. 주소 기본값 생략 기준도 `rank`
- 표 머리 설명 `<details class="th-explain">`, 홈 `.types-foot`에 '등록만' 풀이
- 휴대폰(≤640) 임금 표 `.wt.wcards` 카드(td `data-l` 라벨), `markOverflow()`가 `.seg-scroll, .type-switch`에 `data-ov` 붙여 끝 흐림. 휴대폰 상단 `.mver` 다시 보임(작게)
- 데스크톱(≥641) 선단 규모·국적·항로 `.fmore`는 `#f-more`로 접힘, 적용 중이면 펼침. 휴대폰 필터 패널은 전부 보임. 표 다른 선종 `typeChips(c, id, 2)` + `.more-t`
- `.bp-home`은 아래로 스크롤하면 `.bp-away`로 비킴, footer 아래 여백 84px, 휴대폰 작은 링크·단추 40px
- 테스트 `33-v38`, 전체 199/199
- 남은 평가 지적(이번에 안 함): 게시판 폼이 다 살아 있음, 회사 화면 '지원 전에 확인할 것' 위치, 등록 선박 표 비중, 히어로 '385곳' 표현, `/` 검색 단축키

## v3.7.0 (2026-11-27, 커밋 `20012e9`)
- BYPASS 카드 오른쪽에 마름모 표지판 로고 `.bp-mark`(bp-home과 같은 SVG, 똑바로(v3.8.1에서 기울기 없앰), `clamp(120px,28cqw,196px)`, 카드 안쪽 폭 420px 이하면 58px 오른쪽 위). 사용자가 세 안(로고·도도 마스코트·새 일러스트) 중 로고 선택
- 히어로 배 움직임 키움: `ship-in` 3.2초·자기 너비 7%, `ship-bob` 4.2~5.8초 주기로 최대 3·4px, 0.7도. 테스트 `v37-bp-mark-no-overlap`, 전체 191/191

## v3.6.0 (2026-11-27, 커밋 `20cb92e`)
- 왼쪽 아래 BYPASS 커뮤니티 바로가기 `.bp-home`(ecdis·seacal과 같은 블록, `</body>` 바로 앞). 테스트 `v36-bp-home`, 전체 190/190

## v3.5.0에서 한 것 (2026-11-27)
- 홈 BYPASS 소개: 왼쪽 열 `.home-main`(선종 + BYPASS) 안으로. 960px 이하에서는 `.home-main,.home-side{display:contents}` + `.bypass{order:1}`로 휴대폰 순서(히어로 → 선종 → 즐겨찾기 → 소식 → 제보 → BYPASS) 유지
- 히어로 B안(배 별도 레이어): `.hero-art.hero-day|hero-night > .hero-stage` 안에 배경판 `hero-*-bg.webp`와 배 4척 `hero-*-ship1~4.webp`(투명 WebP). 무대는 container query 단위로 `object-fit:cover`와 같은 자리(데스크톱 오른쪽 40%, 휴대폰 75% 60%)에 놓임. 배 위치는 원본 그림 픽셀 좌표를 %로 적은 인라인 style
  - 움직임: 그림을 다 받으면(`img.decode()`) `.go` → 배가 2.4초 동안 자기 너비 1.4%만큼 앞으로 밀려 들어오고(`ship-in`), 그 뒤 6.6~9초 주기로 1.5px·0.3도 흔들림(`ship-bob`). `prefers-reduced-motion: reduce`면 움직임 없음
  - 옛 한 장짜리 `hero-day.webp`, `hero-night.webp`는 v3.6.0에서 삭제(사용자 확인)
  - 테스트: `tests/32-v35.test.mjs`, 전체 189/189

## 기본 정보
- 작업 경로: `/Users/turo/Downloads/Claude/bypass/apps/ship_info/` (여기서만 고친다. `~/Downloads/index.html`은 옛 사본)
- 공개 주소: https://teambypass.vercel.app/apps/ship_info/
- 현재 버전: **v3.10.0**. 다음 수정부터 버전을 올린다.
  - 첫째 자리 큰 기능·개편 / 둘째 자리 작은 기능 / 셋째 자리 버그·오타
  - `index.html`의 `const VERSION`과 `PATCH_NOTES` 맨 앞 항목을 같은 커밋에서 함께 고친다
- 제품 기록: `PRODUCT.md` (사용자, 원칙, 지켜야 할 것)
- 설계·계획: `docs/superpowers/specs/2026-11-24-sasarok-home-and-critique-fixes-design.md`, `docs/superpowers/plans/2026-11-24-sasarok-home-and-critique-fixes.md`
- v2.0.0 설계·계획: `docs/superpowers/specs/2026-11-26-sasarok-wage-and-koswec-design.md`, `docs/superpowers/plans/2026-11-26-sasarok-wage-and-koswec.md`

## 꼭 지킬 것
- 다크모드 유지, "개인이 만든 자료 모음이며 회사나 학교와 관계가 없습니다" 고지와 자료 출처 유지
- 제보 게시판은 아직 서버 연결 전: 보내기 단추 비활성, '쓴 내용 복사'만 동작
- 데이터(CO, TYPES, CAP, JOB, NEWS)는 내용 근거 없이 바꾸지 않는다. 후기·숫자를 지어내지 않는다
- 버전 표시: 우측 상단(버전 왼쪽, BYPASS 로고 오른쪽), 최하단 중앙. 버전 5번 누르면 이스터에그 → 패치노트
- 주황 바탕 위 글자는 `#16181d` (흰색 금지, 대비 때문)

## 파일 구조 (index.html 한 파일)
- 화면: 해시 라우팅 `route()` — `#home`, `#type-<id>`, `#co-<이름>`, `#compare`, `#news`, `#board`, `#wage?biz=&sort=`, `#dir?q=&biz=&type=&r=&co=&sort=`(선사 목록 385곳), `#co-<이름>`은 등록 자료만 있는 회사도 연다, `#firm-<id>`는 `#co-`로 넘김, 선종 표 `?more=1`(등록 선박만 있는 회사 묶음 펼침)
- 통합 회사 목록: `uniReady()` → `UNI`(385곳, `{n, co, firm, mgr, types, ships}`), `UNI_BY`, `regOnlyFor(typeId)`, 앱 선종 배정 `shipAppTypes()`(선박별 업종 기준)
- v3 설계·계획: `docs/superpowers/specs/2026-11-26-sasarok-unified-company-design.md`, `docs/superpowers/plans/2026-11-26-sasarok-unified-company.md`
- 새 자료(v2.0.0): `data/wage.json`(선원통계연보 임금, 41KB), `data/koswec.json`(KOSWEC 등록 업체 371곳·3,248척, 257KB). `loadData(name)`로 처음 필요할 때 불러옴, 실패하면 '다시 시도' 단추
  - 원본 PDF: `선사록 자료/`(git 제외). 다시 만들기:
    `python3 -I docs/superpowers/tools/ship_info/build_wage.py "선사록 자료/압축해제)-(최종)_261126_105218 (1).pdf" apps/ship_info/data/wage.json`
    `python3 -I docs/superpowers/tools/ship_info/build_koswec.py "선사록 자료/KOSWEC_업체_선박정보_2026-11-26.pdf" apps/ship_info/data/koswec.json`
    `python3 -I docs/superpowers/tools/ship_info/check_data.py apps/ship_info/data`
  - 앱 선종 ↔ 통계·KOSWEC 선종 대응은 `TYPE_MAP` 한 곳. 앱 선사 ↔ KOSWEC 업체는 `build_koswec.py`의 `APP_NAME`(39곳), 관리선사 연결은 `MANAGED_BY`(3곳)
- 필터 주소: `#type-container?kind=owner&fleet=m&foreign=0&cadet=1&reserve=1&q=..&r=미주,유럽&sort=name|fleet|job`
  - `filterQuery()`, `applyQuery()`, `syncHash()`(replaceState)
  - 선종을 옮기면 회사 구분·국적·실습생·예비역만 유지 (`resetTypeOnly()`)
- 필터 정의 한 곳: `FILTERS` 배열 (거르기 + 빈 결과 원인 안내 `emptyHint()`)
- 정렬: `SORTS`, `state.sort`
- 신뢰 표시: `capTag(k)` (p 보도=꽉 참, c 환산=실선, e 추정=점선)
- 저장 키: `sasarok-theme-v1`, `sasarok-fav-v1`, `sasarok-cmp-v1`(비교 목록), sessionStorage `sasarok-last-type`, `sasarok-from-table`
- 해운 소식: 파일 안 기사 40건 + Supabase 함수 `ship-news`(supabase/functions/ship-news, SQL 038)가 하루 한 번 모은 소식. 브라우저 캐시 `sasarok-news-cache-v2`(6시간, 90일·500건 누적, `?since=` 증분). 함수 테스트: `node --test docs/superpowers/tests/ship_info/fn/`
  - **함수 배포는 사용자가 BYPASS Supabase 프로젝트(itzdjdgjqcpmxdfssfel)에서 직접**: SQL 038 실행 → Edge Function `ship-news` 붙여 넣기·Deploy·Verify JWT 끔. 붙여 넣을 파일 사본: `선사록 자료/supabase-ship-news/`. 2026-11-26 21시 배포 완료·동작 확인(첫 수집 150건)
- 그림: `assets/hero-day.webp`(1376×614), `assets/hero-night.webp`(1024×457), 테마에 맞는 것만 `heroSrc()`로 불러옴

## 그림 출처
- 낮: 안티그래비티 생성 (conversation `a29f68dd-d387-41b0-ac7b-f5f5961d588b`)
- 밤: 안티그래비티 이미지 한도 소진(2026-11-24 기준 약 107시간 뒤 초기화, 11월 28일 저녁쯤)으로 Gemini 웹에서 생성
  - Gemini 채팅 이름: **"선사록 다크모드 야간 배너 생성"**
  - 자동 다운로드가 안 돼 미리보기 크기(1024×572)를 씀. 더 선명하게 하려면 그 채팅에서 '원본 크기 다운로드'로 받아 교체
- 두 그림 모두 아래 20%를 잘랐음 (밤 그림 오른쪽 아래 Gemini 워터마크 제거)
- v3.5.0 레이어(2026-11-27): 안티그래비티 이미지 한도 소진(약 44시간 뒤 초기화)으로 Gemini 웹 **"선사록 다크모드 야간 배너 생성"** 채팅에서 이어서 생성. 낮·밤 각각 ① 배를 지운 배경판 ② 배만 남기고 나머지를 #00FF00로 칠한 마스크(1552×688)
  - 배경판은 원본 크기로 줄이고 오른쪽 아래 Gemini 워터마크 자리를 왼쪽 바다로 덮음 → `hero-*-bg.webp`
  - 배는 마스크 모양대로 **원본 그림 픽셀**을 잘라 냄(밤 마스크는 크레인까지 남겨서 낮 마스크와 겹치는 곳만 씀) → `hero-*-ship*.webp`
  - 만드는 스크립트: `docs/superpowers/tools/ship_info/split_hero.py <폴더> <원본.png> <이름> [낮key.png]` (폴더에 plate.png, key.png 필요)

## 점검 방법
```sh
cd /Users/turo/Downloads/Claude/bypass
python3 -I -m http.server 8765 --bind 127.0.0.1 --directory .   # 저장소 루트를 띄움 (따로 켜 둘 것)
node docs/superpowers/tests/ship_info/run.mjs                    # 전체 183개, 마지막 결과 183/183 (lib.mjs가 실제 ship-news 요청을 404로 막음)
# 8765를 다른 세션이 쓰고 있으면: 다른 포트로 띄우고 SASAROK_BASE=http://127.0.0.1:8766/apps/ship_info/index.html 를 앞에 붙인다
node docs/superpowers/tests/ship_info/run.mjs 10                 # 파일 번호로 일부만
node docs/superpowers/tests/ship_info/shots.mjs <폴더> '#home' '#type-lng'   # 1440·390 × 라이트·다크 캡처
```
- playwright-core 위치: `/Users/turo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core` (npx 캐시라 지워지면 `lib.mjs` 경로를 고쳐야 함)
- 디자인 검사: `/impeccable critique index.html` (점수 기록 29 → 30/40), `impeccable detect --json <URL> --viewport 390x844`

## 다음에 손볼 후보 (아직 안 한 것)
- 디자인 평가 기록: 루트 `.impeccable/critique/2026-11-26T14-57-40Z__apps-ship-info-index-html.md`(27/40). v3.4.0에서 전부 반영함. 다시 `/impeccable critique apps/ship_info/index.html`로 점수 확인할 것
- 휴대폰 상단 바에서 버전 표기가 숨겨짐(`.mver` 520px 이하 숨김, 하단엔 있음): 다른 세션이 BYPASS 공통 모양으로 맞춘 것이라 그대로 둠
- 홈 2열 높이 차: 옆 칸(즐겨찾기·소식·제보)이 더 길어 고정하지 않음
- 홈 회사 수는 `REG_ONLY_COUNT`·`UNI_TOTAL` 상수(첫 화면에서 koswec.json을 안 받으려고). koswec.json을 새로 만들면 테스트 `home-type-counts`가 실패하니 상수를 고칠 것
0. 해운 소식 후속: 영어 매체(Seatrade, Splash247, gCaptain)+한국어 요약 번역은 보류(사용자, 2026-11-26; Claude Haiku 또는 Gemini API 키 필요). 매체별 필터는 하지 않기로 함(사용자, 2026-11-26). 기사 묶기 낱말 기준은 `NEWS_STOP`·`sameStory()`, 새 소식 기준 시각은 localStorage `sasarok-news-visit-v1`
1. 비교에 담을 때 화면에 보이는 반응이 상단 숫자뿐: 휴대폰 하단에 "선사 2/5 · 비교 보기" 고정 바
2. 표 머리 설명(TEU, dwt 등)이 `title` 툴팁에만 있어 휴대폰·키보드로 못 봄
3. 비교 화면: '전체 비우기', 원래 표로 돌아가는 길, "다른 점만 보기"
4. `.cmp-tabs`가 `role="tablist"`인데 단추에 `role="tab"`이 없음 (`aria-pressed` 사용)
5. 선종 화면에서 Tab을 38번 눌러야 표에 닿음: '결과로 건너뛰기' 링크
6. 홈 BYPASS 소개 카드가 여전히 길다 (푸터로 줄일지 사용자 판단 필요)
7. 선사 상세 '개요' 첫 문장이 아래 목록과 겹치는 회사가 있음 (예: HMM 2030년 166척) — 데이터 정리
8. 데스크톱 홈 히어로 높이(최대 420px)를 360px쯤으로 줄이면 선종 목록이 더 보임
9. 디자인 검사 잔여: 홈·선사 상세 2열 높이 차(배치 특성), 제보 화면 상자 안 상자(라디오 묶음·견본, 대체로 오탐)
10. 서버 연결이 생기면: 해운 소식 `NEWS_FEED.url`, 제보 게시판 저장·BYPASS 로그인

## v3.11.0 (2026-12-03, 커밋 36773bd)
- 선종 찾기 15문항: 새 축 tech(새 기술과 신연료)·weather(날씨와 조선)·move(첫 배와 다음 배)를 career 앞에 추가(career는 동점 처리 때문에 맨 끝 유지). 답 코드 15글자, 옛 12글자 코드는 시작 화면으로.
- 모호한 문항 정리: pay A 질문, market A 질문·선택지, home B·sched A 답, 몇몇 질문 문구.

## v3.12.0 + 선종 테스트 v1.0.0 (2026-12-04, 커밋 6d547c7)
- 선종 찾기를 별도 앱 /apps/ship_test/ 로 옮김(사용자 C안). 선종 장단점은 apps/ship_info/data/types.js(window.SHIP_TYPES) 공용 파일, 선사록은 const TYPES = window.SHIP_TYPES.
- 선사록: 홈 카드 href=/apps/ship_test/, #quiz는 새 앱으로 location.replace. 퀴즈 코드·CSS·#v-quiz 삭제.
- 새 앱: index.html + quiz-data.js(SHIP_QUIZ 축 15·장면 40, SHIP_GROUPS 6묶음) + assets(hero.webp, m-<id>.webp, og.jpg — Gemini 웹 생성, 안티그래비티 한도). 12문항 추첨(묶음마다 1축 이상, career 마지막), 결과 #r=24글자. 저장 키 shiptest-last-v1.
- 테스트: docs/superpowers/tests/ship_info/tests/40-ship-test.test.mjs(앱), 34-v39(선사록 입구·넘기기). 선택지·풀이 금지어 목록(BANNED)으로 선종 이름 노출을 막는다.

## 선종 테스트 v2.0.0~v2.0.1 + 선사록 v3.12.2~v3.12.3 (2026-12-08~09, 커밋 f14e43f..50e7605)
- 선종 테스트(/apps/ship_test/)를 배와 관계없는 일상 질문판으로 바꿈(사용자 요청: MBTI처럼 가벼운 질문, 18문항 유지, 문항 풀 50개 이상, 옛 링크 유지).
  - quiz-data.js: SHIP_TRAITS(성향 14개, 성향마다 선종 배점 w와 근거 ev=types.js 장단점 번호) + SHIP_QUIZ 60문항(6묶음×10, 선택지는 tr 성향 점수만). compileQuiz()가 선택지별 w·ev 계산.
  - 한 판: 묶음마다 3문항 = 18문항. 결과 코드 'd'+36글자(문항 번호×4+답, 36진수 2글자) → 문항은 324개까지. **문항 순서가 링크 번호**라 순서 바꾸지 말고, 새 문항은 맨 뒤에, 고칠 땐 문구만.
  - 옛 결과 링크(24·36글자)는 quiz-data-v1.js(SHIP_QUIZ_V1, 고치지 않음)로 옛 결과 그대로 연다. 풀이 저장 키 shiptest-run-v2(v1 키는 열 때 지움), 내 기록 shiptest-mine-v1(옛·새 코드 섞임).
  - 결과에 '내 답에서 / 이 결과에서(친구 링크) 많이 나온 성향' 세 개.
  - 균형 기준(시험 v2-balance): 무작위 2만 판에서 선종별 1위 1000~4000, 페르소나 900판 중 틀림 90 이하. 배점 바꾸면 이 시험부터 돌릴 것.
  - v2.0.1: 문항·보기 25곳 문구 다듬음, 성향 이름 그때그때·함께하기·새것 찾기, 중복 문항 든 풀이 기록 거부.
  - 남은 점: '함께하기' 성향은 시멘트선에만 점수(선사록 근거가 cement p5뿐이라 억지로 안 붙임).
  - 설계·계획: docs/superpowers/specs/2026-12-08-ship-test-daily-design.md, plans/2026-12-08-ship-test-daily.md, 흐름도 docs/superpowers/diagrams/2026-12-08-ship-test-daily-flow.html. 시험 45-ship-test-v2(18개), 40·41·43 수정. 전체 279개.
- 선사록 v3.12.2: 홈 선종 테스트 카드 문구 '18문항 · 약 5분 · 일상 질문'. v3.12.3: 히어로 자동차운반선(hero-day/night-ship3.webp)을 둥근 유선형(청록/남색 투톤)으로 교체. 안티그래비티로 #00FF00 배경 생성 후 초록 빼고 345px/259px webp. PC에선 히어로 아래가 잘려 이 배가 절반만 보임(예전과 같은 자리, 올릴지 사용자 판단 대기).
- 시험 팁: 부하가 높으면(load 10 이상) 시간 초과 실패가 몰림 → 실패한 파일만 `node run.mjs <번호>`로 다시. 포트는 다른 세션과 겹치면 8793 등.
- 푸시가 macOS 키체인(git-credential-osxkeychain)에서 멈추면: `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin HEAD:main`.

## v3.13.0 표 정렬 (2026-12-10, 브랜치 ship-info-sort → main)
- 사용자 결정: 비교 표(.cmp)는 정렬 제외, 머리글 3단계(첫 클릭 = 기본 방향: 숫자 큰 순·글자 가나다, 둘째 반대, 셋째 원래 순서), 21직책 표도 정렬(합계·해기사 계·부원 계 tr.tot는 위 고정), A·B 추가.
- 공통부(index.html '표 정렬 (v3.13.0)' 절): sortCmp(빈 값 늘 아래, Intl.Collator ko numeric → 숫자·한글·영문 순), sortNext, cellVal(data-v 우선, 숫자+단위), sortBarHtml(휴대폰 ≤640px 정렬 선택 칸), tblSortInit/tblApply(그려 둔 표 data-sort-key: ws 총괄, tw 선종 화면 임금, cw 회사 화면 임금, sub 21직책; tr.wdet는 앞줄에 붙어 다님, 정렬 기억 TBL_SORT, sub는 기억 안 함).
- 데이터로 다시 그리는 표: 선사 표 state.sort+state.rev(주소 rev=1, SORT_VAL/SORT_DESC, rank 클릭은 기본↔반대, 휴대폰 '다른 정렬' #reg-sort-sel), 임금 주표 sort=name|열|vessels & rev=1(total 클릭은 기본↔반대, [data-wsort-sel]), 선종 화면 등록 업체 regSort(선종 바뀌면 초기화, '이 선종'이 기본 열).
- A 회사 화면 등록 선박: coShip {f,k,g,s,only,open}, #co-ships-box만 다시 그림, 묶기 none/type/biz/flag(묶음은 척수 많은 순, tr.grp), 선종만 보기 칩 data-coship-only, 열 data-ssort, 접힘은 배 10척 기준.
- B 선사 목록 #dir-sort: ships|tsel(고른 선종 척수, 선종 없으면 비활성·ships로)|name|biz|region(기타 맨 뒤), 둘째 기준 등록 척수.
- 계획: docs/superpowers/plans/2026-12-10-ship-info-table-sort.md, 시험 46-v313-sort(18개).
