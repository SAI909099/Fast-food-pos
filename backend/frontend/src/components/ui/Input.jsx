import { theme } from './theme';

export function Input({ label, icon: Icon, error, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium mb-2" style={{ color: theme.text.secondary }}>{label}</label>}
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: theme.text.muted }}>
            <Icon size={20} />
          </div>
        )}
        <input
          className="w-full text-white outline-none transition-all duration-150 focus:ring-2 focus:ring-[#FF5C35]/20"
          style={{
            height: theme.height.input,
            padding: Icon ? '0 16px 0 48px' : '0 16px',
            background: theme.bg.input,
            border: `1px solid ${error ? theme.accent.danger : theme.border.default}`,
            borderRadius: theme.radius.md,
            fontSize: theme.font.size.base,
            fontFamily: "'Inter', sans-serif",
          }}
          {...props}
        />
      </div>
      {error && <p className="mt-1.5 text-xs" style={{ color: theme.accent.danger }}>{error}</p>}
    </div>
  );
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium mb-2" style={{ color: theme.text.secondary }}>{label}</label>}
      <select
        className="w-full text-white outline-none appearance-none cursor-pointer transition-all duration-150 focus:ring-2 focus:ring-[#FF5C35]/20"
        style={{
          height: theme.height.input,
          padding: '0 40px 0 16px',
          background: theme.bg.input,
          border: `1px solid ${theme.border.default}`,
          borderRadius: theme.radius.md,
          fontSize: theme.font.size.base,
          fontFamily: "'Inter', sans-serif",
        }}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function Textarea({ label, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium mb-2" style={{ color: theme.text.secondary }}>{label}</label>}
      <textarea
        className="w-full px-4 py-3 text-white outline-none resize-none transition-all duration-150 focus:ring-2 focus:ring-[#FF5C35]/20"
        style={{
          background: theme.bg.input,
          border: `1px solid ${theme.border.default}`,
          borderRadius: theme.radius.md,
          fontSize: theme.font.size.base,
          fontFamily: "'Inter', sans-serif",
          minHeight: '100px',
        }}
        {...props}
      />
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Qidirish...', className = '' }) {
  const { Search } = require('lucide-react');
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2" size={20} style={{ color: theme.text.muted }} />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full text-white outline-none transition-all duration-150 focus:ring-2 focus:ring-[#FF5C35]/20"
        style={{
          height: theme.height.input,
          padding: '0 16px 0 48px',
          background: theme.bg.input,
          border: `1px solid ${theme.border.default}`,
          borderRadius: theme.radius.md,
          fontSize: theme.font.size.base,
          fontFamily: "'Inter', sans-serif",
        }}
      />
    </div>
  );
}