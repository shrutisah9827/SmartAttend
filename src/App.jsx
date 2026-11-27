import { useState } from 'react'
import Login from './components/Login'
import StudentDashboard from './components/StudentDashboard'
import TeacherDashboard from './components/teachers/TeacherDashboard'
import AdminDashboard from './components/admin/AdminDashboard'
import ManagementApprovalPanel from './components/management/ManagementApprovalPanel'
import { clearAdminToken } from './components/admin/adminApi'
import { clearSuperAdminToken } from './components/management/managementApi'
import { updateTeacherAccount } from './components/teachers/teacherStore'
import { clearTeacherToken } from './components/teachers/teacherApi'
import './App.css'

const getRememberedStudent = () => {
  try {
    const raw = localStorage.getItem('attendify_last_student')
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && parsed.email ? parsed : null
  } catch {
    return null
  }
}

function App() {
  const [studentDashboardOpen, setStudentDashboardOpen] = useState(() => !!getRememberedStudent())
  const [studentProfile, setStudentProfile] = useState(() => getRememberedStudent())
  const [teacherProfile, setTeacherProfile] = useState(null)
  const [adminProfile, setAdminProfile] = useState(null)
  const [managementProfile, setManagementProfile] = useState(null)

  const handleStudentAuthenticated = (profile) => {
    const safeProfile = profile && profile.email ? profile : null

    if (safeProfile) {
      localStorage.setItem('attendify_last_student', JSON.stringify(safeProfile))
    }

    setStudentProfile(safeProfile)
    setTeacherProfile(null)
    setAdminProfile(null)
    setManagementProfile(null)
    setStudentDashboardOpen(Boolean(safeProfile))
  }

  const handleStudentBack = () => {
    setStudentDashboardOpen(false)
    setStudentProfile(null)
    localStorage.removeItem('attendify_last_student')
  }

  const handleTeacherAuthenticated = (profile) => {
    setTeacherProfile(profile)
    setAdminProfile(null)
    setManagementProfile(null)
  }

  const handleTeacherProfileUpdate = async (profile) => {
    try {
      setTeacherProfile(await updateTeacherAccount(teacherProfile.email, profile))
    } catch (error) {
      window.alert(error.message || 'Unable to update your profile.')
    }
  }

  const handleTeacherLogout = () => {
    clearTeacherToken()
    setTeacherProfile(null)
  }

  const handleAdminAuthenticated = (profile) => {
    setAdminProfile(profile)
    setTeacherProfile(null)
    setManagementProfile(null)
    setStudentProfile(null)
    setStudentDashboardOpen(false)
  }

  const handleManagementAuthenticated = (profile) => {
    setManagementProfile(profile)
    setAdminProfile(null)
    setTeacherProfile(null)
    setStudentProfile(null)
    setStudentDashboardOpen(false)
  }

  const handleAdminLogout = () => {
    clearAdminToken()
    setAdminProfile(null)
  }

  const handleManagementLogout = () => {
    clearSuperAdminToken()
    setManagementProfile(null)
  }

  return managementProfile ? (
    <ManagementApprovalPanel management={managementProfile} onLogout={handleManagementLogout} />
  ) : adminProfile ? (
    <AdminDashboard admin={adminProfile} onLogout={handleAdminLogout} />
  ) : teacherProfile ? (
    <TeacherDashboard teacher={teacherProfile} onLogout={handleTeacherLogout} onProfileUpdate={handleTeacherProfileUpdate} />
  ) : studentDashboardOpen ? (
    <StudentDashboard student={studentProfile} onBack={handleStudentBack} />
  ) : (
    <Login
      onStudentAuthenticated={handleStudentAuthenticated}
      onTeacherAuthenticated={handleTeacherAuthenticated}
      onAdminAuthenticated={handleAdminAuthenticated}
      onManagementAuthenticated={handleManagementAuthenticated}
    />
  )
}

export default App
