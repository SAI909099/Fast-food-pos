import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { showToast } from '../components/Toast';
import { printReceipt } from '../utils/printReceipt';
import api from '../api';
import {
  ShoppingCart, Plus, Minus, Trash2, Search, Package, Store, Truck,
  UtensilsCrossed, Coffee, Flame, Cake, Salad, Pizza, Hamburger, Cookie,
  GlassWater, Beer, Wine, Soup, Sandwich, Milk, ChevronRight,
  CreditCard, Banknote, Smartphone, Maximize, Minimize, X
} from 'lucide-react';

const CATEGORY_ICON_MAP = {
  'utensils': UtensilsCrossed,
  'coffee': Coffee,
  'flame': Flame,
  'cake': Cake,
  'salad': Salad,
  'pizza': Pizza,
  'hamburger': Hamburger,
  'cookie': Cookie,
  'glass-water': GlassWater,
  'beer': Beer,
  'wine': Wine,
  'soup': Soup,
  'sandwich': Sandwich,
  'milk': Milk,
};

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

export default function Order() {
  const { tableId } = useParams();
  const { isReadOnly, restaurant } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedMainCat, setSelectedMainCat] = useState(null);
  const [selectedSubCat, setSelectedSubCat] = useState(null);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(tableId || '');
  const [loading, setLoading] = useState(true);
  const [orderType, setOrderType] = useState('dine_in');
  const [paymentSplits, setPaymentSplits] = useState([{ method: 'cash', amount: '' }]);
  const [paymentMode, setPaymentMode] = useState('single'); // 'single' | 'split'
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const orderTypes = [
    { value: 'dine_in', label: 'Buyurtma', icon: Store },
    { value: 'yandex', label: 'Yandex', icon: Truck },
    { value: 'uzum', label: 'Uzum', icon: Truck },
    { value: 'delivery', label: 'Yetkazib berish', icon: Truck },
  ];

  const paymentMethods = [
    { value: 'cash', label: 'Naqd', icon: Banknote },
    { value: 'card', label: 'Karta', icon: CreditCard },
    { value: 'click', label: 'Click', icon: Smartphone },
    { value: 'payme', label: 'Payme', icon: Smartphone },
  ];

  useEffect(() => {
    Promise.all([
      api.get('/products/'),
      api.get('/categories/'),
      api.get('/tables/'),
    ]).then(([p, c, t]) => {
      setProducts(p.data);
      setCategories(c.data);
      setTables(t.data);
      setLoading(false);
    });
  }, []);

  const mainCategories = categories.filter(c => !c.parent_id);
  const subCategories = selectedMainCat
    ? categories.filter(c => c.parent_id === selectedMainCat.id)
    : [];
  const filteredProducts = products.filter(p => {
    if (!selectedMainCat) return true;
    if (selectedSubCat) return p.category === selectedSubCat.id;
    if (selectedMainCat && !selectedSubCat) {
      const childIds = subCategories.map(c => c.id);
      return childIds.includes(p.category);
    }
    return true;
  }).filter(p => {
    if (!search) return true;
    return p.name.toLowerCase().includes(search.toLowerCase());
  });

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product_id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, {
        product_id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        product: product
      }];
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.product_id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.product_id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setPaymentMode('single');
    setPaymentSplits([{ method: 'cash', amount: 0 }]);
  };

  const updatePaymentSplit = (index, field, value) => {
    setPaymentSplits(prev => prev.map((split, i) => {
      if (i === index) {
        return { ...split, [field]: value };
      }
      return split;
    }));
  };

  const addPaymentSplit = () => {
    if (paymentSplits.length < 4) {
      setPaymentSplits(prev => [...prev, { method: 'cash', amount: '' }]);
    }
  };

  const removePaymentSplit = (index) => {
    if (paymentSplits.length > 1) {
      setPaymentSplits(prev => prev.filter((_, i) => i !== index));
    }
  };

  const getPaidAmount = () => {
    return paymentSplits.reduce((sum, split) => {
      const amount = typeof split.amount === 'number' ? split.amount : (parseFloat(split.amount) || 0);
      return sum + amount;
    }, 0);
  };

  const getRemainingAmount = () => {
    return total - getPaidAmount();
  };

  const handlePlaceOrder = async () => {
    const paid = getPaidAmount();
    if (paid < total) {
      showToast("To'lov miqdori yetarli emas! Jami: " + formatPrice(total) + ", To'langan: " + formatPrice(paid), 'error', 4000);
      return;
    }

    if (cart.length === 0) {
      showToast("Savat bo'sh!", 'error', 3000);
      return;
    }

    const orderData = {
      table_id: selectedTable ? parseInt(selectedTable) : null,
      order_type: orderType,
      payment_method: paymentMode === 'single' ? paymentSplits[0].method : 'split',
      payment_details: paymentMode === 'split'
        ? paymentSplits.filter(p => p.amount && parseFloat(p.amount) > 0).map(p => ({
            method: p.method,
            amount: parseFloat(p.amount)
          }))
        : [],
      items: cart.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity
      }))
    };

    try {
      const orderResponse = await api.post('/orders/', orderData);

      const [completeOrder, settingsRes] = await Promise.all([
        api.get(`/orders/${orderResponse.data.id}/`),
        api.get('/receipt-settings/')
      ]);

      printReceipt(completeOrder.data, settingsRes.data, restaurant, 1);

      setCart([]);
      setPaymentMode('single');
      setPaymentSplits([{ method: 'cash', amount: 0 }]);
      showToast("Buyurtma muvaffaqiyatli qabul qilindi!", 'success', 2500);
    } catch (err) {
      console.error('Order error:', err);
      showToast("Buyurtma yuborishda xatolik: " + (err.response?.data?.detail || err.message), 'error', 4000);
    }
  };

  const goBack = () => {
    if (selectedSubCat) {
      setSelectedSubCat(null);
    } else if (selectedMainCat) {
      setSelectedMainCat(null);
    }
  };

  const clearSelection = () => {
    setSelectedMainCat(null);
    setSelectedSubCat(null);
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    if (cart.length > 0 && paymentMode === 'single') {
      setPaymentSplits(prev => {
        if (prev.length === 0) return [{ method: 'cash', amount: total }];
        const currentAmount = typeof prev[0].amount === 'number' ? prev[0].amount : parseFloat(prev[0].amount) || 0;
        if (currentAmount !== total) {
          return [{ ...prev[0], amount: total }];
        }
        return prev;
      });
    }
  }, [cart.length, total, paymentMode]);

  return (
    <>
      <div className="flex gap-6 h-[calc(100vh-3rem)] animate-fade-in">
        {/* Left: Products */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Buyurtma</h1>
              <p className="text-[#94A3B8] mt-1">Mahsulotlar va kategoriyadan tanlang</p>
            </div>
            <button onClick={toggleFullscreen} className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#94A3B8] transition-all hover:text-white">
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>

          {/* Category Navigation */}
          <div className="mb-8" style={selectedMainCat ? { marginTop: '24px' } : {}}>
            {/* Level 1: Main Categories */}
            {!selectedMainCat && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-[#94A3B8]">Kategoriyalar</h3>
                </div>
                <div className="h-px w-full bg-white/10 mb-4"></div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {mainCategories.map(cat => {
                    const IconComponent = CATEGORY_ICON_MAP[cat.icon] || UtensilsCrossed;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedMainCat(cat)}
                        className="flex flex-col items-center gap-3 p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF5C35]/50 hover:scale-[1.02] transition-all"
                        style={{ background: '#222B3A' }}
                      >
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: `linear-gradient(135deg, ${cat.color || '#F59E0B'}, ${cat.color || '#F59E0B'}90)` }}>
                          <IconComponent className="w-8 h-8 text-white" />
                        </div>
                        <span className="text-sm font-semibold text-white text-center">{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
                <div style={{marginTop: '40px', marginBottom: '8px', height: '2px', backgroundColor: '#475569', borderRadius: '9999px'}}></div>
              </div>
            )}

            {/* Level 2: Sub-Categories */}
            {selectedMainCat && (
              <div style={{ marginTop: '24px' }}>
                <div className="flex items-center gap-3 mb-3">
                  <button onClick={goBack} className="p-2 rounded-lg hover:bg-slate-700/50 text-[#94A3B8] hover:text-white transition-all">
                    <ChevronRight className="w-5 h-5 rotate-180" />
                  </button>
                  <h3 className="text-sm font-medium text-white">{selectedMainCat.name}</h3>
                  <button onClick={clearSelection} className="ml-auto text-xs text-[#FF5C35] hover:underline">
                    Tozalash
                  </button>
                </div>

                {subCategories.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-4" style={{ marginTop: '24px' }}>
                    {subCategories.map(cat => {
                      const IconComponent = CATEGORY_ICON_MAP[cat.icon] || UtensilsCrossed;
                      const isSelected = selectedSubCat?.id === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedSubCat(cat)}
                          className={`flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all ${
                            isSelected
                              ? 'border-[#FF5C35] bg-[#FF5C35]/10 scale-[1.02]'
                              : 'border-white/[0.08] hover:border-[#FF5C35]/50 hover:scale-[1.02]'
                          }`}
                          style={{ background: isSelected ? 'rgba(255,92,53,0.1)' : '#222B3A' }}
                        >
                          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: `linear-gradient(135deg, ${cat.color || '#F59E0B'}, ${cat.color || '#F59E0B'}90)` }}>
                            <IconComponent className="w-8 h-8 text-white" />
                          </div>
                          <span className="text-sm font-semibold text-white text-center">{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                <div style={{marginTop: '40px', marginBottom: '8px', height: '2px', backgroundColor: '#475569', borderRadius: '9999px'}}></div>
              </div>
            )}
          </div>

          {/* Products Grid */}
          <div className="flex-1 overflow-y-auto pr-2 mt-12">
            {selectedMainCat && filteredProducts.length > 0 && (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.map(p => (
                  <div
                    key={p.id}
                    onClick={() => !isReadOnly && addToCart(p)}
                    className={`rounded-xl border border-white/[0.08] p-4 transition-all cursor-pointer hover:border-[#FF5C35]/50 hover:scale-[1.02] ${isReadOnly ? 'opacity-60 cursor-not-allowed' : ''}`}
                    style={{ background: '#222B3A' }}
                  >
                    <div className="h-20 flex items-center justify-center mb-3 rounded-lg bg-white/[0.04] overflow-hidden">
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
            )}
            {selectedMainCat && filteredProducts.length === 0 && (
              <div className="flex items-center justify-center h-full text-[#64748B]">
                <div className="text-center">
                  <Package className="w-16 h-16 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Bu kategoriyada mahsulotlar yo'q</p>
                </div>
              </div>
            )}
            {!selectedMainCat && (
              <div className="flex items-center justify-center h-full text-[#64748B]">
                <div className="text-center">
                  <UtensilsCrossed className="w-16 h-16 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Boshlash uchun kategoriyani tanlang</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Cart Sidebar */}
        <div className="w-[380px] flex flex-col rounded-2xl border border-white/[0.06] overflow-hidden" style={{ background: '#222B3A', maxHeight: 'calc(100vh - 6rem)' }}>
          {/* Header with Order Type */}
          <div className="p-3 border-b border-white/[0.06] shrink-0 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-[#FF5C35]" /> Savat
              </h2>
            </div>

            {/* Order Type Selector */}
            <div className="grid grid-cols-3 gap-2">
              {orderTypes.map(type => {
                const Icon = type.icon;
                const isActive = orderType === type.value;
                return (
                  <button
                    key={type.value}
                    onClick={() => setOrderType(type.value)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all text-xs ${
                      isActive
                        ? 'bg-[#FF5C35]/20 border border-[#FF5C35] text-white'
                        : 'bg-white/[0.04] border border-white/[0.08] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-center leading-tight">{type.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-[#64748B]">
                <ShoppingCart className="w-12 h-12 mb-2 opacity-30" />
                <p className="text-sm">Savat bo'sh</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.product_id} className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.04]" style={{ minHeight: '60px' }}>
                  <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center shrink-0">
                    {item.product?.image ? (
                      <img src={item.product.image} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <Package className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{item.name}</p>
                    <p className="text-xs" style={{ color: '#F59E0B' }}>{formatPrice(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => updateQuantity(item.product_id, -1)} className="w-7 h-7 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 flex items-center justify-center transition-all">
                      <Minus className="w-3 h-3 text-slate-300" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium text-white">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product_id, 1)} className="w-7 h-7 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 flex items-center justify-center transition-all">
                      <Plus className="w-3 h-3 text-slate-300" />
                    </button>
                    <button onClick={() => removeFromCart(item.product_id)} className="w-7 h-7 rounded-lg hover:bg-red-500/20 flex items-center justify-center transition-all ml-1">
                      <Trash2 className="w-3 h-3 text-red-400" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Bottom Section */}
          <div className="p-3 border-t border-white/[0.06] shrink-0 space-y-3">
            {/* Total */}
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#94A3B8]">Jami:</span>
              <span className="text-lg font-bold text-white">{formatPrice(total)}</span>
            </div>

            {/* Clear Cart */}
            {cart.length > 0 && (
              <button onClick={clearCart} className="w-full py-2 text-sm text-red-400 hover:text-red-300 transition-all">
                Savatni tozalash
              </button>
            )}

            {/* Payment Method Selector */}
            <div className="rounded-xl border border-white/[0.08] overflow-hidden mt-4">
              {/* Header */}
              <div className="w-full flex items-center justify-between p-3 bg-white/[0.04]">
                <div className="flex items-center gap-2">
                  <Banknote className="w-5 h-5 text-[#F59E0B]" />
                  <span className="text-sm font-medium text-white">To'lov usullari</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 border-t border-white/[0.06]">
                {/* Payment Mode Toggle */}
                <div className="flex gap-4 mb-6" style={{ marginTop: '24px' }}>
                  <button
                    onClick={() => {
                      setPaymentMode('single');
                    }}
                    className={`flex-1 py-4 rounded-xl text-sm font-semibold transition-all ${
                      paymentMode === 'single'
                        ? 'bg-[#FF5C35] text-white shadow-lg'
                        : 'bg-white/[0.04] text-[#94A3B8] hover:bg-white/[0.08]'
                    }`}
                  >
                    Bitta to'lov
                  </button>
                  <button
                    onClick={() => {
                      setPaymentMode('split');
                      if (cart.length > 0) {
                        setPaymentSplits([
                          { method: 'cash', amount: '' },
                          { method: 'card', amount: '' }
                        ]);
                      }
                    }}
                    className={`flex-1 py-4 rounded-xl text-sm font-semibold transition-all ${
                      paymentMode === 'split'
                        ? 'bg-[#FF5C35] text-white shadow-lg'
                        : 'bg-white/[0.04] text-[#94A3B8] hover:bg-white/[0.08]'
                    }`}
                  >
                    Bo'lib to'lov
                  </button>
                </div>

                {/* Single Payment Mode */}
                {paymentMode === 'single' && (
                  <div style={{ marginTop: '24px' }}>
                    {/* Payment Type Selector */}
                    <div className="grid grid-cols-4 gap-4 mb-6">
                      {paymentMethods.map(method => {
                        const Icon = method.icon;
                        const isActive = paymentSplits[0]?.method === method.value;
                        return (
                          <button
                            key={method.value}
                            onClick={() => {
                              setPaymentSplits([{ method: method.value, amount: total }]);
                            }}
                            className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                              isActive
                                ? 'border-[#FF5C35] bg-[#FF5C35]/20 text-white scale-[1.02]'
                                : 'border-white/[0.08] bg-white/[0.04] text-[#94A3B8] hover:border-white/20'
                            }`}
                          >
                            <Icon className="w-6 h-6" />
                            <span className="text-xs font-semibold">{method.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Auto-filled Amount (Read-only) */}
                    <div className="relative" style={{ marginTop: '24px' }}>
                      <input
                        type="text"
                        value={formatPrice(total)}
                        readOnly
                        disabled
                        className="w-full h-14 px-4 rounded-xl bg-slate-700/30 border border-white/[0.08] text-white text-base font-semibold cursor-not-allowed"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#64748B]">Umumiy summa</span>
                    </div>
                  </div>
                )}

                {/* Split Payment Mode */}
                {paymentMode === 'split' && (
                  <div style={{ marginTop: '24px' }}>
                    {/* Payment Splits */}
                    {paymentSplits.map((split, index) => (
                      <div key={index} style={{ marginBottom: '24px' }}>
                        {/* Method Icon Buttons */}
                        <div className="grid grid-cols-4 gap-4 mb-4">
                          {paymentMethods.map(method => {
                            const Icon = method.icon;
                            const isActive = split.method === method.value;
                            return (
                              <button
                                key={method.value}
                                onClick={() => updatePaymentSplit(index, 'method', method.value)}
                                className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${
                                  isActive
                                    ? 'border-[#FF5C35] bg-[#FF5C35]/20 text-white scale-[1.02]'
                                    : 'border-white/[0.08] bg-white/[0.04] text-[#94A3B8] hover:border-white/20'
                                }`}
                              >
                                <Icon className="w-5 h-5" />
                                <span className="text-xs font-medium">{method.label}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Amount Input Row */}
                        <div className="flex items-center gap-2 mb-4">
                          <div className="flex-1 relative">
                            <input
                              type="text"
                              value={split.amount}
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^\d]/g, '');
                                updatePaymentSplit(index, 'amount', val);
                              }}
                              placeholder="Summa"
                              className="w-full h-12 px-4 pr-12 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-base focus:outline-none focus:border-[#FF5C35]"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#64748B]">so'm</span>
                          </div>

                          {/* Remove Button */}
                          {paymentSplits.length > 2 && (
                            <button
                              onClick={() => removePaymentSplit(index)}
                              className="w-12 h-12 rounded-xl hover:bg-red-500/20 flex items-center justify-center transition-all border border-white/[0.08]"
                            >
                              <X className="w-5 h-5 text-red-400" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Add More Button */}
                    {paymentSplits.length < 4 && (
                      <button
                        onClick={addPaymentSplit}
                        className="w-full py-4 rounded-xl border border-dashed border-white/10 text-[#94A3B8] text-sm hover:text-white hover:border-white/20 transition-all flex items-center justify-center gap-2 mb-6"
                      >
                        <Plus className="w-4 h-4" />
                        Qo`shimcha to`lov
                      </button>
                    )}

                    {/* Summary */}
                    <div className="pt-4 border-t border-white/[0.06]">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-[#94A3B8]">To`langan:</span>
                        <span className="text-white font-medium">{formatPrice(getPaidAmount())}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[#94A3B8]">Qoldiq:</span>
                        <span className={getRemainingAmount() > 0 ? 'text-[#F59E0B] font-medium' : 'text-[#10B981] font-medium'}>
                          {formatPrice(getRemainingAmount())}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Place Order Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={cart.length === 0 || isReadOnly}
              className="w-full py-6 rounded-2xl text-lg font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
              style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
            >
              Buyurtma berish
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
