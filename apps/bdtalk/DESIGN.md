---
name: 보딩톡
description: 매일 20분 여행 언어 루틴이 그대로 현지 회화 치트시트가 되는 학습 도구
colors:
  book-shadow: "rgba(30, 30, 30, 0.25)"
  book-fold: "rgba(0, 0, 0, 0.22)"
  paper: "#f8f7f4"
  surface: "#ffffff"
  surface-sunk: "#f2f0eb"
  ink: "#2d3436"
  ink-muted: "#5f6663"
  rule: "#e6e2da"
  rule-strong: "#d4cfc4"
  sage: "#7fb685"
  sage-dark: "#3e7046"
  sage-soft: "#e6f4e8"
  sage-border: "#b8dec0"
  sky: "#74b3d8"
  sky-dark: "#36698a"
  sky-soft: "#ebf5fb"
  sky-border: "#c5e2f3"
  sky-hover: "#dceefa"
  apricot: "#e8a86b"
  apricot-dark: "#8a5a2b"
  apricot-soft: "#fdf3e7"
  apricot-border: "#f3d9b8"
  rose: "#df7b7b"
  rose-dark: "#8f3c3c"
  rose-soft: "#fae5e5"
  rose-border: "#ebbaba"
  lavender: "#a393c9"
  lavender-dark: "#5f4f8c"
  lavender-soft: "#f3f0fa"
  lavender-border: "#d9d1ec"
  cta: "#4a8051"
  cta-hover: "#42744a"
  cta-edge: "#2f5a35"
  danger: "#b04f4f"
  danger-hover: "#a14646"
  danger-edge: "#853535"
  accent: "#c8463d"        # 언어팩 trip이 덮어씀 (ja 주홍 · zh #b8862b 황토 · 기본 #4a8051)
  accent-soft: "#fbeceb"
  accent-dark: "#8e2c25"
  board: "#262c2e"           # 현지 정보 안내판 바탕
  board-line: "#3b4447"
  board-text: "#f3f1ea"
  board-muted: "#bcc3c0"
  sign-yellow: "#f2c443"     # 안내판 핵심 문구
  picto-bg: "#f6f5f1"        # 픽토그램 판
typography:
  stamp-fallback:
    fontSize: "40px"
    fontWeight: 800
  stamp-count:
    fontSize: "26px"
    fontWeight: 800
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, sans-serif"
    fontSize: "clamp(23px, 2.6vw, 30px)"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  route-code:
    fontFamily: "-apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, sans-serif"
    fontSize: "clamp(32px, 4.2vw, 46px)"
    fontWeight: 800
    lineHeight: 1
  ticket-phrase:
    fontFamily: "Hiragino Sans, Yu Gothic, Noto Sans JP, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "clamp(24px, 2.7vw, 34px)"
    fontWeight: 800
    lineHeight: 1.3
  ticket-mono:
    fontFamily: "ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "11.5px"
    fontWeight: 800
    letterSpacing: "0.08em"
  showcard:
    fontFamily: "Hiragino Sans, Yu Gothic, Noto Sans JP, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "44px"
    fontWeight: 800
    lineHeight: 1.22
    letterSpacing: "-0.01em"
  headline:
    fontSize: "21px"
    fontWeight: 800
    lineHeight: 1.35
  target:
    fontFamily: "Hiragino Sans, Yu Gothic, Noto Sans JP, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "21px"
    fontWeight: 800
    lineHeight: 1.35
  glyph-detail:
    fontSize: "96px"
    fontWeight: 800
    lineHeight: 1.1
  glyph-preview:
    fontSize: "60px"
    fontWeight: 800
    lineHeight: 1.3
  glyph-xl:
    fontSize: "56px"
    fontWeight: 800
    lineHeight: 1.2
  glyph-lg:
    fontSize: "38px"
    fontWeight: 800
    lineHeight: 1.25
  glyph:
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.2
  title:
    fontSize: "17.5px"
    fontWeight: 800
    lineHeight: 1.4
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  small:
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontSize: "12.5px"
    fontWeight: 700
  micro:
    fontSize: "11.5px"
    fontWeight: 700
rounded:
  hairline: "2px"
  underline: "3px"
  micro: "6px"
  tag: "7px"
  thumb: "8px"
  mark: "9px"
  control-sm: "10px"
  tab: "11px"
  control: "12px"
  field: "13px"
  panel: "14px"
  item: "15px"
  card-sm: "16px"
  card: "18px"
  dialog: "22px"
  pill: "999px"
spacing:
  gutter-mobile: "16px"
  gutter: "24px"
  gap-tight: "6px"
  gap: "12px"
  gap-loose: "22px"
  card-pad: "16px"
  card-pad-lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.cta}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "12px 22px"
    typography: "{typography.body}"
  button-primary-hover:
    backgroundColor: "{colors.cta-hover}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  button-outline-hover:
    backgroundColor: "{colors.surface-sunk}"
  button-soft-sky:
    backgroundColor: "{colors.sky-soft}"
    textColor: "{colors.sky-dark}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  chip:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "7px 13px"
    typography: "{typography.label}"
  chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
  nav-tab-active:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "11px"
    padding: "8px 14px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "20px"
  phrase-item:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.item}"
    padding: "15px 16px"
  search-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "13px"
    padding: "10px 15px"
  badge-sage:
    backgroundColor: "{colors.sage-soft}"
    textColor: "{colors.sage-dark}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
    typography: "{typography.micro}"
---

# Design System: 보딩톡

## Overview

**Creative North Star: "The Travel Notebook" + 탑승권 (v2.0~)**

보딩톡은 여행자가 매일 펼쳐 보는 개인 수첩이고, v2.0부터 그 첫 장이 **탑승권**이다. 따뜻한 미색 종이(paper) 위에 탑승권과 흰 카드가 놓인다. 탑승권의 게이트가 오늘 할 DAY, 입국 도장이 진행, 도장첩이 입국 기록이다. 출발 전에는 하루치 공부를 적어 둔 노트가 되고, 출발일부터는 탑승권이 "현지 모드"로 바뀌어 ★ 문장을 바로 꺼내 상대에게 보여 주는 도구가 된다. 화면이 조용하고 정돈되어 있어야 원문 문장이 가장 크게 보인다.

밀도는 중간이다. 넓은 화면에서는 본문 칸(탑승권 + 전체 노선)과 316px 오른쪽 칸(현지 정보·학습 기록)이 나란히 놓이고, 휴대폰에서는 한 칸으로 쌓이고 아래 탭 바로 이동한다. 부품은 말랑하고 만지고 싶은 느낌이다. 모서리는 두툼하게 둥글고, 주요 버튼은 아래쪽 진한 테두리 덕분에 실제로 눌리는 느낌이 난다.

