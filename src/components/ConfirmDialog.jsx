import React from 'react'

export default function ConfirmDialog({ message = 'Are you sure?', onConfirm, onCancel }) {
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="modal confirm-modal">
        <div className="confirm-icon">🗑️</div>
        <div className="confirm-title">Delete Record</div>
        <div className="confirm-desc">{message}</div>
        <div className="confirm-footer">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Yes, Delete</button>
        </div>
      </div>
    </div>
  )
}
