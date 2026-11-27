import { useMemo, useState } from 'react'
import { updateStudentProfile } from './studentApi'

export default function ChangePasswordTab({ student }) {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [status, setStatus] = useState({ type: '', message: '' })

  const studentIdentity = useMemo(() => {
    if (!student) return null

    return {
      email: student.email || student.personal?.email || '',
      rollNumber: student.rollNumber || student.personal?.rollNumber || '',
      name: student.name || student.fullName || student.personal?.fullName || '',
    }
  }, [student])

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const currentPassword = String(form.currentPassword || '')
    const newPassword = String(form.newPassword || '')
    const confirmPassword = String(form.confirmPassword || '')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setStatus({ type: 'error', message: 'Please fill in your current password, new password, and confirm password.' })
      return
    }

    if (newPassword.length < 8) {
      setStatus({ type: 'error', message: 'New password must be at least 8 characters long.' })
      return
    }

    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'New password and confirm password do not match.' })
      return
    }

    try {
      await updateStudentProfile({
        email: studentIdentity?.email || student?.email || '',
        currentPassword,
        password: newPassword,
      })

      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setStatus({
        type: 'success',
        message: 'Password updated successfully. You can now log in with your new password.',
      })
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Unable to update your password right now.',
      })
    }
  }

  return (
    <div className="student-tab-shell">
      <div className="student-tab-header">
        <h2>Change Password</h2>
        <p>Update your account password securely. This also applies to the next login attempt.</p>
      </div>

      <form className="student-form-card" onSubmit={handleSubmit}>
        <label>
          Current Password
          <input
            type="password"
            value={form.currentPassword}
            onChange={updateField('currentPassword')}
            placeholder="Enter your current password"
          />
        </label>

        <label>
          New Password
          <input
            type="password"
            value={form.newPassword}
            onChange={updateField('newPassword')}
            placeholder="Enter your new password"
          />
        </label>

        <label>
          Confirm New Password
          <input
            type="password"
            value={form.confirmPassword}
            onChange={updateField('confirmPassword')}
            placeholder="Re-enter your new password"
          />
        </label>

        {status.message ? (
          <div className={status.type === 'success' ? 'student-success-message' : 'student-error-message'}>
            {status.message}
          </div>
        ) : null}

        <button type="submit" className="student-submit-btn">Change Password</button>
      </form>
    </div>
  )
}
