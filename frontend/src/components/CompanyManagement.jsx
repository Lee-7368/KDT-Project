import React, { useState, useEffect } from 'react'
import { Plus, Building2, Briefcase, Edit2, Trash2, X } from 'lucide-react'
import api from '../api/client'
import './CompanyManagement.css'

function CompanyManagement() {
  const [companies, setCompanies] = useState([])
  const [jobPostings, setJobPostings] = useState([])
  const [companyName, setCompanyName] = useState('')
  const [selectedCompany, setSelectedCompany] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [jobRequirements, setJobRequirements] = useState('')
  const [editingJobPosting, setEditingJobPosting] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    loadCompanies()
    loadJobPostings()
  }, [])

  const loadCompanies = async () => {
    try {
      const response = await api.get('/companies')
      setCompanies(response.data)
    } catch (error) {
      console.error('업체 목록 로드 실패:', error)
    }
  }

  const loadJobPostings = async () => {
    try {
      const response = await api.get('/job-postings')
      setJobPostings(response.data)
    } catch (error) {
      console.error('모집공고 목록 로드 실패:', error)
    }
  }

  const createCompany = async (e) => {
    e.preventDefault()
    if (!companyName.trim()) {
      setMessage({ type: 'error', text: '업체명을 입력하세요.' })
      return
    }

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('name', companyName)
      await api.post('/companies', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setMessage({ type: 'success', text: '업체가 생성되었습니다.' })
      setCompanyName('')
      loadCompanies()
    } catch (error) {
      setMessage({ type: 'error', text: '업체 생성에 실패했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  const createJobPosting = async (e) => {
    e.preventDefault()
    if (!selectedCompany || !jobTitle || !jobDescription || !jobRequirements) {
      setMessage({ type: 'error', text: '모든 필드를 입력하세요.' })
      return
    }

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('company_id', selectedCompany)
      formData.append('title', jobTitle)
      formData.append('description', jobDescription)
      formData.append('requirements', jobRequirements)
      await api.post('/job-postings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setMessage({ type: 'success', text: '모집공고가 생성되었습니다.' })
      setJobTitle('')
      setJobDescription('')
      setJobRequirements('')
      setSelectedCompany('')
      loadJobPostings()
    } catch (error) {
      setMessage({ type: 'error', text: '모집공고 생성에 실패했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  const startEdit = async (jobPosting) => {
    try {
      const response = await api.get(`/job-postings/${jobPosting.id}`)
      const data = response.data
      setEditingJobPosting(data)
      setSelectedCompany(data.company_id.toString())
      setJobTitle(data.title)
      setJobDescription(data.description)
      setJobRequirements(data.requirements)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setMessage({ type: 'error', text: '모집공고 정보를 불러오는데 실패했습니다.' })
    }
  }

  const cancelEdit = () => {
    setEditingJobPosting(null)
    setSelectedCompany('')
    setJobTitle('')
    setJobDescription('')
    setJobRequirements('')
  }

  const updateJobPosting = async (e) => {
    e.preventDefault()
    if (!selectedCompany || !jobTitle || !jobDescription || !jobRequirements) {
      setMessage({ type: 'error', text: '모든 필드를 입력하세요.' })
      return
    }

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('company_id', selectedCompany)
      formData.append('title', jobTitle)
      formData.append('description', jobDescription)
      formData.append('requirements', jobRequirements)
      await api.put(`/job-postings/${editingJobPosting.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setMessage({ type: 'success', text: '모집공고가 수정되었습니다.' })
      cancelEdit()
      loadJobPostings()
    } catch (error) {
      setMessage({ type: 'error', text: '모집공고 수정에 실패했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  const deleteJobPosting = async (id) => {
    if (!window.confirm('정말 이 모집공고를 삭제하시겠습니까?')) {
      return
    }

    setLoading(true)
    try {
      await api.delete(`/job-postings/${id}`)
      setMessage({ type: 'success', text: '모집공고가 삭제되었습니다.' })
      loadJobPostings()
    } catch (error) {
      setMessage({ type: 'error', text: '모집공고 삭제에 실패했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="company-management">
      <div className="section-header">
        <Building2 size={24} />
        <h2>업체 및 모집공고 관리</h2>
      </div>

      {message && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="management-grid">
        <div className="card">
          <div className="card-header">
            <h3>새 업체 생성</h3>
          </div>
          <form onSubmit={createCompany} className="form">
            <div className="form-group">
              <label>업체명</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="예: 삼성전자"
                className="input"
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Plus size={18} />
              업체 생성
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>{editingJobPosting ? '모집공고 수정' : '새 모집공고 생성'}</h3>
            {editingJobPosting && (
              <button
                type="button"
                onClick={cancelEdit}
                className="btn-icon"
                title="취소"
              >
                <X size={18} />
              </button>
            )}
          </div>
          <form onSubmit={editingJobPosting ? updateJobPosting : createJobPosting} className="form">
            <div className="form-group">
              <label>업체 선택</label>
              <select
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
                className="input"
              >
                <option value="">선택하세요</option>
                {companies.map(company => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>모집공고 제목</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="예: 백엔드 개발자"
                className="input"
              />
            </div>
            <div className="form-group">
              <label>모집공고 설명</label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="모집공고 상세 설명"
                className="input textarea"
                rows="4"
              />
            </div>
            <div className="form-group">
              <label>요구사항</label>
              <textarea
                value={jobRequirements}
                onChange={(e) => setJobRequirements(e.target.value)}
                placeholder="필수 요구사항"
                className="input textarea"
                rows="4"
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Briefcase size={18} />
              {editingJobPosting ? '모집공고 수정' : '모집공고 생성'}
            </button>
          </form>
        </div>
      </div>

      {jobPostings.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3>등록된 모집공고</h3>
          </div>
          <div className="job-list">
            {jobPostings.map(jp => {
              const company = companies.find(c => c.id === jp.company_id)
              return (
                <div key={jp.id} className="job-item">
                  <div className="job-item-header">
                    <div>
                      <div className="job-title">{jp.title}</div>
                      {company && (
                        <div className="job-company">{company.name}</div>
                      )}
                    </div>
                    <div className="job-actions">
                      <button
                        onClick={() => startEdit(jp)}
                        className="btn-icon btn-edit"
                        title="수정"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => deleteJobPosting(jp.id)}
                        className="btn-icon btn-delete"
                        title="삭제"
                        disabled={loading}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <div className="job-description">{jp.description}</div>
                  <div className="job-requirements">
                    <strong>요구사항:</strong> {jp.requirements}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default CompanyManagement
