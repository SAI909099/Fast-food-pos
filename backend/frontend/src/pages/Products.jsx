import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import {
  Plus, Search, Edit2, Trash2, X, Package, ImagePlus, Upload, ChevronLeft, FolderOpen,
  UtensilsCrossed, Coffee, Flame, Cake, Salad, Pizza, Hamburger, Cookie,
  GlassWater, Beer, Wine, Soup, Sandwich, Milk
} from 'lucide-react';

const ICON_OPTIONS = [
  { name: 'utensils', icon: UtensilsCrossed, label: 'Taom' },
  { name: 'coffee', icon: Coffee, label: 'Kofe' },
  { name: 'flame', icon: Flame, label: 'Achchiq' },
  { name: 'cake', icon: Cake, label: 'Pishiq' },
  { name: 'salad', icon: Salad, label: 'Salat' },
  { name: 'pizza', icon: Pizza, label: 'Pizza' },
  { name: 'hamburger', icon: Hamburger, label: 'Burger' },
  { name: 'cookie', icon: Cookie, label: 'Cookie' },
  { name: 'glass-water', icon: GlassWater, label: 'Suv' },
  { name: 'beer', icon: Beer, label: 'Pivo' },
  { name: 'wine', icon: Wine, label: 'Vino' },
  { name: 'milk', icon: Milk, label: 'Sut' },
  { name: 'soup', icon: Soup, label: 'Shorva' },
  { name: 'sandwich', icon: Sandwich, label: 'Sendvich' },
];

const ICON_MAP = {};
ICON_OPTIONS.forEach(opt => { ICON_MAP[opt.name] = opt.icon; });

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

