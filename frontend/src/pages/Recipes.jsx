import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Plus, Search, Edit2, X, BookOpen, Trash2 } from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

function RecipeModal({ open, onClose, editRecipe, products, ingredients, onSave }) {
  const [selectedProduct, setSelectedProduct] = useState('');
  const [items, setItems] = useState([{ ingredient: '', quantity: '' }]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editRecipe) {
      setSelectedProduct(String(editRecipe.product));
      setItems(editRecipe.items?.length > 0
        ? editRecipe.items.map(i => ({ ingredient: String(i.ingredient), quantity: String(i.quantity) }))
        : [{ ingredient: '', quantity: '' }]
      );
      setNotes(editRecipe.notes || '');
    } else {
      setSelectedProduct('');
      setItems([{ ingredient: '', quantity: '' }]);
      setNotes('');
    }
  }, [editRecipe, open]);

  if (!open) return null;

  const addItem = () => setItems([...items, { ingredient: '', quantity: '' }]);
  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx));
  const updateItem = (idx, field, val) => {
    const newItems = [...items];
    newItems[idx][field] = val;
    setItems(newItems);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const validItems = items.filter(i => i.ingredient && i.quantity);
    if (validItems.length === 0) {
      alert('Kamida bitta ingredient qo\'shing!');
      return;
    }
    const data = { product: Number(selectedProduct), items: validItems.map(i => ({
      ingredient: Number(i.ingredient), quantity: Number(i.quantity)
    })), notes };
    const req = editRecipe
      ? api.put(`/recipes/${editRecipe.id}/`, { ...data, product: editRecipe.product })
      : api.post('/recipes/', data);
    req.then(() => { onSave(); onClose(); });
  };

  const usedIngredientIds = items.filter(i => i.ingredient).map(i => i.ingredient);
  const availableIngredients = ingredients.filter(i => !usedIngredientIds.includes(String(i.id)) || items.some(item => item.ingredient === String(i.id)));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#222B3A] rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">{editRecipe ? 'Retseptni tahrirlash' : 'Yangi retsept'}</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5 text-[#94A3B8]" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Mahsulot *</label>
            <DarkSelect value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} disabled={!!editRecipe}>
              <option value="">Mahsulot tanlash</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} - {formatPrice(p.price)}</option>)}
            </DarkSelect>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-slate-300">Ingredientlar *</label>
              <button type="button" onClick={addItem}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#22C55E]/10 text-[#22C55E] text-xs font-medium hover:bg-[#22C55E]/20 transition-colors">
                <Plus className="w-3.5 h-3.5" /> Qo'shish
              </button>
            </div>
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="flex-1">
                    <DarkSelect value={item.ingredient} onChange={e => updateItem(idx, 'ingredient', e.target.value)}>
                      <option value="">Ingredient tanlash</option>
                      {availableIngredients.map(i => (
                        <option key={i.id} value={i.id}>{i.name} ({i.unit_display})</option>
                      ))}
                    </DarkSelect>
                  </div>
                  <input type="number" step="0.01" placeholder="Miqdori" value={item.quantity}
                    onChange={e => updateItem(idx, 'quantity', e.target.value)}
                    className="w-28 h-10 px-3 rounded-lg bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none" />
                  {items.length > 1 && (
                    <button type="button" onClick={() => removeItem(idx)}
                      className="w-9 h-9 rounded-lg bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center flex-shrink-0">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Eslatmalar</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows="2" placeholder="Retsept haqida eslatmalar..."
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

export default function Recipes() {
  const { isReadOnly } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [products, setProducts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editRecipe, setEditRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    api.get('/recipes/', { params }).then(r => { setRecipes(r.data); setLoading(false); });
  };

  useEffect(() => { load(); }, [search]);
  useEffect(() => {
    api.get('/products/').then(r => setProducts(r.data));
    api.get('/ingredients/').then(r => setIngredients(r.data));
  }, []);

  const openAdd = () => { setEditRecipe(null); setShowModal(true); };
  const openEdit = (recipe) => { setEditRecipe(recipe); setShowModal(true); };

  const handleDelete = (id) => {
    if (confirm('Retseptni o\'chirishni xohlaysizmi?')) {
      api.delete(`/recipes/${id}/`).then(() => load());
    }
  };

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
              <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-white" />
            </div>
            Retseptlar
          </h1>
          <p className="text-[#94A3B8] text-xs md:text-sm mt-1">{recipes.length} ta</p>
        </div>
        {!isReadOnly && (
          <button onClick={openAdd} className="flex items-center justify-center gap-2 px-4 md:px-5 py-2.5 rounded-xl text-white text-sm font-semibold w-full sm:w-auto" style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
            <Plus className="w-4 h-4" /> <span className="sm:hidden">Yangi</span><span className="hidden sm:inline">Yangi retsept</span>
          </button>
        )}
      </div>

      <div className="relative max-w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
        <input type="text" placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#222B3A] border border-white/10 text-white text-sm placeholder:text-[#64748B] focus:border-[#FF5C35] focus:outline-none" />
      </div>

      {loading ? (
        <div className="text-center py-8 md:py-12 text-[#64748B]">Yuklanmoqda...</div>
      ) : recipes.length === 0 ? (
        <div className="text-center py-8 md:py-12 text-[#64748B]">Topilmadi</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
          {recipes.map(recipe => (
            <div key={recipe.id} className="bg-[#222B3A] rounded-xl md:rounded-2xl border border-white/10 p-4 md:p-5 hover:border-white/20 transition-all">
              <div className="flex items-start justify-between mb-3 md:mb-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-bold text-sm md:text-base truncate">{recipe.product_name}</h3>
                  {recipe.notes && <p className="text-[#64748B] text-xs mt-1 hidden md:block">{recipe.notes}</p>}
                </div>
                {!isReadOnly && (
                  <div className="flex gap-1 ml-2">
                    <button onClick={() => openEdit(recipe)} className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center">
                      <Edit2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#94A3B8]" />
                    </button>
                    <button onClick={() => handleDelete(recipe.id)} className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-white/5 hover:bg-red-500/10 flex items-center justify-center">
                      <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#94A3B8] hover:text-red-400" />
                    </button>
                  </div>
                )}
              </div>
              <div className="space-y-1.5 md:space-y-2">
                {recipe.items?.slice(0, 4).map(item => (
                  <div key={item.id} className="flex items-center justify-between px-2.5 md:px-3 py-1.5 md:py-2 rounded-lg bg-[#0F172A]">
                    <span className="text-slate-300 text-xs md:text-sm truncate flex-1 mr-2">{item.ingredient_name}</span>
                    <span className="text-white font-mono text-xs md:text-sm font-semibold whitespace-nowrap">
                      {Number(item.quantity).toFixed(1)} {item.ingredient_unit}
                    </span>
                  </div>
                ))}
                {recipe.items && recipe.items.length > 4 && (
                  <p className="text-[#64748B] text-xs text-center py-1">+{recipe.items.length - 4} ta ko'proq</p>
                )}
                {(!recipe.items || recipe.items.length === 0) && (
                  <p className="text-[#64748B] text-xs md:text-sm text-center py-2">Yo'q</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <RecipeModal open={showModal} onClose={() => setShowModal(false)} editRecipe={editRecipe} products={products} ingredients={ingredients} onSave={load} />
    </div>
  );
}