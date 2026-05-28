import React from 'react'

export function Field({ label, required, error, hint, span2, children }) {
  return (
    <div className={`form-group${span2 ? ' span2' : ''}`}>
      {label && (
        <label className="form-label">
          {label}{required && <span>*</span>}
        </label>
      )}
      {children}
      {hint  && !error && <span className="form-hint">{hint}</span>}
      {error && <span className="err-msg">{error}</span>}
    </div>
  )
}

export function Input({ error, ...props }) {
  return <input className={`form-input${error ? ' err' : ''}`} {...props} />
}

export function Select({ error, children, ...props }) {
  return (
    <select className={`form-select${error ? ' err' : ''}`} {...props}>
      {children}
    </select>
  )
}
