import { SplineSceneBasic } from '@/components/SplineSceneBasic'
import LandingPage from '@/pages/LandingPage'

function App() {
  return (
    <div className="min-h-screen w-full dark flex flex-col" style={{ backgroundColor: 'hsl(var(--background))' }}>
      <main className="w-full flex-1">
        <SplineSceneBasic />
      </main>
      {/* OpenLearning Landing Page rendered below */}
      <LandingPage />
    </div>
  )
}

export default App
