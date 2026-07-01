import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import {
  ShoppingCart, Sofa, Package, ChefHat, CircleDollarSign, ArrowRight,
  ReceiptText, Lock
} from 'lucide-react';

function formatPrice(val) {
  const num = Number(val);
  if (num === 0) return "0 so'm";
  return num.toLocaleString('uz-UZ') + " so'm";
}

const STATUS_CONFIG = {
  new: { label: 'Yangi', bg: 'bg-blue-500/15', text: 'text-blue-400', dot: 'bg-blue-400' },
  preparing: { label: 'Tayyorlanmoqda', bg: 'bg-amber-500/15', text: 'text-amber-400', dot: 'bg-amber-400' },
  ready: { label: 'Tayyor', bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  completed: { label: 'Tugallangan', bg: 'bg-slate-500/15', text: 'text-slate-400', dot: 'bg-slate-400' },
  cancelled: { label: 'Bekor qilingan', bg: 'bg-red-500/15', text: 'text-red-400', dot: 'bg-red-400' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.new;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}></span>
      {cfg.label}
    </span>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isReadOnly } = useAuth();

  useEffect(() => {
    api.get('/dashboard/').then(r => {
      setData(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3rem)]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  if (!data) return <div className="text-center text-slate-400 py-20">Ma'lumotlar yuklanmadi</div>;

  const kpis = [
    {
      label: 'Bugungi daromad',
      value: formatPrice(data.today_income),
      icon: CircleDollarSign,
      color: '#E11D48',
      change: null,
    },
    {
      label: 'Bugungi buyurtmalar',
      value: data.today_orders,
      icon: ShoppingCart,
      color: '#F59E0B',
      change: null,
    },
    {
      label: 'Faol stollar',
      value: data.active_tables,
      icon: Sofa,
      color: '#10B981',
      change: null,
    },
    {
      label: 'Oshxonadagi buyurtmalar',
      value: data.preparing_orders,
      icon: ChefHat,
      color: '#8B5CF6',
      change: null,
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-end gap-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Bosh sahifa</h1>
          <p className="text-slate-400 mt-1">Restoranning umumiy holati</p>
        </div>
        {isReadOnly && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20">
            <Lock className="w-4 h-4 text-red-400" />
            <span className="text-xs font-medium text-red-400">Faqat o'qish</span>
          </div>
        )}
        <div className="pb-1 ml-auto">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Bugun</p>
          <p className="text-sm font-semibold text-slate-300">
            {new Date().toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, i) => (
          <div
            key={i}
            className="group rounded-2xl p-6 border border-white/5 hover:border-white/10 transition-all duration-300 hover:shadow-xl hover:shadow-black/20 hover:-translate-y-0.5"
            style={{ background: '#1E293B' }}
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ background: kpi.color + '15' }}
              >
                <kpi.icon className="w-7 h-7" style={{ color: kpi.color }} />
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-400 font-medium">{kpi.label}</p>
              <p className="text-3xl font-extrabold text-white mt-2 tracking-tight">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8" style={{ marginTop: '40px' }}>

        {/* Orders Table - Left */}
        <div className="xl:col-span-2 rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
          <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-rose-500/10">
                <ReceiptText className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Oxirgi buyurtmalar</h2>
                <p className="text-xs text-slate-500">So'nggi 8 ta buyurtma</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/buyurtma')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-all"
            >
              Barchasini ko'rish <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {data.recent_orders?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Buyurtma №</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Stol</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Mahsulotlar</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Summa</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Holat</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Vaqt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.recent_orders.map((order) => (
                    <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-white">#{String(order.id).padStart(3, '0')}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-slate-300">{order.table_number ? `Stol ${order.table_number}` : '-'}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1 max-w-[240px]">
                          {order.items?.slice(0, 3).map((item, idx) => (
                            <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/5 text-xs text-slate-300">
                              {item.product_name} x{item.quantity}
                            </span>
                          ))}
                          {order.items?.length > 3 && (
                            <span className="text-xs text-slate-500">+{order.items.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm font-bold" style={{ color: '#F59E0B' }}>{formatPrice(order.total)}</span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-sm text-slate-400">{order.created_at}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center bg-slate-800/50 mb-4">
                <Package className="w-10 h-10 text-slate-600" />
              </div>
              <p className="text-base font-medium text-slate-400">Buyurtmalar mavjud emas</p>
              <p className="text-sm text-slate-600 mt-1">Hozircha hech qanday buyurtma yo'q</p>
              {!isReadOnly && (
                <button
                  onClick={() => navigate('/buyurtma')}
                  className="mt-4 px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}
                >
                  Yangi buyurtma
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

          {/* Quick Actions */}
          <div className="rounded-2xl p-5 border border-white/5" style={{ background: '#1E293B' }}>
            <h3 className="text-sm font-bold text-white mb-4">Tez harakatlar</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => !isReadOnly && navigate('/buyurtma')}
                disabled={isReadOnly}
                className={`flex flex-col items-center gap-2.5 p-4 rounded-xl border border-white/5 transition-all group ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:border-rose-500/30 hover:bg-rose-500/5'}`}
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-rose-500/10 group-hover:bg-rose-500/20 transition-all">
                  <ShoppingCart className="w-6 h-6 text-rose-400" />
                </div>
                <span className="text-xs font-semibold text-slate-300">Yangi buyurtma</span>
              </button>
              <button
                onClick={() => navigate('/oshxona')}
                className="flex flex-col items-center gap-2.5 p-4 rounded-xl border border-white/5 hover:border-amber-500/30 hover:bg-amber-500/5 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-amber-500/10 group-hover:bg-amber-500/20 transition-all">
                  <ChefHat className="w-6 h-6 text-amber-400" />
                </div>
                <span className="text-xs font-semibold text-slate-300">Oshxona TV</span>
              </button>
            </div>
          </div>

          {/* Table Status Widget */}
          <div className="rounded-2xl p-5 border border-white/5" style={{ background: '#1E293B' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-violet-500/10">
                  <Sofa className="w-4.5 h-4.5 text-violet-400" />
                </div>
                <h3 className="text-sm font-bold text-white">Stollar holati</h3>
              </div>
              <span className="text-xs text-slate-500">{data.active_tables}/{data.tables?.length || 0} band</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {data.tables?.map((t) => (
                <button
                  key={t.id}
                  onClick={() => !isReadOnly && navigate(`/buyurtma/${t.id}`)}
                  disabled={isReadOnly}
                  className={`relative flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all ${
                    isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                  } ${
                    t.is_occupied
                      ? 'border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10'
                      : 'border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10'
                  }`}
                >
                  <span className={`text-lg font-bold ${t.is_occupied ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {t.number}
                  </span>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                    t.is_occupied ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {t.is_occupied ? 'Band' : "Bo'sh"}
                  </span>
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
