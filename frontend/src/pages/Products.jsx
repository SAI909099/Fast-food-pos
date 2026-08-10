import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Plus, Search, Edit2, Trash2, X, Package, Filter, ImagePlus, Upload } from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

const CATEGORY_COLORS = {
  'Burger': '#FF5C35',
  'Hot Dog': '#F59E0B',
  'Pizza': '#10B981',
  'Ichimliklar': '#3B82F6',
  'Combo': '#8B5CF6',
  'Shirinliklar': '#EC4899',
};

export default function Products() {
  const { isReadOnly } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState({ name: '', category: '', price: '', is_active: true });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (filterCat) params.category = filterCat;
    api.get('/products/', { params }).then(r => { setProducts(r.data); setLoading(false); });
  };

  useEffect(() => { load(); }, [search, filterCat]);
  useEffect(() => { api.get('/categories/').then(r => setCategories(r.data)); }, []);

  const openAdd = () => {
    setEditProduct(null);
    setForm({ name: '', category: categories[0]?.id || '', price: '', is_active: true });
    setImageFile(null);
    setImagePreview(null);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({ name: p.name, category: p.category, price: p.price, is_active: p.is_active });
    setImageFile(null);
    setImagePreview(p.image || null);
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Faqat rasm fayllarni yuklash mumkin!');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('category', form.category);
    formData.append('price', Number(form.price));
    formData.append('is_active', form.is_active);
    if (imageFile) {
      formData.append('image', imageFile);
    }

    const req = editProduct
      ? api.put(`/products/${editProduct.id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      : api.post('/products/', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    req.then(() => { setShowModal(false); load(); });
  };

  const handleDelete = (id) => {
    if (confirm('Mahsulotni o\'chirishni xohlaysizmi?')) {
      api.delete(`/products/${id}/`).then(() => load());
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    setAddingCategory(true);
    try {
      const res = await api.post('/categories/', { name: newCategoryName.trim() });
      const newCat = res.data;
      setCategories([...categories, newCat]);
      setForm({ ...form, category: newCat.id });
      setShowNewCategory(false);
      setNewCategoryName('');
    } catch (err) {
      alert('Kategoriya qo\'shishda xatolik!');
    } finally {
      setAddingCategory(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Mahsulotlar</h1>
          <p className="text-[#94A3B8] mt-1">Menyu mahsulotlarini boshqarish</p>
        </div>
        {!isReadOnly && (
          <button onClick={openAdd} className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
            <Plus className="w-5 h-5" /> Qo'shish
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[280px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8] pointer-events-none" />
          <input
            type="text"
            placeholder="Mahsulot qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '48px' }}
            className="w-full pr-4 py-3 rounded-xl bg-white/[0.04]/50 border border-white/[0.08] text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5C35] transition-all"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            style={{ paddingLeft: '44px', paddingRight: '36px' }}
            className="py-3 rounded-xl bg-white/[0.04]/50 border border-white/[0.08] text-white focus:outline-none focus:border-[#FF5C35] appearance-none cursor-pointer min-w-[200px]"
          >
            <option value="">Barcha kategoriyalar</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((p) => (
            <div key={p.id} className="rounded-2xl border border-white/[0.08]/50 overflow-hidden hover:scale-[1.02] transition-all duration-200 group" style={{ background: '#222B3A' }}>
              <div className="h-44 flex items-center justify-center relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${CATEGORY_COLORS[p.category_name] || '#FF5C35'}15, ${CATEGORY_COLORS[p.category_name] || '#FF5C35'}05)` }}>
                {p.image ? (
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-16 h-16 opacity-30" style={{ color: CATEGORY_COLORS[p.category_name] || '#FF5C35' }} />
                )}
                <div className="absolute top-3 right-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${p.is_active ? 'bg-[#22C55E]/20 text-[#22C55E] backdrop-blur-sm' : 'bg-red-500/20 text-red-400 backdrop-blur-sm'}`}>
                    {p.is_active ? 'Faol' : 'Nofaol'}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-white">{p.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block" style={{ background: (CATEGORY_COLORS[p.category_name] || '#FF5C35') + '20', color: CATEGORY_COLORS[p.category_name] || '#FF5C35' }}>
                      {p.category_name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <p className="text-lg font-bold" style={{ color: '#F59E0B' }}>{formatPrice(p.price)}</p>
                  {!isReadOnly && (
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(p)} className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-600/50 transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-lg rounded-2xl p-6 border border-white/[0.08]/50 animate-fade-in max-h-[90vh] overflow-y-auto" style={{ background: '#222B3A' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">{editProduct ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-slate-700/50 text-[#94A3B8] hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Mahsulot rasmi</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative w-full h-48 rounded-xl border-2 border-dashed border-slate-600 hover:border-[#FF5C35]/50 bg-white/[0.04]/30 cursor-pointer transition-all group overflow-hidden"
                >
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm text-white text-sm font-medium">
                          <Upload className="w-4 h-4" /> Rasmni almashtirish
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full">
                      <div className="w-14 h-14 rounded-2xl bg-slate-700/50 flex items-center justify-center mb-3 group-hover:bg-[#FF5C35]/10 transition-colors">
                        <ImagePlus className="w-7 h-7 text-[#94A3B8] group-hover:text-[#FF5C35] transition-colors" />
                      </div>
                      <p className="text-sm font-medium text-slate-300">Rasm yuklash uchun bosing</p>
                      <p className="text-xs text-[#64748B] mt-1">PNG, JPG, WEBP (max 5MB)</p>
                    </div>
                  )}
                </div>
                {imageFile && (
                  <p className="text-xs text-[#22C55E] mt-2 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]"></span>
                    {imageFile.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Mahsulot nomi</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Kategoriya</label>
                {!showNewCategory ? (
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <DarkSelect
                        value={form.category}
                        onChange={e => setForm({...form, category: e.target.value})}
                        placeholder="Tanlang"
                        options={categories.map(c => ({ value: c.id, label: c.name }))}
                        required
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNewCategory(true)}
                      className="px-4 py-3 rounded-xl bg-[#FF5C35]/20 text-[#FF5C35] hover:bg-[#FF5C35]/30 transition-all font-medium border border-[#FF5C35]/30"
                      title="Yangi kategoriya qo'shish"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2 animate-fade-in">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={e => setNewCategoryName(e.target.value)}
                      placeholder="Yangi kategoriya nomi"
                      className="flex-1 px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all"
                      autoFocus
                      onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                    />
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      disabled={addingCategory || !newCategoryName.trim()}
                      className="px-5 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
                    >
                      {addingCategory ? '...' : "Qo'shish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowNewCategory(false); setNewCategoryName(''); }}
                      className="px-4 py-3 rounded-xl bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 transition-all border border-slate-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Narxi (so'm)</label>
                <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all" required min="0" />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="active" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} className="w-4 h-4 rounded border-slate-600 text-[#FF5C35] focus:ring-[#FF5C35]" />
                <label htmlFor="active" className="text-sm text-slate-300">Faol holat</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-slate-700/50 transition-all">Bekor qilish</button>
                <button type="submit" className="flex-1 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

