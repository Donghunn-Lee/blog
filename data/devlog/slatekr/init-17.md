---
title: 'AI 공시 요약 — Gemini API 연동, SDK 도입과 에러 분기 설계'
date: '2026-05-01'
dateText: '2026-05-01'
label: 초기
order: 17
post: '019'
---
### [초기] AI 공시 요약 — Gemini API 연동, SDK 도입과 에러 분기 설계 2026-05-01

**작업 배경**

#018에서 본문 추출 모듈과 캐시 레이어까지 production으로 옮긴 상태. 두 단계 사이에 들어갈 LLM 호출을 만드는 단계. 본 프롬프트 디자인과 UI 통합은 별도 세션으로 분리하고, 이번 세션에서는 SDK 연동·환경변수·에러 분기 셋이 격리해서 동작하는지까지만 확인. 임시 프롬프트로 1회 호출 검증.

**신규 파일**

- `web/src/lib/disclosure-summary.ts` — Gemini 호출 도메인 함수
  - 외부 노출: `summarizeDisclosure(text)` 단일 함수, 반환 타입은 discriminated union(`SummarizeResult`)
  - 모델: `gemini-2.5-flash` (모듈 상수 `MODEL_NAME`)
  - SDK: `@google/genai` v1.51.0 — 신 SDK. 구 SDK(`@google/generative-ai`)는 2025년 8월 EOL이므로 작업 지시 프롬프트에 명시적 사용 금지 박음
  - GoogleGenAI 인스턴스는 모듈 스코프 lazy 생성 (`_ai` + `getAI()`) — import만 하고 호출 안 하는 케이스에서 throw 미발생
  - 에러 분기 5종: `rate_limit` / `timeout` / `safety_blocked` / `empty_response` / `api_error`
  - 타임아웃 30초 (AbortController + setTimeout)
  - 안전 필터 판별: `candidate.finishReason === "SAFETY"` 또는 `promptFeedback.blockReason`
  - rate_limit 판별: 에러 메시지에 `"429"` 또는 `"RESOURCE_EXHAUSTED"` 포함 여부
- `web/scripts/verify-gemini-call.ts` — 일회성 검증 스크립트 (gitignored)
  - `stocks` 테이블에서 `corp_code` 보유 종목 1건 → DART API로 최근 공시 1건 → `fetchDisclosureText` → `summarizeDisclosure` 호출
  - 본문은 200자 미리보기만 출력, 결과는 modelName + summary 또는 error.kind 출력

**수정 파일**

- `web/package.json` — `@google/genai` 의존성 추가
- `web/.env.local` — `GEMINI_API_KEY` 추가 (gitignore 확인)

**설계 포인트**

- **에러는 throw 대신 결과 타입(discriminated union)으로** — 호출자가 `result.ok` 분기 안 하면 컴파일 단에서 잡힘. 실패 종류별로 UI 메시지 분리 가능 (rate_limit ≠ safety_blocked). 다만 API 키 미설정만 throw로 분리 — 환경 설정 오류와 런타임 실패 구분
- **함수 위치는 도메인 단위** — `lib/gemini.ts`(범용 래퍼) 대신 `lib/disclosure-summary.ts`(도메인 함수) 채택. SlateKR에서 LLM 사용처는 공시 요약 하나뿐이라 범용 래퍼는 미래 확장 가정에 불과. 직전 `dart-document.ts`와 같은 결정 패턴
- **lazy 인스턴스 생성** — 모듈 import 시점이 아니라 첫 호출 시점에 환경변수 확인. import-only 케이스에서 부수 효과 없음
- **검증 스크립트는 SDK 연동만 격리 확인** — 임시 프롬프트("3줄 요약")로 호출, 요약 품질 검증은 다음 세션 (D) 프롬프트 디자인에서. 프롬프트와 연동 코드 동시 검증 시 문제 원인 분리 어려움
- **`disclosure-summaries.ts`(복수, DB I/O)와 `disclosure-summary.ts`(단수, Gemini 호출) 분리** — 같은 도메인이지만 책임이 다름. 한 파일에 합치지 않음

**무료 티어 / 데이터 정책 재확인**

- 한도: RPM 5 / RPD 20 / TPM 250,000 (#017 기준값과 다름 — #017 글에서 후속 정정 필요)
- RPD 20은 적은 한도지만, 캐싱 + 포트폴리오 단계 트래픽 + 한도 초과 시 유료 전환 비용 미미(1만 건 ~6,000원) 결합으로 운영 부담 없음
- 무료 티어 입력은 Google 모델 학습에 사용됨. 단 SlateKR 입력은 DART 공시(공개 자료)라 결정 변수에서 빠짐
- 모델 선택은 비용/한도가 아니라 품질 기준 — #017 결론 그대로 유효

**검증 결과**

- 동화약품 종목 / 본문 3,173자 / 3줄 요약 정상 반환 / modelName `gemini-2.5-flash` 확인
- SDK 연동 + 환경변수 로딩 + 응답 텍스트 추출 동작 확인
- 429 / 타임아웃 분기는 의도적 발생 어려워 미검증, UI 통합 단계에서 자연 노출 예상

**블로그**

- 게시 완료: https://donghunn-lee-blog.vercel.app/blog/slatekr/019/

**다음 작업**

- 프롬프트 디자인 (별도 세션)
  - 본문 명시 사실만, 평가성 표현 금지, 어려운 용어 풀어쓰기
  - 출력 포맷 정형화 (문단 수 등)
- UI 통합 (별도 세션)
  - 공시 카드 "AI 요약" 버튼, 요약 표시 컴포넌트, 로딩/에러 상태
  - 에러 분기 5종 → UI 메시지 매핑
