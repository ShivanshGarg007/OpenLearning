import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import { LogOut, Plus, BookOpen, User, Layout } from 'lucide-react'
import logo from "../Images/logo.jpeg"
export default function Dashboard() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    // 1. Get the current session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        navigate('/login') // Redirect if not logged in
      } else {
        setUser(session.user)
      }
    }
    getSession()
  }, [navigate])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  if (!user) return null // Prevent flashing before redirect

  return (
    <div className="min-h-screen bg-black text-white flex">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 p-6 flex flex-col hidden md:flex">
        <div className="flex items-center gap-2 mb-10">
         <img 
            src={logo} 
            alt="Aarambh Logo" 
            className="h-8 w-8 rounded-lg object-cover" 
          />
          <span className="font-bold text-xl tracking-tight">Aarambh</span>
        </div>
        
        <nav className="space-y-2 flex-1">
          <button className="flex items-center gap-3 w-full px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium">
            <Layout className="h-4 w-4" /> Dashboard
          </button>
        </nav>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg text-sm font-medium transition mt-auto">
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </aside>
      {/* Main Content */}
      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="text-zinc-400 text-sm mt-1">{user.email}</p>
          </div>
         </header>
        <div className="mt-8 border border-dashed border-zinc-800 rounded-xl h-64 flex flex-col items-center justify-center text-zinc-500">
            <BookOpen className="h-10 w-10 mb-3 opacity-20" />  
        </div>
      </main>
    </div>
  )
}