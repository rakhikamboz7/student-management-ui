import React, { useState, useEffect } from 'react';

export default function ClassFormModal({ cls, onSave, onClose, loading, serverError }) {
  const [className, setClassName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (cls) setClassName(cls.className);
  }, [cls]);

  const handleSubmit = () => {
    if (!className.trim()) { setError('Class name is required'); return; }
    onSave({ className: className.trim() });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 380 }}>
        <div className="modal-header">
          <span className="modal-title">{cls ? 'Edit Class' : 'Add Class'}</span>
          <button className="modal-close" onClick={onClose}>X</button>
        </div>
        <div className="modal-body">
          {serverError && <div className="alert alert-error">⚠ {serverError}</div>}
          <div className="form-group">
            <label className="form-label">Class Name</label>
            <input className={`form-control${error ? ' error' : ''}`}
              placeholder="e.g. 10th, 11th, 12th"
              value={className}
              onChange={e => { setClassName(e.target.value); setError(''); }} />
            {error && <p className="form-error">{error}</p>}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving…' : cls ? 'Update Class' : 'Add Class'}
          </button>
        </div>
      </div>
    </div>
  );
}
