import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { SplineSceneBasic } from '@/components/SplineSceneBasic'
import LandingPage from '@/pages/LandingPage'
function App() {
  return (
    <Router>
      <div className="min-h-screen w-full flex flex-col text-foreground" style={{ backgroundColor: "transparent" }}>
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
            </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App