**Key Characteristics:**
- 따뜻한 미색 종이 바탕 + 흰 카드 + 1.5px 연한 테두리
- 파스텔 다섯 색은 각각 soft(배경)·border(테두리)·base(채움)·dark(글자) 네 단계로만 쓴다
- 원문(일본어·중국어)은 언제나 화면에서 가장 크고 굵은 글자
- 그림자는 거의 없고, 입체감은 누를 수 있는 것에만 준다
- 웹폰트 없이 OS 기본 한글·일본어·중국어 글꼴을 `:lang()`으로 나눠 쓴다

## Colors

따뜻한 종이색 중립 위에 채도를 낮춘 파스텔 다섯 색이 인덱스 탭처럼 의미를 나눈다.

### Primary
- **Notebook Green** (cta): "DAY n 탑승하기"처럼 "지금 할 일" 하나에만 쓰는 채운 버튼 색. 언어와 관계없이 같다. 눌림 테두리는 cta-edge.
- **Sage** (sage 계열): 완료·정답·진행·좋은 결과. 진행 막대, 켜진 토글(sage-dark), 결과 화면의 "쓸 수 있는 문장 +n" 상자.

### Trip Accent (언어별)
- **강조색** (`--accent` / `-soft` / `-dark`): 언어팩 `TRIPS[lang]`이 정한다. 일본어 주홍 `#c8463d`, 중국어 황토 `#b8862b`, 기본 연두. **탑승권·입국 도장·노선(전체 노선의 점과 선)·도장첩·브랜드 마크에만** 쓴다. 글자에는 `-dark`만 쓴다.

### Secondary
- **Sky** (sky 계열): 한글 발음 줄(`--pron-ink` = sky-dark)과 학습 정보 배지.

### Tertiary
- **Apricot** (apricot 계열): 현지 정보 노트·팁 카드처럼 "알아 두면 좋은 정보".
- **Rose** (rose 계열): 오답·오답노트 개수·틀림 표시. 위험 동작 버튼은 더 진한 danger를 쓴다.
- **Lavender** (lavender 계열): 도움말과 문자 익히기의 하위 탭, 퀴즈의 상황 설명 상자.

### Neutral
- **Notebook Paper** (paper): 페이지 바탕. 상단 바·하단 탭 바는 이 색을 95~97% 불투명도로 깔고 흐림을 준다.
- **Page White** (surface): 카드·목록 항목·입력창·대화상자.
- **Sunk Paper** (surface-sunk): 토글 바탕, 팁 상자, 연락처 줄처럼 카드 안에 한 단계 들어간 면.
- **Graphite Ink** (ink): 본문과 제목 글자.
- **Pencil Gray** (ink-muted, `--text-muted`): 설명문·가나/병음·로마자·꺼진 탭 글자. 종이·들어간 면·파스텔 soft 어느 바탕에서도 4.5:1 이상.
- **Pencil Rule** (rule) / **Strong Rule** (rule-strong): 기본 테두리와 hover·꺼진 토글 테두리.

### Named Rules
**The Ink Selection Rule (v2.3.2).** 선택·현재 상태(상단 탭 밑줄, 하단 탭 아이콘 바탕, 선택된 칩, 고른 답 보기, 세그먼트 토글, 문자 칸)는 강조색이 아니라 짙은 글자색(ink, `--text`)과 surface-sunk로 표시한다. 선택된 칩은 ink 채움 + 흰 글자. 강조색이 오답 rose와 붙어 "틀림"처럼 읽히지 않게 하기 위해서다.

**The Four-Step Tab Rule.** 파스텔 색은 soft·border·base·dark 네 단계로만 쓴다. 배경은 soft, 테두리는 border, 채움 막대·점은 base, 그 위의 글자는 dark. 파스텔 base 위에 흰 글자를 올리지 않는다.

**The One Green Button Rule.** 채운 초록(cta) 버튼은 그 화면에서 "다음에 할 일"에만 쓴다. 보조 동작은 outline이나 soft 버튼이다.

**The Pencil Gray Rule.** 보조 글자는 Pencil Gray 한 가지만 쓴다. 더 흐린 회색을 만들지 않는다. 연한 rule·rule-strong 바탕 위에는 보조 글자를 올리지 않는다(대비 부족).

## Typography

**Display Font:** 시스템 한글 글꼴 (Apple SD Gothic Neo / Malgun Gothic / Noto Sans KR)
**Body Font:** 같은 시스템 한글 글꼴
**Target-language Font:** 일본어는 Hiragino Sans·Yu Gothic·Noto Sans JP, 중국어는 PingFang SC·Microsoft YaHei·Noto Sans SC (`:lang(ja)`, `:lang(zh)`로 자동 전환)

**Ticket Mono (PC만, 761px 이상):** `--font-mono: ui-monospace, "SF Mono", …`. 탑승권의 영문 꾸밈 글자(BOARDING PASS, 도시 이름, `[ n / N ]` 도장 개수, DAY 태그)에만 쓴다. 한국어 라벨(`.ticket-label`, `.stub-k`)에는 쓰지 않는다(자간이 벌어짐).

**Character:** 웹폰트 없이 각 OS의 기본 글꼴을 쓴다. 굵기 차이(400 / 700 / 800)로 위계를 세우고, 원문은 언제나 800 굵기다.

### Hierarchy
- **Showcard** (800, 44px 기본·`--sc-size`로 조절, 1.22): "크게 보기"에서 상대에게 보여 주는 원문. 화면에서 가장 큰 글자.
- **Route Code** (800, clamp(32px, 4.2vw, 46px)): 탑승권의 ICN / NRT 공항 코드.
- **Display** (800, clamp(23px, 2.6vw, 30px), 1.3, -0.02em): 탑승권의 게이트 제목(`.hero-title`).
- **Ticket Phrase** (800, clamp(24px, 2.7vw, 34px)): 탑승권 아래쪽 "오늘 배울 문장" 원문(`.phrase-big`).
- **Headline / Target** (800, 21px, 1.35): 화면·섹션 제목, 목록 속 원문 문장.
- **Title** (800, 17.5px): 카드와 항목 제목, 브랜드 이름.
- **Body** (400~700, 16px, 1.65): 뜻·본문. 뜻은 700으로 강조한다.
- **Small** (400~700, 14px, 1.6): 보조 설명, 버튼, 한글 발음(700, sky-dark).
- **Glyph** (800, 28px / 38px / 56px — `--fs-glyph`, `--fs-glyph-lg`, `--fs-glyph-xl`): 타이머 숫자·가나 칸·한자 카드(28), 문자 상세·학습 카드 원문 상한(38), 문자 퀴즈 문제(56). 토큰 두 개를 더 둔다: `glyph-detail` 96px(PC 문자 상세 칸, v4.1), `glyph-preview` 60px(PC 치트시트 미리보기 원문의 CSS 상한, 실제 크기는 `fitPreviewText`가 28~56px로 맞춤, v4.2). 크게 보기 화면은 `fitShowBox`로 26px부터 화면 폭의 17%(최대 112px)까지. 이 밖의 큰 글자를 새로 만들지 않는다.
- **Label** (700, 12.5px): 칩·작은 버튼·필드 라벨.
- **Micro** (700~800, 11.5px): 배지, 개수, 로마자.

