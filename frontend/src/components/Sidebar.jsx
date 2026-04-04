import { useNavigate, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';

function getUserProfile() {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) {
      return { name: 'LEARNER', email: 'Signed in user', initials: 'LR' };
    }

    const parsed = JSON.parse(raw);
    let nameRaw =
      parsed.user_metadata?.full_name ||
      parsed.user_metadata?.name;

    const email = parsed.email || 'Signed in user';

    if (!nameRaw && email.includes('@')) {
      const emailPrefix = email.split('@')[0];
      nameRaw = emailPrefix.replace(/[0-9]+$/, '');
      if (nameRaw.length > 5) {
        // Just a little heuristic to look like the image: "anusoni" -> "anu soni"
        // if no proper name is provided, better than nothing!
        // but let's just use it as is for default
      }
    } else if (!nameRaw) {
      nameRaw = 'Learner';
    }

    // Format final name (make it uppercase to match screenshot)
    const name = nameRaw.toUpperCase().replace(/\./g, ' ');

    let initials = 'LR';
    // If the name has spaces, take first letter of first two words. Otherwise take first two letters.
    const parts = name.split(/[\s_-]/).filter(Boolean);
    if (parts.length > 1) {
      initials = (parts[0][0] + parts[1][0]).toUpperCase();
    } else if (name.length > 1) {
      // e.g. ANUSONI -> AS ?
      // to match "ANU SONI" from "anusoni" we can't reliably guess where to split.
      // But if the user provides the name from oauth "Anu Soni", it split perfectly.
      initials = name.substring(0, 2).toUpperCase();
    }

    // Format email for display e.g. anusoni25...
    let displayEmail = email.toLowerCase();
    if (displayEmail.length > 15) {
      displayEmail = displayEmail.substring(0, 11) + '...';
    }

    return { name, email: displayEmail, initials };
  } catch {
    return { name: 'LEARNER', email: 'Signed in user', initials: 'LR' };
  }
}

const navItems = [
  { icon: 'dashboard', label: 'Dashboard', path: '/dashboard', filled: true },
  { icon: 'library_books', label: 'My Courses', path: '/roadmap' },
  { icon: 'calendar_month', label: 'Schedule', path: '/schedule' },
  { icon: 'diversity_3', label: 'Community', path: '/community' },
  { icon: 'leaderboard', label: 'Progress', path: '/progress' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUserProfile();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  const notifications = [
    { id: 1, title: 'Reminder: New lesson unlocked!', time: '2 hours ago', read: false },
    { id: 2, title: 'Your schedule for Full Stack Web is set.', time: '5 hours ago', read: true },
  ];

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-64 h-full bg-[#EAEAE5] border-r border-[#E5E1D6] flex flex-col flex-shrink-0 z-20">
      {/* Logo */}
      <div className="p-8 pb-4">
        <div
          className="flex items-center gap-2 text-[#537D96] mb-8 cursor-pointer"
          onClick={() => navigate('/dashboard')}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1", fontSize: '24px' }}>school</span>
          <span className="text-xs font-bold tracking-[0.15em] text-[#1a1a1a] uppercase" style={{ fontFamily: "'Lexend', sans-serif" }}>Open Learning</span>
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
      </div>

      {/* Profile */}
      <div className="mt-auto p-6 border-t border-[#E5E1D6]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#537D96] text-white flex items-center justify-center border border-white shadow-sm text-sm font-bold">
            {user.initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#1a1a1a] truncate tracking-wide">{user.name}</p>
            <p className="text-xs text-neutral-500 truncate">{user.email}</p>
          </div>
          <div className="flex items-center gap-1 relative" ref={notifRef}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-1 rounded-md transition-colors relative ${showNotifications ? 'text-[#537D96] bg-white' : 'text-neutral-400 hover:text-[#537D96]'}`}
              title="Notifications"
            >
              <span className="material-symbols-outlined text-[20px] relative">
                notifications
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-0 right-0.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                )}
              </span>
            </button>
            
            {showNotifications && (
              <div className="absolute bottom-full right-0 mb-2 w-64 bg-white border border-[#E5E1D6] rounded-xl shadow-lg overflow-hidden z-50 animate-in fade-in zoom-in duration-200">
                <div className="px-4 py-3 border-b border-[#E5E1D6] bg-neutral-50 flex justify-between items-center">
                  <h3 className="font-semibold text-sm text-[#1a1a1a]">Notifications</h3>
                  <span className="text-xs text-[#537D96] font-medium cursor-pointer hover:underline">Mark all read</span>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.map(notif => (
                    <div key={notif.id} className={`px-4 py-3 border-b border-[#E5E1D6]/50 last:border-0 hover:bg-neutral-50 cursor-pointer ${!notif.read ? 'bg-[#537D96]/5' : ''}`}>
                      <p className={`text-sm ${!notif.read ? 'text-[#1a1a1a] font-medium' : 'text-neutral-600'}`}>{notif.title}</p>
                      <p className="text-xs text-neutral-400 mt-1">{notif.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button 
              onClick={async () => {
                // try to sign out from supabase if configured
                try {
                  const { supabase } = await import('@/lib/supabaseClient');
                  await supabase.auth.signOut();
                } catch (e) {
                  // Ignore if it fails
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
  );
}
