import { useState, useEffect } from 'react';
import api from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package,
  Download, FileText, Calendar, BarChart3
} from 'lucide-react';

function formatPrice(val) {
  const num = Number(val);
  if (num === 0) return "0 so'm";
  return num.toLocaleString('uz-UZ') + " so'm";
}

const STATUS_CONFIG = {
  new: { label: 'Yangi', bg: 'bg-blue-500/15', text: 'text-blue-400' },
  preparing: { label: 'Tayyorlanmoqda', bg: 'bg-amber-500/15', text: 'text-amber-400' },
  ready: { label: 'Tayyor', bg: 'bg-emerald-500/15', text: 'text-emerald-400' },
  completed: { label: 'Tugallangan', bg: 'bg-slate-500/15', text: 'text-slate-400' },
  cancelled: { label: 'Bekor qilingan', bg: 'bg-red-500/15', text: 'text-red-400' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.new;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      {cfg.label}
    </span>
  );
}

export default function Reports() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('today');
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    api.get('/reports/', { params: { period } }).then(r => {
      setData(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, [period]);

  const periods = [
    { key: 'today', label: 'Bugun' },
    { key: 'week', label: 'Hafta' },
    { key: 'month', label: 'Oy' },
    { key: 'year', label: 'Yil' },
  ];

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3rem)]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400">Hisobotlar yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-end gap-6">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Hisobotlar</h1>
            <p className="text-slate-400 mt-1">Biznes analitikasi</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-xl bg-slate-800/50 border border-slate-700/50 p-1.5 gap-1">
            {periods.map(p => (
              <button key={p.key} onClick={() => setPeriod(p.key)}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  period === p.key ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
                style={period === p.key ? { background: '#E11D48' } : {}}>
                {p.label}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 border border-slate-600 hover:bg-slate-700/50 transition-all">
            <Download className="w-4 h-4" /> Excel
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}>
            <FileText className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="rounded-2xl p-6 border border-white/5" style={{ background: '#1E293B' }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#E11D4815' }}>
              <TrendingUp className="w-7 h-7 text-rose-400" />
            </div>
          </div>
          <p className="text-sm text-slate-400 font-medium">Bugungi savdo</p>
          <p className="text-3xl font-extrabold text-white mt-2 tracking-tight">{formatPrice(data?.today_income)}</p>
        </div>
        <div className="rounded-2xl p-6 border border-white/5" style={{ background: '#1E293B' }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#F59E0B15' }}>
              <BarChart3 className="w-7 h-7 text-amber-400" />
            </div>
          </div>
          <p className="text-sm text-slate-400 font-medium">Haftalik savdo</p>
          <p className="text-3xl font-extrabold text-white mt-2 tracking-tight">{formatPrice(data?.week_income)}</p>
        </div>
        <div className="rounded-2xl p-6 border border-white/5" style={{ background: '#1E293B' }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#10B98115' }}>
              <Calendar className="w-7 h-7 text-emerald-400" />
            </div>
          </div>
          <p className="text-sm text-slate-400 font-medium">Oylik savdo</p>
          <p className="text-3xl font-extrabold text-white mt-2 tracking-tight">{formatPrice(data?.month_income)}</p>
        </div>
        <div className="rounded-2xl p-6 border border-white/5" style={{ background: '#1E293B' }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#8B5CF615' }}>
              <DollarSign className="w-7 h-7 text-violet-400" />
            </div>
          </div>
          <p className="text-sm text-slate-400 font-medium">Sof foyda</p>
          <p className="text-3xl font-extrabold text-white mt-2 tracking-tight">{formatPrice(data?.net_profit)}</p>
        </div>
      </div>

      {/* Sales Chart */}
      <div className="rounded-2xl p-6 border border-white/5" style={{ background: '#1E293B' }}>
        <h3 className="text-lg font-bold text-white mb-6">Savdo statistikasi</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.daily_sales || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
              <YAxis stroke="#94A3B8" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '12px' }}
                labelStyle={{ color: '#F8FAFC' }}
                formatter={(value, name) => [formatPrice(value), name === 'income' ? 'Daromad' : 'Xarajat']}
              />
              <Bar dataKey="income" fill="#E11D48" radius={[4, 4, 0, 0]} name="income" />
              <Bar dataKey="expenses" fill="#F59E0B" radius={[4, 4, 0, 0]} name="expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" style={{ marginTop: '16px' }}>
        {/* Product Stats */}
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
          <div className="px-6 py-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-500/10">
                <Package className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Mahsulotlar statistikasi</h3>
                <p className="text-xs text-slate-500">Eng ko'p sotilgan mahsulotlar</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Mahsulot</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sotilgan</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Daromad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data?.product_stats?.length > 0 ? data.product_stats.map((p, i) => (
                  <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center text-xs font-bold text-slate-400">
                          {i + 1}
                        </div>
                        <span className="text-sm font-medium text-white">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="text-sm text-slate-300">{p.total_sold} dona</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm font-bold" style={{ color: '#F59E0B' }}>{formatPrice(p.total_revenue)}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="3" className="px-6 py-10 text-center text-slate-500">
                      Ma'lumotlar yo'q
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Orders Report */}
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
          <div className="px-6 py-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-rose-500/10">
                <ShoppingCart className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Buyurtmalar hisoboti</h3>
                <p className="text-xs text-slate-500">So'nggi buyurtmalar ro'yxati</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">№</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Stol</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Summa</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Holat</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sana</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data?.orders?.length > 0 ? data.orders.map((o) => (
                  <tr key={o.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-white">#{String(o.id).padStart(3, '0')}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-slate-300">{o.table_number ? `Stol ${o.table_number}` : '-'}</span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className="text-sm font-bold" style={{ color: '#F59E0B' }}>{formatPrice(o.total)}</span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm text-slate-400">{o.created_at}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-10 text-center text-slate-500">
                      Buyurtmalar yo'q
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Xarajat va Foyda */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ marginTop: '16px' }}>
        <div className="rounded-2xl p-6 border border-white/5" style={{ background: '#1E293B' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 font-medium">Daromad</p>
              <p className="text-2xl font-extrabold text-emerald-400 mt-2">{formatPrice(data?.period_income)}</p>
            </div>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-500/20">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl p-6 border border-white/5" style={{ background: '#1E293B' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 font-medium">Xarajat</p>
              <p className="text-2xl font-extrabold text-red-400 mt-2">{formatPrice(data?.period_expenses)}</p>
            </div>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-red-500/20">
              <TrendingDown className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl p-6 border border-white/5" style={{ background: '#1E293B' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 font-medium">Sof foyda</p>
              <p className="text-2xl font-extrabold mt-2" style={{ color: '#F59E0B' }}>{formatPrice(data?.net_profit)}</p>
            </div>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: '#F59E0B20' }}>
              <DollarSign className="w-6 h-6" style={{ color: '#F59E0B' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
