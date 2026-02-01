from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, JSONResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional
import os
import json
from datetime import datetime, timedelta
import aiofiles

from database import init_db, get_db, Company, JobPosting, Resume, Application
from resume_analyzer import extract_text_from_pdf, analyze_resume_with_llm, calculate_match_score

app = FastAPI(title="채용 이력서 관리 솔루션")

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 업로드 디렉토리 생성
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# React 빌드 파일 서빙 (프로덕션 모드)
if os.path.exists("frontend/dist"):
    app.mount("/assets", StaticFiles(directory="frontend/dist/assets"), name="assets")

# 데이터베이스 초기화
init_db()


@app.get("/", response_class=HTMLResponse)
async def read_root():
    """대시보드 페이지"""
    try:
        with open("frontend/dist/index.html", "r", encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        # 개발 모드: React 앱이 별도로 실행되는 경우
        return """
        <!DOCTYPE html>
        <html>
        <head><title>채용 이력서 관리</title></head>
        <body>
            <h1>백엔드 서버가 실행 중입니다.</h1>
            <p>프론트엔드를 실행하려면 frontend 디렉토리에서 <code>npm run dev</code>를 실행하세요.</p>
        </body>
        </html>
        """


# 업체 관리
@app.post("/api/companies")
async def create_company(name: str = Form(...), db: Session = Depends(get_db)):
    """업체 생성"""
    company = Company(name=name)
    db.add(company)
    db.commit()
    db.refresh(company)
    return {"id": company.id, "name": company.name}


@app.get("/api/companies")
async def get_companies(db: Session = Depends(get_db)):
    """업체 목록 조회"""
    companies = db.query(Company).all()
    return [{"id": c.id, "name": c.name} for c in companies]


# 모집공고 관리
@app.post("/api/job-postings")
async def create_job_posting(
    company_id: int = Form(...),
    title: str = Form(...),
    description: str = Form(...),
    requirements: str = Form(...),
    db: Session = Depends(get_db)
):
    """모집공고 생성"""
    job_posting = JobPosting(
        company_id=company_id,
        title=title,
        description=description,
        requirements=requirements
    )
    db.add(job_posting)
    db.commit()
    db.refresh(job_posting)
    return {
        "id": job_posting.id,
        "company_id": job_posting.company_id,
        "title": job_posting.title,
        "description": job_posting.description,
        "requirements": job_posting.requirements
    }


@app.get("/api/job-postings")
async def get_job_postings(company_id: Optional[int] = None, db: Session = Depends(get_db)):
    """모집공고 목록 조회"""
    query = db.query(JobPosting)
    if company_id:
        query = query.filter(JobPosting.company_id == company_id)
    job_postings = query.all()
    return [
        {
            "id": jp.id,
            "company_id": jp.company_id,
            "title": jp.title,
            "description": jp.description,
            "requirements": jp.requirements
        }
        for jp in job_postings
    ]


@app.get("/api/job-postings/{job_posting_id}")
async def get_job_posting(job_posting_id: int, db: Session = Depends(get_db)):
    """모집공고 상세 조회"""
    job_posting = db.query(JobPosting).filter(JobPosting.id == job_posting_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="모집공고를 찾을 수 없습니다.")
    return {
        "id": job_posting.id,
        "company_id": job_posting.company_id,
        "title": job_posting.title,
        "description": job_posting.description,
        "requirements": job_posting.requirements
    }


@app.put("/api/job-postings/{job_posting_id}")
async def update_job_posting(
    job_posting_id: int,
    company_id: int = Form(...),
    title: str = Form(...),
    description: str = Form(...),
    requirements: str = Form(...),
    db: Session = Depends(get_db)
):
    """모집공고 수정"""
    job_posting = db.query(JobPosting).filter(JobPosting.id == job_posting_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="모집공고를 찾을 수 없습니다.")
    
    job_posting.company_id = company_id
    job_posting.title = title
    job_posting.description = description
    job_posting.requirements = requirements
    
    db.commit()
    db.refresh(job_posting)
    
    return {
        "id": job_posting.id,
        "company_id": job_posting.company_id,
        "title": job_posting.title,
        "description": job_posting.description,
        "requirements": job_posting.requirements
    }


@app.delete("/api/job-postings/{job_posting_id}")
async def delete_job_posting(job_posting_id: int, db: Session = Depends(get_db)):
    """모집공고 삭제"""
    job_posting = db.query(JobPosting).filter(JobPosting.id == job_posting_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="모집공고를 찾을 수 없습니다.")
    
    db.delete(job_posting)
    db.commit()
    
    return {"message": "모집공고가 삭제되었습니다.", "id": job_posting_id}


# 이력서 업로드 및 분석
@app.post("/api/resumes/upload")
async def upload_resume(
    file: UploadFile = File(...),
    job_posting_id: Optional[int] = Form(None),
    db: Session = Depends(get_db)
):
    """이력서 업로드 및 분석"""
    # 파일 저장
    file_path = f"uploads/{datetime.now().strftime('%Y%m%d_%H%M%S')}_{file.filename}"
    async with aiofiles.open(file_path, 'wb') as out_file:
        content = await file.read()
        await out_file.write(content)
    
    # PDF 텍스트 추출
    text = extract_text_from_pdf(file_path)
    if not text:
        raise HTTPException(status_code=400, detail="PDF에서 텍스트를 추출할 수 없습니다.")
    
    # LLM으로 이력서 분석
    analysis = analyze_resume_with_llm(text)
    
    # 데이터베이스에 저장
    resume = Resume(
        filename=file.filename,
        file_path=file_path,
        applicant_name=analysis.get("name", ""),
        email=analysis.get("email", ""),
        phone=analysis.get("phone", ""),
        extracted_text=text,
        analysis_result=json.dumps(analysis, ensure_ascii=False),
        skills=", ".join(analysis.get("skills", [])),
        experience_years=analysis.get("experience_years", 0),
        education=analysis.get("education", "")
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    
    # 모집공고가 지정된 경우 지원 정보 생성 및 적합도 계산
    if job_posting_id:
        job_posting = db.query(JobPosting).filter(JobPosting.id == job_posting_id).first()
        if job_posting:
            job_data = {
                "title": job_posting.title,
                "description": job_posting.description,
                "requirements": job_posting.requirements
            }
            match_score, reason = calculate_match_score(analysis, job_data)
            
            application = Application(
                job_posting_id=job_posting_id,
                resume_id=resume.id,
                match_score=match_score,
                recommendation_reason=reason
            )
            db.add(application)
            db.commit()
    
    return {
        "id": resume.id,
        "filename": resume.filename,
        "applicant_name": resume.applicant_name,
        "analysis": analysis
    }


# 지원자 추세 분석
@app.get("/api/trends")
async def get_trends(
    company_id: Optional[int] = None,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """지원자 추세 분석"""
    start_date = datetime.now() - timedelta(days=days)
    
    query = db.query(
        func.date(Application.applied_at).label('date'),
        func.count(Application.id).label('count')
    ).filter(Application.applied_at >= start_date)
    
    if company_id:
        query = query.join(JobPosting).filter(JobPosting.company_id == company_id)
    
    trends = query.group_by(func.date(Application.applied_at)).order_by('date').all()
    
    return {
        "trends": [
            {"date": str(trend.date), "count": trend.count}
            for trend in trends
        ]
    }


@app.get("/api/trends/by-company")
async def get_trends_by_company(days: int = 30, db: Session = Depends(get_db)):
    """업체별 지원자 추세"""
    start_date = datetime.now() - timedelta(days=days)
    
    trends = db.query(
        Company.name,
        func.count(Application.id).label('count')
    ).select_from(Company).join(JobPosting, Company.id == JobPosting.company_id).join(
        Application, JobPosting.id == Application.job_posting_id
    ).filter(
        Application.applied_at >= start_date
    ).group_by(Company.id, Company.name).all()
    
    return {
        "trends": [
            {"company": trend.name, "count": trend.count}
            for trend in trends
        ]
    }


# 상세 통계 분석
@app.get("/api/statistics/demographics")
async def get_demographics(
    company_id: Optional[int] = None,
    job_posting_id: Optional[int] = None,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """인구통계학적 통계 (성별, 나이대)"""
    start_date = datetime.now() - timedelta(days=days)
    
    query = db.query(Resume).join(Application).filter(
        Application.applied_at >= start_date
    )
    
    if company_id:
        query = query.join(JobPosting).filter(JobPosting.company_id == company_id)
    if job_posting_id:
        query = query.filter(Application.job_posting_id == job_posting_id)
    
    resumes = query.all()
    
    # 성별 분포
    gender_dist = {"남": 0, "여": 0, "M": 0, "F": 0, "Male": 0, "Female": 0, "기타": 0, "미상": 0}
    age_groups = {"20대": 0, "30대": 0, "40대": 0, "50대": 0, "60대 이상": 0, "미상": 0}
    
    for resume in resumes:
        if resume.analysis_result:
            try:
                analysis = json.loads(resume.analysis_result)
                gender = analysis.get("gender", "").strip()
                age = analysis.get("age", 0)
                birth_year = analysis.get("birth_year", 0)
                
                # 성별 분류
                if gender in ["남", "M", "Male", "남성"]:
                    gender_dist["남"] += 1
                elif gender in ["여", "F", "Female", "여성"]:
                    gender_dist["여"] += 1
                elif gender:
                    gender_dist["기타"] += 1
                else:
                    gender_dist["미상"] += 1
                
                # 나이 계산
                if age > 0:
                    calculated_age = age
                elif birth_year > 0:
                    calculated_age = datetime.now().year - birth_year
                else:
                    calculated_age = 0
                
                # 나이대 분류
                if calculated_age == 0:
                    age_groups["미상"] += 1
                elif 20 <= calculated_age < 30:
                    age_groups["20대"] += 1
                elif 30 <= calculated_age < 40:
                    age_groups["30대"] += 1
                elif 40 <= calculated_age < 50:
                    age_groups["40대"] += 1
                elif 50 <= calculated_age < 60:
                    age_groups["50대"] += 1
                else:
                    age_groups["60대 이상"] += 1
            except:
                gender_dist["미상"] += 1
                age_groups["미상"] += 1
    
    return {
        "gender_distribution": {
            "남": gender_dist["남"] + gender_dist["M"] + gender_dist["Male"],
            "여": gender_dist["여"] + gender_dist["F"] + gender_dist["Female"],
            "기타": gender_dist["기타"],
            "미상": gender_dist["미상"]
        },
        "age_distribution": age_groups
    }


@app.get("/api/statistics/experience")
async def get_experience_stats(
    company_id: Optional[int] = None,
    job_posting_id: Optional[int] = None,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """경력 통계"""
    start_date = datetime.now() - timedelta(days=days)
    
    query = db.query(Resume).join(Application).filter(
        Application.applied_at >= start_date
    )
    
    if company_id:
        query = query.join(JobPosting).filter(JobPosting.company_id == company_id)
    if job_posting_id:
        query = query.filter(Application.job_posting_id == job_posting_id)
    
    resumes = query.all()
    
    experience_years = [r.experience_years or 0 for r in resumes if r.experience_years]
    experience_groups = {"신입(0년)": 0, "1-3년": 0, "4-7년": 0, "8-10년": 0, "10년 이상": 0}
    
    for years in experience_years:
        if years == 0:
            experience_groups["신입(0년)"] += 1
        elif 1 <= years < 4:
            experience_groups["1-3년"] += 1
        elif 4 <= years < 8:
            experience_groups["4-7년"] += 1
        elif 8 <= years < 10:
            experience_groups["8-10년"] += 1
        else:
            experience_groups["10년 이상"] += 1
    
    avg_experience = sum(experience_years) / len(experience_years) if experience_years else 0
    max_experience = max(experience_years) if experience_years else 0
    min_experience = min(experience_years) if experience_years else 0
    
    return {
        "average_experience": round(avg_experience, 1),
        "max_experience": max_experience,
        "min_experience": min_experience,
        "experience_distribution": experience_groups,
        "total_applicants": len(resumes)
    }


@app.get("/api/statistics/education")
async def get_education_stats(
    company_id: Optional[int] = None,
    job_posting_id: Optional[int] = None,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """학력 통계"""
    start_date = datetime.now() - timedelta(days=days)
    
    query = db.query(Resume).join(Application).filter(
        Application.applied_at >= start_date
    )
    
    if company_id:
        query = query.join(JobPosting).filter(JobPosting.company_id == company_id)
    if job_posting_id:
        query = query.filter(Application.job_posting_id == job_posting_id)
    
    resumes = query.all()
    
    education_groups = {"고졸": 0, "전문대졸": 0, "대졸": 0, "석사": 0, "박사": 0, "기타": 0, "미상": 0}
    
    for resume in resumes:
        education = (resume.education or "").lower()
        if not education:
            education_groups["미상"] += 1
        elif "박사" in education or "phd" in education or "doctor" in education:
            education_groups["박사"] += 1
        elif "석사" in education or "master" in education:
            education_groups["석사"] += 1
        elif "대졸" in education or "대학" in education or "university" in education or "college" in education:
            education_groups["대졸"] += 1
        elif "전문대" in education or "전문학교" in education:
            education_groups["전문대졸"] += 1
        elif "고졸" in education or "고등학교" in education or "high school" in education:
            education_groups["고졸"] += 1
        else:
            education_groups["기타"] += 1
    
    return {
        "education_distribution": education_groups
    }


@app.get("/api/statistics/skills")
async def get_skills_stats(
    company_id: Optional[int] = None,
    job_posting_id: Optional[int] = None,
    days: int = 30,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """주요 스킬 통계"""
    start_date = datetime.now() - timedelta(days=days)
    
    query = db.query(Resume).join(Application).filter(
        Application.applied_at >= start_date
    )
    
    if company_id:
        query = query.join(JobPosting).filter(JobPosting.company_id == company_id)
    if job_posting_id:
        query = query.filter(Application.job_posting_id == job_posting_id)
    
    resumes = query.all()
    
    skill_count = {}
    for resume in resumes:
        if resume.skills:
            skills = [s.strip() for s in resume.skills.split(",") if s.strip()]
            for skill in skills:
                skill_count[skill] = skill_count.get(skill, 0) + 1
    
    # 상위 스킬 정렬
    top_skills = sorted(skill_count.items(), key=lambda x: x[1], reverse=True)[:limit]
    
    return {
        "top_skills": [{"skill": skill, "count": count} for skill, count in top_skills],
        "total_unique_skills": len(skill_count)
    }


@app.get("/api/statistics/time-analysis")
async def get_time_analysis(
    company_id: Optional[int] = None,
    job_posting_id: Optional[int] = None,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """지원 시간대 분석"""
    start_date = datetime.now() - timedelta(days=days)
    
    query = db.query(Application).filter(Application.applied_at >= start_date)
    
    if company_id:
        query = query.join(JobPosting).filter(JobPosting.company_id == company_id)
    if job_posting_id:
        query = query.filter(Application.job_posting_id == job_posting_id)
    
    applications = query.all()
    
    hour_distribution = {i: 0 for i in range(24)}
    weekday_distribution = {"월": 0, "화": 0, "수": 0, "목": 0, "금": 0, "토": 0, "일": 0}
    
    for app in applications:
        if app.applied_at:
            hour = app.applied_at.hour
            hour_distribution[hour] = hour_distribution.get(hour, 0) + 1
            
            weekday = app.applied_at.weekday()  # 0=월요일, 6=일요일
            weekdays = ["월", "화", "수", "목", "금", "토", "일"]
            weekday_distribution[weekdays[weekday]] += 1
    
    return {
        "hourly_distribution": {str(k): v for k, v in hour_distribution.items()},
        "weekday_distribution": weekday_distribution
    }


@app.get("/api/statistics/summary")
async def get_statistics_summary(
    company_id: Optional[int] = None,
    job_posting_id: Optional[int] = None,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """통계 요약 (모든 통계를 한번에)"""
    start_date = datetime.now() - timedelta(days=days)
    
    query = db.query(Application).filter(Application.applied_at >= start_date)
    
    if company_id:
        query = query.join(JobPosting).filter(JobPosting.company_id == company_id)
    if job_posting_id:
        query = query.filter(Application.job_posting_id == job_posting_id)
    
    applications = query.all()
    total_applicants = len(applications)
    
    # 평균 적합도 점수
    match_scores = [app.match_score for app in applications if app.match_score]
    avg_match_score = sum(match_scores) / len(match_scores) if match_scores else 0
    
    # 최고 적합도
    max_match_score = max(match_scores) if match_scores else 0
    
    # 경력 통계
    resumes = db.query(Resume).filter(Resume.id.in_([app.resume_id for app in applications])).all()
    experience_years = [r.experience_years or 0 for r in resumes if r.experience_years]
    avg_experience = sum(experience_years) / len(experience_years) if experience_years else 0
    
    return {
        "total_applicants": total_applicants,
        "average_match_score": round(avg_match_score, 1),
        "max_match_score": round(max_match_score, 1),
        "average_experience_years": round(avg_experience, 1),
        "period_days": days
    }


# 지원자 특이사항
@app.get("/api/resumes/notable-features")
async def get_notable_features(db: Session = Depends(get_db)):
    """지원자들의 특이사항 조회"""
    resumes = db.query(Resume).all()
    features = []
    
    for resume in resumes:
        if resume.analysis_result:
            analysis = json.loads(resume.analysis_result)
            notable = analysis.get("notable_features", [])
            if notable:
                features.append({
                    "resume_id": resume.id,
                    "applicant_name": resume.applicant_name,
                    "features": notable
                })
    
    return {"features": features}


# 지원자 추천
@app.get("/api/recommendations")
async def get_recommendations(
    job_posting_id: int,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """모집공고에 적합한 지원자 추천"""
    job_posting = db.query(JobPosting).filter(JobPosting.id == job_posting_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="모집공고를 찾을 수 없습니다.")
    
    # 기존 지원자들의 적합도 점수 조회
    applications = db.query(Application).filter(
        Application.job_posting_id == job_posting_id
    ).order_by(desc(Application.match_score)).limit(limit).all()
    
    recommendations = []
    for app in applications:
        resume = app.resume
        analysis = json.loads(resume.analysis_result) if resume.analysis_result else {}
        
        recommendations.append({
            "resume_id": resume.id,
            "applicant_name": resume.applicant_name,
            "email": resume.email,
            "phone": resume.phone,
            "skills": resume.skills.split(", ") if resume.skills else [],
            "experience_years": resume.experience_years,
            "education": resume.education,
            "match_score": app.match_score,
            "recommendation_reason": app.recommendation_reason,
            "notable_features": analysis.get("notable_features", [])
        })
    
    # 아직 지원하지 않은 이력서들도 분석하여 추천
    applied_resume_ids = [app.resume_id for app in applications]
    all_resumes = db.query(Resume).filter(~Resume.id.in_(applied_resume_ids)).all()
    
    job_data = {
        "title": job_posting.title,
        "description": job_posting.description,
        "requirements": job_posting.requirements
    }
    
    new_recommendations = []
    for resume in all_resumes[:20]:  # 최대 20개만 분석
        if resume.analysis_result:
            analysis = json.loads(resume.analysis_result)
            match_score, reason = calculate_match_score(analysis, job_data)
            
            if match_score >= 60:  # 60점 이상만 추천
                new_recommendations.append({
                    "resume_id": resume.id,
                    "applicant_name": resume.applicant_name,
                    "email": resume.email,
                    "phone": resume.phone,
                    "skills": resume.skills.split(", ") if resume.skills else [],
                    "experience_years": resume.experience_years,
                    "education": resume.education,
                    "match_score": match_score,
                    "recommendation_reason": reason,
                    "notable_features": analysis.get("notable_features", [])
                })
                
                # 데이터베이스에 저장
                application = Application(
                    job_posting_id=job_posting_id,
                    resume_id=resume.id,
                    match_score=match_score,
                    recommendation_reason=reason
                )
                db.add(application)
    
    db.commit()
    
    # 점수순으로 정렬
    all_recommendations = recommendations + new_recommendations
    all_recommendations.sort(key=lambda x: x["match_score"], reverse=True)
    
    return {
        "job_posting": {
            "id": job_posting.id,
            "title": job_posting.title,
            "description": job_posting.description
        },
        "recommendations": all_recommendations[:limit]
    }


@app.get("/api/resumes")
async def get_resumes(db: Session = Depends(get_db)):
    """이력서 목록 조회"""
    resumes = db.query(Resume).order_by(desc(Resume.created_at)).all()
    return [
        {
            "id": r.id,
            "filename": r.filename,
            "applicant_name": r.applicant_name,
            "email": r.email,
            "phone": r.phone,
            "skills": r.skills.split(", ") if r.skills else [],
            "experience_years": r.experience_years,
            "education": r.education,
            "created_at": r.created_at.isoformat() if r.created_at else None
        }
        for r in resumes
    ]


@app.delete("/api/resumes/{resume_id}")
async def delete_resume(resume_id: int, db: Session = Depends(get_db)):
    """이력서 삭제"""
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="이력서를 찾을 수 없습니다.")
    
    # 파일 삭제
    if resume.file_path and os.path.exists(resume.file_path):
        try:
            os.remove(resume.file_path)
        except Exception as e:
            print(f"파일 삭제 실패: {e}")
    
    # 관련 지원 정보도 삭제
    db.query(Application).filter(Application.resume_id == resume_id).delete()
    
    # 이력서 삭제
    db.delete(resume)
    db.commit()
    
    return {"message": "이력서가 삭제되었습니다.", "id": resume_id}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
