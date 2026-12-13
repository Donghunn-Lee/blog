---
title: 디자인 트랙 — 라이트 모드 전환과 토큰 시스템 도입
date: '2026-05-07'
dateText: '2026-05-07'
label: 초기
order: 21
post: '023'
---
### [초기] 디자인 트랙 — 라이트 모드 전환과 토큰 시스템 도입 2026-05-07

**작업 배경**

#022로 AI 공시 요약 트랙 종결. 다음 작업으로 EC2 배포가 잡혀 있었으나, 디자인 정비를 먼저 하기로 순서 변경. 기능 측면은 MVP 본체 완성 상태지만 시각 언어가 다크 + shadcn 기본 톤에 머물러 있어 첫 인상 측면 가산점이 약함. 종목 상세에 추가 예정인 사업보고서 정적 정보·매출 비중·동종업계 비교 패널도 디자인 언어가 잡힌 후 진입하는 게 임시방편 누적 회피에 유리. 배포 전 디자인 트랙 우선 진입.

이번 세션 범위는 디자인 트랙 (1) — 토큰 시스템 정의 + 시각화 라우트 신설까지. 페이지 적용은 다음 세션.

**신규 파일**

- `web/src/app/styleguide/page.tsx` — 디자인 시스템 시각화 라우트 (Server Component, default export)
- `web/src/app/styleguide/sections/ColorTokens.tsx` — base 7개·functional 5개·accent 5색×3단계 15개·shadcn semantic 8개 swatch 카드
- `web/src/app/styleguide/sections/Typography.tsx` — display / headline / body / caption / mono(tabular-nums) 5종 스케일
- `web/src/app/styleguide/sections/SlatePanels.tsx` — 6종 패널 변형(Plain + Sky + Sage + Amber + Lavender + Peach)
- `web/src/app/styleguide/sections/InContextPreview.tsx` — 종목 헤더(Plain) + 핵심 지표(Sky) + 공시 행(Amber) 3종 더미 패널
- `web/src/app/styleguide/sections/InteractionDemo.tsx` — "use client", 4종 인터랙션 데모(Panel Hover / Panel Expand / 행 슬라이드 인 / 숫자 카운트업)

**수정 파일**

- `web/src/app/globals.css` — :root 토큰 전면 교체 + 보강
  - Base 토큰 라이트 전환: `--bg-base`, `--bg-elevated`, `--text-primary/secondary/tertiary`, `--border-subtle/default`. 모두 hue 85(따뜻한 노란 기운)·hue 270(짙은 네이비) 기반
  - Functional 토큰: `--price-up`, `--price-up-muted`, `--price-down`, `--price-down-muted`, `--price-neutral`. 한국 시장 컨벤션 따라 빨강=상승 / 파랑=하락 고정
  - Accent 5색 × 3단계: sky(h220) / sage(h165) / amber(h80, accent만 h60) / lavender(h290) / peach(h45). bg(옅은 배경) / border(테두리) / accent(아이콘·강조)
  - 형태 토큰: `--radius-lg/md/sm` (16/12/8px)
  - Shadow: `--shadow-slate`(이중 그림자) / `--shadow-slate-hover`(외곽 알파 강화 + 위쪽 inset highlight)
  - Motion: `--duration-fast/base/slow` (150/250/400ms) + `--ease-smooth`(`cubic-bezier(0.4, 0, 0.2, 1)`)
  - shadcn semantic 변수(`--background`, `--foreground`, `--card`, `--border`, `--muted`, `--primary` 등) 라이트 값으로 매핑. `.dark` 블록은 유지(추후 토글 가능성)
  - `@theme inline` 블록에 accent 색·radius·shadow 노출 → `bg-sky-bg`, `rounded-lg`, `shadow-slate` 등 Tailwind v4 유틸리티로 사용 가능
- `web/src/app/providers.tsx` — `ThemeProvider`의 `defaultTheme` "dark" → "light"

**설계 포인트**

- **디자인을 페이지 적용 이전에 토큰화** — 머릿속 그림을 코드에 직접 매핑하면 색·간격·shadow 중 어느 게 어색한지 분리 진단 어려움. 토큰을 먼저 박고 `/styleguide`에서 시각화하면 결정을 추상적 인상이 아니라 구체적 숫자(oklch 값)로 다룰 수 있음. 미세 조정 비용 감소
- **/styleguide 라우트의 위치 부여** — 디자인 시스템 카탈로그라기보다 작업 도구. 토큰 시각화 + 실제 사용 맥락(InContextPreview) + 인터랙션 데모를 한 화면에 누적. 다음 세션 페이지 적용 시 참조 기준 역할. production 노출 무방(env 분기 없음)
- **5색 매핑은 의미 기반** — sky=핵심 지표(차분한 신뢰감), sage=재무(안정·건전성), amber=공시(알림 성격), lavender=AI 요약(차별화 신호), peach=관심종목(따뜻한 개인화). 헤더·차트는 무색(`bg-elevated`) 유지 — 헤더는 위계 최상위라 색이 들어가면 다른 패널과 구분 흐려지고, 차트는 데이터 자체가 시각 무게 보유
- **3단계 운용(bg/border/accent)** — 한 색을 단일 톤으로 쓰면 패널 안 위계 약화, 너무 쪼개면 토큰 관리 무거움. 옅은 배경 + 테두리 + 액센트 3단계가 패널 변형·배지·아이콘까지 일관 처리 가능한 최소 구조
- **인터랙션 강도는 강함** — 슬레이트 메타포가 정적 판이 아닌 들어 올리거나 펼치는 동작과 어울림. AI 공시 요약 사이드 패널이 차별화 기능인데 인터랙션이 약하면 시각적으로 안 살아남. 다만 한 번에 다 적용은 산만함 → 단계별 도입
- **Storybook 미도입 결정** — `/styleguide`와 역할 중복(둘 다 컴포넌트 격리 시각화). Tailwind v4 + Storybook 통합이 v3 대비 안정도 떨어짐(공식 가이드 정리도 약함). 1인 개발에선 합의 도구 가치 적음. MVP 디자인 안정 후 재검토 — 그때는 디자인 시스템 카탈로그화 명목으로 재진입 자연스러움
- **커밋 스코프 정리** — 기존 디렉토리 기반에 더해 `theme`(시각 시스템 인프라) / `styleguide`(라우트 단독) 의미 스코프 추가. 디자인 트랙이 길어질 가능성이 높아 정식화. 기존 layer/도메인 스코프와 병행

