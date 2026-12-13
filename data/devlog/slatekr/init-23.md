---
title: 재무 슬레이트 데이터 확장 — 5년 + 분기 + 12지표
date: '2026-05-10'
dateText: '2026-05-10'
label: 초기
order: 23
post: '025'
---
### [초기] 재무 슬레이트 데이터 확장 — 5년 + 분기 + 12지표 2026-05-10

**작업 배경**

#024로 디자인 트랙 (2) 종결. 마지막 메모에서 다음 작업을 분기 데이터 트랙으로 잡아뒀음 — #023 인터랙션 데모 직후 별건 이슈 중 "재무 expand 표 축 변경(행=항목, 열=기간) + 연간/분기 토글"이 분기 데이터 화면 반영 없이는 의미가 안 사는 작업이었음. 기존 재무 슬레이트가 최근 3년 연간 × 3개 항목(매출/영업이익/당기순이익)만 표시 — #023에서 정한 슬레이트 6종 중 정보 밀도가 가장 약함. 이번 세션은 작업 A(재무 확장) 1~3단계를 한 호흡에 진행, 작업 B(기업 개요)는 후순위로 이월. DB에 2021~2025년 5년치 + 분기(Q1~Q3) 이미 적재 상태 확인 — collector 손댈 필요 없이 데이터 계층(lib) + 슬레이트 자체(UI) 작업으로 결 정리.

**신규 파일**

- 없음. UI 분리는 기존 파일 옆에 `StockFinancialsClient.tsx` 추가 형태로만 이뤄짐 (아래 수정 파일 항목 참고)

**수정 파일**

- `web/src/shared/types/stock.ts` — `StockFinancialSummary` 제거 → `FinancialPeriod` + `StockFinancials` 도입
  - `FinancialPeriod`: 연간/분기 통합 단일 타입, `quarter: number | null`로 구분 (`null` = 연간)
  - raw 7개 필드(revenue / operatingProfit / netIncome / totalAssets / totalEquity / eps / bps) + 파생 5개 필드(operatingMargin / netMargin / debtRatio / roe / roa) 포함
  - `StockFinancials`: `{ annual: FinancialPeriod[]; quarterly: FinancialPeriod[] }` 컨테이너
- `web/src/lib/financials.ts` — 전면 재작성
  - `safeDivide(a, b)` — null/0 안전 나눗셈 (모듈 내부 전용)
  - `calculateDerivedMetrics` — 영업이익률 / 순이익률 / 부채비율 / ROE / ROA 계산
  - `sumFlow` — flow 3개 항목 합산, 하나라도 null이면 null
  - `rowToFinancialPeriod` — row → 도메인 모델 공통 변환 (annual/quarter 모두 처리, quarter/reportType 필드를 row에서 그대로 읽음)
  - `buildQuarterlyPeriods` — 같은 연도의 분기 row + annual row를 받아 Q1~Q4 단분기 도메인 모델 배열 생성. Q1~Q3은 DB row 직접 변환, Q4만 `annual - (Q1+Q2+Q3)` (flow 항목), stock/주당 항목은 annual row 값 그대로
  - `getFinancials` — 반환 타입 `Promise<StockFinancials>`. 연도별 그룹핑 → buildQuarterlyPeriods → 최신순 정렬
  - `getLatestFinancial` — 반환 타입 `Promise<FinancialPeriod | null>`. 기존 쿼리 유지
- `web/src/shared/format.ts`
  - `formatFinancial` / `formatRatio` / `formatEps` null 반환값 `"-"` → `"—"` (em dash) 통일
  - `formatPercent(value: number | null)` 추가 — `value * 100` 후 `.toFixed(2) + "%"`, null이면 `"—"`
