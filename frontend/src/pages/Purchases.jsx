import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Plus, Search, X, ShoppingCart, Filter } from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

function PurchaseModal({ open, onClose, ingredients, onSave }) {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    ingredient: '', quantity: '', unit_price: '', supplier: '', invoice_number: '', date: today, notes: ''
  });

  useEffect(() => {
    if (open) setForm({ ingredient: '', quantity: '', unit_price: '', supplier: '', invoice_number: '', date: today, notes: '' });
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...form, quantity: Number(form.quantity), unit_price: Number(form.unit_price),
      ingredient: Number(form.ingredient)
    };
    api.post('/purchases/', data).then(() => { onSave(); onClose(); });
  };

  const selectedIngredient = ingredients.find(i => i.id === Number(form.ingredient));
  const total = Number(form.quantity || 0) * Number(form.unit_price || 0);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#222B3A] rounded-2xl border border-white/10 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">Yangi xarid</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5 text-[#94A3B8]" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Ingredient *</label>
            <DarkSelect value={form.ingredient} onChange={e => setForm({...form, ingredient: e.target.value})} required>
              <option value="">Ingredient tanlash</option>
              {ingredients.filter(i => i.is_active).map(i => (
                <option key={i.id} value={i.id}>{i.name} (Zaxira: {i.current_stock} {i.unit_display})</option>
              ))}
            </DarkSelect>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Miqdor *</label>
              <input type="number" step="0.01" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} required
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Narx (so'm) *</label>
              <input type="number" value={form.unit_price} onChange={e => setForm({...form, unit_price: e.target.value})} required
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
          </div>
          {selectedIngredient && (
            <div className="bg-[#0F172A] rounded-xl p-4 flex items-center justify-between">
              <span className="text-[#94A3B8] text-sm">Jami summa</span>
              <span className="text-white font-bold text-lg">{formatPrice(total)}</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Yetkazib beruvchi</label>
              <input type="text" value={form.supplier} onChange={e => setForm({...form, supplier: e.target.value})}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Sana *</label>
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Invoys raqami</label>
            <input type="text" value={form.invoice_number} onChange={e => setForm({...form, invoice_number: e.target.value})}
              className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Eslatmalar</label>
            <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows="2"
              className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none resize-none" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl bg-white/5 text-[#94A3B8] hover:bg-white/10 text-sm font-medium">Bekor qilish</button>
            <button type="submit" className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>Saqlash</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Purchases() {
  const { isReadOnly } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    api.get('/purchases/', { params }).then(r => { setPurchases(r.data); setLoading(false); });
  };

  useEffect(() => { load(); }, [search, dateFrom, dateTo]);
  useEffect(() => { api.get('/ingredients/').then(r => setIngredients(r.data)); }, []);

  const totalSpent = purchases.reduce((sum, p) => sum + Number(p.total_price || 0), 0);

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
              <ShoppingCart className="w-4 h-4 md:w-5 md:h-5 text-white" />
            </div>
            Xaridlar
          </h1>
          <p className="text-[#94A3B8] text-xs md:text-sm mt-1">{purchases.length} ta • Jami: {formatPrice(totalSpent)}</p>
        </div>
        {!isReadOnly && (
          <button onClick={() => setShowModal(true)} className="flex items-center justify-center gap-2 px-4 md:px-5 py-2.5 rounded-xl text-white text-sm font-semibold w-full sm:w-auto" style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
            <Plus className="w-4 h-4" /> <span className="sm:hidden">Yangi</span><span className="hidden sm:inline">Yangi xarid</span>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <input type="text" placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm placeholder:text-[#64748B] focus:border-[#FF5C35] focus:outline-none" />
        </div>
        <div className="flex items-center gap-2">
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            className="h-11 px-3 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
          <span className="text-[#64748B] text-xs hidden sm:inline">gacha</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            className="h-11 px-3 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
        </div>
      </div>

      <div className="bg-[#222B3A] rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs md:text-sm min-w-[600px]">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-4 md:px-6 py-3 md:py-4 text-[#94A3B8] font-medium">Sana</th>
                <th className="text-left px-4 py-3 text-[#94A3B8] font-medium">Ingredient</th>
                <th className="text-left px-4 py-3 text-[#94A3B8] font-medium hidden sm:table-cell">Yetkazib</th>
                <th className="text-right px-4 py-3 text-[#94A3B8] font-medium">Miqdor</th>
                <th className="text-right px-4 md:px-6 py-3 md:py-4 text-[#94A3B8] font-medium">Jami</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-12 text-center text-[#64748B]">Yuklanmoqda...</td></tr>
              ) : purchases.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-12 text-center text-[#64748B]">Topilmadi</td></tr>
              ) : purchases.map(p => (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-xs md:text-sm">{new Date(p.date).toLocaleDateString('uz-UZ')}</td>
                  <td className="px-4 py-3 md:py-4 font-medium text-white text-xs md:text-sm">{p.ingredient_name}</td>
                  <td className="px-4 py-3 md:py-4 text-[#94A3B8] text-xs hidden sm:table-cell">{p.supplier || '-'}</td>
                  <td className="px-4 py-3 md:py-4 text-right text-slate-300 font-mono text-xs md:text-sm">{Number(p.quantity).toFixed(1)}</td>
                  <td className="px-4 md:px-6 py-3 md:py-4 text-right text-white font-semibold text-xs md:text-sm">{formatPrice(p.total_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PurchaseModal open={showModal} onClose={() => setShowModal(false)} ingredients={ingredients} onSave={load} />
    </div>
  );
}