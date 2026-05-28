import { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import './App.css'
import Sidebar from './components/Sidebar'
import DashboardPage from './pages/DashboardPage'
import StudentsPage from './pages/StudentsPage'
import ClassesPage from './pages/ClassesPage'
import SubjectsPage from './pages/SubjectsPage'
import FeesPage from './pages/FeesPage'
import Departments from './pages/Departments'

import Parking from './pages/Parking'
import Exams from './pages/Exams'

function App() {

  const [activePage, setActivePage] = useState('dashboard')

  const renderPage = () => {

    switch (activePage) {

      case 'dashboard':return <DashboardPage />
      case 'students':return <StudentsPage />
      case 'classes':return <ClassesPage />
      case 'departments': return <Departments />
      case 'subjects':return <SubjectsPage />
      case 'fees':return <FeesPage />
      case 'parking': return <Parking />
      case 'exams': return <Exams />

      
      case 'results':
        return (
          <div className="page-placeholder">
            <h2>Results Page</h2>
            <p>Result management module coming soon.</p>
          </div>
        )

      default:
        return <DashboardPage />
    }
  }

  return (
    <div className="app">

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500
        }}
      />

      <Sidebar
        active={activePage}
        onNav={setActivePage}
      />

      <main className="main-content">
        {renderPage()}
      </main>

    </div>
  )
}

export default App