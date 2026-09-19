import { useNavigate, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import VoiceTutor from './VoiceTutor';

function getUserProfile() {
  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      const name = user?.user_metadata?.full_name || user?.email || 'User';
      const email = user?.email || '';
      
      const parts = name.split(/[\s@]/);
      let initials = 'U';
      if (parts.length > 1) {
        initials = (parts[0][0] + parts[1][0]).toUpperCase();
      } else if (name.length > 0) {
        initials = name.slice(0, 2).toUpperCase();
      }

      return { name, email, initials };
    }
  } catch (error) {
    console.error('Error parsing user profile:', error);
  }
  return { name: 'User', email: 'user@example.com', initials: 'U' };
}

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUserProfile();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showVoiceTutor, setShowVoiceTutor] = useState(false);
  const notifRef = useRef(null);

  const notifications = [
    { id: 1, title: 'New Course Available', time: '2 hours ago', unread: true },
    { id: 2, title: 'Keep up the good work! 3 day streak', time: '1 day ago', unread: false },
    { id: 3, title: 'Weekly summary ready', time: '2 days ago', unread: false },
  ];

  const navItems = [
    { label: 'Dashboard', icon: 'space_dashboard', path: '/dashboard', filled: true },
    { label: 'Roadmap', icon: 'map', path: '/roadmap', filled: false },
    { label: 'Community', icon: 'forum', path: '/community', filled: false },
    { label: 'Quiz', icon: 'quiz', path: '/mcq', filled: false },
    { label: 'Schedule', icon: 'calendar_month', path: '/schedule', filled: false },
  ];

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <aside className="w-[280px] h-screen border-r border-[#E5E1D6] bg-[#FDFBF7] flex flex-col shrink-0 relative">
        <div className="flex-1 flex flex-col pt-8 px-6 pb-6 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center gap-2 mb-10 pl-2">
            <span className="material-symbols-outlined text-[#537D96]" style={{ fontVariationSettings: "'FILL' 1" }}>
              school
            </span>
            <span className="text-xs font-bold tracking-[0.2em] text-[#1a1a1a] uppercase" style={{ fontFamily: "'Lexend', sans-serif" }}>
              Open Learning OS
            </span>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all group text-left
                  ${isActive(item.path)
                    ? 'bg-white shadow-sm text-[#537D96] font-medium border-l-4 border-[#537D96]'
                    : 'text-neutral-500 hover:text-[#1a1a1a] hover:bg-white/50'
                  }
                `}
              >
                <span
                  className={`material-symbols-outlined ${!isActive(item.path) ? 'group-hover:scale-110' : ''} transition-transform`}
                  style={isActive(item.path) && item.filled ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {item.icon}
                </span>
                <span className="text-sm">{item.label}</span>
              </button>
            ))}
          </nav>

          {/* Voice Tutor button */}
          <button
            onClick={() => setShowVoiceTutor(true)}
            className="mt-3 w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left text-[#44A194] hover:bg-white/60 border border-[#44A194]/25 hover:border-[#44A194]/50 group"
          >
            <span className="material-symbols-outlined group-hover:scale-110 transition-transform">mic</span>
            <span className="text-sm font-medium">Voice Tutor</span>
            <span className="ml-auto text-[10px] bg-[#44A194]/10 text-[#44A194] px-1.5 py-0.5 rounded-full font-semibold">AI</span>
          </button>
        </div>

        {/* Profile */}
        <div className="p-6 border-t border-[#E5E1D6]">
          <div className="flex items-center justify-between p-3 rounded-xl hover:bg-white/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#537D96]/10 flex items-center justify-center text-[#537D96] font-bold text-sm">
                {user.initials}
              </div>
              <div>
                <p className="text-sm font-medium text-[#1a1a1a]">{user.name}</p>
                <p className="text-xs text-neutral-500">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={async () => {
                  const { supabase } = await import('@/lib/supabaseClient');
                  if (supabase) {
                    await supabase.auth.signOut();
                  }
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  navigate('/signin');
                }}
                className="text-neutral-400 hover:text-[#537D96] transition-colors p-1"
                title="Logout"
              >
                <span className="material-symbols-outlined text-[20px]">logout</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Voice Tutor Modal */}
      {showVoiceTutor && (
        <VoiceTutor onClose={() => setShowVoiceTutor(false)} />
      )}
    </>
  );
}
