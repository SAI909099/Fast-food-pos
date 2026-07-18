import { theme } from './theme';

export function Tabs({ tabs, active, onChange, className = '' }) {
  return (
    <div className={`flex gap-1 p-1 rounded-xl ${className}`} style={{ background: theme.bg.input, border: `1px solid ${theme.border.default}` }}>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all flex-1 justify-center"
          style={{
            background: active === tab.id ? theme.accent.primary : 'transparent',
            color: active === tab.id ? '#FFF' : theme.text.secondary,
            boxShadow: active === tab.id ? '0 4px 12px rgba(255,92,53,0.3)' : 'none',
          }}
        >
          {tab.icon && <tab.icon size={18} />}
          {tab.label}
        </button>
      ))}
    </div>
  );
}