import { useMemo } from 'react'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, ArcElement, Tooltip, Legend } from 'chart.js'
import { EmptyState, Panel } from './TeacherWorkspaceUi'
import './teacherModules.css'

ChartJS.register(BarElement, CategoryScale, LinearScale, ArcElement, Tooltip, Legend)

const dateKey = (date) => new Date(date).toISOString().slice(0, 10)

function OverviewTab({ teacher, workspace }) {
  const sessions = workspace.attendanceSessions
  const assignments = workspace.assignments
  const today = dateKey(new Date())
  const todaySessions = sessions.filter((session) => session.date === today)
  const activeSessions = sessions.filter((session) => session.status === 'active')
  const attendanceValues = sessions.filter((session) => session.attendancePercent !== null && session.attendancePercent !== '' && Number.isFinite(Number(session.attendancePercent)))
  const averageAttendance = attendanceValues.length
    ? Math.round(attendanceValues.reduce((total, session) => total + Number(session.attendancePercent), 0) / attendanceValues.length)
    : null
  const pendingAssignments = assignments.filter((assignment) => assignment.status === 'published' && assignment.deadline && new Date(assignment.deadline) >= new Date())
  const attentionStudents = workspace.interventions.filter((record) => record.status !== 'resolved')
  const recentActivity = workspace.activities.slice(0, 5)
  const courses = workspace.courses
  const recordedStudentIds = new Set(workspace.marks.map((mark) => mark.studentId || mark.rollNumber).filter(Boolean))
  const studentsCount = recordedStudentIds.size || courses.reduce((total, course) => total + Number(course.totalStudents || 0), 0)
  const recentSessions = [...sessions].sort((a, b) => `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`)).slice(0, 4)
  const upcomingSessions = sessions.filter((session) => session.status === 'scheduled' && session.date >= today).slice(0, 4)

  const weeklyData = useMemo(() => {
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const values = Array(7).fill(null).map(() => ({ total: 0, count: 0 }))
    sessions.forEach((session) => {
      if (!session.date || session.attendancePercent === null || !Number.isFinite(Number(session.attendancePercent))) return
      const dayIndex = (new Date(`${session.date}T12:00:00`).getDay() + 6) % 7
      values[dayIndex].total += Number(session.attendancePercent)
      values[dayIndex].count += 1
    })
    return { labels, values: values.map((item) => item.count ? Math.round(item.total / item.count) : null) }
  }, [sessions])

  const subjectData = useMemo(() => {
    const bySubject = sessions.reduce((map, session) => {
      if (!session.subject || session.attendancePercent === null || !Number.isFinite(Number(session.attendancePercent))) return map
      const entry = map.get(session.subject) || { total: 0, count: 0 }
      entry.total += Number(session.attendancePercent)
      entry.count += 1
      map.set(session.subject, entry)
      return map
    }, new Map())
    return [...bySubject].map(([subject, entry]) => ({ subject, value: Math.round(entry.total / entry.count) }))
  }, [sessions])

  const academicYear = teacher.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`
  const subjectList = String(teacher.subjects || '').split(/[,;\n]/).map((subject) => subject.trim()).filter(Boolean)

  return (
    <div className="teacher-tab-content">
      <div className="teacher-welcome-row">
        <div>
          <p className="teacher-eyebrow">{academicYear} · {teacher.department || 'Faculty'}</p>
          <h1>Good day, {teacher.fullName || 'Teacher'}</h1>
          <p className="teacher-muted">{teacher.designation || 'Faculty'}{teacher.employeeId ? ` · ${teacher.employeeId}` : ''}</p>
        </div>
        <div className="teacher-profile-chip">
          {teacher.profilePhoto ? <img src={teacher.profilePhoto} alt="" /> : <span>{(teacher.fullName || 'T').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span>}
        </div>
      </div>

      <div className="teacher-stat-grid">
        {[
          ['Today’s classes', todaySessions.length],
          ['Students', studentsCount || '—'],
          ['Average attendance', averageAttendance === null ? '—' : `${averageAttendance}%`],
          ['Active sessions', activeSessions.length],
        ].map(([label, value], index) => (
          <article className={`teacher-stat-card tone-${index}`} key={label}><span>{label}</span><strong>{value}</strong><small>{index === 1 && !studentsCount ? 'Add courses to see enrollment' : index === 2 && averageAttendance === null ? 'No attendance recorded yet' : 'Based on your records'}</small></article>
        ))}
      </div>

      <div className="teacher-overview-grid">
        <Panel title="Weekly attendance">
          {sessions.length ? <div className="teacher-chart-wrap"><Bar data={{ labels: weeklyData.labels, datasets: [{ label: 'Attendance %', data: weeklyData.values, backgroundColor: '#4caa8a', borderRadius: 5, maxBarThickness: 34 }] }} options={{ responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100, ticks: { callback: (value) => `${value}%` }, grid: { color: '#edf0f2' } }, x: { grid: { display: false } } }, plugins: { legend: { display: false } } }} /></div> : <EmptyState title="No attendance data yet">Create an attendance session to populate your weekly chart.</EmptyState>}
        </Panel>
        <Panel title="Subject attendance">
          {subjectData.length ? <div className="teacher-subject-chart"><Doughnut data={{ labels: subjectData.map((item) => item.subject), datasets: [{ data: subjectData.map((item) => item.value), backgroundColor: ['#438f80', '#e8874c', '#e3b84e', '#6678b8', '#b66b78'], borderWidth: 0 }] }} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} /></div> : <EmptyState title="No subject records yet">Subject averages appear after attendance is recorded.</EmptyState>}
        </Panel>
        <Panel title="Today’s timetable">
          {todaySessions.length ? <div className="teacher-list">{todaySessions.map((session) => <div className="teacher-list-row" key={session.id}><time>{session.startTime || 'Time TBD'}</time><div><strong>{session.subject}</strong><span>{session.program || session.department} · {session.section || 'Section TBD'}</span></div><small>{session.classroom || 'Room TBD'}</small></div>)}</div> : <EmptyState title="No classes scheduled today">Your created sessions will appear here.</EmptyState>}
        </Panel>
        <Panel title="Recent attendance sessions">
          {recentSessions.length ? <div className="teacher-list">{recentSessions.map((session) => <div className="teacher-list-row" key={session.id}><time>{session.date}</time><div><strong>{session.subject}</strong><span>{session.program} · {session.section}</span></div><small>{session.status}</small></div>)}</div> : <EmptyState title="No recent sessions">Your recent attendance sessions will appear here.</EmptyState>}
        </Panel>
        <Panel title="Upcoming classes">
          {upcomingSessions.length ? <div className="teacher-list">{upcomingSessions.map((session) => <div className="teacher-list-row" key={session.id}><time>{session.date} · {session.startTime}</time><div><strong>{session.subject}</strong><span>{session.program} · {session.section}</span></div><small>{session.classroom}</small></div>)}</div> : <EmptyState title="No upcoming classes">Schedule a future attendance session to see it here.</EmptyState>}
        </Panel>
        <Panel title="Recent activity">
          {recentActivity.length ? <div className="teacher-activity-list">{recentActivity.map((item) => <div className="teacher-activity-row" key={item.id}><span className="teacher-activity-dot" /><div><strong>{item.label}</strong><small>{new Date(item.createdAt).toLocaleString()}</small></div></div>)}</div> : <EmptyState title="No activity yet">Your workspace updates will be listed here.</EmptyState>}
        </Panel>
        <Panel title="Assigned subjects">
          {subjectList.length ? <div className="teacher-tag-list">{subjectList.map((subject) => <span key={subject}>{subject}</span>)}</div> : <EmptyState title="No subjects on profile">Add teaching subjects in Faculty Profile.</EmptyState>}
        </Panel>
        <Panel title="Needs attention">
          {attentionStudents.length ? <div className="teacher-list">{attentionStudents.slice(0, 4).map((student) => <div className="teacher-list-row" key={student.id}><span className={`risk-label ${student.risk?.toLowerCase() || 'medium'}`}>{student.risk || 'Review'}</span><div><strong>{student.studentName}</strong><span>{student.reason || 'Academic support'}</span></div></div>)}</div> : <EmptyState title="No active interventions">Students you flag for support will appear here.</EmptyState>}
        </Panel>
        <Panel title="Assignments & notices">
          <div className="teacher-mini-metrics"><div><strong>{pendingAssignments.length}</strong><span>Upcoming deadlines</span></div><div><strong>{workspace.nuggets.length}</strong><span>Learning resources</span></div></div>
          {workspace.nuggets.length === 0 ? <p className="teacher-muted teacher-inline-note">No announcements or learning resources posted.</p> : null}
        </Panel>
        <Panel title="Notifications">
          {pendingAssignments.length || activeSessions.length ? <div className="teacher-activity-list">{[...pendingAssignments.slice(0, 3).map((assignment) => ({ id: assignment.id, label: `${assignment.title} deadline: ${new Date(assignment.deadline).toLocaleString()}` })), ...activeSessions.slice(0, 2).map((session) => ({ id: session.id, label: `Attendance session active: ${session.subject}` }))].map((notice) => <div className="teacher-activity-row" key={notice.id}><span className="teacher-activity-dot" /><strong>{notice.label}</strong></div>)}</div> : <EmptyState title="All caught up">Published deadlines and active sessions will be shown here.</EmptyState>}
        </Panel>
        <Panel title="Assigned courses">
          {courses.length ? <div className="teacher-tag-list">{courses.map((course) => <span key={course.id}>{course.name}</span>)}</div> : <EmptyState title="No courses added">Add your assigned courses in My Courses.</EmptyState>}
        </Panel>
      </div>
    </div>
  )
}

export default OverviewTab
