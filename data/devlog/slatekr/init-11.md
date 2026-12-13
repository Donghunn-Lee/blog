---
title: 검색 플로우 완성
date: '2026-04-23'
dateText: '2026-04-23'
label: 초기
order: 11
---
### [초기] 검색 플로우 완성 2026-04-23

**작업 배경**

홈에서 엔터를 눌러도 동작이 없던 상태. 자동완성 드롭다운 선택만 유일한 경로였음.
자동완성은 "뭘 찾는지 이미 아는 경우"의 빠른 경로고, 불확실한 질의·URL 공유·새로고침은 전부 비어있었음.
그 빈자리를 `/search` 라우트로 채우는 작업.

**신규 파일**

- `src/app/search/page.tsx` — Server Component, searchStocks() 서버 직접 호출
  - generateMetadata로 검색어 기반 타이틀
  - 4분기: 빈 쿼리 → 안내 / 0개 → empty state / 1개 → redirect('/stocks/{ticker}') / 2개 이상 → 목록
  - try/catch로 searchStocks 실패 시 fallback UI
- `src/features/search/SearchResultCard.tsx` — 검색 결과 목록 카드
  - `Pick<StockSummary, "ticker" | "name" | "market">`로 props 타입 좁힘
  - marketCap은 searchStocks가 항상 null 반환하므로 타입에서 제외
  - 배치 위치: entities/stock/ 가 아닌 features/search/ — 범용 도메인 컴포넌트가 아니라 검색 플로우 내부 UI
- `src/features/search/SearchBarWithState.tsx` — Server Component 안에서 controlled SearchInput 쓰기 위한 얇은 래퍼
  - initialQuery를 받아 내부 useState로 관리
  - `/search`가 Server Component라 useState 불가 → 래퍼에 상태 위임
- `src/features/search/RecentSearchRecorder.tsx` — 렌더링 없는 Client Component
  - useEffect로 useRecentSearchesStore.add(ticker, name) 호출 후 null 반환
  - 모든 진입 경로(자동완성 / search 결과 1개 redirect / 결과 목록 카드 클릭)의 공통 도달점인 상세 페이지 마운트로 저장 시점 통일

**수정 파일**

- `src/features/search/SearchInput.tsx`
  - 기존: onSubmit prop을 부모에서 주입받음 (홈 HomePage.handleSubmit이 직접 라우팅)
  - 변경: onSubmit 제거, 내부 handleSearchNavigate로 router.push('/search?q=...') 직접 처리
  - 엔터 분기:
    - 하이라이트 항목 있음 + Enter → /stocks/{ticker} (기존 유지)
    - 하이라이트 없음 + Enter → /search?q={query}
    - 검색 버튼 클릭 → /search?q={query}
    - 빈 입력/공백 → 무동작
- `src/app/page.tsx` — handleSubmit 및 addRecent 관련 코드 제거 (RecentSearchRecorder로 이관)
- `src/app/stocks/[ticker]/page.tsx` — `<RecentSearchRecorder ticker={...} name={...} />` 한 줄 추가

**설계 포인트**

- 결과 1개일 때 목록 안 보여주고 즉시 redirect — 불필요한 클릭 단계 제거. 서버 사이드 redirect(307)라 URL 노출되지 않음
- SearchInput의 onSubmit prop 제거 — 네비게이션 책임을 부모에서 컴포넌트 내부로 흡수. 홈/검색 페이지 양쪽에서 동일 동작 보장
- SearchBarWithState 분리 — SearchInput의 controlled 구조 유지를 위함. 상태 내장형으로 바꾸면 홈/검색에서 동작이 갈라짐
- 최근 검색어 저장 시점 통일 — 진입 경로 3개(자동완성 / redirect / 카드 클릭) 모두 /stocks/{ticker} 도달이 공통점. 저장 조건 의미도 명확해짐 ("검색했을 때" → "실제 상세 페이지 진입했을 때")
- RecentSearchRecorder의 `add` deps 배열 포함 안전 — Zustand의 selector로 얻은 action 함수는 store 생성 시 한 번만 만들어져 참조가 바뀌지 않음
