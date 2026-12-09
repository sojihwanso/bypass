# MARPOL 위키 기말 개편 (v2.0.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/wiki/marpol/`을 기말고사(6~12강) 중심으로 개편한다. 새 부속서·코드·협약 문서와 퀴즈·서술형을 넣고, 중간고사 내용은 접고, 개인정보·강의 출처는 없애고, 문장을 교정한다.

**Architecture:** 지금처럼 `wiki/marpol/index.html` 한 파일(데이터 `DOCS`·`MQ_RAW`·`ESSAY` + 뷰 함수)을 유지한다. 새 문서는 강의별 조각 파일(스크래치 `frag/L06.js`…)로 만든 다음 `DOCS` 배열에 합친다. 문서마다 `ex:"mid"|"fin"` 범위 표시를 달아, 목록·홈·퀴즈·시험 화면에서 기말을 먼저 보여 주고 중간은 `<details>`로 접는다.

**Tech Stack:** 순수 HTML/CSS/JS(빌드 없음), Vercel 정적 배포, 검증은 Node(구문)·Playwright.

**근거 자료:** 강의 원문 `~/Desktop/대학/3-2/시험 요약노트/기말시험/해양환경협약/work/L06~L12.txt`, 요약노트 `…/해양환경협약/parts/06~12_*.html, 20_compare, 21_numbers, 30_questions, 40_answers`(⚖ law 주석 = 실제 규정과 다른 점 41건)

## Global Constraints
- 내용 우선순위: **강의자료 > 실제 협약**. 강의와 실제가 다르면 본문은 강의대로 쓰고, `<div class="krcon"><b>실제 규정과 다른 점</b><p>…</p></div>` 상자로 실제 내용을 적는다(기존 'KR-CON 원문과 다른 점' 상자와 같은 스타일).
- 개인정보·이름 삭제: 교수 이름(`안 광 교수님`), 학교·학부(`목포해양대학교 항해정보시스템학부`) 등 사람·기관을 특정하는 말은 모두 지운다.
- 강의자료 출처 삭제: 문서의 `src` 필드와 `<div class="src">출처: …</div>` 표시, 푸터의 "○강 강의자료를 바탕으로", 서술형의 `tag:"2강"` 표시. ("강의 기준/실제" 비교 문구는 주석이므로 남긴다.)
- 중간고사(1~5강: 총론 + 부속서 Ⅰ 4·5강 문서, 중간 예상문제 객관식·서술형)는 삭제하지 않고 **기본으로 접힌** `<details>` 안으로 옮긴다.
- 앱 규칙: 버전 **2.0.0**(대대적 개편). 우측 상단·최하단 가운데 버전 표시 유지, 다섯 번 누르면 나오는 이스터에그에 **'패치노트' 버튼** 추가(최신이 맨 위, git 이력 기반). bypass 로고(우측 최상단, 버전 왼쪽·로고 오른쪽)와 favicon 유지.
- 새 부속서 키와 색: `II`(유해액체), `III`(포장 유해물질), `CODE`(IBC·IMDG), `VI`(대기), `BWM`(평형수), `ETC`(기타 협약). 라이트·다크 각각 `--x`/`--x-bg` 토큰을 둔다.

## Review Focus
- 저장된 이전 진행 상황(localStorage 읽은 문서·오답 id)이 새 문서와 섞여도 오류 없이 표시될 것 — 없는 id는 무시.
- 해시로 바로 들어오는 옛 문서 주소(`#d-a1-reg15` 등)가 접힌 중간 문서여도 열릴 것.
- 휴대폰 폭(390px)에서 새 표·도해가 가로로 넘치면 표 안에서만 스크롤될 것(`tw()` 래퍼 사용).
- 다크 모드에서 새 부속서 색 대비가 읽힐 것.
- 검색창에 새 용어(NLS, IBC, Tier, D-2, AFS)를 넣으면 새 문서가 나올 것.

---

