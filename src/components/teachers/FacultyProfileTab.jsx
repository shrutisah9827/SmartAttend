import { useState } from 'react'
import { FormField, FormGrid, Notice, Panel } from './TeacherWorkspaceUi'
import './teacherModules.css'

const profileFields = [
  { key: 'fullName', label: 'Full name', required: true },
  { key: 'facultyId', label: 'Faculty ID' },
  { key: 'employeeId', label: 'Employee ID', required: true },
  { key: 'gender', label: 'Gender' },
  { key: 'dateOfBirth', label: 'Date of birth', type: 'date' },
  { key: 'phone', label: 'Phone', type: 'tel' },
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'alternateEmail', label: 'Alternate email', type: 'email' },
  { key: 'address', label: 'Address' },
  { key: 'designation', label: 'Designation', required: true },
  { key: 'department', label: 'Department', required: true },
  { key: 'program', label: 'Program' },
  { key: 'facultyType', label: 'Faculty type' },
  { key: 'employmentType', label: 'Employment type' },
  { key: 'joiningDate', label: 'Joining date', type: 'date' },
  { key: 'yearsExperience', label: 'Experience (years)', type: 'number' },
  { key: 'highestQualification', label: 'Qualification' },
  { key: 'specialization', label: 'Specialization' },
  { key: 'employeeStatus', label: 'Employee status' },
  { key: 'subjects', label: 'Subjects' },
  { key: 'courses', label: 'Courses' },
  { key: 'teachingLevels', label: 'Semesters / teaching levels' },
  { key: 'sections', label: 'Sections' },
  { key: 'academicYear', label: 'Academic year' },
  { key: 'classAdvisor', label: 'Class advisor' },
  { key: 'assignedClasses', label: 'Assigned classes' },
  { key: 'officeRoom', label: 'Office room' },
  { key: 'officeHours', label: 'Office hours' },
]

const longTextFields = [
  ['researchInterests', 'Research interests'],
  ['publications', 'Publications'],
  ['certifications', 'Certifications'],
  ['achievements', 'Achievements'],
  ['professionalSkills', 'Professional skills'],
]

function FacultyProfileTab({ teacher, onUpdate }) {
  const [form, setForm] = useState({ ...teacher })
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }))
  const uploadPhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError('Choose a JPG, PNG, or WebP image smaller than 2MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => { setField('profilePhoto', String(reader.result)); setError('') }
    reader.readAsDataURL(file)
  }

  const submit = (event) => {
    event.preventDefault()
    onUpdate?.(form)
    setNotice('Faculty profile updated.')
    setError('')
  }

  return (
    <div className="teacher-tab-content">
      <div className="teacher-page-title"><div><p className="teacher-eyebrow">ACCOUNT</p><h1>Faculty Profile</h1><p className="teacher-muted">Maintain your professional and academic profile.</p></div></div>
      <form onSubmit={submit} className="teacher-profile-form">
        <Panel title="Basic & professional information">
          <div className="teacher-profile-photo-row"><div className="teacher-profile-photo">{form.profilePhoto ? <img src={form.profilePhoto} alt="Faculty profile" /> : <span>{(form.fullName || 'T').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span>}</div><label className="teacher-button">Change photo<input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={uploadPhoto} /></label><small>JPG, PNG or WebP · max 2MB</small></div>
          <FormGrid>{profileFields.map((field) => <FormField key={field.key} label={field.label} value={form[field.key] || ''} onChange={(value) => setField(field.key, value)} type={field.type || 'text'} required={field.required} />)}</FormGrid>
        </Panel>
        <Panel title="Additional information"><FormGrid>{longTextFields.map(([name, label]) => <FormField key={name} label={label} value={form[name] || ''} onChange={(value) => setField(name, value)} rows={3} />)}</FormGrid></Panel>
        <Notice>{notice}</Notice><Notice tone="error">{error}</Notice><button className="teacher-button primary" type="submit">Save faculty profile</button>
      </form>
    </div>
  )
}

export default FacultyProfileTab
