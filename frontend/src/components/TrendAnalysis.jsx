import React, { useState, useEffect } from 'react'
import { TrendingUp, Building2, Users, BarChart3, PieChart, Clock } from 'lucide-react'
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import api from '../api/client'
import './TrendAnalysis.css'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function TrendAnalysis() {
  const [companies, setCompanies] = useState([])
  const [selectedCompany, setSelectedCompany] = useState('')
  const [days, setDays] = useState(30)
  const [trendData, setTrendData] = useState(null)
  const [companyData, setCompanyData] = useState(null)
  const [demographics, setDemographics] = useState(null)
  const [experience, setExperience] = useState(null)
  const [education, setEducation] = useState(null)
  const [skills, setSkills] = useState(null)
  const [timeAnalysis, setTimeAnalysis] = useState(null)
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadCompanies()
    loadTrends()
    loadCompanyTrends()
    loadAllStatistics()
  }, [])

  useEffect(() => {
    loadAllStatistics()
  }, [selectedCompany, days])

  const loadCompanies = async () => {
    try {
      const response = await api.get('/companies')
      setCompanies(response.data)
    } catch (error) {
      console.error('업체 목록 로드 실패:', error)
    }
  }

  const loadTrends = async () => {
    setLoading(true)
    try {
      let url = `/trends?days=${days}`
      if (selectedCompany) {
        url += `&company_id=${selectedCompany}`
      }
      const response = await api.get(url)
      setTrendData(response.data)
    } catch (error) {
      console.error('추세 조회 실패:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCompanyTrends = async () => {
    try {
      const response = await api.get(`/trends/by-company?days=${days}`)
      setCompanyData(response.data)
    } catch (error) {
      console.error('업체별 추세 조회 실패:', error)
    }
  }

  const loadAllStatistics = async () => {
    const params = { days }
    if (selectedCompany) params.company_id = selectedCompany
    
    try {
      const [demoRes, expRes, eduRes, skillRes, timeRes, summaryRes] = await Promise.all([
        api.get('/statistics/demographics', { params }),
        api.get('/statistics/experience', { params }),
        api.get('/statistics/education', { params }),
        api.get('/statistics/skills', { params }),
        api.get('/statistics/time-analysis', { params }),
        api.get('/statistics/summary', { params })
      ])
      
      setDemographics(demoRes.data)
      setExperience(expRes.data)
      setEducation(eduRes.data)
      setSkills(skillRes.data)
      setTimeAnalysis(timeRes.data)
      setSummary(summaryRes.data)
    } catch (error) {
      console.error('통계 로드 실패:', error)
    }
  }

  const trendChartData = trendData ? {
    labels: trendData.trends.map(t => t.date),
    datasets: [{
      label: '지원자 수',
      data: trendData.trends.map(t => t.count),
      borderColor: 'rgb(0, 122, 255)',
      backgroundColor: 'rgba(0, 122, 255, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointBackgroundColor: 'rgb(0, 122, 255)',
      pointBorderColor: '#fff',
      pointBorderWidth: 2
    }]
  } : null

  const companyChartData = companyData ? {
    labels: companyData.trends.map(t => t.company),
    datasets: [{
      label: '지원자 수',
      data: companyData.trends.map(t => t.count),
      backgroundColor: [
        'rgba(0, 122, 255, 0.8)',
        'rgba(52, 199, 89, 0.8)',
        'rgba(255, 149, 0, 0.8)',
        'rgba(255, 59, 48, 0.8)',
        'rgba(175, 82, 222, 0.8)',
      ],
      borderRadius: 8,
      borderSkipped: false
    }]
  } : null

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: {
          size: 14,
          weight: '600'
        },
        bodyFont: {
          size: 13
        },
        cornerRadius: 8
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        },
        ticks: {
          font: {
            size: 12
          }
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            size: 12
          }
        }
      }
    }
  }

  return (
    <div className="trend-analysis">
      <div className="section-header">
        <TrendingUp size={24} />
        <h2>지원자 추세 분석</h2>
      </div>

      <div className="trend-controls">
        <div className="control-group">
          <label>업체 선택</label>
          <select
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
            className="input"
          >
            <option value="">전체</option>
            {companies.map(company => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
        </div>
        <div className="control-group">
          <label>기간 (일)</label>
          <input
            type="number"
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value) || 30)}
            min="1"
            className="input"
          />
        </div>
      </div>

      {summary && (
        <div className="statistics-summary">
          <div className="summary-card">
            <div className="summary-item">
              <div className="summary-label">총 지원자</div>
              <div className="summary-value">{summary.total_applicants}명</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">평균 적합도</div>
              <div className="summary-value">{summary.average_match_score}점</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">평균 경력</div>
              <div className="summary-value">{summary.average_experience_years}년</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">최고 적합도</div>
              <div className="summary-value">{summary.max_match_score}점</div>
            </div>
          </div>
        </div>
      )}

      <div className="charts-grid">
        <div className="card chart-card">
          <div className="card-header">
            <h3>일별 지원자 추세</h3>
          </div>
          <div className="chart-container">
            {loading ? (
              <div className="loading">로딩 중...</div>
            ) : trendChartData ? (
              <Line data={trendChartData} options={chartOptions} />
            ) : (
              <div className="empty-state">데이터가 없습니다.</div>
            )}
          </div>
        </div>

        <div className="card chart-card">
          <div className="card-header">
            <h3>업체별 지원자 수</h3>
          </div>
          <div className="chart-container">
            {companyChartData ? (
              <Bar data={companyChartData} options={chartOptions} />
            ) : (
              <div className="empty-state">데이터가 없습니다.</div>
            )}
          </div>
        </div>

        {demographics && (
          <>
            <div className="card chart-card">
              <div className="card-header">
                <Users size={20} />
                <h3>성별 분포</h3>
              </div>
              <div className="chart-container">
                <Doughnut
                  data={{
                    labels: Object.keys(demographics.gender_distribution),
                    datasets: [{
                      data: Object.values(demographics.gender_distribution),
                      backgroundColor: [
                        'rgba(0, 122, 255, 0.8)',
                        'rgba(255, 59, 48, 0.8)',
                        'rgba(142, 142, 147, 0.8)',
                        'rgba(174, 174, 178, 0.8)'
                      ]
                    }]
                  }}
                  options={chartOptions}
                />
              </div>
            </div>

            <div className="card chart-card">
              <div className="card-header">
                <BarChart3 size={20} />
                <h3>나이대 분포</h3>
              </div>
              <div className="chart-container">
                <Bar
                  data={{
                    labels: Object.keys(demographics.age_distribution),
                    datasets: [{
                      label: '지원자 수',
                      data: Object.values(demographics.age_distribution),
                      backgroundColor: 'rgba(52, 199, 89, 0.8)'
                    }]
                  }}
                  options={chartOptions}
                />
              </div>
            </div>
          </>
        )}

        {experience && (
          <div className="card chart-card">
            <div className="card-header">
              <TrendingUp size={20} />
              <h3>경력 분포</h3>
            </div>
            <div className="chart-container">
              <Bar
                data={{
                  labels: Object.keys(experience.experience_distribution),
                  datasets: [{
                    label: '지원자 수',
                    data: Object.values(experience.experience_distribution),
                    backgroundColor: 'rgba(255, 149, 0, 0.8)'
                  }]
                }}
                options={chartOptions}
              />
            </div>
            <div className="chart-footer">
              <span>평균: {experience.average_experience}년</span>
              <span>최대: {experience.max_experience}년</span>
            </div>
          </div>
        )}

        {education && (
          <div className="card chart-card">
            <div className="card-header">
              <PieChart size={20} />
              <h3>학력 분포</h3>
            </div>
            <div className="chart-container">
              <Pie
                data={{
                  labels: Object.keys(education.education_distribution),
                  datasets: [{
                    data: Object.values(education.education_distribution),
                    backgroundColor: [
                      'rgba(0, 122, 255, 0.8)',
                      'rgba(52, 199, 89, 0.8)',
                      'rgba(255, 149, 0, 0.8)',
                      'rgba(175, 82, 222, 0.8)',
                      'rgba(255, 59, 48, 0.8)',
                      'rgba(142, 142, 147, 0.8)',
                      'rgba(174, 174, 178, 0.8)'
                    ]
                  }]
                }}
                options={chartOptions}
              />
            </div>
          </div>
        )}

        {skills && skills.top_skills.length > 0 && (
          <div className="card chart-card">
            <div className="card-header">
              <h3>주요 스킬 Top {skills.top_skills.length}</h3>
            </div>
            <div className="chart-container">
              <Bar
                data={{
                  labels: skills.top_skills.map(s => s.skill),
                  datasets: [{
                    label: '보유 인원',
                    data: skills.top_skills.map(s => s.count),
                    backgroundColor: 'rgba(175, 82, 222, 0.8)'
                  }]
                }}
                options={{
                  ...chartOptions,
                  indexAxis: 'y'
                }}
              />
            </div>
          </div>
        )}

        {timeAnalysis && (
          <>
            <div className="card chart-card">
              <div className="card-header">
                <Clock size={20} />
                <h3>지원 시간대 분석</h3>
              </div>
              <div className="chart-container">
                <Bar
                  data={{
                    labels: Object.keys(timeAnalysis.hourly_distribution).map(h => `${h}시`),
                    datasets: [{
                      label: '지원자 수',
                      data: Object.values(timeAnalysis.hourly_distribution),
                      backgroundColor: 'rgba(0, 122, 255, 0.8)'
                    }]
                  }}
                  options={chartOptions}
                />
              </div>
            </div>

            <div className="card chart-card">
              <div className="card-header">
                <Clock size={20} />
                <h3>요일별 지원 분석</h3>
              </div>
              <div className="chart-container">
                <Bar
                  data={{
                    labels: Object.keys(timeAnalysis.weekday_distribution),
                    datasets: [{
                      label: '지원자 수',
                      data: Object.values(timeAnalysis.weekday_distribution),
                      backgroundColor: 'rgba(52, 199, 89, 0.8)'
                    }]
                  }}
                  options={chartOptions}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default TrendAnalysis
