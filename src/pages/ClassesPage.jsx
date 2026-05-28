import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { classAPI } from '../services/api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { Field, Input, Select } from '../components/Field'

const BLANK = { className: '', section: '', roomNumber: '' }
const CLASS_NAMES = ['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th']

export default function Classes() {
  const [rows, setRows]       = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState(false)
  const [editId, setEditId]   = useState(null)
  const [form, setForm]       = useState(BLANK)
  const [errs, setErrs]       = useState({})
  const [saving, setSaving]   = useState(false)
  const [delId, setDelId]     = useState(null)

  const load = () => {
    setLoading(true)
    classAPI.getAll()
      .then(r => setRows(r.data))
      .catch(() => toast.error('Failed to load classes'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const openAdd = () => { setForm(BLANK); setErrs({}); setEditId(null); setModal(true) }
  const openEdit = row => {
    setForm({ className: row.className, section: row.section, roomNumber: row.roomNumber || '' })
    setErrs({}); setEditId(row.id); setModal(true)
  }

  const save = async () => {
    setSaving(true); setErrs({})
    try {
      if (editId) { await classAPI.update(editId, form); toast.success('Class updated') }
      else        { await classAPI.create(form);         toast.success('Class created') }
      setModal(false); load()
    } catch (e) {
      if (e.errors && Object.keys(e.errors).length) setErrs(e.errors)
      else toast.error(e.message)
    } finally { setSaving(false) }
  }

  const doDelete = async () => {
    try { await classAPI.remove(delId); toast.success('Class deleted'); setDelId(null); load() }
    catch (e) { toast.error(e.message) }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Classes</div>
          <div className="page-subtitle">Manage school class sections</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Class</button>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Class</th><th>Section</th><th>Room</th><th>Students</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-icon">🏫</div>
                      <div className="empty-title">No classes yet</div>
                      <div className="empty-sub">Click "Add Class" to get started</div>
                    </div>
                  </td></tr>
                ) : rows.map((r, i) => (
                  <tr key={r.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td><strong>{r.className}</strong></td>
                    <td><span className="badge badge-purple">{r.section}</span></td>
                    <td>{r.roomNumber || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td><span className="badge badge-blue">{r.totalStudents ?? 0}</span></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn btn-warning btn-sm" onClick={() => openEdit(r)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelId(r.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <Modal title={editId ? 'Edit Class' : 'Add New Class'}
          onClose={() => setModal(false)} onSubmit={save} loading={saving}>
          <div className="form-grid">
            <Field label="Class Name" required error={errs.className}>
              <Select value={form.className} onChange={set('className')} error={errs.className}>
                <option value="">Select class</option>
                {CLASS_NAMES.map(c => <option key={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="Section" required error={errs.section} hint="e.g. A, B, C">
              <Input value={form.section} onChange={set('section')} placeholder="A" error={errs.section} />
            </Field>
            <Field label="Room Number" span2>
              <Input value={form.roomNumber} onChange={set('roomNumber')} placeholder="e.g. Room 101" />
            </Field>
          </div>
        </Modal>
      )}

      {delId && (
        <ConfirmDialog message="This will delete the class and all associated data."
          onConfirm={doDelete} onCancel={() => setDelId(null)} />
      )}
    </div>
  )
}