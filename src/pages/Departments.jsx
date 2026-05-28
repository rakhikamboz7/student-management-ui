import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { departmentAPI } from '../services/api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { Field, Input, Select } from '../components/Field'

const BLANK = { departmentName:'', departmentCode:'', degreeType:'B.Tech', totalSemesters:'8', description:'' }

const DEGREE_TYPES = ['B.Tech','B.Sc','B.Com','B.A','BBA','MBA','MCA','M.Tech','M.Sc','Ph.D','Diploma','Other']

export default function Departments() {
  const [rows, setRows]     = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]   = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm]     = useState(BLANK)
  const [errs, setErrs]     = useState({})
  const [saving, setSaving] = useState(false)
  const [delId, setDelId]   = useState(null)

  const load = () => {
    setLoading(true)
    departmentAPI.getAll()
      .then(r => setRows(r.data))
      .catch(() => toast.error('Failed to load departments'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const openAdd = () => { setForm(BLANK); setErrs({}); setEditId(null); setModal(true) }
  const openEdit = r => {
    setForm({ departmentName: r.departmentName, departmentCode: r.departmentCode,
      degreeType: r.degreeType, totalSemesters: r.totalSemesters, description: r.description || '' })
    setErrs({}); setEditId(r.id); setModal(true)
  }

  const save = async () => {
    setSaving(true); setErrs({})
    try {
      const payload = { ...form, totalSemesters: Number(form.totalSemesters) }
      if (editId) { await departmentAPI.update(editId, payload); toast.success('Department updated') }
      else        { await departmentAPI.create(payload);          toast.success('Department created') }
      setModal(false); load()
    } catch (e) {
      if (e.errors && Object.keys(e.errors).length) setErrs(e.errors)
      else toast.error(e.message)
    } finally { setSaving(false) }
  }

  const doDelete = async () => {
    try { await departmentAPI.remove(delId); toast.success('Department deleted'); setDelId(null); load() }
    catch (e) { toast.error(e.message) }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Departments</div>
          <div className="page-subtitle">College departments & degree programmes</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Department</button>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>#</th><th>Department</th><th>Code</th><th>Degree</th><th>Semesters</th><th>Students</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-icon">🏛️</div>
                      <div className="empty-title">No departments yet</div>
                      <div className="empty-sub">Add college departments to enrol college students</div>
                    </div>
                  </td></tr>
                ) : rows.map((r, i) => (
                  <tr key={r.id}>
                    <td style={{ color:'var(--text-muted)' }}>{i+1}</td>
                    <td><strong>{r.departmentName}</strong><br/><span style={{ fontSize:11, color:'var(--text-muted)' }}>{r.description}</span></td>
                    <td><span className="badge badge-purple">{r.departmentCode}</span></td>
                    <td><span className="badge badge-blue">{r.degreeType}</span></td>
                    <td style={{ textAlign:'center' }}>{r.totalSemesters}</td>
                    <td><span className="badge badge-green">{r.totalStudents ?? 0}</span></td>
                    <td><div className="actions-cell">
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(r)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDelId(r.id)}>🗑️</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <Modal title={editId ? 'Edit Department' : 'Add Department'}
          onClose={() => setModal(false)} onSubmit={save} loading={saving}>
          <div className="form-grid">
            <Field label="Department Name" required error={errs.departmentName} span2>
              <Input value={form.departmentName} onChange={set('departmentName')}
                placeholder="e.g. Computer Science & Engineering" error={errs.departmentName} />
            </Field>
            <Field label="Department Code" required error={errs.departmentCode} hint="e.g. CS, MBA, ECE">
              <Input value={form.departmentCode} onChange={set('departmentCode')}
                placeholder="CS" error={errs.departmentCode}
                style={{ textTransform:'uppercase' }}
                onInput={e => e.target.value = e.target.value.toUpperCase()} />
            </Field>
            <Field label="Degree Type" required error={errs.degreeType}>
              <Select value={form.degreeType} onChange={set('degreeType')}>
                {DEGREE_TYPES.map(d => <option key={d}>{d}</option>)}
              </Select>
            </Field>
            <Field label="Total Semesters" required error={errs.totalSemesters}>
              <Select value={form.totalSemesters} onChange={set('totalSemesters')}>
                {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n}</option>)}
              </Select>
            </Field>
            <Field label="Description" span2>
              <Input value={form.description} onChange={set('description')}
                placeholder="Short description (optional)" />
            </Field>
          </div>
        </Modal>
      )}
      {delId && <ConfirmDialog message="Delete this department? All linked students will lose their department."
        onConfirm={doDelete} onCancel={() => setDelId(null)} />}
    </div>
  )
}