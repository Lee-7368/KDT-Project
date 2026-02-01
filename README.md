# 채용 이력서 관리 솔루션

PDF 이력서를 업로드하고 AI로 분석하여 지원자 추세를 확인하고 적합한 지원자를 추천하는 대시보드 솔루션입니다.

## 🎨 특징

- **역할 기반 접근**: 지원자와 기업체 역할로 분리된 사용자 경험
- **애플 스타일의 모던한 UI**: 깔끔하고 세련된 React 기반 프론트엔드
- **AI 기반 이력서 분석**: OpenAI GPT를 활용한 자동 이력서 분석 (이름, 연락처, 성별, 나이, 스킬, 경력 등)
- **지능형 지원자 추천**: 모집공고와의 적합도를 자동 계산하여 추천 (추천 사유 포함)
- **실시간 추세 분석**: 일별/업체별 지원자 추세를 차트로 시각화
- **상세 통계 분석**: 성별, 나이대, 경력, 학력, 스킬, 시간대별 지원 패턴 분석
- **특이사항 자동 추출**: 지원자의 특이사항을 자동으로 식별
- **CRUD 기능**: 모집공고 및 이력서 생성, 조회, 수정, 삭제 지원

## 📦 설치 방법

### 백엔드

```bash
pip install -r requirements.txt
```

### 프론트엔드

```bash
cd frontend
npm install
```

## ⚙️ 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하고 OpenAI API 키를 설정하세요:

```
OPENAI_API_KEY=your_api_key_here
```

