import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { SplineSceneBasic } from '@/components/SplineSceneBasic'
import LandingPage from '@/pages/LandingPage'
import Login from './pages/Login'
import Dashboard from "./pages/Dashboard"
function App() {
  return (
    <Router>
      <div className="min-h-screen w-full dark flex flex-col" style={{ backgroundColor: 'hsl(var(--background))' }}>
        <main className="w-full flex-1">
          <Routes>
            {/* Route 1: Home Page (Spline Scene + Landing Page) */}
            <Route 
              path="/" 
              element={
                <>
                  <SplineSceneBasic />
                  <LandingPage />
                </>
              } 
            />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App