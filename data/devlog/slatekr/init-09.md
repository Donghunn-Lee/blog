---
title: 공시 분류 레이어
date: '2026-04-22'
dateText: '2026-04-22'
label: 초기
order: 9
---
### [초기] 공시 분류 레이어 2026-04-22

**신규 파일**

- `shared/utils/classifyDisclosure.ts` — 공시 제목 → DisclosureType | null 순수 함수
  - DisclosureType: as const + string literal union (MAJOR_EVENT / FINANCIAL / OWNERSHIP / AUDIT / SHAREHOLDER_MEETING)
  - null 반환 = 행정성 공시, 태그 없음 (GENERAL fallback 미사용)
- `components/ui/badge.tsx` — cva 기반 Badge primitive (blue / red / purple / teal / amber / neutral variant)
- `entities/stock/CheckpointBadge.tsx` — DisclosureType → { label, variant } 매핑, `Record<DisclosureType, ...>`로 exhaustive check

**수정 파일**

- `entities/stock/StockDisclosures.tsx` — classifyDisclosure 적용, `{type && <CheckpointBadge />}` 조건부 렌더

**설계 포인트**

- 분류 기준: "이 공시가 주가에 영향을 미칠 가능성이 있는가" — 해당하는 5가지만 태그, 나머지는 태그 없음
- GENERAL fallback → null로 교체 — 배지가 신호로서 가치를 가지려면 노이즈를 없애야 한다
- 키워드는 핵심 substring으로 압축 — exact string은 변형 제목에 취약
- SHAREHOLDER_MEETING에서 "이사선임", "감사선임" 제외 — 등기 완료 신고 성격, 주총 키워드로 이미 커버
- classifyDisclosure를 UI와 분리 (shared/utils) — 키워드 변경 시 컴포넌트 무관, 테스트 가능

**다음 작업**

- 관심종목 진입 버튼 (헤더 또는 네비)
- `useRecentSearchStore` — Zustand persist, 종목 선택 시 저장
- 홈 최근 검색어 섹션 — 검색창 아래
- 홈 관심종목 미리보기 섹션 — empty state 포함
- 검색 엔터 동작 수정 — 자동완성 선택은 기존 유지, 자동완성 전/후 엔터는 `/search?q=`로 이동
- `app/search/page.tsx` — 결과 1개 → 해당 종목 상세 페이지 redirect, 복수 → 목록, 없음 → empty state
