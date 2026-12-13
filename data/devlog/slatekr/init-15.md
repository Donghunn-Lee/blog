---
title: DART 공시 원문 파싱 검증
date: '2026-04-30'
dateText: '2026-04-30'
label: 초기
order: 15
---
### [초기] DART 공시 원문 파싱 검증 2026-04-30

탐색(spike) 작업. AI 공시 요약 기능 설계 전 DART `document.xml` 응답 구조와 텍스트 추출 압축률 확인.

**신규 디렉토리**

- `collector/experiments/` — 일회성 탐색 스크립트, 통째로 `.gitignore` 처리
- `explore_dart_doc.py` — ZIP 다운로드, XML 구조 파악, 공시 유형별 비교

**검증 결과**

- DART document.xml은 ZIP 응답 + 자체 스키마(`dart4.xsd`) XML 구조
- 공시 양극화 확인: 단발성 ~38KB vs 사업보고서 250만자 (60~140배 차이)
- 텍스트 압축: 태그 제거만으로 86.1%, 정교한 보일러플레이트 제거 추가해도 +4%뿐

**결정**

- AI 요약 대상: 주요사항보고서(113XX) + 단발성 공시. 정기보고서는 제외 → 별도 기능으로 분리
- 모델: Gemini 2.5 Flash 무료 티어 시작점
- 트리거: on-demand. 공시 카드 → "AI 요약" 버튼 클릭
- 전처리: XML 태그 제거 + 공백 정리만 (정교한 룰 도입 안 함)
- 캐싱: `disclosure_summaries` 테이블, `rcept_no` PK, 전역 캐시 (사용자별 아님)
- DB 인프라: 기존 계획(AWS 프리티어 EC2 + MySQL) 유지. 무료 Postgres 전환은 현재 DB 규모(830MB) 대비 한도 부족 + 코드 전환 비용 vs 6개월 + $200 크레딧 비교로 프리티어가 합리적

**블로그**

- #017 게시 완료

**다음 작업**

- DART `document.xml` production 모듈 (web/lib/)
- XML 텍스트 추출 함수
- Gemini API 연동
- `disclosure_summaries` 테이블 스키마 + 캐싱 흐름
- 프롬프트 디자인
