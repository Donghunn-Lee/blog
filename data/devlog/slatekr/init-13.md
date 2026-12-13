---
title: 'collector 자동화 — fetch_prices, fetch_financials 완료'
date: '2026-04-26'
dateText: 2026-04-26 ~ 04-27
label: 초기
order: 13
post: '015'
---
### [초기] collector 자동화 — fetch_prices, fetch_financials 완료 2026-04-26 ~ 04-27

**작업 배경**

EC2 cron 등록 전, collector 스크립트들을 매일 자동 실행해도 안전한 형태로 보강.
fetch_prices.py와 fetch_financials.py를 증분 갱신 + 멱등성 + 에러 격리 + 로깅 갖춘 형태로 전환.

**fetch_prices.py 수정**

- end 기준일을 today → yesterday (장중 미확정 데이터 적재 방지)
- DB 오류 종목별 격리 (db.rollback() 후 -1 반환)
- 카운터 정확화 — 기존엔 fetch_and_insert가 에러 시 0 반환해서 skip으로 잘못 집계됨, error 카운터는 항상 0이었음. 반환값 규약(양수=success, 0=skip, -1=error)으로 정리
- logging 모듈 도입, collector/logs/prices_YYYYMMDD.log + stdout 동시 출력
- 검증: 일요일 실행 시 전 종목 skip 정상(휴장으로 빈 응답), DB MAX(date)=금요일 확인, 멱등성 확인

**fetch_financials.py 수정**

- existing_keys 기반 증분 skip — run() 시작 시 DB의 모든 (ticker, year, quarter, report_type) 조합을 set으로 적재, 루프 내 즉시 skip
- TARGET_ACCOUNTS에서 사용 안 하는 total_debt 매핑 제거 (INSERT에도 없고 테이블 컬럼도 없어 묵살되던 dead code)
- DB 오류 격리 (insert_financial 내부 try/except + rollback), 카운터 정확화, logging 도입
- stocks.is_financial_filer 컬럼 추가 (DART 미공시 종목 영구 필터링)
  - migrate_add_financial_filer.py 마이그레이션 스크립트 추가
  - 적재 이력 있는 2,223개 = 1, 미적재 437개 = 0 초기 분류
  - mark_non_filer() — 신규 IPO 등으로 NULL 상태 진입한 종목 자동 분류용

**mark_non_filer 버그 발견 및 수정**

- 1차 구현: data is None일 때 무조건 mark_non_filer() 호출
- 검증 결과 부분 적재 700개가 모두 0으로 덮어쓰기 됨 (적재 이력 vs 마킹 결과 교차 쿼리로 700개 정확 매칭 확인)
- 원인: 부분 적재 종목은 어떤 분기는 공시하고 어떤 분기는 None 반환. 첫 None에서 0으로 마킹돼 다음 실행부터 호출 대상에서 빠짐
- 수정: existing_keys에서 filed_tickers set 추출 → 마킹 조건을 `data is None AND ticker not in filed_tickers`로 강화
- 잘못 마킹된 700개는 SQL로 1 복구 (적재 이력 있는데 0으로 표시된 행 일괄 UPDATE)

**실측 결과**

- 수정 전 (전체 재호출 가정): 약 5시간
- 1차 수정 후 (existing_keys만): 106분 — 부분 적재 종목 미적재 분기에서 DART None 누적
- is_financial_filer 도입 후 + 버그 수정 후: 47분 — 437개 완전 미공시 종목 제거됨
- 47분의 대부분은 부분 적재 700개의 평균 9.8분기 누락 × 0.3s sleep 누적

**설계 포인트**

- 정정 공시 반영은 의도적으로 제외 — 주간 풀 리프레시 모드가 별도 패턴, MVP+ 영역
- CFS → OFS 폴백 로직도 보류 — 별도/연결재무제표 데이터 정합성 트레이드오프 별도 검토 필요
- 마이그레이션 스크립트는 EC2 배포 시 재사용 위해 우선 보관 (DB 변경 이력 성격), 다만 이전 fetch_shares 마이그레이션 스크립트는 지난 작업 때 고려 없이 지워진 상태.
- collector/logs/는 .gitignore 처리

**블로그**

- collector 자동화 회고 1편 작성 : https://donghunn-lee-blog.vercel.app/blog/slatekr/015/
- fetch_prices 작업 내용, fetch_financials 작업 내용을 담은 글.
