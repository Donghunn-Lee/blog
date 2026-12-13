---
title: non-KRW 재무 자동 격리 — weekly red 원인 분석과 반자동화
date: '2026-10-30'
dateText: '2026-10-30'
label: 번외
order: 187
---
### [번외] non-KRW 재무 자동 격리 — weekly red 원인 분석과 반자동화 2026-10-30

**작업 배경**

10월 30일 Collector Weekly run #28이 실패했다. 원인은 JTC(950170, 2월 결산 외국 기업)의 2026 Q2 보고서가 JPY 표시통화로 공시되어 fetch_financials의 non-KRW 게이트가 exit 1을 낸 것. 설계된 알람이 정상 작동한 경우였지만, 기존 구조에서는 사람이 격리 SQL·collector 목록·web 매핑 세 군데를 고칠 때까지 매 run이 red로 남았다. 조사 중 JTC의 기존 적재 20행(2021 Q1~2025 Q4)도 게이트 도입(7/29) 전에 JPY 금액이 원화인 것처럼 들어가 있던 사실을 확인했다. 9월 27일 7종목 격리(4c2b270·f75d452)와 같은 유형의 반복이라, daily의 기업행위 처리(rescale_corp_actions.py)와 같은 반자동 패턴으로 바꿨다. 로드맵 외 운영 이슈 대응.

**신규 파일**

- web/sql/2026-11-01_stocks_reporting_currency.sql — stocks.reporting_currency(varchar(3), 기본 'KRW')·reporting_currency_at(timestamptz) 컬럼 추가와 기존 등록 20종목 시드. 검증 SELECT → BEGIN~COMMIT 구조
- web/sql/isolate_non_krw_ticker.sql — 자동 격리가 거절한 건의 수동 처리 템플릿({TICKER}·{CUR} 치환). 수치 7컬럼 NULL + 컬럼 갱신

**수정 파일**

- collector/fetch_financials.py — non-KRW 종목의 단일 소스를 코드 상수에서 DB 컬럼으로 옮기고, 신규 발견 건을 run 안에서 격리·등록
  - KNOWN_NON_KRW_TICKERS frozenset 삭제. get_non_krw_tickers(cursor)가 stocks.reporting_currency <> 'KRW'를 dict(ticker → 통화)로 읽어 main()에서 한 번 로드, run()·insert_financial()에 known_non_krw 인자로 전달
  - fetch_financial(): 대상 항목 통화 전체 집합을 _currencies로 결과에 추가(기존 _non_krw_currency는 유지)
  - insert_financial(): 등록 종목인데 통화가 미표기된 공시는 KRW 복귀 근거로 보지 않고 known_skip(외화 금액을 원 단위로 적재하는 구멍 차단). 미등록 종목의 미표기는 기존대로 적재
  - 신규 함수: prev_period(), decide_non_krw_isolation()(게이트, DB 쓰기 없음), render_isolation_sql(), isolate_non_krw()(트랜잭션 1개: SELECT … FOR UPDATE 스냅샷 → before.json → 수치 7컬럼 NULL(rowcount 대조) → stocks 컬럼 갱신(rowcount 1 대조) → COMMIT, 어긋나면 ROLLBACK), try_isolate_non_krw()(로그·summary 기록·known dict 갱신), update_known_currency()(등록 종목의 통화 전환 시 컬럼만 추종), NonKrwRun(run당 상한·산출물 디렉토리·summary 항목), _reopen()
  - run(): gate_skip의 non-KRW 분기에서 격리 시도. 성공은 isolated 카운터(exit 미기여), 거절만 new_non_krw_skip(exit 기여). 반환 튜플이 5개로 늘고 진행/완료 로그에 격리= 추가. known_skip 분기에서 update_known_currency 호출. 격리·갱신 중 connection 절단은 _reopen 후 다음 종목으로
  - main(): --force 여부와 무관하게 커넥션을 열어 known dict 로드. NonKrwRun 생성(stamp·GITHUB_RUN_ID). 루프 뒤 dump_summary()와 [NON_KRW_ISOLATED] n종목 WARNING. [GATE_SKIP] 메시지를 "격리 거절 non-KRW"로 바꾸고 수동 템플릿 경로 안내
  - 상수: MAX_NON_KRW_ISOLATIONS_PER_RUN = 3, _ISOLATE_COLS(7컬럼), NON_KRW_OUT_ROOT = logs/non_krw