- `web/src/entities/stock/StockFinancials.tsx` — Server Component로 축소
  - `getFinancials(ticker)` 호출 후 결과를 `StockFinancialsClient`에 props 전달
  - 기존 `FinancialRow` 서브컴포넌트 제거 (행 구조 변경으로 의미 소멸)
  - try/catch 폴백 유지, 양쪽 탭 모두 비었을 때 "재무 데이터 없음" 표시
- `web/src/entities/stock/StockFinancialsClient.tsx` — 신규 생성. `"use client"`
  - `useState`로 탭 상태 관리, shadcn `Tabs` 사용 (패널 헤더 우측 정렬)
  - `METRIC_ROWS` 배열로 12개 지표 행 정의 (key / label / formatter 분리)
  - `FinancialsTable` 내부: 지표명 열 `sticky left-0 bg-sage-bg z-10`, 컨테이너 `overflow-x-auto`
  - 열 헤더 — 연간: `2025년` 형태 / 분기: `2025 Q3` 형태 (연도 모두 표시)
  - 기본 탭: `"annual"`, 단 annual 비어있고 quarterly만 있으면 `"quarterly"`로 시작
  - 데이터 가공은 Server Component 측에서 — 연간 `slice(0, 5)`, 분기 `slice(0, 4)` (롤링 최근 4개)
- `web/src/entities/stock/StockMetrics.tsx` — 타입 호환만 적용 (`StockFinancialSummary` → `FinancialPeriod`), 로직 변경 없음

**설계 포인트**

- **lib 정규화 레이어 역할 확장** — #006 시점에는 변환 내용이 snake_case → camelCase, Date → 문자열 같은 형태 정리 수준. 이번 작업으로 (a) DART YTD 누적을 단분기로 차분, (b) 파생 지표 계산이라는 두 가지 책임이 추가. "DB Row 타입과 도메인 모델이 다를 때 변환한다"는 원래 정의에 더 부합하는 형태로 진화. UI 컴포넌트에 도메인 모델만 노출한다는 원칙 강화
- **연간/분기 통합 타입** — 필드가 거의 같고 UI에서도 같은 행 구조로 표시. 분리 이득 없음. `quarter: number | null` 단일 필드로 구분 — `quarter === null` 검사가 의미 있는 분기점 역할
- **표시 항목 12개 확정 — DB 적재분 + 계산 가능분만** — 부채총계 / 자본금 / 영업·투자·재무활동현금흐름 / FCF / 이자발생부채 / 자본유보율 / 현금DPS / 배당수익률 / 배당성향 / 발행주식수 / 당기순이익(지배·비지배) / 자본총계(지배·비지배) / 세전계속사업이익 / 영업이익(발표기준) 등은 DB 미적재. 추가하려면 collector + DB 스키마 동시 수정 필요 — 이번 작업의 결과 다름. 별도 트랙으로 이관 (특히 현금흐름은 기획 시점부터 별도 트랙으로 명시됨)
- **확장 패널 보류** — 기획 단계에선 기본 4개 + 확장 시 추가 8개로 분리 고려. 실제 12개 정도면 한 화면에 부담 없고, 확장 패널 도입 시 styleguide의 Panel Expand 데모도 추가로 정합성 맞춰야 함. 정보가 더 늘어났을 때 다시 꺼내보기로 — styleguide 동기화 작업도 같이 보류
- **분기 탭 = 최근 4분기 롤링** — "특정 연도 Q1~Q4 묶음" 안과 비교. 분기 탭의 일반적 사용 시나리오가 "최근 흐름 확인"이라 롤링 쪽이 자연스러움. 동기 비교(YoY)는 연간 탭의 역할로 분리
- **shadcn Tabs 채택** — 키보드 접근성·focus 관리가 기본 제공. 직접 작성하면 같은 가치를 재구현하는 dead 작업
- **DB 단분기 저장 유지** — 직접 단분기로 저장하는 안 검토했으나 폐기. (a) DART가 누적으로 공시하는 게 원본 형태라 DB는 원본 보존이 정합성에 유리, (b) 분기 정정 공시 시 원본 YTD 없이는 재계산 불가, (c) 5년 × 4분기 = 최대 20행 처리라 산술 비용 무관, (d) `revalidate 43200`으로 페이지 캐싱돼 매번 계산되지도 않음. lib에서 변환하는 게 책임 분리 측면에서도 명확. **다만 이번 세션 끝에 DB가 실제로는 단분기로 적재돼 있음이 확인됨 — collector 단계에서 어느 시점에 변환된 듯. 정합성 논리는 유효하나 실 데이터 형태와 가정이 어긋난 상태라 추후 collector 확인 필요**
- **버그 수정 별도 커밋** — amend로 1단계 커밋에 합치는 안 검토. amend가 의미상 정확하지만 (a) 가정 오류 흔적이 히스토리에 남는 게 회고 가치 있음, (b) 1단계 커밋 push 전이라 amend 비용 없었으나 별도 커밋 선택. fix(lib) 커밋이 정정 사례로 남음

