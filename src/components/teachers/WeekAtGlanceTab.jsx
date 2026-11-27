import { EmptyState, Panel } from './TeacherWorkspaceUi'
import './teacherModules.css'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
function WeekAtGlanceTab({ workspace }) {
  const events = [
    ...workspace.attendanceSessions.map((item) => ({ id: item.id, type: 'Class', date: item.date, time: item.startTime, title: item.subject, detail: `${item.program} · ${item.section}` })),
    ...workspace.assignments.filter((item) => item.deadline).map((item) => ({ id: item.id, type: 'Deadline', date: item.deadline.slice(0, 10), time: '', title: item.title, detail: item.subject })),
    ...workspace.nuggets.filter((item) => item.publishedAt).map((item) => ({ id: item.id, type: 'Resource', date: item.publishedAt.slice(0, 10), time: '', title: item.title, detail: item.subject })),
  ].filter((item) => item.date)

  const today = new Date()
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  const weekDates = days.map((_, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    return date.toISOString().slice(0, 10)
  })

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">SCHEDULE</p><h1>Week at a glance</h1><p className="teacher-muted">Your scheduled sessions and deadlines for this week.</p></div></div>
      {events.length ? <div className="teacher-week-grid">{days.map((day, index) => {
        const dayEvents = events.filter((event) => event.date === weekDates[index]).sort((a, b) => (a.time || '').localeCompare(b.time || ''))
        return <Panel title={<span>{day}<small className="teacher-week-date">{weekDates[index].slice(5)}</small></span>} key={day}>{dayEvents.length ? <div className="teacher-week-events">{dayEvents.map((event) => <article key={`${event.type}-${event.id}`} className={`teacher-week-event ${event.type.toLowerCase()}`}><small>{event.time || event.type}</small><strong>{event.title}</strong><span>{event.detail}</span></article>)}</div> : <p className="teacher-empty-inline">No events</p>}</Panel>
      })}</div> : <Panel><EmptyState title="Your week is clear">Create a class session or assignment deadline to see events here.</EmptyState></Panel>}
      {events.length ? <div className="teacher-week-legend"><span>Classes</span><span>Assignment deadlines</span><span>Published resources</span></div> : null}
    </div>
  )
}

export default WeekAtGlanceTab
