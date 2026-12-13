---
title: README 정리 · 종목 상세 모바일 CLS · 회고 개편
date: '2026-10-23'
dateText: 2026-10-23 ~ 10-28
label: 번외
order: 185
---
### [번외] README 정리 · 종목 상세 모바일 CLS · 회고 개편 2026-10-23 ~ 10-28

**작업 배경**

#186 다음 단계는 "README 최종 점검(번호 없음, 로드맵 미갱신)"이었다. 이력서를 보다가 SlateKR이 프론트엔드 포트폴리오로 애매하게 읽히는 지점이 보였고, 근본 원인을 README의 구조와 AI스러운 문체로 판단해 직접 읽으며 CC로 정돈했다(10/23 ~ 10/26). 그 과정에서 코드 수정이 붙었다. PriceChart 순수 헬퍼 추출(F129 일부)과, 회고를 다시 짜다 손댄 종목 상세 모바일 CLS 0.113(F127 일부)이다. 코드가 바뀐 이상 "기록 없음"은 맞지 않아, 번호 대신 [번외-n]으로 로드맵 · 일지를 갱신하고 블로그는 쓰지 않기로 했다.

모델: README 정리(10/23 ~ 10/26)는 CC 단독. CLS 수정 · 회고 · 콜드 리뷰 · 기록은 채팅(Opus) + CC(Opus). CC 프롬프트는 저장소 루트 `_prompt-detail-cls-probe.md` · `_prompt-detail-cls-fix.md` · `_prompt-readme-followup.md`(gitignore). followup 파일이 CC 세션 사이의 인계 원장 역할을 했다.

계획에서 달라진 것 넷.

