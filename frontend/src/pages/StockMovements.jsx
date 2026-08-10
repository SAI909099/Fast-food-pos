import { useState, useEffect } from 'react';
import api from '../api';
import { Search, ArrowRightLeft, Filter, ShoppingCart, AlertTriangle, Settings, TrendingDown } from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

const MOVEMENT_TYPES = [
  { value: 'purchase', label: 'Xarid', icon: ShoppingCart, color: 'text-[#22C55E]', bg: 'bg-[#22C55E]/10' },
  { value: 'sale', label: 'Sotish', icon: TrendingDown, color: 'text-[#FF5C35]', bg: 'bg-[#FF5C35]/10' },
  { value: 'waste', label: 'Chiqim', icon: AlertTriangle, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' },
  { value: 'adjustment', label: 'Tahrirlash', icon: Settings, color: 'text-blue-400', bg: 'bg-blue-500/10' },
];

export default function StockMovements() {
  const [movements, setMovements] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (filterType) params.movement_type = filterType;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    api.get('/stock-movements/', { params }).then(r => { setMovements(r.data); setLoading(false); });
  };

  useEffect(() => { load(); }, [search, filterType, dateFrom, dateTo]);

  const getTypeInfo = (type) => MOVEMENT_TYPES.find(t => t.value === type) || MOVEMENT_TYPES[0];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
            <ArrowRightLeft className="w-5 h-5 text-white" />
          </div>
          Stock harakatlari
        </h1>
        <p className="text-[#94A3B8] text-sm mt-1">{movements.length} ta harakat</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <input type="text" placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm placeholder:text-[#64748B] focus:border-[#FF5C35] focus:outline-none" />
        </div>
        <DarkSelect value={filterType} onChange={e => setFilterType(e.target.value)} className="h-11 min-w-[160px]">
          <option value="">Barcha turlar</option>
          {MOVEMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </DarkSelect>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
          className="h-11 px-4 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
        <span className="text-[#64748B] text-sm">gacha</span>
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
          className="h-11 px-4 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
      </div>

      <div className="bg-[#222B3A] rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Sana</th>
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Ingredient</th>
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Turi</th>
                <th className="text-right px-6 py-4 text-[#94A3B8] font-medium">Miqdor</th>
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Manba</th>
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Xodim</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="px-6 py-12 text-center text-[#64748B]">Yuklanmoqda...</td></tr>
              ) : movements.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-12 text-center text-[#64748B]">Harakatlar topilmadi</td></tr>
              ) : movements.map(m => {
                const typeInfo = getTypeInfo(m.movement_type);
                return (
                  <tr key={m.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 text-slate-300">{new Date(m.created_at).toLocaleString('uz-UZ')}</td>
                    <td className="px-6 py-4 font-medium text-white">{m.ingredient_name}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${typeInfo.bg} ${typeInfo.color}`}>
                        <typeInfo.icon className="w-3.5 h-3.5" /> {m.movement_type_display}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-right font-mono font-semibold ${Number(m.quantity) >= 0 ? 'text-[#22C55E]' : 'text-[#FF5C35]'}`}>
                      {Number(m.quantity) >= 0 ? '+' : ''}{Number(m.quantity).toFixed(1)}
                    </td>
                    <td className="px-6 py-4 text-[#94A3B8] text-xs">{m.reference || '-'}</td>
                    <td className="px-6 py-4 text-[#94A3B8]">{m.created_by_name || '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}