**API 키 발급 방법:**
1. [OpenAI API Keys](https://platform.openai.com/api-keys) 접속
2. 로그인 후 "Create new secret key" 클릭
3. 생성된 키를 복사하여 `.env` 파일에 붙여넣기

**참고**: `.env` 파일은 `.gitignore`에 포함되어 있어 Git에 커밋되지 않습니다.

## 🚀 실행 방법

### 개발 모드

1. **환경 변수 설정:**
프로젝트 루트에 `.env` 파일을 생성하고 OpenAI API 키를 설정하세요:
```
OPENAI_API_KEY=your_api_key_here
```

2. **백엔드 서버 실행:**
```bash
# 가상 환경 활성화 (선택사항)
source venv/bin/activate

# 백엔드 서버 실행
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

3. **프론트엔드 개발 서버 실행 (새 터미널):**
```bash
cd frontend
npm install  # 최초 1회만
npm run dev
```

4. 브라우저에서 `http://localhost:3000` 접속

**참고**: 백엔드 서버는 API 키 없이도 시작할 수 있지만, 이력서 분석 및 추천 기능을 사용하려면 OpenAI API 키가 필요합니다.

### 프로덕션 모드

1. **프론트엔드 빌드:**
```bash
cd frontend
npm run build
```

2. **백엔드 서버 실행:**
```bash
uvicorn main:app
```

3. 브라우저에서 `http://localhost:8000` 접속

## 📁 프로젝트 구조

```
KDT/
├── main.py                 # FastAPI 백엔드 서버
├── database.py             # 데이터베이스 모델
├── resume_analyzer.py      # 이력서 분석 로직 (OpenAI GPT 연동)
├── requirements.txt        # Python 의존성
├── .env                    # 환경 변수 (OpenAI API 키)
├── .gitignore              # Git 제외 파일
├── frontend/               # React 프론트엔드
│   ├── src/
│   │   ├── components/    # React 컴포넌트
│   │   │   ├── RoleSelection.jsx      # 역할 선택 화면
│   │   │   ├── ApplicantDashboard.jsx # 지원자 대시보드
│   │   │   ├── Dashboard.jsx          # 기업체 대시보드
│   │   │   ├── CompanyManagement.jsx  # 업체 및 모집공고 관리
│   │   │   ├── ResumeUpload.jsx       # 이력서 업로드
│   │   │   ├── TrendAnalysis.jsx      # 추세 분석
│   │   │   ├── Recommendations.jsx   # 지원자 추천
│   │   │   └── NotableFeatures.jsx     # 특이사항
│   │   └── api/           # API 클라이언트
│   └── package.json
└── uploads/               # 업로드된 이력서 파일
```

## 🎯 주요 기능

### 지원자 기능
1. **이력서 업로드 및 분석**: PDF 이력서를 업로드하면 AI가 자동으로 분석
2. **최근 이력서 관리**: 업로드한 이력서 목록 확인 및 삭제

### 기업체 기능
1. **업체 및 모집공고 관리**: 업체와 모집공고를 생성, 수정, 삭제
2. **이력서 업로드 및 분석**: 지원자의 이력서를 업로드하고 AI 분석
3. **지원자 추세 분석**: 일별/업체별 지원자 추세를 차트로 확인
4. **상세 통계 분석**: 
   - 인구통계학적 통계 (성별, 나이대 분포)
   - 경력 통계 (평균, 최대, 최소 경력년수, 경력 분포)
   - 학력 통계 (고졸, 전문대졸, 대졸, 석사, 박사 분포)
   - 주요 스킬 통계 (Top 10 스킬)
   - 시간대 분석 (시간대별, 요일별 지원 패턴)
   - 통계 요약 (총 지원자, 평균 적합도, 최고 적합도 등)
5. **지원자 추천**: 모집공고에 적합한 지원자를 AI가 추천 (적합도 점수 및 추천 사유 포함)
6. **특이사항 조회**: 지원자들의 특이사항을 한눈에 확인

## 🛠️ 기술 스택

### 백엔드
- FastAPI
- SQLAlchemy (SQLite)
- OpenAI API
- pdfplumber

### 프론트엔드
- React 18
- Vite
- Chart.js
- Lucide React
- Axios

## 📊 데이터베이스 테이블 명세

### companies (업체)
| 컬럼명 | 타입 | 설명 | 제약조건 |
|--------|------|------|----------|
| id | Integer | 업체 ID | Primary Key |
| name | String | 업체명 | Unique, Index |
| created_at | DateTime | 생성일시 | Default: 현재시간 |

### job_postings (모집공고)
| 컬럼명 | 타입 | 설명 | 제약조건 |
|--------|------|------|----------|
| id | Integer | 모집공고 ID | Primary Key |
| company_id | Integer | 업체 ID | Foreign Key → companies.id |
| title | String | 공고 제목 | Index |
| description | Text | 공고 설명 | - |
| requirements | Text | 요구사항 | - |
| created_at | DateTime | 생성일시 | Default: 현재시간 |

### resumes (이력서)
| 컬럼명 | 타입 | 설명 | 제약조건 |
|--------|------|------|----------|
| id | Integer | 이력서 ID | Primary Key |
| filename | String | 파일명 | - |
| file_path | String | 파일 경로 | - |
| applicant_name | String | 지원자 이름 | - |
| email | String | 이메일 | - |
| phone | String | 전화번호 | - |
| extracted_text | Text | 추출된 텍스트 | - |
| analysis_result | Text | 분석 결과 (JSON) | - |
| skills | Text | 스킬 목록 (쉼표 구분) | - |
| experience_years | Float | 경력년수 | - |
| education | Text | 학력 정보 | - |
| created_at | DateTime | 생성일시 | Default: 현재시간 |

**analysis_result JSON 구조:**
```json
{
  "name": "지원자 이름",
  "email": "이메일",
  "phone": "전화번호",
  "gender": "성별",
  "age": 나이,
  "birth_year": 출생년도,
  "skills": ["스킬1", "스킬2"],
  "experience_years": 경력년수,
  "education": "학력",
  "career_summary": "경력 요약",
  "notable_features": ["특이사항1", "특이사항2"]
}
```

### applications (지원 정보)
| 컬럼명 | 타입 | 설명 | 제약조건 |
|--------|------|------|----------|
| id | Integer | 지원 ID | Primary Key |
| job_posting_id | Integer | 모집공고 ID | Foreign Key → job_postings.id |
| resume_id | Integer | 이력서 ID | Foreign Key → resumes.id |
| applied_at | DateTime | 지원일시 | Default: 현재시간 |
| match_score | Float | 적합도 점수 (0-100) | - |
| recommendation_reason | Text | 추천 사유 | - |

## 🔌 API 엔드포인트 명세

### 업체 관리
| 메서드 | 엔드포인트 | 설명 | 요청 파라미터 | 응답 |
|--------|-----------|------|--------------|------|
| POST | `/api/companies` | 업체 생성 | `name` (Form) | `{id, name}` |
| GET | `/api/companies` | 업체 목록 조회 | - | `[{id, name}]` |

### 모집공고 관리
| 메서드 | 엔드포인트 | 설명 | 요청 파라미터 | 응답 |
|--------|-----------|------|--------------|------|
| POST | `/api/job-postings` | 모집공고 생성 | `company_id`, `title`, `description`, `requirements` (Form) | `{id, company_id, title, description, requirements}` |
| GET | `/api/job-postings` | 모집공고 목록 조회 | `company_id` (Query, Optional) | `[{id, company_id, title, description, requirements}]` |
| GET | `/api/job-postings/{id}` | 모집공고 상세 조회 | `id` (Path) | `{id, company_id, title, description, requirements}` |
| PUT | `/api/job-postings/{id}` | 모집공고 수정 | `id` (Path), `company_id`, `title`, `description`, `requirements` (Form) | `{id, company_id, title, description, requirements}` |
| DELETE | `/api/job-postings/{id}` | 모집공고 삭제 | `id` (Path) | `{message, id}` |

### 이력서 관리
| 메서드 | 엔드포인트 | 설명 | 요청 파라미터 | 응답 |
|--------|-----------|------|--------------|------|
| POST | `/api/resumes/upload` | 이력서 업로드 및 분석 | `file` (File), `job_posting_id` (Form, Optional) | `{id, filename, applicant_name, analysis}` |
| GET | `/api/resumes` | 이력서 목록 조회 (최신순) | - | `[{id, filename, applicant_name, email, phone, skills, experience_years, education, created_at}]` |
| DELETE | `/api/resumes/{id}` | 이력서 삭제 | `id` (Path) | `{message, id}` |
| GET | `/api/resumes/notable-features` | 지원자 특이사항 조회 | - | `{features: [{resume_id, applicant_name, features}]}` |

### 추세 분석
| 메서드 | 엔드포인트 | 설명 | 요청 파라미터 | 응답 |
|--------|-----------|------|--------------|------|
| GET | `/api/trends` | 일별 지원자 추세 | `company_id` (Query, Optional), `days` (Query, Default: 30) | `{trends: [{date, count}]}` |
| GET | `/api/trends/by-company` | 업체별 지원자 수 | `days` (Query, Default: 30) | `{trends: [{company, count}]}` |

### 상세 통계
| 메서드 | 엔드포인트 | 설명 | 요청 파라미터 | 응답 |
|--------|-----------|------|--------------|------|
| GET | `/api/statistics/demographics` | 인구통계학적 통계 (성별, 나이대) | `company_id` (Query, Optional), `job_posting_id` (Query, Optional), `days` (Query, Default: 30) | `{gender_distribution: {남, 여, 기타, 미상}, age_distribution: {20대, 30대, ...}}` |
| GET | `/api/statistics/experience` | 경력 통계 | `company_id` (Query, Optional), `job_posting_id` (Query, Optional), `days` (Query, Default: 30) | `{average_experience, max_experience, min_experience, experience_distribution, total_applicants}` |
| GET | `/api/statistics/education` | 학력 통계 | `company_id` (Query, Optional), `job_posting_id` (Query, Optional), `days` (Query, Default: 30) | `{education_distribution: {고졸, 전문대졸, 대졸, 석사, 박사, 기타, 미상}}` |
| GET | `/api/statistics/skills` | 주요 스킬 통계 | `company_id` (Query, Optional), `job_posting_id` (Query, Optional), `days` (Query, Default: 30), `limit` (Query, Default: 10) | `{top_skills: [{skill, count}], total_unique_skills}` |
| GET | `/api/statistics/time-analysis` | 시간대 분석 | `company_id` (Query, Optional), `job_posting_id` (Query, Optional), `days` (Query, Default: 30) | `{hourly_distribution: {0-23}, weekday_distribution: {월-일}}` |
| GET | `/api/statistics/summary` | 통계 요약 | `company_id` (Query, Optional), `job_posting_id` (Query, Optional), `days` (Query, Default: 30) | `{total_applicants, average_match_score, max_match_score, average_experience_years, period_days}` |

### 지원자 추천
| 메서드 | 엔드포인트 | 설명 | 요청 파라미터 | 응답 |
|--------|-----------|------|--------------|------|
| GET | `/api/recommendations` | 모집공고에 적합한 지원자 추천 | `job_posting_id` (Query, Required), `limit` (Query, Default: 10) | `{job_posting: {id, title, description}, recommendations: [{resume_id, applicant_name, email, phone, skills, experience_years, education, match_score, recommendation_reason, notable_features}]}` |

## 💡 사용 시나리오

### 지원자 시나리오
1. 역할 선택 화면에서 "지원자" 선택
2. 이력서 업로드 및 AI 분석
3. 최근 이력서 목록에서 업로드한 이력서 확인 및 관리
4. 필요시 이력서 삭제

### 기업체 시나리오
1. 역할 선택 화면에서 "기업체" 선택
2. 업체 생성 또는 기존 업체 선택
3. 모집공고 생성, 수정, 삭제
4. 이력서 업로드 및 AI 분석
5. 추세 분석 탭에서 다양한 통계 확인
   - 일별/업체별 지원자 추세
   - 성별, 나이대 분포
   - 경력, 학력 통계
   - 주요 스킬 분석
   - 시간대별 지원 패턴
6. 지원자 추천 탭에서 모집공고에 적합한 지원자 확인
7. 특이사항 탭에서 지원자들의 특이사항 확인

## 🔒 보안 및 주의사항

- `.env` 파일에 API 키를 저장하므로 Git에 커밋하지 않도록 주의하세요
- 프로덕션 환경에서는 CORS 설정을 적절히 조정하세요
- 업로드된 파일은 `uploads/` 디렉토리에 저장되며, 필요시 정기적으로 정리하세요

## 📝 라이선스

이 프로젝트는 교육 및 학습 목적으로 개발되었습니다.
