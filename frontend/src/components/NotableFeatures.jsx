import React, { useState, useEffect } from 'react'
import { Award, User } from 'lucide-react'
import api from '../api/client'
import './NotableFeatures.css'

function NotableFeatures() {
  const [features, setFeatures] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadNotableFeatures()
  }, [])

  const loadNotableFeatures = async () => {
    setLoading(true)
    try {
      const response = await api.get('/resumes/notable-features')
      setFeatures(response.data.features || [])
    } catch (error) {
      console.error('특이사항 조회 실패:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="notable-features">
      <div className="section-header">
        <Award size={24} />
        <h2>지원자 특이사항</h2>
      </div>

      {loading ? (
        <div className="card loading-state">
          <div className="spinner"></div>
          특이사항 조회 중...
        </div>
      ) : features.length === 0 ? (
        <div className="card empty-state">
          <Award size={48} />
          <p>특이사항이 없습니다.</p>
        </div>
      ) : (
        <div className="features-grid">
          {features.map((item, index) => (
            <div key={item.resume_id || index} className="card feature-card">
              <div className="feature-header">
                <User size={20} />
                <h3>{item.applicant_name || '이름 미확인'}</h3>
              </div>
              <div className="feature-list">
                {item.features.map((feature, i) => (
                  <div key={i} className="feature-item">
                    <Award size={16} />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default NotableFeatures
