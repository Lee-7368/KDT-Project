import React, { useState, useEffect } from 'react'
import { TrendingUp, Users, FileText, Sparkles, Building2, Briefcase, LogOut } from 'lucide-react'
import CompanyManagement from './CompanyManagement'
import ResumeUpload from './ResumeUpload'
import TrendAnalysis from './TrendAnalysis'
import Recommendations from './Recommendations'
import NotableFeatures from './NotableFeatures'
import './Dashboard.css'

function Dashboard({ onRoleChange }) {
  const [activeTab, setActiveTab] = useState('upload')

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <div>
            <h1 className="dashboard-title">
              <Sparkles className="title-icon" />
              채용 이력서 관리
            </h1>
            <p className="dashboard-subtitle">AI 기반 지원자 분석 및 추천 시스템</p>
          </div>
          {onRoleChange && (
            <button onClick={onRoleChange} className="btn-logout">
              <LogOut size={18} />
              역할 변경
            </button>
          )}
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={`nav-item ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          <FileText size={20} />
          <span>이력서 업로드</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'company' ? 'active' : ''}`}
          onClick={() => setActiveTab('company')}
        >
          <Building2 size={20} />
          <span>업체 관리</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'trends' ? 'active' : ''}`}
          onClick={() => setActiveTab('trends')}
        >
          <TrendingUp size={20} />
          <span>추세 분석</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'recommendations' ? 'active' : ''}`}
          onClick={() => setActiveTab('recommendations')}
        >
          <Sparkles size={20} />
          <span>지원자 추천</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'features' ? 'active' : ''}`}
          onClick={() => setActiveTab('features')}
        >
          <Users size={20} />
          <span>특이사항</span>
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === 'upload' && <ResumeUpload />}
        {activeTab === 'company' && <CompanyManagement />}
        {activeTab === 'trends' && <TrendAnalysis />}
        {activeTab === 'recommendations' && <Recommendations />}
        {activeTab === 'features' && <NotableFeatures />}
      </main>
    </div>
  )
}

export default Dashboard
