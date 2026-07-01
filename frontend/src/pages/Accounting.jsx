import { useState, useEffect } from 'react';
import api from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingDown, TrendingUp, Plus, X, Calendar } from 'lucide-react';

function formatPrice(val) {
  const num = Number(val);
  if (num === 0) return '0 so\'m';
  return num.toLocaleString('uz-UZ') + ' so\'m';
}

const CATEGORIES = [
  { value: 'mahsulot', label: 'Mahsulotlar', color: '#E11D48' },
  { value: 'kommunal', label: 'Kommunal', color: '#F59E0B' },
  { value: 'ish_haqi', label: 'Ish haqi', color: '#10B981' },
  { value: 'reklama', label: 'Reklama', color: '#3B82F6' },
  { value: 'transport', label: 'Transport', color: '#8B5CF6' },
  { value: 'boshqa', label: 'Boshqa', color: '#EC4899' },
];

export default function Accounting() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('today');
  const [expenses, setExpenses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'boshqa', amount: '', date: new Date().toISOString().split('T')[0] });
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    api.get('/accounting/', { params: { period } }).then(r => {
      setData(r.data);
      setLoading(false);
    });
  };

  const loadExpenses = () => {
    api.get('/expenses/', { params: { period } }).then(r => setExpenses(r.data));
  };

  useEffect(() => { loadData(); loadExpenses(); }, [period]);

  const handleAddExpense = (e) => {
    e.preventDefault();
    api.post('/expenses/', { ...form, amount: Number(form.amount) }).then(() => {
      setShowModal(false);
      setForm({ name: '', category: 'boshqa', amount: '', date: new Date().toISOString().split('T')[0] });
      loadData();
      loadExpenses();
    });
  };

  const handleDeleteExpense = (id) => {
    if (confirm('Xarajatni o\'chirishni xohlaysizmi?')) {
      api.delete(`/expenses/${id}/`).then(() => { loadData(); loadExpenses(); });
    }
  };

  if (loading) {
    return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  const periods = [
    { key: 'today', label: 'Bugun' },
    { key: 'week', label: 'Hafta' },
    { key: 'month', label: 'Oy' },
    { key: 'year', label: 'Yil' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Buxgalteriya</h1>
          <p className="text-slate-400 mt-1">Moliyaviy hisobotlar</p>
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
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}>
            <Plus className="w-5 h-5" /> Xarajat qo'shish
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-6 border border-slate-700/50" style={{ background: '#1E293B' }}>
          <h3 className="text-lg font-semibold text-white mb-4">Savdo grafigi</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.daily_sales || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#F8FAFC' }}
                  formatter={(value) => [formatPrice(value), 'Daromad']}
                />
                <Bar dataKey="income" fill="#E11D48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl p-6 border border-slate-700/50" style={{ background: '#1E293B' }}>
          <h3 className="text-lg font-semibold text-white mb-4">Xarajat grafigi</h3>
          <div className="h-64">
            {data?.expense_breakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.expense_breakdown} dataKey="total" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {data.expense_breakdown.map((entry) => (
                      <Cell key={entry.category} fill={CATEGORIES.find(c => c.value === entry.category)?.color || '#EC4899'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatPrice(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">
                <p>Xarajatlar yo'q</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '16px' }}>
        <h3 className="text-lg font-semibold text-white mb-6" style={{ color: '#F59E0B' }}>Savdo statistikasi</h3>
        <div className="space-y-5">
          <div className="rounded-2xl p-6 border border-slate-700/50" style={{ background: '#1E293B' }}>
            <p className="text-sm text-slate-400 mb-2">Bugungi savdo</p>
            <p className="text-3xl font-extrabold text-emerald-400">{formatPrice(data?.today_income)}</p>
          </div>
          <div className="rounded-2xl p-6 border border-slate-700/50" style={{ background: '#1E293B' }}>
            <p className="text-sm text-slate-400 mb-2">Haftalik savdo</p>
            <p className="text-3xl font-extrabold text-emerald-400">{formatPrice(data?.week_income)}</p>
          </div>
          <div className="rounded-2xl p-6 border border-slate-700/50" style={{ background: '#1E293B' }}>
            <p className="text-sm text-slate-400 mb-2">Oylik savdo</p>
            <p className="text-3xl font-extrabold text-emerald-400">{formatPrice(data?.month_income)}</p>
          </div>
          <div className="rounded-2xl p-6 border border-slate-700/50" style={{ background: '#1E293B' }}>
            <p className="text-sm text-slate-400 mb-2">Sof foyda</p>
            <p className="text-3xl font-extrabold" style={{ color: '#F59E0B' }}>{formatPrice(data?.net_profit)}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-700/50" style={{ background: '#1E293B', marginTop: '32px' }}>
        <div className="p-5 border-b border-slate-700/50">
          <h3 className="text-lg font-semibold text-white">Xarajatlar tarixi</h3>
        </div>
        <div className="p-5">
          {expenses.length === 0 ? (
            <p className="text-center text-slate-400 py-6">Xarajatlar yo'q</p>
          ) : (
            <div className="space-y-3">
              {expenses.map(exp => (
                <div key={exp.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700/30">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-500/10">
                      <TrendingDown className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{exp.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {exp.category && (
                          <span className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              background: (CATEGORIES.find(c => c.value === exp.category)?.color || '#EC4899') + '20',
                              color: CATEGORIES.find(c => c.value === exp.category)?.color || '#EC4899',
                            }}>
                            {exp.category_display || exp.category}
                          </span>
                        )}
                        <p className="text-xs text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {exp.date}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-red-400">-{formatPrice(exp.amount)}</span>
                    <button onClick={() => handleDeleteExpense(exp.id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-md rounded-2xl p-6 border border-slate-700/50 animate-fade-in" style={{ background: '#1E293B' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Xarajat qo'shish</h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Xarajat nomi</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Kategoriya</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 appearance-none">
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Summa (so'm)</label>
                <input type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all" required min="0" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Sana</label>
                <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all" required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-slate-700/50 transition-all">Bekor qilish</button>
                <button type="submit" className="flex-1 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}>Qo'shish</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
