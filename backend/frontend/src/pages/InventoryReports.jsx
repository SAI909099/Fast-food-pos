import { useState, useEffect } from 'react';
import api from '../api';
import { BarChart3, TrendingUp, ShoppingCart, Trash2, AlertTriangle, DollarSign, Package } from 'lucide-react';
import DarkSelect from '../components/DarkSelect';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

const REPORT_TYPES = [
  { value: 'value', label: 'Inventar qiymati', icon: DollarSign, color: '#FF5C35' },
  { value: 'most_used', label: 'Ko\'p ishlatiladigan', icon: TrendingUp, color: '#F59E0B' },
  { value: 'consumption', label: 'Sarflangan', icon: Trash2, color: '#8B5CF6' },
  { value: 'purchases', label: 'Xaridlar', icon: ShoppingCart, color: '#10B981' },
  { value: 'waste', label: 'Chiqimlar', icon: AlertTriangle, color: '#EC4899' },
  { value: 'low_stock', label: 'Kam zaxira', icon: AlertTriangle, color: '#EF4444' },
];

const PIE_COLORS = ['#FF5C35', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

export default function InventoryReports() {
  const [reportType, setReportType] = useState('value');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  const load = () => {
    setLoading(true);
    const params = { type: reportType };
    if (['consumption', 'purchases', 'waste'].includes(reportType)) params.days = days;
    api.get('/inventory/reports/', { params }).then(r => { setData(r.data); setLoading(false); });
  };

  useEffect(() => { load(); }, [reportType, days]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          Inventar hisobotlari
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {REPORT_TYPES.map(rt => (
          <button key={rt.value} onClick={() => setReportType(rt.value)}
            className={`flex items-center gap-2 px-4 h-11 rounded-xl text-sm font-medium border transition-all ${
              reportType === rt.value ? 'border-transparent text-white' : 'bg-white/5 border-white/10 text-[#94A3B8] hover:bg-white/10'
            }`}
            style={reportType === rt.value ? { background: `linear-gradient(135deg, ${rt.color}, ${rt.color}CC)` } : {}}>
            <rt.icon className="w-4 h-4" /> {rt.label}
          </button>
        ))}
      </div>

      {['consumption', 'purchases', 'waste'].includes(reportType) && (
        <DarkSelect value={String(days)} onChange={e => setDays(Number(e.target.value))} className="h-11 w-48">
          <option value="7">Oxirgi 7 kun</option>
          <option value="14">Oxirgi 14 kun</option>
          <option value="30">Oxirgi 30 kun</option>
          <option value="90">Oxirgi 90 kun</option>
        </DarkSelect>
      )}

      {loading ? (
        <div className="text-center py-12 text-[#64748B]">Yuklanmoqda...</div>
      ) : !data || !data.data ? (
        <div className="text-center py-12 text-[#64748B]">Ma'lumot topilmadi</div>
      ) : (
        <div className="space-y-6">
          {reportType === 'value' && (
            <>
              <div className="bg-[#222B3A] rounded-2xl border border-white/10 p-6">
                <h3 className="text-white font-bold text-lg mb-4">Jami inventar qiymati: {formatPrice(data.total)}</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.data.slice(0, 15)}>
                      <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} angle={-45} textAnchor="end" height={80} />
                      <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                        labelStyle={{ color: '#fff' }} itemStyle={{ color: '#FF5C35' }}
                        formatter={(v) => formatPrice(v)} />
                      <Bar dataKey="total_value" fill="#FF5C35" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-[#222B3A] rounded-2xl border border-white/10 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Ingredient</th>
                      <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Birlik</th>
                      <th className="text-right px-6 py-4 text-[#94A3B8] font-medium">Zaxira</th>
                      <th className="text-right px-6 py-4 text-[#94A3B8] font-medium">Narx</th>
                      <th className="text-right px-6 py-4 text-[#94A3B8] font-medium">Qiymat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map((item, idx) => (
                      <tr key={idx} className="border-b border-white/5 hover:bg-white/[0.02]">
                        <td className="px-6 py-4 font-medium text-white">{item.name}</td>
                        <td className="px-6 py-4 text-slate-300">{item.unit}</td>
                        <td className="px-6 py-4 text-right text-slate-300 font-mono">{item.current_stock}</td>
                        <td className="px-6 py-4 text-right text-slate-300">{formatPrice(item.average_cost)}</td>
                        <td className="px-6 py-4 text-right text-white font-semibold">{formatPrice(item.total_value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {reportType === 'most_used' && data.data.length > 0 && (
            <div className="bg-[#222B3A] rounded-2xl border border-white/10 p-6">
              <h3 className="text-white font-bold text-lg mb-4">Eng ko'p sotiladigan mahsulotlar</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.data.slice(0, 8)} dataKey="total_qty" nameKey="product__name" cx="50%" cy="50%" outerRadius={120} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>
                        {data.data.slice(0, 8).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {data.data.slice(0, 10).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#0F172A]">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                        <span className="text-slate-300 text-sm">{item.product__name}</span>
                      </div>
                      <span className="text-white font-mono font-semibold">{item.total_qty} dona</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {(reportType === 'consumption' || reportType === 'purchases' || reportType === 'waste') && data.data.length > 0 && (
            <div className="bg-[#222B3A] rounded-2xl border border-white/10 p-6">
              <h3 className="text-white font-bold text-lg mb-4">
                {reportType === 'consumption' ? 'Sarflangan ingredientlar' : reportType === 'purchases' ? 'Xaridlar' : 'Chiqimlar'} — {days} kun
              </h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.data.slice(0, 15)}>
                    <XAxis dataKey={reportType === 'purchases' ? 'ingredient__name' : 'ingredient__name'} tick={{ fill: '#94A3B8', fontSize: 11 }} angle={-45} textAnchor="end" height={80} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                    <Bar dataKey={reportType === 'purchases' ? 'total_spent' : 'total_qty'} fill={REPORT_TYPES.find(r => r.value === reportType)?.color || '#FF5C35'} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {reportType === 'low_stock' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.data.map((item, idx) => (
                  <div key={idx} className="bg-[#222B3A] rounded-2xl border border-amber-500/20 p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <AlertTriangle className="w-5 h-5 text-amber-400" />
                      <h4 className="text-white font-semibold">{item.name}</h4>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#94A3B8]">Joriy:</span>
                        <span className="text-amber-400 font-mono">{item.current_stock} {item.unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#94A3B8]">Minimal:</span>
                        <span className="text-white font-mono">{item.minimum_stock} {item.unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#94A3B8]">Kamchilik:</span>
                        <span className="text-[#FF5C35] font-mono font-semibold">{item.deficit} {item.unit}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {data.data.length === 0 && (
                <div className="text-center py-12 text-[#64748B]">Barcha ingredientlar zaxirada</div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}