**검증 결과**

- 5년치 연간 + 분기 데이터 lib 정상 반환, 빌드/타입 체크 통과 ✓
- 축 전환 적용 — 12지표 행 / 기간 열 구조 정상 렌더 ✓
- shadcn Tabs 헤더 우측 배치, 키보드 탭 이동 정상 ✓
- 모바일 뷰포트 가로 스크롤 + 지표명 sticky 동작 확인 ✓
- 빈 값 `—` 통일 적용 확인 ✓
- **분기 변환 버그 발견** — 삼성전자 2025년 분기 매출 Q2 -45,742억(음수), Q3 영업이익률 65%, Q4 247만억(연간보다 큼). 차분 결과가 명백한 이상치 ✗
- DB 직접 조회로 진단 — 2025 Q1 79,140,503,000,000원(=791,405억)이 네이버 표시 단분기 매출과 일치. DB가 누적이 아닌 **이미 단분기 값**으로 적재돼 있음 확인
- `convertYtdToQuarterly` → `buildQuarterlyPeriods`로 재작성, Q1~Q3 row 직접 변환 + Q4만 `annual - (Q1+Q2+Q3)`. 수정 후 분기 매출이 네이버 단분기 값과 일치 ✓
- BPS 모든 셀 비어 있음 확인 — DB 분기 row의 `bps` 컬럼이 NULL. 연간 row 측 미확인. collector 단계 누락 가능성 ⚠ (별도 트랙)
- 일부 종목에서 음수/음수 = 양수로 영업이익률 나오는 케이스 잠재 — 분기 변환 정상화 후 대부분 해소됐으나 정책 미정. 디테일 트랙에서 처리 예정

**별건 이슈 (메모만)**