### Named Rules
**The Source-First Rule.** 원문이 위, 그 아래 가나/병음(muted), 한글 발음(sky-dark 700), 뜻(700) 순서로 쌓는다. 이 순서와 크기 차이를 바꾸지 않는다.

**The Keep-All Rule.** 한국어는 `word-break: keep-all`로 어절 단위로 줄을 바꾼다. 크게 보기와 학습 카드의 일본어·중국어 원문은 `segmentedHTML()`(Intl.Segmenter)로 단어 사이에 `<wbr>`를 넣고 `word-break: keep-all; line-break: strict`로 둬서 단어 중간에서 끊기지 않게 한다. 목록 원문은 `word-break: normal; line-break: strict`. 제목은 `text-wrap: balance`, 문단은 `pretty`.

## Layout

최대 폭 1180px 컨테이너, 좌우 여백 24px(640px 이하 16px). 홈은 본문 + 316px 사이드 칸 두 열(간격 22px)이고, 사이드 칸은 상단 바 아래 76px에 붙어 따라온다. 960px 이하에서 한 열로 바뀌고 사이드 칸은 2열 그리드, 640px 이하에서 1열이 된다. 강의 카드는 2열(600px 이하 1열), 문자표는 5열 고정, 한자 카드는 최소 215px 자동 채움이다.

640px 이하에서는 상단 탭과 세션 표시(쓸 수 있는 문장 · 도장 n개)가 사라지고 아래에 다섯 칸 탭 바가 고정된다(안전 영역 여백 포함). 이때 본문 아래 여백은 100px + 안전 영역이다. 터치 기기(`pointer: coarse`)에서는 모든 누르는 요소가 최소 44px이다. 간격은 6 / 8 / 10 / 12 / 14 / 16 / 20 / 22px를 쓴다.

## Elevation & Depth

평평한 종이 수첩이다. 면은 1.5px 테두리와 바탕 단계(paper → surface → surface-sunk)로 나누고, 그림자는 카드에 거의 보이지 않는 한 겹(`0 4px 16px rgba(45,52,54,0.04)`)만 쓴다. 예외는 도장첩뿐이다: 펼친 수첩 창 그림자(`--book-shadow`, `0 24px 60px`)와 면 안쪽 접힘 그늘·넘어가는 장 그늘(`--book-fold`). 입체감은 누를 수 있는 것에만 준다. 주요 버튼과 위험 버튼은 아래쪽에 3px 진한 테두리(`box-shadow: 0 3px 0`)가 있다가 누르면 2px 내려가며 1px로 줄고, 퀴즈 답 버튼은 2px rule 테두리를 깐다.

### Shadow Vocabulary
- **Paper Lift** (`0 4px 16px rgba(45, 52, 54, 0.04)`): 카드·hero·hover한 강의 카드.
- **Press Edge** (`0 3px 0 var(--cta-edge)` / `var(--danger-edge)`): 채운 버튼의 눌림 받침. 누르면 `0 1px 0`.
- **Toggle Thumb** (`0 1px 3px rgba(45, 52, 54, 0.08)`): 세그먼트 토글에서 선택된 칸.
- **Dropdown** (`0 12px 28px rgba(45, 52, 54, 0.12)`): 언어 선택 메뉴.
- **Dialog** (`0 20px 50px rgba(45, 52, 54, 0.18)`): 크게 보기·도움말·확인 대화상자.

### Named Rules
**The Press-Only Depth Rule.** 진한 받침 테두리는 누를 수 있는 채운 버튼에만 붙인다. 카드나 정보 상자에는 쓰지 않는다.

## Shapes

모서리는 두툼하게 둥글다. 크기가 커질수록 반경도 커진다: 태그 6~7px, 작은 조작 요소 8~11px, 버튼·입력 12~13px, 목록 항목 15px, 작은 카드 16px, 큰 카드 18px, 대화상자 22px. 배지·칩·진행 막대·토글은 완전히 둥근 알약(999px)이다. 테두리는 기본 1.5px, 배지와 안쪽 상자는 1px, 퀴즈 결과 표시는 2px이다. 모바일의 크게 보기는 모서리 없이 화면 전체를 채운다.

## Components

### Buttons
말랑하고 눌러 보고 싶은 버튼.
- **Shape:** 둥근 모서리(12px), 작은 버튼 10px, 아이콘 버튼 34px 정사각(터치 44px).
- **Primary:** Notebook Green 채움, 흰 글자 700, 16px, 아래 Press Edge. hover에서 cta-hover.
- **Danger (btn-rose):** danger 채움, 흰 글자, 같은 눌림 받침. 진도·데이터를 버리는 확인에만 쓴다.
- **Outline:** 흰 바탕, 1.5px rule 테두리, hover에서 surface-sunk.
- **Secondary (btn-blue):** 흰 바탕, ink 글자, rule-strong 테두리, hover에서 surface-sunk. 랜덤 퀴즈·듣기 같은 보조 동작(이름은 옛 것 그대로).
- **Active:** 2px 아래로 이동. 동작 줄이기 설정에서는 이동하지 않는다. 비활성은 45% 불투명도.
- **Focus:** 2px 외곽선(강조색 dark), 2px 띄움.

### Chips & Badges
- **Chip:** 흰 바탕 알약, 1.5px 테두리, 12.5px 700. 선택되면 ink 채움 + 흰 글자. 휴대폰은 가로로 스크롤되는 한 줄, PC 치트시트 분류 칩은 줄바꿈해서 모두 보인다.
- **Badge:** 알약, 11.5px 700, 파스텔 soft 바탕 + dark 글자 + border 1px. 색은 의미대로(green 완료, blue 정보, amber 팁, rose 오답, purple 도움, gray 중립·개수). 퀴즈 위 "남은 n문제"는 gray.

