---
title: DB 스키마 + 데이터 파이프라인
date: '2026-04-07'
dateText: '2026-04-07'
label: 초기
order: 2
---
### [초기] DB 스키마 + 데이터 파이프라인 2026-04-07

- DB 스키마 확정: `stocks`, `daily_prices`, `financial_statements` 3개 테이블
- `financial_metrics` 별도 테이블 없음 — PER/PBR은 조회 시점 계산
- mysql2 직접 쿼리 (Prisma 미사용)
- `fetch_stocks.py` — FSS API로 KOSPI/KOSDAQ 2659개 종목 적재
- `fetch_prices.py` — pykrx OHLCV 1년치 636,099건 적재
- `update_corp_codes.py` — DART corp_code 매핑 2659건
- `fetch_financials.py` — DART 재무제표 2024 연간 2031건 적재
