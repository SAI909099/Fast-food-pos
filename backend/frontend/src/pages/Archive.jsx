import { useState, useEffect, useCallback } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';
import DarkSelect from '../components/DarkSelect';
import {
  Archive as ArchiveIcon, Search, Filter, Clock, CheckCircle2, XCircle, Trash2, RotateCcw,
  User, Phone, MapPin, Package, ChevronLeft, ChevronRight, Eye, Printer,
  Download, Calendar, ArrowUpDown, Store, Truck, Loader2, AlertCircle,
  TrendingUp, DollarSign, ShoppingCart, BarChart3, Settings, Save
} from 'lucide-react';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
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

const PAYMENT_LABELS = {
  cash: 'Naqd',
  card: 'Karta',
  click: 'Click',
  payme: 'Payme',
};

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="rounded-2xl p-5 border border-white/[0.06]" style={{ background: '#222B3A' }}>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <p className="text-xs text-[#94A3B8]">{title}</p>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      {subtitle && <p className="text-xs text-[#64748B] mt-1">{subtitle}</p>}
    </div>
  );
}

function OrderDetailModal({ order, onClose, onRestore, onDelete, userRole }) {
  if (!order) return null;

  const typeConfig = ORDER_TYPE_LABELS[order.order_type] || ORDER_TYPE_LABELS.dine_in;
  const TypeIcon = typeConfig.icon;
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.new;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-2xl rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto"
        style={{ background: '#222B3A' }}>
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06] sticky top-0 z-10"
          style={{ background: '#222B3A' }}>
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

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <p className="text-xs text-[#64748B] mb-1">Buyurtma turi</p>
              <p className="text-sm font-medium text-white">{typeConfig.label}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <p className="text-xs text-[#64748B] mb-1">Stol</p>
              <p className="text-sm font-medium text-white">{order.table_number || '—'}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <p className="text-xs text-[#64748B] mb-1">To'lov</p>
              <p className="text-sm font-medium text-white">{order.payment_method_display || '—'}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <p className="text-xs text-[#64748B] mb-1">Jami</p>
              <p className="text-sm font-bold text-amber-400">{formatPrice(order.total)}</p>
            </div>
          </div>

          {order.delivery_name && (
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.04] space-y-2">
              <p className="text-xs text-[#64748B] font-medium mb-2">Mijoz ma'lumotlari</p>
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
            </div>
          )}

          <div>
            <p className="text-xs text-[#64748B] font-medium mb-2">Mahsulotlar</p>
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
                    <span className="text-sm font-semibold text-white w-24 text-right">{formatPrice(item.price)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-[#64748B] font-medium mb-2">Vaqt jadvali</p>
            <div className="relative pl-6 space-y-4">
              <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-white/[0.06]" />
              {[
                { label: 'Yaratilgan', time: order.created_at, color: '#3B82F6' },
                { label: 'Tayyor', time: order.status === 'ready' ? order.updated_at : null, color: '#F59E0B' },
                { label: 'Topshirildi', time: order.status === 'delivered' ? order.updated_at : null, color: '#10B981' },
              ].map((step, idx) => (
                <div key={idx} className="relative flex items-center gap-3">
                  <div className="absolute -left-4 w-3 h-3 rounded-full border-2"
                    style={{ borderColor: step.color, background: step.time ? step.color : 'transparent' }} />
                  <div>
                    <p className="text-sm font-medium text-white">{step.label}</p>
                    <p className="text-xs text-[#64748B]">{step.time ? formatTime(step.time) : '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-white/[0.08] hover:bg-white/[0.04] transition-all">
              Yopish
            </button>
            {order.status !== 'delivered' && (
              <button onClick={() => onRestore(order.id)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
                <RotateCcw className="w-4 h-4" />
                Tiklash
              </button>
            )}
            {['admin', 'owner', 'superadmin'].includes(userRole) && (
              <button onClick={() => onDelete(order.id)}
                className="py-3 px-4 rounded-xl text-sm font-medium text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Tasdiqlash', confirmColor = '#FF5C35' }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in"
        style={{ background: '#222B3A' }}>
        <div className="p-6 text-center">
          <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ background: `${confirmColor}20` }}>
            <AlertCircle className="w-7 h-7" style={{ color: confirmColor }} />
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
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
            style={{ background: confirmColor }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function ArchiveSettingsModal({ isOpen, onClose, settings, onSave }) {
  const [form, setForm] = useState(settings || { auto_archive_days: 30, auto_delete_days: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const handleSave = () => {
    setSaving(true);
    onSave(form).finally(() => setSaving(false));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-md rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in"
        style={{ background: '#222B3A' }}>
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-500/10">
              <Settings className="w-5 h-5 text-amber-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">Arxiv sozlamalari</h2>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Avto-arxiv (kun)</label>
            <DarkSelect
              value={form.auto_archive_days}
              onChange={e => setForm({...form, auto_archive_days: Number(e.target.value)})}
              options={[
                { value: 7, label: '7 kun' },
                { value: 14, label: '14 kun' },
                { value: 30, label: '30 kun' },
                { value: 60, label: '60 kun' },
                { value: 90, label: '90 kun' },
              ]}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Avto-o'chirish</label>
            <DarkSelect
              value={form.auto_delete_days}
              onChange={e => setForm({...form, auto_delete_days: Number(e.target.value)})}
              options={[
                { value: 0, label: 'Hech qachon o\'chirish' },
                { value: 90, label: '90 kun' },
                { value: 180, label: '180 kun' },
                { value: 365, label: '365 kun' },
              ]}
            />
            <p className="text-xs text-[#64748B] mt-1">Arxivlangan buyurtmalar avtomatik o'chiriladi</p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-slate-300">Arxiv faol</label>
            <button type="button"
              onClick={() => setForm({...form, is_enabled: !form.is_enabled})}
              className={`relative w-11 h-6 rounded-full transition-all ${form.is_enabled ? 'bg-amber-500' : 'bg-slate-600'}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${form.is_enabled ? 'left-6' : 'left-1'}`} />
            </button>
          </div>
        </div>

        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose}
            className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-white/[0.08] hover:bg-white/[0.04] transition-all">
            Bekor qilish
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Saqlash
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Archive() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showDetail, setShowDetail] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [archiveSettings, setArchiveSettings] = useState(null);

  const loadData = useCallback(() => {
    setLoading(true);
    const params = { page, page_size: 15 };
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    if (paymentFilter) params.payment_method = paymentFilter;
    if (typeFilter) params.order_type = typeFilter;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    Promise.all([
      api.get('/archive/', { params }),
      api.get('/archive/stats/'),
      api.get('/archive/settings_view/'),
    ]).then(([listRes, statsRes, settingsRes]) => {
      setOrders(listRes.data.orders);
      setTotal(listRes.data.total);
      setTotalPages(listRes.data.total_pages);
      setStats(statsRes.data);
      setArchiveSettings(settingsRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [page, search, statusFilter, paymentFilter, typeFilter, dateFrom, dateTo]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleDelete = (orderId) => {
    setSelectedOrderId(orderId);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (!selectedOrderId) return;
    api.delete(`/archive/${selectedOrderId}/delete_archive/`).then(() => {
      setShowDeleteConfirm(false);
      setSelectedOrderId(null);
      loadData();
    });
  };

  const handleRestore = (orderId) => {
    api.post(`/archive/${orderId}/restore/`).then(() => {
      setShowDetail(null);
      loadData();
    });
  };

  const handleSaveSettings = (form) => {
    return api.put('/archive/settings_view/', form).then(() => {
      setShowSettings(false);
      loadData();
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Arxiv</h1>
          <p className="text-[#94A3B8] mt-1">Arxivlangan buyurtmalar (30 kundan ortiq)</p>
        </div>
        <button onClick={() => setShowSettings(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 border border-white/[0.08] hover:bg-white/[0.04] transition-all">
          <Settings className="w-4 h-4" />
          Sozlamalar
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard title="Arxivlangan" value={stats.total_orders} icon={ArchiveIcon} color="#F59E0B" subtitle="tugallangan buyurtmalar" />
          <StatCard title="Arxiv daromad" value={formatPrice(stats.total_revenue)} icon={DollarSign} color="#10B981" />
          <StatCard title="O'rtacha buyurtma" value={formatPrice(stats.avg_order_value)} icon={TrendingUp} color="#3B82F6" />
          <StatCard title="Eng ko'p sotilgan" value={stats.most_sold_product || '—'} icon={ShoppingCart} color="#8B5CF6" subtitle={stats.most_sold_qty ? `${stats.most_sold_qty} ta` : ''} />
          <StatCard title="Sana oralig'i" value={stats.date_from || '—'} icon={Calendar} color="#EC4899" subtitle={stats.date_to ? `gacha: ${stats.date_to}` : ''} />
        </div>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Buyurtma, mijoz, xodim qidirish..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" />
        </div>
        <DarkSelect
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          placeholder="Holat"
          options={[
            { value: 'completed', label: 'Tugallangan' },
            { value: 'delivered', label: 'Topshirildi' },
            { value: 'cancelled', label: 'Bekor qilingan' },
          ]}
          style={{ minWidth: '140px' }}
        />
        <DarkSelect
          value={paymentFilter}
          onChange={e => { setPaymentFilter(e.target.value); setPage(1); }}
          placeholder="To'lov"
          options={Object.entries(PAYMENT_LABELS).map(([k, v]) => ({ value: k, label: v }))}
          style={{ minWidth: '120px' }}
        />
        <DarkSelect
          value={typeFilter}
          onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
          placeholder="Turi"
          options={[
            { value: 'dine_in', label: 'Stol' },
            { value: 'yandex', label: 'Yandex' },
            { value: 'uzum', label: 'Uzum' },
            { value: 'delivery', label: 'Yetkazish' },
          ]}
          style={{ minWidth: '120px' }}
        />
        <div className="flex items-center gap-2">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
            <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }}
              className="pl-10 pr-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:border-amber-500/50 transition-all" />
          </div>
          <span className="text-[#64748B]">—</span>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
            <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }}
              className="pl-10 pr-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:border-amber-500/50 transition-all" />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-white/[0.06] overflow-hidden" style={{ background: '#222B3A' }}>
          <div className="p-5 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] animate-pulse">
                <div className="w-16 h-4 bg-white/[0.06] rounded" />
                <div className="w-24 h-4 bg-white/[0.06] rounded" />
                <div className="flex-1 h-4 bg-white/[0.06] rounded" />
                <div className="w-20 h-4 bg-white/[0.06] rounded" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.06] overflow-hidden" style={{ background: '#222B3A' }}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">#</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Mijoz</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Stol</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Turi</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Mahsulotlar</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Jami</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">To'lov</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Xodim</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Sana</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Holat</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Amallar</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => {
                  const typeConfig = ORDER_TYPE_LABELS[order.order_type] || ORDER_TYPE_LABELS.dine_in;
                  const TypeIcon = typeConfig.icon;
                  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.new;
                  const totalQty = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

                  return (
                    <tr key={order.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <span className="text-sm font-semibold text-white">#{order.daily_number}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-slate-300">{order.delivery_name || '—'}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-slate-300">{order.table_number || '—'}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                          style={{ background: `${typeConfig.color}20`, color: typeConfig.color }}>
                          <TypeIcon className="w-2.5 h-2.5" />
                          {typeConfig.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-[#94A3B8]">{totalQty} ta</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm font-semibold text-white">{formatPrice(order.total)}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-slate-300">{order.payment_method_display || '—'}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-[#94A3B8]">{order.created_by_name || '—'}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-[#94A3B8]">{formatDate(order.created_at)}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{ background: status.bg, color: status.color }}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setShowDetail(order)}
                            className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all"
                            title="Batafsil">
                            <Eye className="w-4 h-4" />
                          </button>
                          {['admin', 'owner', 'superadmin'].includes(user?.role) && (
                            <button onClick={() => handleDelete(order.id)}
                              className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#94A3B8] hover:text-red-400 transition-all"
                              title="O'chirish">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {orders.length === 0 && (
            <div className="text-center py-12">
              <ArchiveIcon className="w-12 h-12 mx-auto mb-3 text-slate-600 opacity-50" />
              <p className="text-[#94A3B8]">Arxivlangan buyurtmalar topilmadi</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-white/[0.06]">
              <p className="text-sm text-[#94A3B8]">
                Jami: {total} ta buyurtma
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="p-2 rounded-lg hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm text-[#94A3B8] px-3">
                  {page} / {totalPages}
                </span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="p-2 rounded-lg hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <OrderDetailModal
        order={showDetail}
        onClose={() => setShowDetail(null)}
        onRestore={handleRestore}
        onDelete={handleDelete}
        userRole={user?.role}
      />

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => { setShowDeleteConfirm(false); setSelectedOrderId(null); }}
        onConfirm={confirmDelete}
        title="Arxiv buyurtmasini o'chirish"
        message="Bu amalni qaytarib bo'lmaydi. Buyurtma butunlay o'chiriladi."
        confirmLabel="O'chirish"
        confirmColor="#EF4444"
      />

      <ArchiveSettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={archiveSettings}
        onSave={handleSaveSettings}
      />
    </div>
  );
}
