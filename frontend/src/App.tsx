import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom'
import { ReactNode, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { SplineSceneBasic } from '@/components/SplineSceneBasic'
import MainLayout from '@/components/MainLayout'
import LandingPage from '@/pages/LandingPage'
import SignUp from '@/pages/SignUp'
import SignIn from '@/pages/SignIn'
import LearningSpeed from '@/pages/LearningSpeed'
import ChoosePath from '@/pages/ChoosePath'
import TopicName from '@/pages/TopicName'
import GeneratingProgress from '@/pages/GeneratingProgress'
import Dashboard from '@/pages/Dashboard'
import CommunityChat from '@/pages/CommunityChat'
import Mcq from '@/pages/Mcq'
import Roadmap from '@/pages/Roadmap'
import VideoPlayer from '@/pages/VideoPlayer'
import Schedule from '@/pages/Schedule'

function OAuthHashHandler() {
  const location = useLocation()

  useEffect(() => {
    const storeOAuthUser = async () => {
      const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''))
      const accessToken = hashParams.get('access_token')

      if (!accessToken) {
        return
      }

      localStorage.setItem('token', accessToken)

      if (supabase) {
        const { data } = await supabase.auth.getUser(accessToken)
        if (data?.user) {
          localStorage.setItem('user', JSON.stringify(data.user))
        }
      }

      window.history.replaceState({}, document.title, `${location.pathname}${location.search}`)
    }

    storeOAuthUser()
  }, [location.hash, location.pathname, location.search])

  return null
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation()

  const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''))
  const tokenFromHash = hashParams.get('access_token')

  if (tokenFromHash && !localStorage.getItem('token')) {
    localStorage.setItem('token', tokenFromHash)
    window.history.replaceState({}, document.title, `${location.pathname}${location.search}`)
  }

  const isAuthenticated = Boolean(localStorage.getItem('token'))

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace state={{ from: location }} />
  }

  return <>{children}</>
}

function App() {
  return (
    <Router>
      <OAuthHashHandler />
      <Routes>
        {/* Public pages — no auth required */}
        <Route
          path="/"
          element={
            <div className="min-h-screen w-full flex flex-col text-foreground" style={{ backgroundColor: 'transparent' }}>
              <SplineSceneBasic />
              <LandingPage />
            </div>
          }
        />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />

        {/* Onboarding flow — protected, no sidebar */}
        <Route element={<ProtectedRoute><Outlet /></ProtectedRoute>}>
          <Route path="/learning-speed" element={<LearningSpeed />} />
          <Route path="/choose-path" element={<ChoosePath />} />
          <Route path="/topic-name" element={<TopicName />} />
          <Route path="/generating-progress" element={<GeneratingProgress />} />
        </Route>

        {/* App pages — protected, with persistent sidebar via MainLayout */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/community" element={<CommunityChat />} />
          <Route path="/mcq" element={<Mcq />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/video-player" element={<VideoPlayer />} />
          <Route path="/schedule" element={<Schedule />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App