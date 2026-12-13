---
title: 종목 상세 페이지 — Slate 패널 디자인 확립 + 레이아웃 정리
date: '2026-04-20'
dateText: '2026-04-20'
label: 초기
order: 7
---
### [초기] 종목 상세 페이지 — Slate 패널 디자인 확립 + 레이아웃 정리 2026-04-20

**작업 배경**

홈 UI·SEO 전에 디자인 언어를 먼저 확립하기로 결정.
홈 디자인을 잡으려면 종목 상세가 어떤 느낌인지 먼저 정해져 있어야 하고,
SlateKR이라는 이름의 의미 — 종목 정보를 독립된 판(slate)들로 쪼개어 보여주는 구조 — 를 시각적으로 구현.

**신규 파일**

- `entities/stock/StockPanel.tsx` — 섹션 공통 패널 래퍼 컴포넌트
  - `rounded-xl bg-neutral-900 p-6 border border-white/10` 기반
  - `variant` prop: `default | chart | financials | disclosures`
  - `noBorder` prop: 주 정보 섹션(헤더·지표·차트)에 적용

**수정 파일**

- `entities/stock/StockHeader.tsx` — StockPanel 적용, noBorder
- `entities/stock/StockMetrics.tsx` — StockPanel 적용, noBorder, 지표 2×2 그리드로 변경
- `entities/stock/StockChart.tsx` — StockPanel 적용, noBorder
- `entities/stock/StockFinancials.tsx` — StockPanel 적용, variant="financials"
- `entities/stock/StockDisclosures.tsx` — StockPanel 적용, variant="disclosures", 구분선 border-border/60으로 개선
- `app/globals.css` — 다크 배경 oklch(0.145) → oklch(0.09) (neutral-950 수준)
- `app/providers.tsx` — defaultTheme `"system"` → `"dark"`

**설계 포인트**

- 기존 7곳에 흩어진 패널 클래스 조합을 StockPanel로 통일
- 섹션별 색 시스템: 재무(teal-400) / 공시(amber-400) — 기능 색(빨강=상승·파랑=하락)과 충돌하지 않는 계열
- accent border는 `border-l-[3px] border-l-[color]/70` 방식
- 시각 위계: 헤더·지표·차트는 noBorder(주 정보), 재무·공시는 accent border(구조 데이터)
- 패널이 베이스 위에 떠있는 느낌을 위해 배경 강화
