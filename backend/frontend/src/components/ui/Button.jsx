import { theme } from './theme';

const variants = {
  primary: {
    background: 'linear-gradient(135deg, #FF5C35, #FF4517)',
    color: '#FFF',
    boxShadow: '0 4px 14px rgba(255,92,53,0.35)',
    hoverBg: 'linear-gradient(135deg, #FF744D, #FF5C35)',
  },
  secondary: {
    background: '#2A3448',
    color: '#FFF',
    boxShadow: 'none',
    hoverBg: '#344054',
  },
  danger: {
    background: 'linear-gradient(135deg, #EF4444, #DC2626)',
    color: '#FFF',
    boxShadow: '0 4px 14px rgba(239,68,68,0.35)',
    hoverBg: 'linear-gradient(135deg, #F87171, #EF4444)',
  },
  success: {
    background: 'linear-gradient(135deg, #22C55E, #16A34A)',
    color: '#FFF',
    boxShadow: '0 4px 14px rgba(34,197,94,0.35)',
    hoverBg: 'linear-gradient(135deg, #4ADE80, #22C55E)',
  },
  ghost: {
    background: 'transparent',
    color: '#94A3B8',
    boxShadow: 'none',
    hoverBg: 'rgba(255,255,255,0.05)',
  },
  outline: {
    background: 'transparent',
    color: '#94A3B8',
    boxShadow: 'none',
    hoverBg: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
  },
};

const sizes = {
  sm: { height: '40px', padding: '0 14px', fontSize: theme.font.size.sm, borderRadius: theme.radius.md },
  md: { height: '48px', padding: '0 20px', fontSize: theme.font.size.base, borderRadius: theme.radius.md },
  lg: { height: '56px', padding: '0 28px', fontSize: theme.font.size.lg, borderRadius: theme.radius.lg },
  icon: { height: '48px', width: '48px', padding: '0', fontSize: theme.font.size.base, borderRadius: theme.radius.md },
  iconSm: { height: '40px', width: '40px', padding: '0', fontSize: theme.font.size.sm, borderRadius: theme.radius.md },
};

export default function Button({
  children, variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight,
  fullWidth, disabled, loading, className = '', ...props
}) {
  const v = variants[variant] || variants.primary;
  const s = sizes[size] || sizes.md;

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 active:scale-[0.97] select-none ${fullWidth ? 'w-full' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
      style={{
        background: v.background,
        color: v.color,
        boxShadow: v.boxShadow,
        border: v.border || 'none',
        height: s.height,
        width: size.startsWith('icon') ? s.width : undefined,
        minWidth: size.startsWith('icon') ? s.width : undefined,
        padding: s.padding,
        fontSize: s.fontSize,
        borderRadius: s.borderRadius,
        fontWeight: theme.font.weight.semibold,
        fontFamily: "'Inter', sans-serif",
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = v.hoverBg; }}
      onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.background = v.background; }}
      {...props}
    >
      {loading ? (
        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : (
        <>
          {Icon && <Icon size={size === 'sm' ? 16 : 20} />}
          {children}
          {IconRight && <IconRight size={size === 'sm' ? 16 : 20} />}
        </>
      )}
    </button>
  );
}