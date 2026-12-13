---
title: AI 공시 요약 — 본문 추출 모듈 + DB 캐시 레이어
date: '2026-05-01'
dateText: '2026-05-01'
label: 초기
order: 16
post: '018'
---
### [초기] AI 공시 요약 — 본문 추출 모듈 + DB 캐시 레이어 2026-05-01

**작업 배경**

#017 spike 결과를 production 코드로 이식하는 단계. AI 요약 기능의 데이터 파이프라인 절반(DART 본문 추출 + 캐시 저장소)을 먼저 완성하고, Gemini 연동·프롬프트 디자인·UI 통합은 별도 세션으로 분리. spike 코드(`extract_text.py`)와 production 코드의 정제 결과 동등성을 검증 스크립트로 확인.

**신규 파일**

- `web/src/lib/dart-document.ts` — DART `document.xml` 본문 추출 모듈
  - 외부 노출: `fetchDisclosureText(rceptNo)` 단일 함수
  - 내부 파이프라인: ZIP fetch → XML 추출(가장 큰 파일 선택) → LIBRARY 블록 제거 → ENG 속성 제거 → 태그 제거 → 공백 정리 → 보일러플레이트 줄 단위 필터
  - 추가 의존성: `jszip`만 도입, XML 파서 라이브러리(fast-xml-parser 등) 미사용
  - ZIP 판별: 매직넘버(`0x50 0x4B 0x03 0x04`) 첫 4바이트 확인 — DART가 에러 시 JSON으로 응답하므로 비ZIP 응답 차단
- `collector/migrate_create_disclosure_summaries.py` — `disclosure_summaries` 테이블 생성 마이그레이션
  - 컬럼: `rcept_no` VARCHAR(14) PK / `summary_text` TEXT / `model_name` VARCHAR(50) / `created_at` DATETIME
  - utf8mb4_unicode_ci, `IF NOT EXISTS`로 멱등성 확보
  - 기존 `migrate_add_financial_filer.py` 패턴 그대로 따름 (mysql.connector, load_dotenv, print 로깅)
- `web/src/lib/disclosure-summaries.ts` — 캐시 조회/저장 함수
  - `getDisclosureSummary(rceptNo)` — 단일 조회, 결과 없으면 null
  - `saveDisclosureSummary(input)` — `INSERT ... ON DUPLICATE KEY UPDATE`로 재생성 시나리오 흡수
  - 도메인 모델(camelCase) ↔ DB Row(snake_case) 정규화 함수 내부 분리
- `web/scripts/verify-disclosure-pipeline.ts` — 일회성 검증 스크립트 (gitignored)
  - 4개 검증: 본문 추출 정확도 / 캐시 미스 / 저장 / 캐시 히트
  - rcept_no=20260428000814(롯데웰푸드 감자결정)로 spike step4 결과와 비교

**수정 파일**

- `web/package.json` — `jszip` 의존성 추가
- `web/.gitignore` — `scripts/` 패턴 추가

**설계 포인트**

- 정제 파이프라인 단계별로 함수를 쪼갰지만 export는 오케스트레이터(`fetchDisclosureText`) 하나만 노출 — 호출자는 단순, 내부적으론 단계별 디버깅 가능
- XML 파서 라이브러리 미도입 — `extract_text.py`의 정제 로직이 정규식 + 문자열 처리만으로 충분. 의존성 최소화
- ZIP 안 XML 여러 개일 때 가장 큰 것 선택 — spike(`max(xml_files, key=file_size)`) 패턴 그대로, content.length 기준 reduce
- `rcept_no`를 PK로 — 동일 공시는 단일 요약만 저장 (전역 캐시, 사용자별 아님)
- `ON DUPLICATE KEY UPDATE` — 모델/프롬프트 변경 시 재생성 시나리오를 자연스럽게 흡수, MVP 단계 캐시 레이어로 충분
- `created_at = CURRENT_TIMESTAMP` 명시적 갱신 — DEFAULT는 INSERT 시에만 적용되므로 UPDATE 시 명시 필요
- 검증 스크립트는 `experiments/`와 동일하게 gitignore 처리 — 일회성 산출물 일관성

**검증 결과**

- 본문 추출: 줄 수 105 / 글자 수 1,769 — spike step4 결과와 정확히 일치
- 캐시 왕복: 신규 저장 → 조회 일치, 동일 키 재저장 시 갱신 동작 확인, 존재하지 않는 키 조회 시 null 반환

**블로그**

- 게시 완료: https://donghunn-lee-blog.vercel.app/blog/slatekr/018/

**다음 작업**

- Gemini 2.5 Flash API 연동 (별도 세션)
  - 진입 전 확인: `@google/genai` SDK 최신 상태, 무료 티어 제약(RPM/RPD/TPM, 입력 데이터 사용 정책)
  - API 키 환경변수 등록, 호출 래퍼, 에러 분기
- 프롬프트 디자인 (별도 세션)
  - 본문 명시 사실만, 평가성 표현 금지, 어려운 용어 풀어쓰기
  - 출력 포맷 정형화 (3~4문단)
- UI 통합 (별도 세션)
  - 공시 카드 "AI 요약" 버튼, 요약 표시 컴포넌트, 로딩/에러 상태
