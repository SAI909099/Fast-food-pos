import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../api';
import {
  Package, Search, Filter, Clock, CheckCircle2, XCircle, Truck,
  User, Phone, MapPin, MessageSquare, ChevronDown, Bell, BellOff,
  Volume2, VolumeX, RefreshCw, Calendar, ArrowRight, Store, Loader2
} from 'lucide-react';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

function formatTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const ORDER_TYPE_LABELS = {
  dine_in: { label: 'Stol', icon: Store, color: '#FF5C35' },
  yandex: { label: 'Yandex', icon: Truck, color: '#FACC15' },
  uzum: { label: 'Uzum', icon: Truck, color: '#8B5CF6' },
  delivery: { label: 'Yetkazish', icon: Truck, color: '#10B981' },
};

const STATUS_CONFIG = {
  new: { color: '#3B82F6', bg: 'rgba(59,130,246,0.1)', label: 'Yangi' },
  preparing: { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', label: 'Tayyorlanmoqda' },
  ready: { color: '#10B981', bg: 'rgba(16,185,129,0.1)', label: 'Tayyor' },
  delivered: { color: '#6B7280', bg: 'rgba(107,114,128,0.1)', label: 'Topshirildi' },
  completed: { color: '#10B981', bg: 'rgba(16,185,129,0.1)', label: 'Tugallangan' },
  cancelled: { color: '#EF4444', bg: 'rgba(239,68,68,0.1)', label: 'Bekor qilingan' },
};

function ReadyOrderCard({ order, onDeliver, onViewDetails }) {
  const typeConfig = ORDER_TYPE_LABELS[order.order_type] || ORDER_TYPE_LABELS.dine_in;
  const TypeIcon = typeConfig.icon;
  const totalQty = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const getReadyTime = () => {
    if (!order.updated_at) return '—';
    const created = new Date(order.created_at);
    const updated = new Date(order.updated_at);
    const diff = Math.floor((updated - created) / 1000 / 60);
    return `${diff} daq`;
  };

  return (
    <div className="rounded-2xl border border-white/[0.06] overflow-hidden transition-all hover:border-emerald-500/30 group"
      style={{ background: '#222B3A' }}>
      <div className="h-1.5" style={{ background: 'linear-gradient(90deg, #10B981, #059669)' }} />
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,0.1)' }}>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">#{order.daily_number}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                  style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981' }}>
                  {STATUS_CONFIG.ready.label}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                  style={{ background: `${typeConfig.color}20`, color: typeConfig.color }}>
                  <TypeIcon className="w-2.5 h-2.5" />
                  {typeConfig.label}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#64748B]">Buyurtma vaqti</p>
            <p className="text-sm font-semibold text-white">{formatTime(order.created_at)}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4 text-xs text-[#94A3B8]">
          {order.table_number && (
            <div className="flex items-center gap-1">
              <Store className="w-3.5 h-3.5" />
              <span>Stol {order.table_number}</span>
            </div>
          )}
          {order.delivery_name && (
            <div className="flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              <span>{order.delivery_name}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{getReadyTime()}</span>
          </div>
          <div className="flex items-center gap-1">
            <Package className="w-3.5 h-3.5" />
            <span>{totalQty} ta</span>
          </div>
        </div>

        <div className="space-y-1.5 mb-4 max-h-28 overflow-y-auto">
          {order.items?.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-sm">
              <span className="text-slate-300 truncate">{item.product_name}</span>
              <span className="text-[#64748B] ml-2">x{item.quantity}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.04]">
          <div>
            <p className="text-xs text-[#64748B]">Jami</p>
            <p className="text-lg font-bold text-white">{formatPrice(order.total)}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onViewDetails(order)}
              className="px-3 py-2 rounded-xl text-xs font-medium text-[#94A3B8] border border-white/[0.08] hover:bg-white/[0.04] hover:text-white transition-all">
              Batafsil
            </button>
            <button onClick={() => onDeliver(order)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
              Topshirish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DeliveredRow({ order }) {
  const typeConfig = ORDER_TYPE_LABELS[order.order_type] || ORDER_TYPE_LABELS.dine_in;
  const TypeIcon = typeConfig.icon;
  const totalQty = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <tr className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
      <td className="px-5 py-4">
        <span className="text-sm font-semibold text-white">#{order.daily_number}</span>
      </td>
      <td className="px-5 py-4">
        <span className="text-sm text-slate-300">{order.delivery_name || '—'}</span>
      </td>
      <td className="px-5 py-4">
        <span className="text-sm text-slate-300">
          {order.table_number ? `Stol ${order.table_number}` : typeConfig.label}
        </span>
      </td>
      <td className="px-5 py-4">
        <span className="text-sm text-[#94A3B8]">{formatDate(order.created_at)}</span>
        <span className="text-xs text-[#64748B] block">{formatTime(order.created_at)}</span>
      </td>
      <td className="px-5 py-4">
        <span className="text-sm text-[#94A3B8]">{formatTime(order.updated_at)}</span>
      </td>
      <td className="px-5 py-4">
        <span className="text-sm text-[#94A3B8]">{order.created_by_name || '—'}</span>
      </td>
      <td className="px-5 py-4">
        <div className="flex flex-wrap gap-1">
          {order.items?.slice(0, 2).map((item, idx) => (
            <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/[0.04] text-[#94A3B8]">
              {item.product_name} x{item.quantity}
            </span>
          ))}
          {order.items?.length > 2 && (
            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/[0.04] text-[#94A3B8]">
              +{order.items.length - 2}
            </span>
          )}
        </div>
      </td>
      <td className="px-5 py-4 text-right">
        <span className="text-sm font-semibold text-white">{formatPrice(order.total)}</span>
      </td>
    </tr>
  );
}

function OrderDetailModal({ order, onClose }) {
  if (!order) return null;

  const typeConfig = ORDER_TYPE_LABELS[order.order_type] || ORDER_TYPE_LABELS.dine_in;
  const TypeIcon = typeConfig.icon;
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.new;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in"
        style={{ background: '#222B3A' }}>
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: status.bg }}>
              <TypeIcon className="w-5 h-5" style={{ color: typeConfig.color }} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Buyurtma #{order.daily_number}</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                style={{ background: status.bg, color: status.color }}>
                {status.label}
              </span>
            </div>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <p className="text-xs text-[#64748B] mb-1">Buyurtma turi</p>
              <p className="text-sm font-medium text-white">{typeConfig.label}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <p className="text-xs text-[#64748B] mb-1">Stol</p>
              <p className="text-sm font-medium text-white">{order.table_number || '—'}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <p className="text-xs text-[#64748B] mb-1">Yaratilgan</p>
              <p className="text-sm font-medium text-white">{formatTime(order.created_at)}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <p className="text-xs text-[#64748B] mb-1">Tayyorlangan</p>
              <p className="text-sm font-medium text-white">{formatTime(order.updated_at)}</p>
            </div>
          </div>

          {order.delivery_name && (
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.04] space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <User className="w-4 h-4 text-[#64748B]" />
                <span>{order.delivery_name}</span>
              </div>
              {order.delivery_phone && (
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Phone className="w-4 h-4 text-[#64748B]" />
                  <span>{order.delivery_phone}</span>
                </div>
              )}
              {order.delivery_address && (
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <MapPin className="w-4 h-4 text-[#64748B]" />
                  <span>{order.delivery_address}</span>
                </div>
              )}
              {order.delivery_comment && (
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <MessageSquare className="w-4 h-4 text-[#64748B]" />
                  <span>{order.delivery_comment}</span>
                </div>
              )}
            </div>
          )}

          <div>
            <p className="text-xs text-[#64748B] mb-2">Mahsulotlar</p>
            <div className="space-y-2">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center">
                      <Package className="w-4 h-4 text-[#64748B]" />
                    </div>
                    <span className="text-sm font-medium text-white">{item.product_name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-[#94A3B8]">x{item.quantity}</span>
                    <span className="text-sm font-semibold text-white">{formatPrice(item.price)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
            <div>
              <p className="text-xs text-[#64748B]">Jami</p>
              <p className="text-xl font-bold text-white">{formatPrice(order.total)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#64748B]">To'lov usuli</p>
              <p className="text-sm font-medium text-white">{order.payment_method_display || '—'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ isOpen, onClose, onConfirm, title, message }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in"
        style={{ background: '#222B3A' }}>
        <div className="p-6 text-center">
          <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'rgba(16,185,129,0.1)' }}>
            <CheckCircle2 className="w-7 h-7 text-emerald-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
          <p className="text-sm text-[#94A3B8]">{message}</p>
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose}
            className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-white/[0.08] hover:bg-white/[0.04] transition-all">
            Bekor qilish
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
            Topshirildi
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderPickup() {
  const [readyOrders, setReadyOrders] = useState([]);
  const [deliveredOrders, setDeliveredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ready');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetail, setShowDetail] = useState(null);
  const [deliveredSearch, setDeliveredSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const lastOrderCount = useRef(0);
  const audioRef = useRef(null);

  const loadReadyOrders = useCallback(() => {
    api.get('/orders/ready/').then(r => {
      const newOrders = r.data;
      if (soundEnabled && lastOrderCount.current > 0 && newOrders.length > lastOrderCount.current) {
        playNotification();
      }
      lastOrderCount.current = newOrders.length;
      setReadyOrders(newOrders);
    }).catch(() => {});
  }, [soundEnabled]);

  const loadDeliveredOrders = useCallback(() => {
    api.get('/orders/delivered/').then(r => {
      setDeliveredOrders(r.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    Promise.all([loadReadyOrders(), loadDeliveredOrders()]).then(() => setLoading(false));

    const interval = setInterval(() => {
      loadReadyOrders();
      loadDeliveredOrders();
    }, 10000);

    return () => clearInterval(interval);
  }, [loadReadyOrders, loadDeliveredOrders]);

  const playNotification = () => {
    try {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    } catch (e) {}
  };

  const handleDeliver = (order) => {
    setSelectedOrder(order);
    setShowConfirm(true);
  };

  const confirmDeliver = () => {
    if (!selectedOrder) return;
    api.post(`/orders/${selectedOrder.id}/deliver/`).then(() => {
      setReadyOrders(prev => prev.filter(o => o.id !== selectedOrder.id));
      loadDeliveredOrders();
      setShowConfirm(false);
      setSelectedOrder(null);
    });
  };

  const filteredReady = readyOrders.filter(o => {
    if (search && !String(o.id).includes(search)) return false;
    if (typeFilter && o.order_type !== typeFilter) return false;
    return true;
  });

  const filteredDelivered = deliveredOrders.filter(o => {
    if (deliveredSearch) {
      const s = deliveredSearch.toLowerCase();
      const matchId = String(o.id).includes(s);
      const matchName = o.delivery_name?.toLowerCase().includes(s);
      const matchUser = o.created_by_name?.toLowerCase().includes(s);
      if (!matchId && !matchName && !matchUser) return false;
    }
    if (dateFrom) {
      const orderDate = new Date(o.updated_at).toISOString().split('T')[0];
      if (orderDate < dateFrom) return false;
    }
    if (dateTo) {
      const orderDate = new Date(o.updated_at).toISOString().split('T')[0];
      if (orderDate > dateTo) return false;
    }
    return true;
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/[0.06] overflow-hidden animate-pulse"
              style={{ background: '#222B3A' }}>
              <div className="h-1.5 bg-emerald-500/30" />
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-white/[0.06]" />
                  <div className="space-y-2">
                    <div className="h-5 w-16 bg-white/[0.06] rounded" />
                    <div className="h-3 w-24 bg-white/[0.06] rounded" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-full bg-white/[0.06] rounded" />
                  <div className="h-4 w-3/4 bg-white/[0.06] rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <audio ref={audioRef} preload="auto">
        <source src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVggoKIeGBGPneuz8+tf11INmB8f4l1XU9Ee63Mz615W0g2YHx/iHVdTkR7rczPrXlbSDZgfH+IdV1ORHutzM+teVtINmB8f4h1XU5Ee63Mz615W0g2YHx/iHVdTkR7rczPrXlbSDZgfH+IdV1ORHutzM+teVtINmB8f4h1XU5Ee63Mz615W0g2YHx/" type="audio/wav" />
      </audio>

      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Buyurtmani topshirish</h1>
            <p className="text-[#94A3B8] mt-1">Tayyor buyurtmalarni topshirish</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2.5 rounded-xl transition-all ${soundEnabled ? 'bg-amber-500/10 text-amber-400' : 'bg-white/[0.04] text-[#94A3B8]'}`}
              title={soundEnabled ? 'Ovozni o\'chirish' : 'Ovozni yoqish'}>
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            <button onClick={() => { loadReadyOrders(); loadDeliveredOrders(); }}
              className="p-2.5 rounded-xl bg-white/[0.04] text-[#94A3B8] hover:text-white hover:bg-white/[0.08] transition-all"
              title="Yangilash">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
            <input type="text" value={activeTab === 'ready' ? search : deliveredSearch}
              onChange={e => activeTab === 'ready' ? setSearch(e.target.value) : setDeliveredSearch(e.target.value)}
              placeholder="Buyurtma qidirish..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" />
          </div>
          {activeTab === 'ready' ? (
            <div className="flex rounded-xl bg-white/[0.03] border border-white/[0.06] p-1 gap-1">
              {[
                { value: '', label: 'Hammasi' },
                { value: 'dine_in', label: 'Stol' },
                { value: 'yandex', label: 'Yandex' },
                { value: 'uzum', label: 'Uzum' },
                { value: 'delivery', label: 'Yetkazish' },
              ].map(f => (
                <button key={f.value} onClick={() => setTypeFilter(f.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    typeFilter === f.value ? 'bg-amber-500/10 text-amber-400' : 'text-[#94A3B8] hover:text-white'
                  }`}>
                  {f.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                  className="pl-10 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:border-amber-500/50 transition-all" />
              </div>
              <span className="text-[#64748B] text-sm">—</span>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                  className="pl-10 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:border-amber-500/50 transition-all" />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 border-b border-white/[0.06] pb-4">
          <button onClick={() => setActiveTab('ready')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'ready' ? 'bg-emerald-500/10 text-emerald-400' : 'text-[#94A3B8] hover:text-white'
            }`}>
            <CheckCircle2 className="w-4 h-4" />
            Tayyor
            {readyOrders.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400">
                {readyOrders.length}
              </span>
            )}
          </button>
          <button onClick={() => setActiveTab('delivered')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'delivered' ? 'bg-slate-500/10 text-[#94A3B8]' : 'text-[#94A3B8] hover:text-white'
            }`}>
            <Truck className="w-4 h-4" />
            Topshirilgan
          </button>
        </div>

        {activeTab === 'ready' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" style={{ gap: '24px' }}>
            {filteredReady.map(order => (
              <ReadyOrderCard
                key={order.id}
                order={order}
                onDeliver={handleDeliver}
                onViewDetails={setShowDetail}
              />
            ))}
            {filteredReady.length === 0 && (
              <div className="col-span-full text-center py-16">
                <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-slate-600 opacity-50" />
                <p className="text-lg font-medium text-[#94A3B8]">Tayyor buyurtmalar yo'q</p>
                <p className="text-sm text-[#64748B] mt-1">Oshxona buyurtmalarni tayyorlaganda bu yerda ko'rinadi</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'delivered' && (
          <div className="rounded-2xl border border-white/[0.06] overflow-hidden" style={{ background: '#222B3A' }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Buyurtma</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Mijoz</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Stol</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Yaratilgan</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Tayyor</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Topshirilgan</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Xodim</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Mahsulotlar</th>
                    <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Jami</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDelivered.map(order => (
                    <DeliveredRow key={order.id} order={order} />
                  ))}
                </tbody>
              </table>
            </div>
            {filteredDelivered.length === 0 && (
              <div className="text-center py-12">
                <Truck className="w-12 h-12 mx-auto mb-3 text-slate-600 opacity-50" />
                <p className="text-[#94A3B8]">Topshirilgan buyurtmalar yo'q</p>
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => { setShowConfirm(false); setSelectedOrder(null); }}
        onConfirm={confirmDeliver}
        title="Buyurtmani topshirish"
        message="Ushbu buyurtma mijozga topshirildimi?"
      />

      <OrderDetailModal
        order={showDetail}
        onClose={() => setShowDetail(null)}
      />
    </>
  );
}