### Cards / Containers
- **Corner Style:** 16~18px.
- **Background:** surface. 완료한 강의 카드는 sage-border 테두리와 아주 연한 초록 흰색(#fafdfb), 팁 카드는 apricot-soft.
- **Shadow Strategy:** Paper Lift 한 겹, 또는 없음.
- **Border:** 1.5px rule. hover 가능한 카드는 sky 테두리로 바뀌며 2px 떠오른다(터치 기기와 동작 줄이기에서는 떠오르지 않음).
- **Internal Padding:** 15~16px, 큰 카드 20~24px.

### Inputs / Fields
- **Style:** 흰 바탕, 1.5px rule 테두리, 13px 모서리, 16px 글자(휴대폰 자동 확대 방지).
- **Focus:** 테두리 Pencil Gray, 바깥에 3px surface-sunk 링.

### Navigation
- **Top bar:** paper 95% + 흐림, 아래 1.5px 테두리, 위에 붙어 있음. 왼쪽 브랜드(말풍선-탑승권 아이콘(홈 + 비행기) + 보딩톡), 가운데 텍스트 탭(`<nav>` + `aria-current="page"`, tablist 아님), 오른쪽 도움말·세션 표시(쓸 수 있는 문장 n · 도장 n개)·언어 선택·버전·bypass 로고.
- **Tabs:** 14px 700 글자. 현재 탭은 ink 글자 + 아래 3px ink 밑줄.
- **Mobile tab bar:** 다섯 칸, 아이콘 위 11.5px 라벨. 현재 탭은 아이콘 뒤에 surface-sunk 알약과 ink 아이콘. 오답 개수는 rose-dark 동그라미.

### Segmented Toggle
코스(7일/14일), 타이머(20분/스톱워치), 목소리 선택에 쓴다. surface-sunk 홈 안에서 선택된 칸만 흰색 + Toggle Thumb 그림자로 올라온다.

### Phrase Item (signature)
치트시트 문장 한 줄. 흰 카드(15px) 안에 Source-First 순서로 원문 21px → 가나/병음 → 한글 발음 → 뜻 → surface-sunk 팁 상자. 오른쪽에 듣기·크게 보기·복사 아이콘 버튼. 640px 이하에서 버튼이 아래로 내려간다.

### Showcard (signature)
현지에서 상대에게 보여 주는 크게 보기. 데스크톱은 22px 모서리 대화상자(최대 760px), 휴대폰은 화면 전체. 원문이 가운데 가장 크게, 그 아래 가나/병음. 아래쪽 surface-sunk 상자에 "내가 보는 정보"(한글 발음·뜻·팁), 그 아래 54px 높이의 두 동작 버튼과 46px 보조 버튼 두 개.

### Boarding Pass (signature, `.ticket`)
홈 맨 위의 탑승권. 종이색 사선 무늬 + 오른쪽 위 강조색 번짐. 본체(BOARDING PASS · ICN→NRT 공항 코드 · 게이트 라벨 · 제목 · 설명 · 버튼 · 출발일 줄) / 점선 너머 꼬리표(`.ticket-stub`: DAY n/N · 문장 · 루틴 · 바코드) / 양끝 반원 홈이 있는 절취선(`.ticket-tear`) / 아래쪽 "오늘 배울 문장"과 입국 도장 칸.
- **상태:** 오늘 할 일(채운 초록 "DAY n 탑승하기 →" 하나, 저장된 진행이 있으면 "DAY n 이어서 하기 · 카드 14/30 →"), 오늘 분량 완료(틀린 문장이 있으면 채운 초록 "틀린 문장 n개 복습" 하나 + outline "내일 DAY n 미리 보기", 없으면 outline 하나만), 코스 완료(틀린 문장 복습 + 치트시트 열기). 랜덤 10문장 퀴즈는 탑승권에 두지 않고 전체 노선 옆 한 곳에만 둔다.
- **현지 모드 (v2.4.0):** 출발일 당일부터 14일째까지 게이트 라벨이 "현지 모드", 제목이 "현지에서 바로 꺼내 쓰기"가 되고, 버튼 자리에 ★ 문장 최대 4개를 큰 버튼(`.trip-fav`, 원문 Title 800 + 뜻 Small)으로 보여 준다. 누르면 크게 보기. 아래에 채운 초록 "문장 찾기"(검색창 포커스)와 outline "긴급·병원"(긴급 분류 치트시트). ★가 없으면 분류별 첫 문장으로 채운다.
- **PC 꾸밈 (761px 이상, v2.1):** 공항 코드·DAY 숫자 split-flap 넘김(동작 줄이기면 생략), 위쪽 톱니 가장자리(`.ticket::before`), 마지막으로 받은 도장이 절취선에 걸쳐 찍힘(`#ticket-lastink`, 본체 오른쪽 22px·아래 -44px, 바코드와 겹치지 않게).
- **처음 방문:** 탑승권 위에 조용한 한 줄 "7일 코스 · 하루 30문장으로 시작해요. [14일 · 하루 15문장으로 바꾸기]". 코스를 정하거나 첫 DAY를 끝내면 사라진다.

### Stamps & Stamp Book
- **입국 도장 칸(`.stamp-cell`):** 언어별 도장 그림(`--stamp-img`, `mix-blend-mode: multiply`, 받은 칸만 opacity 0.92). 그림이 없으면 강조색 이중 원. 오늘 칸은 강조색 점선 + soft 바탕. 처음 찍힐 때 `stamp-in`.
- **도장첩 (v2.2, 휴대폰 v3.2):** "도장첩 펼치기 →"로 여는 여권 펼침면 대화상자. 한 면 4칸, 칸마다 살짝 다른 회전·위치의 도장과 "YYYY.MM.DD 입국". 14일 코스는 두 장이고 장 넘김(rotateY) 애니메이션, ← → 키. 한 장뿐이면 넘김 버튼을 숨긴다. 휴대폰(760px 이하)에서는 전체 화면으로 열고 두 면을 위아래로 쌓으며, 장 넘김 애니메이션 없이 바로 바꾼다.
- **긴급 칩 (v3.2):** 치트시트의 긴급 칩은 언어 강조색을 따르지 않고 rose-dark 테두리·글자(누르면 rose-dark 바탕)로 고정한다.
- **결과 화면 (v3.2):** 도장 아래 제목은 "DAY n 입국 완료" 한 줄. 숫자 세 칸은 휴대폰에서도 한 줄. 틀린 문장이 있으면 "다시 볼 문장"에 3개까지 원문·뜻을 보여 주고, 없을 때만 현지 정보 팁을 단다.
- **`[hidden]`은 항상 이긴다 (v3.2):** 전역 `[hidden]{display:none!important}`. 모양 규칙의 display가 숨김을 덮지 않게 한다.


### Course List (전체 노선)
탑승권 아래 노선도. 왼쪽 세로선과 점(완료 = 강조색 점·선, 오늘 = 큰 테두리 점 + 번짐), 행 전체가 버튼. 오른쪽 힌트는 "이어서 하기"/"복습"/"오늘 탑승"/"미리 하기".

### Favorite (★) and Compact Phrase Row
★ 고정 버튼은 34px 아이콘 버튼, 눌리면 apricot soft 바탕·apricot dark 채운 별. ★ 칩도 apricot. 촘촘히 보기 한 줄은 문장 전체가 크게 보기 버튼이고 오른쪽에 ★·듣기 아이콘이 세로로 놓인다. 휴대폰 기본값은 촘촘히.

### Result Screen
학습·퀴즈 끝 화면. DAY를 처음 끝내면 맨 위에 큰 입국 도장. 숫자 상자 셋: 첫 시도 정답(중립), 쓸 수 있는 문장 +n(sage), 틀린 문장(rose, 0이면 sage "모두 한 번에 맞힘"). 틀린 문장이 있으면 주 버튼은 "틀린 n문장 바로 복습 →". XP나 성과와 무관한 칭찬은 쓰지 않는다.

### Quiz (학습 화면)
- **묶음 진행 (v2.8.0):** DAY 학습은 10문장 묶음 단위다. 카드 10장 → 그 10문장 퀴즈(틀린 건 묶음 안에서 다시) → 다음 묶음. 머리줄은 "2/3묶음 · 카드 4/10" / "2/3묶음 · 남은 n문제", 진행 막대는 묶음마다 미리보기 40% + 퀴즈 60%. 이전 카드는 묶음 첫 장까지만. 도장은 끝까지 하면 받는다.
- **묶음 쉼표 (v2.9.0):** 마지막이 아닌 묶음을 끝내면 쉬는 화면("N/3묶음 완료 · 오늘 학습으로 인정돼요")에서 [오늘은 여기까지] / [N묶음 이어서 →]. 그날 묶음을 하나라도 마치면 탑승권 라벨이 "오늘 n/3묶음 완료". 퀴즈 문구는 해요체, 보기는 모든 유형 4개. 학습 화면의 알림은 위쪽.
- **긴급 입구 (v2.9.0):** 여행 모드 탑승권의 "긴급 110 · 119" 하나. 치트시트 긴급 장면 위에 번호 띠(rose-soft, 눌러서 복사)가 붙는다.
- **묶음 기록·전화 (v2.10.0):** 오늘 마친 묶음 수는 이어 하기 저장과 따로 `partial`에 남기고, 탑승권 라벨과 오늘 도장 칸("1/3", accent-dark micro)에 쓴다. 긴급 번호는 칸을 누르면 복사, 옆 [전화](rose-dark 채움, 44px)는 `tel:` 링크. 진행 위치 표기는 어디서나 "n/3묶음 · 카드 k/10". 도움말·알림·빈 화면은 해요체.
- **긴급 번호 한 모양 (v2.11.0):** `sosItems()` 하나를 치트시트 긴급 띠와 현지 정보 긴급 카드가 같이 쓴다. 긴급 카드에는 그림 칸(spec-visual)을 두지 않는다. 코스 달성률은 묶음 단위("n/21묶음 · %"). 휴대폰 장면 칩 줄은 오른쪽 끝 40px을 흐리게(mask), 헤더 언어 버튼은 화살표 대신 언어 이름.
- **문제 종류:** 듣고 뜻 고르기 / 한국어 뜻 → 원문 고르기 / 상황 → 원문 고르기 / 읽고 뜻 고르기(소리를 낼 수 없거나 "소리가 안 나요 · 글자로 풀기"를 누를 때).
- **정직한 보기 (v2.3.0):** 답하기 전에는 상황 문제의 뜻을 보여 주지 않는다(보기에는 원문 + 한글 발음만). 오답 보기는 같은 분류 → 같은 DAY → 전체 순서로 고르고, 뜻이나 원문이 같은 문장은 뺀다.
- **진행 저장:** DAY 학습은 매 화면마다 언어별 한 칸(`langs[lang].resume`)에 저장되고, 닫아도 확인 창 없이 저장 후 닫힌다. 다른 퀴즈(랜덤·오답·문자)는 짧아서 나가기 전에 확인한다.
- **타이머(v2.7.0):** 학습 화면 머리줄의 작은 칩 하나(시계 + 남은 시간). 누르면 일시정지·재개. 멈췄을 때만 아래에 초기화·20분/스톱워치 줄이 나온다. 레슨이 끝나면 숨고 20분으로 돌아간다.
- **휴대폰:** "정답 확인"·"계속"은 화면 너비 버튼.
- **치트시트 칩 순서:** ★ 고정 → 긴급 장면(빨간 테두리) → 전체 → 나머지 장면. 화면 이름은 어디서나 "치트시트", "현지 정보".
- **판정 띠:** 맞으면 sage-soft 바탕 + 2.5px sage 윗선, 틀리면 rose-soft + rose 윗선. 답 버튼은 맞음 sage-dark 2px, 틀림 rose-dark 2px 테두리, 고른 보기는 ink 테두리.

## Do's and Don'ts

### Do:
- **Do** 파스텔 색을 Four-Step Tab Rule(soft·border·base·dark)대로만 쓴다.
- **Do** 원문을 그 화면에서 가장 크고 굵게(800) 두고, 그 아래 한글 발음을 sky-dark 700으로 둔다.
- **Do** 언어 강조색은 탑승권·도장·노선·도장첩에만 쓰고, 선택 상태는 ink로 표시한다.
- **Do** 터치 기기에서 누르는 요소를 최소 44px로 만든다.
- **Do** 동작 줄이기 설정에서는 이동을 빼고 색과 투명도 변화만 남긴다.
- **Do** 새 언어를 넣을 때는 `:lang()` 글꼴 스택을 추가하고, 원문 줄바꿈은 `line-break: strict`로 둔다.

### Don't:
- **Don't** 채운 초록 버튼을 한 화면에 여러 의미로 쓰지 않는다. "지금 할 일" 하나만 채운다.
- **Don't** 카드나 정보 상자에 눌림 받침(Press Edge)이나 진한 그림자를 주지 않는다.
- **Don't** 파스텔 base 색 위에 흰 글자를 올리지 않는다. 흰 글자는 cta와 danger 위에만 쓴다.
- **Don't** Pencil Gray보다 흐린 회색 글자를 새로 만들지 않는다.
- **Don't** 화면 확대를 막지 않는다(`user-scalable=no`, `maximum-scale` 금지).
- **Don't** 같은 일을 하는 버튼을 한 화면에 두 번 두지 않는다(예: 랜덤 퀴즈는 전체 노선 옆 한 곳).
- **Don't** 퀴즈 보기에 정답을 알려 주는 뜻·힌트를 답하기 전에 붙이지 않는다.

_마지막 정리: v2.4.3 (2026-12-12). v2.0.0 부록의 내용은 위 각 절에 합쳤다._

## 현지 정보: 공항 안내판 (v2.12.0)
- 어두운 판(`--board` #262c2e) 하나에 긴급 띠(rose-dark) + 주제 줄. 넓은 화면 두 열, 760px 이하 한 열. 카드·태그·VISA PAGE 번호·그림 칸은 쓰지 않는다.
- 주제 줄 = 픽토그램 판(76px, 휴대폰 60px, 바탕 `--picto-bg` #f6f5f1) + 핵심 문구(`--sign-yellow` #f2c443, fs-title·휴대폰 fs-strong, 800) + 한 줄 설명(`--board-muted`). `<details>`로 펼치면 노란 짧은 막대 글머리표 목록.
- 픽토그램: `assets/picto/{ja|zh}-{svg키}.webp` 256px, 먹색 #2d3436 단색 실루엣. 세금·긴급은 `ja-` 그림을 두 언어가 같이 쓴다(`pictoOf`). 새 주제 그림은 안티그래비티(한도 시 Gemini 웹)로 같은 시트를 참고해 만든다.
- 데이터: spec마다 `head`(안내판 큰 글씨), `summary`(한 줄), `bullets`(해요체 평문, 굵은 글씨·느낌표 없음). `tag`·`title`·`dailyTip`은 홈 현지 팁 카드용으로 남긴다.

## 라벨·장식 규칙 (v2.13.0)
- 알약(배경색+둥근 테두리) 라벨은 쓰지 않는다. `.badge`는 작은 굵은 글씨, 색은 의미(초록 완료, 장미 오답, 회색 보조)만. 예외: 오답노트 개수 동그라미(`#nav-notes-count`).
- 대문자·자간·고정폭은 탑승권 위(BOARDING PASS, 도시 이름, 칸 이름)에서만 쓴다. 숫자는 본문 글꼴 `tabular-nums`.
- 제목 위 라벨은 상태를 알릴 때만(`#today-gate-label`이 비면 숨김). 퀴즈 유형처럼 제목과 겹치는 표시는 두지 않는다.
- 장식 그라데이션 없음. 종이 질감(도장첩)과 칩 줄 끝 흐림 마스크만 예외.
- 버튼·링크 끝에 화살표를 붙이지 않는다. 띄운 가운뎃점(` · `)으로 메타를 잇지 않고 쉼표·괄호로 쓴다(붙여 쓰는 나열 `교통·이동`은 그대로).

## 홈 구조 (v2.14.0)
- 오른쪽 열(넓은 화면): 현지 정보 안내판 한 줄(`.tip-sign`, 현지 정보 탭과 같은 `--board`·`--sign-yellow`·픽토그램) → 도착지 안내(`.dest-facts`) → 학습 기록(상자 없음, 위 선 하나).
- 도착지 안내: 탑승권과 같은 종이·구멍 테두리(이 테두리 그라데이션은 종이 질감 예외). 현지 시각은 `Intl.DateTimeFormat` + `facts.tz`, 30초마다 홈에서만 갱신. 줄 데이터 `LANGUAGE_PACKS[lang].facts.rows[{l, v, s, spec}]`, `spec`이 있으면 `openSpec(spec)`으로 현지 정보 줄을 펼친다. 주요 도시 비행시간은 `<details>`(기본 접힘).
- 960px 이하: 도착지 안내는 탑승권 바로 아래(`.dest-facts-m`), 3줄 + [더 보기].
- 전체 노선은 줄 목록(가는 선, 오늘 줄만 `--accent-soft` 바탕), 카드 아님. 도움말은 소제목+문단, 번호 없음. 오십음표는 격자 한 장.

## 현지 정보 주제·상황 문장 (v2.15.0)
- 언어마다 긴급 띠 + 10줄(짝수, 넓은 화면 두 열에서 빈칸 없음). 새 주제는 `entry`(두 언어 공용 그림 `ja-entry`), `water`, 일본 `onsen`, 중국 `hotel`.
- spec의 `phraseIds`(기존 210문장 id)로 펼친 줄 아래 "이럴 때 이렇게 말해요" 문장 1~2개(`.say-btn`, 누르면 `speakPhraseById`). 휴대폰에서는 그림 칸까지 넓혀 쓴다.
- 비자·입국처럼 바뀌는 사실은 공식 발표로 확인하고 본문에 "YYYY년 M월 확인"을 붙인다.
- 한 주제는 한 줄에만 쓴다(예: 온천 예절은 `onsen`에만).

## 치트시트 줄 구성 (v2.16.0)
- 줄 하나 = (분류 이름: 전체·고정·검색일 때만) 목표 문장 버튼(누르면 크게 보기) · 읽기 · 뜻 · 흐린 팁 글자 + ☆·듣기·천천히.
- 같은 동작을 버튼과 문장 두 곳에 두지 않는다. 팁에는 상자를 씌우지 않는다.
- 빈 화면은 제목 한 줄과 할 일 버튼 하나. 머리 설명을 다시 쓰지 않고, 쓸 수 없는 버튼은 숨긴다.

## 글자 굵기·크기 역할 (v2.17.0)
- 800: 화면 제목, 목표 문장(일본어·중국어), 탑승권 공항 코드·DAY 숫자, 안내판 제목.
- 700: 항목 제목(코스 줄 제목 등), 주 버튼, 선택된 탭.
- 600: 값(도착 안내 값), 보조 버튼, 링크, 탑승권 영문 라벨.
- 400~500: 라벨, 부제, 설명.
- 12.5px 이하는 탑승권 영문 라벨, 개수 배지, 작은 버튼, 로마자에만. 설명·라벨은 14px.
- 선택 표시는 먹색(테두리·밑줄). 파스텔 바탕으로 선택을 나타내지 않는다.

## 언어 팩 추가 방법 (v3.0.0)

언어별 차이는 코드 분기가 아니라 `LANGUAGE_PACKS[code]` 데이터에 둔다. 새 언어는 팩 하나만 넣으면 된다.

- 필수 키: `code`, `speechLang`(음성 언어 태그), `name`, `flag`, `country`, `tagline`, `status`, `categories`(7개, ja와 같은 이름), `phrases`(210개, 분류마다 30개, id 1~210), `specs`(11개), `facts`, `charTabs`, `ui`, `fontVar`, `trip`.
- 문장 필드: `jp`(그 나라 글자), `kana`(로마자, `jp`와 같으면 자동으로 숨김), `ko`(한글 발음), `mean`, `tip`.
- 문자 탭: `charTabs`에 `{key, label, layout}`을 적는다. `key`는 `hiragana`·`katakana`·`kanji` 배열 중 하나, `layout`은 `grid`(가나 표) 또는 `cards`, `label`의 `{n}`은 글자 수로 바뀐다.
- 화면 문구: `ui.charsTitle`·`charsSub`·`specsTitle`·`specsSub`·`helpChars`. `helpChars`의 `{hiragana}` 같은 자리에는 개수가 들어간다.
- 글꼴: `:root`에 `--font-<code>` 변수를 두고 `fontVar`에 그 이름을 적는다. 앱이 `:lang(code)` 규칙을 자동으로 만든다.
- 탑승권 색과 도장: `trip.to`(공항 코드·도시), `accent`·`accentSoft`·`accentDark`(흰 바탕 대비 4.5:1 이상), `stamp`(176×176 webp, 기존 도장과 같은 모양을 안티그래비티로 만든다).
- 태국어처럼 말하는 사람에 따라 문장 끝이 바뀌면 `jp`·`kana`·`ko` 끝에 `{p}`(평서)·`{q}`(의문)를 두고 `POLITE` 표에 채울 말을 적는다. 이 토큰이 있는 팩이면 말끝 선택 줄과 보기 설정 토글이 자동으로 나온다.
- 공개 전에는 `status: 'hidden'`으로 넣는다. 언어 목록에 안 나오고 `?lang=<code>`로만 열린다. `'soon'`은 목록에 "준비중"으로 보인다.
- 점검: `node docs/superpowers/tests/passport-snap-packs.mjs`(데이터), `docs/superpowers/tests/passport-snap-ui.mjs`(ego-browser로 넘침·오류·줄바꿈).

## v3.4 (2026-12-13, 3차 평가 반영)
- 문자 상세 막대: 테두리는 `--border-strong`(강조색 아님). 휴대폰에서는 낮은 막대(글자 작게, 듣기·천천히 세로 쌓기, 팁은 자르지 않음), 한자·표지 단어 탭에서는 숨긴다(카드가 팁을 담음).
- 치트시트(휴대폰): 제목 줄 오른쪽에 [보기 설정]. 크게 보기를 한 번 연 뒤(`store.showcardSeen`)로는 안내 문장을 접는다. 크게 보기 표시(ICO_ZOOM)는 17px ink.
- 탑승권: 브랜드 줄은 "BOARDING PASS"만. 오늘 분량을 끝내면 꼬리표 라벨이 "내일". 오늘의 문장 아래 버튼은 [듣기] 하나.
- 도움말: 할 일 세 묶음(출발 전 매일 20분 / 현지에서 / 기록과 단축키).
- PC 메뉴 이름은 휴대폰 탭과 같게(학습·문자·치트시트·오답노트·현지 정보). 오답 0개면 숫자 배지를 숨긴다.

## v3.5 (2026-12-13, 4차 평가 반영)
- 크게 보기 줄 단위(lineUnits): 가타카나로 끝난 조각 뒤에 가타카나 조각이 오면 붙인다(スマ|ホ 방지). 한자끼리는 붙이지 않는다(중국어가 한 덩어리가 됨).
- 홈 문장 라벨: 배울 DAY가 있으면 "오늘 배울 문장", 아니면 "오늘의 한 문장". "다시 볼 문장"은 틀린 문장 전용.
- 현지 모드: ★가 없으면 `TRIP_PICKS`(저기요·화장실·이것 주세요·얼마예요) 4문장, 꼬리표 "추천". 출발 상태 표시는 알약 없이 accent-dark 굵은 글자.
- PC 홈 오른쪽 열 순서(출발 전): 도착 안내 → 현지 정보 안내판 → 학습 기록. 현지 모드에서는 안내판이 맨 위.
- 표지 단어 카드: 휴대폰 2열, 듣기 표시는 테두리 칩(카드 전체가 버튼).

## v3.6 (2026-12-13, 5차 평가 반영)
- 크게 보기 원문 크기: 글자 수로 먼저 잡고, 열린 뒤 실제 칸에 맞춰 이분 탐색(가로 넘침 없음, 화면 높이 45% 이하, 26~112px). 일본어는 높임 접두사(ご/お) 앞에서 줄을 바꿀 수 있다. 태국어·베트남어 로마자는 낱말 안에서 끊지 않는다.
- 코스 전환: 지금 코스에서 받은 도장이 있으면 확인 창("기록을 따로 해요")을 거친다.
- 노선의 오늘 줄: surface-2 바탕 + ink 글자, 강조색은 점과 선에만. 일본어 accent-soft는 #f6efe6(rose-soft와 구분).
- 태국어 첫 방문: 말끝을 고른 뒤에 코스 띠가 나온다. 치트시트 제목 아래에 지금 말끝과 바꾸기.
- 문자 탭 이름은 "○○ n자/n개"(괄호 없음). 베트남어 격자는 "성조 6개", "특수 문자 7개" 소제목으로 나눈다. 카드형 격자 칸 구분선은 box-shadow(마지막 줄도 선이 빠지지 않게).
- 초점 테두리 기본값: 2px ink. 오답노트 [삭제]와 도장첩 "입국 전"은 조용한 글자.

## v4.0 PC 화면 (2026-12-13, 961px 이상)
- 메뉴바 두 줄: 윗줄 로고 / 도움말·언어·버전·bypass 로고(우측 최상단), 아랫줄 메뉴 5등분 격자. 메뉴 아이콘은 하단 탭바와 같은 그림(.nav-ico). 선택 칸은 var(--accent) 바탕 + 흰 글자, 밑줄·아래 테두리 없음. 메뉴바 아래 2px ink 선.
- 1200px 이상: 내용 폭 min(1680px, 94vw). 치트시트는 목록 + 420px 미리보기(#phrase-preview, sticky, mouseover·focusin으로 갱신, 0건이면 안내). 문자는 표 + 340px 상세(char-detail-bar를 옆 패널로, kanji-mode면 한 칸). 오답노트 두 칸. 카드형 문자표는 auto-fit.
- 961~1199px: 두 줄 메뉴만 적용, 패널 없이 한 칸.
- 960px 이하: 바꾸지 않음.

## v4.1 (2026-12-13, 7차 평가 반영)
- PC 선택 메뉴 칸은 ink(#2d3436) 채움 + 흰 글자. 언어 강조색은 탑승권·도장·노선에만 쓴다(Ink Selection Rule을 PC 메뉴에도 적용).
- PC 글자 크기: 브랜드 17.5px, 메뉴 16px(--fs-body), 문자 상세 큰 글자 96px(PC 옆 패널 전용 단계로 추가).
- 1200px+: 치트시트 목록 최대 960px, 나머지 폭은 미리보기(작은 크게 보기 판: 크게 보기·발음 듣기·천천히·★). 0건이면 패널 숨김. 기본 보기는 촘촘히.
- 1200px+: 문자 머리줄은 패널 위까지 펼침, 상세 패널 clamp(340px, 26vw, 480px). 카드형 문자표는 inset 구분선, 남는 칸은 surface-2, 베트남어는 묶음 칸 수만큼 열.
- 1500px+: 홈 탑승권 최대 1020px, 오른쪽 칸이 남는 폭을 받음. 가나표 글자 38px.
- 확인 창 버튼은 tone으로 고른다: 지우기 등 되돌릴 수 없는 일만 rose, 코스 전환은 primary.

## v4.2 (2026-12-13, 8차 평가 반영)

- PC 긴급 판(≥1200px): 두 칸 grid. 왼쪽 머리·안내·번호(2열 고정, 6개면 2×3), 오른쪽 위 말하기 판(어두운 반투명 칸), 그 아래 주의 문장. 휴대폰·태블릿은 한 줄 그대로.
- 현지 모드: 카드 4장은 ★ 문장 먼저, 모자라면 TRIP_PICKS 추천으로 채움. 카드 위 꼬리표 "★ 내 문장"(언어 색) / "추천"(회색). 장면 칩 셋(식당·이동·쇼핑). 여행 중에는 노선 제목·목록을 숨김. 휴대폰도 카드 → 버튼 순서.
- 일본어 줄 단위: 한자끼리 이어지면 한 단위(何番線, 韓国語). 미리보기 원문은 `overflow-wrap: normal`.
- PC 치트시트(≥1200px): [보기 설정]으로 설정 접기, 장면 칩 한 줄 가로 스크롤 + roving tabindex, 촘촘 줄의 버튼 가로 배치.
- PC 홈(≥1500px): 오른쪽 칸 316~420px. 오늘 문장 아래 tip 한 줄(`#mini-phrase-tip`). 상단 기록 알약(session-pill) 숨김.
- 도장첩 빈 칸은 숫자만, `.book-date`는 본문 글꼴.
- 도착 시계는 시차와 상관없이 같은 큰 숫자.

## v4.3 (2026-12-13, 9차 평가 반영)

- 음성 실패: 세션에 한 번만 알림, 그 뒤 `canSpeakLang()`이 거짓이 되어 듣기 문제는 글자 문제로. 학습 화면 알림은 아래 버튼 위.
- 휴대폰 현지 모드: 노선·설명 줄 숨김, [문장 찾기][긴급]이 맨 위, 카드 2×2(뜻 생략), 그 아래 장면 칩.
- PC 현지 모드 꼬리표: 루틴 칸 대신 현지 시각·긴급 번호·출발일(`#stub-trip`).
- PC 홈은 다른 탭과 같은 폭(왼쪽 열 1fr, 오른쪽 316~420px). `html { scrollbar-gutter: stable }`.
- 치트시트: ★ 문장이 있으면 처음 열 때 "고정" 칸. 긴급 칩은 고르기 전에는 테두리 없는 빨간 밑줄 글자(선택 칩과 다른 모양).
- PC 퀴즈: 아래 버튼 줄을 보기 바로 아래 740px 상자로, 그 밑에 키보드 안내 한 줄.
- 크게 보기 아래 줄은 [복사][닫기]. 코스 안내 줄은 탑승권 아래(노선 위). 태국어 말끝을 고르기 전에는 탑승 버튼을 숨김.

## v4.3.1 (2026-12-13, 기술 점검 반영)

- 글자 크기 토큰과 남은 font-size를 모두 rem으로(기본 16px에서 화면은 같음). 사용자의 기본 글자 크기 설정을 따른다. `@media (max-width: 22em)`에서 상단 이름 글자를 숨긴다.
- 새 색 토큰: `--on-fill`(#fff, 채운 버튼·짙은 판 위 글자), `--book-paper`(#fbf8f1), `--sos-sub`(#f7e1e1), `--sos-text`(#fbeeee). :root 밖 직접 색은 mask의 #000뿐.
- 검색칸 `:focus-visible`은 2px ink 윤곽.
- 성능: 4배 느린 CPU에서 첫 화면 0.30초, 미리보기 2.8ms, 데이터 해석 1.7ms라 언어 데이터 나누기는 하지 않는다(나누면 오프라인에서 언어를 못 바꿈).

## v4.3.2 (2026-12-13, 2차 기술 점검 반영)

- 터치(`pointer: coarse`)에서 `.tip-nav` 44×44, `.ticket-link`·문자 상세 `.btn` min-height 44px. 버전·로고는 `::after` 44px 누름 칸(기존).
- ≤760px에서 `.topbar`·`.tabbar`·`.overlay`·`.egg`의 backdrop-filter 없음. 팝업 막은 rgba(45,52,54,0.58)로 조금 짙게.
- 점검 메모: 휴대폰 터치 크기는 화면 크기만 바꾸면 `pointer: coarse` 규칙이 안 걸려 작게 재진다. `Emulation.setTouchEmulationEnabled`를 켜고 잴 것.

## v4.4.0 (2026-12-13, 다크 모드)

- `prefers-color-scheme: dark`를 따르고, `html[data-theme="light|dark"]`로 고정한다(localStorage `bdtalk.theme`, head 첫 스크립트에서 먼저 적용해 깜빡임 없음). 도움말 아래 [화면] 세그먼트: 기기 설정대로/밝게/어둡게.
- 다크 토큰: bg #17191a, surface #212426, surface-2 #2a2e30, text #ecebe6, text-muted #a9b0ad, border #33393c/#4a5256. 파스텔은 -dark를 밝은 글자색, -soft를 어두운 틴트로 뒤집는다.
- 언어 색: JS는 `--trip-accent/--trip-soft/--trip-dark` 원료만 넣고, 화면 토큰 `--accent-soft`·`--accent-dark`는 다크에서 color-mix로 만든다. 채움(브랜드 마크·도장첩 판)은 `--trip-dark`를 그대로 쓴다.
- 흰 글자를 얹는 채움은 모드와 무관한 토큰을 쓴다: `--rose-fill` #8f3c3c(긴급 판·전화·SOS 칩·배지), `--cta`. `var(--text)` 바탕 위 글자는 `var(--bg)`.
- 픽토그램 바탕(`--picto-bg`)은 다크에서도 밝게(#e9e7e0) 둔다.
- 대비 점검: 다크 390·1440, ja·th 10개 화면 위반 0.

## v4.5.0 (2026-12-13, 상단 화면 전환 버튼)

- `.topbar-right` 맨 앞(도움말 왼쪽)에 `#theme-btn`: 밝을 때 달, 어두울 때 해 아이콘(`html.is-dark`로 전환), aria-label이 다음 동작을 말한다. 누르면 현재 실제 화면의 반대로 고정(`setTheme('light'|'dark')`). '기기 설정대로'로 되돌리기는 도움말 [화면]에서.
- 상단 이름 글자는 ≤26em(기본 416px)과 761~880px에서 숨기고 로고만.
