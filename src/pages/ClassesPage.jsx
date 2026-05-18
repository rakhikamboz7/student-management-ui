import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { classAPI } from '../services/api';
import ClassFormModal from '../components/ClassFormModal';
import ConfirmModal from '../components/ConfirmModal';

export default function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [deletingClass, setDeletingClass] = useState(null);
  const [serverError, setServerError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await classAPI.getAll();
      setClasses(res.data);
    } catch {
      toast.error('Failed to load classes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setEditingClass(null); setServerError(''); setShowForm(true); };
  const openEdit = (c) => { setEditingClass(c); setServerError(''); setShowForm(true); };
  const openDelete = (c) => setDeletingClass(c);

  const handleSave = async (data) => {
    setSaving(true);
    setServerError('');
    try {
      if (editingClass) {
        await classAPI.update(editingClass.id, data);
        toast.success('Class updated!');
      } else {
        await classAPI.create(data);
        toast.success('Class created!');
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
      await classAPI.delete(deletingClass.id);
      toast.success('Class deleted');
      setDeletingClass(null);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed — class may have students');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Classes</h1>
          <p className="page-subtitle">Manage available classes</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Class</button>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <p className="stat-label">Total Classes</p>
          <p className="stat-value accent">{classes.length}</p>
        </div>
      </div>

      <div className="table-container">
        {loading ? (
          <div className="spinner" />
        ) : classes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"></div>
            <p>No classes yet. Add one to get started.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Class Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.map(c => (
                <tr key={c.id}>
                  <td style={{ color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{c.id}</td>
                  <td><span className="class-badge" style={{ fontSize: 14, padding: '5px 14px' }}>{c.className}</span></td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-secondary btn-icon" onClick={() => openEdit(c)} title="Edit">✏️</button>
                      <button className="btn btn-danger btn-icon" onClick={() => openDelete(c)} title="Delete">🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <ClassFormModal
          cls={editingClass}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
          loading={saving}
          serverError={serverError}
        />
      )}

      {deletingClass && (
        <ConfirmModal
          title="Delete Class"
          message={`Are you sure you want to delete <strong>${deletingClass.className}</strong>? Students in this class may be affected.`}
          onConfirm={handleDelete}
          onClose={() => setDeletingClass(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
