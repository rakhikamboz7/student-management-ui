import { useState, useEffect } from 'react';

export default function StudentFormModal({ student, classes, onSave, onClose, loading, serverError }) {
  const [form, setForm] = useState({ name: '', rollNo: '', classId: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (student) {
      setForm({ name: student.name, rollNo: student.rollNo, classId: String(student.classId) });
    } else {
      setForm({ name: '', rollNo: '', classId: classes[0] ? String(classes[0].id) : '' });
    }
  }, [student, classes]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.rollNo.trim()) e.rollNo = 'Roll number is required';
    else if (!/^[A-Z0-9]{3,10}$/.test(form.rollNo))
      e.rollNo = 'Must be 3–10 uppercase alphanumeric characters (e.g. STU001)';
    if (!form.classId) e.classId = 'Please select a class';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({ name: form.name.trim(), rollNo: form.rollNo.trim(), classId: Number(form.classId) });
  };

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    setErrors(er => ({ ...er, [field]: undefined }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{student ? 'Edit Student' : 'Add Student'}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {serverError && (
            <div className="alert alert-error">⚠ {serverError}</div>
          )}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className={`form-control${errors.name ? ' error' : ''}`}
              placeholder="e.g. Ramesh Kumar"
              value={form.name} onChange={set('name')} />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Roll Number</label>
            <input className={`form-control${errors.rollNo ? ' error' : ''}`}
              placeholder="e.g. STU001"
              value={form.rollNo}
              onChange={e => set('rollNo')({ target: { value: e.target.value.toUpperCase() } })} />
            <p className="form-hint">3–10 uppercase letters and digits only</p>
            {errors.rollNo && <p className="form-error">{errors.rollNo}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Class</label>
            <select className={`form-control${errors.classId ? ' error' : ''}`}
              value={form.classId} onChange={set('classId')}>
              <option value="">-- Select Class --</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.className}</option>
              ))}
            </select>
            {errors.classId && <p className="form-error">{errors.classId}</p>}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving…' : student ? 'Update Student' : 'Add Student'}
          </button>
        </div>
      </div>
    </div>
  );
}
