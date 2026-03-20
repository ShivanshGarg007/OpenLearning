import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import OLButton from '@/components/OLButton';
import OLInput from '@/components/OLInput';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

const OAUTH_PROVIDERS = {
  google: 'google',
  github: 'github',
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
    <div className="bg-[#F4F0E4] min-h-screen flex flex-col" style={{ fontFamily: "'Lexend', sans-serif" }}>
      <header className="flex items-center justify-between px-6 py-6 md:px-20">
        <div className="flex items-center gap-3 text-slate-900">
          <div className="size-8 bg-[#537D96] rounded-lg flex items-center justify-center text-white">
            <span className="material-symbols-outlined">auto_stories</span>
          </div>
          <h2 className="text-xl font-bold leading-tight tracking-tight">Open Learning OS</h2>
        </div>
        <Link to="/signin">
          <OLButton variant="ghost" size="sm">Sign in</OLButton>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-[480px] bg-white rounded-2xl p-8 border border-[#E5E1D6] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
          <div className="mb-8">
            <h1 className="text-slate-900 text-4xl font-black leading-tight tracking-tight mb-2">Sign up</h1>
            <p className="text-slate-500 text-base font-normal">Create your account to get started</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 mb-8">
            <button
              onClick={() => handleOAuth('google')}
              className="flex items-center justify-center gap-2 rounded-lg h-12 border border-[#E5E1D6] bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">account_circle</span>
              Google
            </button>
            <button
              onClick={() => handleOAuth('facebook')}
              className="flex items-center justify-center gap-2 rounded-lg h-12 border border-[#E5E1D6] bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">social_leaderboard</span>
              Facebook
            </button>
            <button className="flex items-center justify-center gap-2 rounded-lg h-12 border border-[#E5E1D6] bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors">
              <span className="material-symbols-outlined text-[20px]">close</span>
              X
            </button>
            <button
              onClick={() => handleOAuth('github')}
              className="flex items-center justify-center gap-2 rounded-lg h-12 border border-[#E5E1D6] bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">code</span>
              GitHub
            </button>
          </div>

          <div className="relative mb-8">
            <div aria-hidden="true" className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5E1D6]"></div>
            </div>
            <div className="relative flex justify-center text-xs font-bold uppercase tracking-wider">
              <span className="bg-white px-4 text-slate-400">Or continue with</span>
            </div>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <OLInput
              label="Email Address"
              placeholder="name@university.edu"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <OLInput
              label="Password"
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="pt-2">
              <OLButton type="submit" className="w-full h-14" loading={loading}>
                Sign up with Email
              </OLButton>
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm">
              Already have an account?{' '}
              <Link className="text-[#44A194] font-bold hover:underline ml-1" to="/signin">Sign in</Link>
            </p>
          </div>
        </div>
      </main>

      <footer className="py-8 text-center px-4">
        <p className="text-slate-400 text-xs font-medium">© 2024 Open Learning OS. Modern Academic Infrastructure.</p>
      </footer>
    </div>
  );
}
