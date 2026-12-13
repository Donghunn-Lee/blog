---
title: 시가총액 계산
date: '2026-04-21'
dateText: '2026-04-21'
label: 초기
order: 8
---
### [초기] 시가총액 계산 2026-04-21

**작업 배경**

StockHeader에 시가총액이 null로 표시되던 문제 수정.
stocks 테이블에 shares 컬럼이 없었고, 상장주식수 소스 확보가 필요했음.

**신규 파일**

- `collector/fetch_shares.py` — DART stockTotqySttus.json API로 보통주 발행주식총수(istc_totqy) 조회, stocks.shares 업데이트
- `collector/migrate_add_shares.py` — stocks 테이블에 shares BIGINT NULL 컬럼 추가 마이그레이션

**수정 파일**

- `collector/fetch_stocks.py` — shares 컬럼 upsert 포함 (현재는 DART fetch_shares.py가 주 소스)
- `shared/types/stock.ts` — StockSummary에 marketCap: number | null 추가
- `lib/stocks.ts` — StockRow에 shares 추가, getStockByTicker()에서 shares × 최근 종가로 marketCap 계산 (null-safe), searchStocks()는 marketCap: null 고정
- `entities/stock/StockHeader.tsx` — marketCap 소스를 stock.marketCap으로 교체

**설계 포인트**

- 시가총액은 DB 저장값 없이 조회 시점 계산 (shares × close)
- searchStocks()에서 marketCap 계산 생략 — 검색 결과 N개 종목 가격 일괄 조회는 과도한 부하
- 2659개 중 2361개 shares 적재 완료, 나머지 298개는 DART 미등록 종목 (ETF/ETN 추정)

**다음 작업**

- 공시 해석 레이어 구현
