import React, { useState, useEffect } from 'react'
import { Sparkles, Star, Mail, Phone, Briefcase, GraduationCap, Award } from 'lucide-react'
import api from '../api/client'
import './Recommendations.css'

function Recommendations() {
  const [jobPostings, setJobPostings] = useState([])
  const [selectedJobPosting, setSelectedJobPosting] = useState('')
  const [limit, setLimit] = useState(10)
  const [recommendations, setRecommendations] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadJobPostings()
  }, [])

  const loadJobPostings = async () => {
    try {
      const response = await api.get('/job-postings')
      setJobPostings(response.data)
    } catch (error) {
      console.error('모집공고 목록 로드 실패:', error)
    }
  }

  const loadRecommendations = async () => {
    if (!selectedJobPosting) {
      alert('모집공고를 선택하세요.')
      return
    }

    setLoading(true)
    try {
      const response = await api.get(
        `/recommendations?job_posting_id=${selectedJobPosting}&limit=${limit}`
      )
      setRecommendations(response.data)
    } catch (error) {
      console.error('추천 조회 실패:', error)
      alert('추천 조회 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'high'
    if (score >= 60) return 'medium'
    return 'low'
  }

  return (
    <div className="recommendations">
      <div className="section-header">
        <Sparkles size={24} />
        <h2>지원자 추천</h2>
      </div>

      <div className="card recommendation-controls">
        <div className="controls-grid">
          <div className="form-group">
            <label>모집공고 선택</label>
            <select
              value={selectedJobPosting}
              onChange={(e) => setSelectedJobPosting(e.target.value)}
              className="input"
            >
              <option value="">선택하세요</option>
              {jobPostings.map(jp => (
                <option key={jp.id} value={jp.id}>
                  {jp.title}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>추천 인원 수</label>
            <input
              type="number"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value) || 10)}
              min="1"
              max="50"
              className="input"
            />
          </div>
          <div className="form-group">
            <label>&nbsp;</label>
            <button
              onClick={loadRecommendations}
              className="btn btn-primary"
              disabled={!selectedJobPosting || loading}
            >
              {loading ? '분석 중...' : '추천 조회'}
            </button>
          </div>
        </div>
      </div>

      {recommendations && (
        <div>
          {recommendations.job_posting && (
            <div className="job-posting-info">
              <h3>{recommendations.job_posting.title}</h3>
              <p>{recommendations.job_posting.description}</p>
            </div>
          )}

          {recommendations.recommendations.length === 0 ? (
            <div className="card empty-state">
              추천할 지원자가 없습니다.
            </div>
          ) : (
            <div className="recommendations-grid">
              {recommendations.recommendations.map((rec, index) => (
                <div key={rec.resume_id || index} className="card recommendation-card">
                  <div className="recommendation-header">
                    <div className="recommendation-rank">#{index + 1}</div>
                    <h3>{rec.applicant_name || '이름 미확인'}</h3>
                    <div className={`score-badge ${getScoreColor(rec.match_score)}`}>
                      <Star size={16} />
                      {rec.match_score.toFixed(1)}점
                    </div>
                  </div>

                  <div className="recommendation-info">
                    {rec.email && (
                      <div className="info-item">
                        <Mail size={16} />
                        <span>{rec.email}</span>
                      </div>
                    )}
                    {rec.phone && (
                      <div className="info-item">
                        <Phone size={16} />
                        <span>{rec.phone}</span>
                      </div>
                    )}
                    <div className="info-item">
                      <Briefcase size={16} />
                      <span>경력 {rec.experience_years}년</span>
                    </div>
                    {rec.education && (
                      <div className="info-item">
                        <GraduationCap size={16} />
                        <span>{rec.education}</span>
                      </div>
                    )}
                  </div>

                  {rec.skills && rec.skills.length > 0 && (
                    <div className="skills-section">
                      <div className="section-label">스킬</div>
                      <div className="skills-list">
                        {rec.skills.map((skill, i) => (
                          <span key={i} className="skill-tag">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {rec.notable_features && rec.notable_features.length > 0 && (
                    <div className="features-section">
                      <div className="section-label">
                        <Award size={16} />
                        특이사항
                      </div>
                      <ul className="features-list">
                        {rec.notable_features.map((feature, i) => (
                          <li key={i}>{feature}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="recommendation-reason">
                    <div className="reason-header">추천 사유</div>
                    <div className="reason-text">{rec.recommendation_reason}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Recommendations
