import { ChevronDown } from 'lucide-react';

const DARK_SELECT_STYLES = {
  wrapper: {
    position: 'relative',
    width: '100%',
  },
  select: {
    width: '100%',
    height: '42px',
    padding: '0 36px 0 14px',
    borderRadius: '10px',
    background: '#2B3445',
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#FFFFFF',
    fontSize: '14px',
    fontFamily: "'Inter', sans-serif",
    appearance: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
    cursor: 'pointer',
    outline: 'none',
    transition: 'border-color 200ms, box-shadow 200ms',
    colorScheme: 'dark',
  },
  iconWrapper: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    pointerEvents: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#94A3B8',
  },
};

export default function DarkSelect({
  value,
  onChange,
  options = [],
  placeholder,
  disabled = false,
  className = '',
  style = {},
  required = false,
  children,
}) {
  const handleFocus = (e) => {
    e.target.style.borderColor = 'rgba(249,115,22,0.5)';
    e.target.style.boxShadow = '0 0 0 3px rgba(249,115,22,0.1)';
  };

  const handleBlur = (e) => {
    e.target.style.borderColor = 'rgba(255,255,255,0.08)';
    e.target.style.boxShadow = 'none';
  };

  return (
    <div style={{ ...DARK_SELECT_STYLES.wrapper, ...style }} className={className}>
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        style={{
          ...DARK_SELECT_STYLES.select,
          opacity: disabled ? 0.5 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
          color: !value && placeholder ? '#94A3B8' : '#FFFFFF',
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onMouseEnter={(e) => {
          if (document.activeElement !== e.target) {
            e.target.style.borderColor = 'rgba(255,255,255,0.15)';
          }
        }}
        onMouseLeave={(e) => {
          if (document.activeElement !== e.target) {
            e.target.style.borderColor = 'rgba(255,255,255,0.08)';
          }
        }}
      >
        {children ? children : (
          <>
            {placeholder && (
              <option value="" disabled>{placeholder}</option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </>
        )}
      </select>
      <div style={DARK_SELECT_STYLES.iconWrapper}>
        <ChevronDown size={16} />
      </div>
    </div>
  );
}
