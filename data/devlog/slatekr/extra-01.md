---
title: README v7→v8 · 선행 커밋 2 (Fable)
date: '2026-09-13'
dateText: 2026-09-13 ~ 09-14
label: 세션 외
order: 154
---
### [세션 외] README v7→v8 · 선행 커밋 2 (Fable) 2026-09-13 ~ 09-14

결정
- 로컬 실행 = 검증 중심(키 없이 typecheck·lint·test:run). 앱 실행은 .env.example + Live 권장
- H2 이모지 유지(Author 추가로 통일). Tech Stack → 배지 표: 1단·브랜드색, 검정 브랜드 3개 24292F, 로고 없는 6개 회색. 단색안 기각(밋밋)
- IMG-01 = 홈 히어로(정체성 역할), 상세는 그리드로. 주요 화면 2×2 → 이미지(600)|설명 4행 — GitHub 2열 셀 ~450px라 축소. 그리드 4장은 핵심 영역 크롭 + 줌 125~150%
- 현직자 검토 불가 → 스캔 테스트·콜드 리딩·예제 조사 30분으로 대체

**커밋**

- 1278170 chore(web): Add .env.example — 키 7개(NEXT_PUBLIC_BASE_URL optional), .gitignore !.env.example
- b95aa74 chore(web): Add typecheck script

잔여(README 마감 세션)
- 캡처: hero·search·watchlist·disclosure-summary 지금 가능 / home·stock-detail·fallback·데모 X27 후. IMG-06 삭제 판정
- 스캔 테스트 · 자잘한 수정 · 세션/커밋 수 최종값 · X27 후 갱신 주기 문구·watchlist 예외 문장 재확인 · R1 잔여(watchlist use client)