① README 점검이 문구 점검에서 구조 재작성(docs 커밋 5 + refactor 1)으로 커졌다 — 이력서 쪽 문제의 원인이 README에 있다고 봤다
② 종목 상세 모바일 CLS를 '제출 뒤(F127)'에서 지금으로 — 회고 소재(지수 CLS)를 쓰려면 같은 교훈이 상세에도 적용돼 있어야 한계 줄과 충돌하지 않는다. probe 결과 비용이 2파일이었다
③ 시세 스켈레톤(StockHeaderLivePrice)을 같은 작업에 추가 — A+B 뒤 장중에 남은 0.037이 전부 이 스켈레톤이었고, 채용 담당자가 Live를 여는 시간은 대부분 장중이다
④ 기록 방식 — "README 점검은 기록 없음"(#186)을 [번외-n]으로 바꿨다

**신규 파일**

- `web/src/entities/chart/chartSeriesData.ts` · `chartLegend.ts` · `chartTickFormatter.ts` + `chartSeriesData.test.ts` · `chartLegend.test.ts` — PriceChart에서 뺀 순수 헬퍼(봉 · 선 · 거래량 매핑 · whitespace · SMA / 범례 포맷 · DOM 페인트 / 눈금 포맷터 · timeToKey)
- `web/scripts/ui-measure/`(gitignore) — probe: `detail-cls.js` · `detail-heights.js` · `detail-chain.sh` · 실험 패치 `detail-cls-patches.diff` / 수정: `detail-rows.js`(헤더 · 지표 패널을 행 단위로 나눠 폭별 스켈레톤(JS 끔) vs 실제 높이 · 줄 수 · root display) · `detail-hydration.js`(신규 · 재방문 접힘 · 재방문 펼침에서 바 자리 높이 · main top · hydration 뒤 main 노드 유지 · 콘솔 오류) · `live-rows.js`(`/api/stock-quote` 응답을 붙잡아 시세 스켈레톤 높이를 재고, 풀어서 최종과 비교)
- `_prompt-detail-cls-probe.md` · `_prompt-detail-cls-fix.md` · `_prompt-readme-followup.md`(저장소 루트, gitignore)

**수정 파일**

- `README.md`(커밋 5) — ① 24dd3ed: 해결된 결함 문단을 캐시 · 차트 불릿에 흡수, 중복 details 삭제, 한계를 「구현 범위 제외」 · 「성능 · 코드 부채」로 나누고 시세 route를 캐시하지 않는 이유 추가, 배경 절 삭제 · 디렉터리 접기 · CI 배지 · Credits · License 절 ② d4b548d: 배경 절 복원(사용자 흐름을 개요에서 이동), AI 요약이 고정 3필드인 이유 · 동기화 PUT 64KB 상한, 지수 분봉 전량 폴링을 한계에 ③ c81d676: `cacheComponents`를 안 쓴 이유를 "앱 전체에 한 번에 적용해야 하는 옵션"으로 구체화 ④ c42909d: 「클라이언트 데이터 흐름」 절 신설(폴링 게이트 · 직전 정상본 유지 · 차트와 React 경계), 개요를 부분 실패 UI · 클라이언트 데이터 흐름 순으로, 한계의 PriceChart 줄을 장 전 분봉 폴링 줄로 교체 ⑤ be7e6bb: 설계 절 축약 · 주제당 이름 하나 · 파이프라인 노트를 `collector/README.md`로
- `collector/README.md`(+29, be7e6bb) — 「기업행위와 백필」 절(자동 rescale 게이트 · 원장 · 수동 백필 스크립트 5개)
- `web/src/entities/chart/PriceChart.tsx`(1,221 → 935줄, 0b9a839) — 헬퍼 3모듈로 이동. effect · ref 구조는 그대로(useEffect 15 · useRef 30, 312 ~ 737줄 단일 effect)
- `web/src/entities/stock/Skeletons.tsx`(+44 −15) — HeaderSkeleton은 실제 헤더(StockHeader · StockHeaderLivePrice)의 행 구성을 그대로 따른다(종목명 · 배지 3개 · 우측 버튼 / 토글 / 가격 · 등락 · 라벨 / 통계). 각 자리는 `h-lh` + 실제와 같은 텍스트 토큰(headline · caption · display · value · body-sm · body), sm 미만은 `basis-full sm:basis-auto`로 종목명 · 라벨 · 기준일을 둘째 줄로. 토글 자리는 inline-flex 상자에 nbsp 글자. MetricsSkeleton은 4항목 `sm:grid-cols-4` → 실제 StockMetrics와 같은 6항목 `grid-cols-2 sm:grid-cols-3 lg:grid-cols-6`, 각 항목 caption · value를 `h-lh`로
- `web/src/components/layout/RecentVisitedBar.tsx`(+17 −3) — `STOCK_DETAIL_PATH` 정규식 + `usePathname`(`/stocks/[ticker]` 하위, `/stocks/indices` 제외). items가 0이고 종목 상세면 null 대신 aria-hidden 자리 — 접힌 바와 같은 래퍼(`max-w-4xl px-4`) · `border-b` · `py-1.5` · `COLLAPSED_HEIGHT_PX`로 33px
- `web/src/entities/stock/StockHeaderLivePrice.tsx`(+17 −5) — 스켈레톤 마크업만(띄우는 조건 무변경). 토글 자리를 실제처럼 `mb-1.5` 래퍼로, MarketToggleSkeleton은 caption 글자를 넣은 inline-flex로. 가격 행 `h-10` · `h-5` → `h-lh` + display · value · body-sm 토큰, 라벨 자리 추가(sm 미만 둘째 줄)
- `web/scripts/ui-measure/detail-cls.js`(gitignore) — `--recent closed|open`(재방문자용 최근 조회 localStorage 주입) · 콘솔 error/pageerror 수집 · `--blockfonts`(woff2 차단)
- `README.md` 작업 트리(미커밋) — 회고 재작성 · 한계 CLS 줄 교체 · 캐시 문구 2곳(「한눈에 보기」 · 3절)
- `SlateKR 로드맵 v6.txt` · `SlateKR 백로그.txt` · `SlateKR G2입력.txt` · `SlateKR 로드맵 세션 기록.txt` — [번외-1] 반영(Project 지식 파일 직접 교체)

**설계 포인트**

- **[번외-n] 기록 방식** — README만 고칠 때는 기록을 안 남기기로 했지만(#186), 코드 수정이 붙자 로드맵 Backlog(F127 · F129)가 실제와 어긋나기 시작했다. 개편으로 로드맵이 가리키던 README 위치도 여럿 사라졌다(한계의 PriceChart 줄 · 파이프라인 절 · 한계 첫 줄의 테스트 문장 · 링크 11개). 번호를 붙이면 README "작업 세션 186회 · velog 같은 번호" 서술이 #187 글 없이는 거짓이 되므로 번호 대신 [번외-n]. 로드맵 · 일지 · Project 문서는 평상 세션처럼, 블로그는 쓰지 않고 서류 완성 뒤 회고 글 도입부에서 요약한다(Ethan). 진행 중의 작업 원장은 `_prompt-readme-followup.md`
- **스켈레톤 높이는 px가 아니라 구조로** — probe 실험 패치는 267.7px 같은 소수 px min-height였다. 실제와 같은 행 · 텍스트 토큰 · grid를 쓰면 토큰이 바뀌어도 따라가고 브레이크포인트마다 값을 둘 필요가 없다. 결과적으로 min-height는 하나도 쓰지 않았다
- **헤더 기준 모양 = 005930(NXT 토글이 있는 정상 종목)** — 헤더 줄바꿈은 종목명 · 배지 · 가격 길이에 따라 달라(모바일 189 ~ 320px) 한 높이로 못 맞춘다. 가장 흔한 모양이 좁은 모바일(360 ~ 430)에서 감기는 대로 sm 미만에서 2줄을 강제했다. 감수한 대가 둘: 토글 없는 · 이름 긴 종목은 교체 때 높이가 바뀐다 / 005930도 440 ~ 639폭에서는 실제가 더 짧아 줄어든다(스켈레톤 267.7 vs 실제 440폭 232.2 · 480폭 196.8 · 639폭 176.4). 휴대폰 폭은 대부분 430 이하이고 중간 브레이크포인트를 더해도 줄바꿈 위치가 내용에 달려 정확히 못 맞춘다
- **실제 패널에는 min-height를 걸지 않는다** — 하한을 걸면 짧은 종목에서 로드 뒤 빈 공간이 생긴다. 빈 공간 0px을 위해 스켈레톤 쪽만 맞췄다
- **토글 줄 높이는 상자가 아니라 기준선이 정한다** — 실제 토글 상자는 `h-6`(24px)인데 부모 줄의 기준선에 정렬되며 줄 높이가 26.7(모바일) · 28.4(sm 이상)가 된다. 스켈레톤 상자에도 같은 크기 글자를 넣어 같은 기준선을 만들었다
- **F137 교훈 적용** — 스켈레톤과 실제 패널의 root가 둘 다 div · display block인지 확인했다
- **최근 조회 바 자리는 종목 상세에서만** — 종목 상세는 RecentVisitedRecorder가 마운트 직후 현재 종목을 기록해 바가 반드시 뜨므로 헛자리가 거의 없다. 다른 페이지는 안 뜰 수도 있어 잡지 않았다. 높이는 33px 리터럴 대신 접힌 바와 같은 래퍼 · 패딩 · 상수에서 나오게 해 바 디자인을 따라간다. 대가: 없는 종목(404)에 33px 빈 자리, 바를 펼쳐 둔 재방문자는 33 → 57px 몫이 남는다
- **재방문자 hydration 불일치 없음 — 프롬프트 전제가 틀렸다** — zustand 5 `useStore`는 서버 스냅샷으로 `getInitialState`를 쓰고, persist는 이를 storage를 읽기 전 상태로 둔다. 첫 hydration은 서버와 같은 items 0으로 그려지고 바는 다음 렌더에 뜬다. 실측 오류 0건
- **시세 스켈레톤도 같은 방식, 장중 측정 없이 커밋** — A+B 뒤 장중에 남은 0.037(0.0094 + 0.0269)은 StockHeaderLivePrice 스켈레톤이 최종보다 모바일 32px · 데스크톱 4px 짧아 헤더가 268 → 235 → 268로 줄었다 늘어난 것이었다(2단 스켈레톤 — 페이지 스켈레톤만 맞추면 이 shift가 남는다). 처음엔 장중 측정 뒤 커밋으로 지시했다가 Ethan "측정이 필요한 거야 커밋 전에?"로 생략 — 정적 높이가 최종과 같고 남은 shift의 출처가 이 스켈레톤 하나로 분해돼 있었다. 검증은 장중 PSI가 겸하고, 0.01 이상 남으면 그때 로컬 분해(정적 확인은 높이만 봤으므로 가격 행의 가로 폭 차이가 첫 후보)
- **글꼴 교체 줄바꿈은 수용, README 한계 1줄** — 이름이 긴 종목(079550 · 482690)은 412폭에서 0.17 ~ 0.23. woff2를 막으면 사라져 원인이 확정됐다(대체 글꼴이 넓어 헤더가 더 감겼다가 웹 글꼴이 오면 줄어든다). B0부터 있던 문제이고 해법(`font-display: optional` · 대체 글꼴 metric 조정)은 글꼴 정책이라 범위 밖. README 한계의 "종목 상세 모바일 CLS 0.113" 줄은 지우지 않고 이 조건으로 교체 — "측정 가능한 한계는 조건과 함께 적는다"(#185)
- **회고 = 판단을 되돌린 기준 2개** — 기존 두 항목은 Ethan이 메모로 남긴 우려로 뺐다. 폰트 미적용(#166 · #178)은 실수 자체가 사소해 보이고, #174 revalidate는 "확인 없이 세션을 끝냈다"로 읽혀 답이 약하다. CC가 velog 187편 제목 · 19편 본문에서 후보 4개(Parallel Routes · 일상이 된 red · 지수 CLS · prefetch)를 냈고 CC 추천은 1 + 2였다. 2(red)는 collector 쪽이라 FE 개편 방향과 반대이고 "로그를 안 봤다"가 #174와 같은 모양이라 제외, 4(prefetch)는 바뀐 방식이 없어 예비. Ethan이 데이터 소스 번복을 제안했다가 스스로 다시 봤다 — "미리 다 테스트했어야"는 실시간이 나중에 생긴 요구이고 KRX 내부 변경은 예측 불가라 성립하지 않는다. 성립하는 건 갱신 시각(KRX 확정 데이터 익일 08시, #098)뿐이고, 개편 전 README에 이미 "도구와 데이터 소스는 고르기 전에 적용 조건을 확인합니다" 항목(#045 · #098)이 있었다(git 이력에서 확인) → 그 항목을 1번으로 되살리고 지수 CLS를 2번으로
- **회고 2번 문장의 근거** — 초안 "처음에는 좋은 쪽을 본래 값으로 봤습니다"에 Ethan "왜 좋은 쪽을? 나쁜 쪽을 상정해야 하지 않나"라고 물을 것. 3회 중 2회가 0.439였고 README 성능 표도 3회 중앙값이라 방어가 어렵다. #185 일지에서 당시 근거(점수 차는 전부 CLS · 75가 다른 페이지와 같은 급 · 높이 불일치라면 매번 같은 값이어야 하니 가끔 생기는 이동)를 찾아 "높이 문제라면 값이 고정돼야 한다고 보고 …"를 문장 안에 넣었다.
- **회고 형식** — 도입부 "확인하지 않고 넘어간 가정"은 어떤 항목을 넣어도 "확인 안 함"으로 읽혀 "전제가 실제와 달라 판단을 되돌린 일에서 지금의 기준 두 가지가 생겼습니다"로. 항목이 줄글이라 굵은 기준 줄 + 사례 불릿 + `<sub>글 ·</sub>` 각주(설계 결정 절과 같은 패턴)로. "PSI" 약어는 README에 소개된 적이 없어 "PageSpeed Insights"로. "5일 만에"는 커밋 날짜(5c519de 05-27 → 186d16e 06-01) 기준 — 개편 전 README는 "나흘", #045 글은 "며칠"
- **콜드 리뷰(서브에이전트)** — 이 대화를 모르는 리뷰어에게 신입 FE 리드 관점으로 README + 코드만(CLAUDE.md 삭제 · 웹 없음) 맡겼다. 판정 "넘김" — #185 리뷰 · #186 2차 평가와 같은 결론. 채택 1: 「한눈에 보기」 "실패 응답은 캐시에 남기지 않음"이 과장(코드는 저장 후 revalidateTag 축출) → "감지 즉시 캐시에서 지움", 3절 첫 문장 동반. 확인 1: 검색 keydown `isComposing` 미처리 → Live 실입력 정상이라 무수정. 기각: 히어로 대신 실제 화면 · 스크린샷 날짜 불일치(#181 판정) · 「한눈에 보기」 사용자 성과 재구성(방금 구조 확정).
- **collector = Python 유지, TS 이전은 제출 뒤(X35)** — Ethan이 마이그레이션을 제안. 제출 전에는 하지 않는다: 콜드리딩 효과 0(리뷰 셋 모두 collector를 문제 삼지 않음) · 설명 못 하는 코드 약 9.5K줄 증가(지금 최대 위험과 같은 축) · prod 쓰기 파이프라인(#186 자동 rescale 포함) 운영 위험. pykrx만 requirements 분리(워크플로 7개가 실행마다 pandas · numpy · matplotlib 설치)
- **F129 일부 — 헬퍼만 추출, README 한계 줄은 빠짐** — 시리즈 매핑 · 범례 · 눈금은 차트 인스턴스 의존이 없어 이력상 컴포넌트에 있었을 뿐이라 분리했다. effect는 그대로(312 ~ 737). 그런데 c42909d가 한계의 PriceChart 줄을 지웠고 같은 개편에서 PriceChart가 README 코드 링크(2절)에 새로 걸렸다 — 로드맵 조건("분해하면 지운다")에 못 미치고, 콜드 리뷰가 935줄 단일 컴포넌트를 바로 짚었다(이슈)

**검증 결과**

- gate: `npm run check` A+B · 시세 스켈레톤 각 1회 통과 — tsc · ESLint · Vitest 64파일 1,194 통과 · 2 todo · build. Vitest 1,183 → 1,194는 0b9a839의 헬퍼 테스트 2파일
- 측정 조건: PW 1.6Mbps · 150ms · CPU 4x, 워밍업 2회 버리고 5회 중앙값[범위], B0는 같은 세션 · 같은 빌드 조건에서 교차
- ✓ 정적 높이(005930, 스켈레톤 = 실제): 헤더 360 ~ 430폭 267.7 · 640폭 이상 204.8(B0 스켈레톤 360/390 208 · 412 172 · 640 이상 164), 핵심 지표 모바일 230.1 · 640 ~ 1023 195.4 · 1024 이상 131.2(B0 174 · 128). ⚠ 440 ~ 639폭은 267.7 vs 232.2 ~ 176.4(감수)
- ✓ 바 자리 33px, main top은 JS 끔 · 켬 모두 82
- ✓ 시세 스켈레톤 정적 높이(응답 붙잡은 상태 → 수정 전 / 수정 후 / 최종): 005930 360 ~ 412 235.4 / 267.7 / 267.7 · 1350 201.0 / 204.8 / 204.8, 018880(토글 없음) 390/412 207.4 / 235.0 / 235.0 · 1350 169.0 / 170.4 / 170.4
- ✓ 장중 CLS(10/27 14:29 ~ 15:01, B0 → A+B): PW 390 0.1023 → 0.0366 · PW 412 0.1245 → 0.0367 · LH 모바일 0.201 → 0.027(점수 63 → 71) · PW 데스크톱 0.0257 → 0.0017 · LH 데스크톱 0.055 → 0.000(99 유지). 남은 0.037 = 시세 스켈레톤(0.0094 + 0.0269, 0.0269는 B0에도 같은 값) → 37aa38c
- ✓ 장외 CLS(10/27 21:55 ~ 22:06, B0 be7e6bb → A+B d4caa92): PW 390 0.0901 → 0.0007 · PW 412 0.1139 → 0.0011 · LH 모바일 0.211 → 0.000(점수 56 → 69). 남은 0.001은 글꼴 교체 때 글자 폭이 좁아지는 가로 이동(높이 변화 없음), 390 최대 0.0055는 5회 중 1회 하단 탭바 폭 변화. 콘솔 오류 0
- ✓ 다른 모양 종목(장중, 360 / 390 / 412, B0 → A+B): 018880 0.0936 → 0.0329 · 0.0854 → 0.0422 · 0.0898 → 0.0263 / 079550 0.1227 → 0.0296 · 0.1468 → 0.0521 · 0.3121 → 0.1958 / 482690 0.1062 → 0.0226 · 0.1864 → 0.1241 · 0.3100 → 0.2254 / 012170 0.1022 → 0.0256 · 0.1164 → 0.0389 · 0.1008 → 0.0448. 바 shift는 전 조합 0.0377 → 0. 사전 예상(482690 412는 B0보다 나빠짐)은 틀림 — 교체 직후 헤더가 시세 스켈레톤 상태라 높이 차가 달랐다(교체 shift 0.0519 → 0.0159)
- ✓ 글꼴 원인(장외, A+B, 412폭, 각 3회): 079550 0.1662 → woff2 차단 0.0036, 482690 0.2251 → 0.0302(0.0242는 토글 없는 긴 이름 모양 차 · 0.0060은 3초 무렵 헤더 8px 축소)
- ✓ 재방문자(390폭, 장중): 바 접힘 0.1028 → 0.0368 · 펼침 0.1241 → 0.0600, hydration 경고 0, main 노드 유지
- 404(`/stocks/999999`): 33px 빈 자리(main top 82, B0 49), JS 끔 동일
- ✓ push: origin/main = 37aa38c(10/27 23:01) — 배포됨
- ✓ README 검사: Prettier 3.8.1 `--check` 통과(루트 README는 `web/.prettierrc` 밖이라 기본 설정), velog 링크 4개 본문 대조(#045 "며칠" · #098 "KRX의 확정 데이터 공표는 익일 08시다" · #185 "1회차의 75가 이 페이지 본래 점수" · #186 「지수 페이지 CLS」 절)
- ✓ 검색 IME: Live에서 "삼성" · "현대" 입력 직후 Enter 정상(Ethan)
- 콜드 리뷰 코드 대조 6건: 캐시 문구 부분 불일치(정정) · 부분 실패(조회 실패 한정 일치 — 예외는 `error.tsx`) · 차트 React state 없음 일치 · Zod 단일 스키마(형식 지정 + safeParse) 일치 · 익명 쿠키 · 64KB · 픽스처 191 일치(중복 7쌍) · sitemap DB 오류 결과 24h 캐시(F122 기존)
- ⚠ 시세 스켈레톤 수정본(37aa38c)의 장중 CLS 미측정 — 장중 PSI로 대체
- ⚠ 레이아웃 예외(`error.tsx`) 경우 미확인
- ⚠ README 작업 트리 수정 1회가 Cursor에 열린 옛 버퍼 저장으로 덮어써져 재적용 — 채팅이 파일을 고친 뒤에는 에디터 탭을 디스크 내용으로 다시 불러온다

**이슈**

- 이름이 긴 종목의 글꼴 교체 줄바꿈(079550 · 482690, 412폭 0.17 ~ 0.23) — F127 잔여, README 한계 1줄
- 482690의 3초 무렵 0.0060(헤더 8px 축소) — 시세 응답 도착 추정, 37aa38c 전 빌드 값이라 지금도 남는지 미확인
- 404 33px 빈 자리 · 펼친 바 33 → 57px(약 0.021) — 수용
- F129 README 한계 줄 — PriceChart는 935줄 · 312 ~ 737 단일 effect가 남았는데 한계 줄은 빠지고 코드 링크는 새로 걸렸다. 복원 여부 결정 필요
- 홈 데스크톱 CLS 0.126(P7) — CC 초안의 '다음 작업'에 있었으나 #178 기록이고 #179(E100)에 해소(README 0.015) → 제외

**커밋** (9, 전부 push)

- `24dd3ed` `docs(web): Trim the README and correct the limits section` — 결함 문단 흡수 · 한계 2분류 · 배경 절 삭제 · CI 배지 · License 절
- `d4b548d` `docs(web): Restore the README background section and add design notes` — 배경 절 복원 · AI 3필드 이유 · 64KB · 지수 분봉 전량 폴링 한계
- `c81d676` `docs(web): Spell out why the README skips cacheComponents` — 앱 전체 일괄 적용 옵션
- `0b9a839` `refactor(chart): Extract pure helpers out of PriceChart` — 헬퍼 3모듈 + 테스트 2(1,221 → 935줄)
- `c42909d` `docs(web): Add client data-flow section and reorder overview` — 클라이언트 데이터 흐름 절 · 개요 순서 · 한계 PriceChart 줄 교체
- `be7e6bb` `docs(web): Rework the README for readability and structure` — 설계 절 축약 · 파이프라인 노트 collector/README로
- `e5f424e` `fix(stock): Match the detail header and metrics skeletons to the panels` — 헤더 · 핵심 지표 스켈레톤 실제 행 구조(Skeletons.tsx +44/−15)
- `d4caa92` `fix(layout): Reserve the recent-visited bar slot on stock detail` — 종목 상세 바 자리 SSR 확보(RecentVisitedBar.tsx +17/−3)
- `37aa38c` `fix(stock): Match the live-price skeleton to the loaded header rows` — 시세 스켈레톤 실제 행 구조(StockHeaderLivePrice.tsx +17/−5)
- (미커밋) README 회고 · 한계 CLS 줄 · 캐시 문구 — 장중 PSI 반영과 한 커밋으로

**블로그**

- 없음([번외]). 서류 완성 뒤 회고 글 도입부에서 [번외] 기간의 README용 수정을 요약
- 글감 메모: 스켈레톤 높이를 px 대신 `h-lh`와 텍스트 토큰으로 · inline-flex 줄 높이는 상자가 아니라 기준선이 정한다 · zustand persist 재방문자가 hydration 불일치를 내지 않는 이유 · woff2를 막아 CLS 원인 가르기 · 2단 스켈레톤(페이지 → 시세)

**다음 작업**

- [번외-2] — 장중 PSI `/stocks/005930` 모바일 · 데스크톱 각 3회(선택: `/stocks/indices` 데스크톱 3회 — 성능 표에 지수 데스크톱 행 추가) → README 성능 표 · 한계 LCP 줄 확인 → README 1커밋(회고 · 한계 · 캐시 문구 포함). 장중 CLS가 0.01 이상 남으면 로컬 분해(가격 행 가로 폭 첫 후보)
- [번외-2] — pykrx를 `requirements-backfill.txt`로 분리 + `collector/README.md` 백필 설치 명령. 검증: collector 테스트가 pykrx 없이 통과 · 수집 워크플로 1회 정상
- 결정 대기 — F129 한계 줄 복원 · G2 투어 시점 · 장 전 분봉 폴링(고치지 않고 한계 유지 제안 — F114 넷을 같이 설계) · `web/CLAUDE.md`에 README 길이 예산 · 문체 규칙(followup 5)
- 태그 `v1.0-portfolio` + README 코드 링크 14개 태그 경로 고정 + 수치 줄 1회 갱신(세션 186 유지 — [번외]는 세지 않는다)
- 세션 외 — gitignore 보존 목록 +6(`detail-*` 스크립트), `detail-cls-patches.diff` 삭제 · 10/23 이후 Daily 자연 run의 rescale step 확인(F119)
