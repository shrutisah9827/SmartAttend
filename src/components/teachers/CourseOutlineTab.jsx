import { useState } from 'react'
import { EmptyState, FormField, FormGrid, Panel } from './TeacherWorkspaceUi'
import './teacherModules.css'

const blankOutline = { courseId: '', objectives: '', syllabus: '', unitsText: '', learningOutcomes: '', references: '', teachingPlan: '' }

function CourseOutlineTab({ workspace, save }) {
  const [form, setForm] = useState(blankOutline)
  const courses = workspace.courses
  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }))
  const submit = (event) => {
    event.preventDefault()
    const units = form.unitsText.split(/\r?\n/).map((title) => title.trim()).filter(Boolean).map((title, index) => ({ id: `${Date.now()}-${index}`, title, completion: 0 }))
    const existing = workspace.outlines.find((item) => item.courseId === form.courseId)
    save('outlines', { ...form, units, ...(existing ? { id: existing.id } : {}) })
    setForm(blankOutline)
  }
  const updateUnit = (outline, unitId, completion) => save('outlines', { ...outline, units: outline.units.map((unit) => unit.id === unitId ? { ...unit, completion: Number(completion) } : unit) })

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">CURRICULUM</p><h1>Course Outline</h1><p className="teacher-muted">Plan learning outcomes and track unit completion.</p></div></div>
      <Panel title="Create or update outline">
        {courses.length ? <form onSubmit={submit}><FormGrid><FormField label="Course" options={courses.map((course) => ({ value: course.id, label: course.name }))} value={form.courseId} onChange={(value) => setField('courseId', value)} required />
          <FormField label="Units (one per line)" value={form.unitsText} onChange={(value) => setField('unitsText', value)} rows={4} required /></FormGrid>
          <FormField label="Course objectives" value={form.objectives} onChange={(value) => setField('objectives', value)} rows={3} />
          <FormField label="Syllabus" value={form.syllabus} onChange={(value) => setField('syllabus', value)} rows={3} />
          <FormField label="Learning outcomes" value={form.learningOutcomes} onChange={(value) => setField('learningOutcomes', value)} rows={3} />
          <FormField label="References" value={form.references} onChange={(value) => setField('references', value)} rows={2} />
          <FormField label="Teaching plan" value={form.teachingPlan} onChange={(value) => setField('teachingPlan', value)} rows={3} /><button className="teacher-button primary" type="submit">Save outline</button></form> : <EmptyState title="Add a course first">Course outlines are attached to your courses.</EmptyState>}
      </Panel>
      {workspace.outlines.length ? <div className="teacher-outline-list">{workspace.outlines.map((outline) => { const course = courses.find((item) => item.id === outline.courseId); const completion = outline.units.length ? Math.round(outline.units.reduce((sum, unit) => sum + Number(unit.completion || 0), 0) / outline.units.length) : 0; return <Panel title={course?.name || 'Course outline'} key={outline.id} action={<strong className="teacher-outline-percent">{completion}% complete</strong>}><div className="teacher-progress-track"><span style={{ width: `${completion}%` }} /></div><div className="teacher-outline-units">{outline.units.map((unit) => <label className="teacher-outline-unit" key={unit.id}><span>{unit.title}</span><input type="range" min="0" max="100" step="10" value={unit.completion} onChange={(event) => updateUnit(outline, unit.id, event.target.value)} aria-label={`${unit.title} completion`} /><strong>{unit.completion}%</strong></label>)}</div><div className="teacher-outline-copy"><p><strong>Objectives</strong>{outline.objectives || 'Not added'}</p><p><strong>Learning outcomes</strong>{outline.learningOutcomes || 'Not added'}</p><p><strong>Teaching plan</strong>{outline.teachingPlan || 'Not added'}</p></div></Panel> })}</div> : null}
    </div>
  )
}

export default CourseOutlineTab
