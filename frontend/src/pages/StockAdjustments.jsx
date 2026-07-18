import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Plus, Search, X, Settings, ArrowUp, ArrowDown } from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

function AdjustmentModal({ open, onClose, ingredients, onSave }) {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({ ingredient: '', new_stock: '', reason: '', date: today });
  const [selectedIngredient, setSelectedIngredient] = useState(null);

  useEffect(() => {
    if (open) {
      setForm({ ingredient: '', new_stock: '', reason: '', date: today });
      setSelectedIngredient(null);
    }
  }, [open]);

  if (!open) return null;

  const handleIngredientChange = (val) => {
    const ing = ingredients.find(i => i.id === Number(val));
    setSelectedIngredient(ing || null);
    setForm({...form, ingredient: val, new_stock: ing ? String(ing.current_stock) : ''});
  };

  const difference = selectedIngredient ? Number(form.new_stock || 0) - Number(selectedIngredient.current_stock) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { ...form, new_stock: Number(form.new_stock), ingredient: Number(form.ingredient) };
    api.post('/stock-adjustments/', data).then(() => { onSave(); onClose(); });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#222B3A] rounded-2xl border border-white/10 w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">Stock tahrirlash</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5 text-[#94A3B8]" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Ingredient *</label>
            <DarkSelect value={form.ingredient} onChange={e => handleIngredientChange(e.target.value)} required>
              <option value="">Ingredient tanlash</option>
              {ingredients.filter(i => i.is_active).map(i => (
                <option key={i.id} value={i.id}>{i.name} (Zaxira: {i.current_stock} {i.unit_display})</option>
              ))}
            </DarkSelect>
          </div>
          {selectedIngredient && (
            <div className="bg-[#0F172A] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8] text-sm">Joriy zaxira</span>
                <span className="text-white font-mono font-semibold">{Number(selectedIngredient.current_stock).toFixed(1)} {selectedIngredient.unit_display}</span>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Haqiqiy zaxira *</label>
                <input type="number" step="0.01" value={form.new_stock} onChange={e => setForm({...form, new_stock: e.target.value})} required
                  className="w-full h-11 px-4 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
              </div>
              {form.new_stock && (
                <div className={`flex items-center justify-between rounded-lg p-2 ${difference >= 0 ? 'bg-[#22C55E]/10' : 'bg-[#FF5C35]/10'}`}>
                  <span className="text-[#94A3B8] text-sm">Farq</span>
                  <span className={`font-mono font-bold flex items-center gap-1 ${difference >= 0 ? 'text-[#22C55E]' : 'text-[#FF5C35]'}`}>
                    {difference >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                    {difference >= 0 ? '+' : ''}{difference.toFixed(1)} {selectedIngredient.unit_display}
                  </span>
                </div>
              )}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Sana *</label>
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Sabab *</label>
            <textarea value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} rows="2" required placeholder="Tahrirlash sababini kiriting..."
              className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm placeholder:text-[#64748B] focus:border-[#FF5C35] focus:outline-none resize-none" />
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

export default function StockAdjustments() {
  const { isReadOnly } = useAuth();
  const [adjustments, setAdjustments] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    api.get('/stock-adjustments/', { params }).then(r => { setAdjustments(r.data); setLoading(false); });
  };

  useEffect(() => { load(); }, [search]);
  useEffect(() => { api.get('/ingredients/').then(r => setIngredients(r.data)); }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' }}>
              <Settings className="w-5 h-5 text-white" />
            </div>
            Stock tahrirlash
          </h1>
          <p className="text-[#94A3B8] text-sm mt-1">{adjustments.length} ta tahrirlash</p>
        </div>
        {!isReadOnly && (
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' }}>
            <Plus className="w-4 h-4" /> Tahrirlash qo'shish
          </button>
        )}
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
        <input type="text" placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm placeholder:text-[#64748B] focus:border-[#FF5C35] focus:outline-none" />
      </div>

      <div className="bg-[#222B3A] rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Sana</th>
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Ingredient</th>
                <th className="text-right px-6 py-4 text-[#94A3B8] font-medium">Joriy</th>
                <th className="text-right px-6 py-4 text-[#94A3B8] font-medium">Yangi</th>
                <th className="text-right px-6 py-4 text-[#94A3B8] font-medium">Farq</th>
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Sabab</th>
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Xodim</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="px-6 py-12 text-center text-[#64748B]">Yuklanmoqda...</td></tr>
              ) : adjustments.length === 0 ? (
                <tr><td colSpan="7" className="px-6 py-12 text-center text-[#64748B]">Tahrirlashlar topilmadi</td></tr>
              ) : adjustments.map(a => (
                <tr key={a.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4 text-slate-300">{new Date(a.date).toLocaleDateString('uz-UZ')}</td>
                  <td className="px-6 py-4 font-medium text-white">{a.ingredient_name}</td>
                  <td className="px-6 py-4 text-right text-[#94A3B8] font-mono">{Number(a.previous_stock).toFixed(1)}</td>
                  <td className="px-6 py-4 text-right text-white font-mono font-semibold">{Number(a.new_stock).toFixed(1)}</td>
                  <td className={`px-6 py-4 text-right font-mono font-semibold ${Number(a.difference) >= 0 ? 'text-[#22C55E]' : 'text-[#FF5C35]'}`}>
                    {Number(a.difference) >= 0 ? '+' : ''}{Number(a.difference).toFixed(1)}
                  </td>
                  <td className="px-6 py-4 text-[#94A3B8] text-xs max-w-[200px] truncate">{a.reason || '-'}</td>
                  <td className="px-6 py-4 text-[#94A3B8]">{a.created_by_name || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AdjustmentModal open={showModal} onClose={() => setShowModal(false)} ingredients={ingredients} onSave={load} />
    </div>
  );
}