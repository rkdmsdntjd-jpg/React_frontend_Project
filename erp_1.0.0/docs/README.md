# 홈페이지 제작회사 ERP 시스템

> 현재 버전: **v1.0.0** | 팀 프로젝트 완료본 · 개인 개선 프로젝트 기준 버전

## 1. 프로젝트 개요

소규모 홈페이지 제작 기업의 프로젝트 수행, 고객 응대, 판매 및 내부 운영 업무를 통합 관리하는 웹 ERP 시스템입니다. React를 활용한 화면 구성과 데이터 가공, 공통 기능 재사용을 중심으로 개발했습니다.

- 개발 형태: 5인 팀 프로젝트 (4주)
- 발표 완료: 2026-11-20
- 향후 개발: 기존 완료본을 보존하고 개인 프로젝트로 개선 및 확장

## 2. 기술 스택


| 구분       | 기술                                        |
| -------- | ----------------------------------------- |
| Frontend | React, JavaScript, JSX, CSS, React Router |
| Backend  | Node.js, Express 4                        |
| Database | MySQL, mysql2                             |
| HTTP 통신  | Axios, Fetch API                          |
| 날짜 처리    | Day.js                                    |
| 이미지 업로드  | Multer 2                                  |
| 상태 관리    | React Hooks, sessionStorage               |




## 3. 시스템 구조 및 설계 원칙

```text
React (화면 구성 · 상태 관리 · 데이터 가공)
    ↕ HTTP / JSON
Express (데이터 조회 · 등록 · 수정 · 삭제 · 이미지 업로드)
    ↕ SQL
MySQL (데이터 저장 및 관계 관리)
```

- 프론트엔드 중심으로 필터링, 집계, 진행률 계산 및 시각화를 수행합니다.
- 백엔드는 데이터 입출력과 이미지 업로드를 중심으로 구성합니다. 일부 인사·재무 API에는 데이터 검증 및 트랜잭션 처리도 포함됩니다.
- JOIN을 활용해 화면에 필요한 참조 정보를 함께 조회합니다.
- Main.js에서 공용 데이터 10종을 조회하고 하위 화면에 props로 전달하며, 하위 라우팅을 관리합니다.
- 등록·수정 화면을 재사용하고 공통 함수와 UI 컴포넌트로 반복 코드를 줄입니다.
- 사용자 유형에 따라 메뉴와 일부 라우트를 구분합니다.



## 4. 주요 기능


| 영역            | 기능                                      |
| ------------- | --------------------------------------- |
| 계정 및 홈        | 로그인, 회원가입, 사원·관리자 대시보드                  |
| 프로젝트          | 프로젝트·참여자·업무 관리, 내 프로젝트 및 업무, 체크리스트와 진행률 |
| 일정            | 연간 프로젝트 차트, 주간 업무 차트, 월간 달력, 개인 일정 관리   |
| 고객 관리 (CRM)   | 고객 정보, 문의, 프로젝트 요청 관리                   |
| 이커머스          | 상품·주문·리뷰 관리, 판매사이트 레이아웃 설정 및 미리보기       |
| 커뮤니티          | 게시글 및 댓글, 내 게시글 관리                      |
| 인적자원 관리 (HRM) | 직원·부서, 근태, 연차 신청 및 승인 관리                |
| 재무 관리 (FM)    | 월별 예산, 수입·지출 거래, 재무 현황                  |
| 품질 관리 (QA)    | 테스트 항목, 수행 결과, 결함 및 조치 기록               |




## 5. 공통 기능

`frontend/src/main/dependence/`에 공통 기능을 배치합니다.


| 파일              | 역할                                         |
| --------------- | ------------------------------------------ |
| CustomHook.js   | useFetch(url): 조회 데이터와 재조회 함수 제공, 초기 배열 관리 |
| Cpnt.js         | 통계 박스, 진행률, 수정·삭제 버튼 등 공통 UI               |
| Func.js         | 등록·수정 및 이미지 관련 공통 처리 함수                    |
| SearchCpnt.js   | 사원·프로젝트·고객·테스트 검색 UI                       |
| ProjectCpnt.js  | 프로젝트 관련 공통 UI                              |
| ScheduleCpnt.js | 일정 관련 공통 UI                                |
| Arr.js          | 공통 선택 항목 및 배열 정의                           |




