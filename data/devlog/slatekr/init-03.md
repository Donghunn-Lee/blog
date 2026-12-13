---
title: lib/ 정규화 레이어
date: '2026-04-12'
dateText: '2026-04-12'
label: 초기
order: 3
---
### [초기] lib/ 정규화 레이어 2026-04-12

- `lib/db.ts` connection pool (mysql2, named export)
- `shared/types/stock.ts` — 도메인 모델 타입 (StockSummary, StockPriceSnapshot, StockFinancialSummary 등)
- Row 타입은 각 lib 파일 내부에만 존재 (외부 노출 없음)
- `lib/stocks.ts`, `lib/prices.ts`, `lib/financials.ts` — DB 조회 + 정규화 함수
