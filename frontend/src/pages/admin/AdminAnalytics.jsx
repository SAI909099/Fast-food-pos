import { useState, useEffect } from 'react';
import api from '../../api';
import { BarChart3, TrendingUp, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    setLoading(true);
    api.get(`/super/analytics/?period=${period}`).then(res => {
      setData(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [period]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!data) return <div className="text-[#94A3B8] text-center py-10">Xatolik yuz berdi</div>;

  const chartData = data.daily_revenue?.map(d => ({
    ...d,
    revenue: Number(d.revenue),
  })) || [];

  const topProductsData = data.top_products?.map(p => ({
    ...p,
    total_revenue: Number(p.total_revenue),
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Analitika</h1>
          <p className="text-[#94A3B8] text-sm mt-1">Platforma bo'yicha batafsil hisobot</p>
        </div>
        <div className="flex gap-2">
          {[
            { value: 'week', label: 'Hafta' },
            { value: 'month', label: 'Oy' },
            { value: 'year', label: 'Yil' },
          ].map(p => (
            <button key={p.value} onClick={() => setPeriod(p.value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${period === p.value
                ? 'text-white' : 'text-[#94A3B8] hover:text-white bg-white/5 hover:bg-white/10'}`}
              style={period === p.value ? { background: 'linear-gradient(135deg, #F59E0B, #FF5C35)' } : {}}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="rounded-2xl p-5 border border-white/5" style={{ background: '#222B3A' }}>
        <h3 className="text-lg font-semibold text-white mb-4">Daromad dinamikasi</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#222B3A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                labelStyle={{ color: '#fff' }}
                formatter={(value) => [`${Number(value).toLocaleString('uz-UZ')} so'm`, 'Daromad']}
              />
              <Bar dataKey="revenue" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Restaurant Stats */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ background: '#222B3A' }}>
          <h3 className="text-lg font-semibold text-white mb-4">Restoranlar bo'yicha</h3>
          <div className="space-y-3">
            {data.restaurant_stats?.map((r) => (
              <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, #F59E0B, #FF5C35)' }}>
                    {r.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{r.name}</p>
                    <p className="text-xs text-[#64748B]">{r.orders_count} buyurtma &middot; {r.users_count} xodim</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-amber-400">{Number(r.revenue).toLocaleString('uz-UZ')} so'm</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ background: '#222B3A' }}>
          <h3 className="text-lg font-semibold text-white mb-4">Eng ko'p sotilganlar</h3>
          <div className="space-y-3">
            {topProductsData.length === 0 && (
              <p className="text-sm text-[#94A3B8] text-center py-4">Ma'lumotlar yo'q</p>
            )}
            {topProductsData.map((p, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/10 text-sm font-bold text-white">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{p.name}</p>
                    <p className="text-xs text-[#64748B]">{p.total_sold} dona sotilgan</p>
                  </div>
                </div>
                <span className="text-sm font-medium text-white">{Number(p.total_revenue).toLocaleString('uz-UZ')} so'm</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
