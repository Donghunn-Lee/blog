---
title: collector 데이터 수집 범위 확대 + venv 정비
date: '2026-04-24'
dateText: '2026-04-24'
label: 초기
order: 12
---
### [초기] collector 데이터 수집 범위 확대 + venv 정비 2026-04-24

**작업 배경**

DB 자동 최신화 작업 전에, 수집 스크립트 자체의 한계를 먼저 해소.
기존 `fetch_financials.py`는 연간 사업보고서(Q4) 1개만 수집했고, `bsns_year`가 "2024"로 하드코딩돼있어 해가 바뀌면 수동 수정이 필요했음. `requirements.txt`는 시스템 Python 전체 패키지 덤프(tensorflow, torch 등 포함)라 EC2 배포 시 사용 불가.

**수정 파일**

- `collector/fetch_financials.py`
  - 연간 단건 → 분기별(Q1~Q4) 5년치 수집으로 확장
  - 현재 날짜 기준 공시된 분기만 자동 판별해 수집 (Q1: 5월 이후 / Q2: 8월 이후 / Q3: 11월 이후 / Q4: 다음 해 4월 이후)
  - `bsns_year` 하드코딩 제거 — 실행 시점 기준 자동 계산 (4월 이후면 전년도, 3월 이전이면 전전년도)
- `collector/fetch_shares.py`
  - 동일한 `bsns_year` 하드코딩 제거
- `collector/requirements.txt`
  - 시스템 전체 덤프 → 실제 의존성 4개로 교체 (`mysql-connector-python`, `python-dotenv`, `pykrx`, `requests`)

**설계 포인트**

- 분기 공시 일정은 DART 공시 기한 기준 (네이버 금융 표기와 동일) — 아직 공시되지 않은 분기 요청 시 DART가 빈 응답을 주므로, 호출 전 단계에서 걸러 불필요한 API 호출 방지
- 5년치 범위는 네이버 금융 표시 기준에 맞춤 — 초기 실행 시 약 20개 분기 적재, 이후 실행 시 신규 분기만 추가되는 구조
- `bsns_year` 자동 계산 — 해가 바뀌어도 스크립트 수정 불필요, cron 등록 후 방치 가능한 상태로 전환
- `requirements.txt` 최소화 — EC2 t2.micro 메모리 제약 고려, 불필요한 대용량 패키지(tensorflow/torch) 제거

**venv 정비**

- venv에 `mysql-connector-python`, `python-dotenv` 누락 확인 후 설치
- EC2 배포 시 venv 기반 실행을 원칙으로 확정 (시스템 Python 오염 방지, 의존성 격리)

**다음 작업**

- `fetch_prices.py` 증분 업데이트 로직 (어제 하루치만 추가, 중복 skip)
- 휴장일 / 에러 핸들링 보강
- 로그 정비
- 이후 EC2 배포 + cron 등록
