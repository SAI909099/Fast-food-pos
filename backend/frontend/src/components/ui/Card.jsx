import { theme } from './theme';

export function Card({ children, className = '', padding, hover, ...props }) {
  return (
    <div
      className={`rounded-2xl transition-all duration-200 ${hover ? 'hover:border-white/15 hover:shadow-lg hover:shadow-black/20' : ''} ${className}`}
      style={{
        background: theme.bg.card,
        border: `1px solid ${theme.border.default}`,
        padding: padding || theme.spacing.xl,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`flex items-center justify-between mb-5 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`font-bold text-white ${className}`} style={{ fontSize: theme.font.size.lg }}>
      {children}
    </h3>
  );
}

export function StatCard({ label, value, icon: Icon, color, trend, trendValue }) {
  return (
    <Card hover className="relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium" style={{ color: theme.text.secondary }}>{label}</p>
          <p className="mt-2 font-extrabold text-white" style={{ fontSize: '28px' }}>{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <span className={`text-xs font-semibold ${trend === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
                {trend === 'up' ? '↑' : '↓'} {trendValue}
              </span>
              <span className="text-xs" style={{ color: theme.text.muted }}>bugun</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
            <Icon size={24} style={{ color }} />
          </div>
        )}
      </div>
      {color && (
        <div className="absolute bottom-0 left-0 right-0 h-1" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />
      )}
    </Card>
  );
}