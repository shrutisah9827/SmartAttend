import { useState } from 'react'
import { EmptyState, FormField, FormGrid, Panel } from './TeacherWorkspaceUi'
import './teacherModules.css'

const blankCourse = { name: '', code: '', department: '', program: '', semester: '', section: '', academicYear: '', totalStudents: '', attendancePercent: '', schedule: '', room: '' }

function CoursesTab({ teacher, workspace, save, remove }) {
  const [form, setForm] = useState(blankCourse)
  const [editingId, setEditingId] = useState('')
  const [selectedCourse, setSelectedCourse] = useState(null)
  const courses = workspace.courses
  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }))
  const reset = () => { setForm(blankCourse); setEditingId('') }

  const submit = (event) => {
    event.preventDefault()
    save('courses', { ...form, teacherName: teacher.fullName || '', totalStudents: Number(form.totalStudents || 0), attendancePercent: Number(form.attendancePercent || 0), ...(editingId ? { id: editingId } : {}) })
    reset()
  }

  const edit = (course) => {
    setSelectedCourse(null)
    setForm({ ...blankCourse, ...course })
    setEditingId(course.id)
  }

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">TEACHING</p><h1>My Courses</h1><p className="teacher-muted">Maintain the courses and academic groups assigned to you.</p></div></div>
      <Panel title={editingId ? 'Edit course' : 'Add assigned course'}>
        <form onSubmit={submit}>
          <FormGrid>
            <FormField label="Course name" value={form.name} onChange={(value) => setField('name', value)} required />
            <FormField label="Course code" value={form.code} onChange={(value) => setField('code', value)} />
            <FormField label="Department" value={form.department} onChange={(value) => setField('department', value)} required />
            <FormField label="Program" value={form.program} onChange={(value) => setField('program', value)} required />
            <FormField label="Semester" value={form.semester} onChange={(value) => setField('semester', value)} required />
            <FormField label="Section" value={form.section} onChange={(value) => setField('section', value)} />
            <FormField label="Academic year" value={form.academicYear} onChange={(value) => setField('academicYear', value)} />
            <FormField label="Total students" type="number" value={form.totalStudents} onChange={(value) => setField('totalStudents', value)} />
            <FormField label="Attendance percentage" type="number" value={form.attendancePercent} onChange={(value) => setField('attendancePercent', value)} />
            <FormField label="Schedule" value={form.schedule} onChange={(value) => setField('schedule', value)} placeholder="Mon 09:00–10:00" />
            <FormField label="Room" value={form.room} onChange={(value) => setField('room', value)} />
          </FormGrid>
          <div className="teacher-form-actions"><button type="submit" className="teacher-button primary">{editingId ? 'Save course' : 'Add course'}</button>{editingId ? <button type="button" className="teacher-button" onClick={reset}>Cancel</button> : null}</div>
        </form>
      </Panel>
      {courses.length ? <div className="teacher-course-grid">{courses.map((course) => <article className="teacher-course-card" key={course.id}>
        <div className="teacher-course-card-top"><span>{course.code || course.department}</span><button type="button" aria-label={`Open ${course.name}`} onClick={() => setSelectedCourse(course)}>↗</button></div>
        <h2>{course.name}</h2><p>{course.program} · Semester {course.semester}{course.section ? ` · Section ${course.section}` : ''}</p>
        <div className="teacher-course-meta"><span>{course.totalStudents || 0}<small>students</small></span><span>{course.attendancePercent || 0}%<small>attendance</small></span></div>
        <div className="teacher-course-footer"><span>{course.schedule || 'Schedule not set'}</span><div><button type="button" onClick={() => edit(course)}>Edit</button><button type="button" className="danger" onClick={() => remove('courses', course.id)}>Remove</button></div></div>
      </article>)}</div> : <Panel><EmptyState title="No courses assigned yet">Add a course using your actual teaching assignment. No example courses are preloaded.</EmptyState></Panel>}
      {selectedCourse ? <div className="teacher-modal-backdrop" onClick={() => setSelectedCourse(null)}><section className="teacher-modal" onClick={(event) => event.stopPropagation()}><header><div><p className="teacher-eyebrow">COURSE DETAILS</p><h2>{selectedCourse.name}</h2></div><button type="button" onClick={() => setSelectedCourse(null)} aria-label="Close course details">×</button></header><dl className="teacher-detail-list">{[['Course code', selectedCourse.code], ['Department', selectedCourse.department], ['Program', selectedCourse.program], ['Semester / section', `Semester ${selectedCourse.semester || '—'} · ${selectedCourse.section || '—'}`], ['Academic year', selectedCourse.academicYear], ['Students', selectedCourse.totalStudents], ['Teacher', selectedCourse.teacherName], ['Attendance', `${selectedCourse.attendancePercent || 0}%`], ['Schedule', selectedCourse.schedule], ['Room', selectedCourse.room]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}</dl></section></div> : null}
    </div>
  )
}

export default CoursesTab