- collector/tests/test_fetch_financials_gate.py — frozenset 의존 제거, known_non_krw dict 주입으로 교체. 추가 케이스: known 통화 미표기 → known_skip / 미등록 미표기 → 적재, prev_period 4분기 경계, 격리 게이트 거절 사유 7가지(통화 혼재·상한 초과·직전 KRW·직전 미공시+적재 이력·직전 조회 실패·직전 미공시+이력 0 통과·직전 같은 통화 통과), _FakeCursor로 UPDATE별 rowcount를 흉내 낸 트랜잭션 성공/롤백 3종, try_isolate_non_krw 상태 갱신·summary 기록. MainCorpsLookupExitTests에 get_non_krw_tickers patch 추가
- .github/workflows/collector-weekly.yml — Upload non-KRW isolation artifacts step 추가(collector/logs/non_krw/, if-no-files-found: ignore, actions/upload-artifact@v7). 게이트 step 앞
- web/src/lib/stocks.ts — StockRow·ActiveStockRow에 reporting_currency 추가, getActiveStockRow SELECT에 컬럼 포함. `getNonKrwCurrency(ticker): Promise<string | null>` 신설(KRW면 null). 기존 요청 단위 캐시를 타므로 쿼리 수 증가 없음
- web/src/entities/stock/StockFinancials.tsx — isNonKrwTicker 대신 getNonKrwCurrency를 try 블록 안에서 await. 통화가 있으면 재무 조회를 건너뛰고 안내, 조회 실패는 기존 hasError 경로
- web/src/entities/stock/StockMetrics.tsx — Promise.allSettled에 getNonKrwCurrency를 네 번째로 추가, logRejected(…, "reportingCurrency", …) 뒤 fulfilled·값 있음이면 안내 패널 반환. 실패는 KRW로 보고 지표 경로(격리된 재무는 "—"로 드러남)
- web/src/entities/stock/NonKrwNotice.tsx — props ticker → currency: string. 통화 미상 분기 삭제
- web/src/entities/stock/StockMetrics.test.tsx — @/lib/stocks mock에 getNonKrwCurrency 추가, beforeEach에서 null 반환
- web/src/shared/constants/nonKrwTickers.ts — 삭제(DB 컬럼이 단일 소스)
- web/CLAUDE.md — DB 마이그레이션 예외 항목과 데이터 수집 제약에 non-KRW 격리 규칙 추가

**설계 포인트**

