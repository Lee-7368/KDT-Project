import React from 'react'
import { Briefcase, User, ArrowRight } from 'lucide-react'
import './RoleSelection.css'

function RoleSelection({ onSelectRole }) {
  return (
    <div className="role-selection">
      <div className="role-selection-container">
        <div className="role-header">
          <h1>채용 이력서 관리 솔루션</h1>
          <p>역할을 선택해주세요</p>
        </div>

        <div className="role-cards">
          <div className="role-card" onClick={() => onSelectRole('applicant')}>
            <div className="role-icon applicant">
              <User size={48} />
            </div>
            <h2>지원자</h2>
            <p>이력서를 업로드하고 관리합니다</p>
            <div className="role-features">
              <span>✓ 이력서 업로드</span>
              <span>✓ 이력서 분석</span>
            </div>
            <div className="role-action">
              <span>시작하기</span>
              <ArrowRight size={20} />
            </div>
          </div>

          <div className="role-card" onClick={() => onSelectRole('company')}>
            <div className="role-icon company">
              <Briefcase size={48} />
            </div>
            <h2>기업체</h2>
            <p>모집공고 관리 및 지원자 분석</p>
            <div className="role-features">
              <span>✓ 모집공고 관리</span>
              <span>✓ 지원자 분석</span>
              <span>✓ 통계 및 추천</span>
            </div>
            <div className="role-action">
              <span>시작하기</span>
              <ArrowRight size={20} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoleSelection
