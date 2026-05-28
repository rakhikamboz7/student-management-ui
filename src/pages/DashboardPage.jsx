import React, { useEffect, useState } from 'react'
import { studentAPI, classAPI, feesAPI, resultAPI } from '../services/api'

function StatCard({ icon, label, value, color, bg, desc }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div>
          <div className="stat-label">{label}</div>
          <div className="stat-value" style={{ color }}>{value}</div>
        </div>
        <div className="stat-icon" style={{ background: bg, fontSize: 20 }}>{icon}</div>
      </div>
      {desc && <div className="stat-desc">{desc}</div>}
    </div>
  )
}

export default function Dashboard({ onNav }) {
  const [stats, setStats] = useState({ students: '—', classes: '—', pending: '—', results: '—' })

  useEffect(() => {
    Promise.allSettled([
      studentAPI.getAll(),
      classAPI.getAll(),
      feesAPI.getByStatus('Pending'),
      resultAPI.getAll()
    ]).then(([s, c, f, r]) => {
      setStats({
        students: s.status === 'fulfilled' ? s.value.data.length : '—',
        classes:  c.status === 'fulfilled' ? c.value.data.length : '—',
        pending:  f.status === 'fulfilled' ? f.value.data.length : '—',
        results:  r.status === 'fulfilled' ? r.value.data.length : '—',
      })
    })
  }, [])

  const quickLinks = [
    { key: 'students', icon: '🎓', label: 'Add Student',   color: '#7c3aed' },
    { key: 'classes',  icon: '🏫', label: 'Add Class',     color: '#0284c7' },
    { key: 'fees',     icon: '💰', label: 'Record Fees',   color: '#059669' },
    { key: 'results',  icon: '📊', label: 'Add Result',    color: '#d97706' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Welcome back, Admin — here's what's going on today</div>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard icon="🎓" label="Total Students" value={stats.students}
          color="#7c3aed" bg="#ede9fe" desc="Enrolled across all classes" />
        <StatCard icon="🏫" label="Total Classes"  value={stats.classes}
          color="#0284c7" bg="#dbeafe" desc="Active class sections" />
        <StatCard icon="💰" label="Fees Pending"   value={stats.pending}
          color="#d97706" bg="#fef3c7" desc="Students with outstanding fees" />
        <StatCard icon="📊" label="Exam Results"   value={stats.results}
          color="#059669" bg="#d1fae5" desc="Result entries logged" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Quick Access */}
        <div className="card">
          <div className="card-header"><span className="card-title">⚡ Quick Actions</span></div>
          <div className="card-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {quickLinks.map(l => (
              <button key={l.key} onClick={() => onNav(l.key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px',
                  borderRadius: 10, border: `1.5px solid ${l.color}22`,
                  background: `${l.color}08`, cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: 13, fontWeight: 600, color: l.color, transition: 'all 0.15s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = `${l.color}15`}
                onMouseLeave={e => e.currentTarget.style.background = `${l.color}08`}
              >
                <span style={{ fontSize: 22 }}>{l.icon}</span>
                {l.label}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}