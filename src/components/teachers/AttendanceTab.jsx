import { useState } from 'react'
import QRCode from 'qrcode'
import { EmptyState, FormField, FormGrid, Notice, Panel } from './TeacherWorkspaceUi'
import { formatDate } from './teacherDateFormat'
import './teacherModules.css'

const today = new Date().toISOString().slice(0, 10)
const blankSession = { department: '', program: '', semester: '', section: '', subject: '', date: today, startTime: '', endTime: '', classroom: '' }

function AttendanceTab({ teacher, workspace, save }) {
  const [form, setForm] = useState({ ...blankSession, department: teacher.department || '' })
  const [selectedSession, setSelectedSession] = useState(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const sessions = workspace.attendanceSessions
  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }))

  const createSession = async (event) => {
    event.preventDefault()
    setError('')
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const token = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const payload = { sessionId: id, token, teacherEmail: teacher.email, ...form }

    try {
      const encoded = await QRCode.toDataURL(JSON.stringify(payload), { width: 280, margin: 2, color: { dark: '#17252a', light: '#ffffff' } })
      const status = form.date === today ? 'active' : 'scheduled'
      const session = save('attendanceSessions', { ...payload, status, qrDataUrl: encoded, attendancePercent: null, studentAttendance: [] })
      setSelectedSession(session)
      setQrDataUrl(encoded)
      setNotice('Session created and QR code generated.')
    } catch {
      setError('Could not generate the QR code. Please try again.')
    }
  }

  const closeSession = (session) => {
    save('attendanceSessions', { ...session, status: 'ended', endedAt: new Date().toISOString() })
    if (selectedSession?.id === session.id) setSelectedSession({ ...session, status: 'ended' })
  }

  const downloadQr = () => {
    if (!qrDataUrl || !selectedSession) return
    const link = document.createElement('a')
    link.href = qrDataUrl
    link.download = `attendance-${selectedSession.subject || 'session'}.png`
    link.click()
  }

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">ATTENDIFY</p><h1>Attendance</h1><p className="teacher-muted">Create a class session and generate a unique QR payload.</p></div></div>
      <div className="teacher-module-columns">
        <Panel title="Create attendance session">
          <form onSubmit={createSession}><FormGrid>
            <FormField label="Department" value={form.department} onChange={(value) => setField('department', value)} required />
            <FormField label="Program" value={form.program} onChange={(value) => setField('program', value)} required />
            <FormField label="Semester" value={form.semester} onChange={(value) => setField('semester', value)} required />
            <FormField label="Section" value={form.section} onChange={(value) => setField('section', value)} required />
            <FormField label="Subject" value={form.subject} onChange={(value) => setField('subject', value)} required />
            <FormField label="Date" type="date" value={form.date} onChange={(value) => setField('date', value)} required />
            <FormField label="Start time" type="time" value={form.startTime} onChange={(value) => setField('startTime', value)} required />
            <FormField label="End time" type="time" value={form.endTime} onChange={(value) => setField('endTime', value)} required />
            <FormField label="Classroom" value={form.classroom} onChange={(value) => setField('classroom', value)} required />
          </FormGrid><Notice tone="error">{error}</Notice><Notice>{notice}</Notice><button className="teacher-button primary" type="submit">Create session &amp; QR</button></form>
        </Panel>
        <Panel title="QR session">
          {selectedSession && qrDataUrl ? <div className="teacher-qr-session"><img src={qrDataUrl} alt="QR code for the attendance session" /><strong>{selectedSession.subject}</strong><span>{selectedSession.program} · Semester {selectedSession.semester} · {selectedSession.section}</span><span>{formatDate(selectedSession.date)} · {selectedSession.startTime}–{selectedSession.endTime}</span><span className={`teacher-status ${selectedSession.status}`}>{selectedSession.status}</span><div className="teacher-form-actions"><button type="button" className="teacher-button" onClick={downloadQr}>Download QR</button>{selectedSession.status === 'active' ? <button type="button" className="teacher-button danger" onClick={() => closeSession(selectedSession)}>End session</button> : null}</div><p className="teacher-form-help">This QR contains a unique session identifier. Student identity, group, duplicate-scan, and live-session validation require the attendance API.</p></div> : <EmptyState title="No QR generated">Create a session to generate its unique QR code.</EmptyState>}
        </Panel>
      </div>
      <Panel title="Attendance sessions">
        {sessions.length ? <div className="teacher-table-scroll"><table className="teacher-table"><thead><tr><th>Subject</th><th>Academic group</th><th>Date / time</th><th>Room</th><th>Attendance</th><th>Status</th><th>Action</th></tr></thead><tbody>{sessions.map((session) => <tr key={session.id}><td>{session.subject}</td><td>{session.department}<small>{session.program} · Sem {session.semester} · {session.section}</small></td><td>{formatDate(session.date)}<small>{session.startTime}–{session.endTime}</small></td><td>{session.classroom}</td><td>{session.attendancePercent === null ? 'Not recorded' : `${session.attendancePercent}%`}</td><td><span className={`teacher-status ${session.status}`}>{session.status}</span></td><td><div className="teacher-row-actions"><button type="button" onClick={() => { setSelectedSession(session); setQrDataUrl(session.qrDataUrl || '') }}>View QR</button>{session.status === 'active' ? <button type="button" onClick={() => closeSession(session)}>End</button> : null}</div></td></tr>)}</tbody></table></div> : <EmptyState title="No sessions created">Attendance records and statistics will appear after you create class sessions.</EmptyState>}
      </Panel>
    </div>
  )
}

export default AttendanceTab
