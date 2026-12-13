---
title: 재무 슬레이트 디테일 + BPS 구현 + collector 점검
date: '2026-05-11'
dateText: '2026-05-11'
label: 초기
order: 24
post: '026'
---
### [초기] 재무 슬레이트 디테일 + BPS 구현 + collector 점검 2026-05-11

**작업 배경**

#025 별건 이슈로 메모해둔 4개(기간 정렬 방향 / 단위 표기 분리 / 음수 색상 처리 / BPS 누락)와 collector 점검(DB 단분기 적재 경위 / BPS NULL 원인)을 한 세션에 묶어 처리.

**신규 파일**

- `collector/backfill_bps.py` — financial_statements 전 row 대상 BPS 백필. total_equity / stocks.shares 계산 후 UPDATE. 멱등성 보장

**수정 파일**

- `web/src/entities/stock/StockFinancialsClient.tsx`
  - 컬럼 정렬 방향 — `[...periods].reverse()`로 좌(과거) → 우(최신) 변경
  - 단위 표기 — 셀 내 단위 제거, 패널 헤더에 `단위: 억원, %, 원, 배` 한 줄 추가
  - 음수 색상 — raw 값 < 0 조건으로 `text-destructive` 적용
  - PER/PBR 행 추가 — METRIC_ROWS에 포함, `null` 초기화 (`—` 표시)
- `web/src/shared/types/stock.ts` — `FinancialPeriod`에 `per: number | null`, `pbr: number | null` 추가
- `web/src/lib/financials.ts` — `rowToFinancialPeriod` BPS null 고정 코드 제거, DB 값 직접 읽도록 수정
- `web/src/shared/format.ts` — formatter 함수에 `withUnit` 옵션 추가 (기존 호출부 영향 없음)
- `collector/fetch_financials.py` — `insert_financial()` 시점에 `stocks.shares` 조회 후 BPS 자동 계산 추가

**설계 포인트**

- **음수 비율 표시 정책 확정** — 업계(네이버 증권 등) 관행대로 음수 그대로 표시. 매출 음수 케이스는 데이터 단에서 처리할 문제로 판단, UI에서 막지 않음
- **단위 표기 위치** — 셀마다 단위 반복은 시각 노이즈. 헤더 한 줄로 몰아쓰는 방식이 네이버 증권 등 주식 서비스 관행과 일치
- **BPS 계산 책임 위치** — DART가 BPS를 직접 제공하지 않아 `total_equity ÷ stocks.shares`로 계산. 매 요청마다 JOIN하는 lib 단 계산 대신 collector INSERT 시점에 계산 후 저장 — revalidate 캐싱과 정합성, 런타임 비용, 책임 분리 모두 유리
- **PER/PBR 재무 표 미표시** — 과거 연도 기말주가 데이터 없어 계산 불가. 핵심 지표 슬레이트(현재가 기준 최신값)에서만 표시하는 구조 유지. 재무 표는 `—`로 두는 게 의미상 정직함. 향후 `daily_prices` 전체 기간 적재 후 연도별 기말주가로 계산 예정 — 별도 트랙

**검증 결과**

- 컬럼 정렬 방향 정상 적용 ✓
- 단위 헤더 표시, 셀 숫자만 표시 ✓
- 음수 값 `text-destructive` 정상 적용 ✓
- BPS 백필 — updated 2,145건 / skipped 2,528건(shares 미수집 종목, ETF/ETN 추정) / error 0건. 충전율 ~93% (EPS ~85~89%보다 높음 — EPS는 DART 공시 미존재 시 NULL이지만 BPS는 재무제표 + shares만 있으면 계산되기 때문)
- BPS 핵심 지표 슬레이트 + 재무 요약 표 정상 표시 ✓
- DB 단분기 적재 경위 확인 — DART `fnlttSinglAcntAll`이 분기 `reprt_code` 기준으로 단분기 값을 직접 반환. collector에 변환 로직 없음. #025 변환 버그는 YTD라는 잘못된 가정 하에 불필요한 변환 코드가 들어가 있었던 것 — 실제 데이터 흐름은 처음부터 단분기 그대로였음 확인

**이슈**

- **EPS/BPS/ROE/ROA 수치 불일치** — 현재 연결 전체 기준 계산. 업계 관행은 지배주주 귀속 기준. 네이버 증권 산식 확인 결과: EPS = (지배)당기순이익 / 수정평균발행주식수, BPS = (지배)자본총계 / 수정기말발행주식수(자사주 차감), ROE = (지배)당기순이익 / (지배)자본총계 평균. `당기순이익(지배)`, `자본총계(지배)`는 DART에서 확보 가능 — collector + DB 스키마 수정 필요. ROA는 전기 자산총계를 DB에서 참조해 평균 계산만 추가하면 됨. PER/PBR은 과거 연도 기말주가 필요 — `daily_prices` 전체 기간 적재 후 재무 적재 시점에 함께 계산하는 방식 확정. 수정주식수(우선주 포함, 자사주 차감)는 무료 API로 확보 불가 — "수정주식수 미반영" 수준의 잔존 오차로 허용. 다음 세션에서 범위와 순서 정리 후 진행

**커밋**

- `feat(ui): financials table detail polish — column order, unit labels, negative coloring` — 컬럼 좌(과거)→우(최신) 정렬, 단위 헤더 이동, 셀 단위 제거, 음수 `text-destructive`, PER/PBR 행 추가, `FinancialPeriod`에 per/pbr 필드 추가
- `fix(collector): implement BPS calculation from total_equity / shares` — `insert_financial()` BPS 자동 계산 추가, `backfill_bps.py` 작성 및 실행

**블로그**

- 작성 완료: https://donghunn-lee-blog.vercel.app/blog/slatekr/026/

**다음 작업**

- **EPS/BPS/ROE/ROA 산식 수정** — `당기순이익(지배)`, `자본총계(지배)` DART 수집 추가 + DB 스키마 수정 + ROA 평균 계산 적용 + PER/PBR용 `daily_prices` 전체 기간 초기 적재 + 백필. 범위와 순서는 다음 세션 초입에 결정
- **디자인 트랙 (3) — 상세 페이지 구조 재설계** — 헤더 + 가로 nav + 탭 전환 구조. 렌더링/SEO 전략 결정(단일 페이지 SSR + 클라이언트 토글 / 라우트 분리 / Parallel Routes 중 택일)
- **EC2 배포** — 디자인 트랙 (3) 완료 후
