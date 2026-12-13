---
title: 'AI 공시 요약 — UI 통합, 사이드 패널과 간헐 실패 추적'
date: '2026-05-06'
dateText: '2026-05-06'
label: 초기
order: 20
post: '022'
---
### [초기] AI 공시 요약 — UI 통합, 사이드 패널과 간헐 실패 추적 2026-05-06

**작업 배경**

#018~#021까지 본문 추출·캐시·Gemini 연동·프롬프트·분류 보강을 차례로 완료한 상태. 이번 세션은 백엔드를 화면에 붙이는 (E) UI 통합 단계. AI 공시 요약 트랙의 마지막. 진입 전 의사결정 2건(사전 필터링 정책, 호출 경로) 정리 → API Route + UI 구현 → 통합 후 발견한 간헐적 실패 3건 추적 + 수정 순으로 진행.

**신규 파일**

- `web/src/app/api/disclosure-summary/route.ts` — POST 라우트
  - Request: `{ rcept_no: string, disclosure_nm: string }` (Zod 검증)
  - Response: `{ ok: true, summary } | { ok: false, error: { kind } }`
  - 흐름: Zod 검증 → DB 캐시 조회 → FINANCIAL 차단(disclosure_nm 기반) → fetchDisclosureText → summarizeDisclosure → DB 캐시 저장 → 반환
  - 에러 매핑: invalid_request(400) / 그 외 비즈니스 분기 200 + `{ ok: false }` (REST 의미론)
  - DB 호출(getDisclosureSummary, saveDisclosureSummary) try-catch로 감싸 throw 시 api_error JSON 반환
- `web/src/features/disclosure-summary/SummarySlate.tsx` — "use client", 사이드 패널 본체
  - shadcn Sheet 기반, `modal={false}` + `showOverlay={false}`로 페이지 본체 조작 가능 유지
  - 상태 머신 5종: idle / loading / success / blocked / error
  - selection + retryCount 이중 effect 키 — selection 변경 시 자동 fetch, 재시도 버튼으로 동일 selection 재fetch
  - AbortController로 패널 닫힘 시 진행 중 요청 취소
  - res.ok 먼저 확인 후 res.json() — 500 HTML 응답에서 JSON 파싱 throw 차단
  - SheetTitle에 disclosure_nm 표시
  - 재시도 버튼은 rate_limit / timeout / api_error / empty_response 에만 노출
- `web/src/entities/stock/DisclosuresSection.tsx` — "use client", 상태 관리 wrapper
  - panelOpen + selection useState (페이지 레벨 — 페이지 이동 시 자연스럽게 정리)
  - 공시 행 우측에 "AI 요약" 버튼 (ghost/sm)
  - 페이지 우측 fixed top-1/2에 화살표 토글 버튼 (패널만 오픈, selection 유지)
  - `<a>` + `<button>` 분리 구조 (button-in-anchor HTML 스펙 위반 회피)

**수정 파일**

- `web/src/lib/disclosure-summary.ts`
  - `SummarizeError`에 `not_summarizable` kind 추가 — FINANCIAL 차단 신호
  - `isTransient()` 함수 추가 — 503 / UNAVAILABLE 패턴 감지
  - 첫 호출에서 transient 에러 발생 시 1초 대기 후 1회 재시도, 실패하면 기존 에러 분기로 fallback
- `web/src/entities/stock/StockDisclosures.tsx` — data fetch만 담당, 렌더링은 DisclosuresSection에 위임. Server Component 유지
- `web/src/components/ui/sheet.tsx` (shadcn add 후 수정) — SheetContent에 `showOverlay?: boolean` prop 추가, false 시 overlay 미렌더링. 기본 true이므로 기존 사용처 회귀 없음

**설계 포인트**

