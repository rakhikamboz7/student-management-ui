import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { parkingAPI, studentAPI } from '../services/api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { Field, Input, Select } from '../components/Field'

const BLANK = { studentId:'', hasVehicle:true, vehicleType:'', vehicleNumber:'', parkingSlot:'', parkingPassType:'Monthly', parkingPassActive:false }

const VEHICLE_TYPES = ['Bicycle','Scooter','Motorcycle','Car','Auto','Bus','Van','Other']

const vehicleIcon = t => ({ Bicycle:'🚲', Scooter:'🛵', Motorcycle:'🏍️', Car:'🚗', Auto:'🛺', Bus:'🚌', Van:'🚐', Other:'🚗' })[t] || '🚗'

export default function Parking() {
  const [rows, setRows]           = useState([])
  const [students, setStudents]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState(false)
  const [editId, setEditId]       = useState(null)
  const [form, setForm]           = useState(BLANK)
  const [errs, setErrs]           = useState({})
  const [saving, setSaving]       = useState(false)
  const [delId, setDelId]         = useState(null)
  const [vehicleFilter, setVFilter] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([parkingAPI.getAll(), studentAPI.getAll()])
      .then(([p, s]) => { setRows(p.data); setStudents(s.data) })
      .catch(() => toast.error('Failed to load parking data'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const openAdd  = () => { setForm(BLANK); setErrs({}); setEditId(null); setModal(true) }
  const openEdit = r  => {
    setForm({ studentId: r.studentId, hasVehicle: r.hasVehicle,
      vehicleType: r.vehicleType||'', vehicleNumber: r.vehicleNumber||'',
      parkingSlot: r.parkingSlot||'', parkingPassType: r.parkingPassType||'Monthly',
      parkingPassActive: r.parkingPassActive })
    setErrs({}); setEditId(r.id); setModal(true)
  }

  const save = async () => {
    setSaving(true); setErrs({})
    try {
      const payload = { ...form, studentId: Number(form.studentId) }
      if (editId) { await parkingAPI.update(editId, payload); toast.success('Parking record updated') }
      else        { await parkingAPI.create(payload);          toast.success('Parking record created') }
      setModal(false); load()
    } catch (e) {
      if (e.errors && Object.keys(e.errors).length) setErrs(e.errors)
      else toast.error(e.message)
    } finally { setSaving(false) }
  }

  const doDelete = async () => {
    try { await parkingAPI.remove(delId); toast.success('Parking record deleted'); setDelId(null); load() }
    catch (e) { toast.error(e.message) }
  }

  const filtered = rows.filter(r => !vehicleFilter || r.vehicleType === vehicleFilter)

  const vehicleCounts = VEHICLE_TYPES.reduce((acc, t) => {
    acc[t] = rows.filter(r => r.vehicleType === t).length
    return acc
  }, {})

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Parking</div>
          <div className="page-subtitle">Student vehicle registry & parking slot management</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Register Vehicle</button>
      </div>

      {/* Summary cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(140px,1fr))', gap:12, marginBottom:22 }}>
        <div className="stat-card" style={{ cursor:'pointer' }} onClick={() => setVFilter('')}>
          <div className="stat-label">Total Registered</div>
          <div className="stat-value" style={{ color:'var(--primary)' }}>{rows.length}</div>
        </div>
        {['Car','Scooter','Motorcycle','Bicycle'].map(t => (
          <div key={t} className="stat-card" style={{ cursor:'pointer' }}
            onClick={() => setVFilter(vehicleFilter===t?'':t)}>
            <div style={{ fontSize:24, marginBottom:4 }}>{vehicleIcon(t)}</div>
            <div className="stat-label">{t}s</div>
            <div className="stat-value" style={{ fontSize:22, color: vehicleFilter===t?'var(--primary)':'var(--text-primary)' }}>
              {vehicleCounts[t]||0}
            </div>
          </div>
        ))}
      </div>

      <div className="toolbar">
        <select className="filter-select" value={vehicleFilter} onChange={e => setVFilter(e.target.value)}>
          <option value="">All Vehicles</option>
          {VEHICLE_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
        {vehicleFilter && <button className="btn btn-ghost" onClick={() => setVFilter('')}>Clear filter</button>}
        <span style={{ marginLeft:'auto', fontSize:12, color:'var(--text-muted)' }}>{filtered.length} records</span>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Student</th><th>Roll No</th><th>Class</th><th>Vehicle</th><th>Vehicle No.</th><th>Slot</th><th>Pass Type</th><th>Pass Active</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9}>
                    <div className="empty-state"><div className="empty-icon">🚗</div>
                      <div className="empty-title">No parking records</div>
                      <div className="empty-sub">Register student vehicles to track parking</div>
                    </div>
                  </td></tr>
                ) : filtered.map(r => (
                  <tr key={r.id}>
                    <td><strong>{r.studentName}</strong></td>
                    <td><code style={{ background:'var(--surface2)',padding:'2px 6px',borderRadius:4,fontSize:12 }}>{r.rollNo}</code></td>
                    <td>{r.className}</td>
                    <td>
                      {r.hasVehicle
                        ? <span className="badge badge-blue">{vehicleIcon(r.vehicleType)} {r.vehicleType}</span>
                        : <span className="badge badge-gray">No Vehicle</span>}
                    </td>
                    <td>{r.vehicleNumber || <span style={{ color:'var(--text-muted)' }}>—</span>}</td>
                    <td>
                      {r.parkingSlot
                        ? <span className="badge badge-purple">{r.parkingSlot}</span>
                        : <span style={{ color:'var(--text-muted)' }}>—</span>}
                    </td>
                    <td>{r.parkingPassType || <span style={{ color:'var(--text-muted)' }}>—</span>}</td>
                    <td>
                      <span className={`badge ${r.parkingPassActive?'badge-green':'badge-red'}`}>
                        {r.parkingPassActive ? '✓ Active' : '✗ Inactive'}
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
        <Modal title={editId ? 'Edit Parking Record' : 'Register Vehicle'}
          onClose={() => setModal(false)} onSubmit={save} loading={saving}>
          <div className="form-grid">
            <Field label="Student" required error={errs.studentId} span2>
              <Select value={form.studentId} onChange={set('studentId')} error={errs.studentId} disabled={!!editId}>
                <option value="">Select student</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.rollNo}) – {s.className || s.departmentName}</option>)}
              </Select>
            </Field>

            <Field label="Does the student bring a vehicle?" required span2>
              <div style={{ display:'flex', gap:10 }}>
                {[[true,'Yes, has vehicle'],[false,'No vehicle']].map(([v,l]) => (
                  <label key={String(v)} style={{
                    flex:1, display:'flex', alignItems:'center', gap:8, padding:'10px 14px',
                    border:`2px solid ${form.hasVehicle===v?'var(--primary)':'var(--border)'}`,
                    borderRadius:8, cursor:'pointer',
                    background: form.hasVehicle===v ? 'var(--primary-light)' : 'var(--surface2)'
                  }}>
                    <input type="radio" name="hasVehicle" checked={form.hasVehicle===v}
                      onChange={() => setForm(p => ({ ...p, hasVehicle: v, vehicleType:'', vehicleNumber:'' }))}
                      style={{ accentColor:'var(--primary)' }} />
                    <span style={{ fontWeight:600, fontSize:13 }}>{l}</span>
                  </label>
                ))}
              </div>
            </Field>

            {form.hasVehicle && <>
              <Field label="Vehicle Type" required error={errs.vehicleType}>
                <Select value={form.vehicleType} onChange={set('vehicleType')} error={errs.vehicleType}>
                  <option value="">Select type</option>
                  {VEHICLE_TYPES.map(t => <option key={t}>{vehicleIcon(t)} {t}</option>)}
                </Select>
              </Field>
              <Field label="Vehicle Number" error={errs.vehicleNumber} hint="e.g. DL01AB1234">
                <Input value={form.vehicleNumber} onChange={set('vehicleNumber')} placeholder="DL01AB1234"
                  style={{ textTransform:'uppercase' }} onInput={e => e.target.value = e.target.value.toUpperCase()}
                  error={errs.vehicleNumber} />
              </Field>
              <Field label="Parking Slot" hint="e.g. A-12, B-05">
                <Input value={form.parkingSlot} onChange={set('parkingSlot')} placeholder="A-12" />
              </Field>
              <Field label="Pass Type" required>
                <Select value={form.parkingPassType} onChange={set('parkingPassType')}>
                  <option>Daily</option><option>Monthly</option><option>Annual</option>
                </Select>
              </Field>
              <Field label="Pass Active">
                <Select value={String(form.parkingPassActive)} onChange={e => setForm(p => ({ ...p, parkingPassActive: e.target.value==='true' }))}>
                  <option value="true">Active</option><option value="false">Inactive</option>
                </Select>
              </Field>
            </>}
          </div>
        </Modal>
      )}
      {delId && <ConfirmDialog message="Remove this parking record?" onConfirm={doDelete} onCancel={() => setDelId(null)} />}
    </div>
  )
}