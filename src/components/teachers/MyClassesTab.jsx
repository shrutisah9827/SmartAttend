import { EmptyState, Panel } from './TeacherWorkspaceUi'
import './teacherModules.css'

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function MyClassesTab({ workspace }) {
  const scheduledClasses = workspace.courses.flatMap((course) => String(course.schedule || '').split(/[;,\n]/).map((entry) => entry.trim()).filter(Boolean).map((schedule) => ({ ...course, schedule })))
  const sessions = workspace.attendanceSessions.filter((session) => session.status !== 'ended')

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">SCHEDULE</p><h1>My Classes</h1><p className="teacher-muted">Weekly class schedule and upcoming sessions.</p></div></div>
      <div className="teacher-day-grid">{weekdays.map((day) => {
        const dayClasses = scheduledClasses.filter((item) => item.schedule.toLowerCase().startsWith(day.slice(0, 3).toLowerCase()))
        return <Panel title={day} key={day}>{dayClasses.length ? <div className="teacher-class-list">{dayClasses.map((item, index) => <article className="teacher-class-item" key={`${item.id}-${index}`}><time>{item.schedule}</time><strong>{item.name}</strong><span>{item.program} · {item.section || 'Section —'}</span><small>{item.room || 'Room not assigned'} · {item.totalStudents || 0} students</small></article>)}</div> : <p className="teacher-empty-inline">No class entered for this day.</p>}</Panel>
      })}</div>
      <Panel title="Upcoming attendance sessions">{sessions.length ? <div className="teacher-list">{sessions.map((session) => <div className="teacher-list-row" key={session.id}><time>{session.date} · {session.startTime}</time><div><strong>{session.subject}</strong><span>{session.program} · {session.section} · {session.classroom}</span></div><small>{session.status}</small></div>)}</div> : <EmptyState title="No upcoming sessions">Create sessions in Attendance to display them here.</EmptyState>}</Panel>
    </div>
  )
}

export default MyClassesTab
