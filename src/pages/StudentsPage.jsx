import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { studentAPI, classAPI } from '../services/api';
import StudentFormModal from '../components/StudentFormModal';
import ConfirmModal from '../components/ConfirmModal';

  
export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
    console.log("CLASSES VALUE:", classes);
  console.log("TYPE:", typeof classes);
  console.log("IS ARRAY:", Array.isArray(classes));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [serverError, setServerError] = useState('');

  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [rollSearch, setRollSearch] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([studentAPI.getAll(), classAPI.getAll()]);
      setStudents(sRes.data);
      setClasses(cRes.data);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setEditingStudent(null); setServerError(''); setShowForm(true); };
  const openEdit = (s) => { setEditingStudent(s); setServerError(''); setShowForm(true); };
  const openDelete = (s) => setDeletingStudent(s);

  const handleSave = async (data) => {
    setSaving(true);
    setServerError('');
    try {
      if (editingStudent) {
        await studentAPI.update(editingStudent.id, data);
        toast.success('Student updated!');
      } else {
        await studentAPI.create(data);
        toast.success('Student added!');
      }
      setShowForm(false);
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong';
      setServerError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await studentAPI.delete(deletingStudent.id);
      toast.success('Student deleted');
      setDeletingStudent(null);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const handleRollSearch = async () => {
    if (!rollSearch.trim()) { fetchAll(); return; }
    setLoading(true);
    try {
      const res = await studentAPI.getByRollNo(rollSearch.trim().toUpperCase());
      setStudents([res.data]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Not found');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClassFilter = async (cls) => {
    setFilterClass(cls);
    if (!cls) { fetchAll(); return; }
    setLoading(true);
    try {
      const res = await studentAPI.getByClass(cls);
      setStudents(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to filter');
    } finally {
      setLoading(false);
    }
  };

  const displayed = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">Manage all enrolled students</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Student</button>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <p className="stat-label">Total Students</p>
          <p className="stat-value accent">{students.length}</p>
        </div>
        {Array.isArray(classes) && classes.map(c => (
          <div className="stat-card" key={c.id}>
            <p className="stat-label">{c.className}</p>
            <p className="stat-value">{students.filter(s => s.className === c.className).length}</p>
          </div>
        ))}
      </div>

      <div className="search-bar">
        <input placeholder="Search by name or roll no…" value={search}
          onChange={e => setSearch(e.target.value)} style={{ flex: 2 }} />
        <select className="form-control" style={{ flex: 1, minWidth: 130 }}
          value={filterClass} onChange={e => handleClassFilter(e.target.value)}>
          <option value="">All Classes</option>
          {classes.map(c => <option key={c.id} value={c.className}>{c.className}</option>)}
        </select>
        <input placeholder="Roll No exact search…" value={rollSearch}
          onChange={e => setRollSearch(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && handleRollSearch()}
          style={{ flex: 1, minWidth: 160 }} />
        <button className="btn btn-secondary" onClick={handleRollSearch}>Search Roll</button>
        <button className="btn btn-secondary" onClick={() => { setSearch(''); setRollSearch(''); setFilterClass(''); fetchAll(); }}>Reset</button>
      </div>

      <div className="table-container">
        {loading ? (
          <div className="spinner" />
        ) : displayed.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"></div>
            <p>No students found</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Roll Number</th>
                <th>Class</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{s.id}</td>
                  <td><strong>{s.name}</strong></td>
                  <td><span className="roll-badge">{s.rollNo}</span></td>
                  <td><span className="class-badge">{s.className}</span></td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-secondary btn-icon" onClick={() => openEdit(s)} title="Edit">✏️</button>
                      <button className="btn btn-danger btn-icon" onClick={() => openDelete(s)} title="Delete">🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <StudentFormModal
          student={editingStudent}
          classes={classes}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
          loading={saving}
          serverError={serverError}
        />
      )}

      {deletingStudent && (
        <ConfirmModal
          title="Delete Student"
          message={`Are you sure you want to delete <strong>${deletingStudent.name}</strong> (${deletingStudent.rollNo})? This cannot be undone.`}
          onConfirm={handleDelete}
          onClose={() => setDeletingStudent(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