- **사전 필터링은 폐기, 사후 안내로 통일** — 1000건 검증(#021)에서 비ZIP 분포가 제목 키워드와 완벽히 일치하지 않음 확인. 사전 필터링은 어떤 키워드 집합을 쓰든 불완전. `lib/dart-document.ts`의 `file_not_found` 분기로 사후 처리는 어차피 필요. 두 단계 분기 두면 사용자 인지 부담 추가("왜 이 공시는 버튼이 없지?"). 모든 공시에 버튼 노출 + 호출 시점 분기로 단순화
- **FINANCIAL 차단은 호출 단에서** — UI에서 막는 대신 `summarize-disclosure.ts` 진입부에서 not_summarizable 반환. 추후 청크 분할 요약 등 재편입 시 한 곳만 수정. 차단 신호를 `SummarizeResult`의 새 kind로 표현해 호출자(API Route)는 매핑 한 줄만 추가
- **호출 경로는 API Route** — Server Action / API Route / TanStack Query mutation 중 (b) 채택. DB 캐시(disclosure-summaries 테이블) 이미 존재 → 클라이언트 캐시 중복. CLAUDE.md "TanStack Query는 클라이언트 상호작용 영역만" 원칙과도 거리. AbortController 제어 가능, Next.js 표준 패턴, 응답 스펙 외부 명시 가능
- **disclosure_nm을 request body에 포함** — FINANCIAL 판정에 공시 제목 필요. disclosures 테이블 미존재 + DART 목록 API는 rcept_no만으로 조회 불가(corp_code 필요)라 클라이언트가 이미 표시 중인 제목을 그대로 보내는 방식이 가장 단순. 임의 조작 시 250만자 정기보고서가 LLM 토큰 한도로 어차피 실패 — 보안 위협 아님
- **사이드 패널은 Drawer + non-modal** — 모달은 공시 목록 가림, 인라인 확장은 카드 사이 벌어져 목록 흐름 깨짐. shadcn Sheet 기반 Drawer + `modal={false}` + `showOverlay={false}` 조합으로 패널 뒤 페이지 본체 조작 가능. 사용자가 요약 보다 잠깐 패널 닫고 차트·핵심 지표 등 다른 섹션 확인 후 다시 돌아오는 흐름 지원
- **상태는 페이지 레벨 useState** — Zustand 전역 스토어 대신. 페이지 이동 시 자동 언마운트로 자연스럽게 정리, 다른 페이지로 이 패널 가져갈 일 없음. 패널 닫아도 selection 유지 → 다시 열면 마지막 요약 그대로 표시(같은 공시면 DB 캐시 hit으로 즉시)
- **트리거 두 군데로 분리** — 처음엔 공시 섹션 헤더 단일 트리거 안 검토했으나 패널 닫고 다른 섹션 보다 다시 열려면 공시 섹션까지 스크롤 필요로 어색. 페이지 우측 fixed 토글 버튼으로 분리 + 각 공시 행 우측 "AI 요약" 버튼은 공시 선택 트리거로 유지. SummarySlate는 features/disclosure-summary로, DisclosuresSection은 entities/stock으로 분리 — 사용자 액션 중심 기능 vs 도메인 표시 단위 wrapper
- **에러 8종을 4그룹으로** — SummarizeError 6종(rate_limit / timeout / safety_blocked / empty_response / api_error / not_summarizable) + FetchDisclosureResult의 file_not_found + invalid_request. 사용자 의미 차이 기준으로 묶음: rate_limit / timeout / api_error / empty_response → "지금 시도하기 어려움" 단일 메시지 + 재시도 버튼. safety_blocked / file_not_found / not_summarizable → 별도 메시지, 재시도 의미 없으므로 버튼 미노출. 메시지 톤은 "투자 판단 도구가 아닌 문서 읽기 도구" 포지셔닝 유지
- **간헐 실패 원인 셋, 한 번에 하나씩** — 통합 후 첫 호출 시 짧은 로딩 → "지금은 요약을 시도하기 어렵습니다" 패턴 간헐 발생. 두세 번 시도하면 정상. 원인 분리:
  - (1) DB 호출 try-catch 미적용 — MySQL 커넥션 풀 첫 요청 시점 초기화 지연 시 throw → Next.js 500 HTML 반환
  - (2) 클라이언트 res.ok 미확인 — 500 HTML을 res.json() 시도 → 파싱 throw → catch → api_error
  - (3) Gemini 503 transient — 일시적 부하. 1회 재시도로 대부분 해소
  - 세 수정 적용 후 패턴 사라짐. (1)만 고치고 검증 시 (2)(3)이 남아 같은 증상 지속. 보이는 증상(api_error)이 실제 원인(DB 예외 → JSON 파싱 실패)과 다를 수 있는 사례

**검증 결과**

- API Route 4종 케이스 (curl 검증):
  - 정상 공시(20260504000421, 주식등의대량보유상황보고서) → 200 + summary, 재호출 시 DB 캐시 hit으로 Gemini 호출 없이 즉시 반환
  - FINANCIAL(disclosure_nm: "사업보고서") → 200 + not_summarizable, document fetch 이전 차단 확인
  - 첨부정정(20260429000294) → 200 + file_not_found
  - request body 누락 → 400 + invalid_request
- UI 통합 7종 케이스 (브라우저):
  - 정상 공시 [AI 요약] 클릭 → 패널 오픈 → 로딩 → 요약 표시 ✓
  - 정기보고서 → not_summarizable 메시지 ✓
  - [첨부정정] 등 원문 부재 → file_not_found 메시지 ✓
  - 패널 닫고 다시 열기 → 이전 요약 그대로 표시(캐시 hit) ✓
  - 다른 공시 클릭 → 새 요약 호출 ✓
  - 우측 트리거로 빈 상태 진입 → idle 안내 메시지 ✓
  - 패널 열린 상태에서 페이지 본체 스크롤·조작 가능 ✓
- LLM 측 에러 케이스(rate_limit / timeout / safety_blocked / empty_response) — 모의 환경 강제 발생 어려워 통과. 운영 중 자연 발생 시 UI 매핑은 이미 동작
- bash CP949 환경에서 한글 직접 입력 시 classifyDisclosure 매칭 실패 — 운영 환경(JSON UTF-8)에서는 무관. 검증 시 \uXXXX 이스케이프 필요한 부수 메모

**별건 이슈 (메모만)**

- 패널 닫기 동작이 두 군데(외부 토글, 내부 X 버튼) — 통일 여부 검토
- Gemini transient 분류 확장 — 현재 503/UNAVAILABLE만 재시도. 429 / 504 등은 운영 데이터 수집 후 결정
- 거래소 행정 공시 분류 — 의도된 미분류로 두는 중. 별도 분류 축 필요한지 검토(#021에서 보류)

**커밋**

- `feat(disclosure): integrate AI summary slate panel` — UI 통합 + API Route 보강 통합 커밋 (sheet, DisclosuresSection, SummarySlate, StockDisclosures, route.ts)
- `fix(disclosure): auto-retry on Gemini transient errors` — disclosure-summary.ts 단독. 본 통합과 무관한 별건 안정성 개선이라 분리
- 스코프 컨벤션: 기존 디렉토리 기반에서 단일 layer는 layer 스코프(`api`, `ui`, 'lib' 등), 다중 layer 도메인 통합은 도메인 스코프(`disclosure`)로 혼용하기로 결정.

**블로그**

- 게시 완료: https://donghunn-lee-blog.vercel.app/blog/slatekr/022/

**다음 작업**

- EC2 배포 사이클 — collector cron 등록(run_daily.sh / run_weekly.sh) + web 배포. 로컬에서 확인 안 되는 환경 의존 항목 진입 전 정리 필요
- 관심종목 ui 진입점 (현재 페이지 존재하나 접근 경로 없음)
- 반응형 점검, 섹션 fallback 케이스 점검