- **기간 정렬 방향** — 현재 좌측이 최신, 시간 흐름 직관과 어긋남. 좌(과거) → 우(최신)로 정정 필요. 디자인 트랙 (3) 디테일에서 처리
- **단위 표기 분리** — 셀마다 `억원` / `원` / `%` 반복 → 시각 노이즈. 셀에서 단위 제거하고 지표명에 단위 표기(`매출(억원)`) 또는 헤더 영역 단위 명시로 변경. 네이버 증권 표 방식
- **음수 색상 처리** — 현재 음수에 별도 색상 없음. 한국 재무 표 관행대로 음수 = 빨강. "경고"가 아니라 "값의 방향성 표시"로 포지셔닝. 다크/라이트 모드 톤 조정 필요
- **BPS 누락 원인 점검** — 분기 row `bps` NULL. PER/PBR도 파생 지표로 계산하기로 #006~#008 시점에 결정됐는데 언젠가부터 미적용. collector 단계 또는 DB 적재 단계 어디서 빠졌는지 확인 필요. 디테일 트랙에서 같이
- **음수/음수 영업이익률 정책** — 매출 음수 또는 영업이익 음수일 때 비율 표시 방식 (그대로 / 매출 음수면 `—` / 둘 중 하나라도 음수면 `—`). 회계 관행은 매출 음수 시 `—` (안 B). 단분기 변환 결과로 매출 음수가 가끔 발생 (이번 세션 화면에서도 -45,742억 사례 확인됨, 다만 그건 변환 버그였음). 디테일 트랙에서 정책 확정
- **상세 페이지 구조 재설계** — 차트/재무/공시 종 나열의 스크롤 부담. 네이버 증권 방식(헤더 + 가로 nav + 탭 전환) 검토 중. 렌더링/SEO 결정 동반 필요 — (1) 단일 페이지 SSR + 클라이언트 토글 / (2) 라우트 분리(`/stocks/[ticker]/financials` 등) / (3) Parallel Routes. CLAUDE.md 명시 강점인 "SEO 가능한 공개 상세 페이지"와 정합성 점검 필요. 결정 자체가 한 편 분량의 회고 글 무게. 디자인 트랙 (3)에서 본격 진입
- **기업 개요 (작업 B)** — 원래 이번 세션 계획에 작업 A 다음 순서로 잡혀 있었으나 후순위 이월. DART company.json + 사업보고서 "주요사업" 섹션 Gemini 요약 + DB 캐시 파이프라인. 디자인 트랙 (3) 종료 후 진입

**커밋**

- `feat(lib): extend financials with 5yr quarterly data and derived metrics` — 도메인 타입 재설계(FinancialPeriod / StockFinancials), lib 전면 재작성(safeDivide / calculateDerivedMetrics / convertYtdToQuarterly / rowToFinancialPeriod), StockFinancials·StockMetrics 타입 호환
- `feat(ui): redesign financials section with axis swap and period tabs` — 축 전환(행=지표, 열=기간), 연간 5년 / 분기 4개 롤링 탭, shadcn Tabs, 12지표 모두 표시, 모바일 sticky 첫 열, `formatPercent` 추가 및 빈 값 `—` 통일, netMargin·roa 필드 추가, Server/Client 분리(StockFinancials + StockFinancialsClient)
- `fix(lib): correct quarterly conversion (DB stores single-quarter values)` — `convertYtdToQuarterly` 제거 → `buildQuarterlyPeriods` 재작성. Q1~Q3 DB row 직접 변환, Q4만 `annual - sum(Q1~Q3)` (flow 항목), stock/주당 항목은 annual 값 그대로. `sumFlow` 헬퍼 추가, `rowToAnnual` → `rowToFinancialPeriod`로 일반화

**블로그**

- 게시 완료: https://donghunn-lee-blog.vercel.app/blog/slatekr/025/
- 작성 과정에 진통 있었음 — 직전 글 톤/형식 사전 확인 안 한 점, 트랙 흐름 정합성 점검을 Ethan 측에서 짚어준 점, 제목 형식 같은 기본 디테일 놓친 점. 다음 블로그 작업부터 직전 글 1~2편 실제 확인 후 진입

**다음 작업**

- **재무 슬레이트 디테일 처리 및 버그픽스** — 기간 정렬 방향 정정 / 단위 표기 분리 / 음수 색상 처리 / BPS 누락 원인 점검 / 음수 비율 표시 정책 확정
- **디자인 트랙 (3) — 상세 페이지 구조 재설계** — 헤더 + 가로 nav + 탭 전환 구조 검토. 렌더링/SEO 전략 결정(단일 페이지 토글 / 라우트 분리 / Parallel Routes 중 택일). 결정 자체가 한 편 분량 회고 무게
- **기업 개요 (작업 B, 이월)** — DART company.json + Gemini 요약 + DB 캐시. 디자인 트랙 (3) 종료 후 진입
- **collector 점검 (별건)** — DB 분기 row가 단분기 값으로 적재된 경위 / BPS NULL 원인. 디테일 트랙과 별개로 한 번 정리 필요
