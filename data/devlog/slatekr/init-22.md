---
title: 디자인 트랙 — 종목 상세 토큰 적용 + Tailwind v4 함정 정리
date: '2026-05-08'
dateText: '2026-05-08'
label: 초기
order: 22
post: '024'
---
### [초기] 디자인 트랙 — 종목 상세 토큰 적용 + Tailwind v4 함정 정리 2026-05-08

**작업 배경**

#023에서 토큰 시스템 + `/styleguide` 라우트까지 정비. 이번은 종목 상세에 토큰을 실제로 박는 (2)단계. 사전 결정 4건(분기 데이터 수집 경로, 카운트업 적용 범위, 호가 단위 함수 위치, AI 요약 버튼 발견성)을 정리한 뒤 5 프롬프트로 분할 진행. 작업 도중 Tailwind v4 + shadcn 조합에서 발생하는 함정 2건이 추가로 드러나 그 진단·해결까지 같이 묶임.

**신규 파일**

- `web/src/lib/getTickSize.ts` — KRX 호가 단위 분기(2023-01-25 개정 기준 7구간), 단독 파일 named export. 순수 함수
- `web/src/entities/stock/PriceCountUp.tsx` — "use client", `requestAnimationFrame` 기반 카운트업
  - props: `from` / `to` / `duration` (기본 800) / `className`
  - `getTickSize(to)`로 도착 가격 기준 step 산출, easeOutCubic(`1 - (1-t)³`) 보간
  - `Math.round((eased * diff) / tickSize) * tickSize`로 호가 단위 정렬
  - 마지막 프레임 `setDisplayed(to)` 강제로 tickSize 나눗셈 나머지 보정
  - `from === to` early return + `cancelAnimationFrame` cleanup
  - SSR 초기 렌더는 `from` 값 → 하이드레이션 mismatch 회피

**수정 파일**

- `web/src/entities/stock/StockPanel.tsx` — variant prop 도입
  - `StockPanelVariant = "plain" | "sky" | "sage" | "amber" | "lavender" | "peach"` + `PANEL_VARIANT_CLASSES` 매핑 객체(SCREAMING_SNAKE_CASE)
  - `rounded-lg shadow-slate p-6` 형태 토큰 통일 (기존 `rounded-xl` → `rounded-lg`)
  - `noBorder` + variant 결합 시 배경색만 적용
  - 좌측 border accent 시스템 제거
- `web/src/entities/stock/StockMetrics.tsx` — `<StockPanel noBorder>` → `variant="sky"` (noBorder 제거)
- `web/src/entities/stock/StockFinancials.tsx` — `variant="sage"`
- `web/src/entities/stock/DisclosuresSection.tsx` — `variant="amber"` 적용 + 행 슬라이드 인 인터랙션 전면 재구성
  - `useState(hovered)` + `<li onMouseEnter/onMouseLeave>` 구조 (Tailwind v4 보간 함정 회피)
  - 슬라이드 인 inline style: `opacity` / `transform: translateX(8px → 0)` / `pointerEvents` / `transition: all 150ms cubic-bezier(0.4, 0, 0.2, 1)`
  - 버튼 라벨: `[AI]`는 상시 노출, `요약`은 `max-width 0 → 3rem` + opacity 토글로 슬라이드 인
  - 행 wrapper `-mx-6 px-6` full-bleed 처리 — hover bg가 패널 전체 폭 채우도록
  - 버튼 bg는 `bg-elevated` 클래스 (토큰 정정 후)
  - shadcn `<Button>` 제거, plain `<button>` 사용
- `web/src/entities/stock/StockHeader.tsx` — 가격 표시 부분만 `<PriceCountUp from={prev?.close ?? latest.close} to={latest.close} />`로 교체. `prev` 조회는 기존 컴포넌트가 이미 수행 중이라 prop drilling 없음
- `web/src/entities/home/ServiceValue.tsx` — 3카드에 `sky / sage / amber` variant 적용
- `web/src/features/disclosure-summary/SummarySlate.tsx` — SheetContent에 `bg-lavender-bg border-l border-lavender-border` 적용
- `web/src/app/globals.css` — `@utility text-secondary` 추가
  ```css
  /* shadcn --secondary와 키워드 충돌 회피 — @theme inline 사용 시 bg-secondary가 깨짐 */
  @utility text-secondary {
    color: var(--text-secondary);
  }
  ```
- 다크 잔존 클래스 일괄 정리 (StockPanel / DisclosuresSection / SearchResultCard) — `bg-neutral-*`, `bg-zinc-*`, `border-white/*`, `hover:bg-neutral-7|800` → `bg-elevated` / `bg-base` / `border-subtle` / `hover:bg-muted`

**설계 포인트**