## 6. 데이터베이스

총 25개 테이블로 구성됩니다.


| 영역      | 테이블                                                          |
| ------- | ------------------------------------------------------------ |
| 계정·조직   | identities, employees, departments                           |
| 프로젝트·일정 | projects, project_members, tasks, task_checklists, schedules |
| 고객      | customers, inquiries, project_requests                       |
| 판매      | products, orders, reviews, store_layout                      |
| 커뮤니티    | posts, comments                                              |
| 재무      | budgets, financial_transactions                              |
| 인사      | h_attendance, h_leave_balances, h_leave_requests             |
| 품질      | qa_test, qa_result, qa_defect                                |


테이블 생성 및 샘플 데이터 삽입 쿼리, 관계도는 `docs/database/`에 포함되어 있습니다.

## 7. 디렉터리 구조

```text
프로젝트 루트/
├── frontend/
│   ├── public/
│   └── src/
│       ├── App.js
│       ├── css/
│       ├── login/
│       └── main/
│           ├── Main.js, Header.js, Aside.js
│           ├── dependence/
│           ├── home/, prjt/, sch/, crm/
│           └── ecm/, cmnt/, fm/, hrm/, qa/
├── backend/
│   ├── server.js, db.js, uploadImg.js
│   ├── sql/ (select, insert, update, delete, login)
│   └── upload_img/
├── docs/
│   ├── frontend/
│   ├── backend/
│   ├── database/
│   └── sample-img/
├── README.md
└── CHANGELOG.md
```



## 8. 설치 및 실행

Node.js, npm, MySQL이 필요합니다. 압축본에서 frontend, backend, docs가 위치한 폴더를 프로젝트 루트로 사용합니다.

1. `docs/database/`의 11.19 MySQL 테이블 생성 및 데이터 삽입 쿼리를 확인하여 `mydbproject` 데이터베이스를 생성하고 초기화합니다. 테이블 생성 전 해당 DB를 선택합니다.
2. `backend/db.js`의 접속 설정을 로컬 MySQL 환경에 맞게 변경합니다. 실제 접속 정보는 공개 저장소에 커밋하지 않습니다.
3. 백엔드 실행:

```bash
cd backend
npm ci
npm start
```

1. 별도 터미널에서 프로젝트 루트 기준 프론트엔드 실행:

```bash
cd frontend
npm ci
npm start
```

백엔드는 3000번 포트를 사용하며, 프론트엔드는 CRA 개발 서버가 안내하는 주소로 접속합니다(3000번 사용 중이면 3001번 등 다른 포트 선택). 개발 프록시는 `http://localhost:3000`으로 설정되어 있습니다. 이미지 정적 제공 경로는 `/images`, 업로드 API는 `/uploadImg`입니다.

## 9. 현재 한계 및 개선 계획

본 프로젝트는 프론트엔드 중심의 학습용 ERP 시스템으로, 화면 구성, 컴포넌트 설계, 데이터 가공 및 상태 관리에 중점을 둡니다.

백엔드는 데이터베이스 연동, CRUD 및 이미지 업로드 등 프론트엔드 기능 구현에 필요한 역할로 제한합니다.

서버 측 인증·인가 및 보안 기능은 현재 프로젝트의 개발 범위에 포함하지 않으며, 향후 4단계에서 별도의 백엔드 중심 프로젝트를 제작할 때 구현할 예정입니다.

따라서 현재 프로젝트의 관리자·사원 구분은 화면 및 기능 분기를 목적으로 하며, 실제 서비스 운영을 위한 보안 체계는 제공하지 않습니다.

향후 계획 (미구현):

1. 프론트엔드 완성도 개선: 불필요한 공통 컴포넌트 정리, 오늘 날짜·페이징·검색 UI 공통화, 이커머스 상세 개선, 이미지 및 파일 업로드 개선, 데이터 가공 개선, HRM 재작성, FM·커뮤니티·CRM 수정, UI 디자인 개선.
2. 데이터 관계 세부 설계.
3. 기능 및 백엔드 정리.
4. 별도 버전으로 백엔드 데이터 가공 및 Spring 기반 개발을 진행하고 기존 코드의 재사용 가능성을 검증.



## 10. 버전 관리 및 상세 문서

- v1.0.0은 팀 프로젝트 완료본이자 이후 개선의 기준 버전입니다.

