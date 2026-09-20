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
    { label: 'Dashboard', icon: 'space_dashboard', path: '/dashboard' },
    { label: 'Roadmap', icon: 'map', path: '/roadmap' },
    { label: 'Video Player', icon: 'play_circle', path: '/video-player' },
    { label: 'Community', icon: 'forum', path: '/community' },
    { label: 'Quiz', icon: 'quiz', path: '/mcq' },
    { label: 'Schedule', icon: 'calendar_month', path: '/schedule' },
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
      <aside className="w-[260px] h-screen shrink-0 border-r border-[#E5E1D6] bg-[#F4F0E4] flex flex-col relative z-20">
        <div className="flex-1 flex flex-col pt-8 px-4 pb-4 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center gap-2 mb-10 px-2">
            <span className="material-symbols-outlined text-[#1a1a1a]" style={{ fontVariationSettings: "'FILL' 1" }}>
              school
            </span>
            <span className="text-[11px] font-medium tracking-widest text-[#1a1a1a] uppercase font-body">
              Open Learning OS
            </span>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 transition-all group text-left relative font-body
                    ${active
                      ? 'bg-[#FFFFFF] shadow-sm text-[#537D96] rounded-[12px] border border-[#E5E1D6]'
                      : 'text-[#525252] hover:text-[#1a1a1a] hover:bg-[#EDEAE3] rounded-[12px] border border-transparent'
                    }
                  `}
                >
                  {active && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#537D96] rounded-r-full" />
                  )}
                  <span
                    className={`material-symbols-outlined text-[20px] ${!active ? 'group-hover:scale-110' : ''} transition-transform`}
                    style={active ? { fontVariationSettings: "'FILL' 1" } : {}}
                  >
                    {item.icon}
                  </span>
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
          
          <div className="flex-1"></div>

          {/* Voice Tutor */}
          <div className="mt-8 mb-0">
            <button
              onClick={() => setShowVoiceTutor(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 transition-all group text-left relative font-body text-[#44A194] bg-[#44A194]/5 hover:bg-[#44A194]/10 rounded-[12px] border border-[#44A194]/30"
            >
              <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">mic</span>
              <span className="flex-1 text-sm font-medium">Voice Tutor</span>
              <span className="shrink-0 text-[10px] font-bold bg-[#44A194]/20 text-[#44A194] px-2 py-0.5 rounded-full uppercase tracking-wider">AI</span>
            </button>
          </div>
        </div>

        {/* Profile */}
        <div className="p-4 border-t border-[#E5E1D6]">
          <div className="flex items-center justify-between px-2 py-2 rounded-xl hover:bg-[#EDEAE3] transition-colors font-body">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-[#537D96]/15 flex items-center justify-center text-[#537D96] font-semibold text-sm shrink-0">
                {user.initials}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-[#1a1a1a] truncate">{user.name}</p>
                <p className="text-xs text-[#525252] truncate">{user.email}</p>
              </div>
            </div>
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
              className="text-[#525252] hover:text-[#1a1a1a] transition-colors p-1 shrink-0"
              title="Logout"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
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
