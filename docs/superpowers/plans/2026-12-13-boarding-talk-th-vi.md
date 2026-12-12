# 보딩톡 태국어·베트남어 추가 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 보딩톡에 태국어(th)와 베트남어(vi) 팩을 일본어·중국어 팩과 같은 틀(210문장 7묶음 코스, 문자 익히기, 치트시트, 오답노트, 현지 정보, 탑승권)로 추가한다.

**Architecture:** 언어 데이터는 지금처럼 `LANGUAGE_PACKS` 한 줄 JSON에 팩 두 개를 더한다. 코드 안에 `state.lang === 'zh'`로 갈라 둔 10곳을 팩이 스스로 밝히는 설정(`charTabs`, `ui`)으로 바꿔, 새 언어가 코드 분기 없이 들어오게 한다. 태국어 말끝(ครับ/ค่ะ)은 문장에 자리표시를 두고 불러올 때 채운다.

**Tech Stack:** 한 파일 HTML·바닐라 JS(`apps/passport-snap/index.html`), 브라우저 음성 합성(th-TH, vi-VN), 검사는 Node 스크립트와 ego-browser.

**Spec:** 별도 설계 문서 없음. 사용자 요청(2026-12-13) "태국어랑 베트남어도 방식이랑 기본 틀은 기존 거를 동일하게"가 기준이다. 아래 "정할 것"의 답이 오면 이 계획에 반영한다.

## 정할 것 (사용자 답을 받을 항목)

1. **태국어 말끝 ครับ(남성)/ค่ะ(여성).** 추천은 치트시트 위에 "말끝: 남성 ครับ / 여성 ค่ะ" 선택을 두고 문장 전체에 바로 반영하는 방식이다. 다른 길은 "ขอบคุณครับ/ค่ะ"처럼 둘 다 적는 것인데, 음성이 빗금까지 읽고 문장이 길어진다. 이 계획은 선택 방식으로 쓴다. 기본값은 처음 태국어를 고를 때 한 번 묻는다.
2. **도착 도시.** 추천은 태국 방콕(BKK, 수완나품), 베트남 다낭(DAD)이다. 한국인 여행객이 가장 많이 가는 곳이다. 하노이(HAN)를 원하면 탑승권과 도착 안내만 바뀐다.

## Global Constraints

- 한 파일 구조 유지. 팩 데이터는 `const LANGUAGE_PACKS = ` 한 줄 JSON, 직렬화는 `json.dumps(d, ensure_ascii=False, separators=(',',':'))`. 고친 뒤 다시 읽어 같은 문자열이 나오는지 확인한다.
- 편집 스크립트는 `const PATCH_NOTES` 앞쪽 코드만 바꾸고, 바꿀 문자열이 정확히 한 번 나오는지 단언한다.
- 팩마다 문장 210개, id 1~210, 묶음(cat) 0~6에 30개씩, 묶음 이름·설명은 일본어 팩과 같다.
- 필드 이름은 기존 그대로 쓴다. `jp` = 현지어 문장, `kana` = 로마자 표기(태국어는 성조 표시 로마자, 베트남어는 `jp`와 같은 값을 넣어 화면에서 자동으로 숨김), `ko` = 한글 발음, `mean` = 한국어 뜻, `tip` = 해요·습니다체 한 문장.
- 한글 발음 `ko`는 한글·공백·문장부호만. 베트남어는 표준(하노이) 발음 기준, 태국어는 방콕 표준어 기준.
- 베트남어 높임: 나는 `tôi`. 상대를 부르는 말은 되도록 빼고, 꼭 필요하면 `anh/chị`를 쓰고 팁에 설명한다. 공손한 끝말 `ạ`는 자연스러운 곳에만.
- 태국어 말끝 자리표시: 평서문 끝 `{p}`(ครับ/ค่ะ), 의문문 끝 `{q}`(ครับ/คะ). `kana`·`ko`에도 같은 자리표시를 둔다(`{p}` → khráp/khâ, 크랍/카, `{q}` → khráp/khá, 크랍/카).
- 현지 정보(입국 조건, 긴급 번호, 전압, 면세)는 구현하는 날 공식 출처로 다시 확인하고 본문에 "2026년 12월 확인"을 단다. 출처 URL은 PATCH_NOTES가 아니라 커밋 메시지에 적는다.
- 그림 파일(입국 도장)은 안티그래비티(agy)로 만든다. 한도가 차면 ego-browser로 Gemini 웹 한 채팅에서 만든다.
- 버전: 공통 코드 정리는 2.18.0(작은 기능), 두 언어 공개는 3.0.0(큰 기능). 버전을 올릴 때마다 같은 커밋에 PATCH_NOTES를 쓴다.
- 화면 검수는 ego-browser 한 탭에서 화면 크기만 바꿔 한다(360, 390, 1440).
- 화면 문구(팁, 현지 정보 본문, 패치노트)는 humanize-korean light로 한 번 거르고 변경률 30% 미만을 지킨다.
- 커밋 전 `git status -sb`, 푸시 전 `git fetch` 후 rebase. `.DS_Store`, `.claude/`, `.impeccable/`는 건드리지 않는다.

