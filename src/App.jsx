import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import StudentsPage from './pages/StudentsPage';
import ClassesPage from './pages/ClassesPage';

import './App.css';

function App() {

  const [activePage, setActivePage] = useState('students');

  return (
    <div className="app">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500
        }}
      />

      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">🎓</span>
          <span className="brand-name">StuTrack</span>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activePage === 'students' ? 'active' : ''}`}
            onClick={() => setActivePage('students')}
          >
            <span className="nav-icon"></span>
            Students
          </button>

          <button
            className={`nav-item ${activePage === 'classes' ? 'active' : ''}`}
            onClick={() => setActivePage('classes')}
          ><span className="nav-icon"></span>
            Classes
          </button>

        </nav>      

      </aside>

      <main className="main-content">
        {activePage === 'students' && <StudentsPage />}
        {activePage === 'classes' && <ClassesPage />}
      </main>

    </div>
  );
}

export default App;