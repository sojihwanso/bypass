# 계기학 폭탄문제 기말 범위 추가 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** /apps/ra006/ 퀴즈에 기말고사 범위 200문항을 넣고, 중간/기말 범위를 고를 수 있게 하며 기본값을 기말로 둔다.

**Architecture:** 한 파일 앱(`apps/ra006/app.html`)을 유지한다. 기존 `RAW`(중간 300문항)는 그대로 두고 `RAW_FINAL`(기말 200문항)을 같은 형식으로 추가한다. 설정 화면 맨 위에 범위 선택(기말/중간)을 두고, 문제 수·랭킹 탭·안내 문구가 범위를 따른다. 문항은 매번 `shuffle(pool).slice(0,n)`으로 무작위 추출한다.

**Tech Stack:** 순수 HTML/CSS/JS, Supabase REST 랭킹(기존), node 스크립트로 문항 JSON 검사.

**Spec:** 사용자 요청(2026-12-13) + 자료 `C:\Users\turo1\Downloads\15주차 기말시험 대비자료.pptx`(100장: 수심측정계 1–27, 선속측정계 28–70, 전자해도 71–99, 발표자 노트 포함).

## Global Constraints

- 기말 문항 수: 정확히 200 (수심측정계 D 64 · 선속측정계 S 72 · 전자해도 E 64).
- 문항 형식: `{"t":소주제,"l":"D|S|E","o":0,"q":질문,"c":[정답,오답,오답,오답],"e":해설}` — 보기 첫 항목이 정답(기존과 동일).
- 출처는 첨부 PPTX의 슬라이드 본문·발표자 노트만. 자료에 없는 수치·사실을 만들지 않는다.
- 문장은 자연스러운 한국어(번역투·과한 피동·영어 병기 남발 금지).
- 기본 범위 = 기말. 저장된 선택이 없으면 기말.
- 문제 수: 기말 30/50/200(전체), 중간 30/50/300(전체).
- 랭킹 키: 중간은 기존 `30-free` 형식 그대로(기존 기록 유지), 기말은 `f30-free` 형식.
- 앱 버전 규칙: 1.1.1 → 1.2.0(소소한 기능 추가). 우측 상단·하단 중앙 표시, 5회 클릭 이스터에그에 '패치노트' 버튼 추가(현재 없음).
- bypass 로고 바로가기는 이미 있음 — 유지.

## Review Focus

1. 이전에 `navq.n=300`을 저장한 사용자가 기말 범위로 들어올 때 — 300이 아니라 200(전체)으로 맞춰져야 한다.
2. 범위를 바꾼 직후 랭킹 탭 — 그 범위의 탭만 보이고 선택 탭이 맞아야 한다.
3. 결과 화면 '같은 모드 다시' — 같은 범위·문제 수로 다시 시작해야 한다.
4. 중복·정답 위치 — 기말 문항에 같은 질문이 두 번 있거나 보기가 4개가 아니면 안 된다.
5. Supabase가 응답하지 않을 때 — 퀴즈 자체는 정상 동작해야 한다(기존 동작 유지).

---

### Task 1: 기말 문항 200개 작성 (병렬 3개)

**Files:**
- Create: `scratchpad/final-D.json`(65), `final-S.json`(70), `final-E.json`(65)
- Test: `scratchpad/check-final.mjs`

- [ ] 단원별로 PPTX 텍스트(`text.txt`)와 노트(`notes.txt`)를 근거로 문항 작성
- [ ] `node check-final.mjs` — 총 200, 단원별 개수, 보기 4개·중복 없음, 질문 중복 없음, 필드 누락 없음 → `OK 200`
- [ ] humanize-scan으로 표본 점검 후 어색한 문장 손보기

### Task 2: 범위 선택 UI·데이터 연결

**Files:** Modify `apps/ra006/app.html`

**Interfaces:**
- `const RANGES={final:{label:"기말고사",pool:RAW_FINAL,counts:[30,50,200],prefix:"f"},mid:{label:"중간고사",pool:RAW,counts:[30,50,300],prefix:""}}`
- `cfg={r,n,t}`; `modeKey(r,n,t)` → `${prefix}${n}-${t}`; `modeName(r,n,t)` 앞에 범위 이름.
- `CH`에 `D:"수심측정계",S:"선속측정계",E:"전자해도"` 추가, 태그 색 `.tD/.tS/.tE`.

- [ ] 설정 화면에 범위 seg(기말·중간) 추가, 히어로 문구·범례·footer가 범위를 따름
- [ ] `start()`가 `RANGES[cfg.r].pool`에서 무작위 추출, `S.r` 저장
- [ ] 랭킹 탭·rowsFor·submitRank·결과 화면이 `S.r`/`cfg.r` 사용
- [ ] Review Focus 1–3 확인 스크립트(node + 브라우저 검사)

### Task 3: 버전·패치노트·메타

- [ ] 버전 1.2.0, 이스터에그에 패치노트 버튼(1.2.0 / 1.1.1 이전 항목)
- [ ] index.html·app.html 설명 문구에 기말 범위 반영
- [ ] ego-browser로 PC·모바일 폭 검사 → 커밋·푸시 → 배포 확인