**검증 결과**

- `/styleguide` 진입 후 4개 섹션 + 인터랙션 데모 1개 정상 렌더 ✓
- 5색 swatch 색별 구분 명확. Sage 채도가 다른 색 대비 약해 미세 조정 (`--sage-bg` 0.96 0.04 → 0.95 0.05) ✓
- Peach hue 의도와 다르게 h35로 들어가 정정 (h35 → h45 전체 단계) ✓
- Motion 토큰 의도와 다르게 120/200/350ms로 들어가 원안(150/250/400ms)으로 정정 ✓
- Panel Hover 떠오름 약하게 인지 → `--shadow-slate-hover`에 inset highlight 추가 + 외곽 알파 0.06→0.08 + translateY -2px→-3px 강화 ✓
- 기존 페이지(/, /stocks/005930) 라이트 베이스 적용 확인 — 다만 컴포넌트 내부 다크 클래스(`bg-neutral-900`, `border-white/10` 등) 잔존으로 시각적 충돌. 의도된 중간 상태, 다음 세션에서 일괄 정리

**별건 이슈 (메모만)**

- 재무 요약 expand 표 축 — 행=항목, 열=기간 형태가 분기 데이터에서 가독성 우위. 연간/분기 토글도 같이. 분기 데이터 수집 경로 결정과 묶여 종목 상세 적용 단계로 이관
- AI 요약 버튼 발견 가능성 — hover로만 노출되니 기능 인지 약함. 첫 행만 미리 노출 / 우측 ghost 톤 상시 노출 / 키보드 힌트 등 옵션 다수. 실제 공시 섹션 적용 시점에 비교
- 카운트업 호가 단위 — 가격대별 호가 단위(1만원 미만 1원, 5만원 미만 5원 등) 적용 시 주식 정보 서비스다움 ↑. 페이지 진입 시 전 거래일 종가 → 당일 종가 카운트업 형태 유력 — 가격 변화 알림이 아닌 가격 존재감 전달 장치로 포지셔닝
- 종목 상세 페이지 컴포넌트 다크 클래스 잔존 — `DisclosuresSection.tsx:84` 토글 버튼의 `bg-neutral-800` / `border-white/10` 등. 다음 세션 적용 시 일괄 정리
- shadcn `--destructive`가 빨강(price-up과 동일 계열) — 한국 시장 컨벤션에서 빨강=상승이라 의미 충돌 가능성. 실제 destructive 사용처(관심종목 해제 등) 적어 우선 보류

**커밋**

- `feat(theme): introduce light-mode design tokens` — globals.css base 토큰 라이트 전환 + functional 토큰 + shadcn 매핑 + providers.tsx defaultTheme 전환
- `feat(theme): extend tokens with accents, shadows, motion` — accent 5색 × 3단계 + radius + slate shadow + motion + @theme inline 노출
- `feat(styleguide): add design token preview route` — /styleguide 라우트 + 4개 정적 섹션
- `feat(theme): tune sage and peach token values` — Sage 채도 강화, Peach hue 35→45 정정
- `feat(theme): add slate hover shadow token` — `--shadow-slate-hover` 추가
- `feat(styleguide): add interaction patterns demo` — InteractionDemo 4종(hover / expand / row reveal / count-up)
- `feat(theme): refine motion durations and hover shadow` — duration 토큰 원안 정정 + hover shadow inset highlight + translateY 강화

**블로그**

- 게시 완료: https://donghunn-lee-blog.vercel.app/blog/slatekr/023/

**다음 작업**

- 디자인 트랙 (2) — 종목 상세 페이지에 토큰 적용. 슬레이트 6종이 실제 데이터 위에 올라갔을 때 검증. 다크 클래스 잔존 일괄 정리 포함
- 별건 이슈 3건(재무 expand 축, AI 요약 발견 가능성, 카운트업 호가 단위)을 적용 단계에서 같이 결정
- 디자인 트랙 (3) 이후로 미뤄진 것 — 사업보고서 정적 정보 패널(업종·매출 비중·기업 소개·동종업계 비교), 홈 디자인 정비, AI 요약 패널 디자인 정비
