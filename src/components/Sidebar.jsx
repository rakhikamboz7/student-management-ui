import React from 'react'

const NAV = [
  { key: 'dashboard',   label: 'Dashboard',      icon: '⊞',  desc: 'Overview' },
  { key: 'classes',     label: 'Classes',        icon: '🏫', desc: 'Manage classes' },
  { key: 'departments', label: 'Departments',    icon: '🏢', desc: 'Academic departments' },
  { key: 'students',    label: 'Students',       icon: '🎓', desc: 'Student records' },
  { key: 'subjects',    label: 'Subjects',       icon: '📚', desc: 'Subject catalogue' },
  { key: 'fees',        label: 'Fees',           icon: '💰', desc: 'Fee management' },
  { key: 'parking',     label: 'Parking',        icon: '🚗', desc: 'Vehicle registry' },
  { key: 'exams',       label: 'Exams',          icon: '📝', desc: 'Exam schedule' },
  { key: 'results',     label: 'Exam Results',   icon: '📊', desc: 'Result cards' },
]

export default function Sidebar({ active, onNav }) {
  return (
    <aside style={{
      width: 232, background: 'var(--sidebar-bg)', color: 'var(--sidebar-text)',
      display: 'flex', flexDirection: 'column', minHeight: '100vh',
      position: 'sticky', top: 0, flexShrink: 0, borderRight: '1px solid var(--sidebar-border)'
    }}>
      {/* Brand */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--sidebar-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 700, color: '#fff', flexShrink: 0
          }}>S</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', letterSpacing: '-0.2px' }}>SchoolMS</div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>Management System</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 10px', overflowY: 'auto' }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.8px', color: '#334155',
          padding: '12px 10px 6px', textTransform: 'uppercase' }}>Menu</div>
        {NAV.map(item => {
          const isActive = active === item.key
          return (
            <button key={item.key} onClick={() => onNav(item.key)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                background: isActive ? 'var(--sidebar-active-bg)' : 'transparent',
                color: isActive ? 'var(--sidebar-active-text)' : 'var(--sidebar-text)',
                fontWeight: isActive ? 600 : 400, fontSize: 13.5,
                marginBottom: 2, transition: 'all 0.12s', textAlign: 'left',
                fontFamily: 'inherit'
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--sidebar-hover-bg)' }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
            >
              <span style={{ fontSize: 16, width: 22, textAlign: 'center' }}>{item.icon}</span>
              <span>{item.label}</span>
              {isActive && (
                <span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%',
                  background: 'var(--sidebar-active-text)', flexShrink: 0 }} />
              )}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '14px 18px', borderTop: '1px solid var(--sidebar-border)',
        fontSize: 11, color: '#334155', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%',
          background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>A</div>
        <div>
          <div style={{ color: '#94a3b8', fontWeight: 600 }}>Admin</div>
          <div style={{ color: '#475569' }}>v1.0.0</div>
        </div>
      </div>
    </aside>
  )
}