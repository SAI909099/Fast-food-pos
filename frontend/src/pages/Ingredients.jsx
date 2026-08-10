import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Plus, Search, Edit2, Trash2, X, Package, AlertTriangle, Filter } from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

const UNITS = [
  { value: 'kg', label: 'Kilogramm' },
  { value: 'g', label: 'Gramm' },
  { value: 'l', label: 'Litr' },
  { value: 'ml', label: 'Millilitr' },
  { value: 'pcs', label: 'Dona' },
  { value: 'pack', label: 'Paket' },
  { value: 'box', label: 'Quti' },
  { value: 'bottle', label: 'Shisha' },
];

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

function IngredientModal({ open, onClose, editItem, categories, onSave, onCategoryAdded }) {
  const [form, setForm] = useState({
    name: '', category: '', unit: 'kg', current_stock: '0', minimum_stock: '0',
    purchase_price: '0', supplier: '', barcode: '', is_active: true, notes: ''
  });
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [localCategories, setLocalCategories] = useState([]);

  useEffect(() => {
    if (editItem) {
      setForm({
        name: editItem.name || '', category: editItem.category || '',
        unit: editItem.unit || 'kg', current_stock: String(editItem.current_stock || 0),
        minimum_stock: String(editItem.minimum_stock || 0), purchase_price: String(editItem.purchase_price || 0),
        supplier: editItem.supplier || '', barcode: editItem.barcode || '',
        is_active: editItem.is_active !== false, notes: editItem.notes || ''
      });
    } else {
      setForm({ name: '', category: '', unit: 'kg', current_stock: '0', minimum_stock: '0',
        purchase_price: '0', supplier: '', barcode: '', is_active: true, notes: '' });
    }
    setShowAddCategory(false);
    setNewCategoryName('');
    setLocalCategories([]);
  }, [editItem, open]);

  if (!open) return null;

  const allCategories = [...categories, ...localCategories.filter(lc => !categories.some(c => c.id === lc.id))];

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    api.post('/ingredient-categories/', { name: newCategoryName.trim() }).then(r => {
      setLocalCategories([...localCategories, r.data]);
      setForm({...form, category: r.data.id});
      setNewCategoryName('');
      setShowAddCategory(false);
      if (onCategoryAdded) onCategoryAdded();
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...form, current_stock: Number(form.current_stock), minimum_stock: Number(form.minimum_stock),
      purchase_price: Number(form.purchase_price), category: form.category || null
    };
    const req = editItem ? api.put(`/ingredients/${editItem.id}/`, data) : api.post('/ingredients/', data);
    req.then(() => { onSave(); onClose(); });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#222B3A] rounded-2xl border border-white/10 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">{editItem ? 'Tahrirlash' : 'Yangi ingredient'}</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5 text-[#94A3B8]" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Nomi *</label>
            <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required
              className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Kategoriya</label>
              <div className="flex gap-2">
                <div className="flex-1">
                  <DarkSelect value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                    <option value="">Kategoriya tanlash</option>
                    {allCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </DarkSelect>
                </div>
                <button type="button" onClick={() => setShowAddCategory(!showAddCategory)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold transition-colors"
                  style={{ background: showAddCategory ? 'linear-gradient(135deg, #FF5C35, #BE123C)' : 'rgba(255,255,255,0.05)' }}
                  title="Yangi kategoriya qo'shish">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {showAddCategory && (
                <div className="mt-2 flex gap-2">
                  <input type="text" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)}
                    placeholder="Kategoriya nomi" autoFocus
                    className="flex-1 h-9 px-3 rounded-lg bg-[#0F172A] border border-white/10 text-white text-xs focus:border-[#FF5C35] focus:outline-none"
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }} />
                  <button type="button" onClick={handleAddCategory}
                    className="px-3 h-9 rounded-lg text-white text-xs font-semibold" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
                    Qo'shish
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Birlik *</label>
              <DarkSelect value={form.unit} onChange={e => setForm({...form, unit: e.target.value})}>
                {UNITS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
              </DarkSelect>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Joriy zaxira</label>
              <input type="number" step="0.01" value={form.current_stock} onChange={e => setForm({...form, current_stock: e.target.value})}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Minimal zaxira</label>
              <input type="number" step="0.01" value={form.minimum_stock} onChange={e => setForm({...form, minimum_stock: e.target.value})}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Narx (so'm)</label>
              <input type="number" value={form.purchase_price} onChange={e => setForm({...form, purchase_price: e.target.value})}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Barcode</label>
              <input type="text" value={form.barcode} onChange={e => setForm({...form, barcode: e.target.value})}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Yetkazib beruvchi</label>
            <input type="text" value={form.supplier} onChange={e => setForm({...form, supplier: e.target.value})}
              className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Eslatmalar</label>
            <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows="2"
              className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none resize-none" />
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})}
              className="w-4 h-4 rounded border-white/20 text-[#FF5C35] focus:ring-[#FF5C35] bg-[#0F172A]" />
            <label className="text-sm text-slate-300">Faol</label>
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

export default function Ingredients() {
  const { isReadOnly } = useAuth();
  const [ingredients, setIngredients] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (filterCategory) params.category = filterCategory;
    if (showLowStock) params.low_stock = '1';
    api.get('/ingredients/', { params }).then(r => { setIngredients(r.data); setLoading(false); });
  };

  useEffect(() => { load(); }, [search, filterCategory, showLowStock]);
  const loadCategories = () => { api.get('/ingredient-categories/').then(r => setCategories(r.data)); };
  useEffect(() => { loadCategories(); }, []);

  const openAdd = () => { setEditItem(null); setShowModal(true); };
  const openEdit = (item) => { setEditItem(item); setShowModal(true); };

  const handleDelete = (id) => {
    if (confirm('Ingredientni o\'chirishni xohlaysizmi?')) {
      api.delete(`/ingredients/${id}/`).then(() => load());
    }
  };

  const lowStockCount = ingredients.filter(i => i.is_low_stock).length;
  const outOfStockCount = ingredients.filter(i => i.is_out_of_stock).length;

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
              <Package className="w-4 h-4 md:w-5 md:h-5 text-white" />
            </div>
            <span className="hidden sm:inline">Ingredientlar</span>
            <span className="sm:hidden">Ingredient.</span>
          </h1>
          <p className="text-[#94A3B8] text-xs md:text-sm mt-1">{ingredients.length} ta</p>
        </div>
        {!isReadOnly && (
          <button onClick={openAdd} className="flex items-center justify-center gap-2 px-4 md:px-5 py-2.5 rounded-xl text-white text-sm font-semibold w-full sm:w-auto" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
            <Plus className="w-4 h-4" /> <span className="sm:hidden">Yangi</span><span className="hidden sm:inline">Yangi ingredient</span>
          </button>
        )}
      </div>

      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {outOfStockCount > 0 && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 md:p-4 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div>
                <p className="text-red-400 font-semibold text-sm">Tugagan</p>
                <p className="text-red-400/70 text-xs">{outOfStockCount} ta</p>
              </div>
            </div>
          )}
          {lowStockCount > 0 && (
            <div className="bg-[#F59E0B]/10 border border-amber-500/20 rounded-xl p-3 md:p-4 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-[#F59E0B] flex-shrink-0" />
              <div>
                <p className="text-[#F59E0B] font-semibold text-sm">Kam zaxira</p>
                <p className="text-[#F59E0B]/70 text-xs">{lowStockCount} ta</p>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <input type="text" placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm placeholder:text-[#64748B] focus:border-[#FF5C35] focus:outline-none" />
        </div>
        <DarkSelect value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="h-11 min-w-[140px]">
          <option value="">Kategoriya</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </DarkSelect>
        <button onClick={() => setShowLowStock(!showLowStock)}
          className={`flex items-center justify-center gap-2 px-4 h-11 rounded-xl text-sm font-medium border transition-all ${showLowStock ? 'bg-[#F59E0B]/10 border-amber-500/30 text-[#F59E0B]' : 'bg-white/5 border-white/10 text-[#94A3B8] hover:bg-white/10'}`}>
          <Filter className="w-4 h-4" />
          <span className="hidden sm:inline">Kam zaxira</span>
        </button>
      </div>

      <div className="bg-[#222B3A] rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs md:text-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-4 md:px-6 py-3 md:py-4 text-[#94A3B8] font-medium">Nomi</th>
                <th className="text-left px-4 py-3 text-[#94A3B8] font-medium hidden sm:table-cell">Kategoriya</th>
                <th className="text-left px-4 py-3 text-[#94A3B8] font-medium hidden md:table-cell">Birlik</th>
                <th className="text-right px-4 py-3 text-[#94A3B8] font-medium">Zaxira</th>
                <th className="text-right px-4 py-3 text-[#94A3B8] font-medium hidden sm:table-cell">Min.</th>
                <th className="text-right px-4 md:px-6 py-3 text-[#94A3B8] font-medium">Narx</th>
                <th className="text-center px-4 py-3 text-[#94A3B8] font-medium hidden sm:table-cell">Holat</th>
                <th className="text-right px-4 md:px-6 py-3 text-[#94A3B8] font-medium">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="px-6 py-12 text-center text-[#64748B]">Yuklanmoqda...</td></tr>
              ) : ingredients.length === 0 ? (
                <tr><td colSpan="8" className="px-6 py-12 text-center text-[#64748B]">Topilmadi</td></tr>
              ) : ingredients.map(ing => (
                <tr key={ing.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 md:px-6 py-3 md:py-4">
                    <div className="font-medium text-white text-sm">{ing.name}</div>
                    {ing.supplier && <div className="text-xs text-[#64748B] mt-0.5 hidden md:block">{ing.supplier}</div>}
                  </td>
                  <td className="px-4 py-3 text-slate-300 hidden sm:table-cell">{ing.category_name || '-'}</td>
                  <td className="px-4 py-3 text-slate-300 hidden md:table-cell">{ing.unit_display}</td>
                  <td className={`px-4 py-3 text-right font-mono font-semibold text-sm ${ing.is_out_of_stock ? 'text-red-400' : ing.is_low_stock ? 'text-[#F59E0B]' : 'text-[#22C55E]'}`}>
                    {Number(ing.current_stock).toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-right text-[#94A3B8] font-mono hidden sm:table-cell">{Number(ing.minimum_stock).toFixed(1)}</td>
                  <td className="px-4 md:px-6 py-3 text-right text-slate-300 text-sm">{formatPrice(ing.purchase_price)}</td>
                  <td className="px-4 py-3 text-center hidden sm:table-cell">
                    <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium ${ing.is_active ? 'bg-[#22C55E]/10 text-[#22C55E]' : 'bg-[#64748B]/10 text-[#94A3B8]'}`}>
                      {ing.is_active ? 'Faol' : 'Nofaol'}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-3 text-right">
                    {!isReadOnly && (
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(ing)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
                          <Edit2 className="w-4 h-4 text-[#94A3B8]" />
                        </button>
                        <button onClick={() => handleDelete(ing.id)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/10 flex items-center justify-center transition-colors">
                          <Trash2 className="w-4 h-4 text-[#94A3B8] hover:text-red-400" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <IngredientModal open={showModal} onClose={() => { setShowModal(false); loadCategories(); }} editItem={editItem} categories={categories} onSave={load} onCategoryAdded={loadCategories} />
    </div>
  );
}