## Review Focus

1. 태국어는 띄어쓰기 없이 길게 이어진다. 360px 화면의 크게 보기 카드와 치트시트 줄에서 가로 넘침 없이 줄이 바뀌어야 한다. Task 2의 화면 검사에서 넘침 0을 단언한다.
2. 태국어 윗·아랫 부호(่ ้ ุ ู)와 베트남어 겹부호(ệ, ở, ữ)가 좁은 줄 간격이나 `overflow:hidden`에 잘리면 안 된다. Task 2·3에서 큰 글자 요소의 글자 상자 높이가 요소 높이 안에 드는지 단언한다.
3. 기기에 태국어·베트남어 음성이 없을 때(윈도우 기본 설치) 지금처럼 안내 토스트가 한 번 뜨고 앱은 멈추지 않아야 한다. Task 1에서 음성 목록이 빈 경우를 단언한다.
4. 베트남어 검색은 부호 없이 쳐도 찾아져야 한다("cam on" → "Cảm ơn"). Task 4에서 단언한다.
5. 일본어·중국어로 공부하던 사람의 기록(완료 DAY, 오답노트, ★)은 그대로 남아야 한다. Task 1과 Task 5에서 기존 저장값을 넣고 열어 확인한다.

---

### Task 1: 언어 분기 걷어내기 (2.18.0, main에 바로)

화면은 바뀌지 않는다. 새 팩이 코드 수정 없이 들어올 자리를 만든다.

**Files:**
- Modify: `apps/passport-snap/index.html` (CSS 글꼴 변수 80~103행 부근, `loadStore`, `currentLangTag`, `speakText`, `selectLanguage`, `syncCharSubTabs`, `switchCharTab`, `renderCharContent`, `startCharQuiz`, `renderHelp` 문자 문장, `renderLanguageHeadings`)
- Create: `docs/superpowers/tests/passport-snap-packs.mjs` (Node, 팩 데이터 검사)
- Create: `docs/superpowers/tests/passport-snap-ui.mjs` (ego-browser, 화면 검사. 스크래치패드의 `check.mjs`를 옮겨 오고 TaskSpace 번호는 인수로 받는다)

**Interfaces:**
- Produces: 팩 필드 `charTabs: [{ key: 'hiragana'|'katakana'|'kanji', label: string, layout: 'grid'|'cards' }]`, `ui: { charsTitle, charsSub, specsTitle, specsSub, helpChars }`(helpChars는 `{n1}` 같은 자리 없이 완성된 문장), `fontVar: '--font-ja'` 같은 CSS 변수 이름.
- Produces: `charTabsOf(code = state.lang): Array` 첫 탭이 기본 탭. `defaultCharTab(code): string`.
- Produces: `node docs/superpowers/tests/passport-snap-packs.mjs` 종료 코드 0이면 통과.

