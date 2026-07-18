import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Plus, Search, X, AlertTriangle, Trash2 } from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

function WasteModal({ open, onClose, ingredients, onSave }) {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({ ingredient: '', quantity: '', reason: '', date: today });

  useEffect(() => {
    if (open) setForm({ ingredient: '', quantity: '', reason: '', date: today });
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { ...form, quantity: Number(form.quantity), ingredient: Number(form.ingredient) };
    api.post('/wastes/', data).then(() => { onSave(); onClose(); });
  };

  const selectedIngredient = ingredients.find(i => i.id === Number(form.ingredient));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#222B3A] rounded-2xl border border-white/10 w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">Chiqim qo'shish</h2>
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
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Sana *</label>
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
          </div>
          {selectedIngredient && Number(form.quantity) > 0 && (
            <div className="bg-[#F59E0B]/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
              <div>
                <p className="text-[#F59E0B] font-semibold text-sm">Diqqat!</p>
                <p className="text-[#F59E0B]/70 text-xs">
                  {selectedIngredient.name} zaxirasidan {form.quantity} {selectedIngredient.unit_display} ayiriladi
                </p>
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Sabab *</label>
            <textarea value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} rows="2" required placeholder="Chiqim sababini kiriting..."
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

export default function Waste() {
  const { isReadOnly } = useAuth();
  const [wastes, setWastes] = useState([]);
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
    api.get('/wastes/', { params }).then(r => { setWastes(r.data); setLoading(false); });
  };

  useEffect(() => { load(); }, [search, dateFrom, dateTo]);
  useEffect(() => { api.get('/ingredients/').then(r => setIngredients(r.data)); }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
              <Trash2 className="w-5 h-5 text-white" />
            </div>
            Chiqimlar
          </h1>
          <p className="text-[#94A3B8] text-sm mt-1">{wastes.length} ta chiqim</p>
        </div>
        {!isReadOnly && (
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
            <Plus className="w-4 h-4" /> Chiqim qo'shish
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <input type="text" placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm placeholder:text-[#64748B] focus:border-[#FF5C35] focus:outline-none" />
        </div>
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
                <th className="text-right px-6 py-4 text-[#94A3B8] font-medium">Miqdor</th>
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Sabab</th>
                <th className="text-left px-6 py-4 text-[#94A3B8] font-medium">Xodim</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-12 text-center text-[#64748B]">Yuklanmoqda...</td></tr>
              ) : wastes.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-12 text-center text-[#64748B]">Chiqimlar topilmadi</td></tr>
              ) : wastes.map(w => (
                <tr key={w.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4 text-slate-300">{new Date(w.date).toLocaleDateString('uz-UZ')}</td>
                  <td className="px-6 py-4 font-medium text-white">{w.ingredient_name}</td>
                  <td className="px-6 py-4 text-right text-[#F59E0B] font-mono font-semibold">-{Number(w.quantity).toFixed(1)}</td>
                  <td className="px-6 py-4 text-[#94A3B8] text-xs max-w-[200px] truncate">{w.reason || '-'}</td>
                  <td className="px-6 py-4 text-[#94A3B8]">{w.created_by_name || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <WasteModal open={showModal} onClose={() => setShowModal(false)} ingredients={ingredients} onSave={load} />
    </div>
  );
}