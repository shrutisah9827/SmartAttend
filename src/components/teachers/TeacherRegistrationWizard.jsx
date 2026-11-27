import { useState } from 'react'
import { saveTeacherAccount } from './teacherStore'
import './teacherRegistrationWizard.css'

const documentFields = [
  { name: 'resume', label: 'Resume / CV', type: 'file', required: true },
  { name: 'qualificationProof', label: 'Highest qualification certificate', type: 'file', required: true },
  { name: 'identityProof', label: 'Employee identity proof', type: 'file', required: true },
]

const steps = [
  {
    title: 'Identity',
    fields: [
      { name: 'title', label: 'Title', type: 'select', options: ['Dr.', 'Prof.', 'Mr.', 'Ms.', 'Mrs.'], required: true },
      { name: 'fullName', label: 'Full legal name', required: true },
      { name: 'dateOfBirth', label: 'Date of birth', type: 'date', required: true },
      { name: 'gender', label: 'Gender', type: 'select', options: ['Female', 'Male', 'Non-binary', 'Prefer not to say'], required: true },
      { name: 'nationality', label: 'Nationality', required: true },
    ],
  },
  {
    title: 'Personal Information',
    fields: [
      { name: 'maritalStatus', label: 'Marital status', type: 'select', options: ['Single', 'Married', 'Prefer not to say'], required: true },
      { name: 'languages', label: 'Languages spoken', required: true },
      { name: 'bloodGroup', label: 'Blood group', type: 'select', options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Not known'] },
      { name: 'personalSummary', label: 'Personal summary', type: 'textarea' },
    ],
  },
  {
    title: 'Contact Information',
    fields: [
      { name: 'email', label: 'Official email address', type: 'email', required: true },
      { name: 'phone', label: 'Primary phone number', type: 'tel', required: true },
      { name: 'alternatePhone', label: 'Alternate phone number', type: 'tel' },
      { name: 'address', label: 'Street address', type: 'textarea', required: true },
      { name: 'city', label: 'City', required: true },
      { name: 'state', label: 'State / province', required: true },
      { name: 'postalCode', label: 'Postal code', required: true },
      { name: 'country', label: 'Country', required: true },
    ],
  },
  {
    title: 'Employment Information',
    fields: [
      { name: 'employeeId', label: 'Employee ID', required: true },
      { name: 'designation', label: 'Job title / designation', required: true },
      { name: 'employmentType', label: 'Employment type', type: 'select', options: ['Full-time', 'Part-time', 'Visiting', 'Contract'], required: true },
      { name: 'joiningDate', label: 'Date of joining', type: 'date', required: true },
      { name: 'yearsExperience', label: 'Years of teaching experience', type: 'number', min: '0', required: true },
      { name: 'previousEmployer', label: 'Previous employer' },
    ],
  },
  {
    title: 'Academic Qualifications',
    fields: [
      { name: 'highestQualification', label: 'Highest qualification', required: true },
      { name: 'specialization', label: 'Area of specialization', required: true },
      { name: 'institution', label: 'Awarding institution', required: true },
      { name: 'graduationYear', label: 'Year completed', type: 'number', min: '1950', max: String(new Date().getFullYear()), required: true },
      { name: 'additionalQualifications', label: 'Other qualifications', type: 'textarea' },
    ],
  },
  {
    title: 'Department & Teaching',
    fields: [
      { name: 'department', label: 'Department', required: true },
      { name: 'subjects', label: 'Subjects taught', type: 'textarea', required: true },
      { name: 'teachingLevels', label: 'Teaching levels / semesters', required: true },
      { name: 'courses', label: 'Courses or programs', type: 'textarea', required: true },
    ],
  },
  {
    title: 'Professional Profile',
    fields: [
      { name: 'professionalBio', label: 'Professional biography', type: 'textarea', required: true },
      { name: 'expertise', label: 'Areas of expertise', type: 'textarea', required: true },
      { name: 'researchInterests', label: 'Research interests', type: 'textarea' },
      { name: 'certifications', label: 'Professional certifications', type: 'textarea' },
    ],
  },
  {
    title: 'Documents',
    fields: documentFields,
  },
  {
    title: 'Account Security',
    fields: [
      { name: 'password', label: 'Password', type: 'password', required: true },
      { name: 'confirmPassword', label: 'Confirm password', type: 'password', required: true },
    ],
  },
  {
    title: 'Review & Submit',
    fields: [],
  },
]

const initialForm = Object.fromEntries(
  steps.flatMap(({ fields }) => fields).map(({ name, type }) => [name, type === 'file' ? null : '']),
)

function TeacherRegistrationWizard({ onCancel, onAccountCreated }) {
  const [stepIndex, setStepIndex] = useState(0)
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const step = steps[stepIndex]

  const updateField = (fieldName, value) => {
    setForm((current) => ({ ...current, [fieldName]: value }))
    setErrors((current) => ({ ...current, [fieldName]: '' }))
  }

  const validateStep = () => {
    const nextErrors = {}
    step.fields.forEach((field) => {
      const value = form[field.name]
      if (field.required && (field.type === 'file' ? !value : !String(value || '').trim())) {
        nextErrors[field.name] = `${field.label} is required.`
      }
    })

    if (stepIndex === 2 && form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (stepIndex === 7) {
      step.fields.forEach((field) => {
        if (field.type === 'file' && form[field.name] && form[field.name].size > 5 * 1024 * 1024) {
          nextErrors[field.name] = 'Each document must be 5MB or smaller.'
        }
      })
    }

    if (stepIndex === 8) {
      if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.'
      if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep()) setStepIndex((current) => Math.min(current + 1, steps.length - 1))
  }

  const handleSubmit = async () => {
    setSaveError('')
    setIsSaving(true)

    const password = form.password
    const profileFields = Object.fromEntries(
      Object.entries(form).filter(([fieldName]) => fieldName !== 'password' && fieldName !== 'confirmPassword'),
    )
    const profile = {
      ...profileFields,
      documents: documentFields.map(({ name, label }) => ({
        type: name,
        label,
        name: form[name].name,
        size: form[name].size,
        mimeType: form[name].type,
      })),
      profileCompleted: true,
    }

    try {
      await saveTeacherAccount(profile, password)
      onAccountCreated?.({ email: form.email })
    } catch (error) {
      setSaveError(error.message || 'Unable to save your account. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const renderField = (field) => {
    const fieldId = `teacher-${field.name}`
    const commonProps = {
      id: fieldId,
      name: field.name,
      required: field.required,
      value: field.type === 'file' ? undefined : form[field.name],
      onChange: (event) => updateField(field.name, field.type === 'file' ? event.target.files?.[0] || null : event.target.value),
      'aria-invalid': Boolean(errors[field.name]),
      'aria-describedby': errors[field.name] ? `${fieldId}-error` : undefined,
    }

    return (
      <label className={`teacher-wizard-field ${field.type === 'textarea' ? 'teacher-wizard-field-wide' : ''}`} key={field.name} htmlFor={fieldId}>
        <span>{field.label}{field.required ? <b aria-hidden="true"> *</b> : null}</span>
        {field.type === 'select' ? (
          <select {...commonProps}>
            <option value="">Select {field.label.toLowerCase()}</option>
            {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        ) : field.type === 'textarea' ? (
          <textarea {...commonProps} rows="3" />
        ) : field.type === 'file' ? (
          <>
            <input {...commonProps} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" />
            {form[field.name] ? <small className="teacher-wizard-file-name">{form[field.name].name}</small> : null}
            <small className="teacher-wizard-file-note">PDF, Word, or image; maximum 5MB. The filename and file details are saved with your profile.</small>
          </>
        ) : (
          <input {...commonProps} type={field.type || 'text'} min={field.min} max={field.max} />
        )}
        {errors[field.name] ? <small className="teacher-wizard-error" id={`${fieldId}-error`}>{errors[field.name]}</small> : null}
      </label>
    )
  }

  return (
    <section className="teacher-wizard" aria-labelledby="teacher-wizard-title">
      <header className="teacher-wizard-heading">
        <button type="button" className="teacher-wizard-back" onClick={onCancel}>Back to sign in</button>
        <p className="teacher-wizard-eyebrow">TEACHER ACCOUNT REGISTRATION</p>
        <h2 id="teacher-wizard-title">{step.title}</h2>
        <p>Step {stepIndex + 1} of {steps.length}</p>
      </header>

      <ol className="teacher-wizard-stepper" aria-label="Registration steps">
        {steps.map((item, index) => (
          <li key={item.title} className={index === stepIndex ? 'current' : index < stepIndex ? 'complete' : ''}>
            <span>{index + 1}</span><small>{item.title}</small>
          </li>
        ))}
      </ol>

      {stepIndex < steps.length - 1 ? (
        <div className="teacher-wizard-fields">
          {step.fields.map(renderField)}
        </div>
      ) : (
        <div className="teacher-wizard-review">
          <p>Review your details before creating your teacher account.</p>
          {[
            ['Identity', `${form.title} ${form.fullName}`.trim()],
            ['Official email', form.email],
            ['Employee ID', form.employeeId],
            ['Department', form.department],
            ['Designation', form.designation],
            ['Highest qualification', `${form.highestQualification}, ${form.specialization}`],
            ['Documents', documentFields.map(({ name }) => form[name]?.name).filter(Boolean).join(', ')],
          ].map(([label, value]) => (
            <div className="teacher-wizard-review-row" key={label}><span>{label}</span><strong>{value || '—'}</strong></div>
          ))}
        </div>
      )}

      {saveError ? <p className="teacher-wizard-error teacher-wizard-save-error" role="alert">{saveError}</p> : null}

      <footer className="teacher-wizard-actions">
        <button type="button" className="teacher-wizard-secondary" onClick={() => setStepIndex((current) => Math.max(current - 1, 0))} disabled={stepIndex === 0 || isSaving}>Previous</button>
        {stepIndex < steps.length - 1 ? (
          <button type="button" className="teacher-wizard-primary" onClick={handleNext}>Continue</button>
        ) : (
          <button type="button" className="teacher-wizard-primary" onClick={handleSubmit} disabled={isSaving}>{isSaving ? 'Saving…' : 'Create teacher account'}</button>
        )}
      </footer>
    </section>
  )
}

export default TeacherRegistrationWizard