- **좌측 border accent → 면 색 전환** — 기존 StockPanel은 다크 베이스 위에서 좌측 띠로 섹션 색을 표현. #023에서 결정한 5색 슬레이트가 면 색 기반 3단계(bg/border/accent) 시스템이라, 면 색이 들어간 상태에서 좌측 띠는 같은 신호 중복. 시각 잡음이자 디자인 언어 일관성 저하. variant prop으로 일원화하면서 좌측 border accent는 폐기
- **noBorder 제거 (StockMetrics)** — 다크 시절 헤더와 한 덩어리처럼 보이게 하려는 의도였으나, sky 면이 그 역할을 대신하는 지금은 위아래 plain 섹션과의 경계만 흐리게 만듦. 면 색 시스템에 일관 적용
- **사전 결정 4건의 처리**
  - 분기 데이터 수집 경로 → (c) 보류. 재무 expand 축 변경은 분기 데이터 없이는 어색한 표가 되거나 disabled 토글이 됨. 디자인 트랙 (3) 또는 별건으로 이관
  - 카운트업 적용 범위 → (a) 종목 상세 헤더 가격에만. 관심종목 카드는 목록 스캔 맥락이라 카운트업 산만, 핵심 지표는 정적 수치(PER/PBR) 성격이라 카운트업 의미 안 맞음. "가격 존재감 전달 장치" 정의에 부합하는 자리에만
  - 호가 단위 함수 → `lib/getTickSize.ts` 단독 파일. 도메인 의미 명확, 재사용 가능성 있음, 테스트 가치 있음 — CLAUDE.md 분리 기준 충족
  - AI 요약 버튼 발견성 → 처음엔 ghost 상시 노출로 가닥. 실제 적용 후 절제와 발견성 둘 다 어중간(흐려져도 글자가 다 보이고, 주의도 못 끌고). 팝오버 분기안도 검토(클릭 단계 +1 마찰)했으나 폐기. 최종 styleguide의 행 슬라이드 인 데모 적용 + `[AI]` 토큰만 상시 노출하는 절충안. 발견성은 [AI] 토큰이, 시각 절제는 평소 흐린 상태가 담당
- **카운트업 + 호가 단위** — 부드러운 보간이 아닌 호가 단위 step으로 끊어서 이동. 주식 정보 서비스다운 디테일. duration 800ms 고정(동적 duration 미적용 — 종목별 인상 일관성 우선). IntersectionObserver 미적용(헤더는 페이지 최상단이라 진입 = 뷰포트 내)
- **AI 요약 패널 lavender 적용 위치** — Sheet 기반이라 StockPanel을 거치지 않음. SheetContent의 className에 직접 `bg-lavender-bg border-l border-lavender-border` 박는 방식. 우측은 화면 가장자리에 닿으니 좌측 border만
- **`@utility text-secondary` 우회** — `--text-secondary`를 `@theme inline`에서 `--color-secondary`로 노출하면 shadcn `--secondary`(버튼·뱃지 배경색)와 키워드 충돌. shadcn 컴포넌트 전체가 망가짐. `@utility` 디렉티브로 사이트 토큰만 별도 노출 — base 토큰 7종 중 1종만 비대칭이지만 충돌 회피라는 명확한 근거. globals.css 주석으로 판단 보존

**검증 결과**

- 이상 없음

**별건 이슈 (메모만)**

- **재무 expand 표 축** — 분기 데이터 트랙 완료 후 (3)에서 처리. 분기 데이터 없으면 축 변경 무의미
- **모바일 hover 의존** — AI 요약 버튼 슬라이드 인터랙션은 데스크톱 hover 전제. 모바일은 [AI] 토큰만 상시 노출 상태로 멈춤. `@media (hover: none)` 분기 또는 탭 시 슬라이드 + 후속 탭에서 클릭하는 2단계 모델 — 반응형 트랙에서 결정
- **명도 차이 미세함** — `bg-base`(0.985) vs `bg-elevated`(0.995) 명도 차이 0.01로 육안 구분 어려움. 슬레이트 "들어 올린 느낌"이 부족할 수 있음. 토큰 미세 조정 후보 — 적용 단계에서 더 보고 결정
- **`destructive` 토큰 충돌** — shadcn `--destructive`가 빨강(price-up과 동일 계열). 한국 시장 컨벤션상 빨강=상승이라 의미 충돌 가능성. 실제 사용처 적어 우선 보류 (#023 기록 그대로)

**커밋**

- `refactor(theme): replace residual dark utility classes with light tokens` — 다크 잔존 일괄 정리 (StockPanel / DisclosuresSection / SearchResultCard)
- `feat(ui): introduce variant prop on StockPanel for slate color mapping` — variant prop 도입, 좌측 border accent 시스템 폐기
- `feat(ui): apply slate color variants to stock detail and home sections` — 6 섹션 + ServiceValue + SummarySlate에 의미 매핑 적용, StockMetrics noBorder 제거
- `feat(lib): add getTickSize utility for KRX tick size lookup` — 호가 단위 분기 단독 함수
- `feat(ui): animate stock header price with tick-aware count-up` — PriceCountUp 신설 + StockHeader 적용
- `fix(ui): remove redundant setState in PriceCountUp from===to branch` — early return 정리
- `fix(theme): expose text-secondary via @utility to avoid shadcn collision` — `@utility` 우회 + 주석
- `feat(ui): animate AI summary button with row-hover slide-in` — 행 슬라이드 인터랙션 (inline style 기반, full-bleed hover bg)

**블로그**

- 게시 완료: https://donghunn-lee-blog.vercel.app/blog/slatekr/024/

**다음 작업**

- 분기 데이터 수집 트랙 — 재무 expand 축 변경 선결 조건. DART 분기·반기·사업보고서 fiscal_period 구분, fetch_financials.py quarter 옵션, 기존 데이터 마이그레이션
- 디자인 트랙 (3) — 분기 데이터 트랙 완료 후 재무 expand 적용. 그 외 미세 조정(명도 차이, 토큰 노출 방식 정리) 같이 검토
- EC2 배포 — 디자인 트랙 (3) 완료 후 진입. collector cron 등록 + web 배포
- 반응형 점검 — AI 요약 버튼 모바일 fallback 포함
