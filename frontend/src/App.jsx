import React, { useState, useEffect } from 'react'
import RoleSelection from './components/RoleSelection'
import Dashboard from './components/Dashboard'
import ApplicantDashboard from './components/ApplicantDashboard'
import './App.css'

function App() {
  const [role, setRole] = useState(null)

  useEffect(() => {
    // 로컬 스토리지에서 역할 확인
    const savedRole = localStorage.getItem('userRole')
    if (savedRole) {
      setRole(savedRole)
    }
  }, [])

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole)
    localStorage.setItem('userRole', selectedRole)
  }

  const handleRoleChange = () => {
    setRole(null)
    localStorage.removeItem('userRole')
  }

  if (!role) {
    return <RoleSelection onSelectRole={handleRoleSelect} />
  }

  if (role === 'applicant') {
    return <ApplicantDashboard onRoleChange={handleRoleChange} />
  }

  return <Dashboard onRoleChange={handleRoleChange} />
}

export default App
