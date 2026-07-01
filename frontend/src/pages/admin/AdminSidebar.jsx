import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import {
  LayoutDashboard, Store, Users, BarChart3,
  CreditCard, LogOut, Shield, ChevronRight
} from 'lucide-react';

const navItems = [
  { path: '/admin-panel', label: 'Bosh sahifa', icon: LayoutDashboard, end: true },
  { path: '/admin-panel/restoranlar', label: 'Restoranlar', icon: Store },
  { path: '/admin-panel/foydalanuvchilar', label: 'Foydalanuvchilar', icon: Users },
  { path: '/admin-panel/analitika', label: 'Analitika', icon: BarChart3 },
  { path: '/admin-panel/obunalar', label: 'Obunalar', icon: CreditCard },
];

export default function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-72 h-screen flex flex-col border-r border-white/5" style={{ background: '#0F172A' }}>
      {/* Logo */}
      <div className="px-5 py-6 border-b border-white/5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20"
            style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white tracking-tight">Super Admin</h1>
            <p className="text-xs text-slate-500 font-medium tracking-wide">BOSHQARUV PANELI</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`
            }
            style={({ isActive }) =>
              isActive
                ? { background: 'linear-gradient(135deg, #F59E0B, #E11D48)', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)' }
                : {}
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-white" />
                )}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                  isActive ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'
                }`}>
                  <item.icon className="w-4 h-4" />
                </div>
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight className="w-4 h-4 opacity-60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Info */}
      <div className="px-4 py-4 border-t border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
            SA
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.first_name} {user?.last_name}</p>
            <p className="text-xs text-amber-400 font-medium">Super Admin</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Chiqish</span>
        </button>
      </div>
    </aside>
  );
}
