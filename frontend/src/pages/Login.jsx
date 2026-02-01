import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Loader2, Mail, Github, Twitter } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  // Generic Handler for all Social Logins
  const handleSocialLogin = async (provider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: provider,
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    })
    if (error) alert(error.message)
  }

  const handleMagicLink = async (e) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({ 
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` }
    })
    if (error) alert(error.message)
    else setSent(true)
    setLoading(false)
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-black selection:bg-zinc-800 text-white p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#1a1a1a_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

      <div className="w-full max-w-md space-y-8 bg-zinc-900/50 backdrop-blur-xl p-8 rounded-2xl border border-zinc-800/50 shadow-2xl">
        
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-white">Welcome</h2>
          <p className="text-sm text-zinc-400">Sign in to continue your learning journey</p>
        </div>

        {/* Social Buttons Grid */}
        <div className="grid grid-cols-3 gap-3">
          {/* Google */}
          <button
            onClick={() => handleSocialLogin('google')}
            className="flex items-center justify-center h-12 bg-white hover:bg-zinc-200 rounded-lg transition-all"
            title="Sign in with Google"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
          </button>

          {/* GitHub */}
          <button
            onClick={() => handleSocialLogin('github')}
            className="flex items-center justify-center h-12 bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 rounded-lg transition-all"
            title="Sign in with GitHub"
          >
            <Github className="h-5 w-5" />
          </button>

          {/* Twitter / X */}
          <button
            onClick={() => handleSocialLogin('twitter')}
            className="flex items-center justify-center h-12 bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 rounded-lg transition-all"
            title="Sign in with X"
          >
            <Twitter className="h-5 w-5 fill-white" />
          </button>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-zinc-800" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-zinc-900 px-2 text-zinc-500">Or with email</span></div>
        </div>

        {sent ? (
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 text-center">
             <div className="flex justify-center mb-2"><Mail className="h-6 w-6 text-green-500" /></div>
             <p className="text-green-500 font-medium">Check your email!</p>
             <p className="text-zinc-400 text-sm mt-1">Link sent to <span className="text-white">{email}</span></p>
             <button onClick={() => setSent(false)} className="text-xs text-zinc-500 hover:text-white mt-4 underline">Use different email</button>
          </div>
        ) : (
          <form onSubmit={handleMagicLink} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black/50 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white transition-all"
              placeholder="name@example.com"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 text-white font-medium h-12 rounded-lg border border-zinc-700 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Send Magic Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}