- 원장 테이블 + JOIN vs stocks 컬럼 — 처음엔 기업행위 원장(corp_action_rescales)처럼 non_krw_tickers 테이블을 두고 web이 JOIN하는 안을 추천했다가, web의 stocks 조회 코드를 보고 컬럼 방식으로 바꿨다. 이유: ① web은 이미 상세 페이지마다 getActiveStockRow를 요청 단위로 캐시해 읽으므로 컬럼 하나면 쿼리도 테이블도 늘지 않는다 ② 통화 전환(900070 CNY→USD, 950190 HKD→USD)을 값 덮어쓰기로 처리할 수 있어 원장식 ended_at 상태 관리가 필요 없다 ③ 기업행위 원장의 PK가 하던 "이중 적용 방지" 역할은 여기서는 컬럼 값 자체(이미 non-KRW면 known 경로)가 한다. 감사 기록은 run artifact(SQL·before 스냅샷·summary)와 Actions 로그로 대신한다. 트레이드오프: 사건 이력(rcept_no·시각)이 DB에 남지 않고 reporting_currency_at 하나만 남는다
- 자동 NULL 처리의 게이트 — 운영 데이터를 run이 NULL로 바꾸는 것이 유일한 위험이라 세 겹으로 막았다. 같은 공시 안의 대상 항목 통화가 단일 비-KRW 통화일 것(혼재 거절), 직전 period 공시도 같은 통화일 것(직전이 KRW면 진짜 전환이거나 DART 라벨 오류라 사람이 판단 — 241560처럼 KRW 기간 행을 남겨야 하는 경우가 있다), run당 상한 3건(DART가 통화 필드를 일괄로 이상하게 내려주는 날 전부 거절되어 멈춤). 직전 period가 DART 미공시(013 확정)이고 적재 이력이 0행이면 첫 보고서로 보고 통과시킨다 — NULL 대상이 없어 등록만 하면 되기 때문. 조회 실패(013 아님)는 이력이 없어도 거절
- 격리 트랜잭션의 rowcount 대조 — SELECT … FOR UPDATE로 잠근 행 수와 UPDATE rowcount, stocks UPDATE rowcount(KRW 상태 조건 포함)가 전부 일치해야 COMMIT. before.json은 UPDATE 전에 디스크에 쓴다(쓰기 실패 시 커밋되지 않도록). 행을 지우지 않고 7컬럼만 NULL로 두는 이유는 기존 격리와 같다 — 행을 지우면 매 수집마다 DART 재조회·known WARN이 반복되고 total_equity를 남기면 sync_bps가 bps를 다시 채운다
- known 종목의 통화 미표기 공시 — 기존에는 "known 종목이 KRW로 복귀하면 적재"였는데, DART currency 필드가 비어 있는 공시도 같은 경로를 타 외화 금액이 원 단위로 들어갈 수 있었다. 명시된 KRW만 복귀로 인정하고 미표기는 known skip으로 바꿨다. 컬럼을 KRW로 되돌리는 건 자동화하지 않는다(사람 판단)
- 격리 성공은 exit 미기여 — isolated 카운터를 cap_skip과 분리해 격리까지 끝난 건은 WARN만 남기고 green. 거절 건과 VALUE_CAP 위반만 exit 1. VALUE_CAP은 통화 문제가 아니라 단위 오태그 의심이라 수동 판정으로 남겼다
- web의 실패 처리 분기 — StockFinancials는 통화 조회를 try 안에 넣어 실패 시 기존 "재무 데이터를 불러오지 못했습니다" 경로. StockMetrics는 allSettled에 포함해 부분 실패 패턴 유지, 통화 조회 실패는 KRW로 보고 지표 경로를 탄다(격리된 재무라면 "—"로 드러나 숨은 오류가 되지 않음)
- 배포 순서 — 컬럼 추가 SQL을 Neon에서 먼저 실행하고 push. 역순이면 weekly fetch_financials가 컬럼 없음으로 깨진다. 마이그레이션은 사용자가 직접 실행(운영 DB UPDATE·fetch_financials 로컬 실행은 세션 권한 분류기가 차단)

**검증 결과**

