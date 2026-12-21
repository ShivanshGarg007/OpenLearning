import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import OLButton from '@/components/OLButton';
import OLInput from '@/components/OLInput';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

const OAUTH_PROVIDERS = {
  google: 'google',
  github: 'github',
  facebook: 'facebook',
};

export default function SignIn() {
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
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message || 'Login failed. Please check your credentials.');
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

      navigate('/dashboard');
    } catch (err) {
      setError(err?.message || 'Login failed. Please try again.');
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
          redirectTo: `${window.location.origin}/dashboard`,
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
    <div className="flex min-h-screen bg-[var(--color-surface-card)] font-body">
      {/* Left Panel - Hidden on mobile */}
      <div className="hidden md:flex flex-col w-[45%] relative overflow-hidden p-12 bg-gradient-to-b from-[var(--color-canvas)] to-[#EBE6DB]">
        {/* Orbs */}
        <div className="absolute -top-20 -left-20 w-[400px] h-[400px] bg-[var(--color-gradient-mint)]/40 rounded-full blur-[100px] mix-blend-multiply"></div>
        <div className="absolute -bottom-20 -right-20 w-[300px] h-[300px] bg-[var(--color-gradient-peach)]/40 rounded-full blur-[80px] mix-blend-multiply"></div>
        
        {/* Content */}
        <div className="relative z-10 flex flex-col h-full justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[var(--color-ink)]" style={{ fontSize: '24px' }}>school</span>
            <span className="text-[10px] font-bold tracking-[0.2em] text-[var(--color-ink)] uppercase">Open Learning OS</span>
          </div>
          
          <div className="max-w-[480px]">
            <h1 className="text-[48px] leading-[1.1] text-[var(--color-ink)] mb-6 font-display" style={{ fontWeight: 300 }}>
              Learn anything.<br />Your way.
            </h1>
            <p className="text-[18px] text-[var(--color-body)] mb-10 leading-relaxed">
              AI-generated roadmaps, curated resources, and a community of learners.
            </p>
            
            <div className="flex flex-wrap gap-3">
              <span className="px-4 py-1.5 rounded-full bg-[var(--color-surface-card)]/50 border border-[var(--color-hairline)] text-sm text-[var(--color-ink)] backdrop-blur-sm shadow-sm font-medium">AI Roadmaps</span>
              <span className="px-4 py-1.5 rounded-full bg-[var(--color-surface-card)]/50 border border-[var(--color-hairline)] text-sm text-[var(--color-ink)] backdrop-blur-sm shadow-sm font-medium">Video + Quizzes</span>
              <span className="px-4 py-1.5 rounded-full bg-[var(--color-surface-card)]/50 border border-[var(--color-hairline)] text-sm text-[var(--color-ink)] backdrop-blur-sm shadow-sm font-medium">Community</span>
            </div>
          </div>
          
          <div></div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:w-[55%] relative z-10 bg-[var(--color-surface-card)]">
        <div className="w-full max-w-[400px]">
          
          <div className="mb-8 md:mb-10 text-center md:text-left">
            <div className="flex items-center justify-center gap-2 mb-6 md:hidden">
              <span className="material-symbols-outlined text-[var(--color-ink)]" style={{ fontSize: '24px' }}>school</span>
            </div>
            <p className="text-sm font-medium text-[var(--color-muted)] mb-2 uppercase tracking-wider">Welcome back</p>
            <h2 className="text-[32px] text-[var(--color-ink)] font-display mb-2" style={{ fontWeight: 300 }}>Sign in</h2>
            <p className="text-[var(--color-body)] text-sm">Continue your learning journey</p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-[var(--rounded-lg)] text-[var(--color-error)] text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              {error}
            </div>
          )}

          <button
            onClick={() => handleOAuth('google')}
            className="w-full h-[48px] flex items-center justify-center gap-3 bg-[var(--color-surface-card)] text-[var(--color-ink)] rounded-[var(--rounded-pill)] text-[15px] font-medium border border-[var(--color-hairline)] hover:bg-[var(--color-canvas-soft)] hover:shadow-sm transition-all duration-300 group mb-4"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center justify-between gap-3 mb-8">
            <button
              onClick={() => handleOAuth('facebook')}
              className="flex-1 h-[48px] flex items-center justify-center border border-[var(--color-hairline)] rounded-[var(--rounded-pill)] bg-[var(--color-surface-card)] hover:bg-[var(--color-canvas-soft)] transition-all duration-300"
            >
              <svg className="w-5 h-5 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"></path>
              </svg>
            </button>
            <button className="flex-1 h-[48px] flex items-center justify-center border border-[var(--color-hairline)] rounded-[var(--rounded-pill)] bg-[var(--color-surface-card)] hover:bg-[var(--color-canvas-soft)] transition-all duration-300">
              <svg className="w-[18px] h-[18px] text-black" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
              </svg>
            </button>
            <button
              onClick={() => handleOAuth('github')}
              className="flex-1 h-[48px] flex items-center justify-center border border-[var(--color-hairline)] rounded-[var(--rounded-pill)] bg-[var(--color-surface-card)] hover:bg-[var(--color-canvas-soft)] transition-all duration-300"
            >
              <svg className="w-5 h-5 text-[#181717]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path>
              </svg>
            </button>
          </div>

          <div className="relative flex py-2 items-center mb-8">
            <div className="flex-grow border-t border-[var(--color-hairline)]"></div>
            <span className="flex-shrink-0 mx-4 text-[var(--color-muted)] text-[11px] uppercase tracking-widest font-medium">Or continue with email</span>
            <div className="flex-grow border-t border-[var(--color-hairline)]"></div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <OLInput
              id="email"
              name="email"
              placeholder="name@example.com"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <OLInput
              id="password"
              name="password"
              placeholder="Password"
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="pt-2">
              <OLButton 
                type="submit" 
                loading={loading}
                className="w-full !rounded-[var(--rounded-pill)] h-[48px] !bg-[var(--color-primary)] hover:!bg-[var(--color-primary-active)] !text-white font-medium shadow-sm transition-all"
              >
                Sign in
              </OLButton>
            </div>
          </form>

          <div className="mt-8 md:mt-12 text-center">
            <p className="text-[14px] text-[var(--color-body)]">
              Don't have an account?{' '}
              <Link className="font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-active)] transition-colors" to="/signup">
                Sign up
              </Link>
            </p>
            
            <div className="flex items-center justify-center gap-4 mt-8 md:mt-16 text-[12px] text-[var(--color-muted)]">
              <a className="hover:text-[var(--color-ink)] transition-colors" href="#">Privacy</a>
              <span>•</span>
              <a className="hover:text-[var(--color-ink)] transition-colors" href="#">Terms</a>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