- [ ] **Step 1: 데이터 검사 스크립트 작성.** 활성 팩마다 아래를 단언한다.
  - 문장 210개, id 1~210 중복 없음, cat별 30개, `jp`·`ko`·`mean`·`tip` 빈 값 없음, `ko`는 `/^[가-힣\s?!.,~·()0-9/]+$/`.
  - `categories` 7개 이름이 일본어 팩과 같음.
  - `charTabs`가 있고 각 `key`의 배열이 비어 있지 않음, 문자 항목마다 `char`와 `ko`가 있음.
  - `specs` 11개, `svg`가 기존 그림 이름 집합(`entry, payment, voltage, traffic, escalator, dining, tax, emergency, etiquette, water, onsen, hotel`) 안, `phraseIds`가 실제 문장 id, `facts.rows[].spec`이 실제 spec id, 긴급 spec에 `contacts` 1개 이상.
  - 팩 `ui` 다섯 키가 모두 있음.
  - th 팩: 모든 `jp`에 태국 문자(`฀-๿`)가 있고 `{p}`/`{q}`가 문장 끝에만 있음. vi 팩: 태국·한자 문자 없음.
- [ ] **Step 2: 실행해서 실패 확인.** `node docs/superpowers/tests/passport-snap-packs.mjs` → ja·zh에 `charTabs`, `ui`가 없어 실패.
- [ ] **Step 3: ja·zh 팩에 설정 추가.** ja `charTabs`: 히라가나(grid), 가타카나(grid), 여행 필수 한자(cards). zh: 기초 문자·성조 `katakana`(cards), 여행 필수 간체자 `kanji`(cards). `ui` 문구는 지금 `renderLanguageHeadings`와 도움말에 박힌 문장을 그대로 옮긴다. `fontVar`는 `--font-ja`, `--font-zh`.
- [ ] **Step 4: 코드 분기 교체.** 위 함수들의 `state.lang === 'zh'`/`'ja'` 비교를 `charTabsOf`·`pack.ui`·`pack.speechLang`으로 바꾼다. `layout === 'cards'`면 지금 중국어 기초 문자처럼 카드 격자, `grid`면 오십음도 표. `:lang()` 글꼴 규칙은 팩의 `fontVar`로 `document.documentElement`에 `--font-target`을 걸어 한 규칙으로 처리한다. 저장된 `charTab`이 그 팩에 없으면 `defaultCharTab`으로.
- [ ] **Step 5: 검사 통과 확인.** 데이터 검사 종료 코드 0. `grep -c "state.lang === 'zh'\|state.lang === 'ja'\|code === 'zh'\|code === 'ja'" apps/passport-snap/index.html` → 0.
- [ ] **Step 6: 화면이 그대로인지 확인.** 고치기 전 파일과 고친 파일을 ja·zh × 360/1440에서 열어 문자 탭 이름, 제목, 도움말 문자 문장, 문자 퀴즈 제목 텍스트를 비교해 모두 같음. 음성 목록을 비운 상태(`speechSynthesis.getVoices = () => []`)에서 듣기를 눌러 토스트 1회, 오류 0. 넘침·오류·줄바꿈 0.
- [ ] **Step 7: 기존 기록 확인.** ja 완료 DAY 2개, 오답 3개, ★ 2개를 넣은 저장값으로 열어 그대로 보이는지 확인.
- [ ] **Step 8: 2.18.0으로 올리고 커밋·푸시, 사이트 버전 확인.** 패치노트: "새 언어를 붙이기 쉽게 내부 정리(화면 변화 없음)".

### Task 2: 태국어 팩 (브랜치 `passport-snap-th-vi`)

