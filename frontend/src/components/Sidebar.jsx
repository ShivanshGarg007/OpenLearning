import { useNavigate, useLocation } from 'react-router-dom';

function getUserProfile() {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) {
      return { name: 'Learner', email: 'Signed in user', initials: 'LR' };
    }

    const parsed = JSON.parse(raw);
    const name =
      parsed.user_metadata?.full_name ||
      parsed.user_metadata?.name ||
      parsed.email ||
      'Learner';
    const email = parsed.email || 'Signed in user';

    const initials = name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'LR';

    return { name, email, initials };
  } catch {
    return { name: 'Learner', email: 'Signed in user', initials: 'LR' };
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
          <div className="w-10 h-10 rounded-full bg-[#537D96] text-white flex items-center justify-center border border-white shadow-sm text-xs font-bold">
            {user.initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#1a1a1a] truncate">{user.name}</p>
            <p className="text-xs text-neutral-500 truncate">{user.email}</p>
          </div>
          <button className="text-neutral-400 hover:text-[#537D96] transition-colors">
            <span className="material-symbols-outlined">settings</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
