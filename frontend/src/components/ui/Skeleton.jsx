import { theme } from './theme';

export function Skeleton({ width, height = '20px', borderRadius, className = '' }) {
  return (
    <div className={`animate-pulse ${className}`} style={{ width, height, borderRadius: borderRadius || theme.radius.md, background: 'rgba(255,255,255,0.05)' }} />
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl p-5 animate-pulse" style={{ background: theme.bg.card, border: `1px solid ${theme.border.default}` }}>
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-3">
          <Skeleton width="60%" height="14px" />
          <Skeleton width="40%" height="28px" />
          <Skeleton width="30%" height="12px" />
        </div>
        <Skeleton width="48px" height="48px" borderRadius="12px" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: theme.bg.card, border: `1px solid ${theme.border.default}` }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 px-5 py-4" style={{ borderBottom: `1px solid ${theme.border.default}` }}>
          {Array.from({ length: cols }).map((_, j) => (
            <Skeleton key={j} width={j === 0 ? '120px' : '80px'} height="16px" />
          ))}
        </div>
      ))}
    </div>
  );
}