---
title: 종목 상세 페이지
date: '2026-04-14'
dateText: '2026-04-14'
label: 초기
order: 5
---
### [초기] 종목 상세 페이지 2026-04-14

**신규 파일**

- `lib/dart.ts` — DART 공시 목록 API (Zod safeParse 검증, revalidate 3600)
- `shared/format.ts` — formatPrice / formatVolume / formatMarketCap / formatFinancial / formatRatio / formatEps
- `entities/stock/Skeletons.tsx` — 섹션별 skeleton (animate-pulse)
- `entities/stock/StockHeader.tsx` — 종목명·티커·시장·현재가·등락·거래량·시총
- `entities/stock/StockMetrics.tsx` — PER/PBR 직접 계산 (현재가 ÷ EPS/BPS) + EPS/BPS
- `entities/stock/StockFinancials.tsx` — 연간 매출·영업이익·당기순이익 (최근 3년)
- `entities/stock/StockDisclosures.tsx` — DART 공시 목록 (DART 뷰어 링크)
- `entities/stock/StockChart.tsx` — use client, lightweight-charts v5 AreaSeries
- `entities/stock/StockChartSection.tsx` — async SC 래퍼 (getDailyPrices → StockChart props 전달)

**수정 파일**

- `shared/types/stock.ts` — DartDisclosure 타입 추가
- `lib/stocks.ts` — getCorpCode() 추가 (DART용 corp_code 조회)
- `app/stocks/[ticker]/page.tsx` — 5개 섹션 × Suspense + generateMetadata + notFound()

**설계 포인트**

- 각 섹션 독립 Suspense — 섹션별 독립 fetch, 빠른 것부터 순차 렌더링
- 섹션 내부 try/catch — DB 오류/API 타임아웃이 다른 섹션에 전파되지 않음
- React.cache()로 getStockByTicker dedup — generateMetadata ↔ 페이지 간 DB 중복 조회 방지
- StockChartSection 서버 래퍼 패턴 — 데이터 fetch는 서버, 차트 렌더링은 클라이언트
- PER/PBR 실시간 계산 — DB 저장값 대신 현재가 ÷ EPS/BPS 직접 계산

**수정 사항 (코드 리뷰)**

- `StockMetrics.tsx` — `Awaited<ReturnType<...>>` → 도메인 타입 직접 import로 변경
- `shared/format.ts` — 한글 변수명 → 영어로 변경 (컨벤션 위반)
