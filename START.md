# 서비스 구동 가이드

## 📋 구동 순서

### 1️⃣ API 키 설정 (선택사항)

**중요**: API 키는 **서버 시작 전에 설정할 필요 없습니다**. 
- 서버는 API 키 없이도 정상적으로 시작됩니다.
- 다만, **이력서 분석 기능을 사용할 때만** API 키가 필요합니다.

이력서 분석 기능을 사용하려면:

```bash
# 프로젝트 루트에 .env 파일 생성
echo "OPENAI_API_KEY=your_api_key_here" > .env
```

### 2️⃣ 백엔드 서버 실행

```bash
# 프로젝트 루트에서
cd /Users/isuhyeong/Documents/DEV/project/KDT
source venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

백엔드가 `http://localhost:8000`에서 실행됩니다.

### 3️⃣ 프론트엔드 서버 실행 (새 터미널)

```bash
cd /Users/isuhyeong/Documents/DEV/project/KDT/frontend
npm run dev
```

프론트엔드가 `http://localhost:3000`에서 실행됩니다.

## ✅ 실행 순서 요약

1. **API 키 설정** (선택) - 이력서 분석 기능 사용 시에만 필요
2. **백엔드 실행** - 먼저 실행 (프론트엔드가 백엔드 API를 호출)
3. **프론트엔드 실행** - 백엔드 실행 후 실행

## 🔍 확인 방법

### 백엔드 확인
- 브라우저에서 `http://localhost:8000/docs` 접속
- API 문서가 보이면 정상

### 프론트엔드 확인
- 브라우저에서 `http://localhost:3000` 접속
- 대시보드가 보이면 정상

## ⚠️ 주의사항

- **API 키 없이도 서버는 정상 실행됩니다**
- 이력서 업로드/분석 기능만 API 키가 필요합니다
- 업체 관리, 모집공고 관리, 추세 조회 등은 API 키 없이도 작동합니다
