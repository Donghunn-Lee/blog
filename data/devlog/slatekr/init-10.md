---
title: 홈 UI 구성
date: '2026-04-23'
dateText: '2026-04-23'
label: 초기
order: 10
---
### [초기] 홈 UI 구성 2026-04-23

**신규 파일**

- `components/layout/Navbar.tsx` — sticky 상단 바, 로고(홈 링크) + 관심종목 + GitHub
- `components/layout/Footer.tsx` — 데이터 출처(KRX/DART) + 투자 비추천 면책 문구
- `entities/home/ServiceValue.tsx` — 서비스 소개 3장 카드 (가격 흐름 / 핵심 재무 지표 / 공시 분류)
- `features/watchlist/WatchlistPreview.tsx` — 관심종목 미리보기, /api/prices 배치 조회, 등락 계산
- `features/search/useRecentSearchesStore.ts` — Zustand persist, 최대 5개, 중복 시 맨 앞 이동

**수정 파일**

- `app/layout.tsx` — flex-col min-h-screen 구조, Navbar/Footer 삽입
- `app/page.tsx` — Hero / 관심종목 미리보기 / 서비스 소개 3섹션 구성, use client
- `features/search/SearchInput.tsx` — onSelect prop 추가 (드롭다운 선택 시 콜백)
- `app/api/prices/route.ts` — ticker 배치 조회, 최신 종가 + 전일 종가로 등락 계산

**설계 포인트**

- HomePanel 별도 생성 없이 StockPanel 재사용 — 불필요한 파일 분리 지양
- page.tsx use client 허용 — 현재 서버 fetch 없음, 서버사이드 데이터 패널 추가 시점에 리팩토링 예정
- 관심종목 없을 때 WatchlistPreview 섹션 미렌더링 — 빈 상태보다 없는 편이 낫다
- localStorage(Zustand) + 서버 데이터 조합 — store에서 ticker 읽어 /api/prices 단건 배치 호출
