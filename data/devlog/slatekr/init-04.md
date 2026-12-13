---
title: 라우팅 + 홈 UI + 검색 기능
date: '2026-04-13'
dateText: '2026-04-13'
label: 초기
order: 4
---
### [초기] 라우팅 + 홈 UI + 검색 기능 2026-04-13

- 라우팅 구조: `/`, `/stocks/[ticker]`, `/watchlist` placeholder 완료
- Turbopack panic 해결: 루트 디렉토리에 잘못 생성된 `.next` 삭제로 수정
- 홈 페이지 레이아웃 + `features/search/SearchInput.tsx` (검색창)
- `GET /api/search` — 종목명/종목코드 부분 일치 검색, 최대 10개 반환
- 자동완성 UI: debounce 300ms, AbortController race condition 방지, 키보드 탐색 (화살표/Enter/Esc), 외부 클릭 처리 (onMouseDown)
