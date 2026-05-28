import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { examAPI, classAPI, departmentAPI } from '../services/api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { Field, Input, Select } from '../components/Field'

const BLANK = { examName:'', examType:'Mid Term', examDate:'', academicYear:'', classId:'', departmentId:'', scope:'school' }
const EXAM_TYPES = ['Unit Test','Mid Term','Final','Board','Practice']

export default function Exams() {
  const [rows, setRows]           = useState([])
  const [classes, setClasses]     = useState([])
  const [departments, setDepts]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState(false)
  const [editId, setEditId]       = useState(null)
  const [form, setForm]           = useState(BLANK)
  const [errs, setErrs]           = useState({})
  const [saving, setSaving]       = useState(false)
  const [delId, setDelId]         = useState(null)
  const [yearFilter, setYearFilter] = useState('')

  const currentYear = new Date().getFullYear()
  const academicYears = Array.from({length:5}, (_,i) => {
    const y = currentYear - 2 + i
    return `${y}-${y+1}`
  })

  const load = () => {
    setLoading(true)
    Promise.all([examAPI.getAll(), classAPI.getAll(), departmentAPI.getAll()])
      .then(([e, c, d]) => { setRows(e.data); setClasses(c.data); setDepts(d.data) })
      .catch(() => toast.error('Failed to load exams'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const openAdd  = () => { setForm({ ...BLANK, academicYear: `${currentYear}-${currentYear+1}` }); setErrs({}); setEditId(null); setModal(true) }
  const openEdit = r  => {
    setForm({ examName: r.examName, examType: r.examType, examDate: r.examDate,
      academicYear: r.academicYear, classId: r.classId||'', departmentId: r.departmentId||'',
      scope: r.classId ? 'school' : 'college' })
    setErrs({}); setEditId(r.id); setModal(true)
  }

  const save = async () => {
    setSaving(true); setErrs({})
    try {
      const payload = {
        examName: form.examName, examType: form.examType, examDate: form.examDate, academicYear: form.academicYear,
        ...(form.scope === 'school' ? { classId: Number(form.classId) } : { classId: Number(form.departmentId) })
      }
      if (editId) { await examAPI.update(editId, payload); toast.success('Exam updated') }
      else        { await examAPI.create(payload);          toast.success('Exam scheduled') }
      setModal(false); load()
    } catch (e) {
      if (e.errors && Object.keys(e.errors).length) setErrs(e.errors)
      else toast.error(e.message)
    } finally { setSaving(false) }
  }

  const doDelete = async () => {
    try { await examAPI.remove(delId); toast.success('Exam deleted'); setDelId(null); load() }
    catch (e) { toast.error(e.message) }
  }

  const filtered = rows.filter(r => !yearFilter || r.academicYear === yearFilter)

  const typeBadge = t => {
    const m = { 'Unit Test':'badge-blue', 'Mid Term':'badge-yellow', 'Final':'badge-red', 'Board':'badge-purple', 'Practice':'badge-gray' }
    return <span className={`badge ${m[t]||'badge-gray'}`}>{t}</span>
  }

  const isUpcoming = d => new Date(d) >= new Date()

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Exams</div>
          <div className="page-subtitle">Schedule and manage examinations</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Schedule Exam</button>
      </div>

      <div className="toolbar">
        <select className="filter-select" value={yearFilter} onChange={e => setYearFilter(e.target.value)}>
          <option value="">All Academic Years</option>
          {academicYears.map(y => <option key={y}>{y}</option>)}
        </select>
        <span style={{ marginLeft:'auto', fontSize:12, color:'var(--text-muted)' }}>{filtered.length} exams</span>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Exam Name</th><th>Type</th><th>Class / Dept</th><th>Date</th><th>Academic Year</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7}>
                    <div className="empty-state"><div className="empty-icon">📝</div>
                      <div className="empty-title">No exams scheduled</div></div>
                  </td></tr>
                ) : filtered.map(r => (
                  <tr key={r.id}>
                    <td><strong>{r.examName}</strong></td>
                    <td>{typeBadge(r.examType)}</td>
                    <td>{r.className} <span style={{ color:'var(--text-muted)' }}>§{r.section}</span></td>
                    <td style={{ fontSize:13 }}>📅 {r.examDate}</td>
                    <td><span className="badge badge-gray">{r.academicYear}</span></td>
                    <td>
                      <span className={`badge ${isUpcoming(r.examDate)?'badge-blue':'badge-green'}`}>
                        {isUpcoming(r.examDate)?'Upcoming':'Completed'}
                      </span>
                    </td>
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
        <Modal title={editId ? 'Edit Exam' : 'Schedule Exam'} onClose={() => setModal(false)} onSubmit={save} loading={saving}
          submitLabel={editId ? 'Update Exam' : 'Schedule Exam'}>
          <div className="form-grid">
            <Field label="Exam Name" required error={errs.examName} span2>
              <Input value={form.examName} onChange={set('examName')} placeholder="e.g. Mathematics Mid Term – Class 10" error={errs.examName} />
            </Field>
            <Field label="Exam Type" required error={errs.examType}>
              <Select value={form.examType} onChange={set('examType')}>
                {EXAM_TYPES.map(t => <option key={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Exam Date" required error={errs.examDate}>
              <Input type="date" value={form.examDate} onChange={set('examDate')} error={errs.examDate} />
            </Field>
            <Field label="Academic Year" required error={errs.academicYear}>
              <Select value={form.academicYear} onChange={set('academicYear')}>
                <option value="">Select year</option>
                {academicYears.map(y => <option key={y}>{y}</option>)}
              </Select>
            </Field>
            <Field label="For Class" required error={errs.classId} span2>
              <Select value={form.classId} onChange={set('classId')} error={errs.classId}>
                <option value="">Select class</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.className} – Section {c.section}</option>)}
              </Select>
            </Field>
          </div>
        </Modal>
      )}
      {delId && <ConfirmDialog message="Delete this exam? All results linked to it will also be deleted."
        onConfirm={doDelete} onCancel={() => setDelId(null)} />}
    </div>
  )
}