import { useMemo, useState } from 'react'
import { EmptyState, FormField, FormGrid, Panel, Notice } from './TeacherWorkspaceUi'
import './teacherModules.css'

const blankMark = { studentName: '', studentId: '', rollNumber: '', assignment: '', quiz: '', internal: '', practical: '', midterm: '', final: '', courseId: '' }
const markFields = ['assignment', 'quiz', 'internal', 'practical', 'midterm', 'final']
const numberValue = (value) => Number(value) || 0

function MarkbookTab({ workspace, save, remove }) {
  const [form, setForm] = useState(blankMark)
  const [search, setSearch] = useState('')
  const [courseFilter, setCourseFilter] = useState('')
  const [sortBy, setSortBy] = useState('studentName')
  const [sortDirection, setSortDirection] = useState('asc')
  const [notice, setNotice] = useState('')
  const courses = workspace.courses
  const marks = useMemo(() => workspace.marks
    .filter((mark) => !courseFilter || mark.courseId === courseFilter)
    .filter((mark) => `${mark.studentName} ${mark.studentId} ${mark.rollNumber}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const aValue = sortBy === 'total' ? markFields.reduce((total, key) => total + numberValue(a[key]), 0) : String(a[sortBy] || '').toLowerCase()
      const bValue = sortBy === 'total' ? markFields.reduce((total, key) => total + numberValue(b[key]), 0) : String(b[sortBy] || '').toLowerCase()
      return (aValue > bValue ? 1 : aValue < bValue ? -1 : 0) * (sortDirection === 'asc' ? 1 : -1)
    }), [workspace.marks, courseFilter, search, sortBy, sortDirection])

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }))
  const getTotal = (mark) => markFields.reduce((total, key) => total + numberValue(mark[key]), 0)
  const getGrade = (percent) => percent >= 90 ? 'A+' : percent >= 80 ? 'A' : percent >= 70 ? 'B+' : percent >= 60 ? 'B' : percent >= 50 ? 'C' : 'F'

  const saveMark = (event) => {
    event.preventDefault()
    const record = { ...form, ...Object.fromEntries(markFields.map((key) => [key, numberValue(form[key])])) }
    save('marks', record)
    setForm(blankMark)
  }

  const importCsv = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const rows = String(reader.result).split(/\r?\n/).filter(Boolean)
      const headers = rows.shift()?.split(',').map((header) => header.trim().toLowerCase()) || []
      const imported = rows.map((row) => {
        const values = row.split(',')
        const record = Object.fromEntries(headers.map((header, index) => [header, values[index]?.trim() || '']))
        return { ...blankMark, ...record, ...Object.fromEntries(markFields.map((key) => [key, numberValue(record[key])])) }
      }).filter((record) => record.studentName && record.studentId)
      imported.forEach((record) => save('marks', record))
      setNotice(`${imported.length} mark row${imported.length === 1 ? '' : 's'} imported.`)
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  const exportCsv = () => {
    const headers = ['studentName', 'studentId', 'rollNumber', ...markFields, 'total', 'percentage', 'grade']
    const rows = marks.map((mark) => {
      const total = getTotal(mark)
      const max = numberValue(mark.maxTotal) || markFields.length * 100
      return [...headers.slice(0, -3).map((header) => mark[header] ?? ''), total, Math.round((total / max) * 100), getGrade((total / max) * 100)]
    })
    const csv = [headers.join(','), ...rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))].join('\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    link.download = 'teacher-markbook.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">ASSESSMENT</p><h1>Markbook</h1><p className="teacher-muted">Record, search, sort, and export marks for your courses.</p></div><div className="teacher-toolbar"><label className="teacher-button">Bulk upload CSV<input type="file" accept=".csv,text/csv" hidden onChange={importCsv} /></label><button className="teacher-button" type="button" onClick={exportCsv} disabled={!marks.length}>Export CSV</button></div></div>
      <Panel title="Add student marks">
        <form onSubmit={saveMark}><FormGrid>
          <FormField label="Student name" value={form.studentName} onChange={(value) => setField('studentName', value)} required />
          <FormField label="Student ID" value={form.studentId} onChange={(value) => setField('studentId', value)} required />
          <FormField label="Roll number" value={form.rollNumber} onChange={(value) => setField('rollNumber', value)} />
          <FormField label="Course" options={courses.map((course) => ({ value: course.id, label: `${course.name} · ${course.program} ${course.semester}` }))} value={form.courseId} onChange={(value) => setField('courseId', value)} />
          {markFields.map((key) => <FormField key={key} label={`${key[0].toUpperCase()}${key.slice(1)} marks`} type="number" value={form[key]} onChange={(value) => setField(key, value)} />)}
        </FormGrid><button type="submit" className="teacher-button primary">Save marks</button></form>
      </Panel>
      <Panel title="Student marks" action={<div className="teacher-toolbar"><input className="teacher-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students" aria-label="Search students" /><select className="teacher-compact-select" value={courseFilter} onChange={(event) => setCourseFilter(event.target.value)}><option value="">All courses</option>{courses.map((course) => <option value={course.id} key={course.id}>{course.name}</option>)}</select><select className="teacher-compact-select" value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="studentName">Sort by name</option><option value="rollNumber">Sort by roll</option><option value="total">Sort by total</option></select><button className="teacher-button" type="button" onClick={() => setSortDirection((current) => current === 'asc' ? 'desc' : 'asc')}>{sortDirection === 'asc' ? 'Ascending' : 'Descending'}</button></div>}>
        <Notice>{notice}</Notice>
        {marks.length ? <div className="teacher-table-scroll"><table className="teacher-table"><thead><tr><th>Student</th><th>ID / Roll</th>{markFields.map((key) => <th key={key}>{key}</th>)}<th>Total</th><th>Percentage</th><th>Grade</th><th /></tr></thead><tbody>{marks.map((mark) => { const total = getTotal(mark); const percentage = Math.round(total / (numberValue(mark.maxTotal) || markFields.length * 100) * 100); return <tr key={mark.id}><td>{mark.studentName}</td><td>{mark.studentId}<small>{mark.rollNumber}</small></td>{markFields.map((key) => <td key={key}><input className="teacher-cell-input" aria-label={`${mark.studentName} ${key} marks`} type="number" min="0" value={mark[key]} onChange={(event) => save('marks', { ...mark, [key]: numberValue(event.target.value) })} /></td>)}<td>{total}</td><td>{percentage}%</td><td>{getGrade(percentage)}</td><td><button className="teacher-text-button danger" type="button" onClick={() => remove('marks', mark.id)}>Delete</button></td></tr> })}</tbody></table></div> : <EmptyState title="No marks recorded">Add marks or import a CSV file with studentName, studentId, and mark columns.</EmptyState>}
      </Panel>
    </div>
  )
}

export default MarkbookTab
