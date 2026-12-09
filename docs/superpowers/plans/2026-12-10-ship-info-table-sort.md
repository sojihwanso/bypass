# 선사록 표 정렬 (v3.13.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** 선사록 안의 표(비교 표 제외)를 머리글 3단계 클릭으로 정렬하고, 회사 화면 등록 선박 표에 묶기·선종 필터, 선사 목록(#dir)에 정렬 선택지를 더한다.

**Architecture:** 한 파일 앱 `apps/ship_info/index.html`. 데이터로 다시 그리는 표(.reg, #wage-main, #reg-list, #co-ships)는 각자 상태({k, rev})로 정렬해 다시 그리고, 정적 표(#wage-sum, wcards, wt sub)는 공통 DOM 정렬기 `tblSort`가 줄을 재배치한다. 값 비교는 공통 `sortCmp`.

**Tech Stack:** 순수 HTML/CSS/JS, 테스트는 Playwright(docs/superpowers/tests/ship_info/run.mjs, 서버 :8765).

**Spec:** 이 대화에서 확정(2026-12-10): 비교 표 제외, 3단계 클릭, 21직책 표 포함, A(회사 선박 표 묶기·선종 필터·묶음 안 정렬), B(선사 목록 정렬 추가).

## Global Constraints
- 3단계: 첫 클릭 = 그 열의 기본 방향(숫자는 큰 순, 글자는 가나다순), 둘째 = 반대, 셋째 = 원래 순서.
- 빈 값(`-`, 없음)은 방향과 관계없이 맨 아래. 같은 값은 원래 순서 유지.
- 글자 비교: `Intl.Collator('ko', {numeric:true})` → 숫자, 한글, 영문 순.
- 아이콘 ↑/↓는 실제 방향(aria-sort ascending/descending).
- 휴대폰(≤640px)에서 머리글이 숨는 표(.reg, wcards)는 표 위 '정렬' 선택 칸으로 같은 기능.
- 비교 표 `.cmp`는 손대지 않는다.
- VERSION 3.13.0, PATCH_NOTES 맨 앞 항목, HANDOFF.md 갱신.

## Review Focus
- 21직책 표: 합계·해기사 계·부원 계(`tr.tot`)는 정렬해도 위에 원래 순서로 고정.
- 임금 펼침 줄(`tr.wdet`)은 정렬 후에도 자기 줄 바로 아래.
- 회사 선박 표: 정렬·묶기·필터 뒤에도 처음 10척만 보이고 '나머지 보기'가 남은 척수를 맞게 셈.
- 옛 주소(`#type-x?sort=fleet`, `#wage?sort=master`, `#dir?sort=name`)는 예전과 같은 화면.
- 휴대폰 카드 표에서 정렬 선택 칸이 머리글 클릭과 같은 상태를 보여 줌.

---

### Task 1: 공통 비교·DOM 정렬기 + 정적 표 적용
**Files:** Modify `apps/ship_info/index.html` (CSS .wt 정렬 표시, JS 공통부, renderTypeWage·renderWage 합계표·coWageHtml·wageRowsHtml), Test `docs/superpowers/tests/ship_info/tests/46-v313-sort.test.mjs`
**Interfaces — Produces:** `sortCmp(a, b, rev): number`(null 맨 뒤), `cellVal(td): number|string|null`(`data-v` 우선, `1,053`·`12척`·`43,004톤` 같은 숫자+단위만 숫자), `tblSortInit(root)`(root 안 `table[data-sort-key]` 머리글에 `.th-btn[data-tk]` 버튼), 문서 단위 클릭 위임, 메모리 `TBL_SORT[key] = {i, rev}`, `sortBarHtml(key, cols, cur, rev)` 휴대폰 선택 칸.
- [ ] 테스트: wage-sum 척수 3번 클릭 → 큰 순/작은 순/원래; 21직책 표 '계' 클릭 후 tot 3줄이 맨 위; 선종 화면 wcards 정렬 후 wdet가 자기 줄 아래; 휴대폰 폭 정렬 선택 칸 동작.
- [ ] 구현 → 테스트 통과 → 커밋.

### Task 2: 선사 표(.reg) 열 확장
**Interfaces — Produces:** `state.rev`(주소 `rev=1`), 정렬 키 `rank,name,kind,cap,fleet,routes,job,other`; 기본 방향 name·kind = 가나다, 나머지 = 큰 순; rank는 기본 상태라 클릭하면 반대 ↔ 기본.
- [ ] 테스트: 구분·항로·다른 선종 머리글 3단계, `#type-container?sort=name&rev=1` 첫 줄이 가나다 마지막, 휴대폰 선택 칸.
- [ ] 구현(SORTS를 값 함수로, sort-why 문구, 선택 칸) → 기존 2·26·33번 테스트 포함 통과 → 커밋.

### Task 3: 임금 주표(#wage-main) 3단계 + 이름 열
**Interfaces — Produces:** 주소 `sort=name|total|…|vessels`, `rev=1`. 기본 `total` 큰 순.
- [ ] 테스트: 기관장 3번 클릭 해시 `sort=ce` → `sort=ce&rev=1` → `sort` 없음; 이름 열 가나다; 기존 13번 통과.
- [ ] 구현 → 커밋.

### Task 4: 선종 화면 등록 업체 표(#reg-list)
**Interfaces:** `regSort = {k:null|'name'|'biz'|'n'|'total', rev}`, 선종 바뀌면 초기화, 기본 = 이 선종 척수 큰 순.
- [ ] 테스트: 회사 열 가나다, '나머지 보기' 뒤에도 정렬 유지. 구현 → 커밋.

### Task 5 (A): 회사 화면 등록 선박 표
**Interfaces:** `coShip = {name, g:'none'|'type'|'biz'|'flag', k, rev, only:null|선종번호, open:false}`; `coShipsHtml(f, k)`가 상태로 그림, `#co-ships-box` 안만 다시 그림. 묶음 제목 줄 `tr.grp`(척수 많은 순), 선종 요약 줄은 `button[data-coship-only]` 칩. 접힘은 배 10척 기준, 묶음 제목은 그 묶음 배가 하나라도 보이면 보임.
- [ ] 테스트: 선종별 묶기 → 첫 묶음이 최다 선종; 묶음 안 총톤수 큰 순; 선박명 가나다→ABC; 칩 필터 후 그 선종만; 접힘 수 맞음. 구현 → 커밋.

### Task 6 (B): 선사 목록 정렬 선택지
**Interfaces:** `#dir-sort` 값 `ships|tsel|name|biz|region`(주소 `sort=`). `tsel` = 고른 선종 척수 많은 순(선종 안 고르면 선택지 비활성, 값은 ships로 처리), 줄에 '고른 선종 n척' 표시. biz·region = 이름순 묶음 뒤 척수 많은 순.
- [ ] 테스트: 탱커 고르고 tsel → 첫 회사의 탱커 척수가 최대; region 순; 기존 14·20번 통과. 구현 → 커밋.

### Task 7: 버전·기록·확인
- [ ] VERSION 3.13.0, PATCH_NOTES, HANDOFF.md 절 추가, 전체 테스트, PC·휴대폰 스크린샷, 콘솔 오류 0 → 커밋 → fetch·rebase → main 푸시 → 배포 확인.
