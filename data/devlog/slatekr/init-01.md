---
title: 프로젝트 세팅
date: '2026-04-06'
dateText: '2026-04-06'
label: 초기
order: 1
---
### [초기] 프로젝트 세팅 2026-04-06

- Next.js 16.2.2 + TypeScript strict + Tailwind v4 + shadcn/ui
- 폴더 구조 (features/entities/shared/lib), ESLint/Prettier, SUIT Variable 폰트
- 다크모드 (next-themes), TanStack Query Provider, ThemeProvider
- 데이터 소스 결정: 주가(pykrx OHLCV), 재무(DART OpenAPI), PER/PBR은 조회 시점 직접 계산
- 인프라 결정: AWS EC2 단일 인스턴스 (Next.js + MySQL 공존)
