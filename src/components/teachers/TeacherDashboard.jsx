import { useState } from 'react'
import useTeacherWorkspace from './useTeacherWorkspace'
import OverviewTab from './OverviewTab'
import AssignmentsTab from './AssignmentsTab'
import CoursesTab from './CoursesTab'
import MarkbookTab from './MarkbookTab'
import NuggetsTab from './NuggetsTab'
import InterventionsTab from './InterventionsTab'
import AttendanceTab from './AttendanceTab'
import MyClassesTab from './MyClassesTab'
import WeekAtGlanceTab from './WeekAtGlanceTab'
import CourseOutlineTab from './CourseOutlineTab'
import AcademicToolboxTab from './AcademicToolboxTab'
import FacultyProfileTab from './FacultyProfileTab'
import './teacherDashboardLayout.css'

const tabs = [
  { id: 'overview', label: 'Overview', icon: 'O' },
  { id: 'assignments', label: 'Assignments', icon: 'A' },
  { id: 'courses', label: 'Courses', icon: 'C' },
  { id: 'markbook', label: 'Markbook', icon: 'M' },
  { id: 'nuggets', label: 'Nuggets', icon: 'N' },
  { id: 'interventions', label: 'Interventions', icon: 'I' },
  { id: 'attendance', label: 'Attendance', icon: 'T' },
  { id: 'classes', label: 'My Classes', icon: 'S' },
  { id: 'week', label: 'Week at a glance', icon: 'W' },
  { id: 'outline', label: 'Course Outline', icon: 'L' },
  { id: 'toolbox', label: 'Academic Toolbox', icon: '+' },
  { id: 'profile', label: 'Faculty Profile', icon: 'F' },
]

function TeacherDashboard({ teacher, onLogout, onProfileUpdate }) {
  const [activeTab, setActiveTab] = useState('overview')
  const { workspace, save, remove, syncError } = useTeacherWorkspace(teacher)
  const activeContent = {
    overview: <OverviewTab teacher={teacher} workspace={workspace} />,
    assignments: <AssignmentsTab teacher={teacher} workspace={workspace} save={save} remove={remove} />,
    courses: <CoursesTab teacher={teacher} workspace={workspace} save={save} remove={remove} />,
    markbook: <MarkbookTab workspace={workspace} save={save} remove={remove} />,
    nuggets: <NuggetsTab teacher={teacher} workspace={workspace} save={save} remove={remove} />,
    interventions: <InterventionsTab workspace={workspace} save={save} />,
    attendance: <AttendanceTab teacher={teacher} workspace={workspace} save={save} />,
    classes: <MyClassesTab workspace={workspace} />,
    week: <WeekAtGlanceTab workspace={workspace} />,
    outline: <CourseOutlineTab workspace={workspace} save={save} />,
    toolbox: <AcademicToolboxTab workspace={workspace} />,
    profile: <FacultyProfileTab teacher={teacher} onUpdate={onProfileUpdate} />,
  }[activeTab]

  return (
    <div className="teacher-dashboard-shell">
      <aside className="teacher-sidebar">
        <div className="teacher-brand"><span className="teacher-brand-mark">A</span><div><strong>Attendify</strong><small>Faculty workspace</small></div></div>
        <div className="teacher-sidebar-label">WORKSPACE</div>
        <nav className="teacher-sidebar-nav" aria-label="Teacher dashboard tabs">
          {tabs.map((tab) => <button type="button" className={activeTab === tab.id ? 'active' : ''} key={tab.id} onClick={() => setActiveTab(tab.id)}><span className="teacher-nav-icon">{tab.icon}</span><span>{tab.label}</span></button>)}
        </nav>
        <div className="teacher-sidebar-footer"><div className="teacher-sidebar-avatar">{teacher.profilePhoto ? <img src={teacher.profilePhoto} alt="" /> : (teacher.fullName || 'T').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><div className="teacher-sidebar-identity"><strong>{teacher.fullName || 'Teacher'}</strong><small>{teacher.designation || teacher.department || 'Faculty'}</small></div><button type="button" className="teacher-logout" onClick={onLogout}>Log out</button></div>
      </aside>
      <main className="teacher-dashboard-main">
        <header className="teacher-topbar"><div><span>Faculty</span><span aria-hidden="true">/</span><strong>{tabs.find((tab) => tab.id === activeTab)?.label}</strong></div><span className="teacher-topbar-year">{teacher.academicYear || 'Academic workspace'}</span></header>
        <div className="teacher-tab-container">{syncError ? <p className="teacher-sync-error" role="alert">{syncError}</p> : null}{activeContent}</div>
      </main>
    </div>
  )
}

export default TeacherDashboard
