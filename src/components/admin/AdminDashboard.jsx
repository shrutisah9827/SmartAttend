import { useMemo, useState } from 'react';
import './adminDashboard.css';
import OverviewTab from './OverviewTab';
import StudentManagementTab from './StudentManagementTab';
import FacultyStaffTab from './FacultyStaffTab';
import DepartmentsProgramsTab from './DepartmentsProgramsTab';
import CoursesCurriculumTab from './CoursesCurriculumTab';
import TimetableSchedulingTab from './TimetableSchedulingTab';
import AttendanceTab from './AttendanceTab';
import ExaminationsResultsTab from './ExaminationsResultsTab';
import AdmissionsEnrollmentTab from './AdmissionsEnrollmentTab';
import FeesFinanceTab from './FeesFinanceTab';
import LibraryResourcesTab from './LibraryResourcesTab';
import HostelTransportTab from './HostelTransportTab';
import CommunicationsTab from './CommunicationsTab';
import ReportsAnalyticsTab from './ReportsAnalyticsTab';
import UserPermissionsTab from './UserPermissionsTab';
import AcademicYearSessionsTab from './AcademicYearSessionsTab';
import SettingsTab from './SettingsTab';
import AuditLogsTab from './AuditLogsTab';

const tabs = [
  { id: 'overview', label: 'Overview', component: OverviewTab },
  { id: 'students', label: 'Student Management', component: StudentManagementTab },
  { id: 'faculty', label: 'Faculty & Staff', component: FacultyStaffTab },
  { id: 'departments', label: 'Departments & Programs', component: DepartmentsProgramsTab },
  { id: 'courses', label: 'Courses & Curriculum', component: CoursesCurriculumTab },
  { id: 'timetable', label: 'Timetable & Scheduling', component: TimetableSchedulingTab },
  { id: 'attendance', label: 'Attendance', component: AttendanceTab },
  { id: 'examinations', label: 'Examinations & Results', component: ExaminationsResultsTab },
  { id: 'admissions', label: 'Admissions & Enrollment', component: AdmissionsEnrollmentTab },
  { id: 'fees', label: 'Fees & Finance', component: FeesFinanceTab },
  { id: 'library', label: 'Library & Resources', component: LibraryResourcesTab },
  { id: 'hostel', label: 'Hostel & Transport', component: HostelTransportTab },
  { id: 'communications', label: 'Communications', component: CommunicationsTab },
  { id: 'reports', label: 'Reports & Analytics', component: ReportsAnalyticsTab },
  { id: 'users', label: 'User Management & Permissions', component: UserPermissionsTab },
  { id: 'sessions', label: 'Academic Year & Sessions', component: AcademicYearSessionsTab },
  { id: 'settings', label: 'Settings', component: SettingsTab },
  { id: 'audit', label: 'Audit Logs', component: AuditLogsTab },
];

function AdminDashboard({ admin, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');
  const profileName = useMemo(
    () => admin?.fullName || admin?.name || admin?.email || 'Administrator',
    [admin],
  );

  const currentTab = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];
  const ActiveComponent = currentTab.component;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand-block">
          <div className="admin-brand-mark">A</div>
          <div>
            <p className="admin-brand-label">ADMIN PANEL</p>
            <h2>Operational Admin</h2>
          </div>
        </div>

        <nav className="admin-side-nav" aria-label="Admin sections">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`admin-nav-item ${activeTab === tab.id ? 'active' : ''}`}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="admin-main-panel">
        <header className="admin-topbar">
          <div>
            <p className="admin-page-kicker">Admin / {currentTab.label}</p>
            <h1>{currentTab.label}</h1>
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-user-card">
              <span className="admin-avatar">{profileName.charAt(0).toUpperCase()}</span>
              <div>
                <strong>{profileName}</strong>
                <small>System Administrator</small>
              </div>
            </div>
            <button type="button" className="admin-logout-button" onClick={onLogout}>
              Logout
            </button>
          </div>
        </header>

        <div className="admin-content-wrapper">
          <ActiveComponent />
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
