export function Panel({ title, action, children, className = '' }) {
  return (
    <section className={`teacher-panel ${className}`}>
      {(title || action) ? (
        <header className="teacher-panel-heading">
          {title ? <h2>{title}</h2> : <span />}
          {action || null}
        </header>
      ) : null}
      {children}
    </section>
  )
}

export function EmptyState({ title = 'Nothing here yet', children }) {
  return (
    <div className="teacher-empty-state">
      <span className="teacher-empty-mark" aria-hidden="true">+</span>
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  )
}

export function FormField({ label, value, onChange, options, type = 'text', required = false, rows = 0, placeholder = '' }) {
  return (
    <label className="teacher-form-field">
      <span>{label}{required ? ' *' : ''}</span>
      {options ? (
        <select value={value} onChange={(event) => onChange(event.target.value)} required={required}>
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => {
            const optionValue = typeof option === 'string' ? option : option.value
            const optionLabel = typeof option === 'string' ? option : option.label
            return <option key={optionValue} value={optionValue}>{optionLabel}</option>
          })}
        </select>
      ) : rows ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={rows} required={required} placeholder={placeholder} />
      ) : (
        <input type={type} value={value} onChange={(event) => onChange(event.target.value)} required={required} placeholder={placeholder} />
      )}
    </label>
  )
}

export function FormGrid({ children }) {
  return <div className="teacher-form-grid">{children}</div>
}

export function Notice({ children, tone = 'info' }) {
  if (!children) return null
  return <p className={`teacher-notice ${tone}`} role={tone === 'error' ? 'alert' : 'status'}>{children}</p>
}