**Files:**
- Modify: `apps/passport-snap/index.html` (`LANGUAGE_PACKS.th`, `TRIPS.th`, 말끝 선택 UI·저장)
- Test: `docs/superpowers/tests/passport-snap-packs.mjs`, `passport-snap-ui.mjs`

**Interfaces:**
- Consumes: Task 1의 `charTabs`, `ui`, `fontVar`.
- Produces: `resolvePolite(pack: object, particle: 'khrap'|'kha'): void` 원본 `jpT/kanaT/koT`(불러올 때 `jp/kana/ko`에서 복사)로부터 `jp/kana/ko`를 채운다. 저장은 `store.langs.th.particle`.

- [ ] **Step 1: 팩 상태를 `status: 'hidden'`으로 받는 처리 추가.** `renderLangDropdown`이 `hidden`은 목록에서 뺀다. 브랜치 미리보기에서는 `?lang=th`로만 열린다.
- [ ] **Step 2: 실패하는 검사 확인.** 빈 th 팩 뼈대(`code: 'th', speechLang: 'th-TH', name: '태국어', flag: '🇹🇭', country: '태국'`)를 넣고 데이터 검사를 돌려 실패를 본다.
- [ ] **Step 3: 문장 210개 작성.** 일본어 팩의 `mean` 210개를 같은 id·cat 순서로 원문 삼아 태국어로 옮긴다. 일본에만 있는 상황(신칸센, 온천, 교반, 일본어 메뉴판 등)은 태국 여행에 맞는 같은 묶음 문장으로 바꾼다(예: 툭툭 흥정, 그랩 호출, 사원 복장, 마사지 세기). 바꾼 id 목록을 커밋 메시지에 남긴다.
- [ ] **Step 4: 문자 탭 두 개 작성.** `katakana` 칸에 "기초 자음 20자"(자주 보는 자음, `romaji`·`ko`·`tip`에 자음 계급과 소리), `kanji` 칸에 "여행 표지 단어 24개"(ทางเข้า 입구, ทางออก 출구, ห้องน้ำ 화장실 등, 일본어 한자 탭과 같은 `category` 이름). `charTabs` 둘 다 `cards`.
- [ ] **Step 5: 현지 정보 11개와 도착 안내 작성.** spec id: `entry`(TDAC 디지털 입국 신고서, 무비자 일수), `payment`(바트, QR 결제, 현금), `voltage`, `traffic`(왼쪽 통행, BTS·MRT, 그랩), `dining`(팁, 매운 정도), `tax`(VAT 환급), `emergency`(관광경찰 1155, 경찰 191, 구급 1669, 소방 199), `etiquette`(왕실, 사원 복장, 머리 만지지 않기), `water`, `hotel`(보증금), `navigation`(svg `escalator`, 길 묻기). 숫자와 제도는 Global Constraints대로 공식 출처로 확인한다. `facts`: "방콕 도착 안내", `tz: 'Asia/Bangkok'`, "한국보다 2시간 느려요", 도시 6곳(방콕 수완나품, 푸껫, 치앙마이, 코사무이, 끄라비, 파타야(우타파오)) 비행시간.
- [ ] **Step 6: 말끝 선택.** `resolvePolite` 구현, 치트시트·문자 화면 위에 th일 때만 "말끝: 남성 ครับ / 여성 ค่ะ" 두 버튼(`aria-pressed`). 처음 th를 고르면 이 선택을 띄운다. 바꾸면 `renderAll()`.
- [ ] **Step 7: 탑승권.** `TRIPS.th = { to: { code: 'BKK', city: 'BANGKOK' }, accent: '#2f5a9e', accentSoft: '#e8eef8', accentDark: '#1f3d6e', stamp: 'assets/stamp-th.webp' }`. 강조색은 흰 바탕 대비 4.5:1 이상인지 계산해 확인한다. 도장 그림은 Task 4에서 만들고 그전에는 `stamp-default.webp`.
- [ ] **Step 8: 내용 검수(새 서브에이전트).** 원문을 모르는 검수자에게 th 팩 JSON과 체크리스트를 준다: 태국 사람이 실제로 쓰는 말인지, 말끝 자리표시가 맞는 자리인지, 성조 로마자와 한글 발음이 맞는지, 뜻이 `mean`과 같은지, 현지 정보가 2026년 12월 기준인지. 지적을 모두 고치거나 고치지 않는 이유를 커밋 메시지에 적는다. 무작위 30문장은 공개된 태국어 회화 자료와 웹으로 한 번 더 대조한다.
- [ ] **Step 9: 검사.** 데이터 검사 통과. 화면 검사: th × 360/390/1440, 모든 화면·학습·퀴즈·도움말에서 넘침·오류·줄바꿈 0, Review Focus 1·2(부호 잘림) 단언, 말끝을 바꾸면 치트시트 첫 줄 끝이 ครับ↔ค่ะ로 바뀜.
- [ ] **Step 10: 브랜치에 커밋·푸시.** Vercel 미리보기 주소에서 `?lang=th`로 한 번 연다.

### Task 3: 베트남어 팩 (같은 브랜치)

**Files:** Task 2와 같음(`LANGUAGE_PACKS.vi`, `TRIPS.vi`).

**Interfaces:**
- Consumes: Task 1 설정, Task 2의 `status: 'hidden'` 처리.

- [ ] **Step 1: 빈 vi 뼈대로 검사 실패 확인.** `code: 'vi', speechLang: 'vi-VN', name: '베트남어', flag: '🇻🇳', country: '베트남'`.
- [ ] **Step 2: 문장 210개 작성.** Task 2 Step 3과 같은 방식. 베트남 상황 예: 오토바이 길 건너기, 그랩, 쌀국수 고수 빼기, 흥정. `kana`에는 `jp`와 같은 값.
- [ ] **Step 3: 문자 탭 두 개.** `katakana` 칸 "성조와 특수 문자"(성조 6개 ma má mà mả mã mạ, 특수 글자 ă â đ ê ô ơ ư, 모두 13개), `kanji` 칸 "여행 표지 단어 24개"(Lối vào, Lối ra, Nhà vệ sinh 등). 둘 다 `cards`.
- [ ] **Step 4: 현지 정보 11개와 도착 안내.** `entry`(무비자 체류 일수, 전자비자), `payment`(동, 0이 많은 지폐 구분, QR), `voltage`, `traffic`(오른쪽 통행, 오토바이, 길 건너는 법), `dining`, `tax`(공항 VAT 환급), `emergency`(경찰 113, 소방 114, 구급 115), `etiquette`, `water`, `hotel`(여권 맡김·숙박 신고), `navigation`. `facts`: "다낭 도착 안내", `tz: 'Asia/Ho_Chi_Minh'`, "한국보다 2시간 느려요", 도시 6곳(다낭, 하노이, 호찌민, 나트랑(깜란), 푸꾸옥, 달랏).
- [ ] **Step 5: 탑승권.** `TRIPS.vi = { to: { code: 'DAD', city: 'DA NANG' }, accent: '#17807a', accentSoft: '#e3f3f1', accentDark: '#0f5752', stamp: 'assets/stamp-vi.webp' }`, 대비 4.5:1 확인.
- [ ] **Step 6: 내용 검수(새 서브에이전트).** Task 2 Step 8과 같은 체크리스트에 높임말(tôi, anh/chị, ạ) 항목을 더한다.
- [ ] **Step 7: 검사.** Task 2 Step 9와 같은 범위를 vi로. 겹부호 잘림 단언.
- [ ] **Step 8: 브랜치에 커밋·푸시.**

### Task 4: 도장 그림, 글꼴, 검색

