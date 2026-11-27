import { useState } from 'react'
import QRCode from 'qrcode'
import { Panel, Notice } from './TeacherWorkspaceUi'
import './teacherModules.css'

function AcademicToolboxTab({ workspace }) {
  const [present, setPresent] = useState('')
  const [totalClasses, setTotalClasses] = useState('')
  const [score, setScore] = useState('')
  const [maximum, setMaximum] = useState('')
  const [qrText, setQrText] = useState('')
  const [qrImage, setQrImage] = useState('')
  const [error, setError] = useState('')
  const [reportNotice, setReportNotice] = useState('')
  const attendancePercent = Number(totalClasses) ? Math.round(Number(present) / Number(totalClasses) * 100) : null
  const gradePercent = Number(maximum) ? Math.round(Number(score) / Number(maximum) * 100) : null

  const generateQr = async (event) => {
    event.preventDefault()
    setError('')
    try {
      setQrImage(await QRCode.toDataURL(qrText, { width: 240, margin: 2 }))
    } catch {
      setError('Could not generate a QR code from this content.')
    }
  }

  const exportReport = () => {
    const rows = [['type', 'title', 'date', 'status'],
      ...workspace.assignments.map((item) => ['assignment', item.title, item.deadline || '', item.status]),
      ...workspace.attendanceSessions.map((item) => ['attendance', item.subject, item.date || '', item.status]),
      ...workspace.courses.map((item) => ['course', item.name, item.academicYear || '', 'assigned']),
    ]
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'teacher-workspace-report.csv'
    anchor.click()
    URL.revokeObjectURL(url)
    setReportNotice('Workspace report exported.')
  }

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">UTILITIES</p><h1>Academic Toolbox</h1><p className="teacher-muted">Quick calculations and report tools.</p></div></div>
      <div className="teacher-tool-grid">
        <Panel title="Attendance calculator"><div className="teacher-tool-inputs"><label className="teacher-form-field"><span>Classes attended</span><input type="number" min="0" value={present} onChange={(event) => setPresent(event.target.value)} /></label><label className="teacher-form-field"><span>Total classes</span><input type="number" min="0" value={totalClasses} onChange={(event) => setTotalClasses(event.target.value)} /></label></div><div className="teacher-tool-result">{attendancePercent === null ? 'Enter class totals' : `${attendancePercent}% attendance`}</div></Panel>
        <Panel title="Grade calculator"><div className="teacher-tool-inputs"><label className="teacher-form-field"><span>Marks obtained</span><input type="number" min="0" value={score} onChange={(event) => setScore(event.target.value)} /></label><label className="teacher-form-field"><span>Maximum marks</span><input type="number" min="0" value={maximum} onChange={(event) => setMaximum(event.target.value)} /></label></div><div className="teacher-tool-result">{gradePercent === null ? 'Enter marks to calculate' : `${gradePercent}% · ${gradePercent >= 90 ? 'A+' : gradePercent >= 80 ? 'A' : gradePercent >= 70 ? 'B+' : gradePercent >= 60 ? 'B' : gradePercent >= 50 ? 'C' : 'F'}`}</div></Panel>
        <Panel title="Student performance snapshot"><div className="teacher-tool-result">{workspace.marks.length ? `${workspace.marks.length} mark records · ${new Set(workspace.marks.map((item) => item.studentId).filter(Boolean)).size} students` : 'No mark records available'}</div><p className="teacher-muted">Performance summaries use records entered in Markbook.</p></Panel>
        <Panel title="Export workspace report"><p className="teacher-muted">Download your saved course, assignment, and session records as CSV.</p><button className="teacher-button primary" type="button" onClick={exportReport}>Generate CSV report</button><Notice>{reportNotice}</Notice></Panel>
        <Panel title="QR generator"><form onSubmit={generateQr}><label className="teacher-form-field"><span>Text or URL</span><textarea rows="3" value={qrText} onChange={(event) => setQrText(event.target.value)} required /></label><button className="teacher-button primary" type="submit">Generate QR</button></form>{error ? <p className="teacher-error" role="alert">{error}</p> : null}{qrImage ? <img className="teacher-tool-qr" src={qrImage} alt="Generated QR code" /> : null}</Panel>
        <Panel title="Workspace totals"><div className="teacher-tool-counts">{[['Courses', workspace.courses.length], ['Assignments', workspace.assignments.length], ['Sessions', workspace.attendanceSessions.length], ['Nuggets', workspace.nuggets.length]].map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div></Panel>
      </div>
    </div>
  )
}

export default AcademicToolboxTab