- 원인 분석 ✓ — run #28 로그: [NON_KRW_SKIP] ticker=950170 currency=JPY rcept_no=20261030000675, 게이트skip=1(신규 non-KRW=1), 신규 종목 1개. DART 직접 조회로 2025 사업보고서·2026 Q1·Q2 모두 JPY 확인, DB 2025 연간 매출이 DART JPY 금액과 일치
- collector unittest ✓ 147 passed
- web typecheck ✓ / eslint ✓ / vitest ✓ 70 files, 1208 passed, 2 todo
- 마이그레이션 ✓ 사용자가 Neon에서 실행, 시드 UPDATE 20
- CI ✓ Collector CI·Web CI 모두 success (2a894e1)
- Weekly run #29(41221691132) ✓ success, 14분. fetch_financials 로그: non-KRW 등록 종목 수: 20 → [NON_KRW_ISOLATED] ticker=950170 period=2026/11012 currency=JPY rows=20 → 완료 2026 Q2: … 게이트skip=0 … known=18, 격리=1, 오류=0. artifact non-krw-41221691132 3파일 2,501 bytes
- DB 사후 ✓ 950170 reporting_currency='JPY', reporting_currency_at 17:04:53Z, 재무 20행 모두 NULL, 등록 종목 21
- 운영 페이지 ✓ slate-kr.vercel.app/stocks/950170 핵심 지표·재무 요약 자리에 "재무 데이터 제공 제한" 안내, JPY 표기
- 통화 전환 경로(update_known_currency) ⚠ 유닛 테스트 없음, 실데이터로 미검증
- 격리 거절 경로 ⚠ 유닛 테스트만. 실제 run에서 거절 → artifact summary → 수동 템플릿 흐름은 미검증

**이슈**

- 2026-07-31 run #11 실패가 JTC 2026 Q1(7/30 접수, 게이트 도입 다음 날)과 같은 원인인지 미확인. 로그 미열람. 영향 없음(해당 period는 더 조회하지 않음)
- collector/probe/x30_export.ts, collector/probe/x32_count.ts, web/scripts/probe-x15-hidden-count.ts가 삭제된 nonKrwTickers.ts를 import한다. tsconfig·eslint 범위 밖이라 CI는 깨지지 않지만 실행하면 깨진다. 탐색용 스크립트라 손대지 않음 — 쓸 일이 생기면 getNonKrwCurrency 또는 SQL로 교체
- 등록 종목이 KRW로 명시 복귀하면 재무는 적재되지만 reporting_currency는 그대로여서 web은 계속 안내를 보인다. 컬럼 복귀는 사람 판단으로 남겨뒀고 로그 신호가 따로 없다. 발생 시 수동 UPDATE
- 격리 산출물 stamp가 runner 로컬 시각(UTC) 기준. 기업행위 쪽은 KST. 사소하지만 불일치
- 숨은 오염 가능성: 게이트는 새 공시만 검사하므로 게이트 도입 전 적재된 다른 비-KRW 종목이 있어도 다음 보고서가 나올 때 드러난다. 전 종목 DART 통화 스캔(약 2,600콜)으로 선제 확인 가능하나 미실행

**커밋**

- feat(collector): Isolate newly found non-KRW filers inside the weekly run (6383f86) — 컬럼 기반 known 목록, 게이트 통과 건 트랜잭션 격리·등록, 통화 미표기 처리, artifact 업로드, 마이그레이션·수동 템플릿 SQL
- feat(stock): Read the reporting currency from the stocks table (afa5476) — TS 상수 삭제, getNonKrwCurrency, NonKrwNotice에 통화 전달
- docs(web): Describe the non-KRW isolation exception and gate (2a894e1) — CLAUDE.md

**블로그**

- 글감 메모: "실패하는 알람을 반자동으로 바꾸기" — 코드 상수 두 개(collector·web)를 DB 컬럼 한 개로 모으면서, 운영 데이터를 자동으로 NULL 처리하는 작업에 어떤 게이트를 두었는지(단일 통화·직전 period 교차 확인·run당 상한·rowcount 대조). 기업행위 rescale과 비교

**다음 작업**

- 금요일 정기 weekly run이 950170을 known 18+1건으로 건너뛰어 green인지 확인
- 통화 전환(update_known_currency) 유닛 테스트 추가 — 실데이터 전환 종목(900070·950190)이 다음 보고서를 올릴 때 로그 [NON_KRW_CURRENCY_CHANGE] 확인
- 필요하면 전 종목 DART 최신 보고서 통화 일괄 스캔으로 숨은 비-KRW 적재 선제 점검
