import React, { useState, useEffect } from 'react'
import { FileText, LogOut, Upload, CheckCircle, AlertCircle, Trash2 } from 'lucide-react'
import api from '../api/client'
import './ApplicantDashboard.css'

function ApplicantDashboard({ onRoleChange }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState(null)
  const [myResumes, setMyResumes] = useState([])

  useEffect(() => {
    loadMyResumes()
  }, [])

  const loadMyResumes = async () => {
    try {
      const response = await api.get('/resumes')
      setMyResumes(response.data)
    } catch (error) {
      console.error('이력서 목록 로드 실패:', error)
    }
  }

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0])
      setResult(null)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) {
      setResult({ type: 'error', message: '파일을 선택하세요.' })
      return
    }

    setUploading(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setResult({
        type: 'success',
        message: '이력서가 성공적으로 분석되었습니다!',
        data: response.data
      })
      setFile(null)
      document.getElementById('file-input').value = ''
      loadMyResumes()
    } catch (error) {
      setResult({
        type: 'error',
        message: error.response?.data?.detail || '업로드 중 오류가 발생했습니다.'
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteResume = async (resumeId) => {
    if (!window.confirm('정말 이 이력서를 삭제하시겠습니까?')) {
      return
    }

    try {
      await api.delete(`/resumes/${resumeId}`)
      setResult({
        type: 'success',
        message: '이력서가 삭제되었습니다.'
      })
      loadMyResumes()
    } catch (error) {
      setResult({
        type: 'error',
        message: error.response?.data?.detail || '이력서 삭제에 실패했습니다.'
      })
    }
  }

  return (
    <div className="applicant-dashboard">
      <header className="applicant-header">
        <div className="header-content">
          <div>
            <h1 className="applicant-title">
              <FileText className="title-icon" />
              지원자 대시보드
            </h1>
            <p className="applicant-subtitle">이력서를 업로드하고 관리하세요</p>
          </div>
          <button onClick={onRoleChange} className="btn-logout">
            <LogOut size={18} />
            역할 변경
          </button>
        </div>
      </header>

      <main className="applicant-content">
        <div className="card upload-card">
          <div className="card-header">
            <Upload size={24} />
            <h2>이력서 업로드</h2>
          </div>
          <form onSubmit={handleUpload} className="upload-form">
            <div className="upload-area">
              <input
                id="file-input"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="file-input"
              />
              <label htmlFor="file-input" className="file-label">
                <Upload size={48} />
                <div className="upload-text">
                  {file ? file.name : 'PDF 파일을 선택하거나 드래그하세요'}
                </div>
                <div className="upload-hint">PDF 형식만 지원됩니다</div>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={!file || uploading}
            >
              {uploading ? (
                <>
                  <div className="spinner"></div>
                  분석 중...
                </>
              ) : (
                <>
                  <Upload size={20} />
                  이력서 업로드 및 분석
                </>
              )}
            </button>
          </form>

          {result && (
            <div className={`result-message ${result.type}`}>
              {result.type === 'success' ? (
                <CheckCircle size={20} />
              ) : (
                <AlertCircle size={20} />
              )}
              <div>
                <div className="result-title">
                  {result.type === 'success' ? '성공' : '오류'}
                </div>
                <div className="result-text">{result.message}</div>
                {result.data && (
                  <div className="result-details">
                    <div><strong>지원자:</strong> {result.data.applicant_name || '미확인'}</div>
                    {result.data.analysis && (
                      <div className="analysis-summary">
                        <div><strong>스킬:</strong> {result.data.analysis.skills?.join(', ') || '없음'}</div>
                        <div><strong>경력:</strong> {result.data.analysis.experience_years || 0}년</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {myResumes.length > 0 && (
          <div className="card resumes-card">
            <div className="card-header">
              <h2>최근 이력서</h2>
            </div>
            <div className="resumes-list">
              {myResumes.map(resume => (
                <div key={resume.id} className="resume-item">
                  <div className="resume-info">
                    <div className="resume-name">{resume.applicant_name || '이름 미확인'}</div>
                    <div className="resume-meta">
                      <span>파일: {resume.filename}</span>
                      {resume.experience_years > 0 && (
                        <span>경력: {resume.experience_years}년</span>
                      )}
                      {resume.skills && resume.skills.length > 0 && (
                        <span>스킬: {resume.skills.join(', ')}</span>
                      )}
                    </div>
                  </div>
                  <div className="resume-item-footer">
                    <div className="resume-date">
                      {new Date(resume.created_at).toLocaleDateString('ko-KR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                    <button
                      onClick={() => handleDeleteResume(resume.id)}
                      className="btn-delete-resume"
                      title="삭제"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default ApplicantDashboard
