---
title: 공시 분류 보강 + DART 비ZIP 응답 분기 처리
date: '2026-05-06'
dateText: '2026-05-06'
label: 초기
order: 19
post: '021'
---
### [초기] 공시 분류 보강 + DART 비ZIP 응답 분기 처리 2026-05-06

**작업 배경**

#020 프롬프트 디자인 검증 과정에서 발견된 두 별건 이슈를 (E) UI 통합 진입 전에 정돈. (1) classifyDisclosure 미분류 비율이 7일치 100건 기준 67%로 분류 레이어가 신호로서 가치를 잃은 상태. (2) DART document.xml 호출 시 일부 공시에서 비ZIP 응답으로 throw 발생. 두 이슈를 한 세션에 묶어 처리, 분류 회수율 개선과 fetchDisclosureText 호출 안전성 확보를 동시에 완료.

**수정 파일**

- `web/src/shared/utils/classifyDisclosure.ts`
  - MAJOR_EVENT 키워드 추가: 증권발행실적보고서, 증권발행결과, 증권신고서, 타법인주식및출자증권취득결정, 주식병합결정, 단일판매ㆍ공급계약체결, 단일판매ㆍ공급계약해지, 주식매수선택권부여, 주권관련사채권의취득결정, 전환가액의조정
  - FINANCIAL 키워드 추가: 영업(잠정)실적, 결산실적공시예고
  - SHAREHOLDER_MEETING 키워드 추가: 의결권대리행사권유참고서류, 사외이사의선임ㆍ해임또는중도퇴임
  - 기존 키워드 변경 없음, 추가만. 매칭 충돌 점검 결과 신규 키워드 전체 기존 5개 type 키워드와 substring 포함 관계 없음
- `web/src/lib/dart-document.ts`
  - fetchDisclosureText 반환 타입 `Promise<string>` → `Promise<FetchDisclosureResult>` (discriminated union)
  - 비ZIP 응답에서 XML 파싱(`<status>` / `<message>` 정규식 추출), status="014"인 경우 `{ ok: false, error: { kind: "file_not_found", status, message } }` 반환
  - 다른 status는 throw 유지 (시스템 오류로 간주)
  - 내부 함수 `fetchDocumentZip` → `fetchDocumentRaw` 개명 (ZIP 외 XML 에러 응답도 다루므로)
  - 신규 export: `FetchDisclosureResult`, `FetchDisclosureTextError`

**신규 파일 (gitignored, 일회성 검증)**

- `web/scripts/diagnose-classify-coverage.ts` — DART list.json 14일치 100~300건 조회, classifyDisclosure 적용 후 분류 분포·미분류 항목 전체·OWNERSHIP rcept_no 출력
- `web/scripts/peek-nonzip-response.ts` — DART list에서 최근 공시 동적 수집(60일 300건 → 1000건으로 표본 확장), document.xml 호출, ZIP은 카운트만 누적, 비ZIP만 Content-Type / 첫 4바이트 / body 앞 500자 / report_nm 상세 출력. 호출 간 100ms 대기

**수정 파일 (검증 스크립트)**

- `verify-disclosure-pipeline.ts`, `verify-gemini-prompt.ts`, `verify-gemini-call.ts`, `peek-disclosure.ts` — fetchDisclosureText 시그니처 변경에 맞춰 `result.ok` 분기 + `result.text` 사용으로 일괄 수정. production 호출처는 grep 결과 0건이므로 검증 스크립트만 영향

**설계 포인트**

