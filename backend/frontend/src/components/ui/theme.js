export const theme = {
  bg: {
    primary: '#161B26',
    card: '#222B3A',
    sidebar: '#1B2432',
    input: '#1A2234',
    hover: '#2A3448',
    active: '#FF5C35',
    overlay: 'rgba(0,0,0,0.6)',
  },
  border: {
    default: 'rgba(255,255,255,0.08)',
    hover: 'rgba(255,255,255,0.15)',
    focus: '#FF5C35',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#94A3B8',
    muted: '#64748B',
    inverse: '#0B1120',
  },
  accent: {
    primary: '#FF5C35',
    primaryHover: '#FF744D',
    success: '#22C55E',
    danger: '#EF4444',
    warning: '#F59E0B',
    info: '#3B82F6',
  },
  radius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    full: '9999px',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    xxl: '24px',
  },
  font: {
    size: {
      xs: '12px',
      sm: '14px',
      base: '16px',
      lg: '18px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '32px',
    },
    weight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
  },
  height: {
    input: '52px',
    button: '52px',
    buttonSm: '40px',
    sidebar: '280px',
  },
};

export const cx = (...classes) => classes.filter(Boolean).join(' ');