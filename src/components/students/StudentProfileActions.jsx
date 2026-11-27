import { useMemo, useRef, useState } from 'react'
import './studentProfileActions.css'

function StudentProfileActions({ studentName = 'Student', profileImage = '', initials = 'S', onSettings, onLogout, onClose }) {
  return (
    <div className="student-profile-actions" role="menu" aria-label="Student profile actions">
      <div className="student-profile-summary">
        <div className="student-profile-summary-avatar">
          {profileImage ? (
            <img src={profileImage} alt={studentName} />
          ) : (
            <span>{initials}</span>
          )}
        </div>
        <div className="student-profile-summary-name">{studentName}</div>
      </div>

      <button type="button" className="student-profile-action-btn" onClick={onSettings}>
        <span className="student-profile-action-icon" aria-hidden="true">⚙</span>
        <span>Settings</span>
      </button>

      <button type="button" className="student-profile-action-btn" onClick={onLogout}>
        <span className="student-profile-action-icon" aria-hidden="true">⏻</span>
        <span>Logout</span>
      </button>

      {onClose ? (
        <button type="button" className="student-profile-action-close" onClick={onClose} aria-label="Close profile menu">
          ×
        </button>
      ) : null}
    </div>
  )
}

export function StudentProfileSettingsModal({ currentName = 'Student', currentImage = '', onClose, onSave }) {
  const [name, setName] = useState(currentName)
  const [imagePreview, setImagePreview] = useState(currentImage)
  const [errorMessage, setErrorMessage] = useState('')
  const fileInputRef = useRef(null)

  const trimmedName = useMemo(() => name.trim(), [name])

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setErrorMessage('Supported extensions are .jpg, .jpeg, .png.')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage('Maximum image size is 2MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setErrorMessage('')
      setImagePreview(String(reader.result))
    }
    reader.readAsDataURL(file)
  }

  const handleSave = (event) => {
    event.preventDefault()

    if (!trimmedName) {
      setErrorMessage('Please enter a valid full name.')
      return
    }

    onSave?.({
      name: trimmedName,
      image: imagePreview || currentImage,
    })
  }

  return (
    <div className="student-settings-overlay" onClick={onClose}>
      <div className="student-settings-panel" onClick={(event) => event.stopPropagation()}>
        <div className="student-settings-header">
          <h2>Update your name &amp; image here</h2>
          <p>Information added here will be displayed on the profile page.</p>
        </div>

        <div className="student-settings-content">
          <div className="student-settings-image-column">
            <div className="student-settings-avatar">
              {imagePreview ? (
                <img src={imagePreview} alt="Selected profile" />
              ) : (
                <div className="student-settings-avatar-placeholder">👤</div>
              )}
            </div>

            <button
              type="button"
              className="student-settings-picker"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose image to upload your profile picture.
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              hidden
              onChange={handleImageChange}
            />

            <p className="student-settings-hint">Supported extensions are (.jpg, .png).</p>
            <p className="student-settings-hint">Maximum image size is 2MB.</p>
          </div>

          <div className="student-settings-form-column">
            <form onSubmit={handleSave}>
              <label className="student-settings-label" htmlFor="studentProfileName">
                Full Name<span className="required-mark">*</span>
              </label>
              <input
                id="studentProfileName"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
              />

              {errorMessage ? <div className="student-settings-error">{errorMessage}</div> : null}

              <div className="student-settings-actions">
                <button type="submit" className="student-settings-submit">
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentProfileActions
