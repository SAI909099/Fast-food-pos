import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import { ShoppingCart, Plus, Minus, Trash2, Printer, Search, Package } from 'lucide-react';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

export default function Order() {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const { isReadOnly } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(tableId || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/products/', { params: { is_active: true } }),
      api.get('/categories/'),
      api.get('/tables/'),
    ]).then(([pRes, cRes, tRes]) => {
      setProducts(pRes.data);
      setCategories(cRes.data);
      setTables(tRes.data);
      setLoading(false);
    });
  }, []);

  useEffect(() => { if (tableId) setSelectedTable(tableId); }, [tableId]);

  const filtered = products.filter(p => {
    if (selectedCat && p.category !== Number(selectedCat)) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(c => c.product.id === product.id);
      if (existing) {
        return prev.map(c => c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (productId, delta) => {
    setCart(prev => {
      return prev.map(c => {
        if (c.product.id === productId) {
          const newQty = c.quantity + delta;
          return newQty > 0 ? { ...c, quantity: newQty } : c;
        }
        return c;
      }).filter(c => c.quantity > 0);
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(c => c.product.id !== productId));
  };

  const total = cart.reduce((sum, c) => sum + (Number(c.product.price) * c.quantity), 0);

  const handleSubmit = () => {
    if (cart.length === 0) return alert('Mahsulot tanlang!');
    const data = {
      table_id: selectedTable ? Number(selectedTable) : null,
      items: cart.map(c => ({ product_id: c.product.id, quantity: c.quantity })),
    };
    api.post('/orders/', data).then(r => {
      navigate(`/chek/${r.data.id}`);
    });
  };

  if (loading) {
    return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="flex gap-6 h-[calc(100vh-3rem)] animate-fade-in">
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <input type="text" placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '48px' }}
              className="w-full pr-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-rose-500 transition-all" />
          </div>
          <select value={selectedCat} onChange={e => setSelectedCat(e.target.value)}
            className="px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-rose-500 appearance-none">
            <option value="">Barchasi</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto pr-2">
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(p => (
              <div key={p.id} onClick={() => !isReadOnly && addToCart(p)}
                className={`rounded-xl border border-slate-700/50 p-4 transition-all duration-200 ${isReadOnly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-rose-500/50 hover:scale-[1.02]'}`} style={{ background: '#1E293B' }}>
                <div className="h-20 flex items-center justify-center mb-3 rounded-lg bg-slate-800/50 overflow-hidden">
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <Package className="w-10 h-10 text-slate-600" />
                  )}
                </div>
                <h3 className="font-medium text-white text-sm">{p.name}</h3>
                <p className="text-sm font-bold mt-1" style={{ color: '#F59E0B' }}>{formatPrice(p.price)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-96 flex flex-col rounded-2xl border border-slate-700/50 overflow-hidden" style={{ background: '#1E293B' }}>
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-rose-400" /> Buyurtma
            </h2>
          </div>
          <select value={selectedTable} onChange={e => setSelectedTable(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-700/50 border border-slate-600 text-white text-sm focus:outline-none focus:border-rose-500">
            <option value="">Stol tanlang</option>
            {tables.map(t => <option key={t.id} value={t.id}>Stol {t.number} {t.is_occupied ? '(Band)' : "(Bo'sh)"}</option>)}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Mahsulot tanlang</p>
            </div>
          ) : cart.map(c => (
            <div key={c.product.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/30">
              <div className="w-12 h-12 rounded-lg bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                <Package className="w-6 h-6 text-slate-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{c.product.name}</p>
                <p className="text-xs text-slate-400">{formatPrice(c.product.price)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQty(c.product.id, -1)} className="w-7 h-7 rounded-lg bg-slate-700/50 text-white flex items-center justify-center hover:bg-slate-600/50 transition-all">
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-6 text-center text-sm font-medium text-white">{c.quantity}</span>
                <button onClick={() => updateQty(c.product.id, 1)} className="w-7 h-7 rounded-lg text-white flex items-center justify-center hover:opacity-80 transition-all" style={{ background: '#E11D48' }}>
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <p className="text-sm font-semibold text-white w-24 text-right">{formatPrice(Number(c.product.price) * c.quantity)}</p>
              <button onClick={() => removeFromCart(c.product.id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-700/50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Jami:</span>
            <span className="text-xl font-bold" style={{ color: '#F59E0B' }}>{formatPrice(total)}</span>
          </div>
          {isReadOnly ? (
            <div className="w-full py-3.5 rounded-xl text-sm font-semibold text-center text-slate-400 bg-slate-700/50 border border-slate-600">
              Obuna yangilang
            </div>
          ) : (
            <button onClick={handleSubmit}
              className="w-full py-3.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
              style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}>
              Buyurtmani saqlash
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