### Task 1: 강의별 문서 조각 (서브에이전트 6개 병렬 + Ⅳ·Ⅴ 대조 1개)
**Files:** Create: 스크래치 `frag/L06.js L07.js L08.js L10.js L11.js L12.js`, `frag/L09_fix.md`
**Produces:** 각 파일은 JS 배열 리터럴 `[{id,annex,reg,title,en,sum,body,pts,q,ex:"fin"}, …]`. `body`는 템플릿 문자열이고 `${tw(`…`)}` 사용 가능. `q`는 `{q,c,a,e}`(4지선다 또는 `["O","X"]`), 문서당 3~6개. id 접두사: L06 `a1c-`, L07 `a2-`·`a3-`, L08 `ibc-`·`imdg-`, L10 `a6-`, L11 `bwm-`, L12 `etc-`.
- [ ] 각 에이전트: 해당 강의 txt + 요약노트 part + 기존 문서 예시 2개를 읽고 조각을 쓴다. 강의에 없는 보충은 `<span class="net">인터넷 보완</span>`, 실제와 다른 점은 krcon 상자.
- [ ] 검증: `node -e` 로 각 조각을 `tw`를 정의한 컨텍스트에서 평가 → 배열, 필수 필드, `a` 범위, id 중복 없음.
- [ ] L09: 기존 a4·a5 문서와 강의를 대조해 고칠 점 목록(문서 id, 현재 문구, 고칠 문구, 근거 쪽)만 낸다.

### Task 2: 데이터 통합과 범위 표시
**Files:** Modify: `wiki/marpol/index.html` (ANNEX, DOCS, ROM, CSS 토큰, MQ/ESSAY)
- [ ] ANNEX에 새 키 6개(name, short, roman, desc), ROM·tagHtml 확장, CSS `.tII… .cII…` 추가.
- [ ] 기존 문서: 총론·a1-*(기존)은 `ex:"mid"`, a4·a5는 `ex:"fin"`. 조각을 강의 순서(Ⅰ화물 → Ⅱ·Ⅲ → IBC·IMDG → Ⅳ·Ⅴ → Ⅵ → BWM → 기타)로 끼운다. L09 대조 결과를 반영한다.
- [ ] 모든 `src` 필드와 출처 표시를 지운다.
- [ ] 기말 서술형 `FESSAY`: 요약노트 예시문제 기술형 12문항(30/40 part)을 기존 ESSAY 형식(items 키워드 묶음, model)으로 옮긴다. 기말 객관식은 `ex:"fin"` 문서의 Q.
- [ ] 검증: 페이지 로드 콘솔 오류 0, `DOCS.length`·`Q.length` 출력.

### Task 3: 화면 — 기말 우선, 중간 접기
**Files:** Modify: `index.html` vHome, vList, vDoc(side), vQuiz, vExam, 푸터, 헤더 부제
- [ ] 홈: 히어로 문구 기말 중심(이름 없음), 부속서 카드 = 기말 범위 키, 중간(총론·부속서 Ⅰ 4·5강)은 접힌 fold "중간고사 범위 (지난 시험)".
- [ ] 목록·사이드바: 기말 그룹 먼저, 중간 그룹은 접힌 `<details>`(현재 문서가 중간이면 펼친 채로).
- [ ] 퀴즈: 기본 = 기말 전체, 부속서별 칩, '중간고사' 칩들은 접힌 줄에.
- [ ] 시험 모드: 기말 객관식 10·20·30 + 기말 서술형 카드가 위, 중간 서술형 카드는 접힌 `<details>`. `MID_INFO.by` 삭제.
- [ ] 검증: Playwright로 홈·목록·문서·퀴즈·시험 모드를 열고 중간 내용이 접혀 있는지, 개인정보 문자열 0건인지 확인.

### Task 4: 도해 (diagram-design)
- [ ] 세 장: ① SOLAS Ch.Ⅶ·MARPOL Ⅱ·IBC/IGC 관계도(a2/ibc 문서) ② 연료유 황 함유량 시기별(4.50→3.50→0.50, ECA 0.10)(a6 문서) ③ BWM D-1 교환(200해리·200m / 50해리) vs D-2 기준(bwm 문서). 인라인 SVG, 라이트·다크에서 `currentColor`·CSS 변수로 읽히게.

### Task 5: 교정·윤문
- [ ] 사이트 전체 한국어 문장 추출 → 오탈자·어색한 문장 점검(독립 에이전트) → 고칠 목록 적용(협약 용어·수치는 바꾸지 않음).
- [ ] humanize-korean으로 새 문서 설명 문단 윤문(의미·수치 보존).

### Task 6: 버전·패치노트·마무리
- [ ] VERSION 2.0.0, 상단·하단 버전 표기, 이스터에그에 '패치노트' 버튼과 목록(1.x 이력 + 2.0.0).
- [ ] 최종 검증(Playwright 전체 경로, 390px, 다크, 콘솔), 개인정보 grep 0건.
- [ ] 커밋 → fetch·rebase → main에 푸시(Vercel 배포) → 배포 URL에서 확인.
