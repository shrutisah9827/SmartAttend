import { useState } from 'react'
import { EmptyState, FormField, FormGrid, Notice, Panel } from './TeacherWorkspaceUi'
import { formatDate } from './teacherDateFormat'
import './teacherModules.css'

const blankAssignment = { title: '', instructions: '', department: '', program: '', semester: '', section: '', subject: '', deadline: '', status: 'draft', maxMarks: '', attachment: null }

function AssignmentsTab({ teacher, workspace, save, remove }) {
  const [form, setForm] = useState(blankAssignment)
  const [editingId, setEditingId] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [submissionAssignment, setSubmissionAssignment] = useState(null)
  const assignments = workspace.assignments.filter((item) => filter === 'all' || item.status === filter)

  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  const resetForm = () => { setForm(blankAssignment); setEditingId('') }

  const handleAttachment = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setError('Attachments must be 2MB or smaller for browser storage.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setField('attachment', { name: file.name, type: file.type, dataUrl: String(reader.result) })
      setError('')
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    const record = {
      ...form,
      teacherEmail: teacher.email,
      status: form.status || 'draft',
      maxMarks: Number(form.maxMarks || 0),
      submissions: editingId ? (workspace.assignments.find((item) => item.id === editingId)?.submissions || []) : [],
      ...(editingId ? { id: editingId } : {}),
    }
    save('assignments', record)
    setNotice(editingId ? 'Assignment updated.' : 'Assignment saved.')
    resetForm()
  }

  const editAssignment = (assignment) => {
    setForm({ ...blankAssignment, ...assignment })
    setEditingId(assignment.id)
    setNotice('')
  }

  const updateGrade = (assignment, submission, grade, feedback) => {
    const submissions = (assignment.submissions || []).map((item) => item.id === submission.id ? { ...item, grade: Number(grade), feedback, gradedAt: new Date().toISOString() } : item)
    save('assignments', { ...assignment, submissions })
  }

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">TEACHING</p><h1>Assignments</h1><p className="teacher-muted">Create and track work for a specific academic group.</p></div></div>
      <div className="teacher-module-columns">
        <Panel title={editingId ? 'Edit assignment' : 'Create assignment'} className="teacher-module-form-panel">
          <form onSubmit={handleSubmit}>
            <FormField label="Assignment title" value={form.title} onChange={(value) => setField('title', value)} required />
            <FormField label="Instructions" value={form.instructions} onChange={(value) => setField('instructions', value)} rows={3} />
            <FormGrid>
              <FormField label="Department" value={form.department} onChange={(value) => setField('department', value)} required />
              <FormField label="Program / course" value={form.program} onChange={(value) => setField('program', value)} required />
              <FormField label="Semester" value={form.semester} onChange={(value) => setField('semester', value)} required />
              <FormField label="Section / batch" value={form.section} onChange={(value) => setField('section', value)} required />
              <FormField label="Subject" value={form.subject} onChange={(value) => setField('subject', value)} required />
              <FormField label="Deadline" type="datetime-local" value={form.deadline} onChange={(value) => setField('deadline', value)} required />
              <FormField label="Maximum marks" type="number" value={form.maxMarks} onChange={(value) => setField('maxMarks', value)} />
              <FormField label="Status" options={['draft', 'published']} value={form.status} onChange={(value) => setField('status', value)} />
            </FormGrid>
            <label className="teacher-form-field"><span>Attachment (2MB maximum)</span><input type="file" onChange={handleAttachment} accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" />{form.attachment?.name ? <small>{form.attachment.name}</small> : null}</label>
            <Notice tone="error">{error}</Notice>
            <div className="teacher-form-actions"><button className="teacher-button primary" type="submit">{editingId ? 'Save changes' : 'Save assignment'}</button>{editingId ? <button className="teacher-button" type="button" onClick={resetForm}>Cancel edit</button> : null}</div>
          </form>
          <Notice>{notice}</Notice>
        </Panel>

        <Panel title="Assignment list" action={<select className="teacher-compact-select" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter assignments"><option value="all">All statuses</option><option value="draft">Draft</option><option value="published">Published</option></select>}>
          {assignments.length ? <div className="teacher-table-scroll"><table className="teacher-table"><thead><tr><th>Assignment</th><th>Academic group</th><th>Deadline</th><th>Status</th><th>Submissions</th><th>Actions</th></tr></thead><tbody>{assignments.map((assignment) => <tr key={assignment.id}><td><strong>{assignment.title}</strong><small>{assignment.subject}</small>{assignment.attachment?.dataUrl ? <a href={assignment.attachment.dataUrl} download={assignment.attachment.name}>{assignment.attachment.name}</a> : null}</td><td>{assignment.department}<small>{assignment.program} · Sem {assignment.semester} · {assignment.section}</small></td><td>{formatDate(assignment.deadline)}</td><td><span className={`teacher-status ${assignment.status}`}>{assignment.status}</span></td><td>{(assignment.submissions || []).length} submitted</td><td><div className="teacher-row-actions"><button type="button" onClick={() => editAssignment(assignment)}>Edit</button><button type="button" onClick={() => setSubmissionAssignment(assignment)}>Grade</button><button type="button" className="danger" onClick={() => remove('assignments', assignment.id)}>Delete</button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No assignments">Save a draft or publish your first assignment for a specific department, program, semester, subject, and section.</EmptyState>}
        </Panel>
      </div>

      {submissionAssignment ? <Panel title={`Submissions · ${submissionAssignment.title}`} className="teacher-submissions-panel" action={<button className="teacher-button" type="button" onClick={() => setSubmissionAssignment(null)}>Close</button>}>
        {(submissionAssignment.submissions || []).length ? <div className="teacher-table-scroll"><table className="teacher-table"><thead><tr><th>Student</th><th>Student ID</th><th>Submission</th><th>Grade</th><th>Feedback</th></tr></thead><tbody>{submissionAssignment.submissions.map((submission) => <tr key={submission.id}><td>{submission.studentName}</td><td>{submission.studentId}</td><td>{submission.fileName || 'Submitted'}</td><td><input className="teacher-cell-input" type="number" min="0" max={submissionAssignment.maxMarks || undefined} defaultValue={submission.grade ?? ''} onBlur={(event) => updateGrade(submissionAssignment, submission, event.target.value, submission.feedback || '')} /></td><td><input className="teacher-cell-input" defaultValue={submission.feedback || ''} onBlur={(event) => updateGrade(submissionAssignment, submission, submission.grade, event.target.value)} /></td></tr>)}</tbody></table></div> : <EmptyState title="No submissions recorded">Submissions will appear here when students submit work for this assignment.</EmptyState>}
      </Panel> : null}
    </div>
  )
}

export default AssignmentsTab