- **분류 보강은 "데이터 확인된 패턴만"** — 추측 기반 키워드 추가 금지. 진단 스크립트로 미분류 65건 실제 제목 확인 → 분류 기준에 명백히 부합하는 38건 패턴만 추가. 경계선 항목(불성실공시법인지정예고, 거래정지, 소송 제기 등)은 5개 DisclosureType과 1:1 매핑이 모호하거나 신호 강도가 키워드만으로 결정 안 되는 케이스라 의도적 제외. (E) 세션이나 별도 세션에서 데이터 더 쌓고 결정
- **DART API `pblntf_detail_ty` 활용 옵션 보류** — DART list.json 응답에 유형 코드 필드가 있으나 현재 Zod 스키마에서 미수신. 도입하면 Zod 스키마 + 도메인 타입(DartDisclosure) + 정규화 + classifyDisclosure 시그니처 + 호출처 4파일 이상 동시 수정 필요. 제목 키워드 보강만으로 미분류 65→24% 달성 시 비용 대비 효과 부족 — 키워드 한계가 데이터로 드러나는 시점에 재검토
- **비ZIP 응답을 throw가 아닌 결과 타입으로** — disclosure-summary.ts(#019)의 SummarizeResult 패턴과 일관. 파일 부재(status=014)는 시스템 오류가 아니라 데이터 상태이므로 결과 타입의 실패 분기가 적합. (E) UI 통합 시 "AI 요약 불가 — DART에 원문 미보관" 같은 메시지로 매핑 가능
- **DART status=014의 의미** — "다른 형식의 파일"이 아니라 "DART가 원본 파일을 제공하지 못한다는 응답". 1000건 표본 검증 결과 ZIP 806건 / 비ZIP 194건, 비ZIP 194건 전수 status=014 동일 패턴. 비ZIP 분포: 집합투자증권 관련 서류(투자설명서·증권발행실적보고서·일괄신고서·효력발생안내) 약 185건, 자산유동화 등록 서류 3건, [첨부정정] 계열 4건, 정정신고서제출요구 1건. SlateKR 다루는 KOSPI/KOSDAQ 개별 기업 공시와 성격 다른 영역에 집중. #020에서 추정한 OWNERSHIP 가설은 빗나갔고, 초기 100건 표본의 "[기재정정]투자설명서" 단일 패턴 추정도 1000건 확장에서 더 넓은 구조로 정정됨
- **사전 차단(옵션 2)은 (E) 세션으로 이관** — DART list.json에 원문 보관 여부 필드가 없어 호출 전 확정 차단 불가능. 다만 1000건 검증으로 사전 필터링 후보가 명확해짐: 집합투자증권 관련 서류(투자설명서·증권발행실적보고서·일괄신고서·효력발생안내), 자산유동화 등록 신청 계열, [첨부정정] 계열. 공시 제목·유형 기반 휴리스틱으로 원문 부재 가능성을 줄일 수 있으나 호출 전 확정 불가라 사후 처리 경로(옵션 1)는 어떤 경우든 필요하므로 우선 완성

**검증 결과**

- 분류 보강 후 동일 진단 스크립트 재실행 (DART API page_no=1 한 페이지 100건 표본): 미분류 65건 → 24건 (65% → 24%). MAJOR_EVENT 6→41, FINANCIAL 0→4, SHAREHOLDER_MEETING 1→3. OWNERSHIP·AUDIT 회귀 없음. 남은 24건은 거래소 행정 공시·IR·경계선 항목 등 의도된 미분류. 페이지 순회 추가한 더 큰 표본 검증은 별건 이슈로 보류
- 비ZIP 분기: tsc --noEmit 에러 없음 / 정상 케이스(롯데웰푸드 20260428000814) 줄 수·글자 수 #018 결과와 일치 / 파일 없음 케이스(20260430000323) `ok: false, error.kind: "file_not_found"` 반환 확인
- 비ZIP 표본 확장 검증 (1000건): ZIP 806건 / 비ZIP 194건 / 비ZIP 전수 status=014 동일 패턴 / 발생 분포는 집합투자증권 관련 서류 ~185건 + 자산유동화 등록 서류 3건 + [첨부정정] 계열 4건 + 정정신고서제출요구 1건

**다음 작업**

- (E) UI 통합: 공시 카드 "AI 요약" 버튼, 요약 표시 컴포넌트, 에러 분기 5종 → UI 메시지 매핑
  - SummarizeResult의 5종(rate_limit / timeout / safety_blocked / empty_response / api_error)과 FetchDisclosureResult의 file_not_found를 호출자에서 통합 분기
    - AI 요약 대상 사전 필터링 검토(공시 제목·유형 기반 휴리스틱 차단 — 집합투자증권 관련 서류, 자산유동화 등록 신청 계열, [첨부정정] 계열, 정기보고서, 거래소 행정 공시 등)
- 블로그: 게시 완료 (#021 단독 글) — https://donghunn-lee-blog.vercel.app/blog/slatekr/021/
