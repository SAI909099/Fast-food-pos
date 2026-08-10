import { theme } from './theme';

export function Table({ children, className = '' }) {
  return (
    <div className={`rounded-2xl overflow-hidden ${className}`} style={{ background: theme.bg.card, border: `1px solid ${theme.border.default}` }}>
      <div className="overflow-x-auto">
        <table className="w-full">{children}</table>
      </div>
    </div>
  );
}

export function Thead({ children }) {
  return (
    <thead>
      <tr style={{ borderBottom: `1px solid ${theme.border.default}` }}>{children}</tr>
    </thead>
  );
}

export function Th({ children, className = '', align = 'left' }) {
  return (
    <th className={`px-5 py-4 font-semibold whitespace-nowrap ${className}`} style={{ color: theme.text.secondary, fontSize: theme.font.size.sm, textAlign: align }}>
      {children}
    </th>
  );
}

export function Tbody({ children }) {
  return <tbody>{children}</tbody>;
}

export function Tr({ children, className = '', hover = true }) {
  return (
    <tr
      className={`transition-colors ${className}`}
      style={{ borderBottom: `1px solid ${theme.border.default}` }}
      onMouseEnter={e => { if (hover) e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
      onMouseLeave={e => { if (hover) e.currentTarget.style.background = 'transparent'; }}
    >
      {children}
    </tr>
  );
}

export function Td({ children, className = '', align = 'left' }) {
  return (
    <td className={`px-5 py-4 whitespace-nowrap ${className}`} style={{ fontSize: theme.font.size.sm, textAlign: align }}>
      {children}
    </td>
  );
}

export function Badge({ children, color = '#94A3B8', variant = 'filled' }) {
  const styles = {
    filled: { background: `${color}20`, color, border: 'none' },
    outlined: { background: 'transparent', color, border: `1px solid ${color}40` },
  };
  return (
    <span className="inline-flex items-center px-3 py-1 rounded-full font-semibold" style={{ ...styles[variant], fontSize: theme.font.size.xs }}>
      {children}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && <Icon size={48} style={{ color: theme.text.muted, marginBottom: '16px' }} />}
      <h3 className="font-semibold text-white mb-2" style={{ fontSize: theme.font.size.lg }}>{title}</h3>
      {description && <p style={{ color: theme.text.secondary, fontSize: theme.font.size.sm, maxWidth: '360px' }}>{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}