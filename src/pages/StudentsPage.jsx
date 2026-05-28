import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { studentAPI, classAPI, departmentAPI } from '../services/api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { Field, Input, Select } from '../components/Field'

const BLANK = {
  name:'', rollNo:'', dateOfBirth:'', gender:'', studentType:'School',
  phoneNumber:'', email:'', address:'', guardianName:'', guardianPhone:'',
  isActive: true,
  // School
  classId:'',
  // College
  departmentId:'', degreeName:'', degreeType:'', specialization:'', currentSemester:'', graduationYear:''
}

const DEGREE_TYPES = ['B.Tech','B.Sc','B.Com','B.A','BBA','MBA','MCA','M.Tech','M.Sc','Ph.D','Diploma','Other']

export default function Students() {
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
  const [search, setSearch]       = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([studentAPI.getAll(), classAPI.getAll(), departmentAPI.getAll()])
      .then(([s, c, d]) => { setRows(s.data); setClasses(c.data); setDepts(d.data) })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const openAdd = () => { setForm(BLANK); setErrs({}); setEditId(null); setModal(true) }
  const openEdit = s => {
    setForm({
      name: s.name, rollNo: s.rollNo, dateOfBirth: s.dateOfBirth||'',
      gender: s.gender, studentType: s.studentType,
      phoneNumber: s.phoneNumber, email: s.email||'', address: s.address,
      guardianName: s.guardianName, guardianPhone: s.guardianPhone,
      isActive: s.isActive,
      classId: s.classId||'',
      departmentId: s.departmentId||'', degreeName: s.degreeName||'',
      degreeType: s.degreeType||'', specialization: s.specialization||'',
      currentSemester: s.currentSemester||'', graduationYear: s.graduationYear||''
    })
    setErrs({}); setEditId(s.id); setModal(true)
  }

  const save = async () => {
    setSaving(true); setErrs({})
    try {
      const isSchool = form.studentType === 'School'
      const payload = {
        name: form.name, rollNo: form.rollNo, dateOfBirth: form.dateOfBirth,
        gender: form.gender, studentType: form.studentType,
        phoneNumber: form.phoneNumber, email: form.email, address: form.address,
        guardianName: form.guardianName, guardianPhone: form.guardianPhone,
        isActive: form.isActive,
        ...(isSchool
          ? { classId: Number(form.classId) }
          : {
              departmentId: Number(form.departmentId),
              degreeName: form.degreeName, degreeType: form.degreeType,
              specialization: form.specialization,
              currentSemester: form.currentSemester ? Number(form.currentSemester) : null,
              graduationYear: form.graduationYear ? Number(form.graduationYear) : null
            })
      }
      if (editId) { await studentAPI.update(editId, payload); toast.success('Student updated') }
      else        { await studentAPI.create(payload);          toast.success('Student enrolled') }
      setModal(false); load()
    } catch (e) {
      if (e.errors && Object.keys(e.errors).length) setErrs(e.errors)
      else toast.error(e.message)
    } finally { setSaving(false) }
  }

  const doDelete = async () => {
    try { await studentAPI.remove(delId); toast.success('Student deleted'); setDelId(null); load() }
    catch (e) { toast.error(e.message) }
  }

  const handleSearch = async () => {
    if (!search.trim()) { load(); return }
    try { const r = await studentAPI.getByRollNo(search.trim()); setRows([r.data]) }
    catch { setRows([]) }
  }

  const handleTypeFilter = val => {
    setTypeFilter(val)
    if (!val) { load(); return }
    setRows(prev => prev.filter(s => s.studentType === val))
    studentAPI.getAll().then(r => setRows(r.data.filter(s => s.studentType === val)))
  }

  const selectedDept = departments.find(d => d.id === Number(form.departmentId))

  const filtered = rows.filter(r =>
    (!typeFilter || r.studentType === typeFilter)
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Students</div>
          <div className="page-subtitle">Manage school & college student records</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Enrol Student</button>
      </div>

      {/* Type tabs */}
      <div style={{ display:'flex', gap:8, marginBottom:18 }}>
        {[['','All',rows.length],['School','School 🏫', rows.filter(r=>r.studentType==='School').length],['College','College 🏛️',rows.filter(r=>r.studentType==='College').length]].map(([v,l,c]) => (
          <button key={v} onClick={() => handleTypeFilter(v)}
            style={{
              padding:'7px 18px', borderRadius:20, border:'1.5px solid',
              borderColor: typeFilter===v ? 'var(--primary)' : 'var(--border)',
              background: typeFilter===v ? 'var(--primary)' : 'var(--surface)',
              color: typeFilter===v ? '#fff' : 'var(--text-secondary)',
              fontWeight: typeFilter===v ? 700 : 400, cursor:'pointer', fontSize:13,
              fontFamily:'inherit', transition:'all 0.15s'
            }}>
            {l} <span style={{ opacity:0.75, fontSize:11 }}>({c})</span>
          </button>
        ))}
        <div className="search-box" style={{ marginLeft:'auto' }}>
          <span className="search-icon">🔍</span>
          <input placeholder="Search by Roll No..."
            value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key==='Enter' && handleSearch()} />
        </div>
        <button className="btn btn-secondary" onClick={handleSearch}>Search</button>
        <button className="btn btn-ghost" onClick={() => { setSearch(''); setTypeFilter(''); load() }}>Clear</button>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th><th>Name</th><th>Roll No</th><th>Class / Department</th>
                  <th>Phone</th><th>Guardian</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-icon">🎓</div>
                      <div className="empty-title">No students found</div>
                      <div className="empty-sub">Try a different filter or enrol a new student</div>
                    </div>
                  </td></tr>
                ) : filtered.map(s => (
                  <tr key={s.id}>
                    <td>
                      <span className={`badge ${s.studentType==='School'?'badge-blue':'badge-purple'}`}>
                        {s.studentType==='School'?'🏫':'🏛️'} {s.studentType}
                      </span>
                    </td>
                    <td>
                      <strong>{s.name}</strong>
                      {s.email && <><br/><span style={{ fontSize:11,color:'var(--text-muted)' }}>{s.email}</span></>}
                    </td>
                    <td><code style={{ background:'var(--surface2)',padding:'2px 7px',borderRadius:4,fontSize:12 }}>{s.rollNo}</code></td>
                    <td>
                      {s.studentType==='School'
                        ? <><strong>{s.className}</strong> <span style={{ color:'var(--text-muted)' }}>§{s.section}</span></>
                        : <><strong>{s.departmentName}</strong><br/>
                            <span style={{ fontSize:11,color:'var(--text-muted)' }}>{s.degreeType} · Sem {s.currentSemester}</span></>
                      }
                    </td>
                    <td style={{ fontSize:13 }}>{s.phoneNumber}</td>
                    <td style={{ fontSize:12 }}>
                      {s.guardianName}<br/>
                      <span style={{ color:'var(--text-muted)' }}>{s.guardianPhone}</span>
                    </td>
                    <td>
                      <span className={`badge ${s.isActive?'badge-green':'badge-red'}`}>
                        {s.isActive?'Active':'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn btn-warning btn-sm" onClick={() => openEdit(s)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelId(s.id)}>🗑️</button>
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
        <Modal title={editId ? 'Edit Student' : 'Enrol New Student'}
          onClose={() => setModal(false)} onSubmit={save} loading={saving}
          submitLabel={editId ? 'Update Student' : 'Enrol Student'}>
          <div className="form-grid">

            {/* ── Student Type selector ── */}
            <Field label="Student Type" required span2>
              <div style={{ display:'flex', gap:10 }}>
                {['School','College'].map(t => (
                  <label key={t} style={{
                    flex:1, display:'flex', alignItems:'center', gap:10, padding:'12px 16px',
                    border:`2px solid ${form.studentType===t?'var(--primary)':'var(--border)'}`,
                    borderRadius:8, cursor:'pointer',
                    background: form.studentType===t ? 'var(--primary-light)' : 'var(--surface2)',
                    transition:'all 0.15s'
                  }}>
                    <input type="radio" name="studentType" value={t}
                      checked={form.studentType===t}
                      onChange={e => setForm(p => ({ ...p, studentType: e.target.value, classId:'', departmentId:'' }))}
                      style={{ accentColor:'var(--primary)' }} />
                    <span style={{ fontSize:20 }}>{t==='School'?'🏫':'🏛️'}</span>
                    <div>
                      <div style={{ fontWeight:600, fontSize:13 }}>{t} Student</div>
                      <div style={{ fontSize:11, color:'var(--text-muted)' }}>
                        {t==='School'?'Classes 1st–12th':'Degree / Diploma programmes'}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </Field>

            {/* ── Personal ── */}
            <div className="form-section">Personal Details</div>
            <Field label="Full Name" required error={errs.name}>
              <Input value={form.name} onChange={set('name')} placeholder="e.g. Rahul Sharma" error={errs.name} />
            </Field>
            <Field label="Roll Number" required error={errs.rollNo} hint="Format: SCH001 or CLG001">
              <Input value={form.rollNo} onChange={set('rollNo')} placeholder="SCH001"
                error={errs.rollNo} style={{ textTransform:'uppercase' }}
                onInput={e => e.target.value = e.target.value.toUpperCase()} />
            </Field>
            <Field label="Date of Birth" required error={errs.dateOfBirth}>
              <Input type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} error={errs.dateOfBirth} />
            </Field>
            <Field label="Gender" required error={errs.gender}>
              <Select value={form.gender} onChange={set('gender')} error={errs.gender}>
                <option value="">Select gender</option>
                <option>Male</option><option>Female</option><option>Other</option>
              </Select>
            </Field>

            {/* ── School-specific ── */}
            {form.studentType === 'School' && <>
              <div className="form-section">Class Assignment</div>
              <Field label="Assign Class" required error={errs.classId} span2>
                <Select value={form.classId} onChange={set('classId')} error={errs.classId}>
                  <option value="">Select class section</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.className} – Section {c.section}{c.roomNumber?' ('+c.roomNumber+')':''}</option>)}
                </Select>
              </Field>
            </>}

            {/* ── College-specific ── */}
            {form.studentType === 'College' && <>
              <div className="form-section">College / Programme Details</div>
              <Field label="Department" required error={errs.departmentId} span2>
                <Select value={form.departmentId} onChange={set('departmentId')} error={errs.departmentId}>
                  <option value="">Select department</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.departmentName} ({d.departmentCode}) – {d.degreeType}</option>)}
                </Select>
              </Field>
              <Field label="Degree Name" required error={errs.degreeName} hint="e.g. Bachelor of Technology">
                <Input value={form.degreeName} onChange={set('degreeName')} placeholder="Bachelor of Technology" error={errs.degreeName} />
              </Field>
              <Field label="Degree Type" required error={errs.degreeType}>
                <Select value={form.degreeType} onChange={set('degreeType')} error={errs.degreeType}>
                  <option value="">Select degree type</option>
                  {DEGREE_TYPES.map(d => <option key={d}>{d}</option>)}
                </Select>
              </Field>
              <Field label="Specialization / Branch" error={errs.specialization} hint="e.g. Artificial Intelligence">
                <Input value={form.specialization} onChange={set('specialization')} placeholder="e.g. Data Science" error={errs.specialization} />
              </Field>
              <Field label="Current Semester" error={errs.currentSemester}>
                <Select value={form.currentSemester} onChange={set('currentSemester')}>
                  <option value="">Select semester</option>
                  {(selectedDept ? Array.from({length: selectedDept.totalSemesters}, (_,i)=>i+1) : [1,2,3,4,5,6,7,8])
                    .map(n => <option key={n} value={n}>Semester {n}</option>)}
                </Select>
              </Field>
              <Field label="Expected Graduation Year" error={errs.graduationYear}>
                <Input type="number" value={form.graduationYear} onChange={set('graduationYear')}
                  placeholder={new Date().getFullYear() + 4} min={2024} max={2040} />
              </Field>
            </>}

            {/* ── Contact ── */}
            <div className="form-section">Contact & Guardian</div>
            <Field label="Phone Number" required error={errs.phoneNumber} hint="10-digit Indian mobile">
              <Input value={form.phoneNumber} onChange={set('phoneNumber')} placeholder="9876543210" error={errs.phoneNumber} />
            </Field>
            <Field label="Email" error={errs.email}>
              <Input type="email" value={form.email} onChange={set('email')} placeholder="student@example.com" error={errs.email} />
            </Field>
            <Field label="Address" required error={errs.address} span2>
              <Input value={form.address} onChange={set('address')} placeholder="Full residential address" error={errs.address} />
            </Field>
            <Field label="Guardian Name" required error={errs.guardianName}>
              <Input value={form.guardianName} onChange={set('guardianName')} placeholder="Parent / Guardian" error={errs.guardianName} />
            </Field>
            <Field label="Guardian Phone" required error={errs.guardianPhone}>
              <Input value={form.guardianPhone} onChange={set('guardianPhone')} placeholder="9876543210" error={errs.guardianPhone} />
            </Field>
            {editId && (
              <Field label="Status">
                <Select value={String(form.isActive)} onChange={e => setForm(p => ({ ...p, isActive: e.target.value==='true' }))}>
                  <option value="true">Active</option><option value="false">Inactive</option>
                </Select>
              </Field>
            )}
          </div>
        </Modal>
      )}
      {delId && <ConfirmDialog message="Permanently delete this student and all associated records?"
        onConfirm={doDelete} onCancel={() => setDelId(null)} />}
    </div>
  )
}