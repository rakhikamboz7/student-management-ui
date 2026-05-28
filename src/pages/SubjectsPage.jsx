import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { subjectAPI, classAPI } from '../services/api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { Field, Input, Select } from '../components/Field'

const BLANK = { subjectName:'', subjectCode:'', totalMarks:'', passingMarks:'', subjectType:'Theory', isElective:false, classId:'' }

export default function Subjects() {
  const [rows, setRows]       = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState(false)
  const [editId, setEditId]   = useState(null)
  const [form, setForm]       = useState(BLANK)
  const [errs, setErrs]       = useState({})
  const [saving, setSaving]   = useState(false)
  const [delId, setDelId]     = useState(null)
  const [filterCls, setFilter]= useState('')

  const load = () => {
    setLoading(true)
    Promise.all([subjectAPI.getAll(), classAPI.getAll()])
      .then(([s, c]) => { setRows(s.data); setClasses(c.data) })
      .catch(() => toast.error('Failed to load subjects'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const openAdd  = () => { setForm(BLANK); setErrs({}); setEditId(null); setModal(true) }
  const openEdit = r  => {
    setForm({ subjectName: r.subjectName, subjectCode: r.subjectCode,
      totalMarks: r.totalMarks, passingMarks: r.passingMarks,
      subjectType: r.subjectType, isElective: r.isElective, classId: r.classId })
    setErrs({}); setEditId(r.id); setModal(true)
  }

  const save = async () => {
    setSaving(true); setErrs({})
    try {
      const payload = { ...form, classId: Number(form.classId), totalMarks: Number(form.totalMarks), passingMarks: Number(form.passingMarks) }
      if (editId) { await subjectAPI.update(editId, payload); toast.success('Subject updated') }
      else        { await subjectAPI.create(payload);          toast.success('Subject created') }
      setModal(false); load()
    } catch (e) {
      if (e.errors && Object.keys(e.errors).length) setErrs(e.errors)
      else toast.error(e.message)
    } finally { setSaving(false) }
  }

  const doDelete = async () => {
    try { await subjectAPI.remove(delId); toast.success('Subject deleted'); setDelId(null); load() }
    catch (e) { toast.error(e.message) }
  }

  const handleFilter = async cls => {
    setFilter(cls)
    if (!cls) { load(); return }
    try { const r = await subjectAPI.getByClassName(cls); setRows(r.data) }
    catch { setRows([]) }
  }

  const typeBadge = t => {
    const map = { Theory:'badge-blue', Practical:'badge-green', Both:'badge-purple' }
    return <span className={`badge ${map[t]||'badge-gray'}`}>{t}</span>
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Subjects</div>
          <div className="page-subtitle">Subject catalogue per class</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Subject</button>
      </div>

      <div className="toolbar">
        <select className="filter-select" value={filterCls} onChange={e => handleFilter(e.target.value)}>
          <option value="">All Classes</option>
          {classes.map(c => <option key={c.id} value={c.className}>{c.className} – {c.section}</option>)}
        </select>
        <span style={{ marginLeft:'auto', fontSize:12, color:'var(--text-muted)' }}>{rows.length} subjects</span>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>#</th><th>Name</th><th>Code</th><th>Class</th><th>Total</th><th>Pass</th><th>Type</th><th>Elective</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={9}><div className="empty-state"><div className="empty-icon">📚</div><div className="empty-title">No subjects found</div></div></td></tr>
                ) : rows.map((r,i) => (
                  <tr key={r.id}>
                    <td style={{ color:'var(--text-muted)' }}>{i+1}</td>
                    <td><strong>{r.subjectName}</strong></td>
                    <td><code style={{ background:'var(--surface2)', padding:'2px 7px', borderRadius:4, fontSize:12 }}>{r.subjectCode}</code></td>
                    <td>{r.className} <span style={{ color:'var(--text-muted)' }}>§{r.section}</span></td>
                    <td>{r.totalMarks}</td>
                    <td>{r.passingMarks}</td>
                    <td>{typeBadge(r.subjectType)}</td>
                    <td><span className={`badge ${r.isElective?'badge-yellow':'badge-gray'}`}>{r.isElective?'Yes':'No'}</span></td>
                    <td><div className="actions-cell">
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(r)}>✏️</button>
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
        <Modal title={editId ? 'Edit Subject' : 'Add Subject'} onClose={() => setModal(false)} onSubmit={save} loading={saving}>
          <div className="form-grid">
            <Field label="Subject Name" required error={errs.subjectName} span2>
              <Input value={form.subjectName} onChange={set('subjectName')} placeholder="e.g. Mathematics" error={errs.subjectName} />
            </Field>
            <Field label="Subject Code" required error={errs.subjectCode} hint="e.g. MATH101">
              <Input value={form.subjectCode} onChange={set('subjectCode')} placeholder="MATH101" error={errs.subjectCode} />
            </Field>
            <Field label="Class" required error={errs.classId}>
              <Select value={form.classId} onChange={set('classId')} error={errs.classId}>
                <option value="">Select class</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.className} – {c.section}</option>)}
              </Select>
            </Field>
            <Field label="Total Marks" required error={errs.totalMarks}>
              <Input type="number" value={form.totalMarks} onChange={set('totalMarks')} placeholder="100" error={errs.totalMarks} />
            </Field>
            <Field label="Passing Marks" required error={errs.passingMarks}>
              <Input type="number" value={form.passingMarks} onChange={set('passingMarks')} placeholder="35" error={errs.passingMarks} />
            </Field>
            <Field label="Subject Type" required>
              <Select value={form.subjectType} onChange={set('subjectType')}>
                <option>Theory</option><option>Practical</option><option>Both</option>
              </Select>
            </Field>
            <Field label="Elective">
              <Select value={String(form.isElective)} onChange={e => setForm(p => ({ ...p, isElective: e.target.value === 'true' }))}>
                <option value="false">No</option><option value="true">Yes</option>
              </Select>
            </Field>
          </div>
        </Modal>
      )}
      {delId && <ConfirmDialog message="Delete this subject?" onConfirm={doDelete} onCancel={() => setDelId(null)} />}
    </div>
  )
}