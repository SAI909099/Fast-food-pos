import { theme } from './ui/theme';
import { Bell, Search, ChevronDown } from 'lucide-react';
import { useAuth } from '../AuthContext';

export default function Topbar({ title, subtitle, actions }) {
  const { restaurant } = useAuth();

  return (
    <header className="flex items-center justify-between px-8 py-5" style={{ borderBottom: `1px solid ${theme.border.default}`, background: theme.bg.primary }}>
      <div>
        {title && <h1 className="font-extrabold text-white" style={{ fontSize: theme.font.size['2xl'] }}>{title}</h1>}
        {subtitle && <p className="mt-1" style={{ color: theme.text.secondary, fontSize: theme.font.size.sm }}>{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {actions}
        <button className="w-11 h-11 rounded-xl flex items-center justify-center transition-colors" style={{ background: 'rgba(255,255,255,0.05)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>
          <Bell size={20} style={{ color: theme.text.secondary }} />
        </button>
      </div>
    </header>
  );
}