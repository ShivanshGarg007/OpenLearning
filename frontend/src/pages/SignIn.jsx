import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import OLButton from '@/components/OLButton';
import OLInput from '@/components/OLInput';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

const OAUTH_PROVIDERS = {
  google: 'google',
  github: 'github',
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
    <div className="bg-[#F4F0E4] min-h-screen flex flex-col items-center justify-center selection:bg-[#537D96]/20" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-white/40 blur-[100px] rounded-full mix-blend-overlay"></div>
      </div>

      <main className="relative z-10 w-full max-w-[420px] px-6">
        <div className="bg-white rounded-2xl border border-[#E5E1D6] p-8 sm:p-10 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
          <div className="mb-10 text-center">
            <div className="flex items-center justify-center gap-2 mb-6">
              <span className="material-symbols-outlined text-[#537D96]" style={{ fontSize: '24px' }}>school</span>
              <span className="text-[10px] font-bold tracking-[0.2em] text-[#537D96]/80 uppercase" style={{ fontFamily: "'Lexend', sans-serif" }}>Open Learning OS</span>
            </div>
            <h1 className="text-4xl font-bold text-[#1a1a1a] mb-2 tracking-tight" style={{ fontFamily: "'Lexend', sans-serif" }}>Sign in</h1>
            <p className="text-gray-500 text-sm">Welcome back to your learning space</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              {error}
            </div>
          )}

          <button
            onClick={() => handleOAuth('google')}
            className="w-full h-11 flex items-center justify-center gap-3 bg-white text-[#1a1a1a] rounded-lg text-sm font-semibold border border-[#E5E1D6] hover:bg-gray-50 hover:shadow-sm transition-all duration-300 group mb-4"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center justify-between gap-3 mb-6">
            <button
              onClick={() => handleOAuth('facebook')}
              className="flex-1 h-11 flex items-center justify-center border border-[#E5E1D6] rounded-lg bg-white hover:bg-gray-50 hover:border-[#537D96]/30 transition-all duration-300"
            >
              <svg className="w-5 h-5 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"></path>
              </svg>
            </button>
            <button className="flex-1 h-11 flex items-center justify-center border border-[#E5E1D6] rounded-lg bg-white hover:bg-gray-50 hover:border-[#537D96]/30 transition-all duration-300">
              <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
              </svg>
            </button>
            <button
              onClick={() => handleOAuth('github')}
              className="flex-1 h-11 flex items-center justify-center border border-[#E5E1D6] rounded-lg bg-white hover:bg-gray-50 hover:border-[#537D96]/30 transition-all duration-300"
            >
              <svg className="w-5 h-5 text-[#181717]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path>
              </svg>
            </button>
          </div>

          <div className="relative flex py-2 items-center mb-6">
            <div className="flex-grow border-t border-[#E5E1D6]"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 text-xs uppercase tracking-widest">Or continue with</span>
            <div className="flex-grow border-t border-[#E5E1D6]"></div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <OLInput
              id="email"
              name="email"
              placeholder="name@company.com"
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
            <OLButton type="submit" className="w-full" loading={loading}>
              Sign in with Email
            </OLButton>
          </form>

          <div className="mt-8 text-center space-y-4">
            <p className="text-sm text-gray-500">
              Don't have an account?{' '}
              <Link className="font-medium text-[#537D96] hover:text-[#456b82] hover:underline underline-offset-4 decoration-[#537D96]/30 decoration-1" to="/signup">Sign up</Link>
            </p>
            <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
              <a className="hover:text-gray-600 transition-colors" href="#">Privacy</a>
              <span>•</span>
              <a className="hover:text-gray-600 transition-colors" href="#">Terms</a>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-400 text-xs">© 2024 Open Learning OS</p>
        </div>
      </main>
    </div>
  );
}
