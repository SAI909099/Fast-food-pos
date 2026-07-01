import { useState, useEffect } from 'react';
import api from '../../api';
import {
  Store, Users, ShoppingCart, DollarSign,
  TrendingUp, ArrowUpRight, Clock, CheckCircle2
} from 'lucide-react';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/super/dashboard/').then(res => {
      setData(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!data) return <div className="text-slate-400 text-center py-10">Xatolik yuz berdi</div>;

  const stats = [
    { label: 'Jami restoranlar', value: data.total_restaurants, icon: Store, color: '#F59E0B', gradient: 'from-amber-500 to-orange-500' },
    { label: 'Faol restoranlar', value: data.active_restaurants, icon: CheckCircle2, color: '#10B981', gradient: 'from-emerald-500 to-green-500' },
    { label: 'Jami foydalanuvchilar', value: data.total_users, icon: Users, color: '#6366F1', gradient: 'from-indigo-500 to-purple-500' },
    { label: 'Jami buyurtmalar', value: data.total_orders, icon: ShoppingCart, color: '#EC4899', gradient: 'from-pink-500 to-rose-500' },
    { label: 'Jami daromad', value: Number(data.total_revenue).toLocaleString('uz-UZ') + ' so\'m', icon: DollarSign, color: '#E11D48', gradient: 'from-rose-500 to-red-500' },
    { label: 'Oylik daromad', value: Number(data.month_revenue).toLocaleString('uz-UZ') + ' so\'m', icon: TrendingUp, color: '#8B5CF6', gradient: 'from-violet-500 to-purple-500' },
  ];

  const statusColors = {
    new: 'bg-blue-500/20 text-blue-400',
    preparing: 'bg-amber-500/20 text-amber-400',
    ready: 'bg-green-500/20 text-green-400',
    completed: 'bg-emerald-500/20 text-emerald-400',
    cancelled: 'bg-red-500/20 text-red-400',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Bosh sahifa</h1>
        <p className="text-slate-400 text-sm mt-1">Platforma umumiy ko'rinishi</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="rounded-2xl p-5 border border-white/5" style={{ background: '#1E293B' }}>
            <div className="flex items-center justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br ${stat.gradient}`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl p-5 border border-white/5" style={{ background: '#1E293B' }}>
          <h3 className="text-lg font-semibold text-white mb-4">So'nggi buyurtmalar</h3>
          <div className="space-y-3">
            {data.recent_orders?.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/10">
                    <ShoppingCart className="w-4 h-4 text-slate-300" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">#{order.id} - {order.restaurant_name}</p>
                    <p className="text-xs text-slate-400">
                      {order.table_number ? `Stol ${order.table_number}` : "Stolsiz"} &middot; {order.created_at}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">{Number(order.total).toLocaleString('uz-UZ')} so'm</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[order.status] || 'bg-slate-500/20 text-slate-400'}`}>
                    {order.status_display}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl p-5 border border-white/5" style={{ background: '#1E293B' }}>
          <h3 className="text-lg font-semibold text-white mb-4">Tezkor ma'lumotlar</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
              <span className="text-sm text-slate-400">Nofaol restoranlar</span>
              <span className="text-sm font-bold text-red-400">{data.inactive_restaurants}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
              <span className="text-sm text-slate-400">Nofaol foydalanuvchilar</span>
              <span className="text-sm font-bold text-red-400">{data.total_users - data.active_users}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
              <span className="text-sm text-slate-400">Tugallangan buyurtmalar</span>
              <span className="text-sm font-bold text-emerald-400">{data.completed_orders}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
              <span className="text-sm text-slate-400">Haftalik daromad</span>
              <span className="text-sm font-bold text-amber-400">{Number(data.week_revenue).toLocaleString('uz-UZ')} so'm</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
