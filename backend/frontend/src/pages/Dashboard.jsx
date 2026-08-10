import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import { theme } from '../components/ui/theme';
import { Card, StatCard, Badge, EmptyState, CardSkeleton } from '../components/ui';
import Button from '../components/ui/Button';
import {
  ShoppingCart, Sofa, Package, ChefHat, CircleDollarSign, ArrowRight,
  ReceiptText, Lock, TrendingUp, Clock
} from 'lucide-react';

function formatPrice(val) {
  const num = Number(val);
  if (num === 0) return "0 so'm";
  return num.toLocaleString('uz-UZ') + " so'm";
}

const STATUS_CONFIG = {
  new: { label: 'Yangi', color: '#3B82F6' },
  preparing: { label: 'Tayyorlanmoqda', color: '#F59E0B' },
  ready: { label: 'Tayyor', color: '#22C55E' },
  completed: { label: 'Tugallangan', color: '#64748B' },
  cancelled: { label: 'Bekor', color: '#EF4444' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.new;
  return <Badge color={cfg.color}>{cfg.label}</Badge>;
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isReadOnly } = useAuth();

  useEffect(() => {
    api.get('/dashboard/').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (!data) return <EmptyState icon={Package} title="Ma'lumotlar yuklanmadi" />;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">Bosh sahifa</h1>
          <p className="mt-1 text-sm md:text-base" style={{ color: theme.text.secondary }}>Restoranning umumiy holati</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: theme.text.muted }}>Bugun</p>
          <p className="text-sm font-semibold" style={{ color: theme.text.secondary }}>
            {new Date().toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      {/* KPI Cards - Mobile: 2 columns, Tablet: 4 columns */}
      <div className="grid grid-cols-2 md:grid-cols-4" style={{ gap: '24px' }}>
        <StatCard label="Bugungi daromad" value={formatPrice(data.today_income)} icon={CircleDollarSign} color={theme.accent.primary} />
        <StatCard label="Buyurtmalar" value={data.today_orders} icon={ShoppingCart} color={theme.accent.warning} />
        <StatCard label="Faol stollar" value={data.active_tables} icon={Sofa} color={theme.accent.success} />
        <StatCard label="Oshxonada" value={data.preparing_orders} icon={ChefHat} color={theme.accent.info} />
      </div>

      {/* Main Content - Stack on mobile */}
      <div className="grid grid-cols-1 xl:grid-cols-3" style={{ gap: '24px' }}>
        {/* Orders Table */}
        <Card className="xl:col-span-2" padding="0">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 md:px-6 py-4 md:py-5 gap-3" style={{ borderBottom: `1px solid ${theme.border.default}` }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center" style={{ background: `${theme.accent.primary}15` }}>
                <ReceiptText size={18} style={{ color: theme.accent.primary }} />
              </div>
              <div>
                <h2 className="font-bold text-white text-sm md:text-base">Oxirgi buyurtmalar</h2>
                <p className="text-xs hidden sm:block" style={{ color: theme.text.muted }}>So'nggi buyurtmalar</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" icon={ArrowRight} onClick={() => navigate('/buyurtma')}>Barchasini ko'rish</Button>
          </div>

          {data.recent_orders?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr style={{ borderBottom: `1px solid ${theme.border.default}` }}>
                    <th className="text-left px-4 md:px-6 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: theme.text.muted }}>Buyurtma</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider hidden sm:table-cell" style={{ color: theme.text.muted }}>Stol</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider hidden md:table-cell" style={{ color: theme.text.muted }}>Mahsulotlar</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: theme.text.muted }}>Summa</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider hidden sm:table-cell" style={{ color: theme.text.muted }}>Holat</th>
                    <th className="text-right px-4 md:px-6 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: theme.text.muted }}>Vaqt</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent_orders.map((order) => (
                    <tr key={order.id} style={{ borderBottom: `1px solid ${theme.border.default}` }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        <span className="font-bold text-white">#{String(order.daily_number).padStart(3, '0')}</span>
                      </td>
                      <td className="px-4 py-3 md:py-4 text-sm hidden sm:table-cell" style={{ color: theme.text.secondary }}>{order.table_number || '-'}</td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-sm" style={{ color: theme.text.secondary }}>{order.items_count} ta</span>
                      </td>
                      <td className="px-4 py-3 md:py-4 text-right font-bold text-white">{formatPrice(order.total)}</td>
                      <td className="px-4 py-3 text-center hidden sm:table-cell"><StatusBadge status={order.status} /></td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-right text-sm" style={{ color: theme.text.muted }}>
                        {new Date(order.created_at).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon={ReceiptText} title="Buyurtmalar yo'q" description="Hozircha buyurtmalar mavjud emas" />
          )}
        </Card>

        {/* Quick Actions */}
        <Card>
          <h3 className="font-bold text-white mb-4 md:mb-5 text-sm md:text-base">Tezkor harakatlar</h3>
          <div className="space-y-2 md:space-y-3">
            {[
              { label: 'Yangi buyurtma', icon: ShoppingCart, path: '/buyurtma', color: theme.accent.primary },
              { label: 'Oshxona TV', icon: ChefHat, path: '/oshxona', color: theme.accent.warning },
              { label: 'Stollar', icon: Sofa, path: '/stollar', color: theme.accent.success },
              { label: 'Hisobotlar', icon: TrendingUp, path: '/hisobotlar', color: theme.accent.info },
            ].map((action) => (
              <button key={action.path} onClick={() => navigate(action.path)}
                className="w-full flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-xl transition-all text-left"
                style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${theme.border.default}` }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = theme.border.hover; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = theme.border.default; }}>
                <div className="w-9 h-9 md:w-11 md:h-11 rounded-xl flex items-center justify-center" style={{ background: `${action.color}15` }}>
                  <action.icon size={18} style={{ color: action.color }} />
                </div>
                <div className="flex-1">
                  <span className="font-semibold text-white text-xs md:text-sm">{action.label}</span>
                </div>
                <ArrowRight size={16} style={{ color: theme.text.muted }} />
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}