**Files:**
- Create: `apps/passport-snap/assets/stamp-th.webp`, `stamp-vi.webp`
- Modify: `apps/passport-snap/index.html` (`--font-th`, `--font-vi`, 검색 정규화)

**Interfaces:**
- Produces: `foldMarks(s: string): string` NFD로 나눈 뒤 결합 부호를 지우고 `đ→d`, 소문자로. 치트시트 검색이 질의와 문장 양쪽에 쓴다.

- [ ] **Step 1: 실패하는 검사.** vi에서 치트시트 검색에 `cam on`을 넣으면 "Cảm ơn" 줄이 1개 이상이어야 한다. 지금은 0개라 실패.
- [ ] **Step 2: `foldMarks` 구현과 검색 연결.** 같은 검사 통과, ja·zh 검색 결과 수는 그대로.
- [ ] **Step 3: 글꼴 변수.** `--font-th: "Thonburi", "Leelawadee UI", "Noto Sans Thai", sans-serif;` `--font-vi: -apple-system, "Segoe UI", "Helvetica Neue", "Noto Sans", sans-serif;` 태국어 큰 글자는 `line-height` 1.5 이상.
- [ ] **Step 4: 도장 그림(agy).** 지금 `stamp-ja`·`stamp-zh`와 같은 크기·형식·질감으로, 태국은 방콕 사원 지붕 실루엣, 베트남은 다낭 용다리 또는 호이안 등불 실루엣을 넣은 입국 도장. 이전 지시문 `~/작업/passport-snap-assets/agy-stamps.json`을 참고해 같은 조건(배경 투명, 정사각, 글자는 BANGKOK/DA NANG와 날짜 자리만)으로 지시한다. 원본은 `~/작업/passport-snap-assets/`, webp 변환본은 assets에. 파일을 직접 열어 확인한다.
- [ ] **Step 5: 검사와 커밋·푸시(브랜치).** 탑승권에서 도장이 기존 두 언어와 같은 크기로 보이는지 1440·390 화면 캡처로 확인.

### Task 5: 공개 (3.0.0)

- [ ] **Step 1: th·vi `status: 'active'`.** 언어 목록에 네 언어가 나오고 각각 고를 수 있다.
- [ ] **Step 2: 문구 정리.** 새 팁·현지 정보 본문을 humanize-korean light로 거르고 변경률 30% 미만. 앱 소개 문구(타이틀·OG 설명)에 언어 이름이 박혀 있으면 네 언어 기준으로 바꾼다.
- [ ] **Step 3: 전체 화면 검사.** 네 언어 × 360/390/1440, 모든 화면, 넘침·오류·줄바꿈 0, impeccable detect 새 지적 0. Task 1 Step 7의 기존 기록 확인을 다시 한다.
- [ ] **Step 4: 문서.** PRODUCT.md 지원 언어, DESIGN.md에 "언어 팩 추가 방법(charTabs, ui, fontVar, TRIPS, 도장)" 절.
- [ ] **Step 5: 3.0.0, 패치노트, main에 합치고 푸시.** 사이트에서 `const VERSION = '3.0.0'`과 언어 목록 네 개를 확인한다.

## 위험과 대응

- 문장 정확도: 원어민 확인이 없다. 서브에이전트 검수 1회와 웹 대조 30문장으로 줄이지만 남는 위험이 있다. 공개 뒤 이상한 문장을 알려 주면 바로 고친다.
- 파일 크기: 지금 약 416KB, 두 팩을 더하면 약 570KB. 한 파일 구조를 유지할 만한 크기로 본다.
- 음성: 윈도우 기본 설치에는 태국어·베트남어 음성이 없을 수 있다. 기존 안내 토스트로 알린다.
- 기존 스킬: skills.sh에서 태국어·베트남어 회화 데이터용으로 쓸 만한 스킬을 찾지 못했다(가장 큰 것이 설치 246회의 태국어 문체 스킬). 설치하지 않는다.
