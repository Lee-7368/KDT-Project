import React, { useState, useEffect } from 'react'
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react'
import api from '../api/client'
import './ResumeUpload.css'

function ResumeUpload() {
  const [file, setFile] = useState(null)
  const [jobPostingId, setJobPostingId] = useState('')
  const [jobPostings, setJobPostings] = useState([])
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState(null)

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
      if (jobPostingId) {
        formData.append('job_posting_id', jobPostingId)
      }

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
    } catch (error) {
      setResult({
        type: 'error',
        message: error.response?.data?.detail || '업로드 중 오류가 발생했습니다.'
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="resume-upload">
      <div className="section-header">
        <FileText size={24} />
        <h2>이력서 업로드 및 분석</h2>
      </div>

      <div className="card upload-card">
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

          <div className="form-group">
            <label>모집공고 선택 (선택사항)</label>
            <select
              value={jobPostingId}
              onChange={(e) => setJobPostingId(e.target.value)}
              className="input"
            >
              <option value="">선택 안함</option>
              {jobPostings.map(jp => (
                <option key={jp.id} value={jp.id}>
                  {jp.title}
                </option>
              ))}
            </select>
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
    </div>
  )
}

export default ResumeUpload
