import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import {
  ShoppingCart, Plus, Minus, Trash2, Search, Package, Store, Truck,
  User, Phone, MapPin, MessageSquare, Banknote, CreditCard, Smartphone,
  Wallet, ChevronDown, Check, ChevronRight, CircleDollarSign, Printer
} from 'lucide-react';
import DarkSelect from '../components/DarkSelect';
import { printReceipt, getPrintSettings } from '../utils/printReceipt';
import Toast, { showToast } from '../components/Toast';

const ICON_MAP = {
  'banknote': Banknote,
  'credit-card': CreditCard,
  'smartphone': Smartphone,
  'wallet': Wallet,
  'circle-dollar-sign': CircleDollarSign,
};

const orderTypes = [
  { value: 'dine_in', label: 'Buyurtma', icon: Store, color: '#FF5C35' },
  { value: 'yandex', label: 'Yandex', icon: Truck, color: '#FACC15' },
  { value: 'uzum', label: 'Uzum', icon: Truck, color: '#8B5CF6' },
  { value: 'delivery', label: 'Yetkazish', icon: Truck, color: '#22C55E' },
];

const MIXED_VALUE = '__mixed__';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

function PaymentButton({ method, isActive, onClick }) {
  const Icon = ICON_MAP[method.icon] || Wallet;
  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40 ${
        isActive
          ? 'text-white shadow-lg scale-[1.02] border-[#F59E0B]/40'
          : 'border-white/[0.06] text-[#94A3B8] hover:text-white hover:border-white/10 hover:bg-white/[0.03]'
      }`}
      style={isActive ? {
        background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(225,29,72,0.08))',
        borderColor: 'rgba(245,158,11,0.35)',
        boxShadow: '0 0 20px rgba(245,158,11,0.1)',
      } : {}}
    >
      {isActive && (
        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F59E0B] flex items-center justify-center">
          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
        </div>
      )}
      <Icon className="w-5 h-5" style={isActive ? { color: '#F59E0B' } : {}} />
      <span>{method.label}</span>
    </button>
  );
}

function MixedPaymentRow({ index, split, availableMethods, total, onChange, onRemove, canRemove }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectedMethod = availableMethods.find(m => m.value === split.method);
  const SelectedIcon = ICON_MAP[selectedMethod?.icon] || Wallet;

  return (
    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all group">
      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(245,158,11,0.1)' }}>
        <SelectedIcon className="w-4 h-4 text-amber-400" />
      </div>

      <div className="flex-1 flex items-center gap-2 min-w-0">
        <div className="relative flex-1" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:border-[#F59E0B]/50 transition-all"
          >
            <span className="truncate">{selectedMethod?.label || 'Tanlang'}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#64748B] transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
          </button>
          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 py-1 rounded-xl bg-white/[0.04] border border-white/10 shadow-2xl z-50">
              {availableMethods.map(m => {
                const MI = ICON_MAP[m.icon] || Wallet;
                return (
                  <button key={m.value} onClick={() => { onChange('method', m.value); setShowDropdown(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition-all">
                    <MI className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative w-32">
          <input
            type="number"
            value={split.amount}
            onChange={e => onChange('amount', e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-slate-600 focus:outline-none focus:border-[#F59E0B]/50 focus:ring-1 focus:ring-[#F59E0B]/20 transition-all text-right pr-8"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#64748B] font-medium pointer-events-none">so'm</span>
        </div>
      </div>

      <button
        onClick={onRemove}
        disabled={!canRemove}
        className={`p-1.5 rounded-lg transition-all ${canRemove ? 'text-[#64748B] hover:text-red-400 hover:bg-red-500/10' : 'text-[#64748B] cursor-not-allowed'}`}
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function MixedPaymentPanel({ total, paymentSplits, setPaymentSplits, availableMethods }) {
  const paid = paymentSplits.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  const remaining = total - paid;
  const usedMethods = paymentSplits.map(s => s.method);

  const getStatusColor = () => {
    if (Math.abs(remaining) < 1) return '#10B981';
    if (remaining > 0) return '#F59E0B';
    return '#EF4444';
  };

  const getStatusText = () => {
    if (Math.abs(remaining) < 1) return "To'lov tugallandi";
    if (remaining > 0) return `Qoldiq: ${formatPrice(remaining)}`;
    return `Ortiqcha: ${formatPrice(Math.abs(remaining))}`;
  };

  const addSplit = () => {
    const available = availableMethods.filter(m => !usedMethods.includes(m.value));
    if (available.length === 0) return;
    setPaymentSplits([...paymentSplits, { method: available[0].value, amount: '' }]);
  };

  const updateSplit = (idx, field, value) => {
    const newSplits = [...paymentSplits];
    newSplits[idx] = { ...newSplits[idx], [field]: value };
    setPaymentSplits(newSplits);
  };

  const removeSplit = (idx) => {
    if (paymentSplits.length <= 1) return;
    setPaymentSplits(paymentSplits.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2" style={{ animation: 'slideDown 0.25s ease-out' }}>
      {paymentSplits.map((split, idx) => (
        <MixedPaymentRow
          key={idx}
          index={idx}
          split={split}
          availableMethods={availableMethods}
          total={total}
          onChange={(field, val) => updateSplit(idx, field, val)}
          onRemove={() => removeSplit(idx)}
          canRemove={paymentSplits.length > 1}
        />
      ))}

      {availableMethods.filter(m => !usedMethods.includes(m.value)).length > 0 && (
        <button
          onClick={addSplit}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-white/10 text-[#94A3B8] text-sm font-medium hover:text-white hover:border-[#F59E0B]/30 hover:bg-[#F59E0B]/5 transition-all"
        >
          <Plus className="w-4 h-4" />
          To'lov qo'shish
        </button>
      )}

      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1.5 mt-3">
        <div className="flex justify-between text-sm">
          <span className="text-[#94A3B8]">Jami:</span>
          <span className="text-white font-bold">{formatPrice(total)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-[#94A3B8]">To'langan:</span>
          <span className="font-semibold" style={{ color: '#10B981' }}>{formatPrice(paid)}</span>
        </div>
        <div className="h-px bg-white/[0.06]" />
        <div className="flex justify-between text-sm">
          <span className="text-[#94A3B8]">Qoldiq:</span>
          <span className="font-bold" style={{ color: getStatusColor() }}>{getStatusText()}</span>
        </div>
      </div>
    </div>
  );
}

export default function Order() {
  const { tableId } = useParams();
  const { isReadOnly, restaurant } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(tableId || '');
  const [loading, setLoading] = useState(true);
  const [orderType, setOrderType] = useState('dine_in');
  const [delivery, setDelivery] = useState({ name: '', phone: '', address: '', comment: '' });
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentSplits, setPaymentSplits] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [mixedOpen, setMixedOpen] = useState(false);
  const [receiptSettings, setReceiptSettings] = useState({});
  const [lastOrderForPrint, setLastOrderForPrint] = useState(null);
  const cartEndRef = useRef(null);

  useEffect(() => {
    Promise.all([
      api.get('/products/', { params: { is_active: true } }),
      api.get('/categories/'),
      api.get('/tables/'),
      api.get('/payment-methods/'),
      api.get('/receipt-settings/').catch(() => ({ data: {} })),
    ]).then(([pRes, cRes, tRes, pmRes, rsRes]) => {
      setProducts(pRes.data);
      setCategories(cRes.data);
      setTables(tRes.data);
      const methods = pmRes.data.map(m => ({ ...m }));
      setPaymentMethods(methods);
      if (methods.length > 0) {
        setPaymentSplits([
          { method: methods[0].value, amount: '' },
          ...(methods.length > 1 ? [{ method: methods[1].value, amount: '' }] : []),
        ]);
      }
      setReceiptSettings(rsRes.data || {});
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
    setTimeout(() => cartEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  };

  const updateQty = (productId, delta) => {
    setCart(prev => {
      return prev.map(c => {
        if (c.product.id === productId) {
          const newQty = c.quantity + delta;
          return newQty > 0 ? { ...c, quantity: newQty } : null;
        }
        return c;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(c => c.product.id !== productId));
  };

  const total = cart.reduce((sum, c) => sum + (Number(c.product.price) * c.quantity), 0);
  const isMixed = paymentMethod === MIXED_VALUE;
  const paidAmount = isMixed
    ? paymentSplits.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)
    : (cart.length > 0 ? total : 0);

  const resetOrderForm = () => {
    setCart([]);
    setSelectedTable('');
    setOrderType('dine_in');
    setDelivery({ name: '', phone: '', address: '', comment: '' });
    setPaymentMethod('cash');
    setMixedOpen(false);
  };

  const handleAutoPrint = (orderData) => {
    const printCfg = getPrintSettings();
    if (!printCfg.auto_print) return;

    showToast('Buyurtma yaratildi. Chek chop etilmoqda...', 'info', 2000);

    setTimeout(() => {
      try {
        printReceipt(orderData, receiptSettings, restaurant, printCfg.print_copies || 1);
        setTimeout(() => showToast('Chop etildi', 'success', 2000), 500);
      } catch (err) {
        showToast('Chop etishda xatolik. Qaytadan urinib ko\'ring.', 'error', 4000);
        setLastOrderForPrint(orderData);
      }
    }, 300);
  };

  const handleSubmit = () => {
    if (cart.length === 0) return alert('Mahsulot tanlang!');

    let paymentDetails = [];
    if (isMixed) {
      const totalFromSplits = paymentSplits.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
      if (Math.abs(totalFromSplits - total) > 1) {
        return alert(`To'lov summasi buyurtma summasiga teng bo'lishi kerak: ${formatPrice(total)}`);
      }
      paymentDetails = paymentSplits.filter(s => s.amount && Number(s.amount) > 0).map(s => ({
        method: s.method,
        amount: Number(s.amount),
      }));
    }

    const data = {
      order_type: orderType,
      table_id: orderType === 'dine_in' && selectedTable ? Number(selectedTable) : null,
      items: cart.map(c => ({ product_id: c.product.id, quantity: c.quantity })),
      payment_method: isMixed ? (paymentDetails[0]?.method || 'cash') : paymentMethod,
      payment_details: isMixed ? paymentDetails : [{ method: paymentMethod, amount: total }],
    };
    if (orderType !== 'dine_in') {
      data.delivery_name = delivery.name;
      data.delivery_phone = delivery.phone;
      data.delivery_address = delivery.address;
      data.delivery_comment = delivery.comment;
    }
    api.post('/orders/', data).then(r => {
      const orderData = r.data;
      handleAutoPrint(orderData);
      resetOrderForm();
    });
  };

  const handleManualPrint = () => {
    if (lastOrderForPrint) {
      const printCfg = getPrintSettings();
      try {
        printReceipt(lastOrderForPrint, receiptSettings, restaurant, printCfg.print_copies || 1);
        showToast('Chop etildi', 'success', 2000);
        setLastOrderForPrint(null);
      } catch (err) {
        showToast('Chop etishda xatolik', 'error', 3000);
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin"></div></div>;
  }

  const isDelivery = orderType !== 'dine_in';
  const selectedType = orderTypes.find(t => t.value === orderType);

  return (
    <>
      <Toast />
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; max-height: 0; transform: translateY(-8px); }
          to { opacity: 1; max-height: 500px; transform: translateY(0); }
        }
      `}</style>
      <div className="flex gap-6 h-[calc(100vh-3rem)] animate-fade-in">
        {/* Left: Products */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8] pointer-events-none" />
              <input type="text" placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: '48px' }}
                className="w-full pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5C35] transition-all" />
            </div>
            <DarkSelect
              value={selectedCat}
              onChange={e => setSelectedCat(e.target.value)}
              placeholder="Barchasi"
              options={categories.map(c => ({ value: c.id, label: c.name }))}
              style={{ minWidth: '160px' }}
            />
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map(p => (
                <div key={p.id} onClick={() => !isReadOnly && addToCart(p)}
                  className={`rounded-xl border border-white/[0.08] p-4 transition-all duration-200 ${isReadOnly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-[#FF5C35]/50 hover:scale-[1.02]'}`} style={{ background: '#222B3A' }}>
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
          </div>
        </div>

        {/* Right: Cart Sidebar */}
        <div className="w-[420px] flex flex-col rounded-2xl border border-white/[0.06] overflow-hidden" style={{ background: '#222B3A' }}>

          {/* Fixed Header: Order Type */}
          <div className="p-4 border-b border-white/[0.06]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-[#FF5C35]" /> Buyurtma
              </h2>
              {cart.length > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FF5C35]/20 text-[#FF5C35]">
                  {cart.reduce((s, c) => s + c.quantity, 0)} ta
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {orderTypes.map(t => (
                <button key={t.value} onClick={() => setOrderType(t.value)}
                  className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-[11px] font-medium transition-all duration-200 ${
                    orderType === t.value
                      ? 'text-white shadow-lg'
                      : 'border-white/[0.06] text-[#94A3B8] hover:text-white hover:border-white/10'
                  }`}
                  style={orderType === t.value ? { background: `${t.color}18`, borderColor: `${t.color}40` } : {}}>
                  <t.icon className="w-3.5 h-3.5" style={orderType === t.value ? { color: t.color } : {}} />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {!isDelivery ? (
              <DarkSelect
                value={selectedTable}
                onChange={e => setSelectedTable(e.target.value)}
                placeholder="Stol tanlang (ixtiyoriy)"
                options={tables.map(t => ({ value: t.id, label: `Stol ${t.number} ${t.is_occupied ? '(Band)' : "(Bo'sh)"}` }))}
                className="w-full mt-3"
              />
            ) : (
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-medium" style={{ color: selectedType.color }}>
                  <selectedType.icon className="w-3 h-3" />
                  {selectedType.label}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748B]" />
                    <input type="text" placeholder="Ism" value={delivery.name}
                      onChange={e => setDelivery({...delivery, name: e.target.value})}
                      style={{ paddingLeft: '32px' }}
                      className="w-full py-2 pr-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#F59E0B]/50 transition-all" />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748B]" />
                    <input type="text" placeholder="Tel" value={delivery.phone}
                      onChange={e => setDelivery({...delivery, phone: e.target.value})}
                      style={{ paddingLeft: '32px' }}
                      className="w-full py-2 pr-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#F59E0B]/50 transition-all" />
                  </div>
                </div>
                <div className="relative">
                  <MapPin className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#64748B]" />
                  <textarea placeholder="Manzil" value={delivery.address}
                    onChange={e => setDelivery({...delivery, address: e.target.value})}
                    rows={1}
                    style={{ paddingLeft: '32px' }}
                    className="w-full py-2 pr-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#F59E0B]/50 transition-all resize-none" />
                </div>
              </div>
            )}
          </div>

          {/* Scrollable Cart Items */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-[#64748B]">
                <ShoppingCart className="w-12 h-12 mb-3 opacity-20" />
                <p className="text-sm">Mahsulot tanlang</p>
              </div>
            ) : cart.map(c => (
              <div key={c.product.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all">
                <div className="w-10 h-10 rounded-lg bg-white/[0.04] flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {c.product.image ? (
                    <img src={c.product.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Package className="w-5 h-5 text-slate-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{c.product.name}</p>
                  <p className="text-[11px] text-[#64748B]">{formatPrice(c.product.price)}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => updateQty(c.product.id, -1)}
                    className="w-7 h-7 rounded-lg bg-white/[0.06] text-white flex items-center justify-center hover:bg-white/10 transition-all active:scale-95">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-5 text-center text-sm font-bold text-white">{c.quantity}</span>
                  <button onClick={() => updateQty(c.product.id, 1)}
                    className="w-7 h-7 rounded-lg text-white flex items-center justify-center hover:brightness-110 transition-all active:scale-95"
                    style={{ background: '#FF5C35' }}>
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-sm font-bold text-white w-20 text-right">{formatPrice(Number(c.product.price) * c.quantity)}</p>
                <button onClick={() => removeFromCart(c.product.id)}
                  className="p-1 rounded-md text-[#64748B] hover:text-red-400 hover:bg-red-500/10 transition-all">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div ref={cartEndRef} />
          </div>

          {/* Fixed Bottom: Payment + Summary + Submit */}
          {cart.length > 0 && (
            <div className="border-t border-white/[0.06] p-4 space-y-4">

              {/* Payment Methods */}
              <div>
                <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-2.5">To'lov usuli</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {paymentMethods.map(pm => (
                    <PaymentButton
                      key={pm.value}
                      method={pm}
                      isActive={paymentMethod === pm.value}
                      onClick={() => { setPaymentMethod(pm.value); }}
                    />
                  ))}
                  <button
                    onClick={() => setPaymentMethod(MIXED_VALUE)}
                    className={`relative flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40 ${
                      paymentMethod === MIXED_VALUE
                        ? 'text-white shadow-lg scale-[1.02] border-orange-500/40'
                        : 'border-white/[0.06] text-[#94A3B8] hover:text-white hover:border-white/10 hover:bg-white/[0.03]'
                    }`}
                    style={paymentMethod === MIXED_VALUE ? {
                      background: 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(245,158,11,0.08))',
                      borderColor: 'rgba(249,115,22,0.35)',
                      boxShadow: '0 0 20px rgba(249,115,22,0.1)',
                    } : {}}
                  >
                    {paymentMethod === MIXED_VALUE && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-500 flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                      </div>
                    )}
                    <Wallet className="w-5 h-5" style={paymentMethod === MIXED_VALUE ? { color: '#F97316' } : {}} />
                    <span>Aralash</span>
                  </button>
                </div>
              </div>

              {/* Mixed Payment Panel (collapsible) */}
              {paymentMethod === MIXED_VALUE && (
                <MixedPaymentPanel
                  total={total}
                  paymentSplits={paymentSplits}
                  setPaymentSplits={setPaymentSplits}
                  availableMethods={paymentMethods}
                />
              )}

              {/* Non-mixed: Summary */}
              {paymentMethod !== MIXED_VALUE && (
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#94A3B8]">Jami:</span>
                    <span className="text-white font-bold">{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#94A3B8]">To'lov:</span>
                    <span className="font-semibold" style={{ color: '#10B981' }}>
                      {paymentMethods.find(m => m.value === paymentMethod)?.label}
                    </span>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              {isReadOnly ? (
                <div className="w-full py-3.5 rounded-xl text-sm font-semibold text-center text-[#94A3B8] bg-white/[0.04] border border-white/[0.08]">
                  Obuna yangilang
                </div>
              ) : (
                <button onClick={handleSubmit}
                  className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:brightness-110 hover:shadow-lg hover:shadow-[#FF5C35]/20 active:scale-[0.98]"
                  style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
                  Buyurtmani saqlash — {formatPrice(total)}
                </button>
              )}

              {/* Manual Print Fallback */}
              {!isReadOnly && lastOrderForPrint && (
                <button onClick={handleManualPrint}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:brightness-110 active:scale-[0.98] mt-2"
                  style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
                  <Printer className="w-4 h-4" /> Chop etish — Chek #{lastOrderForPrint.id}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
