import "./redesign.css"
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom'
import { Component, ReactNode, Suspense, lazy, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import MainLayout from '@/components/MainLayout'

// Route-level code splitting: every page used to be a static import, so visiting
// ANY page downloaded the JS for every other page too — including heavy libs like
// @splinetool/react-spline, @rive-app/react-canvas, lottie-react and jspdf that only
// one or two pages actually use. Lazy-loading means each page's bundle (and its
// heavy deps) only loads when that route is actually visited.
const SplineSceneBasic = lazy(() => import('@/components/SplineSceneBasic').then(m => ({ default: m.SplineSceneBasic })))
const LandingPage = lazy(() => import('@/pages/LandingPage'))
const SignUp = lazy(() => import('@/pages/SignUp'))
const SignIn = lazy(() => import('@/pages/SignIn'))
const LearningSpeed = lazy(() => import('@/pages/LearningSpeed'))
const ChoosePath = lazy(() => import('@/pages/ChoosePath'))
const TopicName = lazy(() => import('@/pages/TopicName'))
const GeneratingProgress = lazy(() => import('@/pages/GeneratingProgress'))
const Dashboard = lazy(() => import('@/pages/Dashboard'))
const CommunityChat = lazy(() => import('@/pages/CommunityChat'))
const Mcq = lazy(() => import('@/pages/Mcq'))
const Roadmap = lazy(() => import('@/pages/Roadmap'))
const VideoPlayer = lazy(() => import('@/pages/VideoPlayer'))
const Schedule = lazy(() => import('@/pages/Schedule'))

function RouteFallback() {
  return (
    <div className="w-full h-screen flex items-center justify-center bg-[#F4F0E4]">
      <div className="w-8 h-8 border-2 border-[#1f1f1f]/20 border-t-[#1f1f1f] rounded-full animate-spin" />
    </div>
  )
}

// Catches lazy-chunk load failures (stale tab after a deploy, flaky network) so the app
// shows a reload prompt instead of white-screening on an unhandled rejection.
class RouteErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-screen flex flex-col items-center justify-center gap-4 bg-[#F4F0E4] text-center px-4">
          <p className="text-[#1f1f1f] text-lg font-medium">Something went wrong loading this page.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 rounded-full bg-[#1f1f1f] text-white text-sm font-semibold"
          >
            Reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function OAuthHashHandler() {
  const location = useLocation()

  useEffect(() => {
    const storeOAuthUser = async () => {
      const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''))
      const accessToken = hashParams.get('access_token')
      const refreshToken = hashParams.get('refresh_token')

      if (!accessToken) {
        return
      }

      localStorage.setItem('token', accessToken)
      if (refreshToken) localStorage.setItem('refresh_token', refreshToken)

      if (supabase) {
        // setSession (not just getUser) so Supabase's client actually holds a real,
        // auto-refreshing session instead of only validating the token once here.
        const { data } = refreshToken
          ? await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
          : await supabase.auth.getUser(accessToken)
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

function RedesignLayout() {
  return (
    <div className="redesign-root w-full h-screen overflow-clip relative flex flex-col">
      <div className="orb-bg gradient-orb-mint w-[600px] h-[600px] -top-[300px] -left-[300px]"></div>
      <div className="orb-bg gradient-orb-peach w-[800px] h-[800px] -bottom-[400px] -right-[200px] opacity-20"></div>
      <div className="relative z-10 flex-1 w-full h-full">
        <Outlet />
      </div>
    </div>
  )
}

function App() {
  return (
    <Router>
      <OAuthHashHandler />
      <RouteErrorBoundary>
      <Suspense fallback={<RouteFallback />}>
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
        
        {/* Redesign Layout Wrapper for all non-landing routes */}
        <Route element={<RedesignLayout />}>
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
        </Route>
      </Routes>
      </Suspense>
      </RouteErrorBoundary>
    </Router>
  )
}

export default App