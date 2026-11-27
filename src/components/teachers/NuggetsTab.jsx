import { useState } from 'react'
import { EmptyState, FormField, FormGrid, Panel } from './TeacherWorkspaceUi'
import './teacherModules.css'

const blankNugget = { title: '', type: 'Short notes', content: '', department: '', program: '', semester: '', section: '', subject: '', courseId: '', visibility: 'draft', link: '' }
const nuggetTypes = ['Short notes', 'Study material', 'Important questions', 'Video', 'PDF', 'Link', 'Announcement', 'Quick revision']

function NuggetsTab({ teacher, workspace, save, remove }) {
  const [form, setForm] = useState(blankNugget)
  const courses = workspace.courses
  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }))

  const submit = (event) => {
    event.preventDefault()
    save('nuggets', { ...form, teacherName: teacher.fullName || '', publishedAt: form.visibility === 'published' ? new Date().toISOString() : '' })
    setForm(blankNugget)
  }

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">LEARNING RESOURCES</p><h1>Nuggets</h1><p className="teacher-muted">Share concise resources with the academic group they belong to.</p></div></div>
      <div className="teacher-module-columns">
        <Panel title="Create a Nugget">
          <form onSubmit={submit}><FormGrid>
            <FormField label="Title" value={form.title} onChange={(value) => setField('title', value)} required />
            <FormField label="Resource type" options={nuggetTypes} value={form.type} onChange={(value) => setField('type', value)} required />
            <FormField label="Department" value={form.department} onChange={(value) => setField('department', value)} required />
            <FormField label="Program" value={form.program} onChange={(value) => setField('program', value)} required />
            <FormField label="Semester" value={form.semester} onChange={(value) => setField('semester', value)} required />
            <FormField label="Section" value={form.section} onChange={(value) => setField('section', value)} />
            <FormField label="Subject" value={form.subject} onChange={(value) => setField('subject', value)} required />
            <FormField label="Course" options={courses.map((course) => ({ value: course.id, label: course.name }))} value={form.courseId} onChange={(value) => setField('courseId', value)} />
            <FormField label="External link (optional)" type="url" value={form.link} onChange={(value) => setField('link', value)} />
            <FormField label="Visibility" options={['draft', 'published']} value={form.visibility} onChange={(value) => setField('visibility', value)} />
          </FormGrid><FormField label="Content / resource description" value={form.content} onChange={(value) => setField('content', value)} rows={5} required /><p className="teacher-form-help">Published resources are assigned to the department, program, semester, section, and subject listed above.</p><button className="teacher-button primary" type="submit">Save Nugget</button></form>
        </Panel>
        <Panel title="Your resources">
          {workspace.nuggets.length ? <div className="teacher-resource-list">{workspace.nuggets.map((nugget) => <article className="teacher-resource-item" key={nugget.id}><div><span className={`teacher-status ${nugget.visibility}`}>{nugget.visibility}</span><span className="teacher-resource-type">{nugget.type}</span><h3>{nugget.title}</h3><p>{nugget.department} · {nugget.program} · Semester {nugget.semester} · {nugget.section} · {nugget.subject}</p><p className="teacher-resource-content">{nugget.content}</p>{nugget.link ? <a href={nugget.link} target="_blank" rel="noreferrer">Open resource ↗</a> : null}</div><button type="button" className="teacher-text-button danger" onClick={() => remove('nuggets', nugget.id)}>Delete</button></article>)}</div> : <EmptyState title="No resources published">Create a Nugget and select its academic group. Student visibility must be connected to the student course roster.</EmptyState>}
        </Panel>
      </div>
    </div>
  )
}

export default NuggetsTab