export default function Products() {
  const { isReadOnly } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState({ name: '', category: '', price: '', is_active: true });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);

  const [showNewParentModal, setShowNewParentModal] = useState(false);
  const [newParentName, setNewParentName] = useState('');
  const [newParentColor, setNewParentColor] = useState('#FF5C35');
  const [newParentIcon, setNewParentIcon] = useState('utensils');

  const [showNewChildModal, setShowNewChildModal] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [newChildColor, setNewChildColor] = useState('#FF5C35');
  const [newChildIcon, setNewChildIcon] = useState('utensils');

  const [editCategoryModal, setEditCategoryModal] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState('');
  const [editCategoryColor, setEditCategoryColor] = useState('#FF5C35');
  const [editCategoryIcon, setEditCategoryIcon] = useState('utensils');

  const [currentParent, setCurrentParent] = useState(null);
  const [currentChild, setCurrentChild] = useState(null);
  const [addingCategory, setAddingCategory] = useState(false);

  const loadProducts = () => {
    const params = {};
    if (search) params.search = search;
    if (currentChild) params.category = currentChild.id;
    api.get('/products/', { params }).then(r => { setProducts(r.data); setLoading(false); });
  };

  useEffect(() => { loadProducts(); }, [search, currentChild]);
  useEffect(() => { api.get('/categories/').then(r => setCategories(r.data)); }, []);

  const mainCategories = categories.filter(c => !c.parent_id);
  const getChildCategories = (parentId) => categories.filter(c => c.parent_id && c.parent_id === parentId);
  const getProductsForCategory = (catId) => products.filter(p => p.category === catId);

  const enterParent = (cat) => {
    setCurrentParent(cat);
    setCurrentChild(null);
    setSearch('');
  };

  const enterChild = (cat) => {
    setCurrentChild(cat);
    setSearch('');
  };

  const goBack = () => {
    if (currentChild) {
      setCurrentChild(null);
    } else if (currentParent) {
      setCurrentParent(null);
    }
    setSearch('');
  };

  const openAddProduct = () => {
    setEditProduct(null);
    setForm({ name: '', category: currentChild?.id || '', price: '', is_active: true });
    setImageFile(null);
    setImagePreview(null);
    setShowModal(true);
  };

  const openEditProduct = (p) => {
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
    req.then(() => { setShowModal(false); loadProducts(); });
  };

  const handleDeleteProduct = (id) => {
    if (confirm('Mahsulotni o\'chirishni xohlaysizmi?')) {
      api.delete(`/products/${id}/`).then(() => loadProducts());
    }
  };

  const handleAddParentCategory = async () => {
    if (!newParentName.trim()) return;
    setAddingCategory(true);
    try {
      await api.post('/categories/', { name: newParentName.trim(), color: newParentColor, icon: newParentIcon });
      const cRes = await api.get('/categories/');
      setCategories(cRes.data);
      setShowNewParentModal(false);
      setNewParentName('');
      setNewParentColor('#FF5C35');
      setNewParentIcon('utensils');
    } catch (err) {
      alert('Kategoriya qo\'shishda xatolik!');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleAddChildCategory = async () => {
    if (!newChildName.trim()) return;
    setAddingCategory(true);
    try {
      await api.post('/categories/', { name: newChildName.trim(), color: newChildColor, parent: currentParent.id, icon: newChildIcon });
      const cRes = await api.get('/categories/');
      setCategories(cRes.data);
      setShowNewChildModal(false);
      setNewChildName('');
      setNewChildColor('#FF5C35');
      setNewChildIcon('utensils');
    } catch (err) {
      alert('Kategoriya qo\'shishda xatolik!');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleEditCategory = (cat) => {
    setEditCategoryModal(cat);
    setEditCategoryName(cat.name);
    setEditCategoryColor(cat.color || '#FF5C35');
    setEditCategoryIcon(cat.icon || 'utensils');
  };

  const handleSaveCategory = async () => {
    if (!editCategoryModal || !editCategoryName.trim()) return;
    try {
      await api.patch(`/categories/${editCategoryModal.id}/`, {
        name: editCategoryName.trim(),
        color: editCategoryColor,
        icon: editCategoryIcon
      });
      const cRes = await api.get('/categories/');
      setCategories(cRes.data);
      setEditCategoryModal(null);
    } catch (err) {
      alert('Kategoriyani saqlashda xatolik!');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Kategoriyani o\'chirishni tasdiqlaysizmi?')) return;
    try {
      await api.delete(`/categories/${id}/`);
      const cRes = await api.get('/categories/');
      setCategories(cRes.data);
      if (currentChild?.id === id) setCurrentChild(null);
      if (currentParent?.id === id) { setCurrentParent(null); setCurrentChild(null); }
    } catch (err) {
      alert('Kategoriyani o\'chirishda xatolik!');
    }
  };

  const deleteProduct = (id) => {
    if (confirm('Mahsulotni o\'chirishni xohlaysizmi?')) {
      api.delete(`/products/${id}/`).then(() => loadProducts());
    }
  };

  const COLORS = ['#FF5C35', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4', '#EF4444'];

  const getBreadcrumb = () => {
    if (currentChild) {
      return (
        <div className="flex items-center gap-2 text-sm">
          <button onClick={() => { setCurrentParent(null); setCurrentChild(null); }} className="text-[#94A3B8] hover:text-white transition-colors">
            Barchasi
          </button>
          <span className="text-slate-600">/</span>
          <button onClick={() => setCurrentChild(null)} className="text-[#94A3B8] hover:text-white transition-colors">
            {currentParent.name}
          </button>
          <span className="text-slate-600">/</span>
          <span className="text-white">{currentChild.name}</span>
        </div>
      );
    }
    if (currentParent) {
      return (
        <div className="flex items-center gap-2 text-sm">
          <button onClick={() => { setCurrentParent(null); setCurrentChild(null); }} className="text-[#94A3B8] hover:text-white transition-colors">
            Barchasi
          </button>
          <span className="text-slate-600">/</span>
          <span className="text-white">{currentParent.name}</span>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in" style={{ paddingTop: '24px' }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Mahsulotlar</h1>
          <p className="text-[#94A3B8] mt-1">Menyu mahsulotlarini boshqarish</p>
        </div>
        {(currentChild || currentParent) && (
          <button
            onClick={goBack}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all border border-white/10"
          >
            <ChevronLeft className="w-4 h-4" /> Orqaga
          </button>
        )}
      </div>

      {getBreadcrumb()}

      {/* PARENT CATEGORIES VIEW */}
      {!currentParent && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Kategoriyalar</h2>
            {!isReadOnly && (
              <button
                onClick={() => setShowNewParentModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
              >
                <Plus className="w-4 h-4" /> Kategoriya qo'shish
              </button>
            )}
          </div>

          {mainCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed border-slate-700">
              <FolderOpen className="w-16 h-16 text-slate-600 mb-4" />
              <p className="text-slate-400 text-lg font-medium">Kategoriyalar yo'q</p>
              <p className="text-slate-500 text-sm mt-1">Yangi kategoriya qo'shing</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {mainCategories.map(cat => {
                const childCats = getChildCategories(cat.id);
                const IconComponent = ICON_MAP[cat.icon] || UtensilsCrossed;
                return (
                  <div
                    key={cat.id}
                    onClick={() => enterParent(cat)}
                    className="relative rounded-2xl border border-white/10 overflow-hidden cursor-pointer hover:scale-[1.02] transition-all group"
                    style={{ background: '#222B3A' }}
                  >
                    <div className="h-32 flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${cat.color || '#FF5C35'}30, ${cat.color || '#FF5C35'}10)` }}>
                      <IconComponent className="w-16 h-16" style={{ color: cat.color || '#FF5C35' }} />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-lg text-white">{cat.name}</h3>
                        {!isReadOnly && (
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                            <button onClick={() => handleEditCategory(cat)} className="p-1.5 rounded-lg hover:bg-slate-700/50 text-[#94A3B8] hover:text-white transition-all">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteCategory(cat.id)} className="p-1.5 rounded-lg hover:bg-slate-700/50 text-[#94A3B8] hover:text-red-400 transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mt-1">
                        {childCats.length} ta ichki kategoriya
                      </p>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-1 rounded-full text-xs font-medium" style={{ background: `${cat.color || '#FF5C35'}30`, color: cat.color || '#FF5C35' }}>
                        {cat.name}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CHILD CATEGORIES VIEW */}
      {currentParent && !currentChild && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">{currentParent.name}</h2>
            {!isReadOnly && (
              <button
                onClick={() => setShowNewChildModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
              >
                <Plus className="w-4 h-4" /> Ichki kategoriya qo'shish
              </button>
            )}
          </div>

          {mainCategories.find(c => c.id === currentParent.id)?.subcategories?.length === 0 || getChildCategories(currentParent.id).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed border-slate-700">
              <FolderOpen className="w-16 h-16 text-slate-600 mb-4" />
              <p className="text-slate-400 text-lg font-medium">Ichki kategoriyalar yo'q</p>
              <p className="text-slate-500 text-sm mt-1">Bu kategoriyada ichki kategoriya yo'q</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {getChildCategories(currentParent.id).map(cat => {
                const productCount = getProductsForCategory(cat.id).length;
                const IconComponent = ICON_MAP[cat.icon] || UtensilsCrossed;
                return (
                  <div
                    key={cat.id}
                    onClick={() => enterChild(cat)}
                    className="relative rounded-2xl border border-white/10 overflow-hidden cursor-pointer hover:scale-[1.02] transition-all group"
                    style={{ background: '#222B3A' }}
                  >
                    <div className="h-28 flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${cat.color || '#FF5C35'}30, ${cat.color || '#FF5C35'}10)` }}>
                      <IconComponent className="w-12 h-12" style={{ color: cat.color || '#FF5C35' }} />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-white">{cat.name}</h3>
                        {!isReadOnly && (
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                            <button onClick={() => handleEditCategory(cat)} className="p-1.5 rounded-lg hover:bg-slate-700/50 text-[#94A3B8] hover:text-white transition-all">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteCategory(cat.id)} className="p-1.5 rounded-lg hover:bg-slate-700/50 text-[#94A3B8] hover:text-red-400 transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mt-1">
                        {productCount} ta mahsulot
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PRODUCTS VIEW */}
      {currentChild && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">{currentChild.name}</h2>
            {!isReadOnly && (
              <button
                onClick={openAddProduct}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
              >
                <Plus className="w-4 h-4" /> Mahsulot qo'shish
              </button>
            )}
          </div>

          <div className="mb-4">
            <div className="relative max-w-md">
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
          </div>

          {loading ? (
            <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin"></div></div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed border-slate-700">
              <Package className="w-16 h-16 text-slate-600 mb-4" />
              <p className="text-slate-400 text-lg font-medium">Mahsulotlar yo'q</p>
              <p className="text-slate-500 text-sm mt-1">Bu kategoriyada mahsulot yo'q</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.map((p) => (
                <div key={p.id} className="rounded-2xl border border-white/[0.08]/50 overflow-hidden hover:scale-[1.02] transition-all duration-200 group" style={{ background: '#222B3A' }}>
                  <div className="h-44 flex items-center justify-center relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${currentChild.color || '#FF5C35'}15, ${currentChild.color || '#FF5C35'}05)` }}>
                    {p.image ? (
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-16 h-16 opacity-30" style={{ color: currentChild.color || '#FF5C35' }} />
                    )}
                    <div className="absolute top-3 right-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${p.is_active ? 'bg-[#22C55E]/20 text-[#22C55E]' : 'bg-red-500/20 text-red-400'}`}>
                        {p.is_active ? 'Faol' : 'Nofaol'}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-white">{p.name}</h3>
                        <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block" style={{ background: `${currentChild.color || '#FF5C35'}20`, color: currentChild.color || '#FF5C35' }}>
                          {currentChild.name}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <p className="text-lg font-bold" style={{ color: '#F59E0B' }}>{formatPrice(p.price)}</p>
                      {!isReadOnly && (
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEditProduct(p)} className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-600/50 transition-all">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteProduct(p.id)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">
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
        </div>
      )}

      {/* ADD PARENT MODAL */}
      {showNewParentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-md rounded-2xl p-6 border border-white/[0.08]/50 animate-fade-in" style={{ background: '#222B3A' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Yangi kategoriya</h2>
              <button onClick={() => setShowNewParentModal(false)} className="p-2 rounded-lg hover:bg-slate-700/50 text-[#94A3B8] hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Nomi</label>
                <input
                  type="text"
                  value={newParentName}
                  onChange={e => setNewParentName(e.target.value)}
                  placeholder="Masalan: Fast Food"
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Rang</label>
                <div className="flex gap-2">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setNewParentColor(color)}
                      className={`w-8 h-8 rounded-lg transition-all ${newParentColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-[#222B3A]' : ''}`}
                      style={{ background: color }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Belgi (Icon)</label>
                <div className="grid grid-cols-7 gap-2">
                  {ICON_OPTIONS.map(opt => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.name}
                        onClick={() => setNewParentIcon(opt.name)}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${newParentIcon === opt.name ? 'ring-2 ring-[#FF5C35] ring-offset-2 ring-offset-[#222B3A]' : 'bg-slate-700/50 hover:bg-slate-600/50'}`}
                        title={opt.label}
                      >
                        <Icon className="w-5 h-5" style={{ color: newParentIcon === opt.name ? newParentColor : '#94A3B8' }} />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowNewParentModal(false)} className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-slate-700/50 transition-all">Bekor qilish</button>
                <button onClick={handleAddParentCategory} disabled={addingCategory || !newParentName.trim()} className="flex-1 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
                  {addingCategory ? '...' : "Qo'shish"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD CHILD MODAL */}
      {showNewChildModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-md rounded-2xl p-6 border border-white/[0.08]/50 animate-fade-in" style={{ background: '#222B3A' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Ichki kategoriya</h2>
              <button onClick={() => setShowNewChildModal(false)} className="p-2 rounded-lg hover:bg-slate-700/50 text-[#94A3B8] hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Nomi</label>
                <input
                  type="text"
                  value={newChildName}
                  onChange={e => setNewChildName(e.target.value)}
                  placeholder="Masalan: Burger"
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Rang</label>
                <div className="flex gap-2">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setNewChildColor(color)}
                      className={`w-8 h-8 rounded-lg transition-all ${newChildColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-[#222B3A]' : ''}`}
                      style={{ background: color }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Belgi (Icon)</label>
                <div className="grid grid-cols-7 gap-2">
                  {ICON_OPTIONS.map(opt => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.name}
                        onClick={() => setNewChildIcon(opt.name)}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${newChildIcon === opt.name ? 'ring-2 ring-[#FF5C35] ring-offset-2 ring-offset-[#222B3A]' : 'bg-slate-700/50 hover:bg-slate-600/50'}`}
                        title={opt.label}
                      >
                        <Icon className="w-5 h-5" style={{ color: newChildIcon === opt.name ? newChildColor : '#94A3B8' }} />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowNewChildModal(false)} className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-slate-700/50 transition-all">Bekor qilish</button>
                <button onClick={handleAddChildCategory} disabled={addingCategory || !newChildName.trim()} className="flex-1 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
                  {addingCategory ? '...' : "Qo'shish"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT CATEGORY MODAL */}
      {editCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-md rounded-2xl p-6 border border-white/[0.08]/50 animate-fade-in" style={{ background: '#222B3A' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Kategoriyani tahrirlash</h2>
              <button onClick={() => setEditCategoryModal(null)} className="p-2 rounded-lg hover:bg-slate-700/50 text-[#94A3B8] hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Nomi</label>
                <input
                  type="text"
                  value={editCategoryName}
                  onChange={e => setEditCategoryName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Rang</label>
                <div className="flex gap-2">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setEditCategoryColor(color)}
                      className={`w-8 h-8 rounded-lg transition-all ${editCategoryColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-[#222B3A]' : ''}`}
                      style={{ background: color }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Belgi (Icon)</label>
                <div className="grid grid-cols-7 gap-2">
                  {ICON_OPTIONS.map(opt => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.name}
                        onClick={() => setEditCategoryIcon(opt.name)}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${editCategoryIcon === opt.name ? 'ring-2 ring-[#FF5C35] ring-offset-2 ring-offset-[#222B3A]' : 'bg-slate-700/50 hover:bg-slate-600/50'}`}
                        title={opt.label}
                      >
                        <Icon className="w-5 h-5" style={{ color: editCategoryIcon === opt.name ? editCategoryColor : '#94A3B8' }} />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setEditCategoryModal(null)} className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-slate-700/50 transition-all">Bekor qilish</button>
                <button onClick={handleSaveCategory} className="flex-1 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>Saqlash</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD/EDIT PRODUCT MODAL */}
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
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Mahsulot nomi</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all" required />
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
