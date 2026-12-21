import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import OLButton from '@/components/OLButton';
import OLInput from '@/components/OLInput';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

const OAUTH_PROVIDERS = {
  google: 'google',
  github: 'github',
  facebook: 'facebook' // Need to map this too
};

export default function SignUp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env');
      setLoading(false);
      return;
    }

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) {
        setError(authError.message || 'Signup failed. Please try again.');
        setLoading(false);
        return;
      }

      // Store JWT token
      if (data.session?.access_token) {
        localStorage.setItem('token', data.session.access_token);
      }
      if (data.session?.refresh_token) {
        localStorage.setItem('refresh_token', data.session.refresh_token);
      }
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }

      navigate('/learning-speed');
    } catch (err) {
      setError(err?.message || 'Signup failed. Please try again.');
      setLoading(false);
    }
  };

  const handleOAuth = async (provider) => {
    try {
      if (!isSupabaseConfigured || !supabase) {
        setError('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env');
        return;
      }

      const selectedProvider = OAUTH_PROVIDERS[provider];
      if (!selectedProvider) {
        setError('This OAuth provider is not enabled yet.');
        return;
      }

      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: selectedProvider,
        options: {
          redirectTo: `${window.location.origin}/learning-speed`,
        },
      });

      if (oauthError) {
        setError(oauthError.message || 'OAuth failed.');
        return;
      }

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      setError(err?.message || 'OAuth failed.');
    }
  };

  return (
    <div className="redesign-root min-h-screen bg-[var(--color-canvas)] font-body text-[var(--color-ink)] relative overflow-hidden flex flex-col">
      {/* Background elements */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: 'linear-gradient(var(--color-ink) 1px, transparent 1px), linear-gradient(90deg, var(--color-ink) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />
      <div className="absolute top-0 right-0 w-[300px] h-[300px] rounded-full bg-[var(--color-gradient-mint)] blur-[80px] opacity-40 pointer-events-none translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 w-[250px] h-[250px] rounded-full bg-[var(--color-gradient-peach)] blur-[80px] opacity-40 pointer-events-none -translate-x-1/3 translate-y-1/3" />

      {/* Top Nav */}
      <header className="relative z-10 flex items-center justify-between px-6 h-16 border-b border-[var(--color-hairline)] bg-transparent">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[var(--color-ink)]">school</span>
          <span className="text-xs font-semibold tracking-widest uppercase text-[var(--color-ink)]">Open Learning OS</span>
        </div>
        <Link to="/signin" className="text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-active)] flex items-center gap-1 transition-colors">
          Already have an account? Sign in &rarr;
        </Link>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
        <div className="w-full max-w-[480px] bg-[var(--color-surface-card)] rounded-none sm:rounded-[24px] p-6 sm:p-10 border-0 sm:border border-[var(--color-hairline)] shadow-none sm:shadow-sm sm:hover:shadow-md transition-shadow">
          <div className="mb-8">
            <div className="text-xs font-semibold tracking-widest uppercase text-[var(--color-muted)] mb-3">Step 1 of 5 — Create account</div>
            <h1 className="font-display text-[32px] font-light leading-tight text-[var(--color-ink)] mb-2">Create your account</h1>
            <p className="text-[var(--color-body)] text-base">Join thousands of learners building skills with AI.</p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-[var(--rounded-md)] text-red-600 text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              {error}
            </div>
          )}

          <div className="mb-6 flex flex-col gap-3">
            <button
              onClick={() => handleOAuth('google')}
              className="w-full flex items-center justify-center gap-2 rounded-[var(--rounded-pill)] h-11 border border-[var(--color-hairline)] bg-[var(--color-surface-card)] text-[var(--color-ink)] text-sm font-medium hover:bg-[var(--color-canvas-soft)] transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleOAuth('github')}
                className="flex items-center justify-center gap-2 rounded-[var(--rounded-pill)] h-11 border border-[var(--color-hairline)] bg-[var(--color-surface-card)] text-[var(--color-ink)] text-sm font-medium hover:bg-[var(--color-canvas-soft)] transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">code</span>
                GitHub
              </button>
              <button
                onClick={() => handleOAuth('facebook')}
                className="flex items-center justify-center gap-2 rounded-[var(--rounded-pill)] h-11 border border-[var(--color-hairline)] bg-[var(--color-surface-card)] text-[var(--color-ink)] text-sm font-medium hover:bg-[var(--color-canvas-soft)] transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">social_leaderboard</span>
                Facebook
              </button>
            </div>
          </div>

          <div className="relative mb-6">
            <div aria-hidden="true" className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--color-hairline)]"></div>
            </div>
            <div className="relative flex justify-center text-xs text-[var(--color-muted)]">
              <span className="bg-[var(--color-surface-card)] px-3">or with email</span>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <OLInput
              label="Email Address"
              placeholder="name@university.edu"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div>
              <OLInput
                label="Password"
                placeholder="••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <p className="mt-1.5 text-xs text-[var(--color-muted)]">8+ characters</p>
            </div>
            
            <div className="pt-2">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full h-[44px] flex items-center justify-center rounded-[var(--rounded-pill)] bg-[var(--color-primary)] hover:bg-[var(--color-primary-active)] text-white text-sm font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating account...' : 'Create account \u2192'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center space-y-4">
            <p className="text-[11px] text-[var(--color-muted)]">
              By continuing you agree to our Terms and Privacy Policy
            </p>
            <p className="text-sm text-[var(--color-body)]">
              Already have an account?{' '}
              <Link className="text-[var(--color-primary)] font-medium hover:text-[var(--color-primary-active)] transition-colors" to="/signin">Sign in</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

