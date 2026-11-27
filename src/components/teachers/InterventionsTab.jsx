import { useMemo, useState } from 'react'
import { EmptyState, FormField, Notice, Panel } from './TeacherWorkspaceUi'
import './teacherModules.css'

const scoreFields = ['assignment', 'quiz', 'internal', 'practical', 'midterm', 'final']

function InterventionsTab({ workspace, save }) {
  const [filter, setFilter] = useState('open')
  const [editing, setEditing] = useState(null)
  const [notes, setNotes] = useState('')
  const [additionalWork, setAdditionalWork] = useState('')
  const [notice, setNotice] = useState('')

  const calculatedRisks = useMemo(() => {
    const students = new Map()
    workspace.marks.forEach((mark) => {
      const key = mark.studentId || mark.rollNumber || mark.studentName
      if (!key) return
      const total = scoreFields.reduce((sum, field) => sum + (Number(mark[field]) || 0), 0)
      const percentage = Math.round(total / (Number(mark.maxTotal) || scoreFields.length * 100) * 100)
      const entry = students.get(key) || { studentName: mark.studentName, studentId: mark.studentId, rollNumber: mark.rollNumber, percentages: [], attendance: [], reasons: [] }
      entry.percentages.push(percentage)
      if (Number.isFinite(Number(mark.attendancePercent))) entry.attendance.push(Number(mark.attendancePercent))
      students.set(key, entry)
    })
    workspace.attendanceSessions.forEach((session) => {
      ;(session.studentAttendance || []).forEach((record) => {
        const key = record.studentId || record.rollNumber || record.studentName
        if (!key) return
        const entry = students.get(key) || { studentName: record.studentName, studentId: record.studentId, rollNumber: record.rollNumber, percentages: [], attendance: [], reasons: [] }
        entry.attendance.push(Number(record.attendancePercent))
        students.set(key, entry)
      })
    })
    return [...students.values()].map((student) => {
      const avgMarks = student.percentages.length ? Math.round(student.percentages.reduce((sum, value) => sum + value, 0) / student.percentages.length) : null
      const attendance = student.attendance.length ? Math.round(student.attendance.reduce((sum, value) => sum + value, 0) / student.attendance.length) : null
      const reasons = []
      if (attendance !== null && attendance < 75) reasons.push('Attendance below 75%')
      if (avgMarks !== null && avgMarks < 50) reasons.push('Average marks below 50%')
      const risk = reasons.length > 1 || (attendance !== null && attendance < 60) || (avgMarks !== null && avgMarks < 35) ? 'High' : reasons.length ? 'Medium' : 'Low'
      return { ...student, avgMarks, attendance, reasons, risk, id: student.studentId || student.rollNumber || student.studentName }
    })
  }, [workspace.marks, workspace.attendanceSessions])

  const persisted = workspace.interventions
  const showStudent = (student) => ({ ...student, ...persisted.find((record) => record.studentKey === student.id), studentKey: student.id, status: persisted.find((record) => record.studentKey === student.id)?.status || (student.risk === 'Low' ? 'resolved' : 'open') })
  const rows = [...calculatedRisks.map(showStudent), ...persisted.filter((record) => !calculatedRisks.some((student) => student.id === record.studentKey))]
    .filter((record) => filter === 'all' || (filter === 'open' ? record.status !== 'resolved' : record.status === 'resolved'))
    .sort((a, b) => ({ High: 0, Medium: 1, Low: 2 }[a.risk] ?? 3) - ({ High: 0, Medium: 1, Low: 2 }[b.risk] ?? 3))

  const editRecord = (record) => {
    setEditing(record)
    setNotes(record.notes || '')
    setAdditionalWork(record.additionalWork || '')
  }

  const saveIntervention = (event) => {
    event.preventDefault()
    save('interventions', { ...editing, notes, additionalWork, status: 'open', lastReviewedAt: new Date().toISOString() })
    setEditing(null)
    setNotice('Intervention saved.')
  }

  const resolve = (record) => {
    save('interventions', { ...record, studentKey: record.studentKey || record.id, status: 'resolved', resolvedAt: new Date().toISOString() })
    setNotice('Intervention marked resolved.')
  }

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">STUDENT SUPPORT</p><h1>Interventions</h1><p className="teacher-muted">Review support signals from recorded marks and student-level attendance.</p></div><select className="teacher-compact-select" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="open">Needs review</option><option value="resolved">Resolved</option><option value="all">All students</option></select></div>
      <Panel title="Academic support signals"><Notice>{notice}</Notice>{rows.length ? <div className="teacher-table-scroll"><table className="teacher-table"><thead><tr><th>Student</th><th>Attendance</th><th>Average marks</th><th>Risk</th><th>Reason</th><th>Action</th></tr></thead><tbody>{rows.map((record) => <tr key={record.studentKey || record.id}><td>{record.studentName || 'Student'}<small>{record.studentId || record.rollNumber || ''}</small></td><td>{record.attendance === null || record.attendance === undefined ? '—' : `${record.attendance}%`}</td><td>{record.avgMarks === null || record.avgMarks === undefined ? '—' : `${record.avgMarks}%`}</td><td><span className={`risk-label ${(record.risk || 'medium').toLowerCase()}`}>{record.risk || 'Review'}</span></td><td>{record.reasons?.join(' · ') || record.reason || 'No current threshold flagged'}</td><td><div className="teacher-row-actions"><button type="button" onClick={() => editRecord(record)}>Notes / work</button><button type="button" onClick={() => resolve(record)} disabled={record.status === 'resolved'}>Resolve</button><a href={`mailto:${record.email || ''}`} aria-label={`Email ${record.studentName || 'student'}`}>Contact</a></div></td></tr>)}</tbody></table></div> : <EmptyState title="No student risk records">Add student marks or student-level attendance records to calculate support risk. No students are preloaded.</EmptyState>}</Panel>
      {editing ? <div className="teacher-modal-backdrop" onClick={() => setEditing(null)}><section className="teacher-modal" onClick={(event) => event.stopPropagation()}><header><div><p className="teacher-eyebrow">STUDENT SUPPORT</p><h2>{editing.studentName || 'Student'}</h2></div><button type="button" onClick={() => setEditing(null)} aria-label="Close">×</button></header><form onSubmit={saveIntervention}><FormField label="Intervention notes" value={notes} onChange={setNotes} rows={4} /><FormField label="Additional work assigned" value={additionalWork} onChange={setAdditionalWork} rows={3} /><button className="teacher-button primary" type="submit">Save intervention</button></form></section></div> : null}
    </div>
  )
}

export default InterventionsTab
