import pdfplumber
import json
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

_client = None

def get_openai_client():
    """OpenAI 클라이언트를 지연 초기화"""
    global _client
    if _client is None:
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OPENAI_API_KEY 환경 변수가 설정되지 않았습니다. .env 파일을 확인하세요.")
        _client = OpenAI(api_key=api_key)
    return _client


def extract_text_from_pdf(pdf_path: str) -> str:
    """PDF에서 텍스트 추출"""
    text = ""
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page_num, page in enumerate(pdf.pages):
                # 첫 페이지는 더 자세히 추출
                if page_num == 0:
                    # 테이블과 텍스트 모두 추출
                    page_text = page.extract_text() or ""
                    # 테이블이 있으면 추가로 추출
                    tables = page.extract_tables()
                    if tables:
                        for table in tables:
                            for row in table:
                                if row:
                                    page_text += "\n" + " | ".join([str(cell) if cell else "" for cell in row])
                    text += page_text + "\n\n"
                else:
                    text += (page.extract_text() or "") + "\n\n"
    except Exception as e:
        print(f"PDF 추출 오류: {e}")
    return text.strip()


def analyze_resume_with_llm(text: str) -> dict:
    """LLM을 사용하여 이력서 분석"""
    # 텍스트의 첫 2000자만 사용 (이름은 보통 상단에 있음)
    preview_text = text[:2000] if len(text) > 2000 else text
    
    prompt = f"""
다음 이력서 내용을 분석하여 JSON 형식으로 정보를 정확하게 추출해주세요.

중요: 이름은 이력서의 맨 위나 상단 부분에 있는 한글 또는 영문 이름입니다. 
"이름", "성명", "Name" 등의 라벨 옆에 있는 텍스트를 찾아주세요.
이름이 명확하지 않으면 이력서 상단의 가장 큰 글씨나 첫 번째 줄을 이름으로 추정해주세요.

이력서 내용:
{text}

다음 형식으로 정확하게 응답해주세요 (반드시 유효한 JSON 형식이어야 합니다):
{{
    "name": "지원자 이름 (한글 또는 영문, 반드시 추출)",
    "email": "이메일 주소 (없으면 빈 문자열)",
    "phone": "전화번호 (없으면 빈 문자열)",
    "gender": "성별 (남/여/M/F/Male/Female, 없으면 빈 문자열)",
    "age": 나이(숫자, 없으면 0),
    "birth_year": 출생년도(숫자, 없으면 0),
    "skills": ["스킬1", "스킬2", ...],
    "experience_years": 경력년수(숫자, 없으면 0),
    "education": "학력 정보 (없으면 빈 문자열)",
    "career_summary": "경력 요약 (없으면 빈 문자열)",
    "notable_features": ["특이사항1", "특이사항2", ...]
}}

주의사항:
- name 필드는 반드시 채워야 합니다. 이력서 상단에서 이름을 찾아주세요.
- JSON 형식이 정확해야 합니다.
- 모든 필드는 반드시 포함되어야 합니다.
"""

    try:
        client = get_openai_client()
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "당신은 이력서 분석 전문가입니다. 이력서에서 이름, 연락처, 경력 등 중요한 정보를 정확하게 추출합니다. 특히 이름은 이력서 상단에서 반드시 찾아야 합니다. 응답은 반드시 유효한 JSON 형식이어야 합니다."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.1  # 더 정확한 추출을 위해 낮춤
        )
        
        result_text = response.choices[0].message.content
        
        # JSON 추출 (마크다운 코드 블록 제거)
        if "```json" in result_text:
            result_text = result_text.split("```json")[1].split("```")[0].strip()
        elif "```" in result_text:
            result_text = result_text.split("```")[1].split("```")[0].strip()
        
        result = json.loads(result_text)
        
        # 이름이 비어있으면 텍스트에서 직접 추출 시도
        if not result.get("name") or result.get("name").strip() == "":
            # 텍스트의 첫 몇 줄에서 이름 패턴 찾기
            lines = text.split("\n")[:10]
            for line in lines:
                line = line.strip()
                # 한글 이름 패턴 (2-4글자)
                if len(line) >= 2 and len(line) <= 4 and any('\uac00' <= char <= '\ud7a3' for char in line):
                    if "이름" not in line and "성명" not in line and "name" not in line.lower():
                        result["name"] = line
                        break
                # 영문 이름 패턴
                elif len(line.split()) >= 2 and len(line.split()) <= 4 and line.replace(" ", "").isalpha():
                    if "name" not in line.lower():
                        result["name"] = line
                        break
        
        return result
    except Exception as e:
        print(f"LLM 분석 오류: {e}")
        # 기본값 반환
        return {
            "name": "",
            "email": "",
            "phone": "",
            "gender": "",
            "age": 0,
            "birth_year": 0,
            "skills": [],
            "experience_years": 0,
            "education": "",
            "career_summary": "",
            "notable_features": []
        }


def calculate_match_score(resume_data: dict, job_posting: dict):
    """이력서와 모집공고의 적합도 계산 및 추천 사유 생성"""
    
    prompt = f"""
다음 이력서 정보와 모집공고를 비교하여 적합도를 분석해주세요.

이력서 정보:
- 이름: {resume_data.get('name', '')}
- 스킬: {', '.join(resume_data.get('skills', []))}
- 경력: {resume_data.get('experience_years', 0)}년
- 학력: {resume_data.get('education', '')}
- 경력 요약: {resume_data.get('career_summary', '')}
- 특이사항: {', '.join(resume_data.get('notable_features', []))}

모집공고:
- 제목: {job_posting.get('title', '')}
- 설명: {job_posting.get('description', '')}
- 요구사항: {job_posting.get('requirements', '')}

다음 형식으로 응답해주세요:
{{
    "match_score": 적합도 점수 (0-100),
    "recommendation_reason": "추천 사유 (왜 이 지원자가 적합한지 구체적으로 설명)"
}}
"""

    try:
        client = get_openai_client()
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "당신은 채용 전문가입니다. 이력서와 모집공고를 비교하여 정확한 적합도를 평가합니다."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3
        )
        
        result_text = response.choices[0].message.content
        
        # JSON 추출
        if "```json" in result_text:
            result_text = result_text.split("```json")[1].split("```")[0].strip()
        elif "```" in result_text:
            result_text = result_text.split("```")[1].split("```")[0].strip()
        
        result = json.loads(result_text)
        return result.get("match_score", 0.0), result.get("recommendation_reason", "")
    except Exception as e:
        print(f"적합도 계산 오류: {e}")
        return 0.0, "분석 중 오류가 발생했습니다."
