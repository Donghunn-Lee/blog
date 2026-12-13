---
title: 관심종목 기능
date: '2026-04-15'
dateText: '2026-04-15'
label: 초기
order: 6
---
### [초기] 관심종목 기능 2026-04-15

**신규 파일**

- `features/watchlist/store/useWatchlistStore.ts` — Zustand persist (localStorage, key: slatekr-watchlist)
  - WatchlistItem 타입 (파일 내부 정의, 외부 참조용 named export)
  - MAX_WATCHLIST_SIZE = 50, 초과/중복 시 조용히 무시
  - addToWatchlist — `Omit<WatchlistItem, 'addedAt'>` 받아 Date.now() 내부 주입
- `features/watchlist/WatchlistButton.tsx` — use client, 관심종목 토글 버튼
  - selector 분리 구독으로 불필요한 리렌더 최소화
  - 한도 초과 시 컴포넌트에서 먼저 확인 후 toast.error
  - aria-pressed / aria-label 접근성 처리, Star 아이콘 fill 토글

**수정 파일**

- `app/providers.tsx` — `<Toaster richColors />` 추가
- `entities/stock/StockHeader.tsx` — WatchlistButton 연결, justify-between + items-start 레이아웃
- `app/watchlist/page.tsx` — placeholder → 실구현 (use client, addedAt 내림차순 정렬, empty state)

**설계 포인트**

- addedAt은 store 내부에서만 결정 — 호출 측 일관성 보장
- Server Component(StockHeader) 안에서 Client Component(WatchlistButton) import — Next.js 정상 지원
- [...items] 복사 후 정렬 — store 상태 직접 변이 방지
