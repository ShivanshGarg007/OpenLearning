import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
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

function App() {
  return (
    <Router>
      <Routes>
        {/* Public pages — NO sidebar */}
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

        {/* Onboarding flow — NO sidebar */}
        <Route path="/learning-speed" element={<LearningSpeed />} />
        <Route path="/choose-path" element={<ChoosePath />} />
        <Route path="/topic-name" element={<TopicName />} />
        <Route path="/generating-progress" element={<GeneratingProgress />} />

        {/* App pages — WITH persistent sidebar via MainLayout */}
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/community" element={<CommunityChat />} />
          <Route path="/mcq" element={<Mcq />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/video-player" element={<VideoPlayer />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App