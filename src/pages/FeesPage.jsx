import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { feesAPI, studentAPI } from '../services/api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { Field, Input, Select } from '../components/Field'

const BLANK = { studentId:'', totalFees:'', submittedFees:'', feeCategory:'Annual', dueDate:'', lastPaymentDate:'', remarks:'' }

const statusBadge = s => {
  const map = { Paid:'badge-green', Partial:'badge-yellow', Pending:'badge-red', Overdue:'badge-red' }
  return <span className={`badge ${map[s]||'badge-gray'}`}>{s||'—'}</span>
}

export default function Fees() {
  const [rows, setRows]         = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [editId, setEditId]     = useState(null)
  const [form, setForm]         = useState(BLANK)
  const [errs, setErrs]         = useState({})
  const [saving, setSaving]     = useState(false)
  const [delId, setDelId]       = useState(null)
  const [filterStatus, setFilterStatus] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([feesAPI.getAll(), studentAPI.getAll()])
      .then(([f, s]) => { setRows(f.data); setStudents(s.data) })
      .catch(() => toast.error('Failed to load fees'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const openAdd  = () => { setForm(BLANK); setErrs({}); setEditId(null); setModal(true) }
  const openEdit = r  => {
    setForm({ studentId: r.studentId, totalFees: r.totalFees, submittedFees: r.submittedFees,
      feeCategory: r.feeCategory, dueDate: r.dueDate || '', lastPaymentDate: r.lastPaymentDate || '', remarks: r.remarks || '' })
    setErrs({}); setEditId(r.id); setModal(true)
  }

  const save = async () => {
    setSaving(true); setErrs({})
    try {
      const payload = { ...form, studentId: Number(form.studentId), totalFees: Number(form.totalFees), submittedFees: Number(form.submittedFees) }
      if (editId) { await feesAPI.update(editId, payload); toast.success('Fees updated') }
      else        { await feesAPI.create(payload);          toast.success('Fees record created') }
      setModal(false); load()
    } catch (e) {
      if (e.errors && Object.keys(e.errors).length) setErrs(e.errors)
      else toast.error(e.message)
    } finally { setSaving(false) }
  }

  const doDelete = async () => {
    try { await feesAPI.remove(delId); toast.success('Fees record deleted'); setDelId(null); load() }
    catch (e) { toast.error(e.message) }
  }

  const handleFilterStatus = async s => {
    setFilterStatus(s)
    if (!s) { load(); return }
    try { const r = await feesAPI.getByStatus(s); setRows(r.data) }
    catch { setRows([]) }
  }

  const fmt = n => n != null ? `₹${Number(n).toLocaleString('en-IN')}` : '—'

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Fees</div>
          <div className="page-subtitle">Fee collection and pending tracking</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Fees Record</button>
      </div>

      <div className="toolbar">
        <select className="filter-select" value={filterStatus} onChange={e => handleFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option>Paid</option><option>Partial</option><option>Pending</option><option>Overdue</option>
        </select>
        <span style={{ marginLeft:'auto', fontSize:12, color:'var(--text-muted)' }}>{rows.length} records</span>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Student</th><th>Roll No</th><th>Class</th><th>Category</th><th>Total</th><th>Submitted</th><th>Pending</th><th>Status</th><th>Due Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={10}><div className="empty-state"><div className="empty-icon">💰</div><div className="empty-title">No fees records found</div></div></td></tr>
                ) : rows.map(r => (
                  <tr key={r.id}>
                    <td><strong>{r.studentName}</strong></td>
                    <td><code style={{ background:'var(--surface2)', padding:'2px 6px', borderRadius:4, fontSize:12 }}>{r.rollNo}</code></td>
                    <td>{r.className}</td>
                    <td><span className="badge badge-blue">{r.feeCategory}</span></td>
                    <td style={{ fontWeight:600 }}>{fmt(r.totalFees)}</td>
                    <td style={{ color:'var(--success)' }}>{fmt(r.submittedFees)}</td>
                    <td style={{ color: r.pendingFees > 0 ? 'var(--danger)':'var(--success)', fontWeight:600 }}>{fmt(r.pendingFees)}</td>
                    <td>{statusBadge(r.paymentStatus)}</td>
                    <td style={{ fontSize:12 }}>{r.dueDate}</td>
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
        <Modal title={editId ? 'Edit Fees Record' : 'Add Fees Record'} onClose={() => setModal(false)} onSubmit={save} loading={saving}>
          <div className="form-grid">
            <Field label="Student" required error={errs.studentId} span2>
              <Select value={form.studentId} onChange={set('studentId')} error={errs.studentId} disabled={!!editId}>
                <option value="">Select student</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.rollNo})</option>)}
              </Select>
            </Field>
            <Field label="Total Fees (₹)" required error={errs.totalFees}>
              <Input type="number" value={form.totalFees} onChange={set('totalFees')} placeholder="10000" error={errs.totalFees} />
            </Field>
            <Field label="Submitted Fees (₹)" required error={errs.submittedFees}>
              <Input type="number" value={form.submittedFees} onChange={set('submittedFees')} placeholder="5000" error={errs.submittedFees} />
            </Field>
            <Field label="Fee Category" required error={errs.feeCategory}>
              <Select value={form.feeCategory} onChange={set('feeCategory')}>
                <option>Annual</option><option>Monthly</option><option>Semester</option>
              </Select>
            </Field>
            <Field label="Due Date" required error={errs.dueDate}>
              <Input type="date" value={form.dueDate} onChange={set('dueDate')} error={errs.dueDate} />
            </Field>
            <Field label="Last Payment Date">
              <Input type="date" value={form.lastPaymentDate} onChange={set('lastPaymentDate')} />
            </Field>
            <Field label="Remarks" span2>
              <Input value={form.remarks} onChange={set('remarks')} placeholder="Optional notes" />
            </Field>
          </div>
        </Modal>
      )}
      {delId && <ConfirmDialog message="Delete this fees record?" onConfirm={doDelete} onCancel={() => setDelId(null)} />}
    </div>
  )
}