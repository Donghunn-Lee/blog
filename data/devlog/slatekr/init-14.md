---
title: 'collector 자동화 — fetch_shares, fetch_stocks 완료'
date: '2026-04-27'
dateText: '2026-04-27'
label: 초기
order: 14
---
### [초기] collector 자동화 — fetch_shares, fetch_stocks 완료 2026-04-27

**수정 파일**

- `collector/fetch_shares.py`
  - logging 모듈 도입, collector/logs/shares_YYYYMMDD.log + stdout 동시 출력
  - fetch_stock_amount() 내부 try/except 제거 → 예외 그대로 상위 전파
  - main()에서 fetch_stock_amount() try/except 감싸 에러 격리 (error 카운터 증가 후 루프 계속)
  - UPDATE 실패 시 conn.rollback() + error 카운터 증가
  - 완료 로그에 에러 카운터 추가
  - print → logger 교체

- `collector/fetch_stocks.py`
  - logging 모듈 도입, collector/logs/stocks_YYYYMMDD.log + stdout 동시 출력
  - main()에서 fetch_stock_list() try/except 감싸 실패 시 logger.error 후 return
  - upsert_stocks() executemany + commit try/except 감싸 실패 시 rollback + logger.error
  - cursor.close() finally 보장
  - print → logger 교체

**설계 포인트**

- fetch_shares.py 증분 갱신 미적용 — shares는 매년 갱신되는 값이라 영구 skip 불가, 주 1회 전체 재호출(약 9분)이 단순하고 충분
- fetch_stocks.py는 upsert SQL 자체가 증분 갱신 — 신규 종목 INSERT, 기존 종목 name/market/updated_at 갱신, 별도 증분 로직 불필요

**블로그(작성 완료 - #16)**

- collector 자동화 회고 마무리 — fetch_stocks, fetch_shares 작업 및 collector 자동화 작업 결